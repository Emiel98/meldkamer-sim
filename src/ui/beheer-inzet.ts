import { ELKE, type Elke, ELKENAAM } from '../spel/dienstaan';
import { klein } from '../spel/namen';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { repeat } from 'lit-html/directives/repeat.js';
import { nodigNaam, nodigDienst } from '../spel/eenheden';
import { inzetlijst, type Inzetregel, type Stap, type Verloop } from '../spel/inzetlijst';
import { euro } from '../spel/korps';
import type { Nodig } from '../spel/meldingen';
import { ergerRegels } from '../spel/regels';
import { vlak } from '../spel/zoek';
import { klik, melding, naarTab } from './beheer-delen';
import { bewerk } from './beheer-melding';
import { ic } from './icons';
import { segment, ververs } from './staat';

/** De inzetlijst: per melding wie er nodig is, wat het wordt als het erger wordt, en vanaf welke voertuigen hij komt. */
type Volgorde = 'weinig' | 'veel' | 'geld' | 'naam';
const PERKEER = 60;
const v = {
  zoek: '',
  dienst: '' as '' | Elke,
  soort: '' as '' | Verloop,
  volgorde: 'weinig' as Volgorde,
  tot: PERKEER,
};
const VOLGORDE: Record<Volgorde, { naam: string; op: (a: Inzetregel, b: Inzetregel) => number }> = {
  weinig: { naam: 'Minste nodig', op: (a, b) => a.voertuigen - b.voertuigen },
  veel: { naam: 'Meeste nodig', op: (a, b) => b.voertuigen - a.voertuigen },
  geld: { naam: 'Hoogste salaris', op: (a, b) => b.max - a.max },
  naam: { naam: 'Op naam', op: () => 0 },
};
const SOORT: ['' | Verloop, string][] = [
  ['', 'Alle meldingen'],
  ['erger', 'Kan erger worden'],
  ['groot', 'Groot, je moet opschalen'],
  ['gewoon', 'Blijft hetzelfde'],
  ['geen', 'Geen voertuig nodig'],
];
const rolNaam = (x: Nodig): string => {
  const n = x.rol.map((r) => klein(nodigNaam(r))).join(' of ');
  return n[0].toUpperCase() + n.slice(1);
};
/** Voertuigen met hun aantal. De kleur is die van de dienst. */
export const wagens = (l: Nodig[], plus = false): TemplateResult =>
  html`<span class="wagens">${l.map((x) => html`<span class="wg ${nodigDienst(x.rol[0])}"><b>${plus ? '+' : ''}${x.n}</b>${rolNaam(x)}</span>`)}</span>`;
const aantal = (n: number): string => (n ? `${n} ${n === 1 ? 'voertuig' : 'voertuigen'}` : 'het begin');
/** Alles wat er na het begin nog bij kan komen. */
const later = (m: Inzetregel): Nodig[] => {
  const uit = new Map<string, Nodig>();
  for (const x of m.stappen.flatMap((s) => s.erbij)) {
    const k = x.rol[0],
      o = uit.get(k);
    uit.set(k, o ? { rol: o.rol, n: o.n + x.n } : x);
  }
  return [...uit.values()];
};
const MERK: Partial<Record<Verloop, string>> = { erger: 'Kan erger', groot: 'Groot' };

const stap = (s: Stap): TemplateResult =>
  html`<li><h3>${s.titel}${s.prio ? html`<span class="kan">Wordt prio ${s.prio}</span>` : nothing}</h3><p>${s.tekst}</p>${
    s.erbij.length
      ? html`<div class="erbij"><small>Erbij</small>${wagens(s.erbij, true)}<small>Samen</small>${wagens(s.totaal)}</div>`
      : html`<small>Hier komt geen voertuig bij.</small>`
  }</li>`;
/** Hoeveel patiënten en verdachten er mee moeten. */
function meeMoet({ mee: { patienten: p, verdachten: v } }: Inzetregel): TemplateResult | typeof nothing {
  const l = [
    p ? `${p} ${p === 1 ? 'patiënt' : 'patiënten'}` : '',
    v ? `${v} ${v === 1 ? 'verdachte' : 'verdachten'}` : '',
  ].filter(Boolean);
  return l.length ? html`<p>${p + v === 1 ? 'Moet' : 'Moeten'} mee: ${l.join(' en ')}.</p>` : nothing;
}
function rij(m: Inzetregel): TemplateResult {
  const erbij = later(m),
    { kans } = ergerRegels();
  return html`<details><summary><span class="wat"><b class="d ${m.groep}">${m.naam}</b><small>${m.soort}, prio ${m.prio}</small>${MERK[m.verloop] ? html`<em class="m-${m.verloop}">${MERK[m.verloop]}</em>` : nothing}${m.uit ? html`<em class="m-uit">Staat uit</em>` : nothing}</span><span class="nodig">${m.nodig.length ? wagens(m.nodig) : html`<small>Geen voertuig</small>`}</span><span class="bij">${erbij.length ? wagens(erbij, true) : html`<small>Niets</small>`}</span><span class="vanaf"><small class="kopje">Komt vanaf</small><b>${aantal(m.voertuigen)}</b>${m.na ? html`<small>Na ${m.na} meldingen</small>` : nothing}</span><strong>${euro(m.max)}</strong></summary>
    <div class="verloop"><p class="beller">${m.opening}</p>
      <ol><li><h3>De melding komt binnen</h3>${m.nodig.length ? html`<div class="erbij"><small>Nodig</small>${wagens(m.nodig)}</div>` : html`<p>Hier hoeft geen eenheid heen.</p>`}${meeMoet(m)}${m.bel.length ? html`<p>Bellen: ${m.bel.join(', ')}.</p>` : nothing}</li>${m.stappen.map(stap)}</ol>
      ${m.verloop === 'erger' ? html`<p>Is alle hulp op tijd, dan is de kans ${kans}% dat het erger wordt. Is de hulp te laat, dan wordt het zeker erger.</p>` : nothing}
      ${m.soms.map((x) => html`<p>In ${x.kans}% van de gevallen is ook ${x.tekst} nodig.</p>`)}
      <h3>Wanneer krijgt een speler hem?</h3><ul>${m.voertuigen ? html`<li>Hij heeft zelf minstens: ${m.nodig.map((x) => `${x.n} ${rolNaam(x).toLowerCase()}`).join(', ')}.</li><li>${m.na ? `Die mag hij allemaal kopen na ${m.na} betaalde meldingen.` : 'Die mag hij allemaal meteen kopen.'}</li>` : html`<li>Meteen, ook zonder voertuigen.</li>`}${m.alleen.map((x) => html`<li>${x}.</li>`)}</ul>
      <p>${euro(m.vol)} bij een 7,5 en ${euro(m.max)} bij het hoogste cijfer.</p>${
        m.id === 'achtervolging'
          ? nothing
          : html`<div class="knoppen">${
              m.kanErger
                ? html`<button class="knop aan" @click=${() => {
                    naarTab('meldingen');
                    bewerk(m.id, 'erger');
                  }}>${m.verloop === 'erger' ? 'Verander wat erbij komt' : 'Laat hem erger worden'}</button>`
                : nothing
            }<button class="knop" @click=${() => {
              naarTab('meldingen');
              bewerk(m.id);
            }}>Pas deze melding aan</button></div>`
      }</div></details>`;
}
const kies = <T extends string>(naam: string, l: [T, string][], nu: T, zet: (x: T) => void): TemplateResult =>
  html`<select aria-label=${naam} @change=${(e: Event) => {
    zet((e.target as HTMLSelectElement).value as T);
    v.tot = PERKEER;
    ververs();
  }}>${l.map(([w, t]) => html`<option value=${w} ?selected=${w === nu}>${t}</option>`)}</select>`;

export function inzetbeheer(): TemplateResult {
  const alle = inzetlijst(),
    q = vlak(v.zoek).trim().split(' ').filter(Boolean),
    l = alle
      .filter((m) => {
        if ((v.dienst && m.groep !== v.dienst) || (v.soort && m.verloop !== v.soort)) return false;
        const t = vlak([m.naam, m.soort, m.opening, ...m.hoogst.map(rolNaam)].join(' '));
        return q.every((w) => t.includes(w));
      })
      .sort((a, b) => VOLGORDE[v.volgorde].op(a, b) || a.naam.localeCompare(b.naam));
  return html`<h2>Inzetlijst</h2>${melding()}<p class="in0">Wie er bij elke melding nodig is, wat erbij komt als het groter of erger wordt, en welke voertuigen een speler moet hebben voordat hij hem krijgt. Tik op een melding voor alle stappen.</p>
    <label class="zoekveld">${ic.zoek}<span class="wis">Zoek een melding of voertuig</span><input type="search" autocomplete="off" placeholder="Zoek op melding of voertuig" .value=${live(v.zoek)} @input=${(
      e: Event,
    ) => {
      v.zoek = (e.target as HTMLInputElement).value;
      v.tot = PERKEER;
      ververs();
    }} /></label>
    <div class="inzetkies">${segment(
      'Welke dienst?',
      [['', 'Alle'], ...ELKE.map((d) => [d, ELKENAAM[d]] as ['' | Elke, string])],
      v.dienst,
      (x) => {
        v.dienst = x;
        v.tot = PERKEER;
      },
    )}${kies('Wat voor melding?', SOORT, v.soort, (x) => (v.soort = x))}${kies(
      'Volgorde',
      (Object.keys(VOLGORDE) as Volgorde[]).map((k) => [k, VOLGORDE[k].naam]),
      v.volgorde,
      (x) => (v.volgorde = x),
    )}</div>
    <section class="vak meldinglijst inzetlijst"><h2>${l.length === alle.length ? `Alle ${l.length} meldingen` : `${l.length} van ${alle.length} meldingen`}</h2>${l.length ? html`<div class="koprij" aria-hidden="true"><span>Melding</span><span>Meteen nodig</span><span>Kan erbij komen</span><span>Komt vanaf</span><span>Bij een 10</span></div>` : html`<p class="leeg">Geen melding gevonden.</p>`}${repeat(l.slice(0, v.tot), (m) => m.id, rij)}${
      l.length > v.tot
        ? html`<button class="knop meer" @click=${klik(() => {
            v.tot += PERKEER;
          })}>Toon meer, nog ${l.length - v.tot}</button>`
        : nothing
    }</section>
    <p class="klein">Komt er later of bij opschalen een voertuig bij dat een speler niet heeft, dan vragen de eenheden daar niet om. Voor het krijgen van een melding telt dus alleen wat er meteen nodig is.</p>`;
}
