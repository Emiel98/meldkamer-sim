import { html, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import {
  PLUSEENHEID,
  PLUSGROEP,
  PLUSKEYS,
  PLUSVELD,
  PLUSVELDEN,
  STANDAARDPLUS,
  type Plusgroep,
  type Pluskey,
} from '../spel/plus';
import { plus } from '../spel/regels';
import { beheer } from './beheer';
import { klik, melding, regel } from './beheer-delen';
import { segment, ververs } from './staat';

/** De extra onderdelen van het spel in het beheer. Elk veld in `PLUSVELD` komt hier vanzelf bij te staan. */
type Vorm = Record<Pluskey, string>;
let f: Vorm | null = null;
const alsTekst = (r: Record<Pluskey, number>): Vorm =>
    Object.fromEntries(PLUSKEYS.map((k) => [k, String(r[k])])) as Vorm,
  klopt = (k: Pluskey, t: string): boolean =>
    t !== '' && Number(t) >= PLUSVELDEN[k].min && Number(t) <= PLUSVELDEN[k].max;

export function extrabeheer(): TemplateResult {
  const nu = alsTekst(plus()),
    gewoon = alsTekst(STANDAARDPLUS),
    w = (f ??= { ...nu }),
    anders = PLUSKEYS.filter((k) => w[k] !== nu[k]),
    goed = anders.every((k) => klopt(k, w[k]));
  const veld = (k: Pluskey): TemplateResult => {
    const q = PLUSVELDEN[k];
    if (q.eenheid === 'aan')
      return html`<div class="blok">${segment<string>(
        q.naam,
        [
          ['1', 'Aan'],
          ['0', 'Uit'],
        ],
        w[k],
        (x) => {
          w[k] = x;
        },
      )}<small>${q.uitleg}</small></div>`;
    return html`<label class="prijsveld ${w[k] !== nu[k] ? 'anders' : ''}"><span>${q.naam}<small>${q.uitleg} ${q.min.toLocaleString('nl-NL')} tot ${q.max.toLocaleString('nl-NL')}${PLUSEENHEID[q.eenheid]}.${w[k] !== gewoon[k] ? ` Gewoon ${q.gewoon.toLocaleString('nl-NL')}.` : ''}</small></span><span class="procent"><input inputmode="numeric" maxlength=${String(q.max).length} autocomplete="off" aria-label=${q.naam} .value=${live(w[k])} @input=${(
      e: Event,
    ) => {
      w[k] = (e.target as HTMLInputElement).value.replace(/[^\d]/g, '');
      ververs();
    }} />${{ stuks: '', min: 'min', '%': '%', euro: 'euro' }[q.eenheid]}</span></label>`;
  };
  return html`<h2>Extra onderdelen</h2>${melding()}<p class="in0">Hier zet je onderdelen van het spel aan of uit, en stel je ze in. Een wijziging geldt voor iedereen, ook in een dienst die al loopt.</p>
    ${(Object.keys(PLUSGROEP) as Plusgroep[]).map((g) => html`<section class="vak"><h2>${PLUSGROEP[g].naam}</h2><p class="in2">${PLUSGROEP[g].uitleg}</p>${(Object.keys(PLUSVELD[g]) as Pluskey[]).map(veld)}</section>`)}
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!anders.length || !goed || beheer.bezig} @click=${() =>
      void regel({ d: 'plus', plus: Object.fromEntries(anders.map((k) => [k, w[k]])) }).then((ok) => {
        if (ok) f = null;
        scrollTo({ top: 0 });
        ververs();
      })}>${anders.length ? `Bewaar ${anders.length} ${anders.length === 1 ? 'wijziging' : 'wijzigingen'}` : 'Niets gewijzigd'}</button>${
      anders.length
        ? html`<button class="knop" @click=${klik(() => {
            f = null;
          })}>Maak ongedaan</button>`
        : html`<button class="knop" ?disabled=${PLUSKEYS.every((k) => w[k] === gewoon[k])} @click=${klik(() => {
            f = { ...gewoon };
          })}>Zet alles op gewoon</button>`
    }${goed ? '' : html`<p class="fout" role="alert">Een van de getallen valt buiten de grens die erbij staat.</p>`}</div>`;
}
