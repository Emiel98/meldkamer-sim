import { html, nothing, type TemplateResult } from 'lit-html';
import { geldigeIndeling, standaardIndeling, verplaats, type Indeling } from '../spel/werkplekindeling';
import { lees, schrijf, ververs } from './staat';
import { ic } from './icons';
const SLEUTEL = 'werkplek-indeling';
let eigen = lees<unknown>(SLEUTEL, null), indeling: Indeling = geldigeIndeling(eigen) ? eigen : standaardIndeling();
let aanpassen = false;
let sleep: { id: string; maat: 'xy' | 'x' | 'y'; x: number; y: number; breed: number; hoog: number; begin: Indeling } | null = null;
export const eigenWand = (): boolean => aanpassen || geldigeIndeling(eigen);
export const vakStijl = (id: string): string => {
  const v = indeling[id];
  return eigenWand() && v ? `grid-area:${v.y + 1}/${v.x + 1}/span ${v.h}/span ${v.w}` : '';
};
const bewaar = (): void => { eigen = indeling; schrijf(SLEUTEL, indeling); };
function start(e: PointerEvent, id: string, maat: 'xy' | 'x' | 'y'): void {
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
  const dx = s.maat === 'y' ? 0 : Math.round((e.clientX - s.x) * 12 / s.breed);
  const dy = s.maat === 'x' ? 0 : Math.round((e.clientY - s.y) * 12 / s.hoog);
  indeling = verplaats(s.begin, s.id, dx, dy, true);
  ververs();
}
function stop(e: PointerEvent): void {
  if (!sleep) return;
  if (e.type === 'pointercancel') indeling = sleep.begin;
  else bewaar();
  sleep = null;
  ververs();
}
function toets(e: KeyboardEvent, id: string, maat: 'xy' | 'x' | 'y'): void {
  const dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0,
    dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
  if ((!dx && !dy) || (maat === 'x' && !dx) || (maat === 'y' && !dy)) return;
  e.preventDefault();
  indeling = verplaats(indeling, id, maat === 'y' ? 0 : dx, maat === 'x' ? 0 : dy, true);
  bewaar();
  ververs();
}
export const indelingKnoppen = (): TemplateResult => html`<button class="knop" aria-pressed=${aanpassen} title="Maak panelen verplaatsbaar en instelbaar" @click=${() => { aanpassen = !aanpassen; if (!aanpassen) bewaar(); ververs(); }}>${aanpassen ? 'Klaar met indelen' : 'Indeling aanpassen'}</button>${aanpassen ? html`<span class="indelinguitleg">↔ rechts = breedte · ↕ onder = hoogte · ↘ hoek = beide</span><button class="knop" @click=${() => { indeling = standaardIndeling(); eigen = null; schrijf(SLEUTEL, null); aanpassen = false; ververs(); }}>Herstel indeling</button>` : nothing}`;
export const handvat = (id: string, maat = false): TemplateResult | typeof nothing => !aanpassen ? nothing : maat ? html`<><button class="maatvat maatx" title="Sleep om breder of smaller te maken" aria-label="Pas alleen de breedte aan met pijltjestoetsen" @pointerdown=${(e: PointerEvent) => start(e, id, 'x')} @pointermove=${schuif} @pointerup=${stop} @pointercancel=${stop} @keydown=${(e: KeyboardEvent) => toets(e, id, 'x')}>↔</button><button class="maatvat maaty" title="Sleep om hoger of lager te maken" aria-label="Pas alleen de hoogte aan met pijltjestoetsen" @pointerdown=${(e: PointerEvent) => start(e, id, 'y')} @pointermove=${schuif} @pointerup=${stop} @pointercancel=${stop} @keydown=${(e: KeyboardEvent) => toets(e, id, 'y')}>↕</button><button class="maatvat maatxy" title="Sleep om breedte en hoogte tegelijk aan te passen" aria-label="Pas breedte en hoogte aan met pijltjestoetsen" @pointerdown=${(e: PointerEvent) => start(e, id, 'xy')} @pointermove=${schuif} @pointerup=${stop} @pointercancel=${stop} @keydown=${(e: KeyboardEvent) => toets(e, id, 'xy')}>↘</button></>` : html`<button class="sleepvat" title="Sleep om te verplaatsen" aria-label="Verplaats paneel met pijltjestoetsen" @pointerdown=${(e: PointerEvent) => start(e, id, 'xy')} @pointermove=${schuif} @pointerup=${stop} @pointercancel=${stop} @keydown=${(e: KeyboardEvent) => toets(e, id, 'xy')}>${ic.schuif}</button>` : nothing;