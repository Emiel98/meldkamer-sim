/** Op welke uren en in welke maanden een melding past. Een klimtoestel hoort niet bij de nacht, een ooievaar niet bij de winter. */
import { type Melding, wortel } from './meldingen';

/** Van dit uur tot dat uur, op de klok van de speler. Loopt het over middernacht, dan is het tweede getal kleiner. */
const UREN: Record<string, [number, number]> = {
  winkeldief: [9, 21],
  kat: [15, 23],
  fietser: [7, 23],
  bus: [6, 24],
  ontslag: [8, 20],
  opname: [8, 21],
  dialyse: [6, 18],
  naardecel: [7, 21],
  verhoor: [8, 18],
  handhaver: [8, 3],
  zwaan: [7, 21],
  kabel: [7, 18],
  kraak: [6, 11],
  zaag: [7, 18],
  steiger: [7, 18],
  ruiter: [9, 20],
  vergift: [8, 22],
  enkel: [9, 22],
  klem: [9, 21],
  chemisch: [6, 20],
  zakkenroller: [9, 24],
  apotheek: [8, 20],
  kindkwijt: [9, 21],
  oplichter: [9, 20],
  straatrace: [19, 3],
  ramkraak: [22, 6],
  parkeren: [7, 24],
  trampoline: [9, 21],
  festival: [14, 3],
  mountainbiker: [8, 20],
  drugsafval: [7, 18],
  bosarbeider: [7, 17],
  klimtoestel: [9, 20],
  zwembad: [8, 22],
  ebike: [8, 22],
  stroomstoot: [7, 18],
  grasmaaier: [9, 20],
  dodehoek: [7, 21],
  autokind: [10, 18],
  put: [9, 20],
  silo: [7, 19],
  vuilniswagen: [6, 17],
  ijsbaan: [8, 23],
  ijs: [9, 19],
  koesloot: [5, 21],
  graffiti: [20, 6],
  gluurdrone: [8, 23],
  koffer: [6, 24],
  fietskwijt: [7, 23],
  ooievaar: [7, 21],
  bootje: [8, 22],
  zwemmer: [7, 22],
  tasjesroof: [8, 1],
};
/** Van deze maand tot en met die maand. */
const MAANDEN: Record<string, [number, number]> = {
  trampoline: [3, 10],
  grasmaaier: [4, 10],
  tekenbeet: [3, 11],
  autokind: [5, 9],
  ijsbaan: [10, 3],
  ooievaar: [3, 9],
  bootje: [4, 10],
  zwemmer: [5, 9],
  ijs: [12, 2],
  natuur: [3, 10],
  cotent: [4, 10],
};
/** Past deze melding bij dit uur (0 tot 24) en deze maand (1 tot 12)? */
export function pastNu(m: Melding, uur: number, maand: number): boolean {
  const k = wortel(m),
    u = UREN[k],
    j = MAANDEN[k],
    nu = ((uur % 24) + 24) % 24;
  if (u && !(u[0] < u[1] ? nu >= u[0] && nu < u[1] : nu >= u[0] || nu < u[1])) return false;
  return !j || (j[0] <= j[1] ? maand >= j[0] && maand <= j[1] : maand >= j[0] || maand <= j[1]);
}
/** Voor de test: elke naam hierboven moet een echte melding zijn. */
export const BENOEMD = [...new Set([...Object.keys(UREN), ...Object.keys(MAANDEN)])];
