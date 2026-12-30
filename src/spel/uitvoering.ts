import { HANG, type Hang, type Hangdata } from './aanhanger';
import type { Nodigrol, Rol } from './eenheden';
import type { Spec } from './korps';
import type { Wagensoort } from './route';

/** Een andere uitvoering van een voertuig. Hij telt bij een melding als zijn gewone soort (`rol`), maar heeft een eigen tank, ploeg, prijs en tijd. De sleutels staan in opgeslagen korpsen en diensten; nooit wijzigen. */
export type Natte = 'SI' | 'TT' | 'NB' | 'CT' | 'AL' | 'WB' | 'SL' | 'DP' | 'HT' | 'OR';
/** Voertuigen van de politie en de marechaussee. */
export type Ziek = 'IC' | 'TA' | 'GB';
export type Blauw = 'MO' | 'WA' | 'PB' | 'OA' | 'SV' | 'AB' | 'AE' | 'KS' | 'KG' | 'KH' | 'KB' | 'KA';
/** Maken een grote inzet van de brandweer sneller, zie `steun.ts`. */
export type Steun = 'AD' | 'HO' | 'CO' | 'DB';
export type Uitvoering =
  Natte | Blauw | Steun | 'OB' | 'BB' | 'MA' | 'RA' | 'OG' | 'IC' | 'TA' | 'PS' | 'SH' | 'AG' | 'OW' | 'GB';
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
  /** doet er deze taken ook nog bij, tegelijk */ ook?: Rol[];
  /** eigen opleiding, met hoeveel mensen; anders die van de gewone soort */ spec?: Spec;
  met?: number;
  /** zoveel patiënten kunnen er mee; anders één */ pat?: number;
  /** zoveel verdachten kunnen er mee; anders die van de gewone soort */ cel?: number;
  /** van de Koninklijke Marechaussee; staat op een politiebureau en telt daar als politie */ kmar?: true;
  /** heeft op een gladde of natte weg de helft minder last van het weer */ terrein?: true;
  /** rijdt anders dan de gewone soort */ rijdt?: Wagensoort;
  /** doet het werk van zijn soort niet, en vraagt dus ook die opleiding niet */ los?: true;
  /** zoveel procent sneller klaar, vanaf zoveel brandweervoertuigen, bij brand en gevaarlijke stoffen of bij alles van de brandweer */ steun?: {
    snel: number;
    vanaf: number;
    bij: 'vuur' | 'br';
  };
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
    uitleg: 'Een grotere tank, en minder last van gladheid en regen.',
    prijs: 26000,
    water: 3000,
    meer: 0,
    bemand: 4,
    plek: 6,
    uitruk: 90,
    terrein: true,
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
    prijs: 75000,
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
  HT: {
    rol: 'TS',
    naam: 'Tankautospuit hulpverlening',
    kort: 'TS-HV',
    uitleg: 'Blust en bevrijdt mensen, met één wagen.',
    prijs: 38000,
    water: 2000,
    meer: 0,
    bemand: 4,
    plek: 6,
    uitruk: 90,
    ook: ['HV'],
    spec: 'hv',
    met: 1,
  },
  OR: {
    rol: 'TS',
    naam: 'Tankautospuit waterredding',
    kort: 'TS-WR',
    uitleg: 'Blust en redt mensen uit het water, met één wagen.',
    prijs: 36000,
    water: 2000,
    meer: 0,
    bemand: 4,
    plek: 6,
    uitruk: 90,
    ook: ['WO'],
    spec: 'duik',
    met: 2,
  },
  MO: {
    rol: 'VK',
    naam: 'Motoragent',
    kort: 'MOT',
    uitleg: 'Snel door druk verkeer. Een verdachte kan niet mee.',
    prijs: 7000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 1,
    uitruk: 10,
    cel: 0,
    rijdt: 'motor',
  },
  WA: {
    rol: 'NH',
    naam: 'Wijkagent',
    kort: 'WA',
    uitleg: 'Eén agent met een kleine auto. Goedkoop.',
    prijs: 4000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 20,
  },
  PB: {
    rol: 'NH',
    naam: 'Politiebus',
    kort: 'BUS',
    uitleg: 'Plek voor meer agenten en twee verdachten.',
    prijs: 10000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 6,
    uitruk: 15,
    cel: 2,
  },
  OA: {
    rol: 'NH',
    naam: 'Auto zonder strepen',
    kort: 'ON',
    uitleg: 'Gaat sneller weg dan de gewone noodhulp.',
    prijs: 8000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 6,
  },
  SV: {
    rol: 'VK',
    naam: 'Snelle verkeersauto',
    kort: 'SV',
    uitleg: 'Trekt snel op, handig bij een achtervolging.',
    prijs: 14000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 2,
    uitruk: 10,
    rijdt: 'motor',
  },
  AB: {
    rol: 'NH',
    naam: 'Arrestantenbus',
    kort: 'AB',
    uitleg: 'Neemt vijf verdachten tegelijk mee.',
    prijs: 12000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 30,
    cel: 5,
  },
  AE: {
    rol: 'ME',
    naam: 'Aanhoudingsteam',
    kort: 'AE',
    uitleg: 'Haalt mensen uit een groep en neemt er twee mee.',
    prijs: 18000,
    water: 0,
    meer: 0,
    bemand: 6,
    plek: 8,
    uitruk: 90,
    cel: 2,
  },
  BB: {
    rol: 'ME',
    naam: 'Politie te paard',
    kort: 'BP',
    uitleg: 'Elke ruiter heeft een eigen paard. Samen komen ze in een vrachtwagen. Maakt indruk op een grote groep.',
    prijs: 16000,
    water: 0,
    meer: 0,
    bemand: 4,
    plek: 4,
    uitruk: 150,
    spec: 'paard',
    met: 4,
    rijdt: 'zwaar',
  },
  MA: {
    rol: 'MMT',
    naam: 'Auto van het traumateam',
    kort: 'MMT-A',
    uitleg: 'De arts komt over de weg in plaats van door de lucht.',
    prijs: 20000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 60,
    rijdt: 'licht',
  },
  RA: {
    rol: 'RR',
    naam: 'Auto snelle hulpverlener',
    kort: 'RRA',
    uitleg: 'In een auto in plaats van op een motor.',
    prijs: 8000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 20,
    rijdt: 'licht',
  },
  OG: {
    rol: 'OVDG',
    naam: 'Officier en snelle hulpverlener',
    kort: 'OVD-RR',
    uitleg: 'Geeft leiding en begint ook met de zorg.',
    prijs: 13000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 30,
    ook: ['RR'],
  },
  IC: {
    rol: 'AMB',
    naam: 'Intensivecare-ambulance',
    kort: 'MICU',
    uitleg: 'Voor zieken die onderweg intensieve zorg nodig hebben, met spoed of gepland.',
    prijs: 24000,
    water: 0,
    meer: 0,
    bemand: 3,
    plek: 4,
    uitruk: 45,
    ook: ['ZA'],
  },
  TA: {
    rol: 'AMB',
    naam: 'Terreinambulance',
    kort: 'TA',
    uitleg: 'Heeft minder last van gladheid, regen en storm.',
    prijs: 17000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 35,
    terrein: true,
  },
  GB: {
    rol: 'AMB',
    naam: 'Ambulancebus',
    kort: 'AMBU',
    uitleg: 'Voor een groot ongeval. Neemt één ernstig gewonde mee, en mensen die minder erg gewond zijn.',
    prijs: 34000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 4,
    uitruk: 120,
    pat: 4,
    rijdt: 'zwaar',
  },
  PS: {
    rol: 'ZA',
    naam: 'Psycholance',
    kort: 'PSY',
    uitleg: 'Rustig vervoer voor mensen die in de war zijn.',
    prijs: 10000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 40,
  },
  KS: {
    rol: 'NH',
    naam: 'Marechaussee surveillance',
    kort: 'KM',
    uitleg: 'Rijdt mee als noodhulp en neemt een verdachte mee.',
    prijs: 7000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 12,
    kmar: true,
  },
  KG: {
    rol: 'VK',
    naam: 'Marechaussee grensbus',
    kort: 'KMG',
    uitleg: 'Controleert langs de weg en neemt twee verdachten mee.',
    prijs: 11000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 4,
    uitruk: 20,
    cel: 2,
    kmar: true,
  },
  KH: {
    rol: 'HG',
    naam: 'Marechaussee speurhond',
    kort: 'KMH',
    uitleg: 'Zoekt mensen en spullen, net als de hondengeleider.',
    prijs: 8000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 20,
    kmar: true,
  },
  KB: {
    rol: 'ME',
    naam: 'Marechaussee bijstand',
    kort: 'KMB',
    uitleg: 'Een groep in een bus voor grote onrust.',
    prijs: 16000,
    water: 0,
    meer: 0,
    bemand: 6,
    plek: 8,
    uitruk: 100,
    kmar: true,
  },
  KA: {
    rol: 'AT',
    naam: 'Marechaussee beveiliging',
    kort: 'KMA',
    uitleg: 'Een zwaar getraind team voor gewapende verdachten.',
    prijs: 27000,
    water: 0,
    meer: 0,
    bemand: 4,
    plek: 6,
    uitruk: 90,
    kmar: true,
  },
  SH: {
    rol: 'SB',
    naam: 'Schuimbak',
    kort: 'SBH',
    uitleg: 'Een vrachtwagen met een grote bak schuim, voor een lange brand.',
    prijs: 30000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 170,
  },
  AG: {
    rol: 'GS',
    naam: 'Adviseur gevaarlijke stoffen',
    kort: 'AGS',
    uitleg: 'Eén deskundige met een snelle auto. Meet zelf en geeft advies.',
    prijs: 11000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 60,
    rijdt: 'licht',
  },
  OW: {
    rol: 'GS',
    naam: 'Ontsmettingswagen',
    kort: 'OSW',
    uitleg: 'Meet, en spoelt mensen schoon die iets gevaarlijks op zich kregen.',
    prijs: 21000,
    water: 0,
    meer: 0,
    bemand: 3,
    plek: 5,
    uitruk: 140,
  },
  AD: {
    rol: 'HV',
    naam: 'Adembeschermingsvoertuig',
    kort: 'ADB',
    uitleg: 'Brengt volle luchtflessen. Een grote brand is zo eerder klaar.',
    prijs: 15000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 120,
    los: true,
    steun: { snel: 15, vanaf: 2, bij: 'vuur' },
  },
  HO: {
    rol: 'OVD',
    naam: 'Hoofdofficier van dienst',
    kort: 'HOVD',
    uitleg: 'Geeft leiding bij een grote inzet. Het werk is zo eerder klaar.',
    prijs: 11000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 75,
    steun: { snel: 5, vanaf: 3, bij: 'br' },
  },
  CO: {
    rol: 'OVD',
    naam: 'Commandovoertuig',
    kort: 'CVT',
    uitleg: 'Van hieruit leidt een officier een grote inzet. Het werk is zo eerder klaar.',
    prijs: 28000,
    water: 0,
    meer: 0,
    bemand: 3,
    plek: 5,
    uitruk: 150,
    spec: 'ovdb',
    met: 1,
    rijdt: 'zwaar',
    steun: { snel: 10, vanaf: 3, bij: 'br' },
  },
  DB: {
    rol: 'HV',
    naam: 'Dienstbus',
    kort: 'DBS',
    uitleg: 'Brengt extra mensen naar een grote inzet. Het werk is zo eerder klaar.',
    prijs: 9000,
    water: 0,
    meer: 0,
    bemand: 3,
    plek: 9,
    uitruk: 90,
    los: true,
    rijdt: 'licht',
    steun: { snel: 10, vanaf: 2, bij: 'br' },
  },
  OB: {
    rol: 'WO',
    naam: 'Bus oppervlakteredding',
    kort: 'OPR',
    uitleg: 'Een kleine bus die snel vertrekt. Haalt mensen uit het water.',
    prijs: 13000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 4,
    uitruk: 50,
    spec: 'duik',
    met: 1,
    rijdt: 'licht',
  },
};
export const UITVOERINGEN = Object.keys(UITVOERING) as Uitvoering[];
export const isUitvoering = (v: unknown): v is Uitvoering => typeof v === 'string' && Object.hasOwn(UITVOERING, v);
/** De uitvoeringen die bij deze soort horen. */
export const uitvoeringenVan = (r: Rol): Uitvoering[] => UITVOERINGEN.filter((u) => UITVOERING[u].rol === r);

/** Alles met een rol en misschien een uitvoering: een voertuig, een eenheid of alleen de soort. */
export type Soortig = Rol | { rol: Rol; type?: Uitvoering; hang?: Hang };
const hangVan = (v: Soortig): Hangdata | undefined => (typeof v === 'string' || !v.hang ? undefined : HANG[v.hang]);
const data = (v: Soortig): Uitvoerdata | undefined =>
  typeof v === 'string' || !v.type ? undefined : UITVOERING[v.type];
/** Een voertuig dat alleen helpt en nooit het werk van zijn soort doet. */
export const isLos = (v: Soortig): boolean => !!data(v)?.los;
/** Alle taken die dit voertuig tegelijk doet. De eerste is zijn eigen soort; wie alleen helpt, heeft er geen. */
export const basisRollen = (v: Soortig): Nodigrol[] => {
  const h = hangVan(v)?.ook;
  return [
    ...(isLos(v) ? [] : [typeof v === 'string' ? v : v.rol]),
    ...(data(v)?.ook ?? []),
    ...(h ? [h] : []),
    ...(isKmar(v) ? (['KM'] as const) : []),
  ];
};
/** Doet dit voertuig een van deze taken? */
export const heeftRol = (v: Soortig, l: Nodigrol[]): boolean => basisRollen(v).some((x) => l.includes(x));
/** Doen deze twee hetzelfde werk, zodat de een voor de ander kan gaan? */
export const zelfdeWerk = (a: Exclude<Soortig, string>, b: Exclude<Soortig, string>): boolean =>
  a.rol === b.rol && (a.type === b.type || (!isLos(a) && !isLos(b)));
/** Hoe dit voertuig rijdt, als dat anders is dan zijn soort. */
export const rijdtAls = (v: Soortig): Wagensoort | undefined => (hangVan(v) ? 'zwaar' : data(v)?.rijdt);
/** Is dit een voertuig van de marechaussee? */
export const isKmar = (v: Soortig): boolean => !!data(v)?.kmar;
export const isNat = (u: Uitvoering): u is Natte =>
  UITVOERING[u].rol === 'TS' || UITVOERING[u].rol === 'HW' || UITVOERING[u].rol === 'WT';
/** Kan dit voertuig goed tegen slecht weer? */
export const opTerrein = (v: Soortig): boolean => !!data(v)?.terrein;
/** Rijdt er iemand op een motor? */
export const isMotor = (v: Soortig): boolean =>
  typeof v === 'string' ? v === 'RR' : v.type ? v.type === 'MO' : v.rol === 'RR';
/** Zoveel verdachten passen er gewoon in. Alleen politie neemt ze mee. */
export const gewoonCel = (v: Soortig): number =>
  data(v)?.cel ?? (['NH', 'VK'].includes(typeof v === 'string' ? v : v.rol) ? 1 : 0);
export const isSteun = (u: Uitvoering): u is Steun => !!UITVOERING[u].steun;
export const isZiek = (u: Uitvoering): u is Ziek => UITVOERING[u].rol === 'AMB';
/** Wie te paard gaat, zit er alleen op: zoveel mensen, zoveel paarden. */
export const tePaard = (u?: Uitvoering): boolean => u === 'BB';
/** Politie die iemand mee kan nemen. Op een paard kan dat niet. */
export const isBlauw = (u: Uitvoering): u is Blauw =>
  !tePaard(u) && ['NH', 'VK', 'HG', 'ME', 'AT'].includes(UITVOERING[u].rol);
