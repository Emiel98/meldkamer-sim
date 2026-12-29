import { html, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import {
  PLOEGPAREN,
  PLUSBLAD,
  PLUSEENHEID,
  plusFout,
  PLUSGROEP,
  PLUSKEYS,
  PLUSVELD,
  PLUSVELDEN,
  STANDAARDPLUS,
  type Plusblad,
  type Plusgroep,
  type Pluskey,
} from '../spel/plus';
import { plus } from '../spel/regels';
import { beheer } from './beheer';
import { klik, melding, regel } from './beheer-delen';
import { segment, ververs } from './staat';

/** De extra onderdelen van het spel in het beheer. Elk veld in `PLUSVELD` komt hier vanzelf bij te staan. */
type Vorm = Record<Pluskey, string>;
let f: Vorm | null = null,
  blad: Plusblad = 'delen';
export const zetExtrablad = (b: Plusblad): void => {
  blad = b;
};
/** Een cijfer staat met een komma op het scherm. */
const waarde = (t: string): number => Number(t.replace(',', '.')),
  schrijf = (n: number): string => String(n).replace('.', ',');
const alsTekst = (r: Record<Pluskey, number>): Vorm =>
    Object.fromEntries(PLUSKEYS.map((k) => [k, schrijf(r[k])])) as Vorm,
  klopt = (k: Pluskey, t: string): boolean =>
    /^\d+(,\d)?$/.test(t) && waarde(t) >= PLUSVELDEN[k].min && waarde(t) <= PLUSVELDEN[k].max;

export function extrabeheer(): TemplateResult {
  const nu = alsTekst(plus()),
    gewoon = alsTekst(STANDAARDPLUS),
    w = (f ??= { ...nu }),
    anders = PLUSKEYS.filter((k) => w[k] !== nu[k]),
    hier = PLUSKEYS.filter((k) =>
      (Object.keys(PLUSGROEP) as Plusgroep[]).some((g) => PLUSGROEP[g].blad === blad && k in PLUSVELD[g]),
    ),
    getallen = anders.every((k) => klopt(k, w[k])),
    // Een maximum onder het minimum en andere combinaties die niet kunnen.
    samen = getallen
      ? plusFout(Object.fromEntries(PLUSKEYS.map((k) => [k, waarde(w[k])])) as Record<Pluskey, number>)
      : '',
    goed = getallen && !samen;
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
    const paar = PLOEGPAREN.find((x) => x[0] === k);
    if (paar) {
      const max = PLUSVELDEN[paar[1]];
      return html`<div class="prijsveld ploegveld ${paar.some((x) => w[x] !== nu[x]) ? 'anders' : ''}"><span>${q.naam.replace(': minimaal', k.startsWith('ploeg') ? '' : ': mensen')}<small>Gewoon ${q.gewoon === max.gewoon ? q.gewoon : `${q.gewoon} tot ${max.gewoon}`}. Het mag 1 tot ${q.max} zijn.</small></span>${paar.map(
        (x, i) =>
          html`<label>${i ? 'Max' : 'Min'}<input inputmode="numeric" maxlength="1" autocomplete="off" aria-label=${PLUSVELDEN[x].naam} .value=${live(w[x])} @input=${(
            e: Event,
          ) => {
            w[x] = (e.target as HTMLInputElement).value.replace(/\D/g, '');
            ververs();
          }} /></label>`,
      )}</div>`;
    }
    if (PLOEGPAREN.some((x) => x[1] === k)) return html``;
    return html`<label class="prijsveld ${w[k] !== nu[k] ? 'anders' : ''}"><span>${q.naam}<small>${q.uitleg} ${q.min.toLocaleString('nl-NL')} tot ${q.max.toLocaleString('nl-NL')}${PLUSEENHEID[q.eenheid]}.${w[k] !== gewoon[k] ? ` Gewoon ${q.gewoon.toLocaleString('nl-NL')}.` : ''}</small></span><span class="procent"><input inputmode=${q.eenheid === 'cijfer' ? 'decimal' : 'numeric'} maxlength=${q.eenheid === 'cijfer' ? 3 : String(q.max).length} autocomplete="off" aria-label=${q.naam} .value=${live(w[k])} @input=${(
      e: Event,
    ) => {
      w[k] = (e.target as HTMLInputElement).value
        .replace('.', ',')
        .replace(q.eenheid === 'cijfer' ? /[^\d,]/g : /[^\d]/g, '');
      ververs();
    }} />${{ liter: 'liter', stuks: '', cijfer: '', sec: 'sec', min: 'min', meter: 'm', '%': '%', euro: 'euro' }[q.eenheid]}</span></label>`;
  };
  return html`<h2>Extra onderdelen</h2>${melding()}<p class="in0">Hier zet je onderdelen van het spel aan of uit, en stel je ze in. Een wijziging geldt voor iedereen, ook in een dienst die al loopt.</p>
    <nav class="bladen" aria-label="Onderdelen van Extra">${(Object.keys(PLUSBLAD) as Plusblad[]).map(
      (b) =>
        html`<button aria-current=${b === blad ? 'page' : 'false'} @click=${klik(() => {
          blad = b;
        })}>${PLUSBLAD[b]}</button>`,
    )}</nav>
    ${(Object.keys(PLUSGROEP) as Plusgroep[]).filter((g) => PLUSGROEP[g].blad === blad).map((g) => html`<section class="vak"><h2>${PLUSGROEP[g].naam}</h2><p class="in2">${PLUSGROEP[g].uitleg}</p>${(Object.keys(PLUSVELD[g]) as Pluskey[]).map(veld)}</section>`)}
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!anders.length || !goed || beheer.bezig} @click=${() =>
      void regel({ d: 'plus', plus: Object.fromEntries(anders.map((k) => [k, waarde(w[k])])) }).then((ok) => {
        if (ok) f = null;
        scrollTo({ top: 0 });
        ververs();
      })}>${anders.length ? `Bewaar ${anders.length} ${anders.length === 1 ? 'wijziging' : 'wijzigingen'}` : 'Niets gewijzigd'}</button>${
      anders.length
        ? html`<button class="knop" @click=${klik(() => {
            f = null;
          })}>Maak ongedaan</button>`
        : html`<button class="knop" ?disabled=${hier.every((k) => w[k] === gewoon[k])} @click=${klik(() => {
            for (const k of hier) w[k] = gewoon[k];
          })}>Zet dit blad op gewoon</button>`
    }${goed ? '' : html`<p class="fout" role="alert">${samen || 'Een van de getallen valt buiten de grens die erbij staat.'}</p>`}</div>`;
}
