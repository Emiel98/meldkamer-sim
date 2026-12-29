import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { type Avond, avonden, isVast, MAXAVONDEIGEN, MAXEXTRA, soortTekst, STANDAARDAVOND } from '../spel/avond';
import { MELDINGEN, SOORTEN, type SoortId } from '../spel/meldingen';
import { SOORTGROEPEN } from '../spel/soortgroepen';
import { beheer, LATENLOS } from './beheer';
import { eerst, klik, regel, zeker } from './beheer-delen';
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
  return html`<div class="blok seizoenvorm">${segment<number>(
    'Kan een speler deze avond kiezen?',
    [
      [1, 'Ja'],
      [0, 'Nee'],
    ],
    w.aan ? 1 : 0,
    (x) => {
      w.aan = !!x;
    },
  )}<div class="tweevak">${veld('Naam', w.naam, (t) => (w.naam = t), false, 30)}${veld('Extra meldingen, in %', w.extra, (t) => (w.extra = t), true, 3)}</div><p class="klein">${
    pct
      ? `Op elke 10 standaardmeldingen komen er ongeveer ${(pct / 10).toLocaleString('nl-NL')} bij.`
      : 'Bij 0 komt er niets bij.'
  } Hooguit ${MAXEXTRA}%.${w.id === 'oudnieuw' ? ' De meldingen over vuurwerk horen er altijd bij. Op 31 december begint deze avond vanzelf om zes uur, als hij aanstaat.' : ''}</p></div>
    <p class="in2"><b>Welke meldingen komen erbij?</b> ${w.soorten.size ? `Uit ${som} meldingen.` : 'Nog niets gekozen.'}</p>${SOORTGROEPEN.map((g) => groep(w, g, n))}
    <div class="blok seizoenvorm"><div class="actierij los"><button class="knop groen" ?disabled=${beheer.bezig || !w.extra || w.naam.trim().length < 3 || (!w.soorten.size && w.id !== 'oudnieuw')} @click=${() =>
      void regel({
        d: 'avond',
        avond: { aan: w.aan, naam: w.naam, extra: w.extra, soorten: [...w.soorten] },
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
  `${a.aan ? '' : 'Uit. '}${a.id === 'oudnieuw' ? 'Vuurwerk en branden op straat. ' : ''}${a.extra && a.soorten.length ? `${a.extra}% extra: ${soortTekst(a.soorten)}` : ''}`;
export function avondbeheer(): TemplateResult {
  const l = avonden(beheer.regels),
    zet = (v: Vorm | null): void => {
      f = v;
      open = '';
      beheer.fout = beheer.goed = '';
    };
  return html`<section class="vak"><h2>Soort avond<span>${l.filter((a) => a.aan).length} te kiezen</span></h2><p class="in2">Een speler kiest er een bij zijn dienst. Deze meldingen komen boven op de standaardmeldingen. Een dienst die al loopt, houdt wat hij had.</p>${l.map(
    (a) => {
      const is = f?.id === a.id;
      return html`<div class="seizoenrij ${a.aan ? '' : 'uit'}"><span><b>${a.naam}</b><small>${stand(a)}</small></span><button class="knop ${is ? 'aan' : ''}" aria-expanded=${is} @click=${klik(() => zet(is ? null : uit(a)))}>${is ? 'Sluit' : 'Pas aan'}</button>${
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
