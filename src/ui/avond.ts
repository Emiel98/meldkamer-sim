import { html, nothing, type TemplateResult } from 'lit-html';
import { avonden, avondVoor, type AvondNu, soortTekst } from '../spel/avond';
import { isOudNieuw } from '../spel/bijzonder';
import { regels } from '../spel/regels';
import type { Spel } from '../spel/sim';
import { bewaarKeur, keur } from './basis';
import { leidt, stuur, ververs } from './staat';

/** Soort avond kiezen, voor en tijdens de dienst. Wat erin zit, staat in `src/spel/avond.ts`. */
const oudnieuw = (d: Date): boolean => isOudNieuw(d) && !!avondVoor(regels(), 'oudnieuw');
/** De avond voor de volgende dienst. Op oudejaarsavond is dat vanzelf oud en nieuw. */
export const gekozenAvond = (d: Date): AvondNu | null => avondVoor(regels(), oudnieuw(d) ? 'oudnieuw' : keur.avond);
/** Wat de speler ervan merkt. */
function uitleg(a: AvondNu | null): string {
  if (!a) return 'Je krijgt de standaardmeldingen.';
  const extra = a.soorten.length && a.extra ? `Boven op de standaardmeldingen: ${soortTekst(a.soorten)}.` : '';
  return a.id === 'oudnieuw'
    ? `Vuurwerk, autobranden en vreugdevuren. Rond middernacht is het het drukst.${extra ? ` ${extra}` : ''}`
    : extra || 'Je krijgt de standaardmeldingen.';
}
function kiezer(naam: string, nu: AvondNu | null, zet: (id: string) => void, dicht = false): TemplateResult {
  const l = avonden(regels()).filter((a) => a.aan);
  // Een avond die intussen weg is, blijft in deze dienst nog staan.
  if (nu && !l.some((a) => a.id === nu.id)) l.push({ ...nu, aan: true });
  return html`<div class="avondkeus"><label class="naamveld">${naam}<select ?disabled=${dicht} @change=${(e: Event) => {
    zet((e.target as HTMLSelectElement).value);
    ververs();
  }}><option value="" ?selected=${!nu}>Standaard</option>${l.map((a) => html`<option value=${a.id} ?selected=${nu?.id === a.id}>${a.naam}</option>`)}</select></label><p class="klein">${uitleg(nu)}</p></div>`;
}
export function avondkeuze(): TemplateResult | typeof nothing {
  if (oudnieuw(new Date()))
    return html`<p class="hint">Het is oud en nieuw. Je krijgt vanzelf meldingen over vuurwerk en branden. Rond middernacht is het het drukst.</p>`;
  if (!avonden(regels()).some((a) => a.aan)) return nothing;
  return kiezer('Wat voor avond wordt het?', gekozenAvond(new Date()), (id) => {
    keur.avond = id;
    bewaarKeur();
  });
}
/** Een dienst van voor de soorten avonden heeft bij oud en nieuw alleen `feest`. */
export function avondInDienst(x: Spel): TemplateResult | typeof nothing {
  const nu = x.avond ?? (x.feest ? { id: 'oudnieuw', naam: 'Oud en nieuw', soorten: [], extra: 0 } : null);
  if (x.les || (!nu && !avonden(regels()).some((a) => a.aan))) return nothing;
  return kiezer(
    'Wat voor avond is het?',
    nu,
    (id) => {
      const a = id ? avondVoor(regels(), id) : null;
      if (a || !id) stuur({ d: 'avond', a });
    },
    !leidt(),
  );
}
