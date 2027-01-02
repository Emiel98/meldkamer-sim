import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { MELDINGEN } from '../spel/meldingen';
import { STANDAARDERGER, type ErgerRegels } from '../spel/regels';
import { beheer, LATENLOS } from './beheer';
import { klik, melding, regel } from './beheer-delen';
import { segment, ververs } from './staat';

/** Meldingen die uit de hand kunnen lopen: hoe vaak dat gebeurt, en vanaf wanneer hulp te laat is. */
type Vorm = { aan: string; kans: string; /** procenten boven de streeftijd */ extra: string };
let f: Vorm | null = null;
LATENLOS.push(() => {
  f = null;
});
const uit = (r: ErgerRegels): Vorm => ({
  aan: r.aan ? '1' : '',
  kans: String(r.kans),
  extra: String(r.laat - 100),
});
/** Wat een kans betekent, in gewone woorden. */
function kansTekst(kans: number): string {
  if (!kans) return 'Het gaat dan nooit mis.';
  if (kans >= 100) return 'Het gaat dan altijd mis.';
  const n = Math.round(kans / 10);
  return n && n < 10 && kans % 10 === 0
    ? `Bij ${n} van de 10 meldingen gaat het toch mis.`
    : `Bij ${kans} van de 100 meldingen gaat het toch mis.`;
}
/** Voorbeeld met een streeftijd van tien minuten. */
function laatTekst(extra: number): string {
  const s = Math.round(600 * (1 + extra / 100)),
    rest = s % 60;
  return `${Math.floor(s / 60)}${rest ? `:${String(rest).padStart(2, '0')}` : ''} minuten`;
}
export function ergerbeheer(): TemplateResult {
  const nu = uit(beheer.regels.erger ?? STANDAARDERGER),
    gewoon = uit(STANDAARDERGER),
    w = (f ??= { ...nu }),
    anders = (['aan', 'kans', 'extra'] as const).filter((k) => w[k] !== nu[k]).length,
    kan = MELDINGEN.filter((m) => m.erger).length,
    groot = MELDINGEN.filter((m) => m.groot).length;
  const veld = (k: 'kans' | 'extra', naam: string, uitleg: string): TemplateResult =>
    html`<label class="prijsveld ${w[k] !== nu[k] ? 'anders' : ''}"><span>${naam}<small>${uitleg}${w[k] !== gewoon[k] ? ` Standaard ${gewoon[k]}%.` : ''}</small></span><span class="procent"><input inputmode="numeric" maxlength="3" autocomplete="off" aria-label="${naam}, in procenten" .value=${live(w[k])} @input=${(
      e: Event,
    ) => {
      w[k] = (e.target as HTMLInputElement).value.replace(/[^\d]/g, '');
      ververs();
    }} />%</span></label>`;
  const vast = (naam: string, uitleg: string, wat: string): TemplateResult =>
    html`<div class="prijsveld"><span>${naam}<small>${uitleg}</small></span><b class="uitkomst">${wat}</b></div>`;
  return html`<h2>Erger worden</h2>${melding()}<p class="in0">Een brand slaat over, of een patiënt gaat achteruit. Dat kan bij ${kan} meldingen. Er zijn dan meer eenheden nodig.</p>
    <section class="vak"><h2>Aan of uit</h2><div class="blok">${segment<number>(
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
        ? html`<section class="vak"><h2>Wanneer wordt het erger?</h2>${vast('Er is ruim genoeg hulp', 'De speler stuurde op tijd al extra eenheden.', 'Nooit')}${veld('kans', 'De hulp is op tijd, maar niet extra', kansTekst(Number(w.kans)))}${vast('De hulp is te laat', 'Er is nog niemand, of nog niet genoeg.', 'Altijd')}</section>
          <section class="vak"><h2>Wanneer is hulp te laat?</h2><p class="in2">Elke melding heeft een tijd waarbinnen er hulp moet zijn. Hier kies je hoeveel langer het mag duren.</p>${veld('extra', 'Zoveel langer mag het duren', `Voorbeeld: moet er binnen 10 minuten hulp zijn, dan is het na ${laatTekst(Number(w.extra))} te laat.`)}</section>`
        : nothing
    }
    <p class="klein">Daarnaast zijn er ${groot} grote incidenten. Die groeien altijd, ook als dit uit staat. Welke eenheden bij een melding erbij komen, zie en verander je in de Inzetlijst.</p>
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!anders || !w.kans || !w.extra || beheer.bezig} @click=${() =>
      void regel({ d: 'erger', aan: !!w.aan, kans: w.kans, laat: String(100 + Number(w.extra)) }).then((ok) => {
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
