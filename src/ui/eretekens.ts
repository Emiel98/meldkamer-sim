import { html, nothing, type TemplateResult } from 'lit-html';
import { eretekens, ERETEKENS, type Stand, type Tel } from '../spel/eretekens';
import type { Korps } from '../spel/korps';
import { ic } from './icons';
import { ui, ververs } from './staat';

/** De eretekens van een korps, met een plaatje per onderwerp. */
const BEELD: Record<Tel, TemplateResult> = {
  alles: ic.belbel,
  po: ic.wagen,
  br: ic.wagen,
  am: ic.zorg,
  brand: ic.vuur,
  reanimatie: ic.hart,
  bevalling: ic.mens,
  kwijt: ic.zoek,
  water: ic.golf,
  dier: ic.poot,
  groot: ic.mensen,
  jacht: ic.stuur,
  nacht: ic.maan,
  top: ic.ster,
  reeks: ic.lijst,
};
export const penning = (t: Tel, heb: boolean, klein = false): TemplateResult =>
  html`<i class="penning ${t} ${heb ? '' : 'nog'} ${klein ? 'klein' : ''}" aria-hidden="true">${BEELD[t]}</i>`;
let alles = false;
const rij = (s: Stand): TemplateResult =>
  html`<div class="ererij">${penning(s.e.tel, s.op !== undefined)}<span><b>${s.e.naam}</b><small>${s.e.uitleg}${s.op === undefined ? '' : `. Behaald op ${new Date(s.op).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}`}</small>${s.op === undefined && s.e.n > 1 ? html`<span class="slijt"><i><b class="xp" style="width:${Math.round((s.nu / s.e.n) * 100)}%"></b></i><strong>${s.nu} van ${s.e.n}</strong></span>` : nothing}</span></div>`;
/** Blok op het overzicht van je korps. */
export function erevak(k: Korps): TemplateResult {
  const { heb, nog } = eretekens(k);
  return html`<section class="vak los2 ere"><h2>Eretekens<span>${heb.length} van ${ERETEKENS.length}</span></h2>${heb.length ? html`<div class="penningen">${(alles ? [] : heb.slice(0, 8)).map((s) => html`<span title=${s.e.uitleg}>${penning(s.e.tel, true)}<small>${s.e.naam}</small></span>`)}</div>` : html`<p class="in2">Je krijgt eretekens voor wat je goed doet, zoals je eerste reanimatie. Ze tellen vanaf een 5,5.</p>`}${alles ? html`${heb.map(rij)}${nog.map(rij)}` : nog.slice(0, 3).map(rij)}<div class="actierij"><button class="knop" @click=${() => {
    alles = !alles;
    ververs();
  }}>${alles ? 'Toon minder' : 'Toon alle eretekens'}</button></div></section>`;
}
/** Melding rechtsonder als er een ereteken bij kwam. */
export function eretoast(): TemplateResult | typeof nothing {
  const l = ERETEKENS.filter((e) => ui.ere.includes(e.id));
  if (!l.length) return nothing;
  return html`<div class="toast" role="status">${penning(l[0].tel, true)}<div><b>${l.length === 1 ? `Nieuw ereteken: ${l[0].naam}` : `${l.length} nieuwe eretekens`}</b><br />${l.length === 1 ? `${l[0].uitleg}.` : l.map((e) => e.naam).join(', ')}<br /><button @click=${() => {
    ui.ere = [];
    ververs();
  }}>Sluit</button></div></div>`;
}
