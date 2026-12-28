/** Eigen surveillanceroutes: een paar punten op de kaart die de politie steeds opnieuw langs rijdt. */
import { adressen, afstandM, type LL, type Plek } from './gebied';

export interface Ronde {
  id: string;
  naam: string;
  punten: LL[];
}
export const MAXRONDES = 10,
  MAXPUNTEN = 15;
/** Zo ver mag een punt van een straat uit deze dienst liggen. */
const VER = 2500;

export function keurRondes(ruw: unknown): Ronde[] | { fout: string } {
  if (!Array.isArray(ruw)) return { fout: 'Deze routes kloppen niet.' };
  if (ruw.length > MAXRONDES) return { fout: `Meer dan ${MAXRONDES} routes kan niet.` };
  const uit: Ronde[] = [];
  for (const r of ruw as Partial<Ronde>[]) {
    const naam =
        typeof r?.naam === 'string'
          ? r.naam
              .normalize('NFC')
              .replace(/[^\p{L}\p{N} .,'()-]/gu, '')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 30)
          : '',
      punten = (Array.isArray(r?.punten) ? r.punten : []).filter(
        (p): p is LL =>
          Array.isArray(p) &&
          p.length === 2 &&
          p.every((x) => typeof x === 'number' && Number.isFinite(x)) &&
          p[0] > 3 &&
          p[0] < 7.4 &&
          p[1] > 50.6 &&
          p[1] < 53.8,
      );
    if (typeof r?.id !== 'string' || !/^[\w-]{1,16}$/.test(r.id) || uit.some((x) => x.id === r.id))
      return { fout: 'Deze routes kloppen niet.' };
    if (!naam) return { fout: 'Geef de route een naam.' };
    if (punten.length < 2) return { fout: 'Een route heeft minstens twee punten.' };
    if (punten.length > MAXPUNTEN) return { fout: `Een route heeft hooguit ${MAXPUNTEN} punten.` };
    uit.push({
      id: r.id,
      naam,
      punten: punten.map((p): LL => [Math.round(p[0] * 1e5) / 1e5, Math.round(p[1] * 1e5) / 1e5]),
    });
  }
  return uit;
}
/** De straat die het dichtst bij een punt op de kaart ligt. Snelwegen tellen niet mee. */
export function straatBij(ll: LL): Plek | undefined {
  let beste: Plek | undefined,
    d = VER;
  for (const p of adressen()) {
    if (/^[AN]\d/.test(p.straat)) continue;
    const x = afstandM(p.ll, ll);
    if (x < d) {
      d = x;
      beste = p;
    }
  }
  return beste;
}
/** De straten waar deze route langs gaat. Leeg als de route niet in dit gebied ligt. */
export function haltes(r: Ronde): string[] {
  const l: string[] = [];
  for (const ll of r.punten) {
    const p = straatBij(ll);
    if (p && l.at(-1) !== p.id) l.push(p.id);
  }
  if (l.length > 1 && l[0] === l.at(-1)) l.pop();
  return l.length > 1 ? l : [];
}
