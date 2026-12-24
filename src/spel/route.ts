import { afstandM, plek, type LL } from './gebied';
import type { Deel, Rit } from './eenheden';
export interface RouteData { lijn: string; sec: number; m: number }
export interface Route { punten: LL[]; cum: number[]; m: number; sec: number; geschat: boolean }

/** Polyline met zes decimalen naar [lon, lat]. */
export function decodeer(s: string): LL[] {
  const uit: LL[] = []; let i = 0, lat = 0, lon = 0;
  const lees = () => { let r = 0, sh = 0, b: number; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
  while (i < s.length) { lat += lees(); lon += lees(); uit.push([lon / 1e6, lat / 1e6]); }
  return uit;
}
export function bouw(punten: LL[], sec: number, geschat = false): Route {
  const cum = [0]; for (let i = 1; i < punten.length; i++) cum.push(cum[i - 1] + afstandM(punten[i - 1], punten[i]));
  return { punten, cum, m: cum[cum.length - 1], sec, geschat };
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
/** Hoe snel een eenheid rijdt, per prioriteit, vergeleken met gewoon verkeer: met zwaailicht, vlot zonder zwaailicht, of rustig. */
export type Prio = 1 | 2 | 3;
export const RIJDT: Record<Prio, number> = { 1: 0.72, 2: 1, 3: 1.15 }, VERTREKT: Record<Prio, number> = { 1: 1, 2: 1.4, 3: 2 };
export const RIJWIJZE: Record<Prio, string> = { 1: 'Met zwaailicht en sirene', 2: 'Vlot, zonder zwaailicht', 3: 'Rustig, geen haast' };
export const duur = (r: Routes, delen: Deel[], maal = 1): number => delen.reduce((s, d) => s + pak(r, d).sec * Math.abs(d.b - d.a), 0) * maal;

/** Plaats en rijrichting op een moment van de rit. */
export function opRit(r: Routes, rit: Rit, tijd: number): { ll: LL; hoek: number; deel: number; f: number } {
  const totaal = rit.delen.reduce((s, d) => s + pak(r, d).sec * Math.abs(d.b - d.a), 0);
  let over = totaal * Math.min(1, Math.max(0, rit.duur ? (tijd - rit.begon) / rit.duur : 1));
  for (let i = 0; i < rit.delen.length; i++) {
    const d = rit.delen[i], rt = pak(r, d), s = rt.sec * Math.abs(d.b - d.a), laatste = i === rit.delen.length - 1;
    if (over > s && !laatste) { over -= s; continue; }
    const f = d.a + (d.b - d.a) * (s ? Math.min(1, over / s) : 1), m = f * rt.m;
    let j = 1; while (j < rt.cum.length - 1 && rt.cum[j] < m) j++;
    const A = rt.punten[j - 1], B = rt.punten[j], L = rt.cum[j] - rt.cum[j - 1], q = L ? (m - rt.cum[j - 1]) / L : 0;
    const dx = (B[0] - A[0]) * Math.cos((A[1] * Math.PI) / 180), dy = B[1] - A[1];
    return { ll: [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q], hoek: (Math.atan2(dx, dy) * 180) / Math.PI + (d.b < d.a ? 180 : 0), deel: i, f };
  }
  return { ll: plek(rit.naar).ll, hoek: 0, deel: 0, f: 1 };
}
/** Nieuwe bestemming tijdens het rijden: terug naar het begin of door naar het eind, wat het snelst is. */
export function omleiden(r: Routes, rit: Rit, tijd: number, naar: string): Deel[] {
  const n = opRit(r, rit, tijd), d = rit.delen[n.deel];
  if (!d) return [{ van: rit.naar, naar, a: 0, b: 1 }];
  const terug: Deel[] = [{ ...d, a: n.f, b: 0 }, { van: d.van, naar, a: 0, b: 1 }], door: Deel[] = [{ ...d, a: n.f, b: 1 }, { van: d.naar, naar, a: 0, b: 1 }];
  return duur(r, terug) < duur(r, door) ? terug : door;
}
