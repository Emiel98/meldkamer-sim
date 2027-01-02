import { rijdtAls, type Soortig } from './uitvoering';
import { afstandM, plek, type LL } from './gebied';
import { plus } from './regels';
import type { Deel, Rit } from './eenheden';
/** `s`: per stuk weg het laatste punt en de seconden bij gewoon rijden. Ontbreekt bij routes van voor de echte snelheden. */
export interface RouteData {
  lijn: string;
  sec: number;
  m: number;
  s?: [number, number][];
  /** per stuk weg het laatste punt en de maximumsnelheid */ l?: [number, number][];
  /** punten met een verkeerslicht */ r?: number[];
}
export interface Route {
  punten: LL[];
  cum: number[];
  m: number;
  sec: number;
  geschat: boolean;
  /** gewone snelheid per lijnstuk, in meters per seconde */ v?: number[];
  /** maximumsnelheid per lijnstuk, in km/u */ lim?: number[];
  /** punten met een verkeerslicht */ licht?: number[];
}

/** Polyline met zes decimalen naar [lon, lat]. */
export function decodeer(s: string): LL[] {
  const uit: LL[] = [];
  let i = 0,
    lat = 0,
    lon = 0;
  const lees = () => {
    let r = 0,
      sh = 0,
      b: number;
    do {
      b = s.charCodeAt(i++) - 63;
      r |= (b & 31) << sh;
      sh += 5;
    } while (b >= 32);
    return r & 1 ? ~(r >> 1) : r >> 1;
  };
  while (i < s.length) {
    lat += lees();
    lon += lees();
    uit.push([lon / 1e6, lat / 1e6]);
  }
  return uit;
}
/** Zonder bekende limiet: de routedienst rekent in de bebouwde kom met ongeveer 70% van de limiet, omdat gewoon verkeer daar vaak wacht. */
export const limietUit = (kmu: number): number =>
  kmu < 13 ? 15 : kmu <= 27 ? 30 : kmu <= 44 ? 50 : kmu <= 57 ? 60 : kmu <= 78 ? 80 : 100;
/** Leest per stuk weg de limiet en of er een verkeerslicht staat uit het antwoord van de routedienst. */
export function leesLimieten(d: unknown): { l: [number, number][]; r?: number[] } | null {
  const e = (
    d as {
      edges?: { speed_limit?: number; speed?: number; end_shape_index?: number; traffic_signal?: boolean }[];
    } | null
  )?.edges;
  if (!Array.isArray(e) || !e.length) return null;
  const l: [number, number][] = [],
    r: number[] = [];
  for (const x of e) {
    const i = x.end_shape_index;
    if (typeof i !== 'number' || !Number.isInteger(i) || i < 1) return null;
    const q =
        typeof x.speed_limit === 'number' && x.speed_limit >= 5 && x.speed_limit <= 130
          ? x.speed_limit
          : limietUit(Number(x.speed) || 35),
      v = l.at(-1);
    if (v && v[1] === q) v[0] = i;
    else l.push([i, q]);
    if (x.traffic_signal === true) r.push(i);
  }
  return { l, ...(r.length ? { r } : {}) };
}
export function bouw(
  punten: LL[],
  sec: number,
  geschat = false,
  stukken?: [number, number][],
  limieten?: [number, number][],
  licht?: number[],
): Route {
  const cum = [0];
  for (let i = 1; i < punten.length; i++) cum.push(cum[i - 1] + afstandM(punten[i - 1], punten[i]));
  const m = cum[cum.length - 1];
  if (!stukken?.length || !m || !sec) return { punten, cum, m, sec, geschat };
  const v: number[] = new Array<number>(punten.length).fill(m / sec);
  let i = 0;
  for (const [tot, t] of stukken) {
    const j = Math.min(punten.length - 1, Math.round(tot)),
      d = cum[j] - cum[i];
    if (!(j > i)) continue;
    if (t > 0 && d > 0) for (let k = i + 1; k <= j; k++) v[k] = Math.min(39, Math.max(1.5, d / t));
    i = j;
  }
  const lim = v.map((x) => limietUit(x * 3.6));
  i = 0;
  for (const [tot, l] of limieten ?? []) {
    const j = Math.min(punten.length - 1, Math.round(tot));
    if (l >= 5 && l <= 130) for (let k = i + 1; k <= j; k++) lim[k] = l;
    i = Math.max(i, j);
  }
  lim[0] = lim[1] ?? lim[0];
  return {
    punten,
    cum,
    m,
    sec,
    geschat,
    v,
    lim,
    ...(licht?.length ? { licht: licht.filter((k) => k > 0 && k < punten.length - 1) } : {}),
  };
}
/** Schatting als de routedienst niet reageert: rechte lijn, met een toeslag voor bochten. */
export function schat(van: string, naar: string): Route {
  const a = plek(van).ll,
    b = plek(naar).ll;
  return bouw([a, b], schatSec(a, b), true);
}
export const schatSec = (a: LL, b: LL): number => {
  const m = afstandM(a, b) * 1.35;
  return m < 5 ? 0 : 25 + m / (m > 6000 ? 17 : 12);
};

export type Routes = (van: string, naar: string) => Route | null;
/** Een helikopter vliegt ongeveer 220 kilometer per uur, in een rechte lijn. Een reddingsboot vaart ongeveer 47. */
export const VLIEGT = 61,
  VAART = 13;
const vlieg = (a: LL, b: LL, v = VLIEGT): Route => bouw([a, b], afstandM(a, b) / v);
const pak = (r: Routes, d: Deel): Route =>
  d.los
    ? vlieg(d.los, plek(d.naar).ll, d.v)
    : d.van === d.naar
      ? bouw([plek(d.van).ll, plek(d.van).ll], 0)
      : (r(d.van, d.naar) ?? schat(d.van, d.naar));
export type Prio = 1 | 2 | 3;
/** Een zware brandweerwagen rijdt langzamer dan een auto, een motor juist sneller. */
export type Wagensoort = 'licht' | 'zwaar' | 'motor';
export const wagensoort = (v: Soortig): Wagensoort => {
  const eigen = rijdtAls(v),
    rol = typeof v === 'string' ? v : v.rol;
  if (eigen) return eigen;
  return ['TS', 'HW', 'HV', 'WO', 'WT', 'RB', 'SB', 'GS'].includes(rol) ? 'zwaar' : rol === 'RR' ? 'motor' : 'licht';
};
export interface Wijze {
  prio?: Prio;
  soort?: Wagensoort;
}
const KMU = 1 / 3.6;
/* Zo rijdt een hulpdienst. Met zwaailicht mag een licht voertuig in het echt 40 km/u boven de limiet, een voertuig boven de vijf ton 20, en door rood hooguit 20 km/u. Zonder zwaailicht gelden de gewone regels: aan de limiet en rustig over een kruising. */
interface Stijl {
  /** km/u boven de limiet, vanaf een weg van 50 */ erbij: number;
  /** in een woonwijk van 30 */ wijk: number;
  /** deel van de limiet, zonder zwaailicht */ deel: number;
  top: number;
  /** optrekken, remmen en bochten, in m/s² */ op: number;
  rem: number;
  bocht: number;
}
export const STIJL: Record<Wagensoort, Record<Prio, Stijl>> = {
  licht: {
    1: { erbij: 37, wijk: 20, deel: 1, top: 140, op: 2.9, rem: 3.4, bocht: 3.6 },
    2: { erbij: 0, wijk: 0, deel: 0.98, top: 100, op: 1.9, rem: 2.2, bocht: 2.4 },
    3: { erbij: 0, wijk: 0, deel: 0.9, top: 100, op: 1.3, rem: 1.6, bocht: 1.8 },
  },
  motor: {
    1: { erbij: 38, wijk: 20, deel: 1, top: 140, op: 4.2, rem: 4, bocht: 4.2 },
    2: { erbij: 0, wijk: 0, deel: 0.98, top: 100, op: 2.4, rem: 2.4, bocht: 2.8 },
    3: { erbij: 0, wijk: 0, deel: 0.9, top: 100, op: 1.5, rem: 1.7, bocht: 2 },
  },
  zwaar: {
    1: { erbij: 18, wijk: 10, deel: 1, top: 100, op: 1.4, rem: 2.3, bocht: 2.4 },
    2: { erbij: 0, wijk: 0, deel: 0.95, top: 80, op: 1, rem: 1.6, bocht: 1.8 },
    3: { erbij: 0, wijk: 0, deel: 0.88, top: 80, op: 0.8, rem: 1.3, bocht: 1.5 },
  },
};
/** De snelheid op een rechte weg, in km/u. */
export const kruis = (limiet: number, prio: Prio, soort: Wagensoort = 'licht'): number => {
  const s = STIJL[soort][prio];
  return Math.min(
    s.top,
    prio > 1 ? limiet * s.deel : limiet <= 20 ? limiet + 5 : limiet < 50 ? limiet + s.wijk : limiet + s.erbij,
  );
};
/** Alleen voor een schatting zonder echte route: zoveel keer gewoon verkeer, hooguit zoveel erbij, en nooit harder dan. */
const RUW: Record<Wagensoort, Record<Prio, [maal: number, erbij: number, top: number]>> = {
  licht: { 1: [1.5, 30, 140], 2: [1, 0, 130], 3: [0.87, 0, 120] },
  motor: { 1: [1.6, 35, 140], 2: [1, 0, 130], 3: [0.87, 0, 120] },
  zwaar: { 1: [1.3, 15, 100], 2: [0.95, 0, 85], 3: [0.85, 0, 80] },
};
/** Gemiddelde snelheid in meters per seconde, vergeleken met gewoon verkeer op dezelfde weg. */
export const snel = (v: number, w: Wijze = {}): number => {
  if (!w.prio) return v;
  const [maal, erbij, top] = RUW[w.soort ?? 'licht'][w.prio];
  return Math.min(v * maal, v + erbij * KMU, top * KMU);
};
/** Zoveel keer langer duurt uitrukken bij deze prioriteit. */
export const vertrekMaal = (p: Prio): number => (p === 1 ? 1 : plus()[`vertrek${p}`] / 100);
export const RIJWIJZE: Record<Prio, string> = {
  1: 'Met zwaailicht en sirene',
  2: 'Vlot, zonder zwaailicht',
  3: 'Rustig, geen haast',
};
/** Afstand en seconden vanaf het begin, op genoeg punten om optrekken en remmen te zien. */
interface Klok {
  cum: ArrayLike<number>;
  t: ArrayLike<number>;
}
const tijden = new WeakMap<Route, Map<string, Klok>>();
function klokken(rt: Route, w: Wijze): Klok {
  const k = w.prio ? `${w.prio}${w.soort ?? 'licht'}` : '';
  let m = tijden.get(rt);
  if (!m) tijden.set(rt, (m = new Map()));
  const oud = m.get(k);
  if (oud) return oud;
  const gem = rt.sec ? rt.m / rt.sec : 0;
  let uit: Klok;
  if (w.prio && rt.lim && rt.m > 1) uit = rijd(rt, w.prio, w.soort ?? 'licht');
  else {
    const t = [0];
    for (let i = 1; i < rt.cum.length; i++) {
      const v = snel(rt.v?.[i] ?? gem, w);
      t.push(t[i - 1] + (v ? (rt.cum[i] - rt.cum[i - 1]) / v : 0));
    }
    uit = { cum: rt.cum, t };
  }
  m.set(k, uit);
  return uit;
}
const VAK = 6;
/** Rijdt de route een keer af: optrekken, de limiet, afremmen voor bochten en verkeerslichten. Elke keer hetzelfde, dus iedereen ziet dezelfde rit. */
function rijd(rt: Route, prio: Prio, soort: Wagensoort): Klok {
  const s = STIJL[soort][prio],
    n = Math.max(2, Math.ceil(rt.m / VAK) + 1),
    d = rt.m / (n - 1),
    x = new Float64Array(n),
    y = new Float64Array(n),
    lim = new Float64Array(n),
    v = new Float64Array(n),
    cos = Math.cos((rt.punten[0][1] * Math.PI) / 180) * 111320;
  let j = 1;
  for (let i = 0; i < n; i++) {
    const a = i * d;
    while (j < rt.cum.length - 1 && rt.cum[j] < a) j++;
    const L = rt.cum[j] - rt.cum[j - 1],
      q = L ? Math.min(1, Math.max(0, (a - rt.cum[j - 1]) / L)) : 0,
      A = rt.punten[j - 1],
      B = rt.punten[j];
    x[i] = (A[0] + (B[0] - A[0]) * q) * cos;
    y[i] = (A[1] + (B[1] - A[1]) * q) * 111320;
    lim[i] = rt.lim![j];
  }
  for (let i = 0; i < n; i++) {
    const golf = prio === 1 ? 1.6 * Math.sin((i * d) / 83 + rt.m) + 1.2 * Math.sin((i * d) / 31) : 0;
    v[i] = (kruis(lim[i], prio, soort) + golf) * KMU;
    const ver = Math.max(1, Math.round(Math.min(60, Math.max(15, lim[i] * 0.5)) / d)),
      a = Math.max(0, i - ver),
      b = Math.min(n - 1, i + ver),
      ux = x[i] - x[a],
      uy = y[i] - y[a],
      wx = x[b] - x[i],
      wy = y[b] - y[i],
      U = Math.hypot(ux, uy),
      W = Math.hypot(wx, wy);
    if (U < 1 || W < 1) continue;
    const hoek = Math.abs(Math.atan2(ux * wy - uy * wx, ux * wx + uy * wy));
    if (hoek > 0.05)
      v[i] = Math.min(v[i], Math.max(prio === 1 ? 4.6 : 3.4, Math.sqrt((s.bocht * Math.min(U, W)) / hoek)));
  }
  // Bij een verkeerslicht remt iedereen af, maar niemand staat stil: een voertuig dat op de kaart stilstaat, lijkt kapot.
  let vorig = -1e9;
  for (const k of rt.licht ?? []) {
    const a = rt.cum[k],
      i = Math.min(n - 2, Math.max(1, Math.round(a / d)));
    if (a - vorig < 60) continue;
    vorig = a;
    const lot = ((Math.imul(Math.round(a) + 7, 2654435761) >>> 0) % 1000) / 1000,
      rood = lot < 0.55;
    if (prio === 1) v[i] = Math.min(v[i], (rood ? 17 : soort === 'zwaar' ? 45 : 55) * KMU);
    else if (rood) v[i] = Math.min(v[i], (10 + lot * 14) * KMU);
  }
  // Ander verkeer: iemand die aan de kant gaat, een zebrapad, een kruising zonder licht. Met zwaailicht kost dat minder.
  for (let a = 180, k = 1; a < rt.m - 60; k++) {
    const lot = ((Math.imul(k * 97 + Math.round(rt.m), 2654435761) >>> 0) % 1000) / 1000,
      i = Math.min(n - 2, Math.round(a / d));
    if (lim[i] >= 30 && lim[i] <= 60) v[i] = Math.min(v[i], (prio === 1 ? 46 + lot * 26 : 14 + lot * 20) * KMU);
    a += (prio === 1 ? 420 : 300) + lot * 420;
  }
  v[0] = v[n - 1] = 0.8;
  for (let i = 1; i < n; i++)
    v[i] = Math.min(
      v[i],
      Math.sqrt(v[i - 1] ** 2 + 2 * s.op * Math.max(0.16, 1 - (v[i - 1] / (s.top * KMU)) * 0.85) * d),
    );
  for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * s.rem * d));
  const cum = [0],
    t = [0];
  let nu = 0;
  for (let i = 1; i < n; i++) {
    nu += (2 * d) / (v[i - 1] + v[i]);
    cum.push(i === n - 1 ? rt.m : i * d);
    t.push(nu);
  }
  return { cum, t };
}
/** Eerste punt waar de lijst minstens `x` is, vanaf 1. */
function zoek(l: ArrayLike<number>, x: number): number {
  let a = 1,
    b = l.length - 1;
  while (a < b) {
    const m = (a + b) >> 1;
    if (l[m] < x) a = m + 1;
    else b = m;
  }
  return a;
}
/** Seconden van het begin tot een deel van de afstand. */
function tijdBij(rt: Route, f: number, w: Wijze): number {
  const { cum, t } = klokken(rt, w),
    m = f * rt.m,
    j = zoek(cum, m),
    L = cum[j] - cum[j - 1];
  return t[j - 1] + (t[j] - t[j - 1]) * (L ? Math.min(1, Math.max(0, (m - cum[j - 1]) / L)) : 0);
}
const duurDeel = (r: Routes, d: Deel, w: Wijze): number => {
  const rt = pak(r, d),
    x = d.los ? {} : w;
  return Math.abs(tijdBij(rt, d.b, x) - tijdBij(rt, d.a, x));
};
export const duur = (r: Routes, delen: Deel[], maal = 1, w: Wijze = {}): number =>
  delen.reduce((s, d) => s + duurDeel(r, d, w), 0) * maal;
/** Rijtijd tussen twee plaatsen in een rechte lijn, als er geen route is. */
export const schatRit = (a: LL, b: LL, w: Wijze): number => {
  const m = afstandM(a, b),
    sec = schatSec(a, b);
  return sec ? m / snel(m / sec, w) : 0;
};
export const ritSec = (rt: Route, w: Wijze): number => {
  const { t } = klokken(rt, w);
  return t[t.length - 1];
};

/** Plaats, rijrichting en snelheid op een moment van de rit. `f` is het deel van de afstand. */
export function opRit(
  r: Routes,
  rit: Rit,
  tijd: number,
): {
  ll: LL;
  hoek: number;
  deel: number;
  f: number;
  /** kilometers per uur */ kmu: number;
  /** maximumsnelheid op deze weg */ limiet?: number;
} {
  const totaal = duur(r, rit.delen, 1, rit);
  let over = totaal * Math.min(1, Math.max(0, rit.duur ? (tijd - rit.begon) / rit.duur : 1));
  for (let i = 0; i < rit.delen.length; i++) {
    const d = rit.delen[i],
      rt = pak(r, d),
      w: Wijze = d.los ? {} : rit,
      s = duurDeel(r, d, w),
      laatste = i === rit.delen.length - 1;
    if (over > s && !laatste) {
      over -= s;
      continue;
    }
    const { cum, t } = klokken(rt, w),
      begin = tijdBij(rt, d.a, w),
      nu = s ? (d.b < d.a ? begin - Math.min(over, s) : begin + Math.min(over, s)) : tijdBij(rt, d.b, w);
    const h = zoek(t, nu),
      T = t[h] - t[h - 1],
      op = cum[h - 1] + (cum[h] - cum[h - 1]) * (T ? Math.min(1, Math.max(0, (nu - t[h - 1]) / T)) : 0),
      j = zoek(rt.cum, op),
      A = rt.punten[j - 1],
      B = rt.punten[j],
      L = rt.cum[j] - rt.cum[j - 1],
      q = L ? Math.min(1, Math.max(0, (op - rt.cum[j - 1]) / L)) : 0;
    const dx = (B[0] - A[0]) * Math.cos((A[1] * Math.PI) / 180),
      dy = B[1] - A[1];
    return {
      ll: [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q],
      hoek: (Math.atan2(dx, dy) * 180) / Math.PI + (d.b < d.a ? 180 : 0),
      deel: i,
      f: rt.m ? op / rt.m : d.b,
      kmu: T && rit.duur && over < s ? ((cum[h] - cum[h - 1]) / T / KMU) * (totaal / rit.duur) : 0,
      ...(rt.lim ? { limiet: rt.lim[j] } : {}),
    };
  }
  return { ll: plek(rit.naar).ll, hoek: 0, deel: 0, f: 1, kmu: 0 };
}
/** Wat er van een rit nog over is, vanaf waar de eenheid nu rijdt. */
export function rest(r: Routes, rit: Rit, tijd: number): Deel[] {
  const n = opRit(r, rit, tijd);
  return rit.delen.slice(n.deel).map((d, i) => (i ? d : { ...d, a: n.f }));
}
/** De weg die een eenheid nog moet rijden, vanaf waar hij nu is, over alle stukken van de rit. Leeg zolang een route nog niet bekend is. */
export function nogTeRijden(r: Routes, rit: Rit, tijd: number): LL[] {
  const n = opRit(r, rit, tijd),
    l: LL[] = [n.ll];
  for (const d of rest(r, rit, tijd)) {
    if (d.los) {
      l.push(plek(d.naar).ll);
      continue;
    }
    if (d.van === d.naar) continue;
    const rt = r(d.van, d.naar);
    if (!rt || rt.geschat) return [];
    const a = d.a * rt.m,
      b = d.b * rt.m,
      bij = (m: number): LL => {
        const j = zoek(rt.cum, m),
          L = rt.cum[j] - rt.cum[j - 1],
          q = L ? Math.min(1, Math.max(0, (m - rt.cum[j - 1]) / L)) : 0,
          A = rt.punten[j - 1],
          B = rt.punten[j];
        return [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q];
      };
    const p = rt.punten.filter((_, i) => rt.cum[i] > Math.min(a, b) + 0.5 && rt.cum[i] < Math.max(a, b) - 0.5);
    if (b < a) p.reverse();
    l.push(...p, bij(b));
  }
  return l;
}
/** Nieuwe bestemming tijdens het rijden: terug naar het begin of door naar het eind, wat het snelst is. */
export function omleiden(r: Routes, rit: Rit, tijd: number, naar: string): Deel[] {
  const n = opRit(r, rit, tijd),
    d = rit.delen[n.deel];
  if (!d) return [{ van: rit.naar, naar, a: 0, b: 1 }];
  const terug: Deel[] = [
      { ...d, a: n.f, b: 0 },
      { van: d.van, naar, a: 0, b: 1 },
    ],
    door: Deel[] = [
      { ...d, a: n.f, b: 1 },
      { van: d.naar, naar, a: 0, b: 1 },
    ];
  return duur(r, terug, 1, rit) < duur(r, door, 1, rit) ? terug : door;
}
