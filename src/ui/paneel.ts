import { vast } from '../spel/eenheden';
import { nodigvak } from './vrienden';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { klok, punten, type Punt, type Spel } from '../spel/sim';
import type { Lid } from '../spel/live';
import { SNEL, TAAK, taakTekst, TAKEN, type Taak } from '../spel/taken';
import { chatvak } from './chat';
import { ic } from './icons';
import { eruit, GEENLIJN, kiesTaken, openSamen, verlaat, zetOpenbaar } from './regie';
import { leidt, naarScherm, samen, st, stuur, toonPorto, ui, ververs, lees, schrijf } from './staat';

const KNOP: Record<Punt['soort'], string> = {
  spraak: 'Kom maar',
  vraag: 'Bekijk',
  alarm: 'Opnieuw',
  ziekenhuis: 'Kies',
  dicht: 'Sluit',
  rit: 'Deel in',
  leeg: 'Bekijk',
  eerder: 'Wissel',
  instantie: 'Vertel',
};
/** Wanneer elk punt voor het eerst in de lijst stond. Nieuwe punten komen onderaan, zodat een knop niet onder je vinger verspringt. */
const sinds = new Map<string, number>();
let volg = 0,
  stond = '',
  versprong = 0;
/** Zo lang na een verspringing telt een tik niet, want die was voor een andere knop. */
const RUST = 500;
/** Dringend staat bovenaan, de rest in de volgorde waarin het kwam. */
function geordend(l: Punt[]): Punt[] {
  const nu = new Set(l.map((p) => p.id));
  for (const id of sinds.keys()) if (!nu.has(id)) sinds.delete(id);
  for (const p of l) if (!sinds.has(p.id)) sinds.set(p.id, ++volg);
  const uit = [...l].sort(
      (a, b) => Number(b.ernst === 1) - Number(a.ernst === 1) || sinds.get(a.id)! - sinds.get(b.id)!,
    ),
    rij = uit.map((p) => p.id).join();
  // Alleen als iets van plaats verandert, niet als er onderaan iets bij komt.
  if (stond && !rij.startsWith(stond)) versprong = performance.now();
  stond = rij;
  return uit;
}
function doe(p: Punt): void {
  if (performance.now() - versprong < RUST) return;
  // Wat alleen dicht hoeft of wisselt, haalt je niet weg bij het incident waar je mee bezig bent.
  if (p.soort === 'dicht') return stuur({ d: 'sluit', incident: p.incident! });
  if (p.soort === 'eerder') return stuur({ d: 'wissel', incident: p.incident! });
  if (p.incident) stuur({ d: 'kies', incident: p.incident });
  if (p.soort === 'spraak') {
    stuur({ d: 'kom', eenheid: p.eenheid! });
    naarScherm(1);
  } else if (p.soort === 'vraag') {
    toonPorto(p.eenheid!);
    naarScherm(1);
  } else if (p.soort === 'instantie') {
    ui.paneel = 'chat';
    ui.chat = `x:${p.extern!}`;
  } else if (p.soort === 'alarm') stuur({ d: 'opnieuw', incident: p.incident!, eenheid: p.eenheid! });
  else if (p.soort === 'ziekenhuis') {
    ui.pat = p.pat ?? '';
    naarScherm(5);
  } else naarScherm(2);
  ververs();
}
/** Er wacht niets op jou, maar er kan nog wel van alles lopen. */
function nietsTeDoen(x: Spel): string {
  const n = x.incidenten.filter((i) => i.status === 'open').length;
  return n
    ? `Je hoeft nu niets te doen. Er ${n === 1 ? 'loopt nog 1 incident' : `lopen nog ${n} incidenten`}.`
    : 'Alles is afgehandeld.';
}
/** Zijpaneel met alles wat openstaat, het logboek en de chat. */
let paneelBreedte = lees<number>('meldkamer-communicatiebreedte', 0);
const begrensBreedte = (n: number): number => Math.max(260, Math.min(Math.floor(innerWidth * 0.55), n));
function sleepPaneel(e: PointerEvent): void {
  if (e.button !== 0) return;
  const g = e.currentTarget as HTMLElement,
    p = g.closest('aside')!;
  const begin = p.getBoundingClientRect().width,
    start = e.clientX;
  e.preventDefault();
  g.setPointerCapture(e.pointerId);
  g.onpointermove = (ev) => {
    paneelBreedte = begrensBreedte(begin + start - ev.clientX);
    p.style.width = paneelBreedte + 'px';
  };
  g.onpointerup = g.onpointercancel = () => {
    g.onpointermove = null;
    schrijf('meldkamer-communicatiebreedte', paneelBreedte);
    ververs();
  };
}
export function paneel(x: Spel): TemplateResult {
  const l = geordend(punten(x, st.ik)),
    tabs: [typeof ui.paneel, string, number][] = [
      ['open', 'Open', l.length],
      ['chat', 'Chat', ui.nieuwChat],
      ['log', 'Logboek', logOngelezen(x)],
    ];
  return html`<aside class="paneel" aria-label="Berichten" style=${paneelBreedte && innerWidth > 920 ? `width:${begrensBreedte(paneelBreedte)}px;position:relative` : innerWidth > 920 ? 'position:relative' : ''}>${
    innerWidth > 920
      ? html`<button class="koppeling" title="Sleep om communicatiepaneel te verstellen; dubbelklik voor standaard" aria-label="Breedte communicatiepaneel aanpassen" style="position:absolute;left:0;top:0;bottom:0;width:8px;cursor:col-resize;touch-action:none;z-index:25;padding:0;opacity:.5;background:#7fb6ee" @pointerdown=${sleepPaneel} @dblclick=${() => {
          paneelBreedte = 0;
          schrijf('meldkamer-communicatiebreedte', 0);
          ververs();
        }} @keydown=${(e: KeyboardEvent) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          paneelBreedte = begrensBreedte(
            (e.currentTarget as HTMLElement).closest('aside')!.getBoundingClientRect().width +
              (e.key === 'ArrowLeft' ? 16 : -16),
          );
          schrijf('meldkamer-communicatiebreedte', paneelBreedte);
          ververs();
        }}></button>`
      : nothing
  }<div class="tabrij" role="tablist">${tabs.map(
    ([k, n, t]) =>
      html`<button role="tab" aria-selected=${ui.paneel === k} @click=${() => {
        ui.paneel = k;
        if (k === 'log') logAllesGelezen(x);
        if (k === 'chat') ui.chat = ui.nieuwChat && samen.code ? 'samen' : '';
        if (ui.chat === 'samen') ui.nieuwChat = 0;
        ververs();
      }}>${n}${t ? html`<span class="tel">${t}</span>` : nothing}</button>`,
  )}<button class="dicht" aria-label="Sluit" @click=${() => {
    ui.paneel = '';
    ververs();
  }}>${ic.sluit}</button></div>
    ${ui.paneel === 'log' ? logboek(x) : ui.paneel === 'chat' ? chatvak(x) : html`<div class="rol">${l.map((p) => html`<div class="punt e${p.ernst}"><div><b>${p.tekst}</b><small>${p.sub}</small></div><button class="knop ${p.ernst === 1 ? 'groen' : ''}" @click=${() => doe(p)}>${KNOP[p.soort]}</button></div>`)}${l.length ? nothing : html`<p class="leeg">${nietsTeDoen(x)}</p>`}</div>`}</aside>`;
}
const logLeesSleutel = (x: Spel) => `meldkamer-loggelezen:${x.nr ?? ''}:${x.datum}:${x.begin}`;
function logAllesGelezen(x: Spel): void {
  schrijf(
    logLeesSleutel(x),
    x.log.reduce((n, r) => Math.max(n, r.id), 0),
  );
}
function logOngelezen(x: Spel): number {
  if (ui.paneel === 'log') {
    logAllesGelezen(x);
    return 0;
  }
  const laatst = lees(logLeesSleutel(x), 0);
  return x.log.filter((r) => r.id > laatst).length;
}
let logVolgorde: 'nieuw' | 'oud' = 'nieuw';
let logIncident = '';
let logDienst = '';
let logEenheid = '';
let logLimiet = 120;
let logBelangrijk = false;
let logUrgent = false;
const dringendTekst = (tekst: string): boolean =>
  /\b(dringend|spoed|prio 1|prioriteit 1|assistentie nodig)\b/i.test(tekst);
let logDienstNr = '';
const logSterren = new Set<number>();
const logSleutel = () => `meldkamer-logsterren:${logDienstNr}`;
function bewaarSterren(): void {
  schrijf(logSleutel(), [...logSterren]);
}
function logboek(x: Spel): TemplateResult {
  const dienstNr = `${x.nr ?? ''}:${x.datum}:${x.begin}`;
  if (logDienstNr !== dienstNr) {
    logDienstNr = dienstNr;
    logUrgent = false;
    logSterren.clear();
    for (const id of lees<number[]>(logSleutel(), [])) if (Number.isFinite(id)) logSterren.add(id);
    logBelangrijk = false;
    logIncident = '';
    logEenheid = '';
    logDienst = '';
    logLimiet = 120;
  }
  const dringend = (r: Spel['log'][number]): boolean =>
    dringendTekst(r.tekst) ||
    x.porto.some((p) => p.urgent && p.eenheid === r.eenheid && p.tekst === r.tekst && Math.abs(p.t - r.t) <= 3);
  const z = ui.logZoek.trim().toLowerCase(),
    l = [...x.log]
      .sort((a, b) => (logVolgorde === 'nieuw' ? b.t - a.t : a.t - b.t))
      .filter((r) => !logBelangrijk || logSterren.has(r.id))
      .filter((r) => !logUrgent || dringend(r))
      .filter((r) => !logIncident || r.incident === logIncident)
      .filter((r) => !logEenheid || r.eenheid === logEenheid)
      .filter((r) => !logDienst || x.eenheden.some((e) => e.id === r.eenheid && vast(e.id).dienst === logDienst))
      .filter((r) => !z || `${r.wie} ${r.tekst} ${r.incident ?? ''} ${r.eenheid ?? ''}`.toLowerCase().includes(z));
  const zichtbaar = l.slice(0, logLimiet);
  return html`<div class="zoek"><label class="wis" for="logzoek">Zoek in het logboek</label><input id="logzoek" type="search" placeholder="Zoek op eenheid, incident of tekst" .value=${live(ui.logZoek)} @input=${(
    e: Event,
  ) => {
    ui.logZoek = (e.target as HTMLInputElement).value;
    ververs();
  }} /><label>Incident <select .value=${live(logIncident)} @change=${(e: Event) => {
    logIncident = (e.target as HTMLSelectElement).value;
    ververs();
  }}><option value="">Alle incidenten</option>${[...new Set(x.log.flatMap((r) => (r.incident ? [r.incident] : [])))].map((id) => html`<option value=${id}>${id}</option>`)}</select></label><label>Hulpdienst <select .value=${live(logDienst)} @change=${(
    e: Event,
  ) => {
    logDienst = (e.target as HTMLSelectElement).value;
    logEenheid = '';
    ververs();
  }}><option value="">Alle hulpdiensten</option><option value="po">Politie</option><option value="br">Brandweer</option><option value="am">Ambulance</option></select></label><label>Eenheid <select .value=${live(logEenheid)} @change=${(
    e: Event,
  ) => {
    logEenheid = (e.target as HTMLSelectElement).value;
    ververs();
  }}><option value="">Alle eenheden</option>${x.eenheden.filter((e) => !logDienst || vast(e.id).dienst === logDienst).map((e) => html`<option value=${e.id}>${e.id}</option>`)}</select></label><button class="knop" @click=${() => {
    logVolgorde = logVolgorde === 'nieuw' ? 'oud' : 'nieuw';
    ververs();
  }}>${logVolgorde === 'nieuw' ? 'Nieuwste eerst' : 'Oudste eerst'}</button><button class="knop" @click=${() => {
    ui.logZoek = '';
    logIncident = '';
    logDienst = '';
    logEenheid = '';
    logVolgorde = 'nieuw';
    logLimiet = 120;
    logBelangrijk = false;
    logUrgent = false;
    ververs();
  }}>Wis filters</button><label><input type="checkbox" .checked=${logBelangrijk} @change=${(e: Event) => {
    logBelangrijk = (e.target as HTMLInputElement).checked;
    ververs();
  }} /> Alleen gemarkeerde berichten</label><label><input type="checkbox" .checked=${logUrgent} @change=${(
    e: Event,
  ) => {
    logUrgent = (e.target as HTMLInputElement).checked;
    ververs();
  }} /> Alleen spoedberichten</label><small>${zichtbaar.length} van ${l.length} berichten</small></div><div class="rol klad">${zichtbaar.map(
    (r) =>
      html`<p class=${r.wie === 'SYS' ? 'sys' : ''}><span>${klok(x, r.t)}</span><span>${
        r.eenheid && x.eenheden.some((e) => e.id === r.eenheid)
          ? html`<button class="koppeling" title="Open eenheid" @click=${() => {
              ui.eenheid = r.eenheid!;
              ui.venster = 'eenheid';
              ververs();
            }}>${r.wie}</button>`
          : r.wie
      }</span><span>${
        r.incident
          ? html`<button class="koppeling" @click=${() => {
              stuur({ d: 'kies', incident: r.incident! });
              naarScherm(2);
            }}>${r.incident}</button> `
          : nothing
      }${dringend(r) ? html`<strong style="color:#c2410c">Spoed · </strong>` : nothing}${r.tekst} <button class="koppeling" aria-label=${logSterren.has(r.id) ? 'Verwijder markering' : 'Markeer als belangrijk'} aria-pressed=${logSterren.has(r.id)} @click=${() => {
        if (logSterren.has(r.id)) logSterren.delete(r.id);
        else logSterren.add(r.id);
        bewaarSterren();
        ververs();
      }}>${logSterren.has(r.id) ? '★' : '☆'}</button></span></p>`,
  )}${l.length ? nothing : html`<p class="leeg">Niets gevonden.</p>`}${
    l.length > logLimiet
      ? html`<button class="knop" @click=${() => {
          logLimiet += 120;
          ververs();
        }}>Meer berichten tonen</button>`
      : nothing
  }</div>`;
}

/** Eén speler met zijn taken. De leider kiest voor iedereen, een ander alleen voor zichzelf. */
function lid(l: Lid, leid: boolean): TemplateResult {
  const ik = l.wie === st.ik,
    taken: Taak[] = l.taken ?? TAKEN,
    mag = st.rol !== 'venster' && (leid || (ik && !l.vast)),
    baas = samen.van || samen.leden.find((q) => q.leider)?.naam || 'De leider';
  return html`<div class="lid"><div class="lidkop"><div><b>${l.naam}${ik ? ', jij' : ''}</b><small>${(l.baas ?? l.leider) ? 'Leidt de dienst. ' : l.leider ? 'Neemt even waar. ' : ''}${taakTekst(taken)}</small></div>${leid && !ik && st.rol !== 'venster' ? html`<button class="knop" @click=${() => eruit(l.wie)}>Verwijder</button>` : nothing}</div>
    ${
      mag
        ? html`<div class="taken snel">${SNEL.map(([n, k]) => {
            const nu = k.length === taken.length && k.every((t) => taken.includes(t));
            return html`<button class="knop ${nu ? 'aan' : ''}" aria-pressed=${nu} @click=${() => kiesTaken(k, ik ? undefined : l.wie)}>${n}</button>`;
          })}</div>`
        : nothing
    }
    <div class="taken" role="group" aria-label="Taken van ${l.naam}">${TAKEN.map((t) => html`<button class="knop taak ${t} ${taken.includes(t) ? 'aan' : ''}" aria-pressed=${taken.includes(t)} ?disabled=${!mag} @click=${() => kiesTaken(taken.includes(t) ? taken.filter((q) => q !== t) : TAKEN.filter((q) => q === t || taken.includes(q)), ik ? undefined : l.wie)}>${TAAK[t]}</button>`)}</div>
    ${l.vast ? (leid ? html`<button class="koppeling" @click=${() => kiesTaken(taken, l.wie, true)}>Laat ${l.naam} weer zelf kiezen</button>` : ik ? html`<small>${baas} kiest wat jij doet.</small>` : nothing) : nothing}</div>`;
}
/** Wie er meespeelt, wat ieder doet, en hoe anderen erbij komen. */
export function samenvenster(x: Spel): TemplateResult {
  if (!samen.code)
    return html`<p>Speel deze dienst samen met maximaal vijf anderen. Ieder voert zijn eigen gesprekken, en je kunt die van een ander live meelezen. Jullie zien dezelfde incidenten.</p>${samen.fout ? html`<p class="fout" role="alert">${samen.fout}</p>` : nothing}<div class="actierij"><button class="knop groen" @click=${() => openSamen(false)}>Maak een code voor vrienden</button><button class="knop" @click=${() => openSamen(true)}>Iedereen mag meedoen</button></div>${nodigvak()}`;
  // Zonder verbinding is een code niets waard, dus die staat er pas als de server hem kent.
  if (!samen.verbonden && st.rol !== 'gast')
    return html`<p role="status">${samen.gemist > 1 ? `${GEENLIJN} Je dienst loopt gewoon door en het spel blijft het proberen.` : samen.gemist && samen.leden.length ? 'De verbinding is even weg. Het spel zoekt hem weer op.' : 'Verbinding maken.'}</p>${
      st.rol === 'venster'
        ? nothing
        : html`<div class="actierij"><button class="knop" @click=${() => {
            verlaat();
          }}>Speel alleen verder</button></div>`
    }`;
  const leid = leidt(),
    over = TAKEN.filter((t) => !samen.leden.some((l) => (l.taken ?? TAKEN).includes(t))),
    link = `${location.origin}/?code=${samen.code}`;
  return html`<div class="codevak"><span>Code</span><b class="code">${samen.code}</b><button class="knop" @click=${async () => {
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches)
        await navigator.share({ title: 'Meldkamer', text: 'Speel mee in mijn meldkamer', url: link });
      else {
        await navigator.clipboard.writeText(link);
        samen.fout = 'De link is gekopieerd.';
        ververs();
      }
    } catch {
      /* geannuleerd */
    }
  }}>Deel de link</button></div>
    ${samen.fout ? html`<p role="status">${samen.fout}</p>` : nothing}
    <div class="ledenlijst"><h3>Wie doet wat?</h3>${samen.leden.map((l) => lid(l, leid))}</div>
    ${nodigvak()}
    ${over.length ? html`<p class="klein">Nog niemand gekozen voor: ${taakTekst(over).toLowerCase()}. Dat komt bij ${samen.leden.find((l) => l.leider)?.naam ?? 'de leider'}.</p>` : nothing}
    ${leid && st.rol !== 'venster' ? html`<label class="vink"><input type="checkbox" .checked=${samen.openbaar} @change=${(e: Event) => zetOpenbaar((e.target as HTMLInputElement).checked)} /><span>Iedereen mag meedoen<small>Je dienst staat dan in de lijst op het beginscherm</small></span></label>` : nothing}
    ${
      st.rol === 'venster'
        ? nothing
        : html`<div class="actierij"><button class="knop rood" @click=${() => {
            ui.venster = '';
            verlaat();
          }}>${leid ? 'Stop met samen spelen' : 'Verlaat deze dienst'}</button></div>`
    }<p class="klein">Spelregels voor de chat: blijf aardig en deel geen privégegevens. Dienst begonnen om ${klok(x, 0, false)}.</p>`;
}
