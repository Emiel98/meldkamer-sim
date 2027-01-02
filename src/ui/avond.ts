import { html, nothing, type TemplateResult } from 'lit-html';
import { avondVan, type AvondNu, metOudNieuw, soortTekst } from '../spel/avond';
import { isOudNieuw } from '../spel/bijzonder';
import { avondDoet } from '../spel/dienstaan';
import { regels } from '../spel/regels';
import type { Spel } from '../spel/sim';
import { acc } from './inloggen';

/** De soort avond kiest het beheer, voor iedereen of voor één speler. Hier staat alleen wat de speler ervan merkt. */
export const avondNu = (d = new Date()): AvondNu | null =>
  avondVan(regels(), acc.info?.avond, isOudNieuw(d), avondDoet);
const uitleg = (a: AvondNu): string =>
  [
    metOudNieuw(a) ? 'Vuurwerk, autobranden en vreugdevuren. Rond middernacht is het het drukst.' : '',
    a.soorten.length && a.extra ? `Je krijgt extra meldingen: ${soortTekst(a.soorten)}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
const regel = (a: AvondNu): TemplateResult =>
  html`<p class="actiestrook avond"><b>${a.naam}</b><span>${uitleg(a)}</span></p>`;
/** Bij het begin van een dienst. Is het een standaardavond, dan staat er niets. */
export function avondregel(): TemplateResult | typeof nothing {
  const a = avondNu();
  return a ? regel(a) : nothing;
}
/** Tijdens de dienst. Een dienst van voor de soorten avonden heeft bij oud en nieuw alleen `feest`. */
export function avondInDienst(x: Spel): TemplateResult | typeof nothing {
  const a = x.avond ?? (x.feest ? { id: 'oudnieuw', naam: 'Oud en nieuw', soorten: [], extra: 0 } : null);
  return a && !x.les ? regel(a) : nothing;
}
