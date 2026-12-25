import { html, nothing, type TemplateResult } from 'lit-html';
import { euro } from '../spel/korps';
import type { Cijfer } from '../spel/sim';
import { ic } from './icons';
import { cijferKlas, getal } from './staat';
export const oordeel = (c: Cijfer, loon?: number): TemplateResult =>
  html`<div class="oordeel"><span class="cijfer ${cijferKlas(c.cijfer)}">${getal(c.cijfer)}</span><h3>${c.titel}, ${c.plaats}</h3><p>${c.verhaal}${loon === undefined ? nothing : loon ? html` <b class="plus">+${euro(loon)}</b>` : ' Hier krijg je geen salaris voor.'}</p><ul>${c.goed.map((t) => html`<li class="g">${ic.ok}${t}</li>`)}${c.beter.map((t) => html`<li class="b">${ic.stuur}${t}</li>`)}</ul></div>`;
