import type { Eigen } from './diensten';
import type { Dienst, Rol } from './eenheden';
import type { Uitvoering } from './uitvoering';

/** Alle opleidingen en rangen. Los van `korps.ts`, zodat ook `plus.ts` ze kent. */
export type Spec =
  | 'verkeer'
  | 'hond'
  | 'ovdp'
  | 'hoogte'
  | 'hv'
  | 'duik'
  | 'ovdb'
  | 'solo'
  | 'ovdg'
  | 'mmt'
  | 'drone'
  | 'me'
  | 'at'
  | 'heli'
  | 'pomp'
  | 'boot'
  | 'paard'
  | 'schuim'
  | 'stof'
  | 'ic'
  | 'groot'
  | 'pers'
  | 'natuur'
  | 'blus'
  | 'sth'
  | 'usar'
  | 'zoekhond'
  | 'weg'
  | 'berg'
  | 'redding'
  | 'vaar'
  | 'sar'
  | 'eod'
  | 'eodhond'
  | 'eodduik'
  | Vakles;
/** Een vakopleiding is voor geen voertuig nodig. Hij maakt je mensen beter in hun werk, zie `vakles.ts`. */
export type Vakles = 'rij' | 'praat' | 'rea';
export interface Opleiding {
  naam: string;
  /** zo heet iemand die het kan */ titel: string;
  d: Dienst;
  /** elke dienst kan hem volgen */ alle?: true;
  prijs: number;
  /** seconden echte tijd */ duur: number;
  voor: Rol;
  /** alleen voor dit voertuig, en soms nog een paar andere. Niemand solliciteert ermee; je leidt zelf op */ zelf?: Uitvoering;
  /** alleen voor mensen van deze dienst, zie `diensten.ts` */ bij?: Exclude<Eigen, 'km'>;
}
const MIN = 60,
  UUR = 3600;
export const OPLEIDING: Record<Spec, Opleiding> = {
  verkeer: { naam: 'Verkeer op de snelweg', titel: 'Verkeersagent', d: 'po', prijs: 1500, duur: 30 * MIN, voor: 'VK' },
  hond: {
    naam: 'Werken met een politiehond',
    titel: 'Hondengeleider',
    d: 'po',
    prijs: 3000,
    duur: 90 * MIN,
    voor: 'HG',
  },
  ovdp: {
    naam: 'Officier van dienst politie',
    titel: 'Officier van dienst',
    d: 'po',
    prijs: 5000,
    duur: 2 * UUR,
    voor: 'OVDP',
  },
  drone: { naam: 'Vliegen met een drone', titel: 'Dronepiloot', d: 'po', prijs: 2000, duur: 45 * MIN, voor: 'NH' },
  hv: {
    naam: 'Technische hulpverlening',
    titel: 'Hulpverlener techniek',
    d: 'br',
    prijs: 1500,
    duur: 30 * MIN,
    voor: 'HV',
  },
  hoogte: { naam: 'Werken op hoogte', titel: 'Bediener hoogwerker', d: 'br', prijs: 2000, duur: 45 * MIN, voor: 'HW' },
  duik: { naam: 'Brandweerduiker', titel: 'Duiker', d: 'br', prijs: 3500, duur: 2 * UUR, voor: 'WO' },
  ovdb: {
    naam: 'Officier van dienst brandweer',
    titel: 'Officier van dienst',
    d: 'br',
    prijs: 5000,
    duur: 2 * UUR,
    voor: 'OVD',
  },
  solo: { naam: 'Alleen op pad', titel: 'Snelle hulpverlener', d: 'am', prijs: 2000, duur: 45 * MIN, voor: 'RR' },
  ovdg: {
    naam: 'Officier van dienst geneeskundig',
    titel: 'Officier van dienst',
    d: 'am',
    prijs: 5000,
    duur: 2 * UUR,
    voor: 'OVDG',
  },
  mmt: {
    naam: 'Medisch team traumahelikopter',
    titel: 'Arts traumahelikopter',
    d: 'am',
    prijs: 8000,
    duur: 3 * UUR,
    voor: 'MMT',
  },
  me: { naam: 'Mobiele Eenheid', titel: 'Agent Mobiele Eenheid', d: 'po', prijs: 1500, duur: 45 * MIN, voor: 'ME' },
  at: { naam: 'Arrestatieteam', titel: 'Lid arrestatieteam', d: 'po', prijs: 6000, duur: 3 * UUR, voor: 'AT' },
  heli: {
    naam: 'Vliegen met een politiehelikopter',
    titel: 'Vlieger politiehelikopter',
    d: 'po',
    prijs: 8000,
    duur: 3 * UUR,
    voor: 'HEP',
  },
  paard: { naam: 'Politie te paard', titel: 'Ruiter', d: 'po', prijs: 2500, duur: 1 * UUR, voor: 'ME' },
  pomp: { naam: 'Water over grote afstand', titel: 'Pompbediener', d: 'br', prijs: 1500, duur: 30 * MIN, voor: 'WT' },
  schuim: { naam: 'Blussen met schuim', titel: 'Schuimbediener', d: 'br', prijs: 1500, duur: 30 * MIN, voor: 'SB' },
  stof: { naam: 'Gevaarlijke stoffen', titel: 'Verkenner', d: 'br', prijs: 3000, duur: 90 * MIN, voor: 'GS' },
  boot: { naam: 'Varen met een reddingsboot', titel: 'Schipper', d: 'br', prijs: 2000, duur: 45 * MIN, voor: 'RB' },
  ic: {
    naam: 'Intensive care',
    titel: 'Verpleegkundige intensive care',
    d: 'am',
    prijs: 3500,
    duur: 90 * MIN,
    voor: 'AMB',
  },
  groot: {
    naam: 'Grote ongevallen',
    titel: 'Hulpverlener grote ongevallen',
    d: 'am',
    prijs: 2500,
    duur: 1 * UUR,
    voor: 'AMB',
  },
  pers: {
    naam: 'Voorlichting bij incidenten',
    titel: 'Voorlichter',
    d: 'br',
    prijs: 2000,
    duur: 45 * MIN,
    voor: 'HV',
    zelf: 'VL',
  },
  natuur: {
    naam: 'Natuurbrand bestrijden',
    titel: 'Bestrijder natuurbrand',
    d: 'br',
    prijs: 1500,
    duur: 45 * MIN,
    voor: 'HV',
    zelf: 'HC',
  },
  blus: {
    naam: 'Vliegen met een blushelikopter',
    titel: 'Vlieger blushelikopter',
    d: 'br',
    prijs: 8000,
    duur: 3 * UUR,
    voor: 'HV',
    zelf: 'BL',
  },
  sth: {
    naam: 'Technische redding',
    titel: 'Specialist technische redding',
    d: 'br',
    prijs: 3500,
    duur: 90 * MIN,
    voor: 'HV',
    zelf: 'TH',
  },
  usar: {
    naam: 'Zoeken en redden onder puin',
    titel: 'Redder USAR',
    d: 'br',
    prijs: 4000,
    duur: 2 * UUR,
    voor: 'HV',
    zelf: 'UV',
  },
  zoekhond: {
    naam: 'Zoeken met een reddingshond',
    titel: 'Hondengeleider USAR',
    d: 'br',
    prijs: 3000,
    duur: 90 * MIN,
    voor: 'HV',
    zelf: 'UH',
  },
  weg: {
    naam: 'Weginspecteur',
    titel: 'Weginspecteur',
    d: 'po',
    prijs: 1500,
    duur: 45 * MIN,
    voor: 'ME',
    zelf: 'WI',
    bij: 'rw',
  },
  berg: {
    naam: 'Voertuigen bergen',
    titel: 'Berger',
    d: 'po',
    prijs: 2000,
    duur: 1 * UUR,
    voor: 'ME',
    zelf: 'BV',
    bij: 'rw',
  },
  redding: {
    naam: 'Waterredding',
    titel: 'Redder op het water',
    d: 'br',
    prijs: 1500,
    duur: 45 * MIN,
    voor: 'HV',
    zelf: 'RG',
    bij: 'rd',
  },
  vaar: {
    naam: 'Groot vaarbewijs',
    titel: 'Schipper',
    d: 'br',
    prijs: 3000,
    duur: 1.5 * UUR,
    voor: 'HV',
    zelf: 'RZ',
    bij: 'rd',
  },
  sar: {
    naam: 'Vliegen met een SAR-helikopter',
    titel: 'Vlieger SAR-helikopter',
    d: 'br',
    prijs: 8000,
    duur: 3 * UUR,
    voor: 'HV',
    zelf: 'SR',
    bij: 'rd',
  },
  eod: {
    naam: 'Explosieven opruimen',
    titel: 'Explosievenopruimer',
    d: 'po',
    prijs: 4000,
    duur: 2 * UUR,
    voor: 'ME',
    zelf: 'EB',
    bij: 'df',
  },
  eodhond: {
    naam: 'Explosievenhond',
    titel: 'Geleider explosievenhond',
    d: 'po',
    prijs: 2500,
    duur: 1.5 * UUR,
    voor: 'ME',
    zelf: 'EH',
    bij: 'df',
  },
  eodduik: {
    naam: 'Duiker Defensie',
    titel: 'Duiker van Defensie',
    d: 'po',
    prijs: 5000,
    duur: 2.5 * UUR,
    voor: 'ME',
    zelf: 'EW',
    bij: 'df',
  },
  praat: { naam: 'Onderhandelen', titel: 'Onderhandelaar', d: 'po', prijs: 2500, duur: 1 * UUR, voor: 'NH' },
  rij: {
    naam: 'Rijvaardigheid',
    titel: 'Geoefend chauffeur',
    d: 'po',
    alle: true,
    prijs: 1500,
    duur: 30 * MIN,
    voor: 'NH',
  },
  rea: { naam: 'Reanimatie', titel: 'Reanimatiehulp', d: 'po', alle: true, prijs: 1500, duur: 30 * MIN, voor: 'NH' },
};
export const SPECS = Object.keys(OPLEIDING) as Spec[];
export const VAKLES: Vakles[] = ['rij', 'praat', 'rea'];
export const isVakles = (s: Spec): s is Vakles => (VAKLES as Spec[]).includes(s);
/** Kan iemand van deze dienst deze opleiding volgen? */
export const isVoor = (s: Spec, d: Dienst): boolean => !!OPLEIDING[s].alle || OPLEIDING[s].d === d;
/** Vijf rangen per dienst; die van een dienst met eigen mensen staan in `diensten.ts`. Hoe hoger, hoe sneller de ploeg in de wagen zit. */
export const RANG: Record<Dienst, string[]> = {
  po: ['Aspirant', 'Agent', 'Hoofdagent', 'Brigadier', 'Inspecteur'],
  br: ['Aspirant', 'Brandwacht', 'Hoofdbrandwacht', 'Onderbrandmeester', 'Brandmeester'],
  am: ['Starter', 'Medewerker', 'Ervaren medewerker', 'Senior', 'Praktijkbegeleider'],
};
/** Vaste nummers van opleidingen in opgeslagen instellingen (`eisLes…`). Alleen achteraan aanvullen, nooit van plaats wisselen. */
export const LESNUMMER: Spec[] = [
  'verkeer',
  'hond',
  'ovdp',
  'drone',
  'hv',
  'hoogte',
  'duik',
  'ovdb',
  'solo',
  'ovdg',
  'mmt',
  'me',
  'at',
  'heli',
  'paard',
  'pomp',
  'schuim',
  'stof',
  'boot',
  'ic',
  'groot',
  'praat',
  'rij',
  'rea',
  'pers',
  'natuur',
  'blus',
  'sth',
  'usar',
  'zoekhond',
  'weg',
  'berg',
  'redding',
  'vaar',
  'sar',
  'eod',
  'eodhond',
  'eodduik',
];
/** De marechaussee heeft meer rangen. Om en om een rang van hierboven en een tussenstap; de hoogste twee volgen elkaar op. */
export const KMARRANG = [
  '4e klasse',
  '3e klasse',
  '2e klasse',
  '1e klasse',
  'Wachtmeester',
  'Wachtmeester 1e klasse',
  'Opperwachtmeester',
  'Adjudant',
];
/** Gewone leerlijn: eerst deze opleiding, of eerst deze rang (0 is de laagste). In te stellen bij Extra, blad Opleiding. */
export const LEERLIJN: Partial<Record<Spec, { les?: Spec; rang?: number }>> = {
  at: { les: 'me' },
  heli: { rang: 2 },
  ovdp: { rang: 3 },
  ovdb: { rang: 3 },
  ovdg: { rang: 3 },
  duik: { les: 'boot' },
  stof: { rang: 1 },
  mmt: { les: 'solo' },
  ic: { rang: 1 },
  praat: { rang: 1 },
  blus: { rang: 2 },
  sth: { les: 'hv' },
  usar: { rang: 1 },
  zoekhond: { les: 'usar' },
  vaar: { les: 'redding' },
  sar: { rang: 2 },
  eodduik: { rang: 1 },
};
