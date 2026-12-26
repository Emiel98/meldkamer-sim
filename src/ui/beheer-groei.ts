import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { duurder, STANDAARDGROEI, TREDENAAM, type GroeiRegels } from '../spel/groei';
import { euro, POSTSOORT, WAGEN } from '../spel/korps';
import { STANDAARDREGELS } from '../spel/regels';
import { beheer } from './beheer';
import { klik, melding, regel } from './beheer-delen';
import { gebiedbeheer } from './beheer-gebied';
import { segment, ververs } from './staat';

/** Groei in het beheer: hoe snel alles duurder wordt, en hoeveel plek elke trede geeft. */
type Vorm = Record<string, string>;
type Getal = 'post' | 'wagen' | 'mens' | 'cadeau' | 'week';
const GETALLEN: Getal[] = ['post', 'wagen', 'mens', 'cadeau', 'week'],
  KOLOM = ['na', 'posten', 'wagens'] as const;
let f: Vorm | null = null;
const uit = (g: GroeiRegels): Vorm => ({
  aan: g.aan ? '1' : '',
  ...Object.fromEntries(GETALLEN.map((k) => [k, String(g[k])])),
  ...Object.fromEntries(g.treden.flatMap((t, i) => KOLOM.map((k) => [`${i}.${k}`, String(t[k])]))),
});
const terug = (w: Vorm): unknown => ({
  aan: !!w.aan,
  ...Object.fromEntries(GETALLEN.map((k) => [k, w[k]])),
  treden: TREDENAAM.map((_, i) => Object.fromEntries(KOLOM.map((k) => [k, w[`${i}.${k}`]]))),
});
/** Wat iets kost als een korps er al een paar bijkocht, met wat er nu is ingevuld. */
const proef = (prijs: number, procent: string): string =>
  [0, 5, 20, 40].map((n) => euro(duurder(prijs, n, Number(procent) || 0))).join(', ');

/** Groei heeft twee bladen, zodat niet alles onder elkaar staat. */
export type Groeiblad = 'treden' | 'gebied';
let blad: Groeiblad = 'treden';
export const zetGroeiblad = (b: Groeiblad): void => {
  blad = b;
};
const BLADEN: [Groeiblad, string][] = [
  ['treden', 'Treden en prijzen'],
  ['gebied', 'Meldkamers kopen'],
];
export const groeibeheer = (): TemplateResult =>
  html`<h2>Groei</h2><nav class="bladen" aria-label="Onderdelen van Groei">${BLADEN.map(
    ([b, naam]) =>
      html`<button aria-current=${b === blad ? 'page' : 'false'} @click=${klik(() => {
        blad = b;
        beheer.fout = beheer.goed = '';
      })}>${naam}</button>`,
  )}</nav>${blad === 'gebied' ? gebiedbeheer() : tredenbeheer()}`;
function tredenbeheer(): TemplateResult {
  const nu = uit(beheer.regels.groei ?? STANDAARDGROEI),
    gewoon = uit(STANDAARDGROEI),
    w = (f ??= { ...nu }),
    anders = Object.keys(w).filter((k) => w[k] !== nu[k]).length,
    r = beheer.regels;
  const invoer = (k: string, naam: string): TemplateResult =>
    html`<input inputmode="numeric" maxlength="7" autocomplete="off" aria-label=${naam} class=${w[k] !== nu[k] ? 'anders' : ''} .value=${live(w[k])} @input=${(
      e: Event,
    ) => {
      w[k] = (e.target as HTMLInputElement).value.replace(/[^\d]/g, '');
      ververs();
    }} />`;
  const veld = (k: Getal, naam: string, uitleg: string): TemplateResult =>
    html`<label class="prijsveld ${w[k] !== nu[k] ? 'anders' : ''}"><span>${naam}<small>${uitleg}${w[k] !== gewoon[k] ? ` Gewoon ${gewoon[k]}.` : ''}</small></span>${invoer(k, naam)}</label>`;
  return html`${melding()}<p class="in0">Hier bepaal je hoe lang een korps nodig heeft om groot te worden. Een wijziging geldt meteen voor iedereen. Wat iemand al heeft, houdt hij.</p>
    <section class="vak"><h2>Aan of uit</h2><div class="blok">${segment<number>(
      'Groeien in stappen',
      [
        [1, 'Aan'],
        [0, 'Uit, vaste prijzen'],
      ],
      w.aan ? 1 : 0,
      (x) => {
        w.aan = x ? '1' : '';
      },
    )}</div></section>
    ${
      w.aan
        ? html`<section class="vak"><h2>Elke volgende wordt duurder</h2>${veld('post', 'Post, in %', `Een politiebureau kost na 0, 5, 20 en 40 stuks: ${proef(r.post.po ?? POSTSOORT.po.prijs, w.post)}.`)}${veld('wagen', 'Voertuig, in %', `Een noodhulpauto kost na 0, 5, 20 en 40 stuks: ${proef(r.wagen.NH ?? WAGEN.NH.prijs, w.wagen)}.`)}${veld('mens', 'Persoon, in %', `Iemand aannemen kost na 0, 5, 20 en 40 mensen: ${proef(r.mens ?? STANDAARDREGELS.mens, w.mens)}.`)}</section>
    <section class="vak"><h2>Treden</h2><p class="in2">Bij Vanaf staat hoeveel betaalde meldingen nodig zijn. Tussen twee treden komt er steeds wat plek bij.</p><div class="tredetabel"><b>Trede</b><b>Vanaf</b><b>Posten</b><b>Voertuigen</b>${TREDENAAM.map((naam, i) => html`<span>${naam}</span>${i ? invoer(`${i}.na`, `${naam}, na hoeveel meldingen`) : html`<em>Begin</em>`}${invoer(`${i}.posten`, `${naam}, posten`)}${invoer(`${i}.wagens`, `${naam}, voertuigen`)}`)}</div></section>
    <section class="vak"><h2>Beloning</h2>${veld('cadeau', 'Gratis voertuigen bij een nieuwe trede', 'De speler kiest zelf welke.')}${veld('week', 'Weekopdrachten, in % erbij per trede', 'Zo blijven ze de moeite waard als alles duurder wordt.')}</section>`
        : nothing
    }
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!anders || beheer.bezig} @click=${() =>
      void regel({ d: 'groei', groei: terug(w) }).then((ok) => {
        if (ok) f = null;
        scrollTo({ top: 0 });
        ververs();
      })}>${anders ? `Bewaar ${anders} ${anders === 1 ? 'wijziging' : 'wijzigingen'}` : 'Niets gewijzigd'}</button>${
      anders
        ? html`<button class="knop" @click=${klik(() => {
            f = null;
          })}>Maak ongedaan</button>`
        : html`<button class="knop" ?disabled=${Object.keys(w).every((k) => w[k] === gewoon[k])} @click=${klik(() => {
            f = { ...gewoon };
          })}>Zet alles op gewoon</button>`
    }</div>`;
}
