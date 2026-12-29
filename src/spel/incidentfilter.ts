/** Zoeken en filteren in alle incidenten van een dienst, ook die al gesloten zijn. */
import { vast } from './eenheden';
import { plek } from './gebied';
import { groepVan, type Groep } from './groep';
import { adresTekst, isKmsoort, soort } from './meldingen';
import type { Incident, Spel } from './sim/types';

export interface Incidentfilter {
  tekst: string;
  stand: '' | 'open' | 'gesloten';
  dienst: Groep | '';
}
export const GEENFILTER: Incidentfilter = { tekst: '', stand: '', dienst: '' };

/** Welke diensten erbij horen: die van de soort, en wie er heen ging. */
const dienstenBij = (i: Incident): Set<Groep> =>
  new Set([
    ...(i.soort ? [isKmsoort(i.soort) ? ('km' as const) : soort(i.soort).dienst] : []),
    ...i.ingezet.map((e) => groepVan(vast(e))),
  ]);
const tekstVan = (i: Incident): string =>
  [
    i.id,
    i.soort && soort(i.soort).naam,
    i.plek && `${adresTekst(i.plek, i.nr)} ${plek(i.plek).plaats}`,
    ...i.ingezet,
    ...i.kladblok.map((n) => n.tekst),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

/** De nieuwste eerst. Elk getypt woord moet ergens in het incident staan. */
export function filterIncidenten(s: Spel, f: Incidentfilter): Incident[] {
  const woorden = f.tekst.toLowerCase().split(/\s+/).filter(Boolean);
  return s.incidenten
    .filter((i) => {
      if (f.stand && (i.status === 'gesloten') !== (f.stand === 'gesloten')) return false;
      if (f.dienst && !dienstenBij(i).has(f.dienst)) return false;
      if (!woorden.length) return true;
      const t = tekstVan(i);
      return woorden.every((w) => t.includes(w));
    })
    .sort((a, b) => b.gemaakt - a.gemaakt);
}
