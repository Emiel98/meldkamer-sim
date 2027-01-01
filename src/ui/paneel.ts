import { begrensPaneel, type PaneelMaat } from '../spel/logboek';
import { nodigvak } from './vrienden';
import { html, nothing, type TemplateResult } from 'lit-html';
import { gesprekNu, instantieKomt, klok, punten, type Punt, type Spel, wachtOp, wachtrij } from '../spel/sim';
import type { Lid } from '../spel/live';
import { groepenHier } from '../spel/groep';
import { SNEL, TAAK, taakTekst, TAKEN, type Taak, zonderKm } from '../spel/taken';
import { chatvak } from './chat';
import { ic } from './icons';
import { logboek, ongelezenLog, openLog } from './logboek';
import { eruit, GEENLIJN, kiesTaken, openSamen, verlaat, zetOpenbaar } from './regie';
import { opWerkplek } from './basis';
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
  agenda: 'Deel in',
  cel: 'Bekijk',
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
  if (p.soort === 'agenda') {
    ui.venster = 'agenda';
    return ververs();
  }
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
  else if (p.soort === 'ziekenhuis' || p.soort === 'cel') {
    ui.pat = p.pat ?? '';
    naarScherm(5);
  } else naarScherm(2);
  ververs();
}
/** Er wacht niets op jou, maar er kan nog wel van alles lopen. */
function nietsTeDoen(x: Spel): string {
  const open = x.incidenten.filter((i) => i.status === 'open'),
    n = open.length,
    loopt = `Er ${n === 1 ? 'loopt 1 incident' : `lopen ${n} incidenten`}.`,
    kaal = open.find((i) => !i.ingezet.length && !wachtOp(x, i).length && !instantieKomt(x, i));
  if (wachtrij(x).length) return `De telefoon gaat.${n ? ` ${loopt}` : ''}`;
  if (kaal) return `Voor ${kaal.id} moet je nog iemand sturen of bellen.`;
  if (gesprekNu(x, st.ik)) return `Je bent in gesprek.${n ? ` ${loopt}` : ''}`;
  return n ? `Je hoeft nu niets te doen. ${loopt}` : 'Alles is afgehandeld.';
}
/* ---------- De maat van het paneel ---------- */
const MAAT = 'meldkamer-paneelmaat';
/** Wie eerder alleen de breedte koos, houdt die. */
let maat: PaneelMaat = lees<PaneelMaat>(MAAT, { b: lees<number>('meldkamer-communicatiebreedte', 0), h: 0 });
const ruimte = (p: HTMLElement): number =>
  (p.parentElement?.getBoundingClientRect().bottom ?? innerHeight) - p.getBoundingClientRect().top;
/** Op klassiek moet het tabblad ernaast blijven passen; op de werkplek ligt het paneel over de wand. */
const hoogstens = (): number =>
  opWerkplek() ? innerWidth * 0.55 : Math.max(Math.min(420, innerWidth * 0.36), innerWidth - 960);
function zetMaat(d: Partial<PaneelMaat>, p: HTMLElement, klaar: boolean): void {
  maat = begrensPaneel({ ...maat, ...d }, hoogstens(), ruimte(p));
  if (klaar) {
    schrijf(MAAT, maat);
    ververs();
  } else {
    p.style.width = maat.b ? `${maat.b}px` : '';
    p.style.height = maat.h ? `${maat.h}px` : '';
  }
}
function greep(as: 'b' | 'h'): TemplateResult {
  const paneelVan = (e: Event): HTMLElement => (e.currentTarget as HTMLElement).closest('aside')!;
  const sleep = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    const g = e.currentTarget as HTMLElement,
      p = paneelVan(e),
      r = p.getBoundingClientRect(),
      x0 = e.clientX,
      y0 = e.clientY;
    let bewoog = false;
    e.preventDefault();
    g.setPointerCapture(e.pointerId);
    g.onpointermove = (v) => {
      bewoog = true;
      zetMaat(as === 'b' ? { b: r.width + x0 - v.clientX } : { h: r.height + v.clientY - y0 }, p, false);
    };
    g.onpointerup = g.onpointercancel = () => {
      g.onpointermove = g.onpointerup = g.onpointercancel = null;
      if (bewoog) zetMaat({}, p, true);
    };
  };
  const toets = (e: KeyboardEvent): void => {
    const stap = { b: { ArrowLeft: 16, ArrowRight: -16 }, h: { ArrowDown: 16, ArrowUp: -16 } }[as] as Record<
        string,
        number
      >,
      d = stap[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    const p = paneelVan(e),
      r = p.getBoundingClientRect();
    zetMaat(as === 'b' ? { b: r.width + d } : { h: r.height + d }, p, true);
  };
  const naam = as === 'b' ? 'Breedte van het paneel' : 'Hoogte van het paneel';
  return html`<button class="paneelgreep ${as}" aria-label=${naam} title="Sleep om de maat te kiezen. Dubbelklik voor de standaard" @pointerdown=${sleep} @keydown=${toets} @dblclick=${(e: Event) => zetMaat({ [as]: 0 }, paneelVan(e), true)}></button>`;
}
/** Zijpaneel met alles wat openstaat, het logboek en de chat. */
export function paneel(x: Spel): TemplateResult {
  const l = geordend(punten(x, st.ik)),
    log = ongelezenLog(x),
    tabs: [typeof ui.paneel, string, number][] = [
      ['open', 'Open', l.length],
      ['chat', 'Chat', ui.nieuwChat],
      ['log', 'Logboek', log.n],
    ];
  // Een maat van een groter scherm past hier misschien niet.
  const breed = innerWidth > 920,
    b = maat.b && Math.min(maat.b, hoogstens()),
    stijl = breed ? `${b ? `width:${b}px;` : ''}${maat.h ? `height:${maat.h}px;` : ''}` : '';
  return html`<aside class="paneel ${breed && maat.h ? 'eigenhoogte' : ''}" aria-label="Berichten" style=${stijl}>${breed ? html`${greep('b')}${greep('h')}` : nothing}<div class="tabrij" role="tablist">${tabs.map(
    ([k, n, t]) =>
      html`<button role="tab" aria-selected=${ui.paneel === k} @click=${() => {
        if (k === 'log' && ui.paneel !== 'log') openLog(x);
        ui.paneel = k;
        if (k === 'chat') ui.chat = ui.nieuwChat && samen.code ? 'samen' : '';
        if (ui.chat === 'samen') ui.nieuwChat = 0;
        ververs();
      }}>${n}${t ? html`<span class="tel ${k === 'log' && log.spoed ? 'spoed' : ''}">${t > 99 ? '99+' : t}</span>` : nothing}</button>`,
  )}<button class="dicht" aria-label="Sluit" @click=${() => {
    ui.paneel = '';
    ververs();
  }}>${ic.sluit}</button>${breed && (maat.b || maat.h) ? html`<button class="dicht" aria-label="Zet de maat van het paneel terug" title="Zet de maat terug" @click=${(e: Event) => zetMaat({ b: 0, h: 0 }, (e.currentTarget as HTMLElement).closest('aside')!, true)}>${ic.layout}</button>` : nothing}</div>
    ${ui.paneel === 'log' ? logboek(x) : ui.paneel === 'chat' ? chatvak(x) : html`<div class="rol">${l.map((p) => html`<div class="punt e${p.ernst}"><div><b>${p.tekst}</b><small>${p.sub}</small></div><button class="knop ${p.ernst === 1 ? 'groen' : ''}" @click=${() => doe(p)}>${KNOP[p.soort]}</button></div>`)}${l.length ? nothing : html`<p class="leeg">${nietsTeDoen(x)}</p>`}</div>`}</aside>`;
}
/** Eén speler met zijn taken. De leider kiest voor iedereen, een ander alleen voor zichzelf. */
function lid(l: Lid, leid: boolean): TemplateResult {
  const ik = l.wie === st.ik,
    km = groepenHier(st.s).includes('km'),
    taken: Taak[] = km ? (l.taken ?? TAKEN) : zonderKm(l.taken ?? TAKEN),
    zet = (n: Taak[]): void => kiesTaken(n, ik ? undefined : l.wie),
    mag = st.rol !== 'venster' && (leid || (ik && !l.vast)),
    baas = samen.van || samen.leden.find((q) => q.leider)?.naam || 'De leider';
  return html`<div class="lid"><div class="lidkop"><div><b>${l.naam}${ik ? ', jij' : ''}</b><small>${(l.baas ?? l.leider) ? 'Leidt de dienst. ' : l.leider ? 'Neemt even waar. ' : ''}${taakTekst(taken, km)}</small></div>${leid && !ik && st.rol !== 'venster' ? html`<button class="knop" @click=${() => eruit(l.wie)}>Verwijder</button>` : nothing}</div>
    ${
      mag
        ? html`<div class="taken snel">${SNEL.map(([n, alle]) => {
            const k = km ? alle : zonderKm(alle),
              nu = k.length === taken.length && k.every((t) => taken.includes(t));
            return html`<button class="knop ${nu ? 'aan' : ''}" aria-pressed=${nu} @click=${() => zet(k)}>${n}</button>`;
          })}</div>`
        : nothing
    }
    <div class="taken" role="group" aria-label="Taken van ${l.naam}">${TAKEN.filter((t) => km || t !== 'km').map((t) => html`<button class="knop taak ${t} ${taken.includes(t) ? 'aan' : ''}" aria-pressed=${taken.includes(t)} ?disabled=${!mag} @click=${() => zet(taken.includes(t) ? taken.filter((q) => q !== t) : TAKEN.filter((q) => q === t || taken.includes(q)))}>${TAAK[t]}</button>`)}</div>
    ${l.vast ? (leid ? html`<button class="koppeling" @click=${() => kiesTaken(taken, l.wie, true)}>Laat ${l.naam} weer zelf kiezen</button>` : ik ? html`<small>${baas} kiest wat jij doet.</small>` : nothing) : nothing}</div>`;
}
/** Wie er meespeelt, wat ieder doet, en hoe anderen erbij komen. */
export function samenvenster(x: Spel): TemplateResult {
  if (!samen.code)
    return html`<p>Speel deze dienst samen met maximaal zeven anderen. Ieder voert zijn eigen gesprekken, en je kunt die van een ander live meelezen. Jullie zien dezelfde incidenten.</p>${samen.fout ? html`<p class="fout" role="alert">${samen.fout}</p>` : nothing}<div class="actierij"><button class="knop groen" @click=${() => openSamen(false)}>Maak een code voor vrienden</button><button class="knop" @click=${() => openSamen(true)}>Iedereen mag meedoen</button></div>${nodigvak()}`;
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
    open = TAKEN.filter((t) => !samen.leden.some((l) => (l.taken ?? TAKEN).includes(t))),
    // De marechaussee gaat zolang mee met wie de politie doet.
    kmOpen = groepenHier(x).includes('km') && open.includes('km') && !open.includes('po'),
    over = open.filter((t) => t !== 'km'),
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
    ${over.length ? html`<p class="klein">Nog niemand gekozen voor: ${taakTekst(over, false).toLowerCase()}. Dat komt bij ${samen.leden.find((l) => l.leider)?.naam ?? 'de leider'}.</p>` : nothing}
    ${kmOpen ? html`<p class="klein">Nog niemand gekozen voor de marechaussee. Dat doet nu wie de politie heeft.</p>` : nothing}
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
