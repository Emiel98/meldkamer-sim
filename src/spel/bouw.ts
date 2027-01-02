import type { Vast } from './eenheden';
import type { Postsoort } from './nederland';
import type { Pluskey } from './plus';
import { plus } from './regels';

/**
 * Posten uitbreiden. Een post begint klein en groeit in trappen: meer plek voor voertuigen, en een voordeel dat bij de post past.
 * Alles hier is zuiver rekenwerk; kopen en bouwen doet `korps.ts`.
 */

/** Wat je kunt bouwen. De sleutels staan in opgeslagen korpsen; nooit wijzigen. */
export type Bouwdeel = 'stal' | 'cel' | 'uitruk' | 'beurt' | 'zorg' | 'werk';
export const BOUWDELEN: Bouwdeel[] = ['stal', 'cel', 'uitruk', 'beurt', 'zorg', 'werk'];
export const isBouwdeel = (v: unknown): v is Bouwdeel => BOUWDELEN.includes(v as Bouwdeel);
/** Welke onderdelen er bij een soort post horen, en hoe ze daar heten. */
export const BOUWBIJ: Record<Postsoort, Partial<Record<Bouwdeel, string>>> = {
  po: { stal: 'Garage', cel: 'Cellen' },
  br: { stal: 'Stalling', uitruk: 'Uitrukhal', beurt: 'Werkplaats' },
  am: { stal: 'Garage', uitruk: 'Uitrukruimte', zorg: 'Voorraadruimte' },
  he: { uitruk: 'Startplek', beurt: 'Onderhoudshangar' },
  km: { stal: 'Garage', cel: 'Cellen', uitruk: 'Uitrukruimte' },
  rw: { stal: 'Loods', werk: 'Materieelopslag', beurt: 'Werkplaats' },
  rd: { stal: 'Boothuis', uitruk: 'Botenhelling', beurt: 'Werkplaats' },
  df: { stal: 'Garage', werk: 'Materieelopslag', uitruk: 'Uitrukruimte' },
};
export interface Bouwplaats {
  deel: Bouwdeel;
  start: number;
  klaar: number;
}
/** Wat er op een post is gebouwd: per onderdeel hoeveel trappen, en waar ze nu mee bezig zijn. */
export type Bouwstand = Partial<Record<Bouwdeel, number>> & { bezig?: Bouwplaats };
type Bouwsel = { bouw?: Record<string, Bouwstand> };

/** Hoeveel trappen er van dit onderdeel staan. Staat uitbreiden uit, dan telt er niets. */
export const trap = (k: Bouwsel, post: string, d: Bouwdeel): number =>
  plus().bouwAan ? (k.bouw?.[post]?.[d] ?? 0) : 0;
export const trapMax = (d: Bouwdeel): number => (d === 'stal' ? plus().stalMax : plus().bouwMax);
/** Kan dit onderdeel op deze soort post komen? Zonder volle cellen heeft een celblok geen zin. */
export const kanDeel = (p: Postsoort, d: Bouwdeel): boolean =>
  !!plus().bouwAan && !!BOUWBIJ[p]?.[d] && (d !== 'cel' || !!plus().celAan);
export const delenBij = (p: Postsoort): Bouwdeel[] => BOUWDELEN.filter((d) => kanDeel(p, d));
/** Zoveel voertuigen passen er op deze post. Zonder stalling bij deze soort post is er geen grens. */
export const postPlek = (k: Bouwsel, post: string, p: Postsoort): number =>
  kanDeel(p, 'stal') ? plus().postPlek + trap(k, post, 'stal') * plus().stalPlek : Infinity;

const EFFECT: Record<Exclude<Bouwdeel, 'stal' | 'cel'>, Pluskey> = {
  uitruk: 'bouwSnel',
  beurt: 'bouwBeurt',
  zorg: 'bouwZorg',
  werk: 'bouwWerk',
};
/** Hoeveel procent een onderdeel scheelt. Een vijfde blijft altijd over. */
export const procentVan = (d: keyof typeof EFFECT, n: number): number => Math.min(80, plus()[EFFECT[d]] * n);
/** Waarom het iets scheelt, voor wie het nog niet heeft gebouwd. */
export const BOUWUITLEG: Record<Bouwdeel, string> = {
  stal: 'Meer ruimte om voertuigen neer te zetten.',
  cel: 'Hier zitten verdachten vast. Met meer cellen is je bureau minder snel vol.',
  uitruk: 'Mensen en voertuigen staan hier klaar om meteen weg te gaan.',
  beurt: 'Je eigen monteurs doen hier het onderhoud.',
  zorg: 'Volle tassen met verband en medicijnen liggen hier klaar. De ploeg hoeft na een rit dan minder aan te vullen.',
  werk: 'Het juiste gereedschap ligt klaar en gaat meteen mee.',
};
/** Wat een onderdeel doet bij zoveel trappen, in een korte zin zonder punt. */
export function doetTekst(d: Bouwdeel, n: number): string {
  switch (d) {
    case 'stal':
      return `Plek voor ${plus().postPlek + n * plus().stalPlek} voertuigen`;
    case 'cel':
      return ((c) => (c === 1 ? 'Eén cel op dit bureau' : `${c} cellen op dit bureau`))(
        plus().celAantal + n * plus().celBij,
      );
    case 'uitruk':
      return n ? `Voertuigen vertrekken ${procentVan(d, n)}% sneller` : 'Voertuigen vertrekken sneller';
    case 'beurt':
      return n ? `Onderhoud kost ${procentVan(d, n)}% minder` : 'Onderhoud wordt goedkoper';
    case 'zorg':
      return n
        ? `Een ambulance is na een rit naar het ziekenhuis ${procentVan(d, n)}% sneller weer vrij`
        : 'Een ambulance is na een rit naar het ziekenhuis sneller weer vrij';
    case 'werk':
      return n ? `Werk ter plaatse gaat ${procentVan(d, n)}% sneller` : 'Werk ter plaatse gaat sneller';
  }
}
/** De prijs van de volgende trap, zonder korting. Elke trap is duurder dan de vorige. */
export const trapPrijs = (d: Bouwdeel, n: number): number =>
  Math.round(((d === 'stal' ? plus().stalPrijs : plus().bouwPrijs) * (100 + plus().bouwMeer * n)) / 1000) * 10;
/** De bouwtijd van de volgende trap, in minuten. */
export const trapTijd = (d: Bouwdeel, n: number): number =>
  Math.max(1, Math.round(((d === 'stal' ? plus().stalTijd : plus().bouwTijd) * (100 + plus().bouwLanger * n)) / 100));

/** Wat een voertuig in een dienst aan zijn post heeft, in procenten. */
export interface Bouwnut {
  snel?: number;
  zorg?: number;
  werk?: number;
}
export function bouwnut(k: Bouwsel, post: string): Bouwnut | undefined {
  const u: Bouwnut = {};
  for (const [d, naam] of [
    ['uitruk', 'snel'],
    ['zorg', 'zorg'],
    ['werk', 'werk'],
  ] as const) {
    const n = procentVan(d, trap(k, post, d));
    if (n) u[naam] = n;
  }
  return Object.keys(u).length ? u : undefined;
}
/** Extra cellen op dit bureau. */
export const celBij = (k: Bouwsel, post: string): number => trap(k, post, 'cel') * plus().celBij;
const maal = (procent = 0): number => 1 - Math.min(80, Math.max(0, procent)) / 100;
/** Seconden van alarm tot wegrijden, met wat de post scheelt. */
export const uitrukVast = (v: Pick<Vast, 'uitruk' | 'bouw'>): number =>
  v.bouw?.snel ? Math.max(5, Math.round(v.uitruk * maal(v.bouw.snel))) : v.uitruk;
/** Zo lang staat een ambulance nog bij het ziekenhuis, van 0 tot 1. */
export const zorgPostMaal = (v: Pick<Vast, 'bouw'>): number => maal(v.bouw?.zorg);
/** Zo lang duurt het werk nog, van 0 tot 1. Het beste voertuig ter plaatse telt. */
export const werkPostMaal = (l: Pick<Vast, 'bouw'>[]): number => Math.min(1, ...l.map((v) => maal(v.bouw?.werk)));
