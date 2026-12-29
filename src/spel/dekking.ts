import { type Uitvoering } from './uitvoering';
import { vast, type Dienst, type Rol, type Status } from './eenheden';
import { adressen, afstandM, plek, type LL } from './gebied';
import { rijMaal } from './bijzonder';
import type { Spel } from './sim';
import { schatRit, vertrekMaal, wagensoort } from './route';

/** Dekking: waar komt je eerste voertuig op tijd, en waar niet? Alles is een schatting met prioriteit 1, want routes opvragen voor een heel gebied kan niet. */
export const DEKROL: Record<Dienst, Rol[]> = { am: ['AMB', 'RR'], br: ['TS'], po: ['NH', 'VK'] };
/** Streeftijd in seconden, van alarmeren tot aankomst: een ambulance en politie met spoed 15 minuten, de brandweer bij een woning 8. */
export const STREEF: Record<Dienst, number> = { am: 900, br: 480, po: 900 };
export type Tijdklas = 'op' | 'net' | 'laat';
export const klasVan = (d: Dienst, t: number): Tijdklas =>
  t <= STREEF[d] ? 'op' : t <= STREEF[d] * 1.35 ? 'net' : 'laat';
export interface Dekbron {
  ll: LL;
  uitruk: number;
  rol: Rol;
  type?: Uitvoering;
}
const VRIJ: Status[] = ['VR', 'OP', 'SB', 'TR'];
/** Waar hulp vandaan komt: van de posten als alles binnen staat, of van waar je vrije eenheden nu zijn. */
export function bronnen(s: Spel, d: Dienst, nu: boolean): Dekbron[] {
  return s.eenheden.flatMap((e): Dekbron[] => {
    const v = vast(e.id);
    if (v.weg || !DEKROL[d].includes(v.rol)) return [];
    if (nu)
      return VRIJ.includes(e.status) && !e.incident
        ? [{ ll: e.ll, uitruk: (e.status === 'OP' ? v.uitruk : 10) * vertrekMaal(1), rol: v.rol, type: v.type }]
        : [];
    return [{ ll: plek(v.thuis).ll, uitruk: v.uitruk * vertrekMaal(1), rol: v.rol, type: v.type }];
  });
}
/** Tijd in seconden tot de eerste er is, of oneindig zonder voertuig. */
export function eersteBij(b: Dekbron[], ll: LL, maal = 1): number {
  let t = Infinity;
  for (const x of b) {
    if (x.uitruk >= t) continue;
    const q = x.uitruk + schatRit(x.ll, ll, { prio: 1, soort: wagensoort(x) }) * maal;
    if (q < t) t = q;
  }
  return t;
}
export interface Dekking {
  /** vakken als hoekpunten zuidwest en noordoost */ vakken: { zw: LL; no: LL; k: Tijdklas }[];
  /** deel van je straten dat op tijd is, 0 tot 1 */ deel: number;
  /** plaatsen waar het te lang duurt, de ergste eerst */ laat: {
    plaats: string;
    n: number;
    van: number;
    min: number;
  }[];
  voertuigen: number;
}
export function dekking(s: Spel, d: Dienst, nu: boolean): Dekking {
  const b = bronnen(s, d, nu),
    a = adressen(),
    maal = rijMaal(s),
    per = new Map<string, { n: number; van: number; som: number }>();
  let op = 0;
  for (const p of a) {
    const t = eersteBij(b, p.ll, maal),
      q = per.get(p.plaats) ?? { n: 0, van: 0, som: 0 };
    q.van++;
    if (t <= STREEF[d]) op++;
    else {
      q.n++;
      q.som += Math.min(t, 7200);
    }
    per.set(p.plaats, q);
  }
  if (!a.length) return { vakken: [], deel: 0, laat: [], voertuigen: b.length };
  // Alleen vakken rond je straten, zodat de kleur niet over zee of een ander gebied loopt.
  const x = a.map((p) => p.ll[0]),
    y = a.map((p) => p.ll[1]),
    k = Math.cos((((Math.min(...y) + Math.max(...y)) / 2) * Math.PI) / 180),
    rand = 0.016,
    w = Math.min(...x) - rand / k,
    o = Math.max(...x) + rand / k,
    z = Math.min(...y) - rand,
    n = Math.max(...y) + rand,
    stap = Math.max(0.0045, (n - z) / 62, ((o - w) * k) / 62),
    vakken: Dekking['vakken'] = [];
  for (let i = z; i < n; i += stap)
    for (let j = w; j < o; j += stap / k) {
      const m: LL = [j + stap / k / 2, i + stap / 2];
      if (!a.some((p) => afstandM(p.ll, m) < Math.max(1700, stap * 80_000))) continue;
      vakken.push({ zw: [j, i], no: [j + stap / k, i + stap], k: klasVan(d, eersteBij(b, m, maal)) });
    }
  return {
    vakken,
    deel: op / a.length,
    laat: [...per]
      .filter(([, q]) => q.n)
      .map(([plaats, q]) => ({ plaats, n: q.n, van: q.van, min: Math.round(q.som / q.n / 60) }))
      .sort((p, q) => q.n - p.n || q.min - p.min)
      .slice(0, 4),
    voertuigen: b.length,
  };
}
