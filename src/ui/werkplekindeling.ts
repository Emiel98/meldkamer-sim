import { html, nothing, type TemplateResult } from 'lit-html';
import { groepenHier } from '../spel/groep';
import { taakTekst, zonderKm, type Taak } from '../spel/taken';
import {
  geldigeIndeling,
  PANELEN,
  schermmaat,
  schuifRand,
  standaardIndeling,
  toon,
  verberg,
  verplaats,
  type Indeling,
} from '../spel/werkplekindeling';
import { ic } from './icons';
import { lees, mijnTaken, schrijf, st, ververs } from './staat';

/** De eigen indeling van de wand. Wie samen speelt, houdt per rol een andere, en een groot scherm een andere dan een laptop. */
type Paneel = (typeof PANELEN)[number];
type Soort = 'plek' | 'x' | 'y' | 'xy';
const NAAM: Record<Paneel, string> = {
  'm-lijst': 'Incidenten',
  'm-kaart': 'Kaart',
  'm-bord': 'Eenheden',
  'm-aanname': 'Aanname',
  'm-incident': 'Incident',
  'm-inzet': 'Inzet',
};
const SLEUTEL = 'werkplek-indelingen',
  /** Van voor de indeling per rol. */ OUD = 'werkplek-indeling';
const alle = lees<Record<string, unknown>>(SLEUTEL, {}),
  oud = lees<unknown>(OUD, null);
let aanpassen = false,
  /** Terwijl iemand sleept, is de nieuwe indeling nog niet bewaard. */ bezig: Indeling | null = null,
  sleep: { id: string; soort: Soort; x: number; y: number; breed: number; hoog: number; begin: Indeling } | null = null;

/** Wie de politie doet, houdt de indeling van voor de marechaussee een eigen taak kreeg. */
const sleutelVan = (l: Taak[]): string => (l.includes('po') ? zonderKm(l) : l).join('-');
const rol = (): string => (st.s ? sleutelVan(mijnTaken(st.s)) : '') || 'mee';
const plaats = (): string => `${rol()}:${schermmaat(innerWidth)}`;
function bewaard(): Indeling | null {
  const v = alle[plaats()];
  if (geldigeIndeling(v)) return v;
  return !(plaats() in alle) && geldigeIndeling(oud) ? oud : null;
}
const nu = (): Indeling => bezig ?? bewaard() ?? standaardIndeling();
/** In de leerdienst staat alles op zijn vaste plek, anders wijst de uitleg naar iets wat er niet is. */
export const eigenWand = (): boolean => !st.s?.les && (aanpassen || !!bezig || !!bewaard());
export const vakStijl = (id: string): string => {
  if (!eigenWand()) return '';
  const v = nu()[id];
  return v ? `grid-area:${v.y + 1}/${v.x + 1}/span ${v.h}/span ${v.w}` : 'display:none';
};
function bewaar(l: Indeling | null): void {
  alle[plaats()] = l;
  bezig = null;
  schrijf(SLEUTEL, alle);
  ververs();
}

const pas = (l: Indeling, id: string, soort: Soort, dx: number, dy: number): Indeling => {
  if (soort === 'plek') return verplaats(l, id, dx, dy, false);
  const x = soort === 'y' ? l : schuifRand(l, id, 'x', dx);
  return soort === 'x' ? x : schuifRand(x, id, 'y', dy);
};
function start(e: PointerEvent, id: string, soort: Soort): void {
  if (e.button !== 0 || sleep) return;
  const h = e.currentTarget as HTMLElement,
    b = h.closest('.wpschermen')?.getBoundingClientRect();
  if (!b || !b.width || !b.height) return;
  e.preventDefault();
  h.setPointerCapture(e.pointerId);
  sleep = { id, soort, x: e.clientX, y: e.clientY, breed: b.width, hoog: b.height, begin: nu() };
}
function schuif(e: PointerEvent): void {
  if (!sleep) return;
  const s = sleep,
    dx = Math.round(((e.clientX - s.x) * 12) / s.breed),
    dy = Math.round(((e.clientY - s.y) * 12) / s.hoog);
  bezig = pas(s.begin, s.id, s.soort, dx, dy);
  ververs();
}
function stop(e: PointerEvent): void {
  if (!sleep) return;
  sleep = null;
  if (e.type !== 'pointercancel' && bezig) return bewaar(bezig);
  bezig = null;
  ververs();
}
function toets(e: KeyboardEvent, id: string, soort: Soort): void {
  let dx = soort === 'y' ? 0 : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0,
    dy = soort === 'x' ? 0 : e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
  if (!dx && !dy) return;
  e.preventDefault();
  e.stopPropagation();
  const l = nu();
  // Verplaatsen gaat per paneel, niet per vakje.
  if (soort === 'plek') {
    dx *= l[id].w;
    dy *= l[id].h;
  }
  bewaar(pas(l, id, soort, dx, dy));
}

export function indelingKnoppen(): TemplateResult | typeof nothing {
  if (st.s?.les) return nothing;
  return html`<button class="knop" aria-pressed=${aanpassen} title="Verplaats, verberg of vergroot de schermen" @click=${() => {
    aanpassen = !aanpassen;
    ververs();
  }}>${aanpassen ? 'Klaar' : html`${ic.layout} Indeling`}</button>`;
}
/** Welke schermen aan de wand hangen. Staat onder de bovenbalk zolang iemand indeelt. */
export function indeelbalk(): TemplateResult | typeof nothing {
  if (!aanpassen || !st.s || st.s.les) return nothing;
  const l = nu(),
    n = PANELEN.filter((k) => l[k]).length;
  return html`<div class="indeelbalk" role="group" aria-label="Schermen aan de wand"><span>Voor <b>${taakTekst(mijnTaken(st.s), groepenHier(st.s).includes('km'))}</b> op dit scherm</span>${PANELEN.map((k) => html`<button class="knop" aria-pressed=${!!l[k]} ?disabled=${!!l[k] && n < 2} title=${l[k] ? 'Verberg dit scherm' : 'Toon dit scherm'} @click=${() => bewaar(l[k] ? verberg(l, k) : toon(l, k))}>${NAAM[k]}</button>`)}<button class="knop" @click=${() => bewaar(null)}>Herstel standaard</button></div>`;
}
const vat = (id: string, soort: Soort, klas: string, label: string, inhoud: unknown): TemplateResult =>
  html`<button class=${klas} title=${label} aria-label=${`${label}: ${NAAM[id as Paneel]}`} @pointerdown=${(e: PointerEvent) => start(e, id, soort)} @pointermove=${schuif} @pointerup=${stop} @pointercancel=${stop} @keydown=${(e: KeyboardEvent) => toets(e, id, soort)}>${inhoud}</button>`;
export const handvat = (id: string, maat = false): TemplateResult | typeof nothing => {
  if (!aanpassen || st.s?.les) return nothing;
  if (!maat) return vat(id, 'plek', 'sleepvat', 'Verplaats', ic.schuif);
  const v = nu()[id];
  if (!v) return nothing;
  // Aan de rand van de wand is er niets om tegenaan te schuiven.
  const x = v.x + v.w < 12,
    y = v.y + v.h < 12;
  return html`${x ? vat(id, 'x', 'maatvat maatx', 'Verander de breedte', nothing) : nothing}${y ? vat(id, 'y', 'maatvat maaty', 'Verander de hoogte', nothing) : nothing}${x && y ? vat(id, 'xy', 'maatvat maatxy', 'Verander breedte en hoogte', nothing) : nothing}`;
};
