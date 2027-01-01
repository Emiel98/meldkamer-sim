/** Zoeken en filteren in alle incidenten van een dienst, ook die al gesloten zijn. */
import { vast } from './eenheden';
import { plek } from './gebied';
import { groepenHier, groepVan, nodigGroep, type Groep } from './groep';
import { adresTekst, isKmsoort, soort } from './meldingen';
import { portoVoor } from './sim/basis';
import { wachtOp } from './sim/alarm';
import type { Incident, Spel } from './sim/types';
import type { Taak } from './taken';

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

/** Doe je maar een deel van de diensten, dan heeft een lijst met alleen jouw dienst zin. */
export const deeltDienst = (s: Spel, taken: Taak[]): boolean => {
  const l = groepenHier(s);
  return l.some((d) => taken.includes(d)) && l.some((d) => !taken.includes(d));
};
/** Gaat dit incident over jouw dienst? Alles waar jij iemand heen stuurde, waar je om gevraagd wordt, of waar jouw dienst bij de soort hoort. Weet niemand de soort nog, dan zie je het ook. */
export function voorMij(s: Spel, i: Incident, zelf: Taak[]): boolean {
  if (!i.soort) return true;
  // Politie en marechaussee doen hetzelfde werk.
  const taken: Taak[] = zelf.includes('po') || zelf.includes('km') ? [...zelf, 'po', 'km'] : zelf;
  const mijn = (id: string): boolean => taken.includes(groepVan(vast(id)));
  if ([...i.eenheden, ...i.ingezet, ...i.keuze].some(mijn) || wachtOp(s, i).some((e) => mijn(e.id))) return true;
  if (s.porto.some((p) => p.incident === i.id && p.vraag && p.antwoord === undefined && portoVoor(p, taken)))
    return true;
  const { dienst, inzet, bel } = soort(i.soort);
  if (bel) return taken.includes('bel');
  return taken.includes(isKmsoort(i.soort) ? 'km' : dienst) || inzet.some(([r]) => taken.includes(nodigGroep(r)));
}
