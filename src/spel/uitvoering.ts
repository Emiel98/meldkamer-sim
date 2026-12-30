import { HANG, type Hang, type Hangdata } from './aanhanger';
import type { Eigen } from './diensten';
import type { Extra, Nodigrol, Rol } from './eenheden';
import type { Spec } from './korps';
import type { Wagensoort } from './route';

/** Een andere uitvoering van een voertuig. Hij telt bij een melding als zijn gewone soort (`rol`), maar heeft een eigen tank, ploeg, prijs en tijd. De sleutels staan in opgeslagen korpsen en diensten; nooit wijzigen. */
export type Natte =
  | 'SI'
  | 'TT'
  | 'NB'
  | 'AL'
  | 'WB'
  | 'SL'
  | 'DP'
  | 'HT'
  | 'OR'
  | 'TK'
  | 'TX'
  | 'RK'
  | 'RX'
  | 'NK'
  | 'NX'
  | 'BS'
  | 'BP'
  | 'BL'
  | 'TH'
  | 'UT'
  | Crash;
/** Crashtenders hebben water en schuim. */
export type Crash = 'CT' | 'CK' | 'CX';
/** Voertuigen van de politie en de marechaussee. */
export type Ziek = 'IC' | 'TA' | 'GB' | 'MD';
export type Blauw = 'MO' | 'WA' | 'PB' | 'OA' | 'SV' | 'AB' | 'AE' | 'BT' | 'TW' | 'KS' | 'KG' | 'KH' | 'KB' | 'KA';
/** Maken een inzet sneller, zie `steun.ts`. */
export type Steun =
  | 'AD'
  | 'HO'
  | 'CO'
  | 'DB'
  | 'DI'
  | 'VL'
  | 'OL'
  | 'BA'
  | 'BC'
  | 'BT'
  | 'MC'
  | 'AC'
  | 'AM'
  | 'AO'
  | 'VA'
  | 'GG'
  | 'NT'
  | 'LN'
  | 'HC'
  | 'NV'
  | 'BN'
  | 'BL'
  | 'UB'
  | 'UM'
  | 'UQ'
  | 'UH'
  | 'WS';
/** Bij welk werk zo'n voertuig helpt: brand en gevaarlijke stoffen, alles van de brandweer, de ME, het arrestatieteam, een ongeval, een zoektocht, veel gewonden, een natuurbrand of een instorting. */
export type Steunbij = 'vuur' | 'br' | 'me' | 'at' | 'weg' | 'zoek' | 'gewond' | 'natuur' | 'puin';
/** De bakken voor een haakarmvoertuig. */
export type Bak = 'WB' | 'SH' | 'BS' | 'BP' | 'BH' | 'BA' | 'BC' | 'BN' | 'HS';
export type Uitvoering =
  | Bak
  | 'UV'
  | Natte
  | Blauw
  | Steun
  | 'WI'
  | 'WM'
  | 'BV'
  | 'BZ'
  | 'OB'
  | 'BB'
  | 'MA'
  | 'RA'
  | 'OG'
  | 'IC'
  | 'TA'
  | 'PS'
  | 'SH'
  | 'AG'
  | 'OW'
  | 'GB'
  | 'MD'
  | 'HA'
  | 'BH';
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
  /** werk dat bij geen soort hoort; ook wie `los` is, kan zo'n taak doen */ taak?: Exclude<Extra, 'KM'>[];
  /** eigen opleiding, met hoeveel mensen; anders die van de gewone soort */ spec?: Spec;
  met?: number;
  /** zoveel patiënten kunnen er mee; anders één */ pat?: number;
  /** zoveel verdachten kunnen er mee; anders die van de gewone soort */ cel?: number;
  /** van de Koninklijke Marechaussee; staat op een politiebureau en telt daar als politie */ kmar?: true;
  /** hoort bij een dienst met eigen posten en eigen mensen, zie `diensten.ts` */ bij?: Exclude<Eigen, 'km'>;
  /** heeft op een gladde of natte weg de helft minder last van het weer */ terrein?: true;
  /** rijdt anders dan de gewone soort */ rijdt?: Wagensoort;
  /** een helikopter, ook als zijn soort rijdt */ vliegt?: true;
  /** doet het werk van zijn soort niet, en vraagt dus ook die opleiding niet */ los?: true;
  /** alleen als losse bak te koop, niet als heel voertuig */ bak?: true;
  /** zoveel procent sneller klaar, vanaf zoveel voertuigen die het werk doen */ steun?: {
    snel: number;
    vanaf: number;
    bij: Steunbij;
  };
}
export const UITVOERING: Record<Uitvoering, Uitvoerdata> = {
  TK: {
    rol: 'TS',
    naam: 'Tankautospuit 4/5',
    kort: 'TSK',
    uitleg: 'Kleiner en sneller weg, met minder water.',
    prijs: 17000,
    water: 1500,
    meer: 0,
    bemand: 4,
    plek: 5,
    uitruk: 75,
  },
  TX: {
    rol: 'TS',
    naam: 'Tankautospuit 8/9',
    kort: 'TSG',
    uitleg: 'Neemt de meeste mensen mee.',
    prijs: 25000,
    water: 2000,
    meer: 0,
    bemand: 4,
    plek: 9,
    uitruk: 95,
  },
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
  RK: {
    rol: 'TS',
    naam: 'Tankautospuit terrein 4/5',
    kort: 'TSTK',
    uitleg: 'Kleiner en sneller weg, en minder last van gladheid en regen.',
    prijs: 22000,
    water: 2000,
    meer: 0,
    bemand: 4,
    plek: 5,
    uitruk: 75,
    terrein: true,
  },
  TT: {
    rol: 'TS',
    naam: 'Tankautospuit terrein 6/7',
    kort: 'TST',
    uitleg: 'Een grotere tank, en minder last van gladheid en regen.',
    prijs: 26000,
    water: 3000,
    meer: 0,
    bemand: 4,
    plek: 7,
    uitruk: 90,
    terrein: true,
  },
  RX: {
    rol: 'TS',
    naam: 'Tankautospuit terrein 8/9',
    kort: 'TSTG',
    uitleg: 'Neemt veel mensen mee, en heeft minder last van gladheid en regen.',
    prijs: 31000,
    water: 3000,
    meer: 0,
    bemand: 4,
    plek: 9,
    uitruk: 95,
    terrein: true,
  },
  NK: {
    rol: 'TS',
    naam: 'Tankautospuit natuurbrand 4/5',
    kort: 'NBK',
    uitleg: 'Kleiner en sneller weg, met veel water voor een natuurbrand.',
    prijs: 28000,
    water: 3000,
    meer: 0,
    bemand: 4,
    plek: 5,
    uitruk: 75,
  },
  NB: {
    rol: 'TS',
    naam: 'Tankautospuit natuurbrand 6/7',
    kort: 'NB',
    uitleg: 'Neemt veel water mee, handig bij een natuurbrand.',
    prijs: 32000,
    water: 4000,
    meer: 0,
    bemand: 4,
    plek: 7,
    uitruk: 90,
  },
  NX: {
    rol: 'TS',
    naam: 'Tankautospuit natuurbrand 8/9',
    kort: 'NBG',
    uitleg: 'Neemt veel water en veel mensen mee naar een natuurbrand.',
    prijs: 38000,
    water: 4000,
    meer: 0,
    bemand: 4,
    plek: 9,
    uitruk: 95,
  },
  CK: {
    rol: 'TS',
    naam: 'Crashtender 4x4',
    kort: 'CTK',
    uitleg: 'Een kleinere blusser van een vliegveld, met water en schuim.',
    prijs: 55000,
    water: 6000,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 65,
  },
  CT: {
    rol: 'TS',
    naam: 'Crashtender 6x6',
    kort: 'CT',
    uitleg: 'De grote blusser van een vliegveld, met water en schuim.',
    prijs: 75000,
    water: 10000,
    meer: 0,
    bemand: 3,
    plek: 4,
    uitruk: 75,
  },
  CX: {
    rol: 'TS',
    naam: 'Crashtender 8x8',
    kort: 'CTG',
    uitleg: 'De grootste blusser van een vliegveld, met water en schuim.',
    prijs: 98000,
    water: 13000,
    meer: 0,
    bemand: 3,
    plek: 4,
    uitruk: 85,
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
    naam: 'Haakarmbak water',
    kort: 'WB',
    uitleg: 'Een grote tank op een haakarmvoertuig. Er past ook een andere bak op.',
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
  BT: {
    rol: 'NH',
    naam: 'Biketeambus',
    kort: 'BIKE',
    uitleg: 'Agenten stappen ter plaatse op de fiets. Zo is een vermiste eerder gevonden.',
    prijs: 11000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 4,
    uitruk: 15,
    steun: { snel: 10, vanaf: 1, bij: 'zoek' },
  },

  TW: {
    rol: 'NH',
    naam: 'Terreinwagen politie',
    kort: 'TER',
    uitleg: 'Heeft minder last van gladheid, regen en storm.',
    prijs: 12000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 4,
    uitruk: 15,
    terrein: true,
  },

  MC: {
    rol: 'ME',
    naam: 'Commandovoertuig ME',
    kort: 'MEC',
    uitleg: 'Van hieruit krijgen de groepen van de ME hun opdrachten. Het werk is zo eerder klaar.',
    prijs: 22000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 5,
    uitruk: 240,
    spec: 'ovdp',
    met: 1,
    los: true,
    steun: { snel: 10, vanaf: 1, bij: 'me' },
  },

  AC: {
    rol: 'AT',
    naam: 'Commandant arrestatieteam',
    kort: 'ATC',
    uitleg: 'Leidt de actie van een arrestatieteam. Het werk is zo eerder klaar.',
    prijs: 14000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 4,
    uitruk: 120,
    spec: 'at',
    met: 1,
    los: true,
    steun: { snel: 10, vanaf: 1, bij: 'at' },
  },

  AM: {
    rol: 'AT',
    naam: 'Materiaalwagen arrestatieteam',
    kort: 'ATM',
    uitleg: 'Brengt schilden, ladders en spullen om een deur te openen. Het werk is zo eerder klaar.',
    prijs: 18000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 180,
    spec: 'at',
    met: 1,
    los: true,
    rijdt: 'zwaar',
    steun: { snel: 10, vanaf: 1, bij: 'at' },
  },

  AO: {
    rol: 'AT',
    naam: 'Operator arrestatieteam',
    kort: 'ATO',
    uitleg: 'Een extra lid van het arrestatieteam in een eigen auto. Het werk is zo eerder klaar.',
    prijs: 12000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 90,
    spec: 'at',
    met: 1,
    los: true,
    steun: { snel: 5, vanaf: 1, bij: 'at' },
  },

  VA: {
    rol: 'ME',
    naam: 'Verkeersongevallenanalyse',
    kort: 'VOA',
    uitleg: 'Meet en fotografeert een ongeval. De weg is zo eerder vrij.',
    prijs: 13000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 120,
    spec: 'verkeer',
    met: 1,
    los: true,
    steun: { snel: 10, vanaf: 1, bij: 'weg' },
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
    naam: 'Officier en rapid responder',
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
  MD: {
    rol: 'AMB',
    naam: 'Medium care-ambulance',
    kort: 'MCA',
    uitleg: 'Doet spoed en gepland vervoer. Is iemand in levensgevaar, dan is de ploeg langer bezig.',
    prijs: 15000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 40,
    ook: ['ZA'],
  },
  GG: {
    rol: 'RR',
    naam: 'Calamiteitenvoertuig GGB',
    kort: 'GGB',
    uitleg: 'Brengt tenten, brancards en verband bij veel gewonden. Patiënten zijn zo eerder geholpen.',
    prijs: 20000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 120,
    los: true,
    rijdt: 'zwaar',
    steun: { snel: 20, vanaf: 1, bij: 'gewond' },
  },
  NT: {
    rol: 'RR',
    naam: 'Noodhulpteam Rode Kruis',
    kort: 'NHT',
    uitleg: 'Vrijwilligers die helpen bij veel gewonden. Patiënten zijn zo eerder geholpen.',
    prijs: 7000,
    water: 0,
    meer: 0,
    bemand: 4,
    plek: 8,
    uitruk: 180,
    los: true,
    rijdt: 'licht',
    steun: { snel: 10, vanaf: 1, bij: 'gewond' },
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
    naam: 'Haakarmbak schuim',
    kort: 'SBH',
    uitleg: 'Een haakarmvoertuig met veel schuim, voor een lange brand. Er past ook een andere bak op.',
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
  DI: {
    rol: 'HV',
    naam: 'Dienstauto brandweer',
    kort: 'DAB',
    uitleg: 'Brengt een paar extra mensen naar een grote inzet. Het werk is zo eerder klaar.',
    prijs: 6000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 5,
    uitruk: 60,
    los: true,
    rijdt: 'licht',
    steun: { snel: 5, vanaf: 2, bij: 'br' },
  },
  VL: {
    rol: 'HV',
    naam: 'Voorlichter brandweer',
    kort: 'VLB',
    uitleg: 'Praat bij een grote inzet met de pers en de buurt. De rest kan doorwerken en is eerder klaar.',
    prijs: 8000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 90,
    spec: 'pers',
    met: 1,
    los: true,
    rijdt: 'licht',
    steun: { snel: 5, vanaf: 4, bij: 'br' },
  },
  OL: {
    rol: 'OVD',
    naam: 'Officier vliegveld',
    kort: 'OVV',
    uitleg: 'De officier van dienst van een vliegveld. Bij een grote brand is het werk zo eerder klaar.',
    prijs: 10000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 50,
    steun: { snel: 5, vanaf: 2, bij: 'vuur' },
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
  HA: {
    rol: 'HV',
    naam: 'Haakarmvoertuig',
    kort: 'HA',
    uitleg: 'Een vrachtwagen zonder bak. Koop er bakken bij en kies steeds welke meegaat.',
    prijs: 12000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 120,
    los: true,
    rijdt: 'zwaar',
  },
  BS: {
    rol: 'WT',
    naam: 'Haakarmbak slangen',
    kort: 'HBS',
    uitleg: 'Vol slangen, om water van ver te halen. Heeft zelf geen water.',
    prijs: 6000,
    water: 0,
    meer: 15,
    bemand: 2,
    plek: 3,
    uitruk: 120,
    bak: true,
    rijdt: 'zwaar',
  },
  BP: {
    rol: 'WT',
    naam: 'Haakarmbak dompelpomp',
    kort: 'HBP',
    uitleg: 'Pompt water uit een sloot of vijver.',
    prijs: 9000,
    water: 0,
    meer: 25,
    bemand: 2,
    plek: 3,
    uitruk: 130,
    bak: true,
    rijdt: 'zwaar',
  },
  BH: {
    rol: 'HV',
    naam: 'Haakarmbak hulpverlening',
    kort: 'HBH',
    uitleg: 'Met zwaar gereedschap. Doet hetzelfde als een hulpverleningsvoertuig.',
    prijs: 14000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 120,
    bak: true,
    rijdt: 'zwaar',
  },
  BA: {
    rol: 'HV',
    naam: 'Haakarmbak adembescherming',
    kort: 'HBA',
    uitleg: 'Brengt volle luchtflessen. Een grote brand is zo eerder klaar.',
    prijs: 7000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 120,
    bak: true,
    rijdt: 'zwaar',
    los: true,
    steun: { snel: 15, vanaf: 2, bij: 'vuur' },
  },
  BC: {
    rol: 'OVD',
    naam: 'Haakarmbak commando',
    kort: 'HBC',
    uitleg: 'Van hieruit leidt een officier een grote inzet. Het werk is zo eerder klaar.',
    prijs: 18000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 150,
    bak: true,
    rijdt: 'zwaar',
    spec: 'ovdb',
    met: 1,
    steun: { snel: 10, vanaf: 3, bij: 'br' },
  },
  LN: {
    rol: 'HV',
    naam: 'Landelijk adviseur natuurbrand',
    kort: 'LAN',
    uitleg: 'Weet hoe vuur door bos en heide trekt. Een natuurbrand is zo eerder onder controle.',
    prijs: 9000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 90,
    spec: 'natuur',
    met: 1,
    los: true,
    rijdt: 'licht',
    terrein: true,
    steun: { snel: 5, vanaf: 2, bij: 'natuur' },
  },
  HC: {
    rol: 'HV',
    naam: 'Handcrewbus',
    kort: 'HCB',
    uitleg: 'Een ploeg die te voet met schep en hark een strook vrijmaakt. Daar stopt het vuur.',
    prijs: 14000,
    water: 0,
    meer: 0,
    bemand: 4,
    plek: 8,
    uitruk: 120,
    spec: 'natuur',
    met: 2,
    los: true,
    rijdt: 'licht',
    steun: { snel: 15, vanaf: 2, bij: 'natuur' },
  },
  NV: {
    rol: 'HV',
    naam: 'Vrachtwagen natuurbrand',
    kort: 'VNB',
    uitleg: 'Brengt gereedschap en slangen het bos in. Een natuurbrand is zo eerder onder controle.',
    prijs: 13000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 130,
    los: true,
    rijdt: 'zwaar',
    terrein: true,
    steun: { snel: 10, vanaf: 2, bij: 'natuur' },
  },
  BN: {
    rol: 'HV',
    naam: 'Haakarmbak natuurbrand',
    kort: 'HBN',
    uitleg: 'Met gereedschap en slangen voor bos en heide. Doet hetzelfde als een vrachtwagen natuurbrand.',
    prijs: 6000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 130,
    bak: true,
    rijdt: 'zwaar',
    los: true,
    steun: { snel: 10, vanaf: 2, bij: 'natuur' },
  },
  BL: {
    rol: 'HV',
    naam: 'Blushelikopter',
    kort: 'BLH',
    uitleg: 'Laat uit een grote zak water op een natuurbrand vallen.',
    prijs: 160000,
    water: 7500,
    meer: 0,
    bemand: 3,
    plek: 4,
    uitruk: 240,
    spec: 'blus',
    met: 1,
    los: true,
    vliegt: true,
    steun: { snel: 15, vanaf: 2, bij: 'natuur' },
  },
  TH: {
    rol: 'TS',
    naam: 'Tankautospuit STH',
    kort: 'TSTH',
    uitleg:
      'Een tankautospuit van het specialisme technische hulpverlening. Stut een pand en haalt mensen uit een ingestort huis of een diepe sleuf.',
    prijs: 24000,
    water: 2000,
    meer: 0,
    bemand: 6,
    plek: 6,
    uitruk: 75,
    ook: ['HV'],
    taak: ['ST'],
    spec: 'sth',
    met: 2,
  },
  HS: {
    rol: 'HV',
    naam: 'Haakarmbak STH',
    kort: 'HSTH',
    uitleg: 'Met stempels, hout en betonzagen voor het specialisme technische hulpverlening.',
    prijs: 9000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 130,
    bak: true,
    rijdt: 'zwaar',
    los: true,
    taak: ['ST'],
    spec: 'sth',
    met: 2,
  },
  UT: {
    rol: 'TS',
    naam: 'Tankautospuit USAR',
    kort: 'TSU',
    uitleg: 'Een tankautospuit met een ploeg die ook zoekt en redt onder zwaar puin.',
    prijs: 26000,
    water: 2000,
    meer: 0,
    bemand: 6,
    plek: 6,
    uitruk: 90,
    taak: ['US'],
    spec: 'usar',
    met: 2,
  },
  UV: {
    rol: 'HV',
    naam: 'Vrachtwagen USAR',
    kort: 'VWU',
    uitleg: 'Zoekt en redt onder zwaar puin, met camera, geluidsmeter en betonboor.',
    prijs: 28000,
    water: 0,
    meer: 0,
    bemand: 3,
    plek: 3,
    uitruk: 150,
    rijdt: 'zwaar',
    los: true,
    taak: ['US'],
    spec: 'usar',
    met: 2,
  },
  UB: {
    rol: 'HV',
    naam: 'Personeelsbus USAR',
    kort: 'DBU',
    uitleg: 'Brengt extra redders. Onder het puin zoeken gaat dan sneller.',
    prijs: 8000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 8,
    uitruk: 120,
    rijdt: 'licht',
    los: true,
    spec: 'usar',
    met: 1,
    steun: { snel: 10, vanaf: 2, bij: 'puin' },
  },
  UM: {
    rol: 'HV',
    naam: 'Motor USAR',
    kort: 'MTU',
    uitleg: 'Rijdt vooruit en verkent waar mensen kunnen liggen.',
    prijs: 6000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 1,
    uitruk: 60,
    rijdt: 'motor',
    los: true,
    spec: 'usar',
    met: 1,
    steun: { snel: 5, vanaf: 2, bij: 'puin' },
  },
  UQ: {
    rol: 'HV',
    naam: 'Quad USAR',
    kort: 'QDU',
    uitleg: 'Rijdt over puin en zand en brengt spullen tot vlak bij de redders.',
    prijs: 6000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 90,
    rijdt: 'licht',
    los: true,
    terrein: true,
    spec: 'usar',
    met: 1,
    steun: { snel: 5, vanaf: 2, bij: 'puin' },
  },
  WI: {
    rol: 'ME',
    naam: 'Weginspecteur',
    kort: 'RWS',
    uitleg: 'Zet een rijstrook dicht en ruimt op na een ongeval of pech op de snelweg.',
    prijs: 12000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 60,
    bij: 'rw',
    los: true,
    rijdt: 'licht',
    taak: ['RW'],
    spec: 'weg',
    met: 1,
  },
  WM: {
    rol: 'ME',
    naam: 'Weginspecteur op motor',
    kort: 'RWM',
    uitleg: 'Doet hetzelfde als een weginspecteur in een auto, en is er eerder.',
    prijs: 9000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 1,
    uitruk: 45,
    bij: 'rw',
    los: true,
    rijdt: 'motor',
    taak: ['RW'],
    spec: 'weg',
    met: 1,
  },
  WS: {
    rol: 'ME',
    naam: 'Signalisatievoertuig',
    kort: 'SIG',
    uitleg: 'Een botswagen met een groot pijlbord. Bij werk op de weg is iedereen eerder klaar.',
    prijs: 10000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 2,
    uitruk: 120,
    bij: 'rw',
    los: true,
    rijdt: 'zwaar',
    steun: { snel: 15, vanaf: 2, bij: 'weg' },
  },
  BV: {
    rol: 'ME',
    naam: 'Bergingsvoertuig',
    kort: 'BRG',
    uitleg: 'Takelt een auto of bestelbus op en brengt die weg.',
    prijs: 16000,
    water: 0,
    meer: 0,
    bemand: 1,
    plek: 2,
    uitruk: 120,
    bij: 'rw',
    los: true,
    rijdt: 'zwaar',
    taak: ['BG'],
    spec: 'berg',
    met: 1,
  },
  BZ: {
    rol: 'ME',
    naam: 'Zware berger',
    kort: 'ZBR',
    uitleg: 'Een zware takelwagen, voor vrachtwagens en bussen. Kan ook een auto bergen.',
    prijs: 38000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 3,
    uitruk: 180,
    bij: 'rw',
    los: true,
    rijdt: 'zwaar',
    taak: ['ZB', 'BG'],
    spec: 'berg',
    met: 1,
  },
  UH: {
    rol: 'HV',
    naam: 'Speurhondenbus USAR',
    kort: 'HDU',
    uitleg: 'Een reddingshond ruikt waar iemand onder het puin ligt.',
    prijs: 12000,
    water: 0,
    meer: 0,
    bemand: 2,
    plek: 4,
    uitruk: 90,
    rijdt: 'licht',
    los: true,
    spec: 'zoekhond',
    met: 1,
    steun: { snel: 15, vanaf: 2, bij: 'puin' },
  },
};
export const UITVOERINGEN = Object.keys(UITVOERING) as Uitvoering[];
export const isUitvoering = (v: unknown): v is Uitvoering => typeof v === 'string' && Object.hasOwn(UITVOERING, v);
/** De bakken, in de volgorde van het scherm. */
export const BAKKEN: Bak[] = ['WB', 'SH', 'BS', 'BP', 'BH', 'BA', 'BC', 'BN', 'HS'];
export const isBak = (v: unknown): v is Bak => BAKKEN.includes(v as Bak);
/** Een haakarmvoertuig, met of zonder bak. Zijn uitvoering is de bak die erop staat. */
export const isHaakarm = (v: { type?: Uitvoering }): boolean => v.type === 'HA' || isBak(v.type);
/** Kort op een knop: `Haakarmbak water` wordt `Water`. */
export const bakNaam = (b: Bak): string => {
  const n = UITVOERING[b].naam.replace(/^haakarmbak /i, '');
  return n[0].toUpperCase() + n.slice(1);
};
/** De uitvoeringen die bij deze soort horen. */
export const uitvoeringenVan = (r: Rol): Uitvoering[] => UITVOERINGEN.filter((u) => UITVOERING[u].rol === r);

/** Alles met een rol en misschien een uitvoering: een voertuig, een eenheid of alleen de soort. */
export type Soortig = Rol | { rol: Rol; type?: Uitvoering; hang?: Hang };
const hangVan = (v: Soortig): Hangdata | undefined => (typeof v === 'string' || !v.hang ? undefined : HANG[v.hang]);
const data = (v: Soortig): Uitvoerdata | undefined =>
  typeof v === 'string' || !v.type ? undefined : UITVOERING[v.type];
/** Een voertuig dat nooit het werk van zijn soort doet. */
export const isLos = (v: Soortig): boolean => !!data(v)?.los;
/** Maakt alleen het werk van anderen sneller, en doet zelf niets. */
export const helptAlleen = (v: Soortig): boolean => isLos(v) && !data(v)?.taak;
/** Alle taken die dit voertuig tegelijk doet. De eerste is zijn eigen soort; wie alleen helpt, heeft er geen. */
export const basisRollen = (v: Soortig): Nodigrol[] => {
  const h = hangVan(v)?.ook;
  return [
    ...(isLos(v) ? [] : [typeof v === 'string' ? v : v.rol]),
    ...(data(v)?.ook ?? []),
    ...(data(v)?.taak ?? []),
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
/** Een helikopter die zelf bij een soort hoort die rijdt. */
export const vliegtZelf = (v: Soortig): boolean => !!data(v)?.vliegt;
/** Is dit een voertuig van de marechaussee? */
export const isKmar = (v: Soortig): boolean => !!data(v)?.kmar;
/** Van welke dienst met eigen mensen dit voertuig is. */
export const eigenVan = (v: Soortig): Eigen | undefined => (isKmar(v) ? 'km' : data(v)?.bij);
export const isNat = (u: Uitvoering): u is Natte =>
  UITVOERING[u].rol === 'TS' || UITVOERING[u].rol === 'HW' || UITVOERING[u].rol === 'WT' || u === 'BL';
/** Kan dit voertuig goed tegen slecht weer? */
export const opTerrein = (v: Soortig): boolean => !!data(v)?.terrein;
/** Rijdt er iemand op een motor? */
export const isMotor = (v: Soortig): boolean =>
  typeof v === 'string' ? v === 'RR' : v.type ? data(v)?.rijdt === 'motor' : v.rol === 'RR';
/** Zoveel verdachten passen er gewoon in. Alleen politie neemt ze mee. */
export const gewoonCel = (v: Soortig): number =>
  data(v)?.cel ?? (['NH', 'VK'].includes(typeof v === 'string' ? v : v.rol) ? 1 : 0);
export const isCrash = (u: Uitvoering): u is Crash => u === 'CT' || u === 'CK' || u === 'CX';
export const isSteun = (u: Uitvoering): u is Steun => !!UITVOERING[u].steun;
export const isZiek = (u: Uitvoering): u is Ziek => UITVOERING[u].rol === 'AMB';
/** Wie te paard gaat, zit er alleen op: zoveel mensen, zoveel paarden. */
export const tePaard = (u?: Uitvoering): boolean => u === 'BB';
/** Politie die iemand mee kan nemen. Op een paard kan dat niet. */
export const isBlauw = (u: Uitvoering): u is Blauw =>
  !tePaard(u) && !UITVOERING[u].los && ['NH', 'VK', 'HG', 'ME', 'AT'].includes(UITVOERING[u].rol);
