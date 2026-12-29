import type { Teaminfo } from '../spel/team';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import type { Aanwezig, Dienst as Klus, NaarBeheer, VanBeheer } from '../spel/live';
import { Ontvanger } from '../spel/sync';
import { ic } from './icons';
import { Lijn } from './live';
import type { SpelerInfo } from '../spel/account';
import { magDit, type Ik, type IkAntwoord, type Recht } from '../spel/beheerders';
import { gebruikEigen } from '../spel/eigen';
import type { Probleem } from '../spel/probleem';
import { STANDAARDREGELS, zetRegels, type Logregel, type Regels } from '../spel/regels';
import { vraagServer } from './net';
import { neemStand } from './regie';
import { rolTekst, st, ui, ververs } from './staat';
import type { KamerInfo } from './start';

/* ---------- Beheer ---------- */
export type Tab =
  | 'test'
  | 'erger'
  | 'realisme'
  | 'extra'
  | 'alles'
  | 'inzet'
  | 'nu'
  | 'inbox'
  | 'cijfers'
  | 'status'
  | 'evenementen'
  | 'week'
  | 'premium'
  | 'spelers'
  | 'kaart'
  | 'posten'
  | 'prijzen'
  | 'begin'
  | 'groei'
  | 'drone'
  | 'meldingen'
  | 'acties'
  | 'berichten'
  | 'kamers'
  | 'teams'
  | 'log'
  | 'toegang';
export const beheer = {
  /** wie er is ingelogd; `null` is niemand, `undefined` nog onbekend */ ik: undefined as Ik | null | undefined,
  begin: false,
  oud: false,
  fout: '',
  goed: '',
  bezig: false,
  spelers: [] as Aanwezig[],
  diensten: [] as Klus[],
  kijkt: null as string | null,
  open: null as Klus | null,
  kamers: [] as KamerInfo[],
  teams: [] as Teaminfo[],
  accounts: [] as SpelerInfo[],
  regels: STANDAARDREGELS as Regels,
  /** de laatste wijziging, zolang die nog terug te draaien is */ terug: '',
  log: [] as Logregel[],
  problemen: [] as Probleem[],
  /** problemen die nog niemand bekeek */ nieuw: 0,
  tab: 'nu' as Tab,
  bericht: '',
  /** het venster om een melding te sturen staat open */ stuurt: false,
  gestuurd: '',
  /** kijk je ongezien mee? */ stil: false,
  /** speler waarbij je nog kiest hoe je meekijkt */ kiest: null as string | null,
  /** meekijken wacht op de service-pin */ pin: null as { id: string; wat: 'nodig' | 'fout' | 'druk' | 'geen' } | null,
};
/** De pin die je net typte. Hij werkt één keer. */
let pin = '';
export const metPin = (getypt: string): void => {
  const id = beheer.pin?.id;
  pin = getypt;
  beheer.pin = null;
  if (id) kijk(id);
};
const kijkBericht = (id: string | null): VanBeheer => {
  const p = pin;
  pin = '';
  return { t: 'kijk', id, ...(id && p ? { pin: p } : {}), ...(id && beheer.stil ? { stil: true } : {}) };
};
let regie: Lijn<NaarBeheer, VanBeheer> | null = null;
/** Mag deze beheerder dit? De server controleert het zelf ook. */
export const mag = (x: Recht): boolean => magDit(beheer.ik ?? null, x);
export async function startBeheer(): Promise<void> {
  document.title = 'Meldkamer beheer';
  document.querySelector('link[rel="manifest"]')?.setAttribute('href', '/beheer.webmanifest');
  if (!delen)
    void import('./beheer-delen')
      .then((m) => {
        delen = m;
        ververs();
      })
      .catch(() => {
        beheer.fout = 'Het beheer kon niet worden geladen. Ververs de pagina.';
        ververs();
      });
  await wieBenIk();
}
/** Vraagt de server wie er is ingelogd, en verbindt dan opnieuw. */
export async function wieBenIk(): Promise<void> {
  const r = await fetch('/api/beheer/ik', { cache: 'no-store' }).catch(() => null),
    d = r?.ok ? ((await r.json()) as IkAntwoord) : null;
  if (!d) {
    beheer.fout = 'Geen verbinding met de server. Ververs de pagina.';
    ververs();
    return;
  }
  if (d.in) {
    beheer.ik = { naam: d.naam, hoofd: d.hoofd, rechten: d.rechten, twee: d.twee };
    verbindBeheer();
  } else {
    beheer.ik = null;
    beheer.begin = d.begin;
    beheer.oud = d.oud;
  }
  ververs();
}
const ontvanger = new Ontvanger();
export async function haalKamers(): Promise<void> {
  beheer.kamers = (
    await vraagServer<{ kamers: KamerInfo[] }>('/api/beheer/kamers').catch(() => ({ kamers: beheer.kamers }))
  ).kamers;
  ververs();
}
export async function haalTeams(): Promise<void> {
  beheer.teams = (
    await vraagServer<{ teams: Teaminfo[] }>('/api/beheer/teams').catch(() => ({ teams: beheer.teams }))
  ).teams;
  ververs();
}
export async function haalAccounts(): Promise<void> {
  beheer.accounts = (
    await vraagServer<{ spelers: SpelerInfo[] }>('/api/beheer/spelers').catch(() => ({ spelers: beheer.accounts }))
  ).spelers;
  ververs();
}
export async function haalProblemen(): Promise<void> {
  beheer.problemen = (
    await vraagServer<{ lijst: Probleem[] }>('/api/beheer/problemen').catch(() => ({ lijst: beheer.problemen }))
  ).lijst;
  ververs();
}
export async function haalLog(): Promise<void> {
  beheer.log = (await vraagServer<{ log: Logregel[] }>('/api/beheer/log').catch(() => ({ log: beheer.log }))).log;
  ververs();
}
/** Elk blad dat getallen vasthoudt terwijl je typt, laat die hier los als de regels ergens anders veranderden. */
export const LATENLOS: (() => void)[] = [];
export const zetBeheerregels = (r: Regels): void => {
  beheer.regels = r;
  zetRegels(r);
  if (!st.s) gebruikEigen(r.eigen);
};
async function haalBeheerregels(): Promise<void> {
  try {
    const x = await vraagServer<{ regels: Regels; terug: string }>('/api/beheer/regels');
    zetBeheerregels(x.regels);
    beheer.terug = x.terug;
  } catch {
    /* bij de volgende keer openen */
  }
  ververs();
}
/** De schermen van het beheer laden pas als je er bent. Zo hoeft een speler ze niet op te halen. */
let delen: typeof import('./beheer-delen') | null = null;
function verbindBeheer(): void {
  void haalKamers();
  void haalAccounts();
  void haalBeheerregels();
  regie?.sluit();
  regie = new Lijn<NaarBeheer, VanBeheer>(
    '/api/beheer/live',
    () => {
      if (beheer.kijkt) regie!.stuur(kijkBericht(beheer.kijkt));
      ververs();
    },
    (d) => {
      if (d.t === 'pin') {
        pin = '';
        beheer.kijkt = null;
        neemStand(null);
        beheer.pin = { id: d.id, wat: d.wat };
      }
      if (d.t === 'lijst') beheer.spelers = d.spelers;
      if (d.t === 'diensten') beheer.diensten = d.lijst;
      if (d.t === 'problemen') {
        if (d.nieuw !== beheer.nieuw && beheer.tab === 'inbox') void haalProblemen();
        beheer.nieuw = d.nieuw;
      }
      if (d.t === 'stand' && d.id === beheer.kijkt) {
        const s = ontvanger.neem(d.p);
        if (s && !s.afgelopen) {
          const nieuw = !st.s;
          neemStand(s);
          if (d.ik && s.plekken[d.ik]) st.ik = d.ik;
          else if (nieuw) st.ik = Object.keys(s.plekken)[0] ?? '1';
        }
      }
      if (d.t === 'weg' && d.id === beheer.kijkt) {
        kijk(null);
        beheer.gestuurd = 'Deze speler is gestopt.';
      }
      ververs();
    },
    (code) => {
      if (code === 4001) {
        beheer.kijkt = null;
        neemStand(null);
        void wieBenIk();
      }
      ververs();
    },
  );
}
export const stuurRegie = (x: VanBeheer): void => regie?.stuur(x);
export const isOpen = (): boolean => !!regie?.open;
export const stuurBericht = (id: string, tekst: string): void => regie?.stuur({ t: 'bericht', id, tekst });
export const uitgelogd = (): void => {
  regie?.sluit();
  regie = null;
  beheer.ik = null;
  beheer.begin = beheer.oud = false;
  ververs();
  void wieBenIk();
};
/** Mag je ook ongezien kijken, dan kies je eerst. */
export function wilKijken(id: string): void {
  if (mag('ongezien')) beheer.kiest = id;
  else kijk(id);
  ververs();
}
export function kijk(id: string | null, stil = false): void {
  beheer.kiest = null;
  beheer.stil = !!id && stil;
  beheer.stuurt = false;
  beheer.kijkt = id;
  neemStand(null);
  ontvanger.leeg();
  ui.scherm = 1;
  ui.toast = ui.oordeel = null;
  if (id) beheer.gestuurd = '';
  regie?.stuur(kijkBericht(id));
  ververs();
}
export const naarPlek = (tekst: string): void => {
  beheer.gestuurd = tekst;
  setTimeout(() => {
    if (beheer.gestuurd === tekst) {
      beheer.gestuurd = '';
      ververs();
    }
  }, 5000);
  ververs();
};
export function kijkbalk(): TemplateResult {
  const p = beheer.spelers.find((q) => q.id === beheer.kijkt);
  return html`<div class="kijkbalk"><button class="knop" @click=${() => kijk(null)}>${ic.terug} Alle spelers</button><b>Je kijkt ${beheer.stil ? 'ongezien ' : ''}mee met ${p?.naam ?? 'een speler'}${st.s && Object.keys(st.s.plekken).length > 1 ? html`<small>${rolTekst(st.s)}</small>` : nothing}</b>
    ${
      mag('berichten')
        ? html`<form @submit=${(e: Event) => {
            e.preventDefault();
            if (!beheer.bericht.trim() || !beheer.kijkt) return;
            regie?.stuur({ t: 'bericht', id: beheer.kijkt, tekst: beheer.bericht });
            beheer.bericht = '';
            naarPlek('Bericht gestuurd');
          }}><label class="wis" for="bericht">Bericht aan de speler</label><input id="bericht" maxlength="200" autocomplete="off" placeholder="Stuur een bericht" .value=${live(beheer.bericht)} @input=${(
            e: Event,
          ) => {
            beheer.bericht = (e.target as HTMLInputElement).value;
          }} /><button class="knop" aria-label="Stuur bericht">${ic.stuur}</button></form>
    <button class="knop" ?disabled=${!delen} @click=${() => delen?.openStuur()}>${ic.belbel} Melding versturen</button>`
        : nothing
    }
    <span role="status">${beheer.gestuurd}</span></div>${beheer.stuurt && delen && mag('berichten') ? delen.stuurvenster() : nothing}`;
}
export function beheerscherm(): TemplateResult {
  return delen && beheer.ik !== undefined
    ? beheer.ik
      ? delen.beheerraam()
      : delen.toegangscherm()
    : html`<p class="laadt">${beheer.fout || 'Beheer wordt geladen'}</p>`;
}
