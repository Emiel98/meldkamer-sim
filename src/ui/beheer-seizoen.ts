import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { plus } from '../spel/regels';
import {
  beloning,
  MAXSEIZOENEIGEN,
  periode,
  periodeTekst,
  schuift,
  SEIZOEN,
  seizoenen,
  STANDAARDSEIZOEN,
  type Seizoen,
  type SeizoenId,
} from '../spel/seizoen';
import { beheer, LATENLOS } from './beheer';
import { gaNaar } from './beheer-menu';
import { eerst, klik, regel, zeker } from './beheer-delen';
import { seizoenpenning } from './eretekens';
import { ic } from './icons';
import { segment, ververs } from './staat';

/** Seizoensacties in het beheer: de vaste aanpassen, en zelf een maken. Staat onder Evenementen. */
interface Vorm {
  id: string;
  naam: string;
  ding: string;
  aan: boolean;
  van: string;
  tot: string;
  doel: string;
  geld: string;
  munt: string;
  prem: string;
}
let f: Vorm | null = null;
LATENLOS.push(() => {
  f = null;
});
const MAAND = Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(2026, i, 1)).toLocaleDateString('nl-NL', { month: 'long', timeZone: 'UTC' }),
  ),
  twee = (n: number): string => String(n).padStart(2, '0');
const veld = (naam: string, w: string, zet: (t: string) => void, cijfers = true, max = 8): TemplateResult =>
  html`<label class="naamveld">${naam}<input inputmode=${cijfers ? 'numeric' : 'text'} maxlength=${max} autocomplete="off" .value=${live(w)} @input=${(
    e: Event,
  ) => {
    zet((e.target as HTMLInputElement).value);
    ververs();
  }} /></label>`;
/** Een dag zonder jaar: elk jaar dezelfde. */
const dagveld = (naam: string, w: string, zet: (v: string) => void): TemplateResult => {
  const [m, d] = (w || '01-01').split('-').map(Number),
    lengte = new Date(Date.UTC(2026, m, 0)).getUTCDate(),
    kies = (mm: number, dd: number): void => {
      zet(`${twee(mm)}-${twee(Math.min(dd, new Date(Date.UTC(2026, mm, 0)).getUTCDate()))}`);
      ververs();
    };
  return html`<div class="naamveld">${naam}<div class="dagkeus"><select aria-label=${`${naam}, dag`} @change=${(e: Event) => kies(m, Number((e.target as HTMLSelectElement).value))}>${Array.from({ length: lengte }, (_, i) => html`<option value=${i + 1} ?selected=${i + 1 === d}>${i + 1}</option>`)}</select><select aria-label=${`${naam}, maand`} @change=${(e: Event) => kies(Number((e.target as HTMLSelectElement).value), d)}>${MAAND.map((x, i) => html`<option value=${i + 1} ?selected=${i + 1 === m}>${x}</option>`)}</select></div></div>`;
};
const alsVorm = (s: Omit<Seizoen, 'beeld'>): Vorm => ({
  ...s,
  doel: String(s.doel),
  geld: String(s.geld),
  munt: String(s.munt ?? 0),
  prem: String(s.prem ?? 0),
});
function vorm(w: Vorm): TemplateResult {
  const eigen = !Object.hasOwn(SEIZOEN, w.id),
    sluit = (ok: boolean): void => {
      if (ok) f = null;
      ververs();
    };
  return html`<div class="blok seizoenvorm">${
    eigen
      ? html`<div class="tweevak">${veld('Naam', w.naam, (t) => (w.naam = t), false, 30)}${veld('Wat verzamelen spelers? (meervoud)', w.ding, (t) => (w.ding = t), false, 30)}</div>`
      : segment<number>(
          'Deze actie',
          [
            [1, 'Aan'],
            [0, 'Uit'],
          ],
          w.aan ? 1 : 0,
          (x) => {
            w.aan = !!x;
          },
        )
  }${
    schuift(w.id)
      ? segment<number>(
          'Wanneer?',
          [
            [1, 'Schuift mee met Pasen'],
            [0, 'Vaste dagen'],
          ],
          w.van ? 0 : 1,
          (x) => {
            w.van = x ? '' : '03-01';
            w.tot = x ? '' : '03-08';
          },
        )
      : nothing
  }${
    w.van
      ? html`<div class="tweevak">${dagveld('Eerste dag', w.van, (v) => (w.van = v))}${dagveld('Laatste dag', w.tot, (v) => (w.tot = v))}</div>`
      : nothing
  }<div class="tweevak">${veld('Zoveel moet je er vinden', w.doel, (t) => (w.doel = t))}${veld('Beloning in euro', w.geld, (t) => (w.geld = t))}${veld('Beloning in credits', w.munt, (t) => (w.munt = t))}${veld('Beloning in dagen premium', w.prem, (t) => (w.prem = t))}</div><p class="klein">Bij 0 hoort er niets van bij. Credits tellen als spelers ze kunnen verdienen, premium als het verschil met premium aan staat.</p>
  <div class="actierij los"><button class="knop groen" ?disabled=${beheer.bezig || !w.doel || !w.geld || !w.munt || !w.prem} @click=${() => {
    const zet = { aan: w.aan, van: w.van, tot: w.tot, doel: w.doel, geld: w.geld, munt: w.munt, prem: w.prem };
    void regel(
      eigen
        ? { d: 'seizoenbij', seizoen: { ...zet, naam: w.naam, ding: w.ding }, ...(w.id ? { id: w.id } : {}) }
        : { d: 'seizoen', id: w.id, zet },
    ).then(sluit);
  }}>${w.id ? 'Bewaar' : 'Zet erbij'}</button>${
    !eigen && JSON.stringify(beheer.regels.seizoen?.[w.id as SeizoenId] ?? '') !== '""'
      ? html`<button class="knop" ?disabled=${beheer.bezig} @click=${() => {
          const s = STANDAARDSEIZOEN[w.id as SeizoenId];
          Object.assign(w, alsVorm({ ...w, ...s, doel: s.doel, geld: s.geld, munt: s.munt, prem: s.prem }));
          ververs();
        }}>Vul standaardwaarden in</button>`
      : nothing
  }<button class="knop" @click=${klik(() => {
    f = null;
    beheer.fout = '';
  })}>Toch niet</button></div></div>`;
}
function hoe(): string {
  const p = plus(),
    l = [
      ...(p.szMeld ? [`met een ${p.szCijfer.toLocaleString('nl-NL')} of hoger`] : []),
      ...(p.szKaart ? [`om de ${p.szKaartMin} minuten op de kaart`] : []),
    ].join(', en ');
  return `${l[0].toUpperCase()}${l.slice(1)}`;
}
export function seizoenbeheer(): TemplateResult {
  const nu = Date.now(),
    l = seizoenen(beheer.regels)
      .map((s) => periode(s, nu))
      .sort((a, b) => a.van - b.van),
    eigen = beheer.regels.seizoeneigen?.length ?? 0,
    stand = (s: Seizoen, p: (typeof l)[number]): string =>
      `${!s.aan ? 'Uit. ' : p.nu ? 'Loopt nu. ' : ''}${periodeTekst(p)}. ${s.doel} ${s.ding}, ${beloning(s) || 'alleen een ereteken'}`;
  return html`<section class="vak"><h2>Seizoensacties<span>Komen elk jaar terug</span></h2><p class="in2">Spelers verzamelen iets, voor een ereteken dat er alleen dan is.</p><button class="doerij" @click=${gaNaar({ naam: '', t: 'extra', bij: 'Seizoensacties', blad: 'verdienen' })}><span>Hoe spelers iets vinden<small>${hoe()}</small></span>${ic.verder}</button>${l.map(
    (p) => {
      const s = p.s,
        open = !!f && f.id === s.id,
        vast = Object.hasOwn(SEIZOEN, s.id),
        pas = html`<button class="knop ${open ? 'aan' : ''}" aria-expanded=${open} @click=${klik(() => {
          f = open ? null : alsVorm(s);
          beheer.fout = beheer.goed = '';
        })}>${open ? 'Sluit' : 'Pas aan'}</button>`;
      return html`<div class="seizoenrij ${s.aan ? '' : 'uit'}">${seizoenpenning(s.beeld, s.aan)}<span><b>${s.naam}</b><small>${stand(s, p)}</small></span>${
        vast
          ? pas
          : html`${pas}<button class="knop ${zeker(s.id) ? 'rood' : ''}" ?disabled=${beheer.bezig} @click=${eerst(s.id, () => void regel({ d: 'seizoenweg', id: s.id }))}>${zeker(s.id) ? 'Zeker?' : 'Haal weg'}</button>`
      }</div>${open ? vorm(f!) : nothing}`;
    },
  )}${
    f && !f.id
      ? vorm(f)
      : eigen >= MAXSEIZOENEIGEN
        ? nothing
        : html`<button class="doerij" @click=${klik(() => {
            f = {
              id: '',
              naam: '',
              ding: '',
              aan: true,
              van: '05-01',
              tot: '05-10',
              doel: '40',
              geld: '5000',
              munt: '10',
              prem: '0',
            };
            beheer.fout = beheer.goed = '';
          })}><span>Maak zelf een seizoensactie</span>${ic.verder}</button>`
  }</section>`;
}
