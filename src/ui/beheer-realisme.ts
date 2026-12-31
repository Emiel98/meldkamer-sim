import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import {
  DEEL,
  DELEN,
  EENHEID,
  NIVEAU,
  NIVEAUNAAM,
  niveauVan,
  REALISMEGETAL,
  REALISMEVELD,
  STANDAARDREALISME,
  type Deel,
  type Niveau,
  type RealismeRegels,
} from '../spel/realisme';
import { MELDINGEN } from '../spel/meldingen';
import { hulpMaal } from '../spel/sim/meehelpen';
import { behandel } from '../spel/sim/patient';
import { beheer, LATENLOS } from './beheer';
import { klik, melding, regel } from './beheer-delen';
import { segment, ververs } from './staat';

/** Realisme in het beheer: hoe bellers en eenheden doen, en hoe het cijfer wordt berekend. */
type Getal = (typeof REALISMEGETAL)[number];
type Vorm = Record<string, string>;
let f: Vorm | null = null;
LATENLOS.push(() => {
  f = null;
});
const uit = (r: RealismeRegels): Vorm => ({
  ...Object.fromEntries(REALISMEGETAL.map((k) => [k, String(r[k])])),
  sitrep: r.sitrep ? '1' : '',
  samen: r.samen ? '1' : '',
  ...Object.fromEntries(DELEN.map((k) => [`w.${k}`, String(r.weging[k])])),
});
const terug = (w: Vorm): Record<string, unknown> => ({
  ...Object.fromEntries(REALISMEGETAL.map((k) => [k, w[k]])),
  sitrep: !!w.sitrep,
  samen: !!w.samen,
  weging: Object.fromEntries(DELEN.map((k) => [k, w[`w.${k}`]])),
});
/** De ingevulde getallen, om te zien welke moeilijkheid dat is. */
const alsRegels = (w: Vorm): RealismeRegels =>
  ({
    ...Object.fromEntries(REALISMEGETAL.map((k) => [k, Number(w[k] || NaN)])),
    sitrep: !!w.sitrep,
    samen: !!w.samen,
  }) as unknown as RealismeRegels;
const goed = (w: Vorm): boolean =>
  REALISMEGETAL.every((k) => {
    const n = Number(w[k] || NaN),
      q = REALISMEVELD[k];
    return (q.nul && n === 0) || (n >= q.min && n <= q.max);
  }) && DELEN.every((k) => w[`w.${k}`] !== '' && Number(w[`w.${k}`]) <= 300);

const NIVEAUTEKST: Record<Niveau, string> = {
  rustig: 'Minder emotie, meer geduld en anderhalf keer zoveel tijd voor een goed cijfer.',
  gewoon: 'Zoals het spel is bedoeld.',
  zwaar: 'Bellers hangen eerder op, er gaat vaker iets mis en je krijgt minder tijd.',
};
/** Wat de ingevulde getallen betekenen, in minuten. */
function duurtabel(w: Vorm): TemplateResult | typeof nothing {
  if (!(['werk', 'hulp', 'extra', 'duur'] as const).every((k) => w[k] !== '')) return nothing;
  const l = MELDINGEN.filter((m) => m.nodig.some((x) => !['AMB', 'ZA'].includes(x.rol[0])) && !m.rit && !m.cel)
      .map((m) => m.duur)
      .sort((a, b) => a - b),
    max = Number(w.duur) * 60,
    tijd = (sec: number): number => {
      const x = (sec * Number(w.werk)) / 100;
      return max ? Math.min(x, max) : x;
    },
    kolommen = Array.from({ length: Math.min(5, Number(w.extra)) + 1 }, (_, n) => n),
    min = (sec: number, n: number): string =>
      `${(Math.round((sec * hulpMaal(n, Number(w.hulp))) / 6) / 10).toLocaleString('nl-NL')} min`,
    rij = (naam: string, sec: number): TemplateResult =>
      html`<tr><th scope="row">${naam}</th>${kolommen.map((n) => html`<td>${min(sec, n)}</td>`)}</tr>`;
  return html`<div class="uitleg"><p class="in2">Zo lang duurt het werk vanaf dat alle hulp ter plaatse is:</p><table><thead><tr><th></th>${kolommen.map((n) => html`<th>${n ? `${n} extra` : 'Precies genoeg'}</th>`)}</tr></thead><tbody>${rij('Korte melding', tijd(l[Math.floor(l.length * 0.1)]))}${rij('Gewone melding', tijd(l[Math.floor(l.length / 2)]))}${rij('Lange melding', tijd(l[Math.floor(l.length * 0.9)]))}${rij('Patiënt met spoed', behandel(1, tijd))}</tbody></table></div>`;
}
export function realismebeheer(): TemplateResult {
  const nu = uit({ ...STANDAARDREALISME, ...beheer.regels.realisme }),
    gewoon = uit(STANDAARDREALISME),
    w = (f ??= { ...nu }),
    anders = Object.keys(w).filter((k) => w[k] !== nu[k]).length,
    niveau = niveauVan(alsRegels(w)),
    som = DELEN.reduce((n, k) => n + (Number(w[`w.${k}`]) || 0), 0);
  const invoer = (k: string, naam: string, teken: string): TemplateResult =>
    html`<span class="procent"><input inputmode="numeric" maxlength="3" autocomplete="off" aria-label=${naam} .value=${live(w[k])} @input=${(
      e: Event,
    ) => {
      w[k] = (e.target as HTMLInputElement).value.replace(/[^\d]/g, '');
      ververs();
    }} />${teken}</span>`;
  const veld = (k: Getal): TemplateResult => {
    const q = REALISMEVELD[k];
    return html`<label class="prijsveld ${w[k] !== nu[k] ? 'anders' : ''}"><span>${q.naam}<small>${q.uitleg} ${q.min} tot ${q.max}${EENHEID[q.eenheid]}.${w[k] !== gewoon[k] ? ` Standaard ${gewoon[k]}.` : ''}</small></span>${invoer(k, q.naam, q.eenheid)}</label>`;
  };
  const weging = (k: Deel): TemplateResult => {
    const id = `w.${k}`;
    return html`<label class="prijsveld ${w[id] !== nu[id] ? 'anders' : ''}"><span>${DEEL[k].naam}<small>${DEEL[k].uitleg}</small></span>${invoer(id, `Weging van ${DEEL[k].naam.toLowerCase()}`, '%')}</label>`;
  };
  const aanUit = (k: 'sitrep' | 'samen', naam: string): TemplateResult =>
    html`<div class="blok">${segment<number>(
      naam,
      [
        [1, 'Aan'],
        [0, 'Uit'],
      ],
      w[k] ? 1 : 0,
      (x) => {
        w[k] = x ? '1' : '';
      },
    )}</div>`;
  return html`<h2>Realisme en beoordeling</h2>${melding()}<p class="in0">Hier bepaal je hoe bellers en eenheden zich gedragen, en hoe het cijfer wordt berekend. Een wijziging geldt voor iedereen, ook in een dienst die al loopt.</p>
    <div class="vakken"><section class="vak"><h2>Moeilijkheid</h2><div class="blok">${segment<Niveau | ''>(
      'Begin met een van deze drie',
      (Object.keys(NIVEAU) as Niveau[]).map((n): [Niveau, string] => [n, NIVEAUNAAM[n]]),
      niveau ?? '',
      (n) => {
        if (!n) return;
        const { sitrep, samen, ...rest } = NIVEAU[n];
        for (const [k, v] of Object.entries(rest)) w[k] = String(v);
        w.sitrep = sitrep ? '1' : '';
        w.samen = samen ? '1' : '';
      },
    )}</div><p class="in2">${niveau ? NIVEAUTEKST[niveau] : 'Eigen instelling. Kies een van de drie om opnieuw te beginnen.'} De weging en hoe lang een melding duurt, veranderen hier niet mee.</p></section>
    <section class="vak"><h2>Bellers</h2>${(['emotie', 'spontaan', 'wegval', 'ophang', 'wacht', 'terugbel'] as const).map(veld)}</section>
    <section class="vak"><h2>Hoe lang een melding duurt</h2>${(['werk', 'hulp', 'extra', 'duur'] as const).map(veld)}${duurtabel(w)}</section>
    <section class="vak"><h2>Eenheden</h2>${(['porto', 'dringend', 'onverwacht'] as const).map(veld)}${aanUit('sitrep', 'Tussendoor vertellen hoe het gaat')}${aanUit('samen', 'Vertellen dat diensten samen afstemmen')}<p class="in2">Of een melding erger wordt, stel je in bij Erger.</p></section>
    <section class="vak"><h2>Beoordeling</h2>${veld('tijd')}<p class="in2">Hieronder staat hoe zwaar elk onderdeel telt. Bij 100% telt het één keer mee, bij 200% dubbel en bij 0% niet. ${som ? '' : 'Laat minstens drie onderdelen meetellen.'}</p>${DELEN.map(weging)}</section></div>
    <div class="bewaarbalk"><button class="knop groen groot" ?disabled=${!anders || !goed(w) || beheer.bezig} @click=${() =>
      void regel({ d: 'realisme', realisme: terug(w) }).then((ok) => {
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
    }${goed(w) ? nothing : html`<p class="fout" role="alert">Een van de getallen valt buiten de grens die erbij staat.</p>`}</div>`;
}
