/** Vaste plaatsen in het spel. Straten en liggingen zijn echt (PDOK Locatieserver), de huisnummers bestaan niet. */
export type LL = [lon: number, lat: number];
export interface Plek { id: string; straat: string; plaats: string; ll: LL; soort: 'adres' | 'post' | 'ziekenhuis' }

const p = (id: string, straat: string, plaats: string, lon: number, lat: number, soort: Plek['soort'] = 'adres'): Plek => ({ id, straat, plaats, ll: [lon, lat], soort });

export const PLEKKEN: Plek[] = [
  p('elst-dorp', 'Dorpsstraat', 'Elst', 5.84635, 51.91867), p('elst-valburg', 'Valburgseweg', 'Elst', 5.81885, 51.91812), p('elst-aam', 'Nieuwe Aamsestraat', 'Elst', 5.86662, 51.91531),
  p('bemmel-dorp', 'Dorpsstraat', 'Bemmel', 5.89796, 51.89119), p('huissen-lang', 'Langestraat', 'Huissen', 5.94223, 51.93852), p('zetten-hoofd', 'Hoofdstraat', 'Zetten', 5.7114, 51.93122),
  p('arnhem-koren', 'Korenmarkt', 'Arnhem', 5.90445, 51.98244), p('arnhem-station', 'Stationsplein', 'Arnhem', 5.90117, 51.98354), p('arnhem-rijnkade', 'Rijnkade', 'Arnhem', 5.90553, 51.9778), p('arnhem-steen', 'Steenstraat', 'Arnhem', 5.9186, 51.98421), p('arnhem-kronen', 'Kronenburgpassage', 'Arnhem', 5.89641, 51.95931),
  p('nijm-markt', 'Grote Markt', 'Nijmegen', 5.86388, 51.84738), p('nijm-molen', 'Molenstraat', 'Nijmegen', 5.86241, 51.84438), p('nijm-waalkade', 'Waalkade', 'Nijmegen', 5.86518, 51.84969), p('lent-laauwik', 'Laauwikstraat', 'Lent', 5.86882, 51.86505), p('nijm-singel', 'Prins Mauritssingel', 'Nijmegen', 5.85902, 51.88317),
  p('velp-hoofd', 'Hoofdstraat', 'Velp', 5.97398, 51.99601), p('oosterbeek-utr', 'Utrechtseweg', 'Oosterbeek', 5.83454, 51.98785), p('zevenaar-markt', 'Markt', 'Zevenaar', 6.07541, 51.92633),
  p('a15-elst', 'A15', 'Elst', 5.82372, 51.89422), p('a15-valburg', 'A15', 'Valburg', 5.79272, 51.89965), p('a325-elst', 'A325', 'Elst', 5.8744, 51.91855), p('a50-heteren', 'A50', 'Heteren', 5.77011, 51.92684),
  p('post-elst', 'Industrieweg Oost', 'Elst', 5.8604, 51.91158, 'post'), p('post-bemmel', 'Dorpsstraat', 'Bemmel', 5.8991, 51.8918, 'post'), p('post-zetten', 'Hoofdstraat', 'Zetten', 5.7132, 51.9309, 'post'), p('post-arnhem', 'Beekstraat', 'Arnhem', 5.91199, 51.98037, 'post'), p('post-nijmegen', 'Stieltjesstraat', 'Nijmegen', 5.85496, 51.84504, 'post'), p('post-velp', 'Hoofdstraat', 'Velp', 5.9715, 51.9954, 'post'), p('post-zevenaar', 'Markt', 'Zevenaar', 6.0741, 51.9268, 'post'),
  p('rijnstate', 'Wagnerlaan', 'Arnhem', 5.90933, 51.99896, 'ziekenhuis'), p('radboud', 'Geert Grooteplein Zuid', 'Nijmegen', 5.86321, 51.82366, 'ziekenhuis'), p('cwz', 'Weg door Jonkerbos', 'Nijmegen', 5.82885, 51.81746, 'ziekenhuis'),
];
const OP_ID = new Map(PLEKKEN.map((x) => [x.id, x]));
export const plek = (id: string): Plek => { const x = OP_ID.get(id); if (!x) throw new Error(`Onbekende plek ${id}`); return x; };
export const kentPlek = (id: string | null): id is string => id !== null && OP_ID.has(id);
export const ADRESSEN = PLEKKEN.filter((x) => x.soort === 'adres');
export const ZIEKENHUIZEN = PLEKKEN.filter((x) => x.soort === 'ziekenhuis');
export const ZIEKENHUISNAAM: Record<string, string> = { rijnstate: 'Rijnstate', radboud: 'Radboudumc', cwz: 'CWZ' };

export function afstandM(a: LL, b: LL): number {
  const k = Math.cos(((a[1] + b[1]) * Math.PI) / 360);
  return Math.hypot((b[0] - a[0]) * k, b[1] - a[1]) * 111320;
}
