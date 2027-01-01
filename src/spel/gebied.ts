import { vloot } from './eenheden';

/** Vaste plaatsen in het spel. Straten, liggingen en huisnummers zijn echt (PDOK Locatieserver). Wat er gebeurt, is verzonnen. */
export type LL = [lon: number, lat: number];
export const AARD = {
  water: 'Water',
  natuur: 'Bos en natuur',
  sport: 'Sport en park',
  camping: 'Camping en vakantiepark',
  luchthaven: 'Luchthaven',
  grens: 'Grensovergang',
  defensie: 'Defensieterrein',
  haven: 'Zeehaven',
  trein: 'Station',
  bewaking: 'Bewaakt gebouw',
  strand: 'Strand of oever',
  zee: 'Open water',
} as const;
export type Aard = keyof typeof AARD;
/** Hier werkt de marechaussee. Is zo'n plek er niet, dan komt de melding ook niet: op een straat klopt hij niet. */
export const KMAARD: readonly Aard[] = ['luchthaven', 'grens', 'defensie', 'haven', 'trein', 'bewaking'];
/** Zonder zo'n plek komt de melding niet: op een straat klopt hij niet. */
export const VASTEAARD: readonly Aard[] = [...KMAARD, 'strand', 'zee'];
export const isAard = (v: unknown): v is Aard => typeof v === 'string' && Object.hasOwn(AARD, v);
export interface Plek {
  id: string;
  straat: string;
  plaats: string;
  ll: LL;
  soort: 'adres' | 'post' | 'ziekenhuis' | 'gevangenis';
  /** geen straat, maar water, natuur, een sportterrein, een luchthaven of iets anders met een eigen naam */ aard?: Aard;
  /** naam van een ziekenhuis, post of gevangenis */ naam?: string;
  /** een politiebureau, waar verdachten in de cel kunnen */ politie?: true;
  /** een kazerne van de marechaussee */ kmar?: true;
  /** cellen erbij, door een uitbreiding van het bureau */ cellen?: number;
  /** een ziekenhuis waar dit korps mee samenwerkt */ partner?: true;
  /** echte huisnummers op of vlak bij deze plek */ nrs?: string[];
  /** tijdens de dienst opgezocht door de speler; hier komt nooit vanzelf een melding */ bij?: true;
}

const p = (
  id: string,
  straat: string,
  plaats: string,
  lon: number,
  lat: number,
  soort: Plek['soort'] = 'adres',
  naam?: string,
): Plek => ({ id, straat, plaats, ll: [lon, lat], soort, ...(naam ? { naam } : {}) });

const b = (id: string, naam: string, plaats: string, lon: number, lat: number, aard: Aard): Plek => ({
  ...p(id, naam, plaats, lon, lat),
  aard,
});
export const PLEKKEN: Plek[] = [
  p('elst-dorp', 'Dorpsstraat', 'Elst', 5.84635, 51.91867),
  p('elst-valburg', 'Valburgseweg', 'Elst', 5.81885, 51.91812),
  p('elst-aam', 'Nieuwe Aamsestraat', 'Elst', 5.86662, 51.91531),
  p('bemmel-dorp', 'Dorpsstraat', 'Bemmel', 5.89796, 51.89119),
  p('huissen-lang', 'Langestraat', 'Huissen', 5.94223, 51.93852),
  p('zetten-hoofd', 'Hoofdstraat', 'Zetten', 5.7114, 51.93122),
  p('arnhem-koren', 'Korenmarkt', 'Arnhem', 5.90445, 51.98244),
  p('arnhem-station', 'Stationsplein', 'Arnhem', 5.90117, 51.98354),
  p('arnhem-rijnkade', 'Rijnkade', 'Arnhem', 5.90553, 51.9778),
  p('arnhem-steen', 'Steenstraat', 'Arnhem', 5.9186, 51.98421),
  p('arnhem-kronen', 'Kronenburgpassage', 'Arnhem', 5.89641, 51.95931),
  p('nijm-markt', 'Grote Markt', 'Nijmegen', 5.86388, 51.84738),
  p('nijm-molen', 'Molenstraat', 'Nijmegen', 5.86241, 51.84438),
  p('nijm-waalkade', 'Waalkade', 'Nijmegen', 5.86518, 51.84969),
  p('lent-laauwik', 'Laauwikstraat', 'Lent', 5.86882, 51.86505),
  p('nijm-singel', 'Prins Mauritssingel', 'Nijmegen', 5.85902, 51.88317),
  p('velp-hoofd', 'Hoofdstraat', 'Velp', 5.97398, 51.99601),
  p('oosterbeek-utr', 'Utrechtseweg', 'Oosterbeek', 5.83454, 51.98785),
  p('zevenaar-markt', 'Markt', 'Zevenaar', 6.07541, 51.92633),
  p('a15-elst', 'A15', 'Elst', 5.82372, 51.89422),
  p('a15-valburg', 'A15', 'Valburg', 5.79272, 51.89965),
  p('a325-elst', 'A325', 'Elst', 5.8744, 51.91855),
  p('a50-heteren', 'A50', 'Heteren', 5.77011, 51.92684),
  p('arnhem-velper', 'Velperweg', 'Arnhem', 5.93627, 51.98933),
  p('arnhem-apeld', 'Apeldoornseweg', 'Arnhem', 5.92721, 52.02603),
  p('arnhem-huis', 'Huissensestraat', 'Arnhem', 5.91819, 51.96327),
  p('arnhem-witt', 'Johan de Wittlaan', 'Arnhem', 5.92963, 51.97921),
  p('nijm-graaf', 'Graafseweg', 'Nijmegen', 5.83418, 51.8324),
  p('nijm-hatert', 'Hatertseweg', 'Nijmegen', 5.83771, 51.8148),
  p('nijm-weurt', 'Weurtseweg', 'Nijmegen', 5.84096, 51.85311),
  p('elst-zuid', 'Rijksweg-Zuid', 'Elst', 5.84014, 51.90769),
  p('huissen-kar', 'Karstraat', 'Huissen', 5.92713, 51.91777),
  p('bemmel-kink', 'Kinkelenburglaan', 'Bemmel', 5.89628, 51.88995),
  p('duiven-rijks', 'Rijksweg', 'Duiven', 6.01111, 51.95325),
  p('westerv-dorp', 'Dorpstraat', 'Westervoort', 5.96683, 51.96351),
  p('heteren-dorp', 'Dorpsstraat', 'Heteren', 5.76069, 51.96045),
  p('wijchen-oost', 'Oosterweg', 'Wijchen', 5.74168, 51.80049),
  b('water-rijkers', 'Rijkerswoerdse Plassen', 'Arnhem', 5.85794, 51.93668, 'water'),
  b('natuur-kamp', 'Nieuwe Kamp', 'Arnhem', 5.9406, 52.01482, 'natuur'),
  p('post-volkel', 'Zeelandsedijk', 'Volkel', 5.67317, 51.65119, 'post', 'Post Volkel'),
  p('post-elst', 'Industrieweg Oost', 'Elst', 5.8604, 51.91158, 'post', 'Post Elst'),
  p('post-bemmel', 'Dorpsstraat', 'Bemmel', 5.8991, 51.8918, 'post', 'Post Bemmel'),
  p('post-zetten', 'Hoofdstraat', 'Zetten', 5.7132, 51.9309, 'post', 'Post Zetten'),
  p('post-arnhem', 'Beekstraat', 'Arnhem', 5.91199, 51.98037, 'post', 'Post Arnhem'),
  p('post-nijmegen', 'Stieltjesstraat', 'Nijmegen', 5.85496, 51.84504, 'post', 'Post Nijmegen'),
  p('post-velp', 'Hoofdstraat', 'Velp', 5.9715, 51.9954, 'post', 'Post Velp'),
  p('post-zevenaar', 'Markt', 'Zevenaar', 6.0741, 51.9268, 'post', 'Post Zevenaar'),
  { ...p('bureau-arnhem', 'Beekstraat', 'Arnhem', 5.9123, 51.9806, 'post', 'Politiebureau Arnhem'), politie: true },
  {
    ...p('bureau-nijmegen', 'Stieltjesstraat', 'Nijmegen', 5.8553, 51.8448, 'post', 'Politiebureau Nijmegen'),
    politie: true,
  },
  p('pi-arnhem', 'Ingenieur Molsweg', 'Arnhem', 5.92655, 51.96059, 'gevangenis', 'Gevangenis Arnhem'),
  p('rijnstate', 'Wagnerlaan', 'Arnhem', 5.90933, 51.99896, 'ziekenhuis', 'Rijnstate'),
  p('radboud', 'Geert Grooteplein Zuid', 'Nijmegen', 5.86321, 51.82366, 'ziekenhuis', 'Radboudumc'),
  p('cwz', 'Weg door Jonkerbos', 'Nijmegen', 5.82885, 51.81746, 'ziekenhuis', 'CWZ'),
];
/** Echte huisnummers, het dichtst bij de plek eerst. */
const NRS: Record<string, string> = {
  'elst-dorp': '55 38 53 40 57 59 42 51',
  'elst-valburg': '96 94 131 129 133 92 135 98',
  'elst-aam': '84 82 80 78 76 74 86 72',
  'bemmel-dorp': '56 45 47 49 52 41 58 37',
  'huissen-lang': '27 48 50 29 44 52 31 42',
  'zetten-hoofd': '68 66 70 21 64 72 62 74',
  'arnhem-koren': '27 42 29 26 35 36 37 28',
  'arnhem-station': '13 12 14 11 16 10 18 8',
  'arnhem-rijnkade': '50 49 51 52 53 54 55 56',
  'arnhem-steen': '85 66 64 83 87 68 62 60',
  'arnhem-kronen': '64 92 101 60 90 58 94 88',
  'nijm-markt': '4 5 32 34 35 31 36 3',
  'nijm-molen': '82 84 78 76 47 49 51 45',
  'nijm-waalkade': '18 17 19 26 34 22 24 30',
  'lent-laauwik': '54 31 52 33 58 35 29 60',
  'velp-hoofd': '106 112 126 110 140 124 154 138',
  'oosterbeek-utr': '226 230 179 181 185 220 187 173',
  'zevenaar-markt': '61 8 63 4 59 57 65 55',
  'arnhem-velper': '97 100 99 102 98 95 104 93',
  'arnhem-apeld': '450 440 408 410',
  'arnhem-huis': '204 206 202 200 198 208 196 210',
  'arnhem-witt': '202 205 207 209 203 201 200 197',
  'nijm-graaf': '387 393 385 397 294 399 292 401',
  'nijm-hatert': '404 513 511 509 507 505 400 503',
  'nijm-weurt': '245 243 241 239 237 235 310 308',
  'elst-zuid': '27 25 82 29 31 33 23 21',
  'huissen-kar': '64 62 79 60 87 68 66 85',
  'bemmel-kink': '4 1 2 10 8 6 16 14',
  'duiven-rijks': '5 7 9 13 17 6 4 19',
  'westerv-dorp': '65 63 80 78 82 76 69 61',
  'heteren-dorp': '12 14 25 16 27 23 18 20',
  'wijchen-oost': '154 172 150 144 186 188 140 190',
};
for (const x of PLEKKEN) if (NRS[x.id]) x.nrs = NRS[x.id].split(' ');
/** Plaatsen van de meldkamer waarin je nu speelt. Een eigen meldkamer brengt zijn eigen plaatsen mee. */
let nu: Plek[] = PLEKKEN,
  opId = new Map(PLEKKEN.map((x) => [x.id, x]));
/** Een zelf gekozen punt op de kaart, voor een surveillanceroute. De plaats zit in de naam, dus elk toestel en de server kennen hem. */
const PUNT = /^rp:(\d\.\d{5}):(\d\d\.\d{5})$/,
  punten = new Map<string, Plek>();
export const puntId = (ll: LL): string => `rp:${ll[0].toFixed(5)}:${ll[1].toFixed(5)}`;
export function puntPlek(id: string): Plek | undefined {
  const m = PUNT.exec(id),
    ll: LL | null = m && [Number(m[1]), Number(m[2])];
  if (!ll || ll[0] < 3 || ll[0] > 7.4 || ll[1] < 50.6 || ll[1] > 53.8) return undefined;
  return { id, straat: 'Punt op de kaart', plaats: '', ll, soort: 'adres', bij: true };
}
/** Hetzelfde punt, met de naam van de straat die er het dichtst bij ligt. */
function kaartpunt(id: string): Plek | undefined {
  const al = punten.get(id),
    p = al ?? puntPlek(id);
  if (!p || al) return p;
  let d = Infinity;
  for (const x of adressen()) {
    const q = afstandM(x.ll, p.ll);
    if (q < d) {
      d = q;
      p.straat = x.straat;
      p.plaats = x.plaats;
    }
  }
  punten.set(id, p);
  return p;
}
export const zetPlekken = (l: Plek[] | undefined): void => {
  nu = l?.length ? l : PLEKKEN;
  opId = new Map(nu.map((x) => [x.id, x]));
  punten.clear();
};
export const plekken = (): Plek[] => nu;
export const plek = (id: string): Plek => {
  const x = opId.get(id) ?? kaartpunt(id);
  if (!x) throw new Error(`Onbekende plek ${id}`);
  return x;
};
export const kentPlek = (id: string | null): id is string => id !== null && opId.has(id);
/** Straten en wegen. Water, natuur, sport en campings horen hier niet bij; die vraag je met `buiten()`. */
export const adressen = (): Plek[] => nu.filter((x) => x.soort === 'adres' && !x.aard && !x.bij);
export const buiten = (a?: Aard): Plek[] => nu.filter((x) => x.soort === 'adres' && !!x.aard && (!a || x.aard === a));
export const ziekenhuizen = (): Plek[] => nu.filter((x) => x.soort === 'ziekenhuis');
/** Politiebureaus met een cel. In een eigen meldkamer zonder bureau telt elke post waar politie staat. */
export const bureaus = (): Plek[] => {
  const l = nu.filter((x) => x.politie);
  return l.length
    ? l
    : nu.filter((x) => x.soort === 'post' && vloot().some((v) => v.dienst === 'po' && v.thuis === x.id));
};
export const gevangenissen = (): Plek[] => nu.filter((x) => x.soort === 'gevangenis');
export const plekNaam = (id: string): string => {
  const x = plek(id);
  return x.naam ?? `${x.straat}, ${x.plaats}`;
};

/** Een gewoon huisnummer, zonder letter of toevoeging. */
export const isNr = (v: unknown): v is string => typeof v === 'string' && /^[1-9]\d{0,4}$/.test(v);
export function afstandM(a: LL, b: LL): number {
  const k = Math.cos(((a[1] + b[1]) * Math.PI) / 360);
  return Math.hypot((b[0] - a[0]) * k, b[1] - a[1]) * 111320;
}
