/** Het rapport bij een cijfer: wat er wanneer gebeurde en wie er reden. */
import { schaalNaam } from '../bijzonder';
import type { Gesprek, Incident, Rapport, Spel, Zaak } from './types';

const UIT: Record<NonNullable<Zaak['jacht']>['hoe'], string> = {
  gepakt: 'Auto klemgereden',
  crash: 'Auto gecrasht',
  weg: 'Verdachte ontkomen',
  gestaakt: 'Achtervolging gestaakt',
};
/** Eerste keer dat iets gebeurde, als het gebeurde. */
const eerst = (l: (number | undefined)[]): number | undefined => {
  const t = l.filter((x) => x !== undefined);
  return t.length ? Math.min(...t) : undefined;
};
function verloop(z: Zaak, gs: Gesprek[], is: Incident[]): Rapport['loop'] {
  const l: [number | undefined, string][] = [
    [z.begon, z.jacht ? 'Auto rijdt door na stopteken' : 'Melding komt binnen'],
    [eerst(gs.map((g) => g.opgenomen)), 'Opgenomen'],
    [z.jacht ? undefined : eerst(is.map((i) => i.gemaakt)), 'Incident gemaakt'],
    [eerst(is.map((i) => i.gepland)), 'Eenheid klaargezet'],
    [z.jacht ? undefined : eerst(is.map((i) => i.alarm)), 'Eerste alarm'],
    [eerst(is.map((i) => i.uitval?.t)), 'Voertuig valt uit'],
    [eerst(is.flatMap((i) => Object.values(i.terplaatse))), 'Eerste eenheid ter plaatse'],
    [z.laterGemeld, 'Eenheid vraagt extra hulp'],
    [z.erger?.n ? z.erger.op : undefined, 'Het wordt erger'],
    [z.groot?.fase ? z.groot.op : undefined, `Groot incident${z.groot?.fase ? `: ${groot(z, is)}` : ''}`],
    [eerst(is.map((i) => i.compleet)), 'Alle hulp is er'],
    [z.jacht && is[0] ? is[0].gemaakt + z.jacht.duur : undefined, z.jacht ? UIT[z.jacht.hoe] : ''],
    [eerst(is.map((i) => i.gesloten)), 'Incident gesloten'],
  ];
  return l
    .flatMap(([t, w]): Rapport['loop'] => (t === undefined ? [] : [[Math.max(0, Math.round(t - z.begon)), w]]))
    .sort((a, b) => a[0] - b[0]);
}
const groot = (z: Zaak, is: Incident[]): string => schaalNaam(z.groot!.fase, is[0]?.soort).toLowerCase();

/** Hoe lang elke eenheid onderweg was, vanaf haar eigen alarm. */
function ritten(is: Incident[]): Rapport['wie'] {
  const uit = new Map<string, number | null>();
  for (const i of is)
    for (const e of i.ingezet) {
      const er = i.terplaatse[e],
        op = i.taken.find((t) => t.eenheid === e)?.runs[0]?.t ?? i.alarmen.find((a) => a.eenheden.includes(e))?.t;
      uit.set(e, er === undefined || op === undefined ? (uit.get(e) ?? null) : Math.max(0, Math.round(er - op)));
    }
  return [...uit].slice(0, 30);
}
export function rapportVan(s: Spel, z: Zaak, r: Pick<Rapport, 'delen' | 'af' | 'afloop' | 'prio'>): Rapport {
  const gs = s.gesprekken.filter((g) => g.zaak === z.id && !g.extern),
    is = s.incidenten.filter((i) => i.zaak === z.id);
  return { ...r, loop: verloop(z, gs, is), wie: ritten(is) };
}
