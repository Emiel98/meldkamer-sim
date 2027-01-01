import type { Nodigrol } from './eenheden';
import type { Nodig } from './meldingen';

/** Rekenen met lijsten van benodigde voertuigen. Staat los, zodat het beheer het ook kan gebruiken. */

/** Voegt lijsten samen. Meer van hetzelfde telt niet dubbel: het hoogste aantal per soort telt. */
export function bijElkaar(l: Nodig[]): Nodig[] {
  const m = new Map<string, Nodig>();
  for (const x of l) {
    // Vraagt de een om politie en de ander om politie of verkeerspolitie, dan is dat dezelfde vraag.
    const k = sleutel(x),
      o = m.get(k);
    if (!o) m.set(k, x);
    else if (o.n < x.n || o.rol.length < x.rol.length)
      m.set(k, { rol: o.rol.length < x.rol.length ? x.rol : o.rol, n: Math.max(o.n, x.n) });
  }
  return [...m.values()];
}
/** `a, b en c`. */
export const metEn = (l: string[]): string =>
  l.length > 1 ? `${l.slice(0, -1).join(', ')} en ${l[l.length - 1]}` : (l[0] ?? '');
const sleutel = (x: Nodig): string =>
  x.rol[0] === 'KM' ? 'KM' : x.rol.includes('NH') ? 'NH' : [...x.rol].sort().join();
/** Wie dit werk ook mag doen. Waar de marechaussee nodig is, mag de politie ook heen; andersom telt elk voertuig van de marechaussee al als politie. */
export const metVervanger = (r: Nodigrol, politie = true): Nodigrol[] =>
  r === 'KM' ? ['KM', 'NH'] : r === 'NH' && politie ? ['NH', 'VK'] : [r];
/** Waar een regel vooral om vraagt. */
export const hoofdrol = (x: Nodig): Nodigrol => (x.rol[0] === 'KM' ? 'KM' : x.rol.includes('NH') ? 'NH' : x.rol[0]);
/** Hoeveel er van elk voertuig bij komt, als `eerst` er al is. */
export function verschil(eerst: Nodig[], daarna: Nodig[]): Nodig[] {
  const al = (x: Nodig): number => eerst.find((y) => sleutel(y) === sleutel(x))?.n ?? 0;
  return daarna.flatMap((x) => (x.n > al(x) ? [{ rol: x.rol, n: x.n - al(x) }] : []));
}
/** Telt erbij op wat er bij komt. */
export function erbovenop(eerst: Nodig[], erbij: Nodig[]): Nodig[] {
  return bijElkaar([
    ...eerst,
    ...erbij.map((x) => {
      const al = eerst.find((y) => sleutel(y) === sleutel(x));
      return { rol: al?.rol ?? x.rol, n: x.n + (al?.n ?? 0) };
    }),
  ]);
}
