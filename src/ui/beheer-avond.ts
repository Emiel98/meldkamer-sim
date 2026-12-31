import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import {
  type Avond,
  avonden,
  isVast,
  keusTekst,
  MAXAVONDEIGEN,
  MAXEXTRA,
  MAXKEUS,
  soortTekst,
  STANDAARDAVOND,
} from '../spel/avond';
import type { SpelerInfo } from '../spel/account';
import { MELDINGEN, SOORTEN, type SoortId } from '../spel/meldingen';
import { SOORTGROEPEN } from '../spel/soortgroepen';
import { beheer, haalAccounts, LATENLOS, mag } from './beheer';
import { vraagServer } from './net';
import { doe, eerst, klik, melding, naarTab, openSpeler, regel, zeker } from './beheer-delen';
import { ic } from './icons';
import { segment, ververs } from './staat';

/** Soort avond in het beheer: welke meldingen er boven op de standaardmeldingen bij komen. */
interface Vorm {
  id: string;
  aan: boolean;
  naam: string;
  extra: string;
  soorten: Set<SoortId>;
}
let f: Vorm | null = null,
  open = '';
LATENLOS.push(() => {
  f = null;
  open = '';
});
const uit = (a: Avond): Vorm => ({
  id: a.id,
  aan: a.aan,
  naam: a.naam,
  extra: String(a.extra),
  soorten: new Set(a.soorten),
});
/** Hoeveel meldingen er vanzelf kunnen komen, per soort. */
function aantallen(): Map<SoortId, number> {
  const n = new Map<SoortId, number>();
  for (const m of MELDINGEN)
    if (!m.uit && !m.lastig && !m.na && !m.feest) n.set(m.soort[0], (n.get(m.soort[0]) ?? 0) + 1);
  return n;
}
const veld = (naam: string, w: string, zet: (t: string) => void, cijfers: boolean, max: number): TemplateResult =>
  html`<label class="naamveld">${naam}<input inputmode=${cijfers ? 'numeric' : 'text'} maxlength=${max} autocomplete="off" .value=${live(w)} @input=${(
    e: Event,
  ) => {
    zet((e.target as HTMLInputElement).value);
    ververs();
  }} /></label>`;
function groep(w: Vorm, g: (typeof SOORTGROEPEN)[number], n: Map<SoortId, number>): TemplateResult | typeof nothing {
  const l = g.l.filter((s) => n.get(s) || w.soorten.has(s)),
    gekozen = l.filter((s) => w.soorten.has(s)),
    is = open === g.id;
  if (!l.length) return nothing;
  return html`<button type="button" class="doerij" aria-expanded=${is} @click=${klik(() => {
    open = is ? '' : g.id;
  })}><span>${g.naam}<small>${gekozen.length ? soortTekst(gekozen) : 'Niets gekozen'}</small></span><b>${gekozen.length} van ${l.length}</b></button>${
    is
      ? html`<div class="avondsoorten">${l.map(
          (s) =>
            html`<label class="vink"><input type="checkbox" .checked=${live(w.soorten.has(s))} @change=${klik(() => {
              if (!w.soorten.delete(s)) w.soorten.add(s);
            })} /><span>${SOORTEN[s].naam}<small>${n.get(s) ?? 0} ${n.get(s) === 1 ? 'melding' : 'meldingen'}</small></span></label>`,
        )}<button type="button" class="knop" @click=${klik(() => {
          for (const s of l)
            if (gekozen.length === l.length) w.soorten.delete(s);
            else w.soorten.add(s);
        })}>${gekozen.length === l.length ? 'Kies niets' : 'Kies alles'}</button></div>`
      : nothing
  }`;
}
function vorm(w: Vorm): TemplateResult {
  const n = aantallen(),
    som = [...w.soorten].reduce((a, s) => a + (n.get(s) ?? 0), 0),
    pct = Number(w.extra) || 0;
  return html`<div class="blok seizoenvorm">${
    w.id === 'oudnieuw'
      ? segment<number>(
          'Begint deze avond vanzelf op 31 december?',
          [
            [1, 'Ja, om zes uur'],
            [0, 'Nee'],
          ],
          w.aan ? 1 : 0,
          (x) => {
            w.aan = !!x;
          },
        )
      : nothing
  }<div class="tweevak">${veld('Naam', w.naam, (t) => (w.naam = t), false, 30)}${veld('Extra meldingen, in %', w.extra, (t) => (w.extra = t), true, 3)}</div><p class="klein">${
    pct
      ? `Op elke 10 standaardmeldingen komen er ongeveer ${(pct / 10).toLocaleString('nl-NL')} bij.`
      : 'Bij 0 komt er niets bij.'
  } Hooguit ${MAXEXTRA}%.${w.id === 'oudnieuw' ? ' De meldingen over vuurwerk horen er altijd bij.' : ''}</p></div>
    <p class="in2"><b>Welke meldingen komen erbij?</b> ${w.soorten.size ? `Uit ${som} meldingen.` : 'Nog niets gekozen.'}</p>${SOORTGROEPEN.map((g) => groep(w, g, n))}
    <div class="blok seizoenvorm"><div class="actierij los"><button class="knop groen" ?disabled=${beheer.bezig || !w.extra || w.naam.trim().length < 3 || (!w.soorten.size && w.id !== 'oudnieuw')} @click=${() =>
      void regel({
        d: 'avond',
        avond: { aan: w.id !== 'oudnieuw' || w.aan, naam: w.naam, extra: w.extra, soorten: [...w.soorten] },
        ...(w.id ? { id: w.id } : {}),
      }).then((ok) => {
        if (ok) f = null;
        ververs();
      })}>${w.id ? 'Bewaar' : 'Zet erbij'}</button>${
      isVast(w.id)
        ? html`<button class="knop" @click=${klik(() => {
            if (isVast(w.id)) f = uit({ id: w.id, ...STANDAARDAVOND[w.id] });
          })}>Vul standaardwaarden in</button>`
        : nothing
    }<button class="knop" @click=${klik(() => {
      f = null;
      beheer.fout = '';
    })}>Toch niet</button></div></div>`;
}
const stand = (a: Avond): string =>
  `${a.id === 'oudnieuw' ? `Vuurwerk en branden op straat. Begint op 31 december ${a.aan ? 'vanzelf' : 'niet vanzelf'}. ` : ''}${a.extra && a.soorten.length ? `${a.extra}% extra: ${soortTekst(a.soorten)}` : ''}`;
/** Tik een avond aan of uit. Zit het vol, dan gaat de eerste eruit. */
function avondkiezer(nu: string[], zet: (ids: string[]) => void): TemplateResult {
  const dicht = beheer.bezig;
  return html`<div class="avondkiezer" role="group" aria-label="Soort avond"><button type="button" class="knop ${nu.length ? '' : 'aan'}" aria-pressed=${!nu.length} ?disabled=${dicht} @click=${() => {
    if (nu.length) zet([]);
  }}>Standaard</button>${avonden(beheer.regels).map((a) => {
    const is = nu.includes(a.id);
    return html`<button type="button" class="knop ${is ? 'aan' : ''}" aria-pressed=${is} ?disabled=${dicht} @click=${() => zet(is ? nu.filter((x) => x !== a.id) : [...nu, a.id].slice(-MAXKEUS))}>${a.naam}</button>`;
  })}</div>`;
}
/** Bij één speler: zoals iedereen, of een eigen keuze. */
export function spelerAvond(a: SpelerInfo): TemplateResult | typeof nothing {
  if (!mag('spelers')) return nothing;
  const iedereen = beheer.regels.avondkeus ?? [],
    zet = (ids: string[] | null): void =>
      void doe(async () => {
        await vraagServer('/api/beheer/speler', { sleutel: a.sleutel, doe: 'avond', ids });
        await haalAccounts();
        return ids
          ? `${a.naam} krijgt nu: ${keusTekst(beheer.regels, ids)}.`
          : `${a.naam} krijgt weer dezelfde avond als iedereen.`;
      });
  return html`<section class="vak"><h2>Soort avond<span>${a.avond ? 'Eigen keuze' : 'Zoals iedereen'}</span></h2><div class="blok">${segment<number>(
    'Welke avond krijgt deze speler?',
    [
      [0, `Zoals iedereen: ${keusTekst(beheer.regels, iedereen).toLowerCase()}`],
      [1, 'Eigen keuze'],
    ],
    a.avond ? 1 : 0,
    (x) => {
      if (!!x !== !!a.avond) zet(x ? [...iedereen] : null);
    },
    true,
  )}${a.avond ? html`<p>Hooguit ${MAXKEUS} tegelijk. Een dienst die al loopt, volgt meteen.</p>${avondkiezer(a.avond, zet)}` : nothing}</div></section>`;
}
export function avondbeheer(): TemplateResult {
  const l = avonden(beheer.regels),
    zet = (v: Vorm | null): void => {
      f = v;
      open = '';
      beheer.fout = beheer.goed = '';
    };
  const nu = beheer.regels.avondkeus ?? [],
    apart = beheer.accounts.filter((a) => a.avond);
  return html`<h2>Soort avond</h2>${melding()}<section class="vak"><h2>Wat voor avond is het nu?<span>${keusTekst(beheer.regels, nu)}</span></h2><div class="blok"><p>Dit geldt voor alle spelers, ook in een dienst die al loopt. Kies er hooguit ${MAXKEUS} tegelijk.</p>${avondkiezer(nu, (ids) => void regel({ d: 'avondkeus', ids }))}</div></section>
    <section class="vak"><h2>Spelers met een eigen avond<span>${apart.length || 'Geen'}</span></h2>${apart.map(
      (a) =>
        html`<button class="doerij" @click=${() => {
          naarTab('spelers');
          openSpeler(a.sleutel);
        }}><span>${a.naam}<small>${keusTekst(beheer.regels, a.avond!)}</small></span>${ic.verder}</button>`,
    )}${apart.length ? nothing : html`<p class="in2">Open een speler om alleen voor hem iets anders te kiezen.</p>`}</section>
    <section class="vak"><h2>Soorten avond<span>${l.length}</span></h2><p class="in2">Deze meldingen komen boven op de standaardmeldingen. Pas hier aan wat er bij een avond hoort, of maak er zelf een.</p>${l.map(
      (a) => {
        const is = f?.id === a.id;
        return html`<div class="seizoenrij"><span><b>${a.naam}</b><small>${stand(a)}</small></span><button class="knop ${is ? 'aan' : ''}" aria-expanded=${is} @click=${klik(() => zet(is ? null : uit(a)))}>${is ? 'Sluit' : 'Pas aan'}</button>${
          isVast(a.id)
            ? nothing
            : html`<button class="knop ${zeker(a.id) ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(a.id, () => void regel({ d: 'avondweg', id: a.id }))}>${zeker(a.id) ? 'Zeker?' : 'Haal weg'}</button>`
        }</div>${is ? vorm(f!) : nothing}`;
      },
    )}${
      f && !f.id
        ? vorm(f)
        : (beheer.regels.avondeigen?.length ?? 0) >= MAXAVONDEIGEN
          ? nothing
          : html`<button class="doerij" @click=${klik(() => zet({ id: '', aan: true, naam: '', extra: '50', soorten: new Set() }))}><span>Maak zelf een soort avond</span>${ic.verder}</button>`
    }</section>`;
}
