import { uitrukVast } from './bouw';
import { isKmar, isLos, type Uitvoering } from './uitvoering';
import { vast, type Rol, type Status } from './eenheden';
import { adressen, afstandM, buiten, KMAARD, plek, type LL, type Plek } from './gebied';
import type { Groep } from './groep';
import { rijMaal } from './bijzonder';
import type { Spel } from './sim';
import { schatRit, vertrekMaal, wagensoort } from './route';

/** Dekking: waar komt je eerste voertuig op tijd, en waar niet? Alles is een schatting met prioriteit 1, want routes opvragen voor een heel gebied kan niet. */
export const DEKROL: Record<Groep, Rol[]> = {
  am: ['AMB', 'RR'],
  br: ['TS'],
  po: ['NH', 'VK'],
  km: ['NH', 'VK', 'HG'],
};
/** Streeftijd in seconden, van alarmeren tot aankomst: een ambulance, politie en marechaussee met spoed 15 minuten, de brandweer bij een woning 8. */
export const STREEF: Record<Groep, number> = { am: 900, br: 480, po: 900, km: 900 };
export type Tijdklas = 'op' | 'net' | 'laat';
export const klasVan = (d: Groep, t: number): Tijdklas =>
  t <= STREEF[d] ? 'op' : t <= STREEF[d] * 1.35 ? 'net' : 'laat';
export interface Dekbron {
  ll: LL;
  uitruk: number;
  rol: Rol;
  type?: Uitvoering;
}
const VRIJ: Status[] = ['VR', 'OP', 'SB', 'TR'];
/** Waar hulp vandaan komt: van de posten als alles binnen staat, of van waar je vrije eenheden nu zijn. */
export function bronnen(s: Spel, d: Groep, nu: boolean): Dekbron[] {
  return s.eenheden.flatMap((e): Dekbron[] => {
    const v = vast(e.id);
    // De marechaussee telt bij een melding ook mee als politie, andersom niet.
    if (v.weg || isLos(v) || !DEKROL[d].includes(v.rol) || (d === 'km' && !isKmar(v))) return [];
    if (nu)
      return VRIJ.includes(e.status) && !e.incident
        ? [{ ll: e.ll, uitruk: (e.status === 'OP' ? uitrukVast(v) : 10) * vertrekMaal(1), rol: v.rol, type: v.type }]
        : [];
    return [{ ll: plek(v.thuis).ll, uitruk: uitrukVast(v) * vertrekMaal(1), rol: v.rol, type: v.type }];
  });
}
/** Waar het om gaat: je straten, en bij de marechaussee de luchthavens, grenzen en andere plekken waar die werkt. */
const doelen = (d: Groep): Plek[] => {
  const l = d === 'km' ? buiten().filter((p) => KMAARD.includes(p.aard!)) : [];
  return l.length ? l : adressen();
};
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
export function dekking(s: Spel, d: Groep, nu: boolean): Dekking {
  const b = bronnen(s, d, nu),
    doel = doelen(d),
    maal = rijMaal(s),
    per = new Map<string, { n: number; van: number; som: number }>();
  let op = 0;
  for (const p of doel) {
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
  const a = [...new Set([...doel, ...adressen()])];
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
    deel: op / doel.length,
    laat: [...per]
      .filter(([, q]) => q.n)
      .map(([plaats, q]) => ({ plaats, n: q.n, van: q.van, min: Math.round(q.som / q.n / 60) }))
      .sort((p, q) => q.n - p.n || q.min - p.min)
      .slice(0, 4),
    voertuigen: b.length,
  };
}
