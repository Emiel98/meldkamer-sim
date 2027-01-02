/** Het scherm na je dienst: eerst hoe het ging, daaronder elke melding. */
import { html, nothing, type TemplateResult } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { euro } from '../spel/korps';
import { DEEL, type Deel } from '../spel/realisme';
import { klok, type Cijfer, type Spel } from '../spel/sim';
import { acc } from './account';
import { layoutvraag } from './instel';
import { korpsnaam } from './korps';
import { oordeelRij } from './oordeel';
import { extraVoor, loonVoor, naarBegin } from './regie';
import { cijferKlas, duurTekst, gemiddeld, getal, samen, ververs } from './staat';

type Klas = 'g' | 'm' | 's';
const KLASSEN: [Klas, string][] = [
  ['g', 'Goed'],
  ['m', 'Voldoende'],
  ['s', 'Onvoldoende'],
];
/** Welke meldingen je ziet. Hoort bij één dienst, dus bij een andere begint het opnieuw. */
let toon: { van: Spel | null; klas: Klas | '' } = { van: null, klas: '' };

/** Het gemiddelde per onderdeel, het beste vooraan. Alleen meldingen met een volledig rapport tellen mee. */
export function perDeel(l: Cijfer[]): [Deel, number][] {
  const som = new Map<Deel, [number, number]>();
  for (const [d, n] of l.flatMap((c) => c.rapport?.delen ?? [])) {
    const [a, k] = som.get(d) ?? [0, 0];
    som.set(d, [a + n, k + 1]);
  }
  return [...som].map(([d, [a, k]]): [Deel, number] => [d, a / k]).sort((a, b) => b[1] - a[1]);
}
export const oordeelTekst = (c: number): string =>
  c >= 9
    ? 'Uitstekend gewerkt'
    : c >= 7.5
      ? 'Goed gewerkt'
      : c >= 5.5
        ? 'Voldoende, er zit meer in'
        : 'Dit kan beter, probeer het nog eens';

const tegel = (naam: string, w: unknown, bij: unknown = nothing): TemplateResult =>
  html`<div><small>${naam}</small><b>${w}</b>${bij === nothing ? nothing : html`<span>${bij}</span>`}</div>`;

export function rapport(x: Spel): TemplateResult {
  const l = x.cijfers,
    loon = samen.baas && x.loon && acc.info?.korps ? l.map((c) => loonVoor(x, c)) : null,
    som = loon?.reduce((a, b) => a + b.netto, 0) ?? 0,
    bij = loon ? l.reduce((a, _, i) => a + extraVoor(x, i), 0) : 0,
    terug = loon ? `Terug naar ${korpsnaam()}` : 'Terug naar het begin',
    kop = html`<header class="rapkop"><h1>Je dienst zit erop</h1><button class="knop groen" aria-label=${terug} @click=${naarBegin}><span class="lang">${terug}</span><span class="kort">Terug</span></button></header>`;
  if (!l.length) return html`<main class="rapport">${kop}<p>Er zijn geen meldingen afgerond.</p></main>`;
  if (toon.van !== x) toon = { van: x, klas: '' };
  const gem = gemiddeld(x),
    ritten = l.flatMap((c) => (c.aanrij === undefined ? [] : [c.aanrij])),
    delen = perDeel(l),
    per = (k: Klas): number => l.filter((c) => cijferKlas(c.cijfer) === k).length,
    rijen = l.map((c, i) => ({ c, i })).filter(({ c }) => !toon.klas || cijferKlas(c.cijfer) === toon.klas),
    beste = l.reduce((a, c) => (c.cijfer > a.cijfer ? c : a));
  return html`<main class="rapport">${kop}
    <section class="rapstaat" aria-label="Je dienst in cijfers">
      <div class="rapcijfer"><span class="cijfer ${cijferKlas(gem)}">${getal(gem)}</span><p><b>${oordeelTekst(gem)}</b><span>${samen.leden.length > 1 ? 'Samen gespeeld, van' : 'Van'} ${klok(x, 0, false)} tot ${klok(x, x.tijd, false)}</span></p></div>
      <div class="raptegels">${tegel('Meldingen', l.length, `Beste cijfer ${getal(beste.cijfer)}`)}${loon ? tegel('Verdiend', euro(som), bij ? `En ${euro(bij)} voor weekopdrachten` : nothing) : nothing}${
        ritten.length
          ? tegel(
              'Eerste hulp er na',
              duurTekst(ritten.reduce((a, b) => a + b, 0) / ritten.length),
              `Snelste ${duurTekst(Math.min(...ritten))}`,
            )
          : nothing
      }</div>
      ${
        delen.length
          ? html`<div class="rapdelen"><h2>Per onderdeel</h2><dl>${delen.map(
              ([d, n]) =>
                html`<div title=${DEEL[d]?.uitleg ?? ''}><dt>${DEEL[d]?.naam ?? d}</dt><dd><i class=${cijferKlas(n)} style="--n:${n * 10}%"></i><b>${getal(n)}</b></dd></div>`,
            )}</dl></div>`
          : nothing
      }
    </section>
    ${layoutvraag(x)}
    <section class="raplijst"><h2>Je meldingen</h2>
      ${
        l.length > 1
          ? html`<div class="rapfilter"><div class="rapbalk" aria-hidden="true">${KLASSEN.map(([k]) => (per(k) ? html`<i class=${k} style="flex:${per(k)}"></i>` : nothing))}</div>
      <div class="rapknoppen" role="group" aria-label="Welke meldingen">${(
        [['', 'Alles'], ...KLASSEN] as [Klas | '', string][]
      ).map(([k, t]) => {
        const n = k ? per(k) : l.length;
        return html`<button type="button" class="knop ${toon.klas === k ? 'aan' : ''}" ?disabled=${!n} aria-pressed=${toon.klas === k} @click=${() => {
          toon.klas = k;
          ververs();
        }}>${k ? html`<i class=${k}></i>` : nothing}${t} <b>${n}</b></button>`;
      })}</div></div>`
          : nothing
      }
      ${repeat(
        rijen,
        ({ i }) => i,
        ({ c, i }) => oordeelRij(c, loon?.[i], l.length === 1),
      )}</section></main>`;
}
