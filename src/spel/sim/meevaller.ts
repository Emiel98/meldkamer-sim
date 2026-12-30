/** Het valt mee: wie ter plaatse is, ziet dat niet iedereen nodig is, en de rest kan terug. */
import { isLos } from '../uitvoering';
import { steunt } from '../steun';
import { stofStraks } from '../stof';
import { rollenVan } from '../meenemen';
import { type Eenheid, LEIDING, type Rol, ROLDIENST, vast } from '../eenheden';
import { type Melding, melding, soort, type Waar } from '../meldingen';
import { plus, realismeRegels } from '../regels';
import { heliVondst } from '../drone';
import { waterStraks } from '../water';
import { eenheid, kans, noteer } from './basis';
import { gaatWeg, goedePlek, nodigNu, tekort } from './kiezen';
import { patienten } from './patient';
import { praat } from './porto';
import type { Incident, Spel, Zaak } from './types';

/** Zo lang kijkt een eenheid eerst rond. */
const KIJKT = 25;

const aantal = (l: { n: number }[]): number => l.reduce((a, x) => a + x.n, 0);
const rolVan = (id: string): Rol => vast(id).rol;

/** Wie nog onderweg is terwijl er al genoeg hulp is of komt. */
export function teveel(s: Spel, z: Zaak, incs: Incident[]): string[] {
  const alle = incs.flatMap((x) => x.eenheden),
    er = alle.filter((x) => eenheid(s, x).status === 'TP'),
    komt = alle.filter((x) => ['AL', 'AR'].includes(eenheid(s, x).status)),
    pat = patienten(s, z.id),
    nodig = [
      ...nodigNu(z),
      ...waterStraks(melding(z.m)),
      ...stofStraks(melding(z.m)),
      ...(pat.some((p) => p.arts) ? [{ rol: ['MMT'] as Rol[], n: 1 }] : []),
      ...(pat.some((p) => p.til) ? [{ rol: ['TS', 'HW'] as Rol[], n: 1 }] : []),
    ],
    nu = [...er, ...z.geweest].flatMap((x) => rollenVan(vast(x)));
  const weg: string[] = [],
    bij: string[] = [];
  // Wie al rijdt, gaat voor op wie nog moet vertrekken.
  for (const x of komt.sort((a, b) => Number(rijdt(s, b)) - Number(rijdt(s, a)))) {
    const rol = rolVan(x);
    if (LEIDING.includes(rol) || (rol === 'RR' && !isLos(vast(x)))) continue;
    // De helikopter is bij een zoektocht altijd welkom.
    if (rol === 'HEP' && heliVondst(melding(z.m), !!z.erger?.n)) continue;
    // Elke patiënt heeft een eigen ambulance nodig, ook de tweede.
    if (pat.length && ['AMB', 'ZA'].includes(rol)) continue;
    const erbij = rollenVan(vast(x));
    // Wie het werk sneller maakt, is welkom; van elke soort één.
    if (steunt(melding(z.m), [...er, ...bij].map(vast), vast(x), [...er, ...komt].map(vast))) {
      bij.push(x);
      continue;
    }
    if (aantal(tekort(nodig, [...nu, ...erbij])) < aantal(tekort(nodig, nu))) nu.push(...erbij);
    else weg.push(x);
  }
  return weg;
}
const rijdt = (s: Spel, id: string): boolean => eenheid(s, id).status === 'AR';

/** Wie er bijna is, hoeft niet meer om te keren. */
const bijna = (s: Spel, id: string): boolean => {
  const { rit } = eenheid(s, id);
  return !!rit && rit.begon + rit.duur - s.tijd < 60;
};

/** Alleen bij meldingen die niet meer kunnen groeien, anders stuurt een speler hulp weg die hij straks mist. */
const kanMeevallen = (z: Zaak, m: Melding): boolean =>
  !z.mee && !m.groot && !m.later && !m.rit && !m.jacht && !m.cel && !(m.erger && !z.erger?.uit) && !z.lastig;

/** Kijkt één keer per melding of er iemand terug kan. */
export function stapMeevaller(s: Spel, z: Zaak, m: Melding, w: Waar, incs: Incident[], sinds?: number): void {
  if (!kanMeevallen(z, m) || sinds === undefined || s.tijd - sinds < KIJKT) return;
  const mee = incs.filter((x) => goedePlek(x, w)),
    er = mee.flatMap((x) => x.eenheden.map((q) => ({ i: x, e: eenheid(s, q) }))).filter(({ e }) => e.status === 'TP'),
    dienst = (d: string): { i: Incident; e: Eenheid } | undefined =>
      er.find(({ i, e }) => !gaatWeg(i, e.id) && ROLDIENST[vast(e.id).rol] === d);
  // Alleen wie er verstand van heeft, kan zeggen dat het meevalt.
  const spreker = dienst(soort(m.soort[0]).dienst);
  if (!spreker || (patienten(s, z.id).length && !dienst('am'))) return;
  const weg = teveel(s, z, mee).filter((x) => !bijna(s, x));
  if (!weg.length) return;
  z.mee = { op: s.tijd, wie: [] };
  if (kans(s) * 10000 >= plus().meeKans * realismeRegels().onverwacht) return;
  z.mee.wie = weg;
  const namen = weg.length > 1 ? `${weg.slice(0, -1).join(', ')} en ${weg.at(-1)} kunnen` : `${weg[0]} kan`;
  praat(s, spreker.e, `Het valt hier mee. ${namen} terug.`, { vraag: true, incident: spreker.i.id, soort: 'mee' });
}

/** Wie volgens de eenheid terug kan en er nog niet is. */
export const kanTerug = (s: Spel, z: Zaak): string[] =>
  (z.mee?.wie ?? []).filter((x) => {
    const e = eenheid(s, x);
    return ['AL', 'AR'].includes(e?.status) && s.incidenten.some((i) => i.id === e.incident && i.zaak === z.id);
  });
/** Schrijft op dat ze terug mogen. */
export const noteerTerug = (s: Spel, i: Incident, wie: string, l: string[]): void =>
  noteer(s, i, wie, `${l.join(', ')} teruggestuurd, niet nodig`);
