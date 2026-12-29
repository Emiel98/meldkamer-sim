import { html, nothing, type TemplateResult } from 'lit-html';
import { eretekens, ERETEKENS, type Stand, type Tel } from '../spel/eretekens';
import type { Korps } from '../spel/korps';
import { beloning, type Seizoenbeeld } from '../spel/seizoen';
import { korpsNu } from './korps';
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
const SEIZOENBEELD: Record<Seizoenbeeld, TemplateResult> = {
  nieuwjaar: ic.oliebol,
  carnaval: ic.slinger,
  pasen: ic.ei,
  koningsdag: ic.vlag,
  zomer: ic.ijsje,
  halloween: ic.pompoen,
  sinterklaas: ic.staf,
  kerst: ic.kerstbal,
  eigen: ic.ster,
};
export const seizoenpenning = (b: Seizoenbeeld, heb: boolean): TemplateResult =>
  html`<i class="penning sz ${b} ${heb ? '' : 'nog'}" aria-hidden="true">${SEIZOENBEELD[b] ?? ic.ster}</i>`;
const deDag = (t: number): string => new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' });
/** Seizoenseretekens, het nieuwste eerst. */
const vanSeizoen = (k: Korps) => Object.values(k.seizoen?.ere ?? {}).sort((a, b) => b.t - a.t);
export const penning = (t: Tel, heb: boolean, klein = false): TemplateResult =>
  html`<i class="penning ${t} ${heb ? '' : 'nog'} ${klein ? 'klein' : ''}" aria-hidden="true">${BEELD[t]}</i>`;
let alles = false;
const rij = (s: Stand): TemplateResult =>
  html`<div class="ererij">${penning(s.e.tel, s.op !== undefined)}<span><b>${s.e.naam}</b><small>${s.e.uitleg}${s.op === undefined ? '' : `. Behaald op ${new Date(s.op).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}`}</small>${s.op === undefined && s.e.n > 1 ? html`<span class="slijt"><i><b class="xp" style="width:${Math.round((s.nu / s.e.n) * 100)}%"></b></i><strong>${s.nu} van ${s.e.n}</strong></span>` : nothing}</span></div>`;
/** Blok op het overzicht van je korps. */
export function erevak(k: Korps): TemplateResult {
  const { heb, nog } = eretekens(k),
    sz = vanSeizoen(k);
  return html`<section class="vak los2 ere"><h2>Eretekens<span>${heb.length} van ${ERETEKENS.length}</span></h2>${heb.length || sz.length ? html`<div class="penningen">${(alles ? [] : sz.slice(0, 4)).map((s) => html`<span title="Alle voorwerpen gevonden">${seizoenpenning(s.beeld, true)}<small>${s.naam}</small></span>`)}${(alles ? [] : heb.slice(0, 8)).map((s) => html`<span title=${s.e.uitleg}>${penning(s.e.tel, true)}<small>${s.e.naam}</small></span>`)}</div>` : html`<p class="in2">Je krijgt eretekens voor wat je goed doet, zoals je eerste reanimatie. Ze tellen vanaf een 5,5.</p>`}${alles ? html`${sz.map((s) => html`<div class="ererij">${seizoenpenning(s.beeld, true)}<span><b>${s.naam}</b><small>Seizoensactie gehaald op ${deDag(s.t)}</small></span></div>`)}${heb.map(rij)}${nog.map(rij)}` : nog.slice(0, 3).map(rij)}<div class="actierij"><button class="knop" @click=${() => {
    alles = !alles;
    ververs();
  }}>${alles ? 'Toon minder' : 'Toon alle eretekens'}</button></div></section>`;
}
/** Melding rechtsonder als er een ereteken bij kwam. */
export function eretoast(): TemplateResult | typeof nothing {
  const l = ERETEKENS.filter((e) => ui.ere.includes(e.id));
  const sz = ui.ere.flatMap((id) => korpsNu()?.seizoen?.ere[id] ?? []);
  if (!l.length && !sz.length) return nothing;
  if (sz.length)
    return html`<div class="toast" role="status">${seizoenpenning(sz[0].beeld, true)}<div><b>Nieuw ereteken: ${sz[0].naam}</b><br />Je hebt alles gevonden${beloning(sz[0]) ? ` en je krijgt ${beloning(sz[0])}` : ''}.${l.length ? ` Ook nieuw: ${l.map((e) => e.naam).join(', ')}.` : ''}<br /><button @click=${() => {
      ui.ere = [];
      ververs();
    }}>Sluit</button></div></div>`;
  return html`<div class="toast" role="status">${penning(l[0].tel, true)}<div><b>${l.length === 1 ? `Nieuw ereteken: ${l[0].naam}` : `${l.length} nieuwe eretekens`}</b><br />${l.length === 1 ? `${l[0].uitleg}.` : l.map((e) => e.naam).join(', ')}<br /><button @click=${() => {
    ui.ere = [];
    ververs();
  }}>Sluit</button></div></div>`;
}
