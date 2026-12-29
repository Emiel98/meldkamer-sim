/** Een beller in de wacht zetten, en daarna vertellen wie er komt. */
import { EXTERN, EXTERNEN, type ExternId } from '../zorg';
import { gesprekNu, klok } from './basis';
import type { Gesprek, Spel } from './types';

/** Wie de speler intussen heeft gebeld en de beller nog niet weet. */
export function teVertellen(s: Spel, g: Gesprek): { wie: ExternId; naam: string; zin: string }[] {
  const z = s.zaken[g.zaak];
  if (!z || g.extern || g.lijn === 'oms') return [];
  return EXTERNEN.flatMap((wie) => {
    const e = z.extern[wie];
    if (e?.gebeld === undefined || e.op || g.verteld?.includes(wie)) return [];
    const { naam, bel } = EXTERN[wie],
      Bel = bel[0].toUpperCase() + bel.slice(1);
    return [
      {
        wie,
        naam,
        zin: e.er
          ? `${Bel} is er al.`
          : `Ik heb ${bel} gesproken. Ze komen naar u toe${e.komt ? ` en zijn er rond ${klok(s, e.komt, false)}` : ''}.`,
      },
    ];
  });
}
/** Mag deze speler nu een instantie bellen? Een gewone beller gaat dan in de wacht, een instantie niet. */
export const kanBellen = (s: Spel, wie: string): boolean => {
  const g = gesprekNu(s, wie);
  return !g || !g.extern;
};
