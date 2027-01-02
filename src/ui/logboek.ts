import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { vast, type Dienst } from '../spel/eenheden';
import {
  aantalFilters,
  filterLog,
  isOngelezen,
  isSpoed,
  laatsteLog,
  LEEGFILTER,
  telOngelezen,
  type LogFilter,
  type Regel,
} from '../spel/logboek';
import { klok, type Spel } from '../spel/sim';
import { ic } from './icons';
import { lees, naarScherm, schrijf, stuur, ui, ververs } from './staat';

/** Het logboek in het zijpaneel: zoeken, filteren, markeren en zien wat nieuw is. */
const STAP = 120;
const f: LogFilter = { ...LEEGFILTER };
const sterren = new Set<number>();
let dienst = '',
  open = false,
  limiet = STAP,
  /** Tot waar je had gelezen toen je het logboek opende. */ vanaf = -1;

const nrVan = (x: Spel): string => `${x.nr ?? ''}:${x.datum}:${x.begin}`;
const leesSleutel = (x: Spel): string => `meldkamer-loggelezen:${nrVan(x)}`;
const sterSleutel = (): string => `meldkamer-logsterren:${dienst}`;

/** Een andere dienst begint met een schoon logboek. */
function kiesDienst(x: Spel): void {
  if (dienst === nrVan(x)) return;
  dienst = nrVan(x);
  Object.assign(f, LEEGFILTER);
  ui.logZoek = '';
  limiet = STAP;
  vanaf = -1;
  sterren.clear();
  for (const id of lees<number[]>(sterSleutel(), [])) if (Number.isFinite(id)) sterren.add(id);
}
export function openLog(x: Spel): void {
  kiesDienst(x);
  vanaf = lees(leesSleutel(x), 0);
}
export function ongelezenLog(x: Spel): { n: number; spoed: boolean } {
  if (ui.paneel === 'log') return { n: 0, spoed: false };
  vanaf = -1;
  return telOngelezen(x, lees(leesSleutel(x), 0));
}

const zet = (d: Partial<LogFilter>): void => {
  Object.assign(f, d);
  limiet = STAP;
  ververs();
};
const waarde = (e: Event): string => (e.target as HTMLSelectElement).value;
const kiezer = (
  naam: string,
  nu: string,
  alles: string,
  opties: [string, string][],
  kies: (v: string) => void,
): TemplateResult =>
  html`<label>${naam}<select .value=${live(nu)} @change=${(e: Event) => kies(waarde(e))}><option value="">${alles}</option>${opties.map(([v, t]) => html`<option value=${v}>${t}</option>`)}</select></label>`;
const schakel = (naam: string, aan: boolean, doe: () => void, icoon: unknown = nothing): TemplateResult =>
  html`<button class="logknop" aria-pressed=${aan} @click=${doe}>${icoon}${naam}</button>`;

function filters(x: Spel): TemplateResult {
  const incidenten = [...new Set(x.log.flatMap((r) => (r.incident ? [r.incident] : [])))].reverse(),
    eenheden = x.eenheden.filter((e) => !vast(e.id).weg && (!f.dienst || vast(e.id).dienst === f.dienst));
  return html`<div class="logfilters">
    ${kiezer(
      'Incident',
      f.incident,
      'Alle incidenten',
      incidenten.map((id) => [id, id]),
      (incident) => zet({ incident }),
    )}
    ${kiezer(
      'Hulpdienst',
      f.dienst,
      'Alle diensten',
      [
        ['po', 'Politie'],
        ['br', 'Brandweer'],
        ['am', 'Ambulance'],
      ],
      (v) => zet({ dienst: v as Dienst | '', eenheid: '' }),
    )}
    ${kiezer(
      'Eenheid',
      f.eenheid,
      'Alle eenheden',
      eenheden.map((e) => [e.id, e.id]),
      (eenheid) => zet({ eenheid }),
    )}
  </div>`;
}
function wisselSter(r: Regel): void {
  if (!sterren.delete(r.id)) sterren.add(r.id);
  schrijf(sterSleutel(), [...sterren]);
  ververs();
}
function regel(x: Spel, r: Regel): TemplateResult {
  const spoed = isSpoed(x, r),
    ster = sterren.has(r.id),
    nieuw = vanaf >= 0 && isOngelezen(r, vanaf);
  const klas = `logregel ${r.wie === 'SYS' ? 'sys' : ''} ${spoed ? 'spoed' : ''} ${nieuw ? 'nieuw' : ''}`;
  const openEenheid = (): void => {
      ui.eenheid = r.eenheid!;
      ui.venster = 'eenheid';
      ververs();
    },
    openIncident = (): void => {
      stuur({ d: 'kies', incident: r.incident! });
      naarScherm(2);
    };
  return html`<li class=${klas}><div class="logkop"><time>${klok(x, r.t)}</time>${
    r.eenheid && x.eenheden.some((e) => e.id === r.eenheid)
      ? html`<button class="koppeling" title="Open deze eenheid" @click=${openEenheid}>${r.wie}</button>`
      : html`<span>${r.wie === 'SYS' ? 'Systeem' : r.wie}</span>`
  }${r.incident ? html`<button class="koppeling" title="Open dit incident" @click=${openIncident}>${r.incident}</button>` : nothing}${spoed ? html`<b class="logspoed">Spoed</b>` : nothing}${nieuw ? html`<b class="lognieuw">Nieuw</b>` : nothing}<button class="logster" aria-label=${ster ? 'Haal de markering weg' : 'Markeer dit bericht'} aria-pressed=${ster} @click=${() => wisselSter(r)}>${ic.ster}</button></div><p>${r.tekst}</p></li>`;
}
export function logboek(x: Spel): TemplateResult {
  kiesDienst(x);
  if (vanaf < 0) vanaf = lees(leesSleutel(x), 0);
  const laatst = laatsteLog(x);
  if (lees(leesSleutel(x), 0) !== laatst) schrijf(leesSleutel(x), laatst);
  f.zoek = ui.logZoek;
  const l = filterLog(x, f, sterren),
    n = aantalFilters(f),
    wis = (): void => {
      ui.logZoek = '';
      zet({ ...LEEGFILTER, nieuwste: f.nieuwste });
    };
  return html`<div class="logbalk"><label class="wis" for="logzoek">Zoek in het logboek</label><input id="logzoek" type="search" placeholder="Zoek eenheid, incident of tekst" .value=${live(ui.logZoek)} @input=${(
    e: Event,
  ) => {
    ui.logZoek = (e.target as HTMLInputElement).value;
    limiet = STAP;
    ververs();
  }} /><div class="logknoppen">${schakel('Spoed', f.spoed, () => zet({ spoed: !f.spoed }))}${schakel('Gemarkeerd', f.ster, () => zet({ ster: !f.ster }), ic.ster)}<button class="logknop" aria-expanded=${open} @click=${() => {
    open = !open;
    ververs();
  }}>${n ? `Filters (${n})` : 'Filters'}</button><button class="logknop" @click=${() => zet({ nieuwste: !f.nieuwste })}>${f.nieuwste ? 'Nieuwste eerst' : 'Oudste eerst'}</button></div>${open ? filters(x) : nothing}<div class="logtel"><small role="status">${l.length} van ${x.log.length} berichten</small>${n || f.zoek ? html`<button class="koppeling" @click=${wis}>Wis filters</button>` : nothing}</div></div><ul class="rol loglijst">${l
    .slice(0, limiet)
    .map((r) => regel(x, r))}${l.length ? nothing : html`<li class="leeg">Niets gevonden.</li>`}${
    l.length > limiet
      ? html`<li><button class="knop" @click=${() => {
          limiet += STAP;
          ververs();
        }}>Toon meer berichten</button></li>`
      : nothing
  }</ul>`;
}
