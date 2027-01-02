import { html, nothing, type TemplateResult } from 'lit-html';
import { euro } from '../spel/korps';
import { DEEL } from '../spel/realisme';
import type { Afloop, Cijfer, Rapport } from '../spel/sim';
import { ic } from './icons';
import { cijferKlas, getal } from './staat';

const AFLOOP: Record<Afloop, string> = {
  goed: 'Goed afgelopen',
  matig: 'Redelijk afgelopen',
  slecht: 'Slecht afgelopen',
};
/** Seconden als minuten en seconden. */
const duur = (sec: number): string => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

/** Cijfer per onderdeel, met een balk ernaast. */
const delen = (r: Rapport): TemplateResult =>
  html`<h4>Cijfer per onderdeel</h4><dl class="deelcijfers">${r.delen.map(
    ([d, n]) =>
      html`<div title=${DEEL[d]?.uitleg ?? ''}><dt>${DEEL[d]?.naam ?? d}</dt><dd><meter min="0" max="10" low="5.5" high="7.5" optimum="10" value=${n} aria-hidden="true"></meter><b>${getal(n)}</b></dd></div>`,
  )}</dl>`;
function feiten(c: Cijfer, r: Rapport): TemplateResult {
  const prio = r.prio ? `Prioriteit ${r.prio}${c.prio && c.prio !== r.prio ? `, jij koos ${c.prio}` : ''}` : '';
  return html`<h4>Hoe het liep</h4><p class="feiten">${[AFLOOP[r.afloop], prio].filter(Boolean).join('. ')}.</p>
    <ol class="verloop">${r.loop.map(([t, w]) => html`<li><time>${duur(t)}</time><span>${w}</span></li>`)}</ol>
    ${r.wie.length ? html`<h4>Ingezette eenheden</h4><ul class="ritten">${r.wie.map(([e, t]) => html`<li><b>${e}</b><span>${t === null ? 'niet aangekomen' : t ? `na ${duur(t)} ter plaatse` : 'was er al'}</span></li>`)}</ul>` : nothing}`;
}
/** Wat goed ging, wat punten kostte en wat een tip is. Zonder rapport, bij een oude dienst, staat alles wat beter kan bij elkaar. */
function punten(c: Cijfer): TemplateResult {
  const af = c.rapport?.af ?? [],
    geteld = new Set(af.map(([t]) => t)),
    tips = c.beter.filter((t) => !geteld.has(t));
  return html`<ul>${c.goed.map((t) => html`<li class="g">${ic.ok}<span>${t}</span></li>`)}${af.map(([t, n]) => html`<li class="b">${ic.stuur}<span>${t}</span><b class="min">−${getal(n)}</b></li>`)}${tips.map((t) => html`<li class="b tip">${ic.stuur}<span>${t}</span></li>`)}</ul>`;
}
/** Eén beoordeelde melding. `open` laat de opbouw van het cijfer meteen zien. */
/** Wat er van het salaris afging voor eenheden die er meer waren dan nodig. */
export function afTekst(c: Cijfer, af: number): string {
  const n = (c.over ?? []).reduce((a, b) => a + b, 0);
  return n && af ? `, ${euro(af)} eraf voor ${n} ${n === 1 ? 'eenheid' : 'eenheden'} te veel` : '';
}
/** Eén melding in het overzicht na de dienst: één regel, met alles erover als je hem opent. */
export const oordeelRij = (c: Cijfer, loon?: { netto: number; af: number }, open = false): TemplateResult =>
  html`<details class="mrij" ?open=${open}><summary><span class="cijfer ${cijferKlas(c.cijfer)}">${getal(c.cijfer)}</span><span class="mwat"><b>${c.titel}</b><small>${c.plaats}</small></span>${loon?.netto ? html`<b class="plus">+${euro(loon.netto)}</b>` : nothing}${ic.verder}</summary><div class="oordeel"><p>${c.verhaal}${loon ? (loon.netto ? afTekst(c, loon.af).replace(/^, /, ' ') : ' Hier krijg je geen salaris voor.') : nothing}</p>${punten(c)}${
    c.rapport
      ? html`<details class="opbouw"><summary>Zo is dit cijfer opgebouwd</summary>${delen(c.rapport)}${feiten(c, c.rapport)}</details>`
      : nothing
  }</div></details>`;
export const oordeel = (c: Cijfer, loon?: { netto: number; af: number }, open = false): TemplateResult =>
  html`<div class="oordeel"><span class="cijfer ${cijferKlas(c.cijfer)}">${getal(c.cijfer)}</span><h3>${c.titel}, ${c.plaats}</h3><p>${c.verhaal}${loon === undefined ? nothing : loon.netto ? html` <b class="plus">+${euro(loon.netto)}</b>${afTekst(c, loon.af)}` : ' Hier krijg je geen salaris voor.'}</p>${punten(c)}${
    c.rapport
      ? html`<details class="opbouw" ?open=${open}><summary>Zo is dit cijfer opgebouwd</summary>${delen(c.rapport)}${feiten(c, c.rapport)}</details>`
      : nothing
  }</div>`;
