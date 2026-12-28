import type { Rit } from '../../spel/eenheden';
import { plek, type LL } from '../../spel/gebied';
import { naarRD } from '../../spel/rd';
import { opRit, schat, type Routes } from '../../spel/route';

/* De weg waar een voertuig over rijdt, en alles wat eraan staat. Meters: x naar het oosten, z naar het zuiden, vanaf `nul`. */
export type Nul = [x: number, y: number];
export const lokaal = (ll: LL, n: Nul): [number, number] => {
  const [x, y] = naarRD(ll);
  return [x - n[0], n[1] - y];
};
const STAP = 2;
/** De hele rit als één vloeiende lijn, met elke twee meter een punt. */
export interface Baan {
  x: Float32Array;
  z: Float32Array;
  /** maximumsnelheid, m/s */ v: Float32Array;
  lang: number;
  /** de route over echte wegen is nog niet bekend */ nep: boolean;
  /** meters langs de lijn op dit moment */ op: (tijd: number) => number;
}
export function maakBaan(r: Routes, rit: Rit, nul: Nul): Baan {
  const pts: [number, number, number][] = [],
    start: number[] = [];
  let lang = 0,
    nep = false;
  for (const d of rit.delen) {
    const echt = d.los || d.van === d.naar ? null : r(d.van, d.naar),
      rt = echt ?? (d.los ? null : schat(d.van, d.naar));
    if (!echt && !d.los && d.van !== d.naar) nep = true;
    start.push(lang);
    const p = d.los ? [d.los, plek(d.naar).ll] : rt!.punten,
      q = p.map((ll) => lokaal(ll, nul)),
      cum = [0];
    for (let i = 1; i < q.length; i++) cum.push(cum[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const m = cum[cum.length - 1],
      a = Math.min(d.a, d.b) * m,
      b = Math.max(d.a, d.b) * m,
      gem = rt ? rt.m / (rt.sec || 1) : 60,
      snelh = (i: number): number => (rt?.lim?.[i] ?? 0) / 3.6 || (rt?.v?.[i] ?? gem);
    const bij = (s: number): [number, number, number] => {
      let j = 1;
      while (j < cum.length - 1 && cum[j] < s) j++;
      const L = cum[j] - cum[j - 1],
        t = L ? (s - cum[j - 1]) / L : 0;
      return [q[j - 1][0] + (q[j][0] - q[j - 1][0]) * t, q[j - 1][1] + (q[j][1] - q[j - 1][1]) * t, snelh(j)];
    };
    const l: [number, number, number][] = [
      bij(a),
      ...q.flatMap((c, i): [number, number, number][] =>
        cum[i] > a + 0.01 && cum[i] < b - 0.01 ? [[c[0], c[1], snelh(i)]] : [],
      ),
      bij(b),
    ];
    if (d.b < d.a) l.reverse();
    pts.push(...l);
    lang += b - a;
  }
  // Hoeken worden bochten: elke hoek wordt een paar keer afgesneden, hooguit zes meter.
  let l = pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.05);
  if (l.length < 2) l = [l[0] ?? [0, 0, 8], [(l[0]?.[0] ?? 0) + 0.1, l[0]?.[1] ?? 0, 8]];
  for (let k = 0; k < 3; k++) {
    const n: typeof l = [l[0]];
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, b] = [l[i], l[i + 1]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t = Math.min(0.25, 6 / 2 ** k / (L || 1));
      if (i) n.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, b[2]]);
      if (i + 2 < l.length) n.push([b[0] - (b[0] - a[0]) * t, b[1] - (b[1] - a[1]) * t, b[2]]);
    }
    n.push(l[l.length - 1]);
    l = n;
  }
  let glad = 0;
  for (let i = 1; i < l.length; i++) glad += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
  const n = Math.max(2, Math.ceil(glad / STAP) + 1),
    x = new Float32Array(n),
    z = new Float32Array(n),
    v = new Float32Array(n);
  let j = 1,
    c = 0;
  for (let i = 0; i < n; i++) {
    const s = Math.min(glad, i * STAP);
    for (;;) {
      const L = Math.hypot(l[j][0] - l[j - 1][0], l[j][1] - l[j - 1][1]);
      if (c + L >= s || j === l.length - 1) {
        const t = L ? Math.min(1, (s - c) / L) : 0;
        x[i] = l[j - 1][0] + (l[j][0] - l[j - 1][0]) * t;
        z[i] = l[j - 1][1] + (l[j][1] - l[j - 1][1]) * t;
        v[i] = l[j][2];
        break;
      }
      c += L;
      j++;
    }
  }
  const maal = lang ? glad / lang : 1;
  return {
    x,
    z,
    v,
    lang: glad,
    nep,
    op: (tijd) => {
      const q = opRit(r, rit, tijd),
        d = rit.delen[q.deel],
        L = start.length > q.deel + 1 ? start[q.deel + 1] - start[q.deel] : lang - start[q.deel],
        w = Math.abs(d.b - d.a) || 1;
      return Math.min(glad, (start[q.deel] + (Math.abs(q.f - d.a) / w) * L) * maal);
    },
  };
}
export interface Punt3 {
  x: number;
  z: number;
  dx: number;
  dz: number;
  v: number;
}
/** Plek en richting op een afstand langs de baan. Voorbij de uiteinden loopt hij rechtdoor. */
export function bijBaan(b: Baan, s: number): Punt3 {
  const n = b.x.length,
    f = Math.max(0, Math.min(n - 1.001, s / STAP)),
    i = Math.floor(f),
    t = f - i,
    a = Math.max(0, i - 1),
    c = Math.min(n - 1, i + 2),
    L = Math.hypot(b.x[c] - b.x[a], b.z[c] - b.z[a]) || 1,
    dx = (b.x[c] - b.x[a]) / L,
    dz = (b.z[c] - b.z[a]) / L,
    over = s < 0 ? s : s > b.lang ? s - b.lang : 0;
  return {
    x: b.x[i] + (b.x[i + 1] - b.x[i]) * t + dx * over,
    z: b.z[i] + (b.z[i + 1] - b.z[i]) * t + dz * over,
    dx,
    dz,
    v: b.v[i],
  };
}
/** Rijstroken: hoe breed de weg is en waar je rijdt, naar rechts gemeten. */
export const wegsoort = (v: number): { b: number; rij: number; tegen: number; soort: 0 | 1 | 2 | 3 } =>
  v > 24
    ? { b: 11, rij: 2.6, tegen: NaN, soort: 2 }
    : v > 11.5
      ? { b: 7, rij: 1.75, tegen: -1.75, soort: v > 14.6 ? 1 : 3 }
      : { b: v <= 30.1 / 3.6 ? 5.4 : 5.8, rij: 1.35, tegen: -1.35, soort: 0 };

/** Een echte 30-zone heeft eigen bestrating en geen doorgaande middenstreep. */
export const zone30 = (v: number): boolean => Math.abs(v * 3.6 - 30) < 0.6;
export const wegMateriaal = (v: number): number => (zone30(v) ? 4 : wegsoort(v).soort);
/** De visuele rijstrook volgt dezelfde spoedstatus als zwaailicht en sirene. */
export const rijOffset = (v: number, spoed: boolean): number => {
  const w = wegsoort(v);
  return !spoed ? w.rij : w.soort === 2 ? -2.4 : Math.max(0, w.rij - (w.soort ? 1.35 : 1.1));
};

export interface VoertuigPlek {
  x: number;
  z: number;
  h: number;
  l: number;
  b: number;
}
/** Scheiding van georiënteerde rechthoeken, inclusief veilige visuele tussenruimte. */
export function overlapt(a: VoertuigPlek, b: VoertuigPlek): boolean {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const as = (h: number) => [
    [Math.sin(h), Math.cos(h)],
    [Math.cos(h), -Math.sin(h)],
  ];
  const A = as(a.h),
    B = as(b.h);
  const straal = (v: VoertuigPlek, z: number[][], x: number, y: number) =>
    Math.abs(z[0][0] * x + z[0][1] * y) * (v.l / 2 + 0.7) + Math.abs(z[1][0] * x + z[1][1] * y) * (v.b / 2 + 0.12);
  return [...A, ...B].every(([x, y]) => Math.abs(dx * x + dz * y) < straal(a, A, x, y) + straal(b, B, x, y));
}
/** Plaats een voertuig achter de reeds getekende voertuigen als hun simulatieposities samenvallen. */
export function vrijeVoertuigPlek(v: VoertuigPlek, bezet: VoertuigPlek[]): VoertuigPlek {
  const q = { ...v };
  for (let i = 0; i < 80 && bezet.some((a) => overlapt(a, q)); i++) {
    q.x -= Math.sin(v.h) * 2;
    q.z -= Math.cos(v.h) * 2;
  }
  return q;
}
