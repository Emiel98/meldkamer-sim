import { html, nothing, svg, type TemplateResult } from 'lit-html';
import { LEEGSTAND, maakDek, type Dekstand, type Doe } from '../spel/dek';
import { MAXGETYPT, type Dek, type NaarPc, type Paneeltoestel, type VanPc } from '../spel/toets';
import { HOOGSTE } from '../spel/premium';
import { schatting } from '../spel/sim';
import { acc } from './account';
import * as geluid from './geluid';
import { ic } from './icons';
import { toonOpKaart } from './kaartscherm';
import { Lijn } from './live';
import { bekendeRoutes } from './net';
import { naarOpschalen } from './opschaal';
import { heeft } from './premium';
import { neemOp } from './regie';
import {
  ACCOUNT,
  bewaarKeur,
  HOOFD,
  keur,
  leidt,
  lees,
  naarScherm,
  opGsm,
  opWerkplek,
  schrijf,
  st,
  stuur,
  toestand,
  ui,
  ververs,
  waarTekst,
} from './staat';

/** De pc-kant van het bedieningspaneel: koppelen met een QR-code, sturen wat er op de knoppen staat, en doen wat er wordt ingedrukt. */
const VLAG = 'meldkamer-paneel';
type Reden = '' | 'elders' | 'premium' | 'login';
const b = {
  l: [] as Paneeltoestel[],
  open: false,
  code: '',
  tot: 0,
  vraagt: 0,
  fout: '',
  reden: '' as Reden,
  /** net gekoppeld toestel */ net: '',
  qr: '',
  qrVan: '',
};
let lijn: Lijn<NaarPc, VanPc> | null = null,
  stand: Dekstand = { ...LEEGSTAND },
  doe = new Map<string, Doe>(),
  vorig = '',
  loopt = false,
  sinds = new Map<string, number>(),
  tekende = 0;
export const paneelAan = (): boolean => b.open && b.l.some((x) => x.aan);
const wil = (): boolean => lees(VLAG, { aan: false }).aan;

function verbind(): void {
  if (lijn || !ACCOUNT || !HOOFD) return;
  b.reden = '';
  lijn = new Lijn<NaarPc, VanPc>(
    '/api/paneel?pc',
    () => {
      b.open = true;
      vorig = '';
      ververs();
    },
    (d) => {
      if (d.t === 'druk') {
        druk(d.id);
        return;
      }
      if (d.t === 'typ') {
        // Alleen als het typveld nu openstaat, voor dit gesprek of incident.
        if (stand.soort === 'typ' && stand.sbij === d.bij) {
          stand = { ...stand, typ: String(d.tekst).slice(0, MAXGETYPT) };
          zend();
        }
        return;
      }
      if (d.t === 'toestellen') {
        const nieuw = d.l.find((x) => !b.l.some((y) => y.id === x.id));
        if (nieuw && b.code) {
          b.net = nieuw.naam;
          b.code = '';
        }
        if (d.vers) vorig = '';
        b.l = d.l;
        zend();
      }
      if (d.t === 'code') {
        b.code = d.code;
        b.tot = d.tot;
        b.vraagt = 0;
        b.net = '';
        void maakQr(d.code);
      }
      if (d.t === 'fout') {
        b.fout = d.tekst;
        b.vraagt = 0;
      }
      ververs();
    },
    (code) => {
      b.open = false;
      b.l = [];
      if (code >= 4000) {
        lijn = null;
        b.reden = code === 4002 ? 'elders' : code === 4006 ? 'premium' : 'login';
        b.code = '';
      }
      ververs();
    },
  );
}
async function maakQr(code: string): Promise<void> {
  const { encode } = await import('uqr'),
    q = encode(`${location.origin}/paneel#${code}`, { ecc: 'M', border: 0 });
  b.qr = q.data.map((r, y) => r.map((v, x) => (v ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('');
  b.qrVan = `${code}:${q.size}`;
  ververs();
}

/* ---------- Wat er op de knoppen staat ---------- */
function maak(): { d: Dek | null; w?: string } {
  const x = st.s;
  if (!heeft('paneel')) return { d: null, w: 'premium' };
  if (!x || x.afgelopen) return { d: null, w: 'geen' };
  const u = maakDek(
    x,
    st.ik,
    {
      tijd: (e, i) => schatting(e, i.plek!, bekendeRoutes, i.prio ?? 2, x.opties.rijtijd),
      waar: waarTekst,
      toestand: (i) => toestand(x, i),
      top: x.grens?.max ?? HOOGSTE,
      leidt: leidt(),
      geluid: keur.geluid,
      scherm: ui.scherm,
      porto: ui.porto,
    },
    stand,
  );
  doe = u.doe;
  // De telefoon telt zelf door. Een begintijd die een tel verspringt, is geen nieuws.
  const nu = new Map<string, number>();
  for (const [k, v] of Object.entries(u.dek.b))
    if (v.sinds !== undefined) {
      const id = `${k}:${v.sinds}`,
        t = Math.round(Date.now() - (x.tijd - v.sinds) * 1000),
        oud = sinds.get(id);
      v.sinds = oud !== undefined && Math.abs(oud - t) < 3000 ? oud : t;
      nu.set(id, v.sinds);
    }
  sinds = nu;
  return { d: u.dek };
}
function zend(): void {
  if (!lijn || !paneelAan()) return;
  const t = maak(),
    j = JSON.stringify(t);
  if (j === vorig) return;
  vorig = j;
  lijn.stuur({ t: 'dek', ...t });
}
/** De telefoon stuurt alleen welke knop het was. Staat die er niet meer, dan gebeurt er niets. */
function druk(id: string): void {
  const w = doe.get(id),
    x = st.s;
  if (!w || !x || x.afgelopen || !heeft('paneel')) {
    vorig = '';
    zend();
    return;
  }
  for (const a of w.a ?? []) stuur(a);
  for (const p of w.pc ?? [])
    switch (p[0]) {
      case 'neemop':
        neemOp(p[1]);
        naarScherm(1);
        break;
      // Op de werkplek staan alle schermen al in beeld. Dan maakt de knop er één groot, en daarna weer klein.
      case 'scherm':
        if (id.startsWith('scherm:') && opWerkplek()) {
          ui.groot = !(ui.groot && ui.scherm === p[1]);
          ui.scherm = p[1];
          if (p[1] > 3) ui.bord = p[1] === 5 ? 'zorg' : 'eenheden';
          ui.korps = false;
        } else naarScherm(p[1]);
        break;
      case 'kaart':
        toonOpKaart(p[1]);
        break;
      case 'groot': {
        const i = x.incidenten.find((q) => q.id === p[1]);
        if (i) naarOpschalen(i);
        break;
      }
      case 'ziekenhuis':
        ui.pat = p[1];
        naarScherm(5);
        break;
      case 'geluid':
        keur.geluid = !keur.geluid;
        geluid.zet(keur.geluid);
        bewaarKeur();
        break;
      case 'porto':
        ui.porto = ui.porto === p[1] ? '' : p[1];
        break;
      case 'stand':
        stand = { ...stand, ...p[1] };
        break;
    }
  ververs();
  setTimeout(zend, 0);
}
export function beginBord(): void {
  if (loopt || !HOOFD || !ACCOUNT) return;
  loopt = true;
  setInterval(() => {
    if (!lijn && !b.reden && acc.info && wil() && heeft('paneel')) verbind();
    zend();
    const vak = document.querySelector('.koppel');
    if (!vak) {
      if (b.code || b.net) Object.assign(b, { code: '', net: '', fout: '' });
      return;
    }
    if (b.open && !b.net && !b.fout && (!b.code || Date.now() > b.tot - 1000)) vraagCode();
    if (Date.now() - tekende > 900) {
      tekende = Date.now();
      ververs();
    }
  }, 400);
}
function vraagCode(): void {
  if (Date.now() - b.vraagt < 4000) return;
  b.vraagt = Date.now();
  b.fout = '';
  lijn?.stuur({ t: 'code' });
}

/* ---------- Koppelen ---------- */
/** De knop bovenin, met een groen randje zolang er een toestel meedoet. */
export const paneelknop = (): TemplateResult | typeof nothing =>
  HOOFD
    ? html`<button class="knop alleenbreed ${paneelAan() ? 'live' : ''}" aria-label="Telefoon als bedieningspaneel" title=${paneelAan() ? 'Je bedieningspaneel is verbonden' : 'Gebruik je telefoon als bedieningspaneel'} @click=${() => {
        ui.venster = 'paneel';
        ververs();
      }}>${ic.gsm}</button>`
    : nothing;
export const paneelTekst = (): string =>
  !heeft('paneel')
    ? 'Hoort bij premium'
    : b.l.length
      ? `${b.l.length} ${b.l.length === 1 ? 'toestel' : 'toestellen'} gekoppeld`
      : 'Nog niets gekoppeld';
const uur = (t: number): string => new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' });
export function koppelvak(): TemplateResult {
  if (!heeft('paneel') || b.reden === 'premium')
    return html`<div class="koppelin"><p>Koppel je telefoon of tablet en gebruik hem als bedieningspaneel naast je pc, met grote knoppen voor bellen, vragen, alarmeren en de porto.</p><p><b>Dit hoort bij premium.</b> Premium is nog niet te koop. De beheerder kan het je geven.</p></div>`;
  if (opGsm())
    return html`<div class="koppelin"><p>Je telefoon wordt een bedieningspaneel naast je pc. Open het spel op je pc, ga daar naar deze plek en scan de code met je telefoon.</p></div>`;
  if (!wil()) schrijf(VLAG, { aan: true });
  if (b.reden)
    return html`<div class="koppelin"><p>${b.reden === 'elders' ? 'Het paneel hoort nu bij een ander venster of een andere pc.' : 'Je bent niet meer ingelogd. Ververs de pagina.'}</p>${
      b.reden === 'elders'
        ? html`<button class="knop groen" @click=${() => {
            b.reden = '';
            verbind();
            ververs();
          }}>Gebruik dit venster</button>`
        : nothing
    }</div>`;
  if (!lijn) queueMicrotask(verbind);
  const over = Math.max(0, Math.round((b.tot - Date.now()) / 1000)),
    klaar = b.qrVan.startsWith(`${b.code}:`) && !!b.code,
    n = Number(b.qrVan.split(':')[1]) || 25;
  return html`<div class="koppel">${
    b.net
      ? html`<div class="koppelklaar" role="status">${ic.ok}<div><b>${b.net} is gekoppeld</b><p>Zet je telefoon naast je toetsenbord. De knoppen wisselen vanzelf mee met wat er gebeurt.</p></div></div><button class="knop" @click=${() => {
          b.net = '';
          vraagCode();
          ververs();
        }}>Koppel nog een toestel</button>`
      : html`<div class="koppelcode"><div class="qr">${klaar ? html`<svg role="img" aria-label="QR-code om je telefoon te koppelen" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges">${svg`<path d=${b.qr} fill="#0b0e11"/>`}</svg>` : html`<span>${b.fout || 'De code komt eraan'}</span>`}</div>
      <div><p class="koppelkop">Richt de camera van je telefoon op deze code</p><p>Je telefoon wordt een bedieningspaneel naast dit scherm. Inloggen hoeft niet, en je dienst blijft hier op je pc.</p>${klaar ? html`<p class="klein">Lukt scannen niet? Ga op je telefoon naar <b>${location.host}/paneel</b> en typ</p><b class="koppelteken">${b.code.slice(0, 4)} ${b.code.slice(4)}</b><p class="klein">Nog ${Math.floor(over / 60)}:${String(over % 60).padStart(2, '0')} geldig, en maar één keer te gebruiken.</p>` : nothing}</div></div>`
  }
    ${b.l.length ? html`<h3>Gekoppeld</h3>${b.l.map((x) => html`<div class="spelerrij"><div><b>${x.naam}</b><small>${x.aan ? 'Nu verbonden' : 'Nu niet verbonden'}, sinds ${uur(x.sinds)}</small></div><button class="knop" @click=${() => lijn?.stuur({ t: 'weg', id: x.id })}>Ontkoppel</button></div>`)}` : nothing}</div>`;
}
