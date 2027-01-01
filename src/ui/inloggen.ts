import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { keurBoek, MINWACHTWOORD, wachtwoordControle, wachtwoordFout, type Dienstcijfer } from '../spel/wachtwoord';
import type { AccountInfo } from '../spel/account';
import type { Link } from '../spel/links';
import { linkknoppen } from './links';
import './welkom.css';
import { ACCOUNT, BEWAAR, BOEK, keur, leesGast, MERK, schrijfBij, ververs, wisGast } from './basis';

/** Je account op de server. Zonder account kun je niet spelen; ermee staat alles op elk toestel gelijk. */
export type Vorm = '' | 'in' | 'maak' | 'herstel' | 'code' | 'ik' | 'wachtwoord' | 'nieuwecode' | 'wis';
export const acc = {
  vorm: '' as Vorm,
  naam: '',
  ww: '',
  nieuw: '',
  code: '',
  toon: false,
  mee: false,
  fout: '',
  bezig: false,
  herstel: '',
  gelukt: '',
  bericht: '',
  info: null as AccountInfo | null,
  storing: false,
};

export class Fout extends Error {
  constructor(
    readonly status: number,
    t: string,
  ) {
    super(t);
  }
}
export async function vraag<T>(pad: string, body?: unknown): Promise<T> {
  const r = await fetch(
    pad,
    body === undefined
      ? { cache: 'no-store' }
      : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) },
  ).catch(() => null);
  if (!r) throw new Fout(0, 'Geen verbinding met de server.');
  const d = (await r.json().catch(() => null)) as (T & { fout?: string }) | null;
  if (!r.ok || !d) throw new Fout(r.status, d?.fout ?? 'Dit lukt nu even niet. Probeer het zo nog eens.');
  return d;
}
/** Het wachtwoord gaat nooit naar de server, alleen deze sleutel. Het beheer heeft een eigen voorvoegsel, zodat hetzelfde wachtwoord daar een andere sleutel geeft. */
export async function sleutel(
  naam: string,
  ww: string,
  waar: 'meldkamer' | 'meldkamer-beheer' | 'meldkamer-pin' = 'meldkamer',
): Promise<string> {
  const te = new TextEncoder(),
    k = await crypto.subtle.importKey('raw', te.encode(ww.normalize('NFC')), 'PBKDF2', false, ['deriveBits']),
    b = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        hash: 'SHA-256',
        iterations: 600000,
        salt: te.encode(`${waar}:${naam.trim().normalize('NFC').toLowerCase()}`),
      },
      k,
      256,
    );
  return btoa(String.fromCharCode(...new Uint8Array(b)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}
/** Of de keuzes van dit toestel nog naar het account moeten. */
export const SYNC = 'meldkamer-sync';

/* ---------- Inloggen en account maken ---------- */
export const EERDER = 'meldkamer-eerder',
  eerder = leesGast(EERDER, { naam: '' }).naam;
export const gastHeeft = (): { diensten: number; kamers: number; dienst: boolean } => ({
    diensten: keurBoek(leesGast(BOEK, { lijst: [] as Dienstcijfer[] }).lijst).length,
    kamers: leesGast('meldkamer-eigen', { lijst: [] as unknown[] }).lijst.length,
    dienst: leesGast(BEWAAR, { versie: 0 }).versie === 2,
  }),
  heeftIets = (): boolean => {
    const g = gastHeeft();
    return g.diensten + g.kamers > 0 || g.dienst;
  };
export async function binnen(naam: string): Promise<void> {
  if (acc.mee && heeftIets()) {
    const r = await vraag<{ dienst: boolean }>('/api/account/meenemen', {
        oud: keur.sleutel,
        boek: leesGast(BOEK, { lijst: [] }).lijst,
      }),
      d = leesGast<Record<string, unknown>>(BEWAAR, {}),
      botst = d.versie === 2 && r.dienst;
    if (d.versie === 2 && !botst) schrijfBij(BEWAAR, { ...d, los: true }, naam);
    wisGast(botst);
    if (botst)
      try {
        sessionStorage.setItem(
          'mk-bericht',
          'Je account had al een lopende dienst. De dienst van dit toestel vind je terug als je uitlogt.',
        );
      } catch {
        /* dan zonder bericht */
      }
  }
  // Geluid en schermindeling horen bij dit toestel, de rest komt uit het account.
  const al = leesGast<Record<string, unknown>>('meldkamer-keuzes', {}),
    eerder = leesGast<Record<string, unknown>>(`meldkamer-keuzes@${naam.toLowerCase()}`, {});
  if (!eerder.id)
    schrijfBij(
      'meldkamer-keuzes',
      { ...al, id: crypto.randomUUID(), sleutel: '', kamer: acc.mee ? al.kamer : '', naam },
      naam,
    );
  schrijfBij(SYNC, { keur: acc.vorm === 'maak' }, naam);
  schrijfBij(MERK, { naam }, '');
  schrijfBij(EERDER, { naam }, '');
}
export const open = (v: Vorm): void => {
  Object.assign(acc, {
    vorm: v,
    ww: '',
    nieuw: '',
    code: '',
    fout: '',
    gelukt: '',
    toon: false,
    bezig: false,
    herstel: '',
    mee: v === 'maak',
    naam:
      v === 'maak' && !acc.naam && keur.naam
        ? keur.naam
            .trim()
            .replace(/\s+/g, '_')
            .replace(/[^\p{L}\p{N}_-]/gu, '')
            .slice(0, 20)
        : acc.naam,
  });
  ververs();
};
export async function doe(f: () => Promise<void>): Promise<void> {
  if (acc.bezig) return;
  acc.bezig = true;
  acc.fout = acc.gelukt = '';
  ververs();
  try {
    await f();
  } catch (e) {
    acc.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  acc.bezig = false;
  ververs();
}
export const keurWw = (ww: string, naam: string): void => {
  const fout = wachtwoordFout(ww, naam);
  if (fout) throw new Error(fout);
};
export const stuurIn = (e: Event): void => {
  e.preventDefault();
  void doe(async () => {
    const naam = acc.naam.trim(),
      v = acc.vorm;
    if (!naam) throw new Error('Vul je spelnaam in.');
    if (v === 'maak' || v === 'herstel') keurWw(acc.ww, naam);
    else if (!acc.ww) throw new Error('Vul je wachtwoord in.');
    const k = await sleutel(naam, acc.ww),
      r = await vraag<{ naam: string; herstel?: string }>(
        v === 'maak' ? '/api/account/maak' : v === 'herstel' ? '/api/account/herstel' : '/api/account/in',
        { naam, sleutel: k, ...(v === 'herstel' ? { code: acc.code } : {}) },
      );
    await binnen(r.naam);
    acc.ww = '';
    if (r.herstel) {
      acc.herstel = r.herstel;
      acc.vorm = 'code';
    } else location.reload();
  });
};

/* ---------- Schermen ---------- */
/** Bij een nieuw wachtwoord staat er meteen bij waar het aan moet voldoen. */
function wwregels(k: 'ww' | 'nieuw', naam: string): TemplateResult {
  const c = wachtwoordControle(acc[k], naam),
    regel = (goed: boolean, t: string): TemplateResult =>
      html`<li class=${!acc[k] ? '' : goed ? 'voldaan' : 'onvoldaan'}><span aria-hidden="true">${acc[k] && goed ? '✓' : '○'}</span> ${t}<span class="wis">${acc[k] ? (goed ? ', voldoet' : ', nog niet') : ''}</span></li>`;
  return html`<div class="ww-regels" id=${`ww-regels-${k}`} aria-live="polite"><ul>${regel(c.lengte, `${MINWACHTWOORD} tekens`)}${regel(c.variatie, '5 verschillende')}${regel(c.onvoorspelbaar, 'Lastig te raden')}</ul>${acc[k] && c.lengte && !c.onvoorspelbaar ? html`<small>${c.bevatNaam ? 'Je spelnaam telt niet mee.' : 'Bekende woorden, jaartallen en cijferreeksen tellen niet mee.'}</small>` : nothing}</div>`;
}
export const veld = (label: string, k: 'naam' | 'ww' | 'nieuw' | 'code', auto: string, uitleg = ''): TemplateResult => {
  const geheim = k === 'ww' || k === 'nieuw',
    nieuw = geheim && auto === 'new-password',
    naam = k === 'nieuw' ? ACCOUNT : acc.naam;
  return html`<div class="los"><label for="acc-${k}">${label}</label><div class="invoer"><input id="acc-${k}" name=${k} type=${geheim && !acc.toon ? 'password' : 'text'} autocomplete=${auto} autocapitalize=${k === 'code' ? 'characters' : 'none'} spellcheck="false" maxlength=${geheim ? 200 : 40} aria-describedby=${nieuw ? `ww-regels-${k}` : nothing} aria-invalid=${nieuw && acc[k] ? String(!wachtwoordControle(acc[k], naam).geldig) : nothing} .value=${live(acc[k])} @input=${(
    e: Event,
  ) => {
    acc[k] = (e.target as HTMLInputElement).value;
    const herteken = !!acc.fout || nieuw || (k === 'naam' && (acc.vorm === 'maak' || acc.vorm === 'herstel'));
    acc.fout = '';
    if (herteken) ververs();
  }} />${
    geheim
      ? html`<button type="button" class="toonww" aria-pressed=${acc.toon} aria-label="Laat het wachtwoord zien" @click=${() => {
          acc.toon = !acc.toon;
          ververs();
        }}>${acc.toon ? 'Verberg' : 'Toon'}</button>`
      : nothing
  }</div>${uitleg && !nieuw ? html`<small>${uitleg}</small>` : nothing}</div>${nieuw ? wwregels(k as 'ww' | 'nieuw', naam) : nothing}`;
};
export const melding = (): TemplateResult =>
  html`${acc.fout ? html`<p class="fout" role="alert">${acc.fout}</p>` : nothing}${acc.gelukt ? html`<p class="goed" role="status">${acc.gelukt}</p>` : nothing}`;
export const knop = (t: string, klas = 'groen'): TemplateResult =>
    html`<button class="knop ${klas}" ?disabled=${acc.bezig}>${acc.bezig ? 'Even wachten' : t}</button>`,
  link = (t: string, v: Vorm): TemplateResult =>
    html`<button type="button" class="knop" @click=${() => open(v)}>${t}</button>`;
export function meeVink(): TemplateResult | typeof nothing {
  if (!heeftIets()) return nothing;
  const g = gastHeeft(),
    l = [
      g.dienst ? 'je lopende dienst' : '',
      g.diensten ? `${g.diensten} ${g.diensten === 1 ? 'cijfer' : 'cijfers'}` : '',
      g.kamers ? `${g.kamers} eigen ${g.kamers === 1 ? 'meldkamer' : 'meldkamers'}` : '',
    ].filter(Boolean);
  return html`<label class="vink"><input type="checkbox" .checked=${live(acc.mee)} @change=${(e: Event) => {
    acc.mee = (e.target as HTMLInputElement).checked;
    ververs();
  }} /><span>Neem mee wat op dit toestel staat<small>${l.join(', ').replace(/, ([^,]*)$/, ' en $1')}</small></span></label>`;
}
export const dicht = (): void => {
  if (acc.vorm === 'code' && !ACCOUNT) {
    location.reload();
    return;
  }
  acc.vorm = '';
  acc.ww = acc.nieuw = acc.herstel = '';
};
export const regellinks = (): TemplateResult =>
  html`<p class="regellinks"><a href="/spelregels">Spelregels</a><a href="/privacy">Privacy</a></p>`;
let links: Link[] | undefined;
/** De links van het beheer, één keer per bezoek. Lukt dat niet, dan staan ze er gewoon niet. */
function haalLinks(): void {
  if (links) return;
  links = [];
  void vraag<{ links: Link[] }>('/api/links').then(
    (r) => {
      links = r.links;
      ververs();
    },
    () => {},
  );
}
/** Het eerste scherm: zonder account begint het spel niet. */
export function inlogscherm(code: string): TemplateResult {
  if (!acc.vorm) {
    acc.naam ||= eerder;
    open(eerder ? 'in' : 'maak');
  }
  haalLinks();
  const v = acc.vorm as Vormin,
    [t, x] = vormIn(v);
  return html`<main class="welkom"><img class="welkomfoto" src="/meldkamer-foto.webp" srcset="/meldkamer-foto-klein.webp 1200w, /meldkamer-foto.webp 1774w" sizes="100vw" alt="" />
    <header><span class="merk"><img src="/logo.webp" alt="" width="52" height="52" />Meldkamer</span>${linkknoppen(links)}</header>
    <div class="welkomvak"><h1>Jij neemt op.<br /> Jij stuurt de hulp.</h1><p>Bouw je eigen korps, ergens in Nederland, en zet politie, brandweer en ambulance in.</p>
    <section class="inlog">${acc.bericht ? html`<p class="hint">${acc.bericht}</p>` : nothing}${code ? html`<p class="hint">Je bent uitgenodigd voor een dienst. Log in of maak een account om mee te doen.</p>` : nothing}${v === 'in' || v === 'maak' ? html`<div class="segment" role="group" aria-label="Account"><button class="knop ${v === 'maak' ? 'aan' : ''}" aria-pressed=${v === 'maak'} @click=${() => open('maak')}>Nieuw account</button><button class="knop ${v === 'in' ? 'aan' : ''}" aria-pressed=${v === 'in'} @click=${() => open('in')}>Log in</button></div>` : html`<h2>${t}</h2>`}${x}</section></div>
    <footer><p class="echt">Dit is een spel. Heb je echt hulp nodig? Bel 112.</p>${regellinks()}</footer></main>`;
}
export type Vormin = 'in' | 'maak' | 'herstel' | 'code';
export function vormIn(v: Vormin): [string, TemplateResult] {
  switch (v) {
    case 'in':
      return [
        'Log in',
        html`<form class="account" @submit=${stuurIn}>${veld('Spelnaam', 'naam', 'username')}${veld('Wachtwoord', 'ww', 'current-password')}${meeVink()}${melding()}${knop('Log in')}<div class="opdrachten">${link('Wachtwoord vergeten', 'herstel')}</div></form>`,
      ];
    case 'maak':
      return [
        'Maak een account',
        html`<form class="account" @submit=${stuurIn}>${veld('Spelnaam', 'naam', 'username', 'Andere spelers zien deze naam.')}${veld('Wachtwoord', 'ww', 'new-password', `Minstens ${MINWACHTWOORD} tekens`)}${meeVink()}${melding()}${knop('Maak account')}<p class="klein">Geen e-mailadres nodig. De beheerder ziet je spelnaam, cijfers en speeltijd, en kan meekijken met je dienst zonder dat je dat altijd ziet.</p></form>`,
      ];
    case 'herstel':
      return [
        'Kies een nieuw wachtwoord',
        html`<form class="account" @submit=${stuurIn}>${veld('Spelnaam', 'naam', 'username')}${veld('Herstelcode', 'code', 'off', 'Die kreeg je toen je het account maakte. Ben je hem kwijt? Vraag de beheerder om een nieuwe.')}${veld('Nieuw wachtwoord', 'ww', 'new-password', `Minstens ${MINWACHTWOORD} tekens`)}${melding()}${knop('Wijzig en log in')}<div class="opdrachten">${link('Terug naar inloggen', 'in')}</div></form>`,
      ];
    case 'code':
      return [
        'Bewaar je herstelcode',
        html`<p>Hiermee kies je een nieuw wachtwoord als je het oude vergeet. Je ziet deze code maar één keer.</p><div class="codevak"><b class="code lang">${acc.herstel}</b></div>${melding()}<div class="opdrachten"><button class="knop" @click=${async () => {
          try {
            await navigator.clipboard.writeText(acc.herstel);
            acc.gelukt = 'De code is gekopieerd.';
          } catch {
            acc.fout = 'Kopiëren lukt niet. Schrijf de code over.';
          }
          ververs();
        }}>Kopieer</button><button class="knop groen" @click=${() => {
          dicht();
          ververs();
        }}>Ik heb hem bewaard</button></div>`,
      ];
  }
}
