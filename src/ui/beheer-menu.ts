import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { MELDINGEN, soort } from '../spel/meldingen';
import { loopt } from '../spel/regels';
import { vlak } from '../spel/zoek';
import { beheer, haalAccounts, mag, type Tab } from './beheer';
import { PLUSBLAD, type Plusblad } from '../spel/plus';
import { zetExtrablad, zetLoonblad, zetPostblad } from './beheer-extra';
import { zetGroeiblad } from './beheer-groei';
import { naarTab, openSpeler, toonMelding } from './beheer-delen';
import {
  delenVoor,
  zietTab,
  ONDERIN,
  plekVan,
  zoekWijzer,
  type Deel,
  type Tabblad,
  type Wijzer,
} from './beheer-wijzer';
import { ic } from './icons';
import { ververs } from './staat';
import './beheer.css';

/* Het menu van het beheer: zeven delen, de tabbladen van een deel, en zoeken. */
const ICOON: Record<Deel, TemplateResult> = {
  vandaag: ic.huis,
  spelers: ic.mensen,
  meldingen: ic.bel,
  acties: ic.ster,
  korps: ic.wagen,
  geld: ic.geld,
  systeem: ic.schild,
};
const TABICOON: Record<Tab, TemplateResult> = {
  nu: ic.huis,
  inbox: ic.vlag,
  status: ic.hart,
  spelers: ic.mensen,
  kaart: ic.kaart,
  cijfers: ic.balken,
  berichten: ic.belbel,
  meldingen: ic.uitleg,
  erger: ic.vuur,
  realisme: ic.schuif,
  avond: ic.maan,
  seizoen: ic.vlag,
  diensten: ic.schild,
  voertuigen: ic.wagen,
  rijden: ic.stuur,
  opleiding: ic.school,
  verloop: ic.balken,
  salaris: ic.geld,
  teams: ic.mensen,
  inzet: ic.lijst,
  acties: ic.ster,
  evenementen: ic.klok,
  week: ic.agenda,
  prijzen: ic.geld,
  begin: ic.huis,
  groei: ic.groei,
  posten: ic.gebouw,
  premium: ic.kroon,
  alles: ic.schuif,
  toegang: ic.mens,
  log: ic.lijst,
  test: ic.ok,
};
export const zichtbaar = (t: Tab): boolean => zietTab(t, mag);
const delen = (): ReturnType<typeof delenVoor> => delenVoor(zichtbaar, !!beheer.ik?.hoofd);

/** Getallen bij een tabblad. Oranje vraagt aandacht, groen loopt nu. */
function tellers(): Partial<Record<Tab, number>> {
  const nu = Date.now();
  return {
    nu: beheer.spelers.length,
    inbox: beheer.nieuw,
    evenementen: (beheer.regels.events ?? []).filter((e) => e.tot > nu).length,
    acties: beheer.regels.acties.filter((a) => loopt(a, nu)).length,
  };
}
const getal = (n: number | undefined, letOp = false): TemplateResult | typeof nothing =>
  n ? html`<em class=${letOp ? 'letop' : ''}>${n}</em>` : nothing;
/** Bij een deel: nieuwe problemen gaan voor, daarna wat er loopt. */
function deelgetal(deel: Deel): TemplateResult | typeof nothing {
  const tel = tellers();
  if (deel === 'vandaag') return zichtbaar('inbox') ? getal(tel.inbox, true) : nothing;
  if (deel === 'acties') return getal((tel.acties ?? 0) + (tel.evenementen ?? 0));
  return nothing;
}

/* ---------- Zoeken ---------- */
const z = { q: '', open: false };
interface Treffer {
  naam: string;
  bij: string;
  icoon: TemplateResult;
  doe: () => void;
}
const klaar = (f: () => void) => (): void => {
  z.q = '';
  z.open = false;
  (document.activeElement as HTMLElement | null)?.blur?.();
  menuDicht();
  f();
};
/** Loopt naar de juiste regel op het scherm en laat hem even oplichten. Een scherm dat nog laadt, krijgt twee tellen. */
function wijsAan(tekst: string, keer = 0): void {
  const el = [...document.querySelectorAll('.beheerin :is(h2, .prijsveld > span, .naamveld)')].find((e) =>
    (e.textContent ?? '').trim().startsWith(tekst),
  );
  if (!el) {
    if (keer < 12) setTimeout(() => wijsAan(tekst, keer + 1), 160);
    return;
  }
  const rij = el.closest('.prijsveld') ?? el;
  rij.scrollIntoView({ block: rij === el ? 'start' : 'center' });
  rij.animate?.([{ boxShadow: 'inset 0 0 0 3px #f2b134' }, { boxShadow: 'inset 0 0 0 3px #f2b13400' }], {
    duration: 2600,
    easing: 'ease-in',
  });
}
export const gaNaar = (x: Wijzer) =>
  klaar(() => {
    if (x.blad === 'treden' || x.blad === 'gebied' || x.blad === 'niveau') zetGroeiblad(x.blad);
    else if (x.blad === 'loon') zetLoonblad();
    else if (x.blad === 'postlijst') zetPostblad('lijst');
    else if (x.blad && x.blad in PLUSBLAD) zetExtrablad(x.blad satisfies Plusblad, x.bij);
    naarTab(x.t);
    if (x.bij) setTimeout(() => wijsAan(x.bij!), 60);
  });
function treffers(): Treffer[] {
  const q = vlak(z.q).trim();
  if (q.length < 2) return [];
  const spelers = beheer.accounts
    .filter((a) => vlak(a.naam).includes(q))
    .sort((a, b) => Number(vlak(b.naam).startsWith(q)) - Number(vlak(a.naam).startsWith(q)) || b.gezien - a.gezien)
    .slice(0, 3)
    .map((a) => ({
      naam: a.naam,
      bij: `Speler${a.korps ? ` in ${a.korps.basis}` : ''}`,
      icoon: ic.mens,
      doe: klaar(() => {
        naarTab('spelers');
        openSpeler(a.sleutel);
      }),
    }));
  const meldingen = !zichtbaar('meldingen')
    ? []
    : [...new Set(MELDINGEN.filter((m) => !m.geen).map((m) => m.titel ?? soort(m.soort[0]).naam))]
        .filter((n) => vlak(n).includes(q))
        .slice(0, 3)
        .map((n) => ({
          naam: n,
          bij: 'Melding',
          icoon: ic.bel,
          doe: klaar(() => toonMelding(n)),
        }));
  const plekken = zoekWijzer(z.q, zichtbaar).map((x) => ({
    naam: x.naam,
    bij: plekVan(x.t),
    icoon: TABICOON[x.t],
    doe: gaNaar(x),
  }));
  return [...spelers, ...plekken, ...meldingen];
}
/** Wie zich net aanmeldde, is ook te vinden. */
let spelersOp = 0;
function verseSpelers(): void {
  if (Date.now() - spelersOp < 30_000) return;
  spelersOp = Date.now();
  void haalAccounts();
}
function zoekvak(plek: 'kop' | 'menu'): TemplateResult {
  const l = treffers(),
    typt = z.q.trim().length > 1;
  return html`<form class="bzoek" role="search" @submit=${(e: Event) => {
    e.preventDefault();
    l[0]?.doe();
  }} @keydown=${(e: KeyboardEvent) => {
    if (e.key === 'Escape' && (z.q || z.open)) {
      e.stopPropagation();
      z.q = '';
      z.open = false;
      ververs();
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const rij = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('input, .btreffers button')],
      nu = rij.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    rij[Math.max(0, Math.min(rij.length - 1, nu + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus();
  }}><label class="zoekveld">${ic.zoek}<span class="wis">Zoek in het beheer</span><input type="search" id="bzoek-${plek}" autocomplete="off" placeholder="Zoek speler, prijs of instelling" .value=${live(z.q)} @focus=${() => {
    z.open = true;
    verseSpelers();
    ververs();
  }} @input=${(e: Event) => {
    z.q = (e.target as HTMLInputElement).value;
    z.open = true;
    ververs();
  }} /></label>${
    typt && z.open
      ? html`<div class="btreffers">${l.map((x) => html`<button type="button" @click=${x.doe}>${x.icoon}<span>${x.naam}<small>${x.bij}</small></span></button>`)}${l.length ? nothing : html`<p>Niets gevonden. Probeer een ander woord.</p>`}</div>`
      : nothing
  }</form>`;
}
/** Klik je ergens anders, dan gaat de lijst dicht. */
addEventListener('pointerdown', (e) => {
  if (z.open && !(e.target as Element | null)?.closest?.('.bzoek')) {
    z.open = false;
    ververs();
  }
});

/* ---------- Telefoon: Meer ---------- */
let menu = false;
function menuDicht(): void {
  if (!menu) return;
  menu = false;
  if ((history.state as { menu?: number } | null)?.menu) history.back();
  ververs();
}
/** De terugknop van de telefoon sluit het menu, en verlaat het beheer niet. */
addEventListener('popstate', () => {
  if (menu) {
    menu = false;
    ververs();
  }
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') menuDicht();
});
function menuOpen(zoek = false): void {
  if (!menu) {
    menu = true;
    history.scrollRestoration = 'manual';
    history.pushState({ menu: 1 }, '');
  }
  z.q = '';
  z.open = zoek;
  ververs();
  if (zoek) setTimeout(() => document.querySelector<HTMLInputElement>('#bzoek-menu')?.focus(), 40);
}

/* ---------- Wat er op het scherm komt ---------- */
const staatIn = (t: Tab, tabs: Tabblad[]): boolean => tabs.some((x) => x.t === t);
const nuHier = (ja: boolean): 'page' | 'false' => (ja ? 'page' : 'false');
export function beheerkop(): TemplateResult {
  return html`<header class="beheerkop"><h1 aria-label="Meldkamer beheer"><img class="logo" src="/logo.webp" alt="" width="36" height="36" /><span class="lang">Meldkamer beheer</span><span class="kort">Beheer</span></h1>${zoekvak('kop')}<div class="opdrachten"><button class="knop dof bzoekknop" aria-label="Zoek in het beheer" @click=${() => menuOpen(true)}>${ic.zoek}</button><button class="knop dof" title="Je account" @click=${() => {
    naarTab('toegang');
    setTimeout(() => wijsAan('Jouw account'), 60);
  }}>${ic.mens}<span>${beheer.ik?.naam}</span></button><a class="knop dof" href="/">Naar het spel</a></div></header>`;
}
export function zijmenu(t: Tab): TemplateResult {
  return html`<nav class="bzij" aria-label="Beheer">${delen().map(
    (d) =>
      html`<button aria-current=${nuHier(staatIn(t, d.tabs))} @click=${() => naarTab(d.tabs[0].t)}>${ICOON[d.deel]}<span>${d.naam}</span>${deelgetal(d.deel)}</button>`,
  )}</nav>`;
}
export function tabbladen(t: Tab): TemplateResult | typeof nothing {
  const d = delen().find((x) => staatIn(t, x.tabs)),
    tel = tellers();
  if (!d || d.tabs.length < 2) return nothing;
  return html`<nav class="btabs" aria-label=${d.naam}>${d.tabs.map(
    (x) =>
      html`<button aria-current=${nuHier(x.t === t)} @click=${() => naarTab(x.t)}>${x.naam}${getal(tel[x.t], x.t === 'inbox')}</button>`,
  )}</nav>`;
}
export function telefoonmenu(t: Tab): TemplateResult {
  const alle = delen(),
    vast = alle.filter((d) => ONDERIN.includes(d.deel)),
    rest = alle.filter((d) => !ONDERIN.includes(d.deel)),
    zoekt = z.open || z.q.trim().length > 1;
  return html`${
    menu
      ? html`<div class="bmenu ${zoekt ? 'zoekt' : ''}" id="bmenu" role="dialog" aria-label="Meer" @click=${(
          e: Event,
        ) => {
          if (e.target === e.currentTarget) menuDicht();
        }}><div>${zoekvak('menu')}${
          zoekt
            ? nothing
            : rest.map(
                (d) =>
                  html`<h3>${d.naam}</h3><div class="btegels">${d.tabs.map(
                    (x) =>
                      html`<button aria-current=${nuHier(x.t === t)} @click=${() => {
                        menuDicht();
                        naarTab(x.t);
                      }}>${TABICOON[x.t]}<span>${x.naam}</span></button>`,
                  )}</div>`,
              )
        }</div></div>`
      : nothing
  }<nav class="bvoet" aria-label="Snel naar">${vast.map(
    (d) =>
      html`<button aria-current=${nuHier(!menu && staatIn(t, d.tabs))} @click=${() => {
        menuDicht();
        naarTab(d.tabs[0].t);
      }}>${ICOON[d.deel]}<span>${d.naam}</span>${deelgetal(d.deel)}</button>`,
  )}<button class="bmeer" aria-expanded=${menu} aria-controls="bmenu" aria-current=${nuHier(!menu && rest.some((d) => staatIn(t, d.tabs)))} @click=${() => (menu ? menuDicht() : menuOpen())}>${menu ? ic.sluit : ic.lijst}<span>${menu ? 'Sluit' : 'Meer'}</span></button></nav>`;
}
