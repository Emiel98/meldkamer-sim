import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { DIENST } from '../spel/eenheden';
import { zoekSoort } from '../spel/zoek';
import { SOORTEN, type SoortId } from './soorten';
import { ververs } from './staat';

/** Het zoekveld waar nu in wordt getypt. Er is er altijd hooguit één open. */
let nu: { sleutel: string; tekst: string; op: number; el: HTMLInputElement } | null = null;
const dicht = (): void => { nu = null; ververs(); }, mee = (): void => { if (nu) ververs(); };
/** De lijst hangt los boven alles, zodat een smal paneel hem niet afknipt. Hij klapt uit naar waar de meeste ruimte is. */
function plaats(el: HTMLElement): string {
  const r = el.getBoundingClientRect(), v = window.visualViewport, boven = v?.offsetTop ?? 0, hoog = v?.height ?? innerHeight, onder = boven + hoog - r.bottom, op = r.top - boven, breed = Math.min(Math.max(r.width, 260), innerWidth - 12), links = Math.max(6, Math.min(r.left, innerWidth - breed - 6));
  return `left:${links}px;width:${breed}px;${onder >= 270 || onder >= op ? `top:${r.bottom + 2}px;max-height:${Math.max(120, onder - 8)}px` : `bottom:${innerHeight - r.top + 2}px;max-height:${Math.max(120, op - 8)}px`}`;
}
/** Typ wat er aan de hand is en kies uit wat erbij past. Een tikfout maakt niet uit. */
export function soortKeuze(sleutel: string, soort: SoortId | undefined, kies: (x: SoortId) => void): TemplateResult {
  const z = nu?.sleutel === sleutel && nu.el.isConnected ? nu : null, l = z ? zoekSoort(z.tekst) : [], id = `zoek-${sleutel.replace(/[^\w-]/g, '')}`, neem = (k: SoortId): void => { const el = z?.el; nu = null; kies(k); el?.blur(); ververs(); };
  return html`<div class="soortveld"><input type="text" role="combobox" aria-label="Soort melding" aria-expanded=${!!z && !!l.length} aria-controls=${id} aria-autocomplete="list" aria-activedescendant=${z && l.length ? `${id}-${z.op}` : nothing} autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" maxlength="60" placeholder=${soort ? SOORTEN[soort].naam : 'Typ een soort, zoals brand'} .value=${live(z ? z.tekst : soort ? SOORTEN[soort].naam : '')}
      @focus=${(e: Event) => { const el = e.target as HTMLInputElement; el.value = ''; nu = { sleutel, tekst: '', op: 0, el }; ververs(); }} @blur=${() => { if (nu?.sleutel === sleutel) dicht(); }}
      @input=${(e: Event) => { const el = e.target as HTMLInputElement; nu = { sleutel, tekst: el.value, op: 0, el }; ververs(); }}
      @keydown=${(e: KeyboardEvent) => { if (!z) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (l.length) { z.op = (z.op + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length; ververs(); } } else if (e.key === 'Enter') { e.preventDefault(); if (l[z.op]) neem(l[z.op]); } else if (e.key === 'Escape') { e.stopPropagation(); z.el.blur(); } }} />
    ${z?.tekst.trim() ? html`<div class="zoeklijst" id=${id} role="listbox" aria-label="Gevonden soorten" style=${plaats(z.el)} @pointerdown=${(e: Event) => e.preventDefault()} @mousedown=${(e: Event) => e.preventDefault()} @click=${(e: Event) => e.preventDefault()}>${l.length ? l.map((k, i) => html`<div role="option" id="${id}-${i}" class=${i === z.op ? 'nu' : ''} aria-selected=${i === z.op} @click=${() => neem(k)}><span>${SOORTEN[k].naam}</span><small>${DIENST[SOORTEN[k].dienst]}</small></div>`) : html`<p>Niets gevonden. Probeer een ander woord.</p>`}</div>` : nothing}</div>`;
}
addEventListener('resize', mee); addEventListener('scroll', mee, { capture: true, passive: true }); window.visualViewport?.addEventListener('resize', mee); window.visualViewport?.addEventListener('scroll', mee);
