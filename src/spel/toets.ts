import type { Dienst } from './eenheden';
import type { Standkleur } from './stand';

/**
 * Alleen soorten en kleine hulpjes, want de telefoon laadt dit bestand en niet het hele spel.
 * Het bedieningspaneel op een gekoppelde telefoon of tablet. De pc maakt van de dienst een paar bladen met knoppen en
 * stuurt alleen wat er in beeld staat. De telefoon stuurt alleen terug welke knop is ingedrukt; wat die doet, weet de pc.
 */
export type BladId = 'bel' | 'vraag' | 'inzet' | 'porto' | 'meer';
export const BLADEN: [BladId, string][] = [
  ['bel', 'Bellen'],
  ['vraag', 'Vragen'],
  ['inzet', 'Inzet'],
  ['porto', 'Porto'],
  ['meer', 'Meer'],
];
export type Vlak = 'gewoon' | 'groen' | 'rood' | 'klaar' | 'blauw' | 'amber' | 'uit';
export type Lamp = Dienst | 'km' | Standkleur | 'groen';
export type Beeldje =
  | 'bel'
  | 'op'
  | 'plek'
  | 'vraag'
  | 'zeg'
  | 'lijst'
  | 'plus'
  | 'pauze'
  | 'speel'
  | 'kaart'
  | 'wagen'
  | 'zorg'
  | 'alarm'
  | 'ok'
  | 'porto'
  | 'klok'
  | 'oog'
  | 'geluid'
  | 'stil'
  | 'terug'
  | 'leeg'
  | 'verder'
  | 'gebouw'
  | 'mens'
  | 'mensen'
  | 'adem'
  | 'hart'
  | 'vuur'
  | 'schild'
  | 'zon';
export interface Toets {
  /** wat de telefoon terugstuurt */ id: string;
  t: string;
  /** kleine regel eronder */ s?: string;
  i?: Beeldje;
  /** groot getal of teken in plaats van een icoon */ c?: string;
  k?: Vlak;
  lamp?: Lamp;
  /** breedte, van de vier */ b?: 2 | 3 | 4;
  h?: 2 | 3;
  /** begint op een nieuwe rij */ rij?: true;
  /** blad dat de telefoon hierna laat zien */ ga?: BladId;
  /** opent op de telefoon meteen het typveld; de waarde gaat met de tekst mee terug */ typ?: string;
  uit?: true;
}
export interface Blad {
  kop: string;
  toon: 'rustig' | 'gaat' | 'let' | 'goed';
  /** loopt sinds; op de telefoon een tijd in milliseconden */ sinds?: number;
  groot: string;
  klein?: string;
  /** hier typt iemand; `l` is dan wat er gevonden is */ typ?: string;
  l: Toets[];
}
export interface Dek {
  v: 1;
  /** het blad dat nu het meest nodig is */ nu: BladId;
  tel: Partial<Record<BladId, number>>;
  /** open incidenten, voor een breed scherm */ inc: Toets[];
  b: Record<BladId, Blad>;
}
/** De code om te koppelen: acht tekens, zonder letters die op elkaar lijken. */
export const keurKoppelcode = (v: unknown): string => {
  const c = typeof v === 'string' ? v.toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
  return /^[A-HJ-NP-Z2-9]{8}$/.test(c) ? c : '';
};
/** Wat iemand op de telefoon typt om een soort te zoeken. */
export interface Getypt {
  t: 'typ';
  bij: string;
  tekst: string;
}
export const MAXGETYPT = 40;
/** Berichten tussen pc, server en telefoon. */
export interface Paneeltoestel {
  id: string;
  naam: string;
  sinds: number;
  /** nu verbonden */ aan: boolean;
}
export type VanPc =
  { t: 'dek'; d: Dek | null; /** waarom er geen knoppen zijn */ w?: string } | { t: 'code' } | { t: 'weg'; id: string };
export type NaarPc =
  | { t: 'toestellen'; l: Paneeltoestel[]; /** er kwam er net een bij, of hij vraagt om het hele beeld */ vers?: true }
  | { t: 'druk'; id: string }
  | Getypt
  | { t: 'code'; code: string; tot: number }
  | { t: 'fout'; tekst: string };
export type NaarPaneel = { t: 'pc'; aan: boolean } | { t: 'dek'; d: Dek | null; w?: string };
export type VanPaneel = { t: 'druk'; id: string } | Getypt;
/** Hoeveel rijen van vier de knoppen nodig hebben, zoals een browser ze plaatst. */
export function rijen(l: Pick<Toets, 'b' | 'h' | 'rij'>[]): number {
  const vol: boolean[][] = [];
  let r = 0,
    c = 0,
    max = 0;
  const vrijOp = (y: number, x: number, b: number, h: number): boolean => {
    for (let a = y; a < y + h; a++) for (let q = x; q < x + b; q++) if (vol[a]?.[q]) return false;
    return true;
  };
  for (const { b = 1, h = 1, rij } of l) {
    if (rij && c) {
      c = 0;
      r++;
    }
    while (c + b > 4 || !vrijOp(r, c, b, h)) {
      c++;
      if (c + b > 4) {
        c = 0;
        r++;
      }
    }
    for (let a = r; a < r + h; a++) for (let q = c; q < c + b; q++) (vol[a] ??= [])[q] = true;
    max = Math.max(max, r + h);
    c += b;
  }
  return max;
}
