import { afstandM, plek, type LL } from './gebied';
import type { Deel, Rit, Rol } from './eenheden';
/** `s`: per stuk weg het laatste punt en de seconden bij gewoon rijden. Ontbreekt bij routes van voor de echte snelheden. */
export interface RouteData { lijn: string; sec: number; m: number; s?: [number, number][] }
export interface Route { punten: LL[]; cum: number[]; m: number; sec: number; geschat: boolean; /** gewone snelheid per lijnstuk, in meters per seconde */ v?: number[] }

/** Polyline met zes decimalen naar [lon, lat]. */
export function decodeer(s: string): LL[] {
  const uit: LL[] = []; let i = 0, lat = 0, lon = 0;
  const lees = () => { let r = 0, sh = 0, b: number; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
  while (i < s.length) { lat += lees(); lon += lees(); uit.push([lon / 1e6, lat / 1e6]); }
  return uit;
}
export function bouw(punten: LL[], sec: number, geschat = false, stukken?: [number, number][]): Route {
  const cum = [0]; for (let i = 1; i < punten.length; i++) cum.push(cum[i - 1] + afstandM(punten[i - 1], punten[i]));
  const m = cum[cum.length - 1]; if (!stukken?.length || !m || !sec) return { punten, cum, m, sec, geschat };
  const v: number[] = new Array<number>(punten.length).fill(m / sec); let i = 0; for (const [tot, t] of stukken) { const j = Math.min(punten.length - 1, Math.round(tot)), d = cum[j] - cum[i]; if (!(j > i)) continue; if (t > 0 && d > 0) for (let k = i + 1; k <= j; k++) v[k] = Math.min(39, Math.max(1.5, d / t)); i = j; }
  return { punten, cum, m, sec, geschat, v };
}
/** Schatting als de routedienst niet reageert: rechte lijn, met een toeslag voor bochten. */
export function schat(van: string, naar: string): Route {
  const a = plek(van).ll, b = plek(naar).ll; return bouw([a, b], schatSec(a, b), true);
}
export const schatSec = (a: LL, b: LL): number => { const m = afstandM(a, b) * 1.35; return m < 5 ? 0 : 25 + m / (m > 6000 ? 17 : 12); };

export type Routes = (van: string, naar: string) => Route | null;
/** Een helikopter vliegt ongeveer 220 kilometer per uur, in een rechte lijn. */
const vlieg = (a: LL, b: LL): Route => bouw([a, b], afstandM(a, b) / 61);
const pak = (r: Routes, d: Deel): Route => d.los ? vlieg(d.los, plek(d.naar).ll) : (d.van === d.naar ? bouw([plek(d.van).ll, plek(d.van).ll], 0) : r(d.van, d.naar) ?? schat(d.van, d.naar));
export type Prio = 1 | 2 | 3;
/** Een zware brandweerwagen rijdt langzamer dan een auto, een motor juist sneller. */
export type Wagensoort = 'licht' | 'zwaar' | 'motor';
export const wagensoort = (rol: Rol): Wagensoort => (['TS', 'HW', 'HV', 'WO'].includes(rol) ? 'zwaar' : rol === 'RR' ? 'motor' : 'licht');
export interface Wijze { prio?: Prio; soort?: Wagensoort }
const KMU = 1 / 3.6;
/** Per soort en prioriteit: zoveel keer gewoon verkeer, hooguit zoveel erbij, en nooit harder dan. Met zwaailicht mag een licht voertuig in het echt 40 km/u boven de limiet en een zware brandweerwagen 20; gemiddeld haalt niemand dat, door kruisingen en bochten. */
const RIJDT: Record<Wagensoort, Record<Prio, [maal: number, erbij: number, top: number]>> = {
  licht: { 1: [1.5, 30, 140], 2: [1, 0, 130], 3: [0.87, 0, 120] }, motor: { 1: [1.6, 35, 140], 2: [1, 0, 130], 3: [0.87, 0, 120] }, zwaar: { 1: [1.3, 15, 100], 2: [0.95, 0, 85], 3: [0.85, 0, 80] },
};
/** Snelheid in meters per seconde, vergeleken met gewoon verkeer op dezelfde weg. */
export const snel = (v: number, w: Wijze = {}): number => { if (!w.prio) return v; const [maal, erbij, top] = RIJDT[w.soort ?? 'licht'][w.prio]; return Math.min(v * maal, v + erbij * KMU, top * KMU); };
export const VERTREKT: Record<Prio, number> = { 1: 1, 2: 1.4, 3: 2 };
export const RIJWIJZE: Record<Prio, string> = { 1: 'Met zwaailicht en sirene', 2: 'Vlot, zonder zwaailicht', 3: 'Rustig, geen haast' };
/** Seconden vanaf het begin bij elk punt van de route. */
const tijden = new WeakMap<Route, Map<string, number[]>>();
function klokken(rt: Route, w: Wijze): number[] {
  const k = w.prio ? `${w.prio}${w.soort ?? 'licht'}` : ''; let m = tijden.get(rt); if (!m) tijden.set(rt, m = new Map()); let t = m.get(k); if (t) return t; t = [0]; const gem = rt.sec ? rt.m / rt.sec : 0;
  for (let i = 1; i < rt.cum.length; i++) { const v = snel(rt.v?.[i] ?? gem, w); t.push(t[i - 1] + (v ? (rt.cum[i] - rt.cum[i - 1]) / v : 0)); } m.set(k, t); return t;
}
/** Seconden van het begin tot een deel van de afstand. */
function tijdBij(rt: Route, f: number, w: Wijze): number { const t = klokken(rt, w), m = f * rt.m; let j = 1; while (j < rt.cum.length - 1 && rt.cum[j] < m) j++; const L = rt.cum[j] - rt.cum[j - 1]; return t[j - 1] + (t[j] - t[j - 1]) * (L ? Math.min(1, (m - rt.cum[j - 1]) / L) : 0); }
const duurDeel = (r: Routes, d: Deel, w: Wijze): number => { const rt = pak(r, d), x = d.los ? {} : w; return Math.abs(tijdBij(rt, d.b, x) - tijdBij(rt, d.a, x)); };
export const duur = (r: Routes, delen: Deel[], maal = 1, w: Wijze = {}): number => delen.reduce((s, d) => s + duurDeel(r, d, w), 0) * maal;
/** Rijtijd tussen twee plaatsen in een rechte lijn, als er geen route is. */
export const schatRit = (a: LL, b: LL, w: Wijze): number => { const m = afstandM(a, b), sec = schatSec(a, b); return sec ? m / snel(m / sec, w) : 0; };
export const ritSec = (rt: Route, w: Wijze): number => klokken(rt, w).at(-1)!;

/** Plaats, rijrichting en snelheid op een moment van de rit. `f` is het deel van de afstand. */
export function opRit(r: Routes, rit: Rit, tijd: number): { ll: LL; hoek: number; deel: number; f: number; /** kilometers per uur */ kmu: number } {
  const totaal = duur(r, rit.delen, 1, rit); let over = totaal * Math.min(1, Math.max(0, rit.duur ? (tijd - rit.begon) / rit.duur : 1));
  for (let i = 0; i < rit.delen.length; i++) {
    const d = rit.delen[i], rt = pak(r, d), w: Wijze = d.los ? {} : rit, s = duurDeel(r, d, w), laatste = i === rit.delen.length - 1;
    if (over > s && !laatste) { over -= s; continue; }
    const t = klokken(rt, w), begin = tijdBij(rt, d.a, w), nu = s ? (d.b < d.a ? begin - Math.min(over, s) : begin + Math.min(over, s)) : tijdBij(rt, d.b, w);
    let j = 1; while (j < t.length - 1 && t[j] < nu) j++;
    const A = rt.punten[j - 1], B = rt.punten[j], T = t[j] - t[j - 1], q = T ? Math.min(1, Math.max(0, (nu - t[j - 1]) / T)) : 0, L = rt.cum[j] - rt.cum[j - 1];
    const dx = (B[0] - A[0]) * Math.cos((A[1] * Math.PI) / 180), dy = B[1] - A[1];
    return { ll: [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q], hoek: (Math.atan2(dx, dy) * 180) / Math.PI + (d.b < d.a ? 180 : 0), deel: i, f: rt.m ? (rt.cum[j - 1] + L * q) / rt.m : d.b, kmu: T && rit.duur && over < s ? (L / T / KMU) * (totaal / rit.duur) : 0 };
  }
  return { ll: plek(rit.naar).ll, hoek: 0, deel: 0, f: 1, kmu: 0 };
}
/** Wat er van een rit nog over is, vanaf waar de eenheid nu rijdt. */
export function rest(r: Routes, rit: Rit, tijd: number): Deel[] { const n = opRit(r, rit, tijd); return rit.delen.slice(n.deel).map((d, i) => (i ? d : { ...d, a: n.f })); }
/** Nieuwe bestemming tijdens het rijden: terug naar het begin of door naar het eind, wat het snelst is. */
export function omleiden(r: Routes, rit: Rit, tijd: number, naar: string): Deel[] {
  const n = opRit(r, rit, tijd), d = rit.delen[n.deel];
  if (!d) return [{ van: rit.naar, naar, a: 0, b: 1 }];
  const terug: Deel[] = [{ ...d, a: n.f, b: 0 }, { van: d.van, naar, a: 0, b: 1 }], door: Deel[] = [{ ...d, a: n.f, b: 1 }, { van: d.naar, naar, a: 0, b: 1 }];
  return duur(r, terug, 1, rit) < duur(r, door, 1, rit) ? terug : door;
}
