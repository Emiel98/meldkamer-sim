import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { DIENST, DIENSTEN } from '../spel/eenheden';
import {
  AANTALMK,
  gebiedPrijzen,
  MKNAAM,
  STANDAARDGEBIED,
  type GebiedRegels,
  type PrijsRegels,
} from '../spel/gebieden';
import { duurder } from '../spel/groei';
import { euro } from '../spel/korps';
import { beheer, LATENLOS } from './beheer';
import { klik, melding, regel } from './beheer-delen';
import { segment, ververs } from './staat';

/** Meldkamers kopen in het beheer: alles wat een speler hierbij merkt, stel je hier in. */
type Vorm = Record<string, string>;
const GETALLEN = ['prijs', 'stijgt', 'na', 'max', 'wagens', 'plekposten', 'plekwagens'] as const;
/** Er zijn tien meldkamers, dus je kunt er negen bij kopen. */
const STAPPEN = Array.from({ length: AANTALMK - 1 }, (_, i) => i);
let f: Vorm | null = null;
LATENLOS.push(() => {
  f = null;
});
const uit = (g: GebiedRegels): Vorm => ({
  aan: g.aan ? '1' : '',
  samen: g.samen ? '1' : '',
  ...Object.fromEntries(GETALLEN.map((k) => [k, String(g[k])])),
  ...Object.fromEntries(
    DIENSTEN.flatMap((d) => [
      [`p.${d}`, String(g.posten[d])],
      [`m.${d}`, String(g.mensen[d])],
    ]),
  ),
  ...Object.fromEntries(STAPPEN.map((i) => [`stap.${i}`, g.stap?.[i] === undefined ? '' : String(g.stap[i])])),
  ...Object.fromEntries(
    MKNAAM.flatMap((_, i) => [
      [`los.${i}`, g.los[i] === undefined ? '' : String(g.los[i])],
      [`koop.${i}`, g.dicht.includes(i) ? '' : '1'],
    ]),
  ),
});
const terug = (w: Vorm): unknown => ({
  aan: !!w.aan,
  samen: !!w.samen,
  ...Object.fromEntries(GETALLEN.map((k) => [k, w[k]])),
  posten: Object.fromEntries(DIENSTEN.map((d) => [d, w[`p.${d}`]])),
  mensen: Object.fromEntries(DIENSTEN.map((d) => [d, w[`m.${d}`]])),
  stap: Object.fromEntries(STAPPEN.flatMap((i) => (w[`stap.${i}`] ? [[i, w[`stap.${i}`]]] : []))),
  los: Object.fromEntries(MKNAAM.flatMap((_, i) => (w[`los.${i}`] ? [[i, w[`los.${i}`]]] : []))),
  dicht: MKNAAM.flatMap((_, i) => (w[`koop.${i}`] ? [] : [i])),
});

/** De meldkamer waarvan alle prijzen openstaan. */
let open = -1;
const getallen = (w: Vorm, k: 'stap' | 'los', n: number): Record<string, number> =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => i).flatMap((i) => (w[`${k}.${i}`] ? [[i, Number(w[`${k}.${i}`])]] : [])),
  );
/** De prijzen die nu zijn ingevuld, ook als ze nog niet zijn bewaard. */
const prijsRegels = (w: Vorm): PrijsRegels => ({
  prijs: Number(w.prijs) || 0,
  stijgt: Number(w.stijgt) || 0,
  max: Number(w.max) || 1,
  stap: getallen(w, 'stap', STAPPEN.length),
  los: getallen(w, 'los', AANTALMK),
});
/** Eén meldkamer: de naam klapt open en toont wat hij kost als eerste, als tweede en zo door. */
function mkRij(w: Vorm, i: number, eigen: TemplateResult): TemplateResult {
  const naam = MKNAAM[i],
    koop = !!w[`koop.${i}`],
    prijzen = gebiedPrijzen(prijsRegels(w), i),
    uitgeklapt = koop && open === i,
    laatste = prijzen.length;
  const kort = html`<small>1e: ${euro(prijzen[0])}</small>${
    laatste > 1 ? html`<small>${laatste}e: ${euro(prijzen[laatste - 1])}</small>` : nothing
  }`;
  return html`<button class="mknaam" aria-expanded=${uitgeklapt} ?disabled=${!koop} @click=${klik(() => {
    open = uitgeklapt ? -1 : i;
  })}><i aria-hidden="true">${koop ? (uitgeklapt ? '−' : '+') : ''}</i><span>${naam}${koop ? kort : html`<small>Niet te koop</small>`}</span></button>
    <input type="checkbox" aria-label="${naam} te koop" .checked=${live(koop)} @change=${klik(() => {
      w[`koop.${i}`] = koop ? '' : '1';
    })} />${eigen}${
      uitgeklapt
        ? html`<ol class="mkprijzen" aria-label="Prijzen van ${naam}">${prijzen.map((x, n) => html`<li><span>${n + 1}e erbij</span><span>${euro(x)}</span></li>`)}</ol>`
        : nothing
    }`;
}
export function gebiedbeheer(): TemplateResult {
  const nu = uit(beheer.regels.gebied ?? STANDAARDGEBIED),
    gewoon = uit(STANDAARDGEBIED),
    w = (f ??= { ...nu }),
    anders = Object.keys(w).filter((k) => w[k] !== nu[k]).length;
  const invoer = (k: string, naam: string, leeg = ''): TemplateResult =>
    html`<input inputmode="numeric" maxlength="9" autocomplete="off" aria-label=${naam} placeholder=${leeg} class=${w[k] !== nu[k] ? 'anders' : ''} .value=${live(w[k])} @input=${(
      e: Event,
    ) => {
      w[k] = (e.target as HTMLInputElement).value.replace(/[^\d]/g, '');
      ververs();
    }} />`;
  const veld = (k: string, naam: string, uitleg: string): TemplateResult =>
    html`<label class="prijsveld ${w[k] !== nu[k] ? 'anders' : ''}"><span>${naam}<small>${uitleg}${w[k] !== gewoon[k] ? ` Standaard ${gewoon[k]}.` : ''}</small></span>${invoer(k, naam)}</label>`;
  const vraag = (k: string, naam: string, ja: string, nee: string): TemplateResult =>
    segment<number>(
      naam,
      [
        [1, ja],
        [0, nee],
      ],
      w[k] ? 1 : 0,
      (x) => {
        w[k] = x ? '1' : '';
      },
    );
  const reken = (prijs: string, n: number): number => duurder(Number(prijs) || 0, n, Number(w.stijgt) || 0),
    stappen = STAPPEN.slice(0, Math.max(1, Number(w.max) || 1)).map((n) => ({
      n,
      gewoon: reken(w.prijs, n),
      echt: w[`stap.${n}`] ? Number(w[`stap.${n}`]) : reken(w.prijs, n),
    }));
  return html`${melding()}<p class="in0">Een speler kan er een meldkamer bij kopen en daar verder bouwen. Een wijziging geldt meteen voor iedereen. Wat iemand al kocht, houdt hij.</p>
    <section class="vak"><h2>Kopen aan of uit</h2><div class="blok">${vraag('aan', 'Meldkamers kopen', 'Aan', 'Uit')}</div></section>
    ${
      w.aan
        ? html`<section class="vak"><h2>Prijs en voorwaarden</h2>${veld('prijs', 'Prijs van de eerste, in euro', 'Hieronder zie je wat elke volgende dan kost.')}${veld('stijgt', 'Elke volgende duurder, in %', 'Zoveel van de eerste prijs komt er steeds bij.')}${veld('na', 'Pas na hoeveel betaalde meldingen?', 'Bij 0 mag het meteen.')}${veld('max', 'Hooguit hoeveel erbij?', 'Nederland heeft er tien, dus 9 is alles.')}</section>
    <section class="vak"><h2>Prijs per stap<span>Samen ${euro(stappen.reduce((a, x) => a + x.echt, 0))}</span></h2><p class="in2">Dit kost de eerste, de tweede en elke volgende meldkamer erbij. Vul alleen iets in als je een stap zelf wilt bepalen.</p>${stappen.map((x) => html`<label class="prijsveld ${w[`stap.${x.n}`] !== nu[`stap.${x.n}`] ? 'anders' : ''}"><span>${x.n + 1}e erbij: ${euro(x.echt)}${w[`stap.${x.n}`] ? html`<small>Zelf gekozen, anders ${euro(x.gewoon)}</small>` : nothing}</span>${invoer(`stap.${x.n}`, `Prijs van de ${x.n + 1}e meldkamer erbij`, String(x.gewoon))}</label>`)}</section>
    <section class="vak"><h2>Wat krijgt een speler erbij?</h2>${DIENSTEN.map((d) => veld(`p.${d}`, `Gratis posten: ${DIENST[d].toLowerCase()}`, 'De dichtstbijzijnde bij de plaats die de speler kiest.'))}${veld('wagens', 'Gratis voertuigen naar keuze', 'De speler kiest zelf welke.')}${DIENSTEN.map((d) => veld(`m.${d}`, `Gratis mensen: ${DIENST[d].toLowerCase()}`, 'Om zelf aan te nemen.'))}</section>
    <section class="vak"><h2>Extra plek in het korps</h2><p class="in2">Dit komt per gekochte meldkamer boven op de plek van de trede.</p>${veld('plekposten', 'Plek voor posten', 'Ook gratis posten nemen plek in.')}${veld('plekwagens', 'Plek voor voertuigen', '')}</section>
    <section class="vak"><h2>Hoe speelt een speler?</h2><div class="blok">${vraag('samen', 'Mag een speler kiezen voor alle meldkamers?', 'Open, hij kiest zelf', 'Dicht, één per dienst')}<p class="klein">${w.samen ? 'Een speler met meer meldkamers ziet bij zijn dienst: met één meldkamer, of met alle meldkamers. Speelt hij met alle, dan kan een eenheid ver weg moeten en te laat komen.' : 'De speler kiest aan het begin van zijn dienst waar hij werkt. Alleen de voertuigen die daar staan, doen mee. Wil je het voor één speler openzetten, dan doe je dat op zijn pagina onder Korps.'}</p></div></section>
    <section class="vak"><h2>Per meldkamer</h2><p class="in2">De prijs hangt af van hoeveel meldkamers een speler al kocht. Tik op een naam om alle prijzen te zien.</p><p class="in2">Vul een eigen prijs in als deze meldkamer duurder of goedkoper moet zijn. Elke volgende stap komt er dan ${Number(w.stijgt) || 0}% van die prijs bij.</p><div class="mktabel"><b>Meldkamer</b><b>Te koop</b><b>Eigen prijs</b>${MKNAAM.map((naam, i) => mkRij(w, i, invoer(`los.${i}`, `Eigen prijs van ${naam}`, String(stappen[0].echt))))}</div></section>`
        : nothing
    }
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!anders || beheer.bezig} @click=${() =>
      void regel({ d: 'gebied', gebied: terug(w) }).then((ok) => {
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
          })}>Zet alles op standaard</button>`
    }</div>`;
}
