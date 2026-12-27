import { html, nothing, type TemplateResult } from 'lit-html';
import { geldigeIndeling, standaardIndeling, verplaats, type Indeling } from '../spel/werkplekindeling';
import { lees, schrijf, ververs } from './staat';
import { ic } from './icons';
const SLEUTEL = 'werkplek-indeling';
let eigen = lees<unknown>(SLEUTEL, null), indeling: Indeling = geldigeIndeling(eigen) ? eigen : standaardIndeling();
let aanpassen = false;
let sleep: { id: string; maat: boolean; x: number; y: number; breed: number; hoog: number; begin: Indeling } | null = null;
export const eigenWand = (): boolean => aanpassen || geldigeIndeling(eigen);
export const vakStijl = (id: string): string => {
  const v = indeling[id];
  return eigenWand() && v ? `grid-area:${v.y + 1}/${v.x + 1}/span ${v.h}/span ${v.w}` : '';
};
const bewaar = (): void => { eigen = indeling; schrijf(SLEUTEL, indeling); };
function start(e: PointerEvent, id: string, maat: boolean): void {
  if (e.button !== 0 || sleep) return;
  const h = e.currentTarget as HTMLElement, b = h.closest('.wpschermen')?.getBoundingClientRect();
  if (!b || !b.width || !b.height) return;
  e.preventDefault();
  h.setPointerCapture(e.pointerId);
  sleep = { id, maat, x: e.clientX, y: e.clientY, breed: b.width, hoog: b.height, begin: indeling };
}
function schuif(e: PointerEvent): void {
  if (!sleep) return;
  const s = sleep;
  indeling = verplaats(s.begin, s.id, Math.round((e.clientX - s.x) * 12 / s.breed), Math.round((e.clientY - s.y) * 12 / s.hoog), s.maat);
  ververs();
}
function stop(e: PointerEvent): void {
  if (!sleep) return;
  if (e.type === 'pointercancel') indeling = sleep.begin;
  else bewaar();
  sleep = null;
  ververs();
}
function toets(e: KeyboardEvent, id: string, maat: boolean): void {
  const dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0,
    dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
  if (!dx && !dy) return;
  e.preventDefault();
  indeling = verplaats(indeling, id, dx, dy, maat);
  bewaar();
  ververs();
}
export const indelingKnoppen = (): TemplateResult => html`<button class="knop" aria-pressed=${aanpassen} @click=${() => { aanpassen = !aanpassen; if (!aanpassen) bewaar(); ververs(); }}>${aanpassen ? 'Klaar' : 'Indeling aanpassen'}</button>${aanpassen ? html`<button class="knop" @click=${() => { indeling = standaardIndeling(); eigen = null; schrijf(SLEUTEL, null); aanpassen = false; ververs(); }}>Herstel indeling</button>` : nothing}`;
export const handvat = (id: string, maat = false): TemplateResult | typeof nothing => aanpassen ? html`<button class=${maat ? 'maatvat' : 'sleepvat'} title=${maat ? 'Sleep om te vergroten of verkleinen' : 'Sleep om te verplaatsen'} aria-label=${maat ? 'Vergroot of verklein paneel met pijltjestoetsen' : 'Verplaats paneel met pijltjestoetsen'} @pointerdown=${(e: PointerEvent) => start(e, id, maat)} @pointermove=${schuif} @pointerup=${stop} @pointercancel=${stop} @keydown=${(e: KeyboardEvent) => toets(e, id, maat)}>${maat ? '↘' : ic.schuif}</button>` : nothing;
