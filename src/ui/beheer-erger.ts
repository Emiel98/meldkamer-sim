import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { MELDINGEN } from '../spel/meldingen';
import { STANDAARDERGER, type ErgerRegels } from '../spel/regels';
import { beheer } from './beheer';
import { klik, melding, regel } from './beheer-delen';
import { segment, ververs } from './staat';

/** Meldingen die uit de hand kunnen lopen: hoe vaak dat gebeurt, en wanneer een beller terugbelt. */
type Vorm = { aan: string; kans: string; laat: string };
let f: Vorm | null = null;
const uit = (r: ErgerRegels): Vorm => ({ aan: r.aan ? '1' : '', kans: String(r.kans), laat: String(r.laat) });
export function ergerbeheer(): TemplateResult {
  const nu = uit(beheer.regels.erger ?? STANDAARDERGER),
    gewoon = uit(STANDAARDERGER),
    w = (f ??= { ...nu }),
    anders = (['aan', 'kans', 'laat'] as const).filter((k) => w[k] !== nu[k]).length,
    kan = MELDINGEN.filter((m) => m.erger).length,
    groot = MELDINGEN.filter((m) => m.groot).length;
  const veld = (k: 'kans' | 'laat', naam: string, uitleg: string): TemplateResult =>
    html`<label class="prijsveld ${w[k] !== nu[k] ? 'anders' : ''}"><span>${naam}<small>${uitleg}${w[k] !== gewoon[k] ? ` Gewoon ${gewoon[k]}.` : ''}</small></span><input inputmode="numeric" maxlength="3" autocomplete="off" aria-label=${naam} .value=${live(w[k])} @input=${(
      e: Event,
    ) => {
      w[k] = (e.target as HTMLInputElement).value.replace(/[^\d]/g, '');
      ververs();
    }} /></label>`;
  return html`<h2>Erger worden</h2>${melding()}<p class="in0">Bij ${kan} meldingen kan het uit de hand lopen: een brand slaat over, een patiënt gaat achteruit. Is er op tijd genoeg hulp, dan blijft het vaak klein. Daarnaast zijn er ${groot} grote incidenten waarbij je altijd moet opschalen.</p>
    <section class="vak"><h2>Mag een melding erger worden?</h2><div class="blok">${segment<number>(
      'Mag een melding erger worden?',
      [
        [1, 'Aan'],
        [0, 'Uit'],
      ],
      w.aan ? 1 : 0,
      (x) => {
        w.aan = x ? '1' : '';
      },
    )}</div></section>
    ${
      w.aan
        ? html`<section class="vak"><h2>Hoe vaak wordt het erger?</h2>${veld('kans', 'Kans als er op tijd hulp is, in %', 'Bij 0 wordt het alleen erger als er te laat genoeg hulp is.')}${veld('laat', 'Beller belt terug na, in % van de streeftijd', 'Is er dan nog niemand, dan wordt het erger. 100 is precies de streeftijd.')}</section>`
        : nothing
    }
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!anders || beheer.bezig} @click=${() =>
      void regel({ d: 'erger', aan: !!w.aan, kans: w.kans, laat: w.laat }).then((ok) => {
        if (ok) f = null;
        scrollTo({ top: 0 });
        ververs();
      })}>${anders ? `Bewaar ${anders} ${anders === 1 ? 'wijziging' : 'wijzigingen'}` : 'Niets gewijzigd'}</button>${
      anders
        ? html`<button class="knop" @click=${klik(() => {
            f = null;
          })}>Maak ongedaan</button>`
        : nothing
    }</div>`;
}
