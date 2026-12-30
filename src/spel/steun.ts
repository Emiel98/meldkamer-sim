/** Voertuigen die een grote inzet van de brandweer sneller laten gaan: ademlucht, extra mensen en leiding. */
import { LEIDING, type Vast } from './eenheden';
import { type Melding, soort } from './meldingen';
import { plus } from './regels';
import { isLos, isSteun, type Steun, UITVOERING } from './uitvoering';
import { VUUR } from './water';

type Wie = Pick<Vast, 'rol' | 'type' | 'dienst'>;
const steunVan = (v: Wie): Steun | undefined => (v.type && isSteun(v.type) ? v.type : undefined);
/** Heeft dit voertuig bij dit soort melding iets te doen? Hangt alleen af van de soort, zodat het niets verklapt. */
const past = (t: Steun, m: Melding): boolean =>
  soort(m.soort[0]).dienst === 'br' &&
  (UITVOERING[t].steun!.bij === 'br' || VUUR.includes(m.soort[0]) || m.soort[0] === 'stof');
/** Een bak doet hetzelfde als het hele voertuig, dus samen tellen ze één keer. */
const GELIJK: Partial<Record<Steun, Steun>> = { BA: 'AD', BC: 'CO' };
const werk = (t: Steun): Steun => GELIJK[t] ?? t;
/** Is dit voertuig hier op zijn plaats? Van elke soort helpt er één. */
export const steunt = (m: Melding, al: Wie[], ik: Wie): boolean => {
  const t = steunVan(ik);
  return !!t && past(t, m) && !al.some((x) => steunVan(x) && werk(steunVan(x)!) === werk(t));
};
/** Zoveel van het werk blijft over. Het telt pas als er genoeg brandweervoertuigen aan het werk zijn. */
export function steunMaal(m: Melding, l: Wie[]): number {
  const n = l.filter((v) => v.dienst === 'br' && !isLos(v) && !LEIDING.includes(v.rol)).length;
  const telt = new Map<Steun, number>();
  for (const v of l) {
    const t = steunVan(v);
    if (!t || !past(t, m) || n < plus()[`${t}Vanaf`]) continue;
    telt.set(werk(t), Math.max(telt.get(werk(t)) ?? 0, plus()[`${t}Snel`]));
  }
  return [...telt.values()].reduce((a, x) => a * (1 - x / 100), 1);
}
