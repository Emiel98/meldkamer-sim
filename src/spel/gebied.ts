import { vloot } from './eenheden';

/** Vaste plaatsen in het spel. Straten en liggingen zijn echt (PDOK Locatieserver), de huisnummers bestaan niet. */
export type LL = [lon: number, lat: number];
export interface Plek { id: string; straat: string; plaats: string; ll: LL; soort: 'adres' | 'post' | 'ziekenhuis' | 'gevangenis'; /** naam van een ziekenhuis, post of gevangenis */ naam?: string; /** een politiebureau, waar verdachten in de cel kunnen */ politie?: true }

const p = (id: string, straat: string, plaats: string, lon: number, lat: number, soort: Plek['soort'] = 'adres', naam?: string): Plek => ({ id, straat, plaats, ll: [lon, lat], soort, ...(naam ? { naam } : {}) });

export const PLEKKEN: Plek[] = [
  p('elst-dorp', 'Dorpsstraat', 'Elst', 5.84635, 51.91867), p('elst-valburg', 'Valburgseweg', 'Elst', 5.81885, 51.91812), p('elst-aam', 'Nieuwe Aamsestraat', 'Elst', 5.86662, 51.91531),
  p('bemmel-dorp', 'Dorpsstraat', 'Bemmel', 5.89796, 51.89119), p('huissen-lang', 'Langestraat', 'Huissen', 5.94223, 51.93852), p('zetten-hoofd', 'Hoofdstraat', 'Zetten', 5.7114, 51.93122),
  p('arnhem-koren', 'Korenmarkt', 'Arnhem', 5.90445, 51.98244), p('arnhem-station', 'Stationsplein', 'Arnhem', 5.90117, 51.98354), p('arnhem-rijnkade', 'Rijnkade', 'Arnhem', 5.90553, 51.9778), p('arnhem-steen', 'Steenstraat', 'Arnhem', 5.9186, 51.98421), p('arnhem-kronen', 'Kronenburgpassage', 'Arnhem', 5.89641, 51.95931),
  p('nijm-markt', 'Grote Markt', 'Nijmegen', 5.86388, 51.84738), p('nijm-molen', 'Molenstraat', 'Nijmegen', 5.86241, 51.84438), p('nijm-waalkade', 'Waalkade', 'Nijmegen', 5.86518, 51.84969), p('lent-laauwik', 'Laauwikstraat', 'Lent', 5.86882, 51.86505), p('nijm-singel', 'Prins Mauritssingel', 'Nijmegen', 5.85902, 51.88317),
  p('velp-hoofd', 'Hoofdstraat', 'Velp', 5.97398, 51.99601), p('oosterbeek-utr', 'Utrechtseweg', 'Oosterbeek', 5.83454, 51.98785), p('zevenaar-markt', 'Markt', 'Zevenaar', 6.07541, 51.92633),
  p('a15-elst', 'A15', 'Elst', 5.82372, 51.89422), p('a15-valburg', 'A15', 'Valburg', 5.79272, 51.89965), p('a325-elst', 'A325', 'Elst', 5.8744, 51.91855), p('a50-heteren', 'A50', 'Heteren', 5.77011, 51.92684),
  p('arnhem-velper', 'Velperweg', 'Arnhem', 5.93627, 51.98933), p('arnhem-apeld', 'Apeldoornseweg', 'Arnhem', 5.92721, 52.02603), p('arnhem-huis', 'Huissensestraat', 'Arnhem', 5.91819, 51.96327), p('arnhem-witt', 'Johan de Wittlaan', 'Arnhem', 5.92963, 51.97921),
  p('nijm-graaf', 'Graafseweg', 'Nijmegen', 5.83418, 51.8324), p('nijm-hatert', 'Hatertseweg', 'Nijmegen', 5.83771, 51.8148), p('nijm-weurt', 'Weurtseweg', 'Nijmegen', 5.84096, 51.85311),
  p('elst-zuid', 'Rijksweg-Zuid', 'Elst', 5.84014, 51.90769), p('huissen-kar', 'Karstraat', 'Huissen', 5.92713, 51.91777), p('bemmel-kink', 'Kinkelenburglaan', 'Bemmel', 5.89628, 51.88995), p('duiven-rijks', 'Rijksweg', 'Duiven', 6.01111, 51.95325), p('westerv-dorp', 'Dorpstraat', 'Westervoort', 5.96683, 51.96351), p('heteren-dorp', 'Dorpsstraat', 'Heteren', 5.76069, 51.96045), p('wijchen-oost', 'Oosterweg', 'Wijchen', 5.74168, 51.80049),
  p('post-volkel', 'Zeelandsedijk', 'Volkel', 5.67317, 51.65119, 'post', 'Post Volkel'),
  p('post-elst', 'Industrieweg Oost', 'Elst', 5.8604, 51.91158, 'post', 'Post Elst'), p('post-bemmel', 'Dorpsstraat', 'Bemmel', 5.8991, 51.8918, 'post', 'Post Bemmel'), p('post-zetten', 'Hoofdstraat', 'Zetten', 5.7132, 51.9309, 'post', 'Post Zetten'), p('post-arnhem', 'Beekstraat', 'Arnhem', 5.91199, 51.98037, 'post', 'Post Arnhem'), p('post-nijmegen', 'Stieltjesstraat', 'Nijmegen', 5.85496, 51.84504, 'post', 'Post Nijmegen'), p('post-velp', 'Hoofdstraat', 'Velp', 5.9715, 51.9954, 'post', 'Post Velp'), p('post-zevenaar', 'Markt', 'Zevenaar', 6.0741, 51.9268, 'post', 'Post Zevenaar'),
  { ...p('bureau-arnhem', 'Beekstraat', 'Arnhem', 5.9123, 51.9806, 'post', 'Politiebureau Arnhem'), politie: true }, { ...p('bureau-nijmegen', 'Stieltjesstraat', 'Nijmegen', 5.8553, 51.8448, 'post', 'Politiebureau Nijmegen'), politie: true }, p('pi-arnhem', 'Ingenieur Molsweg', 'Arnhem', 5.92655, 51.96059, 'gevangenis', 'Gevangenis Arnhem'),
  p('rijnstate', 'Wagnerlaan', 'Arnhem', 5.90933, 51.99896, 'ziekenhuis', 'Rijnstate'), p('radboud', 'Geert Grooteplein Zuid', 'Nijmegen', 5.86321, 51.82366, 'ziekenhuis', 'Radboudumc'), p('cwz', 'Weg door Jonkerbos', 'Nijmegen', 5.82885, 51.81746, 'ziekenhuis', 'CWZ'),
];
/** Plaatsen van de meldkamer waarin je nu speelt. Een eigen meldkamer brengt zijn eigen plaatsen mee. */
let nu: Plek[] = PLEKKEN, opId = new Map(PLEKKEN.map((x) => [x.id, x]));
export const zetPlekken = (l: Plek[] | undefined): void => { nu = l?.length ? l : PLEKKEN; opId = new Map(nu.map((x) => [x.id, x])); };
export const plekken = (): Plek[] => nu;
export const plek = (id: string): Plek => { const x = opId.get(id); if (!x) throw new Error(`Onbekende plek ${id}`); return x; };
export const kentPlek = (id: string | null): id is string => id !== null && opId.has(id);
export const adressen = (): Plek[] => nu.filter((x) => x.soort === 'adres');
export const ziekenhuizen = (): Plek[] => nu.filter((x) => x.soort === 'ziekenhuis');
/** Politiebureaus met een cel. In een eigen meldkamer zonder bureau telt elke post waar politie staat. */
export const bureaus = (): Plek[] => { const l = nu.filter((x) => x.politie); return l.length ? l : nu.filter((x) => x.soort === 'post' && vloot().some((v) => v.dienst === 'po' && v.thuis === x.id)); };
export const gevangenissen = (): Plek[] => nu.filter((x) => x.soort === 'gevangenis');
export const plekNaam = (id: string): string => { const x = plek(id); return x.naam ?? `${x.straat}, ${x.plaats}`; };

export function afstandM(a: LL, b: LL): number {
  const k = Math.cos(((a[1] + b[1]) * Math.PI) / 360);
  return Math.hypot((b[0] - a[0]) * k, b[1] - a[1]) * 111320;
}
