import type { Rol } from './eenheden';

/** Een andere uitvoering van een voertuig. Hij telt bij een melding als zijn gewone soort (`rol`), maar heeft een eigen tank, ploeg, prijs en tijd. De sleutels staan in opgeslagen korpsen en diensten; nooit wijzigen. */
export type Uitvoering = 'SI' | 'TT' | 'NB' | 'CT' | 'AL' | 'WB' | 'SL' | 'DP';
export interface Uitvoerdata {
  rol: Rol;
  naam: string;
  /** voor het roepnummer */ kort: string;
  uitleg: string;
  prijs: number;
  /** liters in de tank */ water: number;
  /** zoveel procent meer water op de plek */ meer: number;
  /** zoveel mensen moeten erop */ bemand: number;
  /** zoveel mensen kunnen erop */ plek: number;
  /** seconden bij prioriteit 1 */ uitruk: number;
}
export const UITVOERING: Record<Uitvoering, Uitvoerdata> = {
  SI: {
    rol: 'TS',
    naam: 'Snelle blusauto',
    kort: 'SI',
    uitleg: 'Klein en snel weg, met weinig water.',
    prijs: 12000,
    water: 500,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 60,
  },
  TT: {
    rol: 'TS',
    naam: 'Terreinspuit',
    kort: 'TST',
    uitleg: 'Een tankautospuit met een grotere tank.',
    prijs: 26000,
    water: 3000,
    meer: 0,
    bemand: 4,
    plek: 6,
    uitruk: 90,
  },
  NB: {
    rol: 'TS',
    naam: 'Natuurbrandwagen',
    kort: 'NB',
    uitleg: 'Neemt veel water mee, handig bij een natuurbrand.',
    prijs: 32000,
    water: 4000,
    meer: 0,
    bemand: 4,
    plek: 6,
    uitruk: 90,
  },
  CT: {
    rol: 'TS',
    naam: 'Crashtender',
    kort: 'CT',
    uitleg: 'De grote blusser van een vliegveld.',
    prijs: 60000,
    water: 10000,
    meer: 0,
    bemand: 3,
    plek: 4,
    uitruk: 75,
  },
  AL: {
    rol: 'HW',
    naam: 'Autoladder',
    kort: 'AL',
    uitleg: 'Doet hetzelfde werk als een hoogwerker.',
    prijs: 28000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 90,
  },
  WB: {
    rol: 'WT',
    naam: 'Waterbak',
    kort: 'WB',
    uitleg: 'Een losse tank op een haakarmwagen.',
    prijs: 16000,
    water: 10000,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 130,
  },
  SL: {
    rol: 'WT',
    naam: 'Slangenwagen',
    kort: 'SL',
    uitleg: 'Heeft zelf geen water, maar haalt meer uit wat er is.',
    prijs: 14000,
    water: 0,
    meer: 15,
    bemand: 2,
    plek: 4,
    uitruk: 110,
  },
  DP: {
    rol: 'WT',
    naam: 'Dompelpomp',
    kort: 'DP',
    uitleg: 'Pompt water uit een sloot of vijver.',
    prijs: 17000,
    water: 0,
    meer: 25,
    bemand: 2,
    plek: 4,
    uitruk: 130,
  },
};
export const UITVOERINGEN = Object.keys(UITVOERING) as Uitvoering[];
export const isUitvoering = (v: unknown): v is Uitvoering => typeof v === 'string' && Object.hasOwn(UITVOERING, v);
/** De uitvoeringen die bij deze soort horen. */
export const uitvoeringenVan = (r: Rol): Uitvoering[] => UITVOERINGEN.filter((u) => UITVOERING[u].rol === r);
