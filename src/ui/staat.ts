import { groepVan } from '../spel/groep';
import { html, nothing, type TemplateResult } from 'lit-html';
import { plek, plekNaam, bureaus, gevangenissen } from '../spel/gebied';
import { DIENST, DIENSTEN, STATUS, vast, type Dienst, type Status } from '../spel/eenheden';
import { adresTekst, soort } from './soorten';
import {
  heeftCellen,
  verwacht,
  vrijeCellen,
  wachtOp,
  eenheid,
  klok,
  stuurt,
  takenVan,
  type Actie,
  type Incident,
  type Spel,
} from '../spel/sim';
import { jaagt } from '../spel/bijzonder';
import { groepenHier } from '../spel/groep';
import { taakTekst, type Taak } from '../spel/taken';
import { RIJWIJZE, type Prio } from '../spel/route';
import { ic } from './icons';
import { routes } from './net';

export * from './basis';
import { aanDeWand, BEHEER, HOOFD, keur, opWerkplek, samen, smal, st, ui, ververs, type Scherm } from './basis';
let doorgeef: (a: Actie) => void = () => {};
export const opActie = (f: (a: Actie) => void): void => {
  doorgeef = f;
};
/** Staat de porto op een andere dienst, dan gaat hij naar de dienst van deze eenheid. Anders blijft zijn bericht verborgen. */
export const toonPorto = (eenheidId: string): void => {
  const d = groepVan(vast(eenheidId));
  if (ui.porto && ui.porto !== d) ui.porto = d;
};
export const stuur = (a: Actie): void => {
  if (BEHEER) return;
  if (a.d === 'kom') toonPorto(a.eenheid);
  // De chat met een instantie ging over het vorige incident.
  if (a.d === 'maak' && ui.chat.startsWith('x:')) ui.chat = '';
  doorgeef(a);
};
/** Past de kaart of de lijst met eenheden en patiënten niet op de wand, of heeft de speler hem verborgen? */
export const nietAanDeWand = (n: Scherm): boolean => {
  if (!aanDeWand() || n < 3) return false;
  const paneel = document.querySelector(n === 3 ? '.m-kaart' : '.m-bord');
  return !!paneel && getComputedStyle(paneel).display === 'none';
};
export const naarScherm = (n: Scherm): void => {
  if (!HOOFD && !BEHEER) return;
  if (ui.los & (1 << n)) return;
  // Anders gebeurt er niets als je op de knop drukt.
  if (nietAanDeWand(n)) ui.groot = true;
  ui.scherm = n;
  ui.inclijst = false;
  if (n > 3) ui.bord = n === 5 ? 'zorg' : 'eenheden';
  ui.menu = false;
  ui.korps = false;
  if (smal.matches) scrollTo({ top: 0 });
  ververs();
};
/** Mag deze speler de klok en de drukte bedienen? */
/** Wat jij doet. Wie meekijkt vanuit het beheer, ziet wat die speler ziet. */
export const mijnTaken = (x: Spel): Taak[] => takenVan(x, st.ik);
/** Stuur jij dit voertuig? */
export const vanMij = (x: Spel, id: string): boolean => stuurt(x, st.ik, id);
/** Hetzelfde in woorden, voor het beheer. */
export const rolTekst = (x: Spel): string => taakTekst(mijnTaken(x), groepenHier(x).includes('km'));
export const leidt = (): boolean => samen.baas && (st.rol === 'venster' || st.rol === 'leider');

/* ---------- Tekst en kleine onderdelen ---------- */
export const duurTekst = (t: number): string => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const minuten = (t: number): string => (t < 60 ? '1 min' : `${Math.round(t / 60)} min`);
export const getal = (c: number): string => c.toFixed(1).replace('.', ','),
  cijferKlas = (c: number): string => (c >= 7.5 ? 'g' : c >= 5.5 ? 'm' : 's');
export const gemiddeld = (x: Spel): number => {
  // Vervoer dat je zelf regelt, telt niet mee. Zijn er alleen ritten, dan toch.
  const echt = x.cijfers.filter((c) => !x.zaken[c.zaak]?.vervoer),
    l = echt.length ? echt : x.cijfers;
  return Math.round((l.reduce((a, c) => a + c.cijfer, 0) / Math.max(1, l.length)) * 10) / 10;
};
export const waarTekst = (i: { plek?: string; nr?: string }): string => {
  if (!i.plek) return 'Plaats nog niet ingevuld';
  const p = plek(i.plek);
  return p.soort !== 'adres'
    ? `${plekNaam(p.id)}${i.nr ? `, ${i.nr}` : ''}`
    : `${adresTekst(i.plek, i.nr)}, ${p.plaats}`;
};
export const diensten = (i: Incident): Dienst[] => [...new Set(i.ingezet.map((x) => vast(x).dienst))];
/** Op de werkplek betekent een kleur bij een eenheid hetzelfde als bij een incident: groen vrij, oranje gealarmeerd, geel onderweg, blauw bezig. */
const WERKKLEUR: Record<Status, string> = {
  VR: '#8fd883',
  OP: '#8fd883',
  SB: '#8fdcc0',
  TR: '#c2e9b9',
  AL: '#f8a838',
  AR: '#ffe15c',
  UG: '#ffd9a0',
  AV: '#ffe15c',
  TP: '#9fcaf3',
  NZ: '#bcc8f7',
  AZ: '#bcc8f7',
  VV: '#d6c0f3',
  OV: '#d6c0f3',
  BD: '#bac4cc',
};
export const statusKleur = (s: Status): string => keur.kleuren[s] ?? (opWerkplek() ? WERKKLEUR[s] : STATUS[s].kleur);
export const vak = (naam: string, titel: unknown, inhoud: unknown, extra: unknown = nothing): TemplateResult =>
  html`<section class="vak ${naam}"><h2>${titel}${extra === nothing ? nothing : html`<span>${extra}</span>`}</h2>${inhoud}</section>`;
export const venster = (titel: string, dicht: () => void, inhoud: unknown, breed = false): TemplateResult =>
  html`<dialog class=${breed ? 'breed' : ''} @cancel=${(e: Event) => {
    e.preventDefault();
    dicht();
    ververs();
  }} aria-label=${titel}><div class="kop"><b>${titel}</b><button class="knop" aria-label="Sluit" @click=${() => {
    dicht();
    ververs();
  }}>${ic.sluit}</button></div><div class="in">${inhoud}</div></dialog>`;
export const segment = <T extends string | number>(
  naam: string,
  /** met een getal erachter komt er een rood bolletje bij */ opties: [T, string, number?][],
  nu: T,
  zet: (x: T) => void,
  stil = false,
): TemplateResult =>
  html`<fieldset><legend class=${stil ? 'wis' : ''}>${naam}</legend><div class="segment ${opties.length > 5 ? 'veel' : ''}">${opties.map(
    ([w, t, n]) =>
      html`<button type="button" class="knop ${nu === w ? 'aan' : ''}" aria-pressed=${nu === w} @click=${() => {
        zet(w);
        ververs();
      }}>${t}${n ? html` <span class="tel">${n}</span>` : nothing}</button>`,
  )}</div></fieldset>`;
export const prioKeuze = (nu: number | undefined, kies: (x: 1 | 2 | 3) => void): TemplateResult =>
  html`<div class="prio" role="group" aria-label="Prioriteit">${([1, 2, 3] as const).map((p) => html`<button type="button" class="p${p}" aria-pressed=${nu === p} title=${`${PRIOHULP[p]}. ${RIJWIJZE[p]}`} @click=${() => kies(p)}>${p}</button>`)}</div><small class="rijwijze">${nu ? `${PRIOHULP[nu as Prio]}. ${RIJWIJZE[nu as Prio]}` : 'Kies zelf hoe dringend het is'}</small>`;
/** Wanneer een prioriteit past. */
export const PRIOHULP: Record<Prio, string> = {
  1: 'Direct gevaar voor mensen',
  2: 'Snel nodig, geen direct gevaar',
  3: 'Kan even wachten',
};
/** De streep in de kleur die de speler voor deze voertuigsoort koos, of niets. Van een ander toestel komt alleen een echte kleur door. */
export const wagenStreep = (id: string): string => {
  const k = keur.wagenkleur[vast(id).rol];
  return k && /^#[0-9a-f]{6}$/i.test(k) ? `;box-shadow:inset 6px 0 0 ${k},inset 7px 0 0 #0d1a14` : '';
};
/** Met een eenheid erbij krijgt het vlak ook de kleur van zijn voertuigsoort. */
export const statusVlak = (s: Status, id = ''): TemplateResult =>
  html`<span class="st" style="background:${statusKleur(s)}${id && wagenStreep(id) ? `${wagenStreep(id)};padding-left:7px` : ''}" title=${STATUS[s].naam}>${s}</span>`;
/** Hoeveel cellen er vrij zijn, of niets als dat hier niet telt. */
export const celTekst = (x: Spel, id: string): string => {
  const n = heeftCellen(id) ? vrijeCellen(x, id) : Infinity;
  return n === Infinity ? '' : n ? `${n} ${n === 1 ? 'cel' : 'cellen'} vrij` : 'vol';
};
/** Waar een verdachte heen kan. */
export const celKeuze = (nu: string | undefined, kies: (x: string) => void): TemplateResult =>
  html`<select @change=${(e: Event) => {
    const v = (e.target as HTMLSelectElement).value;
    if (v) kies(v);
  }} aria-label="Bestemming"><option value="" ?selected=${!nu}>Kies bestemming</option>${(
    [
      ['Politiebureaus', bureaus()],
      ['Gevangenissen', gevangenissen()],
    ] as const
  ).map(([n, l]) =>
    l.length
      ? html`<optgroup label=${n}>${l.map((p) => html`<option value=${p.id} ?selected=${nu === p.id}>${[plekNaam(p.id), st.s ? celTekst(st.s, p.id) : ''].filter(Boolean).join(', ')}</option>`)}</optgroup>`
      : nothing,
  )}</select>`;
const vraagt = (x: Spel, i: Incident): boolean =>
  x.porto.some((p) => p.incident === i.id && p.soort === 'schaal' && p.vraag && p.antwoord === undefined);
/** Waar een eenheid mee bezig is, kort. */
export const over = (x: Spel, id: string): string => {
  const e = eenheid(x, id);
  return e.mislukt
    ? 'mislukt'
    : (e.status === 'AR' || e.status === 'NZ' || e.status === 'VV') && e.rit
      ? minuten(Math.max(0, e.rit.begon + e.rit.duur - x.tijd))
      : e.status === 'AL'
        ? 'rukt uit'
        : e.status === 'TP'
          ? 'ter plaatse'
          : e.status === 'AV'
            ? 'volgt'
            : e.status === 'UG'
              ? 'wacht'
              : '';
};
export const openEenheid = (id: string): void => {
  ui.venster = 'eenheid';
  ui.eenheid = id;
  ui.portotekst = '';
  ververs();
};
export const toestand = (x: Spel, i: Incident): string => {
  if (i.status === 'afgehandeld') return 'Afgehandeld, sluiten';
  const e = i.eenheden.map((k) => eenheid(x, k));
  if (jaagt(x, i)) {
    const n = e.filter((k) => k.status === 'AV').length;
    return n ? `Achtervolging, ${n} ${n === 1 ? 'volgt' : 'volgen'}` : 'Achtervolging, uit beeld';
  }
  if (vraagt(x, i)) return 'Vraagt om opschalen';
  if (e.some((k) => k.mislukt)) return 'Alarmering mislukt';
  if (i.rit?.op !== undefined && !e.length && !i.ingezet.length) return `Rijdt om ${klok(x, i.rit.op, false)}`;
  if (!i.ingezet.length && i.soort && soort(i.soort).bel) {
    const h = Object.values(x.zaken[i.zaak]?.extern ?? {}).some((q) => q?.gebeld !== undefined);
    return h ? 'Instantie komt' : 'Bel een instantie';
  }
  // Ook na een teruggeroepen eenheid zeggen op wie dit incident nu wacht.
  const w = i.eenheden.length ? [] : wachtOp(x, i);
  const eerst = w.map((k) => verwacht(x, k, i, routes)?.aan ?? 1e9).sort((a, b) => a - b)[0];
  return w.length
    ? `Wacht op ${w.map((k) => k.id).join(', ')}${eerst < 1e9 ? `, ± ${minuten(eerst)}` : ''}`
    : !i.ingezet.length
      ? i.prio
        ? 'Nog geen eenheid'
        : 'Kies een prioriteit'
      : e.some((k) => k.status === 'VV')
        ? 'Rijdt met verdachte'
        : e.some((k) => k.status === 'OV')
          ? 'Draagt verdachte over'
          : e.some((k) => k.status === 'TP')
            ? 'Ter plaatse'
            : e.some((k) => k.status === 'UG')
              ? 'Op verzamelplek'
              : e.some((k) => k.status === 'AR')
                ? 'Aanrijdend'
                : e.some((k) => k.status === 'NZ' || k.status === 'AZ')
                  ? 'Naar het ziekenhuis'
                  : e.length
                    ? 'Gealarmeerd'
                    : 'Wacht op eenheid';
};
export { DIENST, DIENSTEN, plekNaam };
