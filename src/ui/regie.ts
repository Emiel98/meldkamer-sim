import { celBij, bouwnut } from '../spel/bouw';
import { groepenHier, groepVan } from '../spel/groep';
import { avondNu } from './avond';
import { type Weer } from '../spel/bijzonder';
import { drukteNaar, gebruik, kamerNu, STANDAARD, type Kamer } from '../spel/kamer';
import { weeklijst } from '../spel/opdrachten';
import { loopt } from '../spel/seizoen';
import { actief, eventsNu, regels, weekRegels } from '../spel/regels';
import { gebruikEigen } from '../spel/eigen';
import { eventTekst, eventWeer, voorDienst } from '../spel/event';
import { lesNu } from '../spel/les';
import {
  droneKlaar,
  drukteVoor,
  inDienst,
  afTeveel,
  korpsIn,
  nieuweEre,
  nieuwSeizoen,
  nieuweOpdr,
  nieuweTrede,
  nieuweWagens,
  pechKans,
  rijdtAls,
  salaris,
  vanMij,
  type Korps,
} from '../spel/korps';
import { melding, vindMelding, WAREN } from '../spel/meldingen';
import {
  beller,
  doe,
  EINDELOOS,
  gebied,
  gesprekNu,
  klok,
  nieuwSpel,
  past,
  portoVoor,
  rinkelt,
  stap,
  straksGezegd,
  toonVan,
  uurNu,
  wachtrij,
  zelfdeTempo,
  zetKlok,
  type Actie,
  type Cijfer,
  type Gesprek,
  type Instelling,
  type Porto,
  type Spel,
  voertuigenErbij,
  vrij,
} from '../spel/sim';
import { vast, vloot } from '../spel/eenheden';
import { beginscherm, taakTekst, TAKEN, type Taak } from '../spel/taken';
import type { Stem } from '../spel/uitspraak';
import { vulAan } from '../spel/geheim';
import { type Gekozen, houdOpen, Ontvanger, Zender, type Lap } from '../spel/sync';
import { LEIDERACTIES, vat, type Kort, type NaarLid, type NaarSpeler, type VanLid, type VanSpeler } from '../spel/live';
import type { Niveauinfo } from '../spel/niveau';
import { niveau, zetNiveau } from './niveau';
import {
  boek,
  dienstNaarAccount,
  dienstVanAccount,
  haalAccount,
  metVersie,
  nieuweDienst,
  opElders,
  acc,
  uitgezet,
  ververRegels,
  vraag,
  type Bewaarde,
} from './account';
import * as geluid from './geluid';
import * as spraak from './spraak';
import { korpsNu, laadNL, meldKorps, opBezig, opKorps, zetKorps } from './korps';
import { Lijn } from './live';
import { mijnGrens, topTempo } from './premium';
import { routes, routesVoor, vraagServer } from './net';
import { Opname } from './opname';
import { opKaartVenster, wijsOpKaart } from './kaartscherm';
import {
  ACCOUNT,
  BEHEER,
  BEWAAR,
  bewaarKeur,
  gemiddeld,
  HOOFD,
  keur,
  lees,
  mijnTaken,
  naarScherm,
  opActie,
  rolTekst,
  samen,
  schrijf,
  st,
  stuur,
  ui,
  VENSTER,
  ververs,
  type Plaatsing,
  type Scherm,
} from './staat';

/** Elk hoofdvenster heeft een eigen kanaal met zijn losse schermen, zodat twee tabbladen elkaar niet storen. */
const TAB = VENSTER
  ? (new URLSearchParams(location.search).get('bij') ?? '')
  : (() => {
      try {
        return (
          sessionStorage.getItem('mk-tab') ??
          (() => {
            const t = crypto.randomUUID().slice(0, 8);
            sessionStorage.setItem('mk-tab', t);
            return t;
          })()
        );
      } catch {
        return 'los';
      }
    })();
const kanaal = new BroadcastChannel(`meldkamer-${TAB}`);

/** Zet de stand klaar, met de juiste meldkamer eronder. */
/** Nummer van een eigen meldkamer. De vaste meldkamer heeft er geen, ook niet als er een geleende eenheid bij staat. */
const kamerId = (s: Spel): string | undefined => (s.kamer && s.kamer.id !== STANDAARD.id ? s.kamer.id : undefined);
export function neemStand(s: Spel | null): void {
  st.s = s;
  gebruikEigen(s ? s.eigen : regels().eigen);
  if (s) {
    gebruik(s.kamer);
    voertuigenErbij(s);
    routesVoor(kamerId(s) ?? '');
  }
}
let gebruikt: Kamer | undefined;
const opnieuw = (s: Spel): void => {
  if (
    gebruikt &&
    s.kamer?.id === gebruikt.id &&
    s.kamer.eenheden.length === gebruikt.eenheden.length &&
    s.kamer.plekken.length === gebruikt.plekken.length &&
    s.kamer.eenheden.every(
      (v, n) =>
        v.thuis === gebruikt!.eenheden[n].thuis &&
        v.pech === gebruikt!.eenheden[n].pech &&
        v.type === gebruikt!.eenheden[n].type &&
        v.weg === gebruikt!.eenheden[n].weg,
    )
  )
    s.kamer = gebruikt;
  gebruikt = s.kamer;
  neemStand(s);
};

/* ---------- Acties ---------- */
opActie((a) => {
  if (st.rol === 'leider') voerUit(a, st.ik);
  else if (st.rol === 'gast') {
    if (a.d === 'neemop' || a.d === 'ophangen') spraak.zwijg();
    sessie?.stuur({ t: 'actie', a });
    if (a.d === 'kies' && st.s?.incidenten.some((i) => i.id === a.incident)) {
      koos = { id: a.incident, tot: performance.now() + 4000 };
      houdKeuze(st.s);
      ververs();
    }
    if (a.d === 'alarmeer') geluid.alarm();
  } else if (st.rol === 'venster') kanaal.postMessage({ t: 'actie', a });
});
/** Welk incident een medespeler net opende. Zonder dit stond het vorige nog in beeld tot de leider antwoordde, en ging Voorstel naar het verkeerde incident. */
let koos: Gekozen | null = null;
function houdKeuze(s: Spel): void {
  if (koos && !houdOpen(s, st.ik, koos, performance.now())) koos = null;
}
export function voerUit(a: Actie, wie: string): void {
  const s = st.s;
  if (!s) return;
  if (wie !== st.ik && LEIDERACTIES.includes(a.d)) return;
  if (a.d === 'alarmeer' && wie === st.ik && s.incidenten.find((i) => i.id === a.incident)?.keuze.length)
    geluid.alarm();
  if (a.d === 'vaart' && a.x && wie === st.ik && samen.baas) {
    keur.vaart = a.x;
    bewaarKeur(true);
  }
  const voor = gesprekNu(s, st.ik)?.regels.length ?? 0;
  try {
    doe(s, a, routes, wie);
  } catch (e) {
    console.warn('Actie lukte niet', a.d, e);
    return;
  }
  spreek(voor);
  if (a.d === 'stop' || s.afgelopen) klaarMelden();
  deel(true);
  ververs();
}
let gezegd = 0;
/** Een beller houdt het hele gesprek dezelfde stem, ook als de natuurlijke stemmen halverwege klaar zijn met laden. */
let metEcht = '',
  metToestel = '';
const stemBij = (s: Spel, g: Gesprek): Stem =>
  g.extern
    ? spraak.stemVoor(!/[bcd]/.test(g.extern[0]), 41, g.extern)
    : spraak.stemVoor(
        beller(s, g).stem === 'v',
        g.soort === 'dubbel' ? 40 : melding(s.zaken[g.zaak].m).oud,
        `${g.zaak}${g.soort === 'dubbel' ? 'd' : ''}`,
      );
/** Maakt vast wat de beller hierna zegt, en laat eenheden over de porto horen als je niet aan het bellen bent. */
/** nummer van het laatste bericht dat al is bekeken; `null` als we net beginnen met luisteren */
let portoTot: number | null = null,
  portoRij: Porto[] = [];
function stemmenBij(s: Spel, t: Taak[]): void {
  if (!keur.geluid || !keur.voorlezen) {
    portoTot = null;
    portoRij = [];
    return;
  }
  const g = gesprekNu(s, st.ik),
    belt = !g && t.includes('bel') ? s.gesprekken.find((x) => x.status === 'belt') : undefined;
  for (const x of g ? [g] : belt ? [belt] : [])
    if (metToestel !== x.id)
      for (const z of straksGezegd(s, x)) spraak.zetKlaar(z, stemBij(s, x), toonVan(s, x, melding(s.zaken[x.zaak].m)));
  const nr = (p?: Porto): number => (p ? Number(p.id.slice(1)) : 0),
    laatste = nr(s.porto[s.porto.length - 1]),
    n = portoTot;
  if (n !== null && laatste > n) portoRij.push(...s.porto.filter((p) => nr(p) > n && p.van === 'e' && portoVoor(p, t)));
  portoTot = laatste;
  if (!keur.portostem) {
    portoRij = [];
    return;
  }
  portoRij = portoRij.filter((p) => s.tijd - p.t < (p.urgent ? 300 : p.vraag ? 180 : 60));
  portoRij.sort((a, b) => Number(!!b.urgent) - Number(!!a.urgent) || Number(b.vraag) - Number(a.vraag) || a.t - b.t);
  portoRij = portoRij.slice(0, 20);
  if (g || ui.neemt || ui.hoort || !portoRij.length || spraak.praatNu() || geluid.toestelPraat()) return;
  const p = portoRij.shift()!;
  if (spraak.kanEcht())
    spraak.zeg(p.tekst, spraak.stemVoor(/[1469]$/.test(p.eenheid), 36, p.eenheid), 'gehaast', 'porto');
  else geluid.leesVoor(p.tekst, /[1469]$/.test(p.eenheid), true, 'porto');
}
/** Laat de nieuwste zin van jouw beller horen. */
function spreek(voor: number): void {
  const s = st.s,
    g = s && gesprekNu(s, st.ik);
  if (!s || !g) {
    if (gezegd) spraak.zwijg();
    gezegd = 0;
    return;
  }
  if (g.regels.length <= voor && gezegd) return;
  const r = g.regels[g.regels.length - 1];
  if (!r || r.w !== 'b' || r.id === gezegd) return;
  gezegd = r.id;
  if (!keur.geluid) return;
  const m = melding(s.zaken[g.zaak].m),
    gemoed = g.extern ? 'kalm' : toonVan(s, g, m),
    zelf = () => {
      if (!keur.voorlezen) return;
      if (metEcht !== g.id && (metToestel === g.id || !spraak.kanEcht())) {
        metToestel = g.id;
        geluid.leesVoor(r.t, beller(s, g).stem === 'v', gemoed === 'paniek' || gemoed === 'gehaast');
        return;
      }
      metEcht = g.id;
      spraak.zeg(r.t, stemBij(s, g), gemoed, 'telefoon');
    };
  zelf();
}

/* ---------- Losse vensters ---------- */
const deel = (nu = false): void => {
  if (!HOOFD || !st.s || (!ui.los && !nu)) return;
  kanaal.postMessage({
    t: 'stand',
    s: st.s,
    kijkers: ui.kijkers,
    ik: st.ik,
    samen: {
      code: samen.code,
      titel: samen.titel,
      baas: samen.baas,
      van: samen.van,
      openbaar: samen.openbaar,
      leden: samen.leden,
      stil: samen.stil,
      verbonden: samen.verbonden,
      gemist: samen.gemist,
    },
  });
};
kanaal.onmessage = (e: MessageEvent): void => {
  const d = e.data as {
    t: string;
    s?: Spel;
    a?: Actie;
    n?: Scherm;
    kijkers?: number;
    ik?: string;
    plek?: Plaatsing;
    wijs?: string;
    samen?: Partial<typeof samen>;
  };
  if (BEHEER) return;
  if (HOOFD) {
    if (d.t === 'actie' && d.a) stuur(d.a);
    if (d.t === 'hallo' && d.n) {
      ui.los |= 1 << d.n;
      if (d.plek) plaatsing[d.n] = d.plek;
      if (ui.scherm === d.n) ui.scherm = ([1, 2, 3, 4, 5] as Scherm[]).find((n) => !(ui.los & (1 << n))) ?? 1;
      deel(true);
      ververs();
    }
    if (d.t === 'dag' && d.n) {
      ui.los &= ~(1 << d.n);
      delete plaatsing[d.n];
      ververs();
    }
  } else if (d.t === 'stand' && d.s) {
    opnieuw(d.s);
    ui.kijkers = d.kijkers ?? 0;
    st.ik = d.ik ?? '1';
    Object.assign(samen, d.samen);
    ui.geenHoofd = false;
    laatst = performance.now();
    ververs();
  } else if (d.t === 'wijs' && d.wijs && VENSTER === 3) wijsOpKaart(d.wijs);
  else if (d.t === 'leeg') {
    st.s = null;
    ui.geenHoofd = true;
    ververs();
  }
};
opKaartVenster((plek) => {
  if (HOOFD) kanaal.postMessage({ t: 'wijs', wijs: plek });
});
const plaatsing: Partial<Record<Scherm, Plaatsing>> = {};
const opent = (n: Scherm, p: string): boolean =>
  !!window.open(`/?scherm=${n}&bij=${TAB}`, `meldkamer${TAB}${n}`, `popup,${p}`);
const TEGEN = 'Je browser hield een venster tegen. Sta pop-ups toe voor deze site en probeer het nog eens.';
export function openScherm(n: Scherm): void {
  ui.fout = opent(n, `left=${60 + n * 40},top=${40 + n * 30},width=1200,height=760`) ? '' : TEGEN;
  ververs();
}
export async function drieSchermen(): Promise<void> {
  type Det = {
    screens: { availLeft: number; availTop: number; availWidth: number; availHeight: number }[];
    currentScreen: unknown;
  };
  let anders: Det['screens'] = [];
  try {
    const f = (window as unknown as { getScreenDetails?: () => Promise<Det> }).getScreenDetails;
    if (f) {
      const d = await f.call(window);
      anders = d.screens.filter((x) => x !== d.currentScreen);
    }
  } catch {
    /* geen toestemming, dan sleept de speler zelf */
  }
  let mis = false;
  ([2, 3] as const).forEach((n, k) => {
    const q = anders[k];
    if (
      !opent(
        n,
        q
          ? `left=${q.availLeft},top=${q.availTop},width=${q.availWidth},height=${q.availHeight}`
          : `left=${80 + k * 60},top=${60 + k * 40},width=1200,height=760`,
      )
    )
      mis = true;
  });
  ui.scherm = 1;
  ui.fout = mis ? TEGEN : '';
  if (!mis) ui.venster = '';
  ververs();
}
export function bewaarIndeling(): void {
  keur.indeling = { ...plaatsing };
  bewaarKeur();
  ververs();
}
export function zetIndeling(): void {
  let mis = false;
  for (const [n, p] of Object.entries(keur.indeling))
    if (p && !opent(Number(n) as Scherm, `left=${p.x},top=${p.y},width=${p.w},height=${p.h}`)) mis = true;
  ui.fout = mis ? TEGEN : '';
  if (!mis) ui.venster = '';
  ververs();
}

/* ---------- Meekijken: met een service-pin ziet de speler het, ongezien niet ---------- */
let lijn: Lijn<NaarSpeler, VanSpeler> | null = null,
  kortOp = -1e9,
  standOp = -1e9,
  vorigKort = '',
  /** zoveel beheerders kijken naar jouw scherm zelf */ kijkt = 0;
const voorBeheer = new Zender();
export const isLive = (): boolean => !!lijn;
/** Een verzoek, uitnodiging, antwoord of teambericht. Komt binnen via je dienst of via de bel op het beginscherm. */
export function hoorVriend(d: NaarSpeler): void {
  if (d.t === 'team') return bijTeam();
  if (d.t === 'praat') {
    bijPraat(d.s, d.van);
    return bijVriend();
  }
  if (d.t !== 'vriend' && d.t !== 'vrienden') return;
  if (d.t === 'vriend') ui.vriend = { van: d.van, wat: d.wat };
  else if (d.ja) ui.vriend = { van: d.ja, wat: 'ja' };
  if ((d.t === 'vriend' || d.ja) && keur.geluid) geluid.porto(false);
  bijVriend();
  ververs();
}
function gaLive(): void {
  lijn?.sluit();
  vorigKort = '';
  lijn = new Lijn<NaarSpeler, VanSpeler>(
    '/api/live',
    () => {
      lijn!.stuur({ t: 'ik', id: keur.id, naam: keur.naam || 'Centralist' });
      kortOp = -1e9;
      vorigKort = '';
    },
    (d) => {
      if (d.t === 'kijkers') {
        ui.kijkers = d.n + (d.mee ?? 0);
        // Wie ongezien kijkt, heeft de stand ook nodig, maar komt niet in beeld.
        const n = d.n + (d.stil ?? 0);
        if (n !== kijkt) {
          kijkt = n;
          standOp = -1e9;
          voorBeheer.leeg();
        }
      }
      if (d.t === 'pin') {
        ui.pinvraag = d.pin ? { pin: d.pin, wie: d.wie } : null;
        if (d.nieuw && acc.info) acc.info.pin = d.nieuw;
        if (d.pin && keur.geluid) geluid.porto(true);
      }
      hoorVriend(d);
      if (d.t === 'bericht') {
        ui.leiding = d.tekst;
        if (keur.geluid) geluid.porto(true);
      }
      if (d.t === 'melding') voerUit({ d: 'extra', m: d.m, w: d.w, ...(d.e ? { e: d.e } : {}) }, st.ik);
      if (d.t === 'regels') {
        const oud = acc.info?.korps?.nieuws?.[0]?.t ?? 0;
        void ververRegels(true, d.v).then(() => {
          const n = acc.info?.korps?.nieuws?.filter((x) => x.t > oud) ?? [];
          const b = n.filter((x) => x.buur);
          if (b.length) nieuws(b[0].tekst);
          if (n.length > b.length) {
            ui.leiding = n
              .filter((x) => !x.buur)
              .map((x) => x.tekst)
              .reverse()
              .join(' ');
            if (keur.geluid) geluid.porto(false);
          }
          bijwerken();
          ververs();
        });
      }
      ververs();
    },
    () => {
      ui.kijkers = kijkt = 0;
      ververs();
    },
  );
}
const stopLive = (): void => {
  const l = lijn;
  lijn = null;
  ui.kijkers = kijkt = 0;
  ui.leiding = '';
  ui.pinvraag = null;
  setTimeout(() => l?.sluit(), 800);
};
function meldLive(nu: number): void {
  const s = st.s;
  if (!s || !lijn?.open) return;
  if (kijkt && nu - standOp > 900) {
    standOp = nu;
    const p = voorBeheer.maak(s);
    if (p) lijn.stuur({ t: 'stand', p, ik: st.ik });
  }
  if (nu - kortOp > (ui.kijkers ? 3000 : 5000)) {
    kortOp = nu;
    const g = gesprekNu(s, st.ik),
      kort: Kort = {
        klok: klok(s, s.tijd, false),
        vaart: s.vaart ?? 1,
        open: s.incidenten.filter((i) => i.status !== 'gesloten').length,
        wacht: wachtrij(s).length,
        gesprek: g ? gebied(s, g) : '',
        gem: s.cijfers.length ? gemiddeld(s) : 0,
        klaar: s.cijfers.length,
        samen: samen.leden.length,
        kamer: (s.kamer ?? STANDAARD).naam,
        ...(samen.leden.length > 1 ? { rol: rolTekst(s) } : {}),
        ...(s.les && !s.les.door ? { les: ((q) => (q.klaar ? 'klaar' : (q.stap?.id ?? 'wachten')))(lesNu(s)) } : {}),
      },
      b = {
        t: 'kort' as const,
        kort,
        ...(samen.code ? { code: samen.code } : {}),
        ...(st.rol === 'gast' ? { gast: true } : {}),
      },
      t = JSON.stringify(b);
    if (t !== vorigKort) {
      vorigKort = t;
      lijn.stuur(b);
    }
  }
}

/* ---------- Samen spelen ---------- */
/** Onder dit nummer kent de samen-dienst jou. Neem je hem over op een ander toestel, dan verhuist het nummer mee. */
let sid = keur.id;
let sessie: Lijn<NaarLid, VanLid> | null = null,
  maak: Extract<VanLid, { t: 'hoi' }>['maak'],
  samenOp = 0,
  /** jouw eigen dienst, maar een ander rekent nog: vraag hem terug zodra je de stand hebt */ wilLeiden = false;
const zender = new Zender(),
  ontvanger = new Ontvanger();
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  nieuweCode = (): string => [...crypto.getRandomValues(new Uint8Array(5))].map((b) => LETTERS[b & 31]).join('');
/** Sommige netwerken, zoals op het werk, houden een open verbinding tegen. */
export const GEENLIJN =
  'Er komt geen verbinding. Misschien houdt dit netwerk samen spelen tegen. Probeer een ander netwerk.';
function stuurStand(): void {
  if (!st.s || !sessie?.open || samen.leden.length < 2) return;
  samenOp = performance.now();
  const p = zender.maak(st.s);
  if (p) sessie.stuur({ t: 'stand', p });
}
function ledenNaarSpel(): void {
  const s = st.s;
  if (!s || st.rol !== 'leider') return;
  for (const l of samen.leden) {
    const p = s.plekken[l.wie];
    if (p?.naam !== l.naam || p.rol !== l.rol || !!p.leider !== l.leider || !p.taken)
      doe(
        s,
        { d: 'werkplek', wie: l.wie, plek: { naam: l.naam, rol: l.rol, taken: l.taken ?? TAKEN, leider: l.leider } },
        routes,
        st.ik,
      );
  }
  for (const k of Object.keys(s.plekken))
    if (!samen.leden.some((l) => l.wie === k) && k !== st.ik) doe(s, { d: 'werkplek', wie: k }, routes, st.ik);
}
let nieuwsTot = 0;
const nieuws = (t: string): void => {
  samen.nieuws = t;
  clearTimeout(nieuwsTot);
  nieuwsTot = window.setTimeout(() => {
    samen.nieuws = '';
    ververs();
  }, 15000);
  if (keur.geluid) geluid.porto(false);
};
function verbindSamen(code: string): void {
  sessie?.sluit();
  samen.code = code;
  samen.fout = '';
  samen.bezig = true;
  samen.verbonden = false;
  samen.gemist = 0;
  ontvanger.leeg();
  zender.leeg();
  sessie = new Lijn<NaarLid, VanLid>(
    `/api/sessie?code=${code}`,
    () => {
      sessie!.stuur({ t: 'hoi', id: sid, naam: keur.naam || 'Centralist', heeft: !!st.s, ...(maak ? { maak } : {}) });
      ontvanger.leeg();
    },
    (d) => {
      switch (d.t) {
        case 'welkom': {
          samen.bezig = false;
          samen.stil = false;
          samen.verbonden = true;
          samen.gemist = 0;
          Object.assign(samen, {
            titel: d.titel,
            openbaar: d.openbaar,
            leden: d.leden,
            baas: d.baas ?? d.leider,
            van: d.van ?? '',
          });
          wilLeiden = samen.baas && !(d.leider && st.s);
          const oud = st.ik;
          st.ik = d.ik;
          maak = undefined;
          if (d.leider && st.s) {
            if (st.rol === 'gast') vulAan(st.s, d.geheim);
            st.rol = 'leider';
            if (oud !== d.ik && st.s.actief[oud]) {
              st.s.actief[d.ik] = st.s.actief[oud];
              for (const g of st.s.gesprekken) if ((g.door ?? '1') === oud) g.door = d.ik;
              delete st.s.plekken[oud];
            }
            ledenNaarSpel();
            zender.leeg();
          } else {
            st.rol = 'gast';
            ontvanger.leeg();
            if (!lijn) gaLive();
          }
          break;
        }
        case 'leden':
          {
            const was = samen.leden.find((l) => l.wie === st.ik),
              nu = d.leden.find((l) => l.wie === st.ik);
            if (d.van !== undefined) samen.van = d.van;
            if (was && nu?.vast && !nu.baas && (was.rol !== nu.rol || !was.vast))
              nieuws(
                `${samen.van || 'De leider'} koos wat jij doet: ${(nu.taken ? taakTekst(nu.taken, groepenHier(st.s).includes('km')) : nu.rol).toLowerCase()}.`,
              );
            else if (was?.vast && nu && !nu.vast && !nu.baas) nieuws('Je mag weer zelf kiezen wat je doet.');
            // Wie de telefoon niet meer doet, ziet meteen de incidenten waar hij iemand heen moet sturen.
            const doet = (l?: { taken?: Taak[] }): Taak[] => l?.taken ?? TAKEN;
            if (
              nu &&
              ui.scherm === 1 &&
              beginscherm(doet(was)) === 1 &&
              beginscherm(doet(nu)) === 2 &&
              !(st.s && gesprekNu(st.s, st.ik))
            )
              naarScherm(2);
          }
          samen.leden = d.leden;
          samen.openbaar = d.openbaar;
          if (st.rol === 'gast') samen.stil = !d.leden.some((l) => l.leider);
          ledenNaarSpel();
          deel(true);
          break;
        case 'vol':
          zender.leeg();
          samenOp = 0;
          break;
        case 'stand': {
          if (st.rol !== 'gast') break;
          const s = ontvanger.neem(d.p as Lap);
          if (!s) {
            if (!st.s) sessie!.stuur({ t: 'vol' });
            break;
          }
          const voor = st.s && gesprekNu(st.s, st.ik),
            nieuw = !st.s,
            klaar = s.afgelopen && !st.s?.afgelopen;
          houdKeuze(s);
          opnieuw(s);
          if (nieuw) {
            geluid.start();
            geluid.zet(keur.geluid);
            geluid.volumes(
              (keur.volumeTel ?? 100) / 100,
              (keur.volumePorto ?? 100) / 100,
              (keur.volumeEffecten ?? 100) / 100,
            );
            void geluid.laadEigen();
            ui.scherm = beginscherm(mijnTaken(s));
          }
          if (wilLeiden) {
            wilLeiden = false;
            sessie!.stuur({ t: 'leid' });
          }
          spreek(voor?.id === gesprekNu(s, st.ik)?.id ? (voor?.regels.length ?? 0) : 0);
          if (klaar) {
            stopLive();
            boekDienst();
          }
          break;
        }
        case 'actie':
          if (st.rol === 'leider' && !LEIDERACTIES.includes(d.a?.d)) {
            voerUit(d.a, d.wie);
            // Wie iets doet, ziet het antwoord meteen en niet pas bij de volgende ronde.
            stuurStand();
          }
          break;
        case 'chat':
          samen.praat.push(d.p);
          samen.praat = samen.praat.slice(-80);
          if (!d.p.systeem && d.p.wie !== st.ik && !(ui.paneel === 'chat' && ui.chat === 'samen')) {
            ui.nieuwChat++;
            if (keur.geluid) geluid.klik();
          }
          break;
        case 'leider':
          if (st.s) {
            vulAan(st.s, d.geheim);
            st.rol = 'leider';
            samen.stil = false;
            zender.leeg();
            laatst = performance.now();
            echt = Date.now();
            bijOp = -1e9;
            ledenNaarSpel();
            if (!lijn) gaLive();
            if (!samen.baas)
              nieuws(
                `${samen.van || 'De leider'} is even weg. Jij neemt waar tot ${samen.van || 'de leider'} terug is.`,
              );
          }
          break;
        case 'fout':
          samen.fout = d.tekst;
          if (st.rol === 'gast' && !st.s) {
            verlaat();
            samen.fout = d.tekst;
          }
          break;
      }
      ververs();
    },
    (code) => {
      samen.bezig = false;
      samen.verbonden = false;
      samen.gemist++;
      if (code === 4001 || code === 4003 || code === 4004 || code === 4005) {
        const f = samen.fout,
          gast = st.rol === 'gast' || !samen.baas;
        sessie?.sluit();
        sessie = null;
        samen.code = '';
        samen.leden = [];
        samen.baas = true;
        st.rol = 'leider';
        st.ik = '1';
        samen.fout = f || (code === 4001 ? 'Je bent met deze dienst verder gegaan in een ander venster.' : '');
        if (gast) {
          if (!st.s?.afgelopen) st.s = null;
          stopLive();
          geluid.bellen(false);
        } else if (code === 4001) leg(true);
      } else if (st.rol === 'gast') samen.stil = true;
      ververs();
    },
  );
}
export function openSamen(openbaar: boolean): void {
  if (samen.code || !st.s) return;
  maak = { titel: `Dienst van ${keur.naam || 'een centralist'}`, openbaar, kamer: (st.s.kamer ?? STANDAARD).naam };
  samen.praat = [];
  verbindSamen(nieuweCode());
  ververs();
}
export function doeMee(code: string): void {
  const c = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[A-HJ-NP-Z2-9]{5}$/.test(c)) {
    samen.fout = 'Een code heeft vijf tekens.';
    ververs();
    return;
  }
  maak = undefined;
  samen.praat = [];
  st.rol = 'gast';
  st.s = null;
  sid = keur.id;
  bewaarKeur(true);
  geluid.start();
  verbindSamen(c);
  setTimeout(() => {
    if (st.rol === 'gast' && !st.s && samen.code === c) {
      samen.fout ||= sessie?.open ? 'Deze dienst reageert niet. Klopt de code?' : GEENLIJN;
      const f = samen.fout;
      verlaat();
      samen.fout = f;
      ververs();
    }
  }, 9000);
  ververs();
}
export function verlaat(): void {
  const gast = st.rol === 'gast' || !samen.baas;
  if (!gast) sessie?.stuur({ t: 'dicht' });
  sessie?.sluit();
  samen.baas = true;
  samen.van = '';
  if (gast) vergeet();
  sessie = null;
  samen.code = '';
  samen.verbonden = false;
  samen.gemist = 0;
  samen.leden = [];
  samen.praat = [];
  samen.fout = '';
  samen.stil = false;
  samen.bezig = false;
  ui.nieuwChat = 0;
  if (ui.chat === 'samen') ui.chat = '';
  st.rol = 'leider';
  if (gast) {
    stopLive();
    st.s = null;
    st.ik = '1';
    spraak.zwijg();
    geluid.bellen(false);
    geluid.achtergrond('');
    kanaal.postMessage({ t: 'leeg' });
  } else if (st.s)
    for (const k of Object.keys(st.s.plekken)) if (k !== st.ik) doe(st.s, { d: 'werkplek', wie: k }, routes, st.ik);
  ververs();
}
export const chat = (tekst: string): void => sessie?.stuur({ t: 'chat', tekst });
/** Kiest taken voor jezelf, of als leider voor een ander. */
export const kiesTaken = (taken: Taak[], wie?: string, vrij = false): void =>
  sessie?.stuur({ t: 'rol', taken, ...(wie ? { wie } : {}), ...(vrij ? { vrij } : {}) });
export const zetOpenbaar = (aan: boolean): void => sessie?.stuur({ t: 'openbaar', aan });
export const eruit = (wie: string): void => sessie?.stuur({ t: 'eruit', wie });

/* ---------- Salaris ---------- */
/** De server telt per dienst hoeveel meldingen al betaald zijn, dus dubbel sturen kan geen kwaad. */
const LOON = 'meldkamer-loon',
  loon = {
    dienst: '',
    n: 0,
    bezig: false,
    na: 0,
    per: [] as number[],
    /** wat er bij kwam voor weekopdrachten */ bij: [] as number[],
    /** wat er bij kwam voor een seizoensactie */ vond: [] as string[],
    /** gemeld als meespeler */ mee: false,
  };
/** Wat de server voor deze melding betaalde, of `undefined` als dat nog niet bekend is. */
export const betaaldVoor = (s: Spel, i: number): number | undefined =>
  loon.dienst === s.nr && loon.per[i] >= 0 ? loon.per[i] : undefined;
/** Het salaris voor een melding: wat de server betaalde, of anders een schatting. `af` ging eraf voor eenheden die er te veel waren. */
export function loonVoor(s: Spel, c: Cijfer): { netto: number; af: number } {
  const vol = salaris(s.zaken[c.zaak]?.m ?? '', c.cijfer, undefined, c.prio),
    af = afTeveel(vol, c.over);
  return { netto: betaaldVoor(s, s.cijfers.indexOf(c)) ?? vol - af, af };
}
/** Wat deze melding extra opleverde, omdat er een weekopdracht mee klaar was. */
export const extraVoor = (s: Spel, i: number): number => (loon.dienst === s.nr ? (loon.bij[i] ?? 0) : 0);
/** Wat deze melding voor een seizoensactie opleverde, in een korte zin. */
export const vondVoor = (s: Spel, i: number): string => (loon.dienst === s.nr ? (loon.vond[i] ?? '') : '');
type Loon = { dienst: string; items: { m: string; c: number; e?: string[]; p?: number; o?: number[] }[] };
const loonVan = (s: Spel): Loon => ({
  dienst: s.nr!,
  items: s.cijfers.map((c) => ({
    m: s.zaken[c.zaak]?.m ?? '',
    c: c.cijfer,
    ...(c.prio ? { p: c.prio } : {}),
    ...(c.over ? { o: c.over } : {}),
    e: vanMij(acc.info?.korps, s.kamer, [
      ...new Set(s.incidenten.filter((i) => i.zaak === c.zaak).flatMap((i) => i.ingezet)),
    ]).slice(0, 16),
  })),
});
async function stuurLoon(l: Loon, van: number): Promise<number> {
  const r = await vraag<{ korps: Korps; n: number; per: number[]; niveau?: Niveauinfo }>('/api/account/loon', {
    dienst: l.dienst,
    van,
    items: l.items.slice(van, van + 200),
  });
  if (l.dienst === loon.dienst && r.per.length)
    loon.vond[van + r.per.length - 1] = loopt(regels(), Date.now())
      .map((p): string => {
        const n = r.korps.seizoen?.n[p.sleutel] ?? 0,
          er = n - (acc.info?.korps?.seizoen?.n[p.sleutel] ?? 0);
        return er > 0 ? `+${er} ${p.s.ding}, je hebt er nu ${n} van de ${p.s.doel}.` : '';
      })
      .filter(Boolean)
      .join(' ');
  const ere = [...nieuweEre(acc.info?.korps, r.korps), ...nieuwSeizoen(acc.info?.korps, r.korps)];
  if (ere.length) {
    ui.ere = [...ui.ere, ...ere];
    ereTot = Math.max(Date.now(), ui.toast ? toastTot : 0) + 12000;
  }
  const wk = nieuweOpdr(acc.info?.korps, r.korps);
  if (wk.length) {
    const klaar = weeklijst(r.korps, weekRegels(), r.korps.opdr!.w)
      .filter((x) => wk.includes(x.o.id))
      .map((x) => x.o);
    ui.weekklaar = [...ui.weekklaar, ...klaar];
    if (l.dienst === loon.dienst && r.per.length)
      loon.bij[van + r.per.length - 1] = klaar.reduce((a, o) => a + o.geld, 0);
    weekTot = Math.max(Date.now(), ui.toast ? toastTot : 0, ui.ere.length ? ereTot : 0) + 14000;
  }
  const trede = nieuweTrede(acc.info?.korps, r.korps);
  if (trede) {
    ui.trede = trede;
    tredeTot = Math.max(Date.now(), ui.toast ? toastTot : 0, ereTot, weekTot) + 14000;
  }
  if (ere.some((id) => r.korps.seizoen?.ere[id]?.prem)) void haalAccount();
  zetKorps(r.korps);
  zetNiveau(r.niveau);
  if (l.dienst === loon.dienst)
    r.per.forEach((b, i) => {
      if (b >= 0) loon.per[van + i] = b;
    });
  return r.n;
}
async function haalLoon(): Promise<void> {
  const s = st.s;
  if (!samen.baas || !s?.loon || !s.nr || !ACCOUNT || !acc.info?.korps || loon.bezig) return;
  if (loon.dienst !== s.nr) {
    loon.dienst = s.nr;
    loon.n = 0;
    loon.na = 0;
    loon.per = [];
    loon.bij = [];
    loon.vond = [];
    loon.mee = false;
  }
  if (s.cijfers.length <= loon.n || performance.now() < loon.na) return;
  const l = loonVan(s);
  loon.bezig = true;
  try {
    const n = await stuurLoon(l, loon.n);
    if (n > loon.n) loon.n = n;
    else loon.na = performance.now() + 60_000;
    if (s.afgelopen && loon.n >= l.items.length) schrijf(LOON, null);
  } catch (e) {
    if (!uitgezet(e)) loon.na = performance.now() + 10_000;
  }
  loon.bezig = false;
  ververs();
}
/** Salaris van een dienst die klaar was terwijl er geen verbinding was. */
async function oudLoon(): Promise<void> {
  const l = lees<Partial<Loon>>(LOON, {});
  if (!l.dienst || !l.items?.length || !acc.info?.korps || st.s) return;
  try {
    let n = 0;
    while (n < l.items.length) {
      const m = await stuurLoon(l as Loon, n);
      if (m <= n) break;
      n = m;
    }
    // Wat de server nu nog niet wil betalen, probeert het spel later weer.
    if (n >= l.items.length) schrijf(LOON, null);
    ververs();
  } catch (e) {
    uitgezet(e);
  }
}

/* ---------- Je korps tijdens de dienst ---------- */
let bijOp = 0,
  bijBezig = false,
  /** voor deze dienst zijn de gevangenissen al opgevraagd */ celVroeg = '';
/** Voertuigen die je er tijdens de dienst bij koopt en bemant, komen meteen in dienst. Wat je verkoopt of verplaatst, rijdt deze dienst nog mee. */
function bijwerken(): void {
  const s = st.s,
    k = korpsNu();
  // Een dienst van voor de vaste verdeling: vanaf nu regelt alleen 1x tot 8x hoeveel er komt.
  if (s && st.rol === 'leider' && !s.afgelopen && s.druk !== 'normaal') {
    const b = s.loon ? drukteVoor(vloot(), 'normaal') : (s.kamer?.belasting ?? drukteNaar('normaal')),
      x = zelfdeTempo(s, b);
    voerUit({ d: 'belasting', druk: 'normaal', b }, st.ik);
    if (s.vaart !== 0) voerUit({ d: 'vaart', x }, st.ik);
    else s.naStil = x;
  }
  if (!s?.loon || !s.kamer || st.rol !== 'leider' || s.afgelopen || !k || bijBezig || k.kamer !== s.kamer.id) return;
  // Heeft het korps meer meldkamers, dan doet alleen mee wat in het gebied van deze dienst staat.
  const land = k.extra?.length ? laadNL() : null;
  if (k.extra?.length && !land) return;
  const hier = land ? korpsIn(k, land, s.kamer.mk) : k;
  const heel = s.kamer.eenheden
    .filter((v) => v.pech && k.wagens.some((w) => rijdtAls(k, w) === v.id && !pechKans(w)))
    .map((v) => v.id);
  if (heel.length) {
    voerUit({ d: 'heel', ids: heel }, st.ik);
    gebruikt = s.kamer;
  }
  // Is er een uitbreiding klaar, of staat een voertuig op een andere post, dan telt dat meteen.
  const gebouwd: Extract<Actie, { d: 'bouw' }>['posten'] = hier.posten
    .map((id) => ({ id, cellen: celBij(k, id) || undefined, bouw: bouwnut(k, id) }))
    .filter(
      (x) =>
        s.kamer!.plekken.some((p) => p.id === x.id && p.cellen !== x.cellen) ||
        s.kamer!.eenheden.some((v) => v.thuis === x.id && !v.leen && JSON.stringify(v.bouw) !== JSON.stringify(x.bouw)),
    );
  for (const p of s.kamer.plekken)
    if (p.soort === 'ziekenhuis' && !!p.partner !== !!k.partner?.includes(p.id))
      gebouwd.push({ id: p.id, cellen: undefined, bouw: undefined, partner: !p.partner });
  if (gebouwd.length) {
    voerUit({ d: 'bouw', posten: gebouwd }, st.ik);
    gebruikt = s.kamer;
  }
  if (droneKlaar(hier) && !s.kamer.drone) {
    voerUit({ d: 'erbij', eenheden: [], plekken: [], drone: true }, st.ik);
    gebruikt = s.kamer;
  }
  // Wie oefent of naar een andere meldkamer verhuisde, doet hier niet mee.
  const oefent = k.wagens
    .filter((w) => w.oefen || !hier.wagens.some((x) => x.id === w.id))
    .map((w) => rijdtAls(k, w))
    .filter((id) => s.eenheden.some((e) => e.id === id));
  if (s.eenheden.some((e) => !!e.oefent !== oefent.includes(e.id))) voerUit({ d: 'oefen', ids: oefent }, st.ik);
  for (const v of s.kamer.eenheden) {
    const w = hier.wagens.find((x) => rijdtAls(k, x) === v.id);
    if (w && JSON.stringify(w.uren) !== JSON.stringify(v.uren)) {
      voerUit({ d: 'uren', id: v.id, uren: w.uren ?? null }, st.ik);
      if (s.druk) voerUit({ d: 'belasting', druk: s.druk, b: drukteVoor(s.kamer.eenheden, s.druk) }, st.ik);
      gebruikt = s.kamer;
    }
  }
  const l = nieuweWagens(hier, s.kamer),
    om = hier.wagens.filter((w) => s.kamer!.eenheden.some((v) => v.id === rijdtAls(k, w) && v.thuis !== w.post)),
    cel = !s.kamer.plekken.some((p) => p.soort === 'gevangenis') && celVroeg !== s.nr;
  if (!l.length && !om.length && !cel) return;
  const nl = laadNL();
  if (!nl) return;
  const kamer = s.kamer;
  const zet = (plekken: Kamer['plekken']): void => {
    if (st.s !== s) return;
    const e = inDienst(l, nl, hier).filter((v) => [...kamer.plekken, ...plekken].some((p) => p.id === v.thuis));
    if (!e.length && !plekken.length && !om.length) return;
    if (e.length || plekken.length)
      voerUit(
        { d: 'erbij', eenheden: e, plekken, ...(s.druk ? { b: drukteVoor([...kamer.eenheden, ...e], s.druk) } : {}) },
        st.ik,
      );
    const nu = om.filter((w) => s.kamer!.plekken.some((p) => p.id === w.post));
    for (const [i, v] of inDienst(nu, nl, hier).entries())
      voerUit({ d: 'stal', id: rijdtAls(k, nu[i]), post: v.thuis, naam: v.naam }, st.ik);
    gebruikt = s.kamer;
    if (nu.length)
      meldKorps(
        `${nu.map((v) => v.id).join(', ')} ${nu.length === 1 ? 'rijdt' : 'rijden'} naar de nieuwe post zodra ${nu.length === 1 ? 'het' : 'ze'} vrij ${nu.length === 1 ? 'is' : 'zijn'}.`,
      );
    if (e.length)
      meldKorps(`${e.map((v) => v.id).join(', ')} ${e.length === 1 ? 'doet' : 'doen'} meteen mee in je dienst.`);
  };
  if (!cel && [...l, ...om].every((w) => kamer.plekken.some((p) => p.id === w.post))) {
    zet([]);
    return;
  }
  bijBezig = true;
  celVroeg = s.nr ?? '';
  void vraag<{ plekken: Kamer['plekken'] }>('/api/account/erbij', {})
    .then((r) => zet(r.plekken))
    .catch((e: unknown) => {
      uitgezet(e);
    })
    .finally(() => {
      bijBezig = false;
    });
}
opKorps(bijwerken);
// Een voertuig dat op een melding rijdt, kan niet gaan oefenen.
opBezig((k, w) => {
  const s = st.s;
  if (!s?.loon || s.afgelopen || k.kamer !== s.kamer?.id) return false;
  const e = s.eenheden.find((x) => x.id === rijdtAls(k, w));
  return !!e && e.status !== 'BD' && (!vrij(e) || !!e.incident || !!e.hierna?.length);
});

/* ---------- Acties van de beheerder ---------- */
let regelsOp = 0;
/** Een grote melding voor iedereen komt één keer per dienst, en alleen als je genoeg voertuigen hebt. */
function acties(nu: number): void {
  if (nu - regelsOp > 150_000) {
    regelsOp = nu;
    void ververRegels();
  }
  const s = st.s;
  if (!s || st.rol !== 'leider' || s.vaart === 0 || s.afgelopen || s.tijd < 120) return;
  for (const a of actief('ramp', Date.now())) {
    if (s.acties?.includes(a.id)) continue;
    (s.acties ??= []).push(a.id);
    const m = vindMelding(a.m!);
    if (!m || !past(m)) continue;
    const w = Math.floor(Math.random() * WAREN);
    voerUit({ d: 'extra', m: m.id, w }, st.ik);
  }
}

/* ---------- Weer en oudejaarsavond ---------- */
let weerOp = -1e9,
  weerWaar = '';
let eigenOp: unknown = null;
/** Een avond die het beheer plande, en nieuwe of veranderde meldingen. Geeft `true` als het weer nu van die avond komt. */
function beheerAvond(s: Spel, nu: number): boolean {
  if (s.les && !s.les.door) return false;
  const l = regels().eigen;
  if (l !== eigenOp) {
    eigenOp = l;
    if (JSON.stringify(l ?? []) !== JSON.stringify(s.eigen ?? [])) voerUit({ d: 'eigen', l: l ?? [] }, st.ik);
  }
  const e = eventsNu(Date.now())[0],
    had = s.event;
  if (e?.id !== had?.id) {
    if (had?.weer) {
      weerOp = -1e9;
      voerUit({ d: 'weer', w: null }, st.ik);
    }
    voerUit({ d: 'event', e: e ? voorDienst(e) : null }, st.ik);
    nieuws(
      e ? `${e.naam} is begonnen. ${eventTekst(e)}.` : `${had?.naam ?? 'De avond'} is voorbij. Alles gaat weer gewoon.`,
    );
  }
  if (!e?.weer) return false;
  if (nu - weerOp > 300_000 || s.weer?.soort !== e.weer) {
    weerOp = nu;
    weerWaar = '';
    voerUit({ d: 'weer', w: eventWeer(e.weer, kamerNu().midden[0]) }, st.ik);
  }
  return true;
}
/** Het echte weer in het midden van je gebied, elk kwartier opnieuw, en de soort avond van het beheer. */
function buiten(nu: number): void {
  const s = st.s;
  if (!s || st.rol !== 'leider' || s.afgelopen) return;
  // Premium van wie de dienst begon telt voor iedereen. Rekent een ander even, dan blijft het zoals het was.
  if (samen.baas && acc.info) {
    const g = mijnGrens();
    if (JSON.stringify(g) !== JSON.stringify(s.grens ?? null)) voerUit({ d: 'grens', g }, st.ik);
    const lastig = niveau() === 3 && !s.les;
    if (lastig !== !!s.lastig) voerUit({ d: 'lastig', aan: lastig }, st.ik);
  }
  // Het beheer kiest de soort avond, en op 31 december komt oud en nieuw er vanzelf bij. Een lopende dienst volgt dat meteen.
  if (samen.baas && acc.info && !s.les) {
    const a = avondNu();
    if (JSON.stringify(a) !== JSON.stringify(s.avond ?? null) || (!a && s.feest)) {
      const had = s.avond?.naam ?? (s.feest ? 'Oud en nieuw' : '');
      voerUit({ d: 'avond', a, vanzelf: true }, st.ik);
      nieuws(
        a ? `${a.naam}: je krijgt nu extra meldingen.` : `${had} is voorbij. Je krijgt weer de standaardmeldingen.`,
      );
    }
  }
  if (beheerAvond(s, nu)) return;
  if (s.opties.weer === false) {
    weerOp = -1e9;
    return;
  }
  const k = kamerNu().midden.map((x) => Math.round(x * 4) / 4),
    waar = k.join();
  if (waar === weerWaar && nu - weerOp < 900_000) return;
  weerWaar = waar;
  weerOp = nu;
  void vraagServer<{ weer: Weer | null }>(`/api/weer?x=${k[0]}&y=${k[1]}`)
    .then((r) => {
      if (st.s === s && r.weer) voerUit({ d: 'weer', w: r.weer }, st.ik);
    })
    .catch(() => {
      weerOp = nu - 780_000;
    });
}

/* ---------- De klok ---------- */
let vorigePorto = 0,
  vorigeCijfers = 0,
  vorigeMis = 0,
  laatst = 0,
  bewaard = 0,
  toastTot = 0,
  ereTot = 0,
  weekTot = 0,
  tredeTot = 0;
export const sindsLaatst = (): number => performance.now() - laatst;
function omgeving(): void {
  const s = st.s;
  if (!s) return;
  const g = gesprekNu(s, st.ik),
    actief = !s.afgelopen && keur.geluid;
  const t = mijnTaken(s);
  geluid.bellen(actief && !g && t.includes('bel') && rinkelt(s));
  // Geen kunstmatige ruis bij een telefoongesprek; stemmen blijven wel hoorbaar.
  geluid.achtergrond('');
  const sa = s.eenheden.reduce((n, e) => n + (t.includes(groepVan(vast(e.id))) ? (e.sa?.length ?? 0) : 0), 0),
    p = s.porto.findLast((x) => x.van === 'e' && portoVoor(x, t)),
    n = (p ? Number(p.id.slice(1)) : 0) + sa * 1e-3;
  if (n > vorigePorto && vorigePorto && keur.geluid && !g && !ui.neemt && !ui.hoort) geluid.porto(sa > 0 || !!p?.vraag);
  vorigePorto = n || 1;
  stemmenBij(s, t);
  const mis = s.eenheden.filter((e) => e.mislukt && t.includes(groepVan(vast(e.id)))).length;
  if (mis > vorigeMis && keur.geluid && !g && !ui.neemt && !ui.hoort) geluid.mis();
  vorigeMis = mis;
  // Op oudejaarsavond knalt het buiten, het meest rond middernacht.
  if (
    actief &&
    !g &&
    !ui.neemt &&
    !ui.hoort &&
    s.feest &&
    Math.random() < (uurNu(s) >= 23.95 || uurNu(s) < 0.6 ? 0.16 : 0.012)
  )
    geluid.knal();
}
function cijferToast(): void {
  const s = st.s;
  if (!s) return;
  if (s.cijfers.length > vorigeCijfers) {
    ui.toast = s.cijfers[s.cijfers.length - 1];
    toastTot = Date.now() + 14000;
    // Wat daarna in beeld zou komen, wacht op zijn beurt en valt niet weg.
    if (ui.ere.length) ereTot = Math.max(ereTot, toastTot + 12000);
    if (ui.weekklaar.length) weekTot = Math.max(weekTot, (ui.ere.length ? ereTot : toastTot) + 14000);
    if (ui.trede) tredeTot = Math.max(tredeTot, toastTot + 14000, ereTot, weekTot);
  }
  vorigeCijfers = s.cijfers.length;
  // Op een telefoon wacht je cijfer tot je hebt opgehangen, zodat het niets bedekt.
  if (ui.toast && gesprekNu(s, st.ik)) toastTot = Math.max(toastTot, Date.now() + 9000);
  if (ui.toast && Date.now() > toastTot) ui.toast = null;
  if (ui.ere.length && Date.now() > ereTot) ui.ere = [];
  if (ui.weekklaar.length && Date.now() > weekTot) ui.weekklaar = [];
  if (ui.trede && Date.now() > tredeTot) ui.trede = 0;
}
/** Seconden na middernacht, volgens de klok van dit toestel. */
const echteTijd = (): number => {
  const d = new Date();
  return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000;
};
let echt = 0;
/** De dienst loopt altijd even snel als de echte tijd, ook in een tabblad op de achtergrond. Was het spel langer dicht of het toestel vergrendeld, dan wachtte de dienst en springt alleen de klok vooruit. */
export function tik(): void {
  const nu = performance.now(),
    wand = Date.now(),
    dt = Math.max(0, (wand - echt) / 1000);
  laatst = nu;
  echt = wand;
  const s = st.s;
  if (!s) return;
  const g = gesprekNu(s, st.ik),
    voor = g?.regels.length ?? 0;
  if (st.rol === 'leider' && !s.afgelopen) {
    if (dt <= 90) {
      let over = dt;
      while (over > 0 && !s.afgelopen) {
        const d = Math.min(1, over);
        stap(s, d, routes);
        over -= d;
      }
    }
    if (g && g.regels.length > voor && gesprekNu(s, st.ik) === g) spreek(voor);
    zetKlok(s, echteTijd());
    if (s.afgelopen) klaarMelden();
  }
  omgeving();
  cijferToast();
  void haalLoon();
  acties(nu);
  if (nu - bijOp > 10_000) {
    bijOp = nu;
    bijwerken();
    buiten(nu);
  }
  deel();
  if (st.rol === 'leider') {
    meldLive(nu);
    if (sessie?.open && samen.leden.length > 1 && nu - samenOp > 480) {
      stuurStand();
    }
    if (nu - bewaard > 5000) {
      bewaard = nu;
      leg();
    }
  } else if (st.rol === 'gast' && !s.afgelopen) meldLive(nu);
  onthoud(nu);
  ververs();
}
/** Waar je mee bezig bent, zodat je na verversen meteen verder gaat. Geldt alleen voor dit tabblad. */
const NU = 'meldkamer-bezig';
let nuOp = -1e9;
function onthoud(nu: number): void {
  if (nu - nuOp < 2000) return;
  nuOp = nu;
  const s = st.s;
  try {
    if (s && !s.afgelopen)
      sessionStorage.setItem(
        NU,
        JSON.stringify({ t: Date.now(), gast: st.rol === 'gast' || !samen.baas, code: samen.code }),
      );
    else sessionStorage.removeItem(NU);
  } catch {
    /* dan niet */
  }
}
const vergeet = (): void => {
  nuOp = -1e9;
  try {
    sessionStorage.removeItem(NU);
  } catch {
    /* dan niet */
  }
};
/** Laat je dienst even liggen en doe mee met een ander. Je eigen dienst is bewaard en staat daarna weer op het beginscherm; wie daarin meespeelt, gaat door. */
export function stapOver(code: string): void {
  if (!st.s || samen.code === code) return;
  leg(true);
  gemeld = true;
  nuOp = Infinity;
  try {
    sessionStorage.setItem(NU, JSON.stringify({ t: Date.now(), gast: true, code }));
  } catch {
    location.href = `/?code=${code}`;
    return;
  }
  location.href = '/';
}
let bijTeam: () => void = () => {};
export const opTeam = (f: () => void): void => {
  bijTeam = f;
};
let bijPraat: (s: string, van: string) => void = () => {};
export const opPraat = (f: (s: string, van: string) => void): void => {
  bijPraat = f;
};
let bijVriend: () => void = () => {};
export const opVriend = (f: () => void): void => {
  bijVriend = f;
};
/** Wat er liep vlak voor het verversen. Werkt één keer. */
export function wasBezig(): { gast: boolean; code: string } | null {
  try {
    const b = JSON.parse(sessionStorage.getItem(NU) ?? 'null') as { t: number; gast: boolean; code: string } | null;
    vergeet();
    return b && Date.now() - b.t < 120_000 ? b : null;
  } catch {
    return null;
  }
}
function boekDienst(): void {
  const s = st.s!;
  if (!s.cijfers.length || s.les) return;
  boek({ op: Date.now(), gem: gemiddeld(s), n: s.cijfers.length });
  if (samen.baas && s.loon && s.nr && ACCOUNT) {
    schrijf(LOON, loonVan(s));
    loon.na = 0;
    void haalLoon();
  }
}
/** Bewaart de dienst op dit toestel, en met een account ook op de server. */
function leg(nu = false): void {
  const s = st.s;
  if (!s || s.afgelopen || st.rol !== 'leider' || !samen.baas) return;
  const b: Bewaarde = { ...s, ...(samen.code ? { code: samen.code, sid } : { code: undefined }) };
  schrijf(BEWAAR, metVersie(b));
  dienstNaarAccount(b, nu);
}
/** Op een ander toestel is verder gespeeld. Dit toestel stopt dan, anders lopen er twee diensten door elkaar. */
opElders(() => {
  if (!st.s || st.rol !== 'leider' || !samen.baas) return;
  gemeld = true;
  stopLive();
  spraak.zwijg();
  geluid.bellen(false);
  geluid.achtergrond('');
  naarBegin();
  acc.bericht = 'Deze dienst gaat verder op een ander toestel of in een ander venster.';
  void haalAccount();
});
let gemeld = false;
export function klaarMelden(): void {
  const s = st.s;
  if (!s || gemeld) return;
  gemeld = true;
  spraak.zwijg();
  geluid.bellen(false);
  geluid.achtergrond('');
  if (sessie?.open) {
    const p = zender.maak(s);
    if (p) sessie.stuur({ t: 'stand', p });
  }
  if (s.cijfers.length)
    lijn?.stuur({ t: 'klaar', dienst: { duur: s.tijd, drukte: s.inst.drukte, lijst: vat(s.cijfers) } });
  stopLive();
  boekDienst();
  if (samen.baas) {
    schrijf(BEWAAR, null);
    dienstVanAccount();
  }
  deel(true);
}

/** Begint een nieuwe dienst, of gaat verder met een bewaarde. */
export async function begin(
  oud: Bewaarde | null,
  opts: {
    samen?: boolean;
    openbaar?: boolean;
    /** je korps als meldkamer, dan krijg je salaris */ korps?: Kamer;
    /** nummer dat de server aan deze dienst gaf */ nr?: string;
    /** leerdienst met uitleg, in de vaste meldkamer */ les?: boolean;
  } = {},
): Promise<void> {
  geluid.start();
  geluid.zet(keur.geluid);
  geluid.volumes((keur.volumeTel ?? 100) / 100, (keur.volumePorto ?? 100) / 100, (keur.volumeEffecten ?? 100) / 100);
  void geluid.laadEigen();
  gemeld = false;
  ui.fout = '';
  acc.bericht = '';
  sid = oud?.sid ?? keur.id;
  const code = oud?.code;
  if (oud) {
    for (const k of ['code', 'sid', 'basis', 'los'] as const) delete oud[k];
    neemStand(oud);
  } else {
    const kamer = opts.korps;
    await nieuweDienst();
    const d = new Date(),
      avond = avondNu(d),
      inst: Instelling = {
        duur: EINDELOOS,
        drukte: 'normaal',
        vaart: Math.min(keur.vaart, topTempo()),
        begin: Math.floor(echteTijd()),
        datum: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
        opties: { zorg: keur.zorg },
        ...(regels().eigen ? { eigen: structuredClone(regels().eigen) } : {}),
        ...(kamer ? { kamer } : {}),
        ...(mijnGrens() ? { grens: mijnGrens()! } : {}),
        ...(niveau() === 3 && !opts.les ? { lastig: true as const } : {}),
        ...(opts.les ? { les: true } : avond ? { avond } : {}),
      };
    neemStand(nieuwSpel(inst, (Date.now() ^ (Math.random() * 1e9)) | 0));
    if (kamer) gebruikt = kamer;
    if (opts.korps) Object.assign(st.s!, { nr: opts.nr ?? crypto.randomUUID(), loon: true });
  }
  const s = st.s!;
  st.rol = 'leider';
  samen.baas = true;
  st.ik = '1';
  s.plekken = { 1: { naam: keur.naam || 'Centralist', rol: 'Alles' } };
  if (oud && !oud.actief['1']) oud.actief['1'] = Object.values(oud.actief).find(Boolean);
  for (const g of s.gesprekken)
    if (g.door && g.door !== '1' && g.status === 'gesprek') {
      g.status = 'wacht';
      g.wachtOp = s.tijd;
    }
  vorigeCijfers = s.cijfers.length;
  vorigePorto = 0;
  laatst = performance.now();
  echt = Date.now();
  zetKlok(s, echteTijd());
  ui.scherm = 1;
  ui.korps = false;
  ui.toast = null;
  ui.venster = '';
  bewaarKeur(true);
  gaLive();
  if (opts.samen) openSamen(!!opts.openbaar);
  else if (code) verbindSamen(code);
  tik();
}
export function naarBegin(): void {
  vergeet();
  if (samen.code) verlaat();
  st.s = null;
  st.rol = 'leider';
  st.ik = '1';
  gebruik();
  gebruikEigen(regels().eigen);
  routesVoor('');
  schrijf(BEWAAR, null);
  kanaal.postMessage({ t: 'leeg' });
  void oudLoon();
  ververs();
}

/* ---------- Praten ---------- */
const opname = new Opname();
export function praatAan(e: Event): void {
  e.preventDefault();
  if (ui.neemt || ui.hoort) return;
  ui.fout = '';
  ui.neemt = true;
  spraak.zwijg();
  ververs();
  try {
    opname.begin();
  } catch {
    ui.neemt = false;
    ui.fout = 'Praten lukt nu niet. Typ wat je wilt zeggen.';
    ververs();
  }
}
export async function praatUit(): Promise<void> {
  if (!ui.neemt) return;
  ui.neemt = false;
  ui.hoort = true;
  ververs();
  try {
    const t = await opname.eind();
    if (t) stuur({ d: 'zeg', tekst: t });
    else ui.fout = 'Ik hoorde niets. Houd de knop vast terwijl je praat.';
  } catch (x) {
    ui.fout = x instanceof Error ? x.message : 'Ik kon je niet verstaan.';
  }
  ui.hoort = false;
  ververs();
}
export const neemOp = (id: string): void => {
  ui.vraaggroep = 'begin';
  ui.fout = '';
  ui.tekst = '';
  stuur({ d: 'neemop', id });
  const s = st.s,
    g = s?.gesprekken.find((x) => x.id === id);
  if (g && s) {
    if (g.lijn === 'zorg' || g.lijn === 'politie') ui.vraaggroep = 'zorg';
    if (g.lijn === 'oms' && HOOFD && !(ui.los & 4) && mijnTaken(s).some((t) => t !== 'bel')) ui.scherm = 2;
  }
};

export function start(na: () => void = () => {}): void {
  // Na vanzelf verdergaan is er nog niet getikt, en dan zwijgt de browser.
  for (const e of ['pointerdown', 'keydown'])
    addEventListener(
      e,
      () => {
        if (st.s && geluid.slaapt()) {
          geluid.start();
          ververs();
        }
      },
      { passive: true },
    );
  if (HOOFD) {
    laatst = performance.now();
    setInterval(tik, 250);
    addEventListener('beforeunload', () => leg());
    addEventListener('visibilitychange', () => leg(true));
    addEventListener('online', () => void oudLoon());
    void haalAccount().then(() => {
      na();
      return oudLoon();
    });
  } else if (VENSTER) {
    const n = VENSTER as Scherm,
      hallo = () =>
        kanaal.postMessage({
          t: 'hallo',
          n,
          plek: { x: window.screenX, y: window.screenY, w: window.innerWidth, h: window.innerHeight },
        });
    let waar = '';
    hallo();
    addEventListener('pagehide', () => kanaal.postMessage({ t: 'dag', n }));
    setInterval(() => {
      const w = `${window.screenX},${window.screenY},${window.innerWidth},${window.innerHeight}`;
      if (sindsLaatst() > 3000 || w !== waar) {
        if (sindsLaatst() > 3000) {
          ui.geenHoofd = true;
          if (!st.s) ververs();
        }
        waar = w;
        hallo();
      }
    }, 1500);
  }
}
