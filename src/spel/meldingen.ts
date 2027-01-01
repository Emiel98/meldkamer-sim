import {
  adressen,
  afstandM,
  buiten,
  bureaus,
  gevangenissen,
  plek,
  plekken,
  plekNaam,
  ziekenhuizen,
  type Aard,
  type Plek,
} from './gebied';
import { type Dienst, isExtra, type Nodigrol, type Vast, vloot } from './eenheden';
import { ERGERBIJ } from './erger-lijst';
import { GEPLAND, MEER, OVERBRENG, REVALIDATIE, VERVOLG, ZELF } from './meer';
import { BUITEN, FEEST, JACHT, NOG } from './nog';
import { LASTIG, type Lastig } from './lastig';
import { REEKSAM } from './meldingen-am';
import { REEKSBR } from './meldingen-br';
import { REEKSPO } from './meldingen-po';
import { REEKSUIT } from './meldingen-uit';
import { REEKS } from './reeks';
import { VERHALEN } from './verhalen';
import { heeftRol, UITVOERING } from './uitvoering';
import type { ExternId, Sjabloon } from './zorg';

export interface Soort {
  naam: string;
  dienst: Dienst;
  prio: 1 | 2 | 3;
  /** standaard inzetvoorstel */ inzet: [Nodigrol, number][];
  /** hier hoeft geen eenheid heen, je belt een instantie */ bel?: boolean;
}
export const SOORTEN = {
  brandwoning: {
    naam: 'Brand, woning',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['TS', 2],
      ['HW', 1],
      ['OVD', 1],
      ['NH', 1],
      ['AMB', 1],
    ],
  },
  brandauto: {
    naam: 'Brand, voertuig',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['TS', 1],
      ['NH', 1],
    ],
  },
  brandbuiten: { naam: 'Brand, buiten', dienst: 'br', prio: 2, inzet: [['TS', 1]] },
  gas: {
    naam: 'Gaslucht',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['TS', 1],
      ['NH', 1],
    ],
  },
  water: {
    naam: 'Persoon te water',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['WO', 1],
      ['TS', 1],
      ['AMB', 1],
      ['NH', 1],
    ],
  },
  dier: { naam: 'Dier in nood', dienst: 'br', prio: 3, inzet: [['TS', 1]] },
  storm: {
    naam: 'Stormschade',
    dienst: 'br',
    prio: 2,
    inzet: [
      ['TS', 1],
      ['NH', 1],
    ],
  },
  reanimatie: {
    naam: 'Reanimatie',
    dienst: 'am',
    prio: 1,
    inzet: [
      ['AMB', 2],
      ['NH', 1],
    ],
  },
  hart: { naam: 'Pijn op de borst', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  allergie: { naam: 'Allergische reactie', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  val: { naam: 'Val, letsel', dienst: 'am', prio: 2, inzet: [['AMB', 1]] },
  verkeer: {
    naam: 'Verkeer, letsel',
    dienst: 'po',
    prio: 1,
    inzet: [
      ['NH', 1],
      ['AMB', 1],
    ],
  },
  bekneld: {
    naam: 'Verkeer, beknelling',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['HV', 1],
      ['TS', 1],
      ['AMB', 1],
      ['VK', 1],
      ['NH', 1],
    ],
  },
  inbraak: { naam: 'Inbraak, dader binnen', dienst: 'po', prio: 1, inzet: [['NH', 2]] },
  overval: {
    naam: 'Overval',
    dienst: 'po',
    prio: 1,
    inzet: [
      ['NH', 2],
      ['HG', 1],
    ],
  },
  vechten: { naam: 'Vechtpartij', dienst: 'po', prio: 1, inzet: [['NH', 2]] },
  diefstal: { naam: 'Winkeldief vastgehouden', dienst: 'po', prio: 2, inzet: [['NH', 1]] },
  overlast: { naam: 'Geluidsoverlast', dienst: 'po', prio: 3, inzet: [['NH', 1]] },
  vermist: { naam: 'Vermissing', dienst: 'po', prio: 2, inzet: [['NH', 1]] },
  beroerte: { naam: 'Beroerte', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  bevalling: { naam: 'Bevalling', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  kind: { naam: 'Kind ziek of gewond', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  zwaar: {
    naam: 'Ongeval, zwaar letsel',
    dienst: 'am',
    prio: 1,
    inzet: [
      ['AMB', 1],
      ['MMT', 1],
      ['NH', 1],
    ],
  },
  meer: {
    naam: 'Ongeval, meer gewonden',
    dienst: 'am',
    prio: 1,
    inzet: [
      ['AMB', 2],
      ['OVDG', 1],
      ['TS', 1],
      ['NH', 1],
    ],
  },
  huisarts: { naam: 'Spoed via huisarts', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  vervoer: { naam: 'Gepland vervoer', dienst: 'am', prio: 3, inzet: [['ZA', 1]] },
  schuur: {
    naam: 'Brand, schuur of stal',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['TS', 2],
      ['OVD', 1],
      ['NH', 1],
    ],
  },
  oms: { naam: 'Automatische brandmelding', dienst: 'br', prio: 1, inzet: [['TS', 1]] },
  steek: {
    naam: 'Steekpartij',
    dienst: 'po',
    prio: 1,
    inzet: [
      ['NH', 2],
      ['AMB', 1],
      ['MMT', 1],
    ],
  },
  verward: { naam: 'Verward persoon', dienst: 'po', prio: 2, inzet: [['NH', 1]] },
  ruzie: { naam: 'Ruzie', dienst: 'po', prio: 2, inzet: [['NH', 1]] },
  arrestant: { naam: 'Vervoer verdachte', dienst: 'po', prio: 3, inzet: [['NH', 1]] },
  lading: { naam: 'Voorwerp op de snelweg', dienst: 'po', prio: 1, inzet: [['VK', 1]] },
  verlaten: { naam: 'Voertuig zonder inzittenden', dienst: 'po', prio: 2, inzet: [['NH', 1]] },
  inbraakna: { naam: 'Inbraak, dader weg', dienst: 'po', prio: 3, inzet: [['NH', 1]] },
  kabel: { naam: 'Leiding geraakt', dienst: 'br', prio: 1, inzet: [['TS', 1]] },
  gewonddier: { naam: 'Gewond dier', dienst: 'po', prio: 3, inzet: [], bel: true },
  wegdek: { naam: 'Weg kapot, vies of glad', dienst: 'po', prio: 2, inzet: [], bel: true },
  snelwegschade: { naam: 'Borden of vangrail snelweg', dienst: 'po', prio: 2, inzet: [], bel: true },
  stroom: { naam: 'Stroom of gas uitgevallen', dienst: 'br', prio: 2, inzet: [], bel: true },
  pech: { naam: 'Voertuig met pech', dienst: 'po', prio: 3, inzet: [], bel: true },
  spook: {
    naam: 'Spookrijder',
    dienst: 'po',
    prio: 1,
    inzet: [
      ['VK', 1],
      ['NH', 1],
    ],
  },
  brandklein: {
    naam: 'Brand, klein in woning',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['TS', 1],
      ['NH', 1],
    ],
  },
  schoorsteen: {
    naam: 'Brand, schoorsteen',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['TS', 1],
      ['HW', 1],
    ],
  },
  brandgebouw: {
    naam: 'Brand, bedrijf of groot gebouw',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['TS', 2],
      ['HW', 1],
      ['OVD', 1],
      ['NH', 1],
      ['AMB', 1],
    ],
  },
  brandnatuur: {
    naam: 'Brand, natuur',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['TS', 2],
      ['OVD', 1],
      ['WT', 1],
    ],
  },
  vreugdevuur: {
    naam: 'Vreugdevuur',
    dienst: 'br',
    prio: 2,
    inzet: [
      ['TS', 1],
      ['NH', 1],
    ],
  },
  co: {
    naam: 'Koolmonoxide',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['TS', 1],
      ['AMB', 1],
    ],
  },
  stof: {
    naam: 'Gevaarlijke stof',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['TS', 1],
      ['OVD', 1],
      ['NH', 1],
      ['AMB', 1],
    ],
  },
  lift: { naam: 'Persoon opgesloten of vast', dienst: 'br', prio: 2, inzet: [['TS', 1]] },
  wateroverlast: { naam: 'Wateroverlast', dienst: 'br', prio: 3, inzet: [['TS', 1]] },
  onwel: { naam: 'Onwel geworden', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  benauwd: { naam: 'Benauwd', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  vergift: { naam: 'Vergiftiging', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  vuurwerk: { naam: 'Vuurwerkletsel', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  bedreiging: { naam: 'Bedreiging', dienst: 'po', prio: 1, inzet: [['NH', 2]] },
  huiselijk: { naam: 'Huiselijk geweld', dienst: 'po', prio: 1, inzet: [['NH', 2]] },
  schieten: { naam: 'Schietpartij', dienst: 'po', prio: 1, inzet: [['NH', 2]] },
  verdacht: { naam: 'Verdachte situatie', dienst: 'po', prio: 2, inzet: [['NH', 1]] },
  vernieling: { naam: 'Vernieling', dienst: 'po', prio: 3, inzet: [['NH', 1]] },
  dronken: { naam: 'Rijden onder invloed', dienst: 'po', prio: 2, inzet: [['VK', 1]] },
  dierlos: { naam: 'Dier op de weg', dienst: 'po', prio: 2, inzet: [['NH', 1]] },
  werk: { naam: 'Ongeval op het werk', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  kindkwijt: { naam: 'Vermissing, kind', dienst: 'po', prio: 1, inzet: [['NH', 2]] },
  zoekbos: {
    naam: 'Zoekactie, bos of buitengebied',
    dienst: 'po',
    prio: 1,
    inzet: [
      ['HG', 1],
      ['NH', 1],
    ],
  },
  bosongeval: {
    naam: 'Ongeval, bos of buitengebied',
    dienst: 'am',
    prio: 1,
    inzet: [
      ['AMB', 1],
      ['TS', 1],
      ['NH', 1],
    ],
  },
  beklemd: {
    naam: 'Persoon bekneld, geen verkeer',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['HV', 1],
      ['TS', 1],
      ['AMB', 1],
      ['NH', 1],
    ],
  },
  achtervolging: {
    naam: 'Achtervolging',
    dienst: 'po',
    prio: 1,
    inzet: [
      ['NH', 2],
      ['VK', 1],
      ['HG', 1],
      ['HEP', 1],
    ],
  },
  rellen: {
    naam: 'Rellen',
    dienst: 'po',
    prio: 1,
    inzet: [
      ['NH', 3],
      ['ME', 1],
      ['OVDP', 1],
    ],
  },
  gewapend: {
    naam: 'Gewapende verdachte',
    dienst: 'po',
    prio: 1,
    inzet: [
      ['NH', 2],
      ['AT', 1],
      ['OVDP', 1],
    ],
  },
  boot: {
    naam: 'Boot of zwemmer in nood',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['RB', 1],
      ['TS', 1],
      ['AMB', 1],
    ],
  },
  groep: { naam: 'Groep keert zich tegen hulpdiensten', dienst: 'po', prio: 1, inzet: [['NH', 3]] },
  // Voor bijzondere voertuigen, zie `BIJZSOORT`.
  bedolven: {
    naam: 'Persoon bedolven of klem',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['ST', 1],
      ['TS', 1],
      ['AMB', 1],
    ],
  },
  instorting: {
    naam: 'Gebouw ingestort',
    dienst: 'br',
    prio: 1,
    inzet: [
      ['ST', 1],
      ['US', 1],
      ['TS', 1],
      ['AMB', 1],
      ['OVD', 1],
    ],
  },
  berging: {
    naam: 'Bergen op de snelweg',
    dienst: 'po',
    prio: 2,
    inzet: [
      ['RW', 1],
      ['BG', 1],
    ],
  },
  zwaarberg: {
    naam: 'Vrachtwagen of bus bergen',
    dienst: 'po',
    prio: 1,
    inzet: [
      ['RW', 1],
      ['ZB', 1],
      ['VK', 1],
    ],
  },
  strandhulp: { naam: 'Redding aan de kust', dienst: 'br', prio: 1, inzet: [['RD', 1]] },
  opwater: { naam: 'In nood op open water', dienst: 'br', prio: 1, inzet: [['ZE', 1]] },
  explosief: {
    naam: 'Explosief gevonden',
    dienst: 'po',
    prio: 2,
    inzet: [
      ['NH', 1],
      ['EO', 1],
    ],
  },
  duikbom: { naam: 'Explosief onder water', dienst: 'po', prio: 3, inzet: [['ED', 1]] },
  // Voor de marechaussee, zie `kmarHier`.
  kmgrens: { naam: 'Grenscontrole', dienst: 'po', prio: 2, inzet: [['KM', 1]] },
  kmpapier: { naam: 'Valse of gestolen papieren', dienst: 'po', prio: 3, inzet: [['KM', 1]] },
  kmsmokkel: { naam: 'Smokkel', dienst: 'po', prio: 2, inzet: [['KM', 1]] },
  kmmensen: { naam: 'Mensensmokkel', dienst: 'po', prio: 1, inzet: [['KM', 2]] },
  kmlucht: { naam: 'Incident op een luchthaven', dienst: 'po', prio: 2, inzet: [['KM', 1]] },
  kmbagage: { naam: 'Onbeheerde bagage', dienst: 'po', prio: 1, inzet: [['KM', 1]] },
  kmdefensie: { naam: 'Incident bij defensie', dienst: 'po', prio: 2, inzet: [['KM', 1]] },
  kmbewaking: { naam: 'Incident bij een bewaakt gebouw', dienst: 'po', prio: 1, inzet: [['KM', 1]] },
  kmreis: { naam: 'Incident in een station of haven', dienst: 'po', prio: 2, inzet: [['KM', 1]] },
  kmbijstand: { naam: 'Bijstand aan de politie', dienst: 'po', prio: 2, inzet: [['KM', 2]] },
} satisfies Record<string, Soort>;
export type SoortId = keyof typeof SOORTEN;
export const SOORTLIJST = Object.keys(SOORTEN) as SoortId[];
/** Is er in dit gebied een kazerne van de marechaussee? */
export const kmarHier = (): boolean => plekken().some((p) => p.kmar);
export const isKmsoort = (k: SoortId): boolean => k.startsWith('km');
/** Soorten voor de marechaussee staan alleen op het scherm bij wie een kazerne heeft. Voor ander bijzonder werk is een voertuig nodig. */
export const soortHier = (k: SoortId): boolean =>
  isKmsoort(k)
    ? kmarHier()
    : !BIJZSOORT[k] || vloot().some((v) => heeftRol(v, BIJZSOORT[k]!) || bakDoet(v, BIJZSOORT[k]!));
/** Deze soorten staan er alleen bij wie een voertuig heeft dat dit werk doet. */
const BIJZSOORT: Partial<Record<SoortId, Nodigrol[]>> = {
  bedolven: ['ST'],
  instorting: ['US', 'ST'],
  berging: ['RW', 'BG'],
  zwaarberg: ['ZB'],
  strandhulp: ['RD'],
  opwater: ['ZE'],
  explosief: ['EO'],
  duikbom: ['ED'],
};
const bakDoet = (v: Vast, l: Nodigrol[]): boolean =>
  !!v.bakken?.some((b) => heeftRol({ rol: UITVOERING[b].rol, type: b }, l));
export type Inzet = Partial<Record<SoortId, [Nodigrol, number][]>>;
/** Een eigen meldkamer kan het inzetvoorstel per soort aanpassen. */
let eigen: Inzet = {};
export const zetInzet = (x: Inzet | undefined): void => {
  eigen = x ?? {};
};
/** Maakte de speler zelf een voorstel voor deze soort? */
export const heeftInzet = (id: SoortId): boolean => !!eigen[id];
export const soort = (id: SoortId): Soort => (eigen[id] ? { ...SOORTEN[id], inzet: eigen[id] } : SOORTEN[id]);

export type Gemoed = 'paniek' | 'bang' | 'boos' | 'kalm' | 'fluister' | 'verward' | 'gehaast';
export type Geluid = 'vuur' | 'verkeer' | 'wind' | 'stil' | 'straat' | 'water' | 'feest' | 'vuurwerk';
/** Hoe een melding uit de hand kan lopen. */
export interface Erger {
  /** wat de eenheid dan ziet; om hulp vragen doet het spel zelf */ tekst: string;
  /** wat er dan bij moet, of in totaal: het hoogste aantal per soort telt */ nodig: Nodig[];
  /** seconden na aankomst, of na de vorige keer */ na?: number;
  /** nieuwe prioriteit, als er meer haast bij is */ prio?: 1 | 2;
  /** wat de beller zegt als er te lang niemand komt; dan wordt het al erger voordat er iemand is */ beller?: string;
  /** de patiënt gaat achteruit: dit heeft hij dan */ slechter?: string;
  /** zo ver moet er dan overlegd worden; de eenheid vraagt erom */ grip?: Griptrap;
  /** de omgeving moet een NL-Alert krijgen, met dit advies */ alert?: Alertadvies;
}
export type Griptrap = 1 | 2 | 3;
/** Wat mensen in de buurt moeten doen; de teksten staan in `omgeving.ts`. */
export type Alertadvies = 'rook' | 'weg' | 'water' | 'binnen' | 'eten';
/** Omstandigheden waarin een melding vaker voorkomt. Zonder dat weer komt hij niet. */
export type Weertype = 'storm' | 'regen' | 'glad' | 'mist' | 'droog';
export interface Nodig {
  rol: Nodigrol[];
  n: number;
}
export interface Waar {
  plek: string;
  nr?: string;
  naam: string;
  detail?: string;
  /** afwijkende stem bij deze naam */ stem?: 'v' | 'm';
  /** bestemming bij gepland vervoer */ naar?: string;
}
export type Celplek = 'bureau' | 'gevangenis' | 'adres';
export interface Melding {
  /** gemaakt van deze vaste melding; daar komen patiënten, instanties en het beeld van de drone vandaan */ van?: string;
  /** naam in het beheer */ titel?: string;
  /** het beheer zette hem uit: hij komt niet meer vanzelf */ uit?: true;
  /** eigen salaris bij een 7,5 */ loon?: number;
  /** eigen patiënten en instanties */ pat?: Sjabloon[];
  extern?: ExternId[];
  id: string;
  /** juiste indelingen, de beste eerst */ soort: SoortId[];
  prio: 1 | 2 | 3;
  waar: Waar[];
  stem: 'v' | 'm';
  oud: number;
  gemoed: Gemoed;
  geluid: Geluid;
  opening: string;
  antw: Record<string, string>;
  /** wat er in het kladblok komt, per vraag */ feit: Record<string, string>;
  /** vragen die er echt toe doen */ sleutel: string[];
  /** aanwijzingen die de beller helpen */ zeg?: string[];
  nodig: Nodig[];
  /** streeftijd in seconden, van opnemen tot de eerste juiste eenheid ter plaatse */ binnen: number;
  eerste: string;
  later?: { tekst: string; /** als de verdachte al weg was */ weg?: string; nodig: Nodig[] };
  duur: number;
  vervoer?: boolean;
  goed: string;
  matig: string;
  slecht: string;
  dubbel?: { naam: string; stem: 'v' | 'm'; opening: string; antw: Record<string, string> };
  /** geen inzet nodig, wel de juiste verwijzing */ geen?: 'verwijs' | 'huisarts';
  /** per ongeluk gebeld: navragen of alles goed is, is genoeg */ vergist?: boolean;
  /** de zorglijn is voor artsen en ziekenhuizen, de politielijn voor cellen en handhavers, oms is een brandmelder die zelf belt */ lijn?:
    'zorg' | 'oms' | 'politie';
  /** een verdachte van hier naar daar brengen */ cel?: { van: Celplek; naar: Celplek };
  /** wie er na deze melding mee moet naar het bureau */ verdacht?: {
    n: number;
    wie: string;
    /** hoeveel er nog zijn als de politie laat of veel te laat is, passend bij `matig` en `slecht` */ pak?: {
      matig?: number;
      slecht?: number;
    };
  };
  /** geen eigen eenheid nodig, alleen deze instantie */ buiten?: ExternId;
  /** gepland vervoer: zoveel seconden na het telefoontje staat de patiënt klaar */ rit?: { over: number };
  /** begint bij een politie-eenheid: een auto rijdt door na een stopteken */ jacht?: boolean;
  /** alleen tijdens deze bijzondere avond */ feest?: 'oudnieuw';
  /** komt alleen bij dit weer */ weer?: Weertype;
  /** groeit uit tot een groot incident: hoogste brandmaat (1 middel, 2 groot, 3 zeer groot), GRIP, en of de omgeving gewaarschuwd moet worden */ groot?: {
    schaal: number;
    grip?: number;
    alert?: boolean;
  };
  /** van dit uur tot dat uur, en van deze maand tot en met die; zie ook `wanneer.ts` */ uur?: [number, number];
  maand?: [number, number];
  /** komt alleen een tijd na een incident van deze soort, op dezelfde plek */ na?: SoortId[];
  /** kan erger worden, in een of meer stappen */ erger?: Erger[];
  /** hier kunnen buurtbewoners helpen met een AED */ aed?: boolean;
  /** Burgernet kan hier een tip opleveren */ tip?: boolean;
  /** op dit soort plekken gebeurt het; is die er niet, dan op een gewone straat */ terrein?: 'snelweg' | Aard;
  /** maakt het de speler moeilijk; komt alleen bij het hoogste niveau */ lastig?: Lastig;
}
/** Is deze melding voor de marechaussee? */
export const isKm = (m: Melding): boolean => m.nodig.some((x) => x.rol.includes('KM'));
/** Een taak die alleen een bijzonder voertuig doet. */
export const isBijztaak = (r: Nodigrol): boolean => isExtra(r) && r !== 'KM';
export const isBijz = (m: Melding): boolean => m.nodig.some((x) => x.rol.some(isBijztaak));
const n = (rol: Nodigrol | Nodigrol[], aantal = 1): Nodig => ({ rol: Array.isArray(rol) ? rol : [rol], n: aantal });

export const MELDINGEN: Melding[] = [
  {
    id: 'woningbrand',
    soort: ['brandwoning'],
    prio: 1,
    waar: [
      { plek: 'elst-valburg', nr: '314', naam: 'Marja Willems' },
      { plek: 'huissen-lang', nr: '341', naam: 'Petra Janssen' },
    ],
    stem: 'v',
    oud: 58,
    gemoed: 'paniek',
    geluid: 'vuur',
    opening: 'Er slaan vlammen uit het dak bij de buren! Jullie moeten nu komen!',
    antw: {
      adres: '{adres}! Alsjeblieft, schiet op!',
      plaats: 'In {plaats}!',
      gebeurd: 'Er staat een huis in brand! De vlammen komen zo uit het dak!',
      naam: '{naam}, ik woon ernaast.',
      tel: 'Ja, dit is mijn eigen telefoon.',
      waarmee: 'Ik sta op straat, voor mijn eigen huis.',
      binnen: 'Ik zie mijn buurvrouw niet! Haar auto staat er wel. Ze is slecht ter been.',
      vuur: 'Boven, aan de achterkant. O nee, er springt een ruit!',
      rook: 'Zwart. Heel dikke zwarte rook.',
      gebouw: 'Een tussenwoning. Ik zit eraan vast!',
      gas: 'Ik ruik geen gas. Gasflessen weet ik niet.',
      zon: 'Ja, het hele dak ligt vol zonnepanelen.',
      aantal: 'Dat weet ik niet, ik zie niemand!',
      nietterug: 'Oké. Maar zij is misschien nog binnen!',
      buiten: 'Ik ben al buiten. Mijn man haalt de hond.',
      opvang: 'Ja, mijn man gaat op de hoek staan.',
    },
    feit: {
      gebeurd: 'Vlammen uit dak, melder is de buurvrouw',
      binnen: 'Bewoonster mogelijk nog binnen, slecht ter been',
      vuur: 'Vuur boven, achterzijde. Ruit gesprongen',
      rook: 'Dikke zwarte rook',
      gebouw: 'Tussenwoning, kans op overslag',
      zon: 'Zonnepanelen op het dak',
    },
    sleutel: ['adres', 'binnen', 'vuur', 'gebouw'],
    zeg: ['nietterug', 'opvang', 'onderweg'],
    nodig: [n('TS', 2), n('NH'), n('AMB')],
    binnen: 780,
    eerste: 'Uitslaande brand op de eerste verdieping. Wij gaan naar binnen voor de bewoonster.',
    later: {
      tekst: 'Het vuur zit onder de pannen. Graag een hoogwerker en een officier van dienst.',
      nodig: [n('HW'), n('OVD')],
    },
    duur: 1200,
    vervoer: true,
    goed: 'De bewoonster is op tijd uit het huis gehaald. De huizen ernaast bleven gespaard.',
    matig: 'De bewoonster is gered, maar het vuur sloeg over naar het huis ernaast.',
    slecht:
      'De brandweer kwam te laat om de woning te redden. De bewoonster ligt met rook in de longen in het ziekenhuis.',
    dubbel: {
      naam: 'Joost de Vries',
      stem: 'm',
      opening: 'Ja hallo, ik rijd hier langs en ik zie een enorme brand!',
      antw: {
        adres: 'Dat is op de {straat} in {plaats}, je ziet het van ver.',
        gebeurd: 'Er staat een huis in brand, de rook hangt over de hele straat.',
        naam: '{naam}.',
        binnen: 'Geen idee, er staan wel mensen op straat.',
        onderweg: 'Mooi zo, dan rijd ik door.',
      },
    },
  },

  {
    id: 'aanrijding',
    terrein: 'snelweg',
    soort: ['bekneld', 'verkeer'],
    prio: 1,
    waar: [
      { plek: 'a15-elst', nr: 'rechts 158,4', naam: 'Kees Bakker', detail: 'A15' },
      { plek: 'a50-heteren', nr: 'links 160,9', naam: 'Ruud Smits', detail: 'A50' },
    ],
    stem: 'm',
    oud: 44,
    gemoed: 'gehaast',
    geluid: 'verkeer',
    opening: 'Er is net een auto op een vrachtwagen geknald, vlak voor mij!',
    antw: {
      adres: 'Op de snelweg, de {detail}. Waar precies weet ik niet. Ergens bij {plaats}.',
      plaats: 'In de buurt van {plaats}, op de {detail}.',
      paal: 'Even kijken. Ja, er staat {nr}.',
      gebeurd: 'Een personenauto zit achter op een vrachtwagen. De hele voorkant is weg.',
      naam: '{naam}.',
      tel: 'Ja, dat kan.',
      waarmee: 'Ik sta op de vluchtstrook, achter de auto.',
      bekneld: 'Ja! De bestuurder krijgt zijn benen er niet uit.',
      rijbaan: 'Nee, de rechterrijstrook ligt vol. Ze rijden er vlak langs!',
      aantal: 'Eén in de auto. De chauffeur van de vrachtwagen loopt rond.',
      aanspreekbaar: 'Hij kreunt, maar hij geeft wel antwoord.',
      ademt: 'Ja, hij ademt.',
      letsel: 'Hij bloedt aan zijn hoofd en zijn benen zitten klem.',
      leeftijd: 'Een jaar of dertig, denk ik.',
      gas: 'Er loopt wel iets onder de auto uit.',
      afstand: 'Oké, ik ga achter de vangrail staan.',
      druk: 'Ik heb een trui, die druk ik ertegen.',
      veilig: 'Niet echt, het verkeer raast hier langs.',
    },
    feit: {
      gebeurd: 'Personenauto achter op vrachtwagen',
      paal: 'Hectometerpaal {nr}',
      bekneld: 'Bestuurder bekneld aan de benen',
      rijbaan: 'Rechterrijstrook dicht, verkeer rijdt nog',
      aantal: 'Eén gewonde',
      letsel: 'Hoofdwond, benen klem',
      gas: 'Er lekt vloeistof onder de auto',
    },
    sleutel: ['paal', 'bekneld', 'aantal', 'rijbaan'],
    zeg: ['afstand', 'druk', 'onderweg'],
    nodig: [n(['VK', 'NH']), n('AMB'), n('HV')],
    binnen: 840,
    eerste: 'Ter plaatse. Eén slachtoffer bekneld, aanspreekbaar. Wij sluiten de rijstrook af.',
    later: { tekst: 'Er lekt brandstof. Graag een tankautospuit voor de veiligheid.', nodig: [n('TS')] },
    duur: 1100,
    vervoer: true,
    goed: 'De bestuurder is snel bevrijd en ligt met een gebroken been in het ziekenhuis.',
    matig: 'De bestuurder is bevrijd, maar het duurde langer dan nodig.',
    slecht: 'De bestuurder zat veel te lang klem en is er slecht aan toe.',
    dubbel: {
      naam: 'Sanne Mulder',
      stem: 'v',
      opening: 'Hoi, er staat hier een ongeluk op de snelweg, weten jullie dat al?',
      antw: {
        adres: 'Op de {detail} bij {plaats}.',
        paal: '{nr}, geloof ik.',
        gebeurd: 'Een auto onder een vrachtwagen.',
        naam: '{naam}.',
        onderweg: 'O gelukkig. Dan hang ik op.',
      },
    },
  },

  {
    id: 'valtrap',
    soort: ['val'],
    prio: 2,
    waar: [
      { plek: 'velp-hoofd', nr: '437', naam: 'Annie Peters' },
      { plek: 'zetten-hoofd', nr: '272', naam: 'Riet Hendriks' },
    ],
    stem: 'v',
    oud: 76,
    gemoed: 'bang',
    geluid: 'stil',
    opening: 'Mijn man is van de trap gevallen. Hij kan niet meer opstaan.',
    antw: {
      adres: '{adres}, in {plaats}.',
      plaats: 'In {plaats}.',
      gebeurd: 'Hij miste een tree en viel een stuk of zes treden naar beneden.',
      naam: '{naam}.',
      tel: 'Ja, ik blijf bij de telefoon.',
      waarmee: 'Ik zit naast hem in de gang.',
      aanspreekbaar: 'Ja, hij praat gewoon. Hij moppert zelfs.',
      ademt: 'Ja, dat gaat goed.',
      letsel: 'Zijn heup doet heel erg pijn. Zijn been ligt een beetje raar.',
      leeftijd: 'Negenenzeventig.',
      klachten: 'Hij slikt bloedverdunners.',
      aantal: 'Alleen mijn man.',
      nietbewegen: 'Goed. Ik pak een deken voor hem.',
      opvang: 'Ik doe de voordeur alvast open.',
      binnen: 'Wij zijn hier samen.',
    },
    feit: {
      gebeurd: 'Man van trap gevallen, zes treden',
      aanspreekbaar: 'Slachtoffer aanspreekbaar',
      letsel: 'Vermoeden gebroken heup',
      leeftijd: 'Man, 79 jaar',
      klachten: 'Gebruikt bloedverdunners',
    },
    sleutel: ['adres', 'aanspreekbaar', 'letsel', 'klachten'],
    zeg: ['nietbewegen', 'opvang', 'onderweg'],
    nodig: [n('AMB')],
    binnen: 1500,
    eerste: 'Wij zijn bij de patiënt. Waarschijnlijk een gebroken heup, hij is stabiel.',
    duur: 700,
    vervoer: true,
    goed: 'Meneer is rustig vervoerd en wordt morgen geopereerd aan zijn heup.',
    matig: 'Meneer lag lang op de koude vloer, maar is nu in het ziekenhuis.',
    slecht: 'Meneer lag veel te lang op de vloer en raakte onderkoeld.',
  },

  {
    id: 'reanimatie',
    soort: ['reanimatie'],
    prio: 1,
    waar: [
      { plek: 'bemmel-dorp', nr: '326', naam: 'Mark van Dijk', detail: 'sporthal' },
      { plek: 'elst-dorp', nr: '388', naam: 'Tim Verbeek', detail: 'sportzaal' },
    ],
    stem: 'm',
    oud: 35,
    gemoed: 'paniek',
    geluid: 'stil',
    opening: 'Er is iemand in elkaar gezakt! Hij doet niks meer!',
    antw: {
      adres: 'De {detail}, {adres}!',
      plaats: '{plaats}!',
      gebeurd: 'Hij was aan het zaalvoetballen en zakte ineens in elkaar.',
      naam: '{naam}.',
      tel: 'Ja, ja!',
      waarmee: 'Ik sta naast hem op het veld.',
      aanspreekbaar: 'Nee! Hij reageert nergens op.',
      ademt: 'Volgens mij niet. Hij snakt een beetje, heel raar.',
      leeftijd: 'Begin vijftig.',
      letsel: 'Ik zie geen bloed. Hij is helemaal grauw.',
      klachten: 'Hij zei net dat hij zich niet lekker voelde.',
      aantal: 'Alleen hij.',
      reanimeer: 'Oké, ik begin! Een, twee, drie, vier!',
      opvang: 'Er rent al iemand naar de ingang.',
      blijf: 'Ik zet je op de luidspreker!',
      onderweg: 'Snel alsjeblieft!',
    },
    feit: {
      gebeurd: 'Man in elkaar gezakt tijdens het sporten',
      aanspreekbaar: 'Niet aanspreekbaar',
      ademt: 'Ademt niet normaal',
      leeftijd: 'Man, begin 50',
      reanimeer: 'Omstander reanimeert',
    },
    sleutel: ['adres', 'aanspreekbaar', 'ademt'],
    zeg: ['reanimeer', 'opvang', 'blijf'],
    nodig: [n('AMB', 2), n(['NH', 'TS'])],
    binnen: 660,
    eerste: 'Wij nemen de reanimatie over.',
    duur: 1000,
    vervoer: true,
    goed: 'Zijn hart klopt weer. Dankzij de snelle reanimatie heeft hij een goede kans.',
    matig: 'Zijn hart klopt weer, maar hij kreeg lang geen zuurstof.',
    slecht: 'De hulp kwam te laat. Meneer is overleden.',
  },

  {
    id: 'inbreker',
    soort: ['inbraak'],
    prio: 1,
    waar: [
      { plek: 'lent-laauwik', nr: '218', naam: 'Lisa Kok' },
      { plek: 'elst-valburg', nr: '322', naam: 'Noor Schouten' },
    ],
    stem: 'v',
    oud: 27,
    gemoed: 'fluister',
    geluid: 'stil',
    opening: 'Er loopt iemand beneden. Ik ben alleen thuis.',
    antw: {
      adres: '{adres}.',
      plaats: '{plaats}.',
      gebeurd: 'Ik hoorde glas breken. Er loopt iemand door mijn huis.',
      naam: '{naam}.',
      tel: 'Nee, niet bellen! Dan hoort hij me.',
      waarmee: 'In de badkamer, boven. De deur zit op slot.',
      dader: 'Ja. Ik hoor hem in de keuken, kasten opentrekken.',
      wapens: 'Weet ik niet. Ik heb hem niet gezien.',
      signalement: 'Ik heb niemand gezien. Ik hoor een zware stem, dus misschien zijn het er twee.',
      voertuig: 'Er staat een donkere bus voor, met de lichten aan.',
      vlucht: 'Hij is er nog.',
      veilig: 'Ik denk het wel. De deur is op slot.',
      aantal: 'Alleen ik.',
      blijf: 'Ja. Blijf bij me alsjeblieft.',
      rustig: 'Ik probeer het.',
      onderweg: 'Oké. Zonder sirene alsjeblieft.',
      buiten: 'Dat kan niet, dan moet ik langs hem.',
    },
    feit: {
      gebeurd: 'Glasgerinkel, onbekende in de woning',
      waarmee: 'Melder zit boven in de badkamer, deur op slot',
      dader: 'Dader nog binnen, in de keuken',
      signalement: 'Mogelijk twee daders',
      voertuig: 'Donkere bus voor de deur, lichten aan',
      tel: 'Niet terugbellen',
    },
    sleutel: ['adres', 'waarmee', 'dader', 'voertuig'],
    zeg: ['blijf', 'onderweg'],
    verdacht: { n: 1, wie: 'Man, donkere kleding, betrapt in de woning', pak: { slecht: 0 } },
    nodig: [n(['NH', 'HG'], 2)],
    binnen: 780,
    eerste: 'Wij naderen stil. Voordeur staat open.',
    later: {
      tekst: 'Eén verdachte vast, een tweede is de tuinen in gerend. Graag een hond.',
      weg: 'Ze zijn net de tuinen in gerend. Graag een hond.',
      nodig: [n('HG')],
    },
    duur: 700,
    goed: 'Beide inbrekers zijn aangehouden. De bewoonster is ongedeerd.',
    matig: 'Eén inbreker is aangehouden, de ander is ontkomen. De bewoonster is ongedeerd.',
    slecht: 'De inbrekers zijn ontkomen met sieraden en een laptop. De bewoonster is erg geschrokken.',
  },

  {
    id: 'winkeldief',
    soort: ['diefstal'],
    prio: 2,
    waar: [
      { plek: 'arnhem-kronen', nr: 'winkelcentrum', naam: 'Yusuf Demir' },
      { plek: 'zevenaar-markt', nr: '214', naam: 'Bram Kuipers' },
    ],
    stem: 'm',
    oud: 38,
    gemoed: 'kalm',
    geluid: 'straat',
    opening: 'Hallo, met de beveiliging. Wij hebben een winkeldief vast.',
    antw: {
      adres: '{adres} in {plaats}, wij zitten in het kantoor achterin.',
      plaats: '{plaats}.',
      gebeurd: 'Hij liep met een tas vol parfum langs de kassa.',
      naam: '{naam}, beveiliger.',
      tel: 'Ja, prima.',
      waarmee: 'In het kantoor, samen met hem en een collega.',
      dader: 'Ja, hij zit hier op een stoel.',
      wapens: 'Hij had een mesje in zijn zak. Dat hebben we afgepakt.',
      signalement: 'Man, rond de twintig, grijze trui en een pet.',
      voertuig: 'Nee, niks gezien.',
      veilig: 'Ja hoor, hij is nu rustig.',
      aantal: 'Er is niemand gewond.',
      onderweg: 'Dank je, wij wachten.',
    },
    feit: {
      gebeurd: 'Diefstal van parfum, man aangehouden door beveiliging',
      dader: 'Verdachte zit in kantoor',
      wapens: 'Mes afgepakt',
      signalement: 'Man, rond 20, grijze trui, pet',
    },
    sleutel: ['adres', 'dader', 'wapens'],
    zeg: ['onderweg'],
    verdacht: { n: 1, wie: 'Man van rond de 20, grijze trui, winkeldiefstal', pak: { slecht: 0 } },
    nodig: [n('NH')],
    binnen: 1800,
    eerste: 'Verdachte overgenomen van de beveiliging. Wij nemen eerst de aangifte op.',
    duur: 500,
    goed: 'De verdachte is meegenomen en de winkel heeft de spullen terug.',
    matig: 'De verdachte is meegenomen, al moest de beveiliging lang wachten.',
    slecht: 'De beveiliging moest de verdachte laten gaan omdat er niemand kwam.',
  },

  {
    id: 'overlast',
    soort: ['overlast'],
    prio: 3,
    waar: [
      { plek: 'arnhem-steen', nr: '352', naam: 'Gerda Vos' },
      { plek: 'bemmel-dorp', nr: '340', naam: 'Hans Brouwer', stem: 'm' },
    ],
    stem: 'v',
    oud: 63,
    gemoed: 'boos',
    geluid: 'feest',
    opening: 'Dit is nu al de derde dag! Mijn hele vloer staat te trillen van die muziek!',
    antw: {
      adres: '{adres}, {plaats}. De buren op één hoog!',
      plaats: '{plaats}.',
      gebeurd: 'Keiharde muziek, geschreeuw, en ze doen de deur niet open.',
      naam: '{naam}, en schrijf dat maar goed op.',
      tel: 'Ja, ik slaap toch niet.',
      waarmee: 'In mijn eigen woonkamer, waar dacht je?',
      dader: 'Ja natuurlijk, ze zijn binnen aan het feesten.',
      wapens: 'Nee, gewoon herrie.',
      aantal: 'Niemand is gewond. Alleen mijn oren.',
      veilig: 'Ja, maar ik word er gek van.',
      onderweg: 'Dat zeiden jullie gisteren ook!',
      rustig: 'Rustig? Met die herrie?',
    },
    feit: { gebeurd: 'Harde muziek, derde dag op rij', dader: 'Feest op eenhoog', wapens: 'Geen dreiging' },
    sleutel: ['adres', 'gebeurd', 'wapens'],
    zeg: ['onderweg', 'rustig'],
    nodig: [n('NH')],
    binnen: 3600,
    eerste: 'Wij horen de muziek al op straat. Wij gaan praten.',
    duur: 400,
    goed: 'De muziek is uit. De bewoners hebben een waarschuwing gekregen.',
    matig: 'De muziek is uit, maar het heeft lang geduurd.',
    slecht: 'Er kwam niemand. Mevrouw heeft een klacht ingediend.',
  },

  {
    id: 'kat',
    soort: ['dier'],
    prio: 3,
    waar: [
      { plek: 'oosterbeek-utr', nr: '618', naam: 'Ella de Boer' },
      { plek: 'huissen-lang', nr: '355', naam: 'Fleur Maas' },
    ],
    stem: 'v',
    oud: 31,
    gemoed: 'bang',
    geluid: 'wind',
    opening: 'Mijn kat zit al sinds vanmiddag boven in een boom. Hij kan er niet meer uit.',
    antw: {
      adres: '{adres} in {plaats}, in de voortuin.',
      plaats: '{plaats}.',
      gebeurd: 'Hij schrok van een hond en klom omhoog. Nu zit hij op een meter of tien.',
      naam: '{naam}. En de kat heet Pluis.',
      tel: 'Ja, natuurlijk.',
      waarmee: 'Onder de boom, met een blikje tonijn.',
      letsel: 'Hij mauwt heel zielig, maar ik zie geen bloed.',
      aantal: 'Alleen de kat.',
      veilig: 'Ja, ik wel.',
      onderweg: 'O, wat fijn! Dank u wel!',
      afstand: 'Oké, ik klim er niet zelf in.',
    },
    feit: { gebeurd: 'Kat zit op 10 meter in een boom', waarmee: 'Melder staat bij de boom' },
    sleutel: ['adres', 'gebeurd'],
    zeg: ['afstand', 'onderweg'],
    nodig: [n(['TS', 'HW'])],
    binnen: 3600,
    eerste: 'Wij zetten de ladder tegen de boom.',
    duur: 420,
    goed: 'Pluis is veilig beneden en heeft de tonijn opgegeten.',
    matig: 'Pluis is veilig, al werd het een lange avond.',
    slecht: 'Er kwam niemand. De buurman viel van zijn eigen ladder toen hij de kat wilde halen.',
  },

  {
    id: 'autobrand',
    soort: ['brandauto'],
    prio: 1,
    waar: [
      { plek: 'arnhem-kronen', nr: 'parkeerplaats', naam: 'Dennis Post' },
      { plek: 'elst-aam', nr: 'parkeerplaats', naam: 'Ilse Jacobs', stem: 'v' },
    ],
    stem: 'm',
    oud: 24,
    gemoed: 'gehaast',
    geluid: 'vuur',
    opening: 'Er staat hier een auto in de fik, op de parkeerplaats!',
    antw: {
      adres: '{straat} in {plaats}, op de grote parkeerplaats.',
      plaats: '{plaats}.',
      gebeurd: 'Er kwam rook onder de motorkap uit en nu staat de hele voorkant in brand.',
      naam: '{naam}.',
      tel: 'Ja, is goed.',
      waarmee: 'Ik sta een meter of dertig verderop.',
      binnen: 'Nee, de auto is leeg. De eigenaar staat naast me.',
      vuur: 'De voorkant. En de auto ernaast begint ook te roken!',
      rook: 'Zwart, en het stinkt naar plastic.',
      gas: 'De eigenaar zegt dat hij op gas rijdt!',
      gebouw: "Er staat geen gebouw naast, wel andere auto's.",
      aantal: 'Niemand gewond.',
      afstand: 'Oké, ik stuur iedereen weg.',
      dader: 'Nee, het begon vanzelf.',
    },
    feit: {
      gebeurd: 'Auto staat in brand, voorzijde',
      binnen: 'Niemand in de auto',
      vuur: 'Auto ernaast begint te roken',
      gas: 'Auto rijdt op lpg',
    },
    sleutel: ['adres', 'binnen', 'gas', 'vuur'],
    zeg: ['afstand', 'onderweg'],
    nodig: [n('TS'), n('NH')],
    binnen: 780,
    eerste: 'Eén auto in brand, wij blussen met schuim.',
    duur: 600,
    goed: "Het vuur is snel geblust. De auto's ernaast hebben alleen roetschade.",
    matig: "Twee auto's zijn uitgebrand. Niemand is gewond.",
    slecht: "Het vuur sloeg over op vijf auto's voordat de brandweer er was.",
  },

  {
    id: 'fietser',
    soort: ['verkeer'],
    prio: 1,
    waar: [
      { plek: 'nijm-singel', nr: 'ter hoogte van de rotonde', naam: 'Eva Hoekstra' },
      { plek: 'elst-dorp', nr: 'kruising', naam: 'Jeroen Blom', stem: 'm' },
    ],
    stem: 'v',
    oud: 41,
    gemoed: 'bang',
    geluid: 'verkeer',
    opening: 'Er is een meisje aangereden op haar fiets! De auto is doorgereden!',
    antw: {
      adres: 'De {straat} in {plaats}, {nr}.',
      plaats: '{plaats}.',
      gebeurd: 'De auto reed door rood en raakte haar vol. Hij is er gewoon vandoor gegaan.',
      naam: '{naam}.',
      tel: 'Ja.',
      waarmee: 'Ik zit bij haar op de stoep.',
      aantal: 'Eén, een meisje.',
      aanspreekbaar: 'Ja, ze huilt. Ze weet hoe ze heet.',
      ademt: 'Ja.',
      letsel: 'Haar pols staat scheef en ze heeft een wond op haar hoofd.',
      leeftijd: 'Vijftien, zegt ze.',
      voertuig: 'Een zwarte Golf. Het kenteken begon met een G en een T.',
      vlucht: 'Richting de snelweg, heel hard.',
      signalement: 'Een man met een baard, meer zag ik niet.',
      dader: 'Nee, die is weg!',
      druk: 'Ik druk mijn sjaal erop.',
      nietbewegen: 'Ze blijft liggen, ik houd haar warm.',
      rijbaan: "Ja, de auto's rijden eromheen.",
    },
    feit: {
      gebeurd: 'Fietser aangereden, automobilist doorgereden',
      aanspreekbaar: 'Slachtoffer aanspreekbaar',
      letsel: 'Pols gebroken, hoofdwond',
      leeftijd: 'Meisje, 15 jaar',
      voertuig: 'Zwarte Golf, kenteken begint met GT',
      vlucht: 'Gevlucht richting snelweg',
    },
    sleutel: ['adres', 'letsel', 'voertuig', 'vlucht'],
    zeg: ['druk', 'nietbewegen', 'onderweg'],
    nodig: [n('AMB'), n('NH')],
    binnen: 780,
    eerste: 'Slachtoffer is aanspreekbaar. Wij vangen haar op.',
    later: { tekst: 'Getuige zag de zwarte Golf net op de snelweg. Kan verkeer uitkijken?', nodig: [n(['VK', 'NH'])] },
    duur: 700,
    vervoer: true,
    goed: 'Het meisje heeft alleen een gebroken pols. De bestuurder is aangehouden.',
    matig: 'Het meisje is geholpen. De bestuurder is nog niet gevonden.',
    slecht: 'Het meisje lag te lang op straat en de bestuurder is spoorloos.',
  },

  {
    id: 'gaslucht',
    soort: ['gas'],
    prio: 1,
    waar: [
      { plek: 'arnhem-steen', nr: '368', naam: 'Fatima Aydin', detail: 'flat' },
      { plek: 'velp-hoofd', nr: '451', naam: 'Ria Dekker', detail: 'appartement' },
    ],
    stem: 'v',
    oud: 49,
    gemoed: 'bang',
    geluid: 'stil',
    opening: 'Het ruikt hier heel sterk naar gas, in het hele trappenhuis.',
    antw: {
      adres: '{adres} in {plaats}.',
      plaats: '{plaats}.',
      gebeurd: 'Ik kwam thuis en de gaslucht sloeg me in het gezicht. Het komt van de eerste verdieping.',
      naam: '{naam}.',
      tel: 'Ja.',
      waarmee: 'Ik sta nog in het trappenhuis.',
      binnen: 'Ja, er wonen hier acht gezinnen. Bijna iedereen is thuis.',
      gas: 'Ja, heel sterk. Ik krijg er hoofdpijn van.',
      gebouw: 'Een gebouw van vier verdiepingen.',
      vuur: 'Nee, geen vuur.',
      rook: 'Nee, geen rook.',
      aantal: 'Mijn buurjongen is misselijk.',
      buiten: 'Goed. Moet ik aanbellen bij de anderen?',
      opvang: 'Ja, ik wacht aan de overkant.',
      nietterug: 'Oké, ik ga niet meer naar binnen.',
    },
    feit: {
      gebeurd: 'Sterke gaslucht in trappenhuis, eerste verdieping',
      binnen: 'Acht gezinnen, bijna iedereen thuis',
      gebouw: 'Gebouw van vier verdiepingen',
      aantal: 'Eén persoon misselijk',
    },
    sleutel: ['adres', 'gas', 'binnen', 'gebouw'],
    zeg: ['buiten', 'nietterug', 'opvang'],
    nodig: [n('TS'), n('NH')],
    binnen: 780,
    eerste: 'Wij meten gas in het trappenhuis. Wij ontruimen het pand.',
    later: { tekst: 'Eén bewoner is onwel geworden. Graag een ambulance.', nodig: [n('AMB')] },
    duur: 800,
    goed: 'De gaskraan is dicht en iedereen staat veilig buiten.',
    matig: 'Het lek is dicht. Twee bewoners zijn nagekeken in het ziekenhuis.',
    slecht: 'Er volgde een kleine explosie in de hal. Drie bewoners zijn gewond.',
  },

  {
    id: 'allergie',
    soort: ['allergie'],
    prio: 1,
    waar: [
      { plek: 'huissen-lang', nr: '363', naam: 'Kim van Leeuwen' },
      { plek: 'zevenaar-markt', nr: '230', naam: 'Daan Prins', stem: 'm' },
    ],
    stem: 'v',
    oud: 34,
    gemoed: 'paniek',
    geluid: 'stil',
    opening: 'Mijn zoontje heeft noten gegeten en zijn hele gezicht zwelt op!',
    antw: {
      adres: '{adres}, {plaats}!',
      plaats: '{plaats}!',
      gebeurd: 'Hij at een koekje bij de buren. Daar zaten noten in.',
      naam: '{naam}, ik ben zijn ouder.',
      tel: 'Ja!',
      waarmee: 'Thuis, hij zit op mijn schoot.',
      aanspreekbaar: 'Ja, maar hij wordt suf.',
      ademt: 'Hij piept bij het ademen!',
      letsel: 'Zijn lippen zijn dik en hij zit onder de rode vlekken.',
      leeftijd: 'Zes jaar.',
      klachten: 'Ja, hij is allergisch. We hebben een prikpen, maar ik durf niet goed.',
      aantal: 'Alleen hij.',
      rustig: 'Ik probeer het! Kom alsjeblieft snel!',
      opvang: 'De buurman staat al buiten.',
      onderweg: 'Dank u, dank u!',
    },
    feit: {
      gebeurd: 'Kind at noten, allergische reactie',
      ademt: 'Piepende ademhaling',
      letsel: 'Gezicht zwelt op, rode vlekken',
      leeftijd: 'Jongen, 6 jaar',
      klachten: 'Prikpen aanwezig, nog niet gebruikt',
    },
    sleutel: ['adres', 'ademt', 'leeftijd', 'klachten'],
    zeg: ['rustig', 'opvang', 'blijf'],
    nodig: [n('AMB')],
    binnen: 720,
    eerste: 'Medicijn toegediend. Hij ademt al beter.',
    duur: 600,
    vervoer: true,
    goed: 'De jongen knapt snel op en mag morgen weer naar huis.',
    matig: 'De jongen is stabiel, maar moest aan de beademing.',
    slecht: 'De ambulance kwam te laat. De jongen ligt op de intensive care.',
  },

  {
    id: 'tewater',
    terrein: 'water',
    soort: ['water'],
    prio: 1,
    waar: [
      { plek: 'nijm-waalkade', nr: 'bij de brug', naam: 'Stijn Kramer' },
      { plek: 'arnhem-rijnkade', nr: 'bij de steiger', naam: 'Roos van Loon', stem: 'v' },
    ],
    stem: 'm',
    oud: 22,
    gemoed: 'paniek',
    geluid: 'water',
    opening: 'Er is iemand in het water gevallen! Ik zie hem niet meer!',
    antw: {
      adres: 'De {straat} in {plaats}, {nr}!',
      plaats: '{plaats}!',
      gebeurd: 'Hij liep op de rand en gleed uit. Hij dreef weg met de stroom.',
      naam: '{naam}.',
      tel: 'Ja!',
      waarmee: 'Ik ren langs de kade!',
      aantal: 'Eén man.',
      aanspreekbaar: 'Hij riep net nog, nu hoor ik niks.',
      leeftijd: 'Een jaar of twintig.',
      signalement: 'Hij draagt een rode jas!',
      vlucht: 'Hij dreef stroomafwaarts, van de brug af.',
      afstand: 'Oké, ik spring er niet in.',
      klachten: 'Hij had best wat gedronken.',
      onderweg: 'Schiet op, het water is ijskoud!',
    },
    feit: {
      gebeurd: 'Man van de kade in het water gevallen',
      signalement: 'Draagt rode jas',
      vlucht: 'Drijft stroomafwaarts',
      aanspreekbaar: 'Niet meer te horen',
      klachten: 'Had gedronken',
    },
    sleutel: ['adres', 'vlucht', 'signalement'],
    zeg: ['afstand', 'blijf'],
    nodig: [n('WO'), n('AMB'), n('NH')],
    binnen: 600,
    eerste: 'Wij zoeken langs de kade.',
    duur: 800,
    vervoer: true,
    goed: 'Duikers haalden de man snel uit het water. Hij is onderkoeld, maar leeft.',
    matig: 'De man is uit het water gehaald en ligt op de intensive care.',
    slecht: 'De man is te laat gevonden.',
  },

  {
    id: 'vechten',
    soort: ['vechten'],
    prio: 1,
    waar: [
      { plek: 'arnhem-koren', nr: 'voor een café', naam: 'Pim Scholten' },
      { plek: 'nijm-molen', nr: 'voor een café', naam: 'Joris Bos' },
    ],
    stem: 'm',
    oud: 29,
    gemoed: 'gehaast',
    geluid: 'feest',
    opening: 'Ze slaan elkaar hier helemaal kapot voor de deur!',
    antw: {
      adres: '{straat} in {plaats}, {nr}.',
      plaats: '{plaats}.',
      gebeurd: 'Twee groepen kregen ruzie. Het zijn er zeker acht.',
      naam: '{naam}, ik werk achter de bar.',
      tel: 'Ja, maar ik hoor je bijna niet.',
      waarmee: 'Binnen, we hebben de deur op slot gedaan.',
      dader: 'Ja, ze zijn nog volop bezig!',
      wapens: 'Eentje heeft een kapotte fles!',
      signalement: 'De man met de fles heeft een wit shirt en een kaal hoofd.',
      aantal: 'Er ligt er één op de grond.',
      aanspreekbaar: 'Hij beweegt wel, maar hij staat niet op.',
      letsel: 'Hij bloedt uit zijn hoofd.',
      veilig: 'Wij zitten binnen, dus ja.',
      vlucht: 'Ze staan er nog.',
      onderweg: 'Mooi, want dit gaat fout.',
      afstand: 'Ja, we houden iedereen binnen.',
    },
    feit: {
      gebeurd: 'Twee groepen, zeker acht personen',
      wapens: 'Man met kapotte fles',
      signalement: 'Verdachte: wit shirt, kaal',
      aantal: 'Eén persoon op de grond',
      letsel: 'Bloedende hoofdwond',
    },
    sleutel: ['adres', 'wapens', 'aantal', 'signalement'],
    zeg: ['afstand', 'onderweg'],
    verdacht: { n: 1, wie: 'Man, wit shirt en kaal hoofd, sloeg met een fles' },
    nodig: [n(['NH', 'HG', 'VK'], 2)],
    binnen: 600,
    eerste: 'Wij halen de groepen uit elkaar. Eén aanhouding.',
    later: { tekst: 'Slachtoffer met een hoofdwond. Graag een ambulance.', nodig: [n('AMB')] },
    duur: 600,
    goed: 'De rust is terug. Twee aanhoudingen en één lichtgewonde.',
    matig: 'De rust is terug, maar er vielen meer gewonden dan nodig.',
    slecht: 'Het liep uit de hand. Eén man is ernstig gewond geraakt.',
  },

  {
    id: 'vermist',
    soort: ['vermist'],
    prio: 2,
    waar: [
      { plek: 'oosterbeek-utr', nr: '642', naam: 'Carla Smeets' },
      { plek: 'zetten-hoofd', nr: '290', naam: 'Theo Willemsen', stem: 'm' },
    ],
    stem: 'v',
    oud: 55,
    gemoed: 'bang',
    geluid: 'wind',
    opening: 'Mijn vader is weg. Hij is dement en hij loopt ergens buiten.',
    antw: {
      adres: '{adres} in {plaats}. Daar woont hij.',
      plaats: '{plaats}.',
      gebeurd: 'De voordeur stond open toen ik kwam. Hij is zeker een half uur weg.',
      naam: '{naam}, ik ben zijn kind.',
      tel: 'Ja, ik heb mijn telefoon bij me.',
      waarmee: 'Ik loop door de straat te zoeken.',
      signalement: 'Klein, grijs haar, blauwe pyjama en pantoffels.',
      leeftijd: 'Tweeëntachtig.',
      klachten: 'Dementie, en hij heeft suikerziekte.',
      vlucht: 'Vroeger liep hij altijd naar het bos.',
      aanspreekbaar: 'Hij praat wel, maar hij weet vaak niet waar hij is.',
      voertuig: 'Nee, hij rijdt niet meer. Hij is lopend.',
      blijf: 'Ja, ik blijf zoeken.',
      onderweg: 'Dank u wel. Het is zo koud buiten.',
    },
    feit: {
      gebeurd: 'Vader met dementie een half uur vermist',
      signalement: 'Klein, grijs haar, blauwe pyjama, pantoffels',
      leeftijd: 'Man, 82 jaar',
      klachten: 'Dementie, suikerziekte',
      vlucht: 'Mogelijk richting bos',
    },
    sleutel: ['adres', 'signalement', 'klachten', 'vlucht'],
    zeg: ['rustig', 'onderweg'],
    nodig: [n('NH')],
    binnen: 1200,
    eerste: 'Wij beginnen met zoeken rond het huis.',
    later: { tekst: 'Nog geen spoor. Een hond kan hier echt helpen.', nodig: [n('HG')] },
    duur: 700,
    goed: 'De hond vond meneer bij een bankje in het bos. Hij is koud, maar ongedeerd.',
    matig: 'Meneer is gevonden en wordt in het ziekenhuis opgewarmd.',
    slecht: 'Meneer is pas diep in de nacht gevonden, zwaar onderkoeld.',
  },

  {
    id: 'boom',
    soort: ['storm'],
    prio: 2,
    waar: [
      { plek: 'a325-elst', nr: 'noordbaan', naam: 'Wim Arends', detail: 'A325' },
      { plek: 'elst-aam', nr: 'bij het tankstation', naam: 'Joke Lammers', stem: 'v', detail: 'Nieuwe Aamsestraat' },
    ],
    stem: 'm',
    oud: 52,
    gemoed: 'kalm',
    geluid: 'wind',
    opening: 'Hallo. Er ligt hier een dikke boom over de weg.',
    antw: {
      adres: 'De {detail} bij {plaats}, {nr}.',
      plaats: 'Bij {plaats}.',
      gebeurd: 'Omgewaaid, denk ik. Hij ligt over de hele weg.',
      naam: '{naam}.',
      tel: 'Ja hoor.',
      waarmee: 'In mijn auto, met de alarmlichten aan.',
      rijbaan: 'Nee, er kan niemand langs. Er staat al een rij.',
      bekneld: 'Nee, er is niemand geraakt.',
      aantal: 'Geen gewonden.',
      gas: 'Er hangt wel een lantaarnpaal scheef, met losse draden.',
      paal: 'Die zie ik hier niet.',
      veilig: 'Ja, ik sta er ver genoeg vanaf.',
      afstand: 'Doe ik.',
    },
    feit: {
      gebeurd: 'Boom over de volle breedte van de weg',
      rijbaan: 'Weg volledig versperd',
      aantal: 'Geen gewonden',
      gas: 'Lantaarnpaal scheef, losse draden',
    },
    sleutel: ['adres', 'rijbaan', 'aantal'],
    zeg: ['afstand', 'onderweg'],
    nodig: [n('TS'), n(['NH', 'VK'])],
    binnen: 1500,
    eerste: 'Wij beginnen met zagen. Politie regelt het verkeer.',
    duur: 700,
    goed: 'De weg is vrij. Er zijn geen gewonden.',
    matig: 'De weg is vrij, maar er stond lang file.',
    slecht: 'Een motorrijder zag de boom te laat en raakte gewond.',
  },

  {
    id: 'hart',
    soort: ['hart'],
    prio: 1,
    waar: [
      { plek: 'bemmel-dorp', nr: '352', naam: 'Bep Gerritsen' },
      { plek: 'elst-valburg', nr: '336', naam: 'Tonnie Derksen' },
    ],
    stem: 'v',
    oud: 68,
    gemoed: 'bang',
    geluid: 'stil',
    opening: "Mijn man heeft zo'n druk op zijn borst. Hij zweet helemaal.",
    antw: {
      adres: '{adres} in {plaats}.',
      plaats: '{plaats}.',
      gebeurd: 'Het begon een kwartier geleden, zomaar op de bank.',
      naam: '{naam}.',
      tel: 'Ja, dat is goed.',
      waarmee: 'In de woonkamer, bij hem.',
      aanspreekbaar: 'Ja, maar hij zegt niet veel.',
      ademt: 'Hij ademt wel snel.',
      letsel: 'De pijn trekt naar zijn arm en zijn kaak.',
      leeftijd: 'Zeventig.',
      klachten: 'Hij is vijf jaar geleden gedotterd.',
      aantal: 'Alleen hij.',
      rustig: 'Ja. Ik houd zijn hand vast.',
      opvang: 'Ik zet de deur open en doe het licht aan.',
      onderweg: 'Gelukkig.',
    },
    feit: {
      gebeurd: 'Druk op de borst sinds een kwartier',
      letsel: 'Pijn straalt uit naar arm en kaak',
      leeftijd: 'Man, 70 jaar',
      klachten: 'Eerder gedotterd',
      ademt: 'Snelle ademhaling',
    },
    sleutel: ['adres', 'aanspreekbaar', 'letsel', 'klachten'],
    zeg: ['rustig', 'opvang', 'blijf'],
    nodig: [n('AMB')],
    binnen: 840,
    eerste: 'Hartfilmpje gemaakt. Wij gaan zo snel mogelijk naar het ziekenhuis.',
    duur: 420,
    vervoer: true,
    goed: 'Meneer is op tijd gedotterd en herstelt goed.',
    matig: 'Meneer is gedotterd, maar zijn hart heeft schade.',
    slecht: 'Meneer kreeg een hartstilstand voordat de ambulance er was.',
  },

  {
    id: 'overval',
    soort: ['overval'],
    prio: 1,
    waar: [
      { plek: 'elst-aam', nr: 'tankstation', naam: 'Mo El Amrani' },
      { plek: 'nijm-singel', nr: 'tankstation', naam: 'Lars Dijkstra' },
    ],
    stem: 'm',
    oud: 21,
    gemoed: 'paniek',
    geluid: 'straat',
    opening: 'Ik ben net overvallen! Ze zijn net weg!',
    antw: {
      adres: 'Het {nr} aan de {straat}, {plaats}.',
      plaats: '{plaats}.',
      gebeurd: 'Twee jongens kwamen binnen en wilden de kassa. Ze hebben alles meegenomen.',
      naam: '{naam}, ik werk hier.',
      tel: 'Ja, bel de winkel maar.',
      waarmee: 'Achter de toonbank. Ik heb de deur op slot.',
      dader: 'Nee, een minuut geleden weggereden.',
      wapens: 'Ja, een pistool! Of het echt was weet ik niet.',
      signalement: 'Zwarte kleding, bivakmutsen. Eén had felgroene schoenen.',
      voertuig: 'Een grijze scooter zonder kenteken.',
      vlucht: 'Richting het centrum.',
      aantal: 'Ik heb niks, alleen heel erg geschrokken.',
      veilig: 'Ik denk het wel.',
      rustig: 'Ik tril helemaal.',
      onderweg: 'Oké. Ik raak niks aan.',
    },
    feit: {
      gebeurd: 'Overval op tankstation door twee personen',
      wapens: 'Vuurwapen gezien',
      signalement: 'Zwarte kleding, één met felgroene schoenen',
      voertuig: 'Grijze scooter zonder kenteken',
      vlucht: 'Gevlucht richting centrum',
      aantal: 'Geen gewonden',
    },
    sleutel: ['adres', 'wapens', 'signalement', 'vlucht', 'voertuig'],
    zeg: ['rustig', 'onderweg'],
    verdacht: { n: 2, wie: 'Jongen in zwarte kleding, overval op een tankstation', pak: { matig: 1, slecht: 0 } },
    nodig: [n('NH', 2)],
    binnen: 600,
    eerste: 'Medewerker opgevangen. Wij kijken uit naar de scooter.',
    later: { tekst: 'Scooter gevonden in de bosjes. Graag een hond om te zoeken.', nodig: [n('HG')] },
    duur: 700,
    goed: 'Beide verdachten zijn aangehouden, met de buit.',
    matig: 'Eén verdachte is aangehouden. De ander is nog weg.',
    slecht: 'De overvallers zijn ontkomen.',
  },

  {
    id: 'container',
    soort: ['brandbuiten'],
    prio: 2,
    waar: [
      { plek: 'arnhem-station', nr: 'achterzijde', naam: 'Nadia Hassan' },
      { plek: 'nijm-markt', nr: 'steeg achter de winkels', naam: 'Koen Visser', stem: 'm' },
    ],
    stem: 'v',
    oud: 33,
    gemoed: 'kalm',
    geluid: 'straat',
    opening: 'Hallo, er staat een vuilcontainer in brand.',
    antw: {
      adres: '{straat} in {plaats}, {nr}.',
      plaats: '{plaats}.',
      gebeurd: 'Een grote container vol karton, de vlammen komen eruit.',
      naam: '{naam}.',
      tel: 'Ja, prima.',
      waarmee: 'Aan de overkant.',
      vuur: 'In de container. Hij staat wel dicht tegen een muur.',
      gebouw: 'Er staat een gebouw vlak naast, ongeveer een meter.',
      rook: 'Grijs.',
      binnen: 'In dat gebouw is het donker, volgens mij is er niemand.',
      gas: 'Nee, ik ruik alleen brand.',
      dader: 'Ik zag net twee jongens wegrennen.',
      signalement: 'Twee jongens met rugzakken, meer niet.',
      aantal: 'Niemand gewond.',
      afstand: 'Ja, ik blijf hier.',
    },
    feit: {
      gebeurd: 'Container met karton in brand',
      vuur: 'Staat dicht tegen een muur',
      gebouw: 'Gebouw op één meter afstand',
      dader: 'Twee jongens weggerend',
    },
    sleutel: ['adres', 'vuur', 'gebouw'],
    zeg: ['afstand', 'onderweg'],
    nodig: [n('TS')],
    binnen: 1080,
    eerste: 'Containerbrand, wij hebben het zo uit.',
    duur: 400,
    goed: 'Het vuur is uit. De muur is alleen zwart geworden.',
    matig: 'Het vuur is uit, maar de gevel heeft schade.',
    slecht: 'Het vuur sloeg over op het gebouw.',
  },

  {
    id: 'vraagje',
    soort: ['overlast'],
    prio: 3,
    waar: [
      { plek: 'arnhem-steen', nr: '374', naam: 'Henk Lubbers' },
      { plek: 'velp-hoofd', nr: '465', naam: 'Dirk Evers' },
    ],
    stem: 'm',
    oud: 71,
    gemoed: 'verward',
    geluid: 'stil',
    opening: 'Hallo, mijn fiets is vorige week gestolen. Hoe zit het daarmee?',
    antw: {
      adres: 'Ik woon op {adres}, in {plaats}.',
      plaats: '{plaats}.',
      gebeurd: 'Vorige week dinsdag stond hij er nog. Woensdag was hij weg.',
      naam: '{naam}.',
      tel: 'Ja, ik ben gewoon thuis.',
      waarmee: 'Thuis, in mijn stoel.',
      dader: 'Nee, die is allang weg.',
      wapens: 'Nee, het is een fiets.',
      aantal: 'Nee hoor, met mij gaat het prima.',
      signalement: 'De fiets is groen, met een mandje.',
      veilig: 'Ja, ik zit gewoon thuis.',
      verwijs: 'O, is dit geen goed nummer? Dan bel ik dat andere. Dank u wel!',
      huisarts: 'De huisarts? Voor mijn fiets?',
      onderweg: 'Nu? Hierheen? Dat hoeft echt niet.',
    },
    feit: { gebeurd: 'Fiets vorige week gestolen, geen spoed' },
    sleutel: ['gebeurd'],
    zeg: ['verwijs'],
    nodig: [],
    binnen: 0,
    eerste: '',
    duur: 0,
    geen: 'verwijs',
    goed: 'Je hebt meneer netjes doorverwezen. De lijn was snel weer vrij.',
    matig: 'Meneer is doorverwezen, maar hield de lijn lang bezet.',
    slecht: 'Er reed een eenheid voor een fiets die vorige week is gestolen.',
  },

  {
    id: 'griep',
    soort: ['val'],
    prio: 3,
    waar: [
      { plek: 'elst-dorp', nr: '396', naam: 'Anouk Peeters' },
      { plek: 'lent-laauwik', nr: '226', naam: 'Sven Bosman', stem: 'm' },
    ],
    stem: 'v',
    oud: 26,
    gemoed: 'verward',
    geluid: 'stil',
    opening: 'Hoi, ik ben al drie dagen verkouden en mijn keel doet pijn.',
    antw: {
      adres: '{adres} in {plaats}. Komen jullie langs?',
      plaats: '{plaats}.',
      gebeurd: 'Ik snotter en ik hoest. Ik wil graag iets tegen de keelpijn.',
      naam: '{naam}.',
      tel: 'Ja.',
      waarmee: 'Op de bank, onder een deken.',
      aanspreekbaar: 'Ik praat toch gewoon met je?',
      ademt: 'Ja, alleen mijn neus zit dicht.',
      klachten: 'Nee, verder ben ik gezond.',
      leeftijd: 'Zesentwintig.',
      letsel: 'Alleen keelpijn.',
      aantal: 'Alleen ik.',
      huisarts: 'O ja, dat is misschien handiger. Bedankt!',
      verwijs: 'Is dat de dokter?',
      onderweg: 'Echt? Met een ambulance?',
    },
    feit: { gebeurd: 'Verkouden en keelpijn, geen spoed', ademt: 'Ademt normaal', klachten: 'Verder gezond' },
    sleutel: ['gebeurd', 'ademt'],
    zeg: ['huisarts'],
    nodig: [],
    binnen: 0,
    eerste: '',
    duur: 0,
    geen: 'huisarts',
    goed: 'Je hebt de beller doorverwezen naar de huisarts. De lijn was snel weer vrij.',
    matig: 'De beller is doorverwezen, maar hield de lijn lang bezet.',
    slecht: 'Er reed een ambulance voor een verkoudheid.',
  },
  {
    id: 'beroerte',
    soort: ['beroerte'],
    prio: 1,
    waar: [
      { plek: 'arnhem-velper', nr: '412', naam: 'Ans Hermans' },
      { plek: 'nijm-graaf', nr: '388', naam: 'Greet Lamers' },
    ],
    stem: 'v',
    oud: 70,
    gemoed: 'bang',
    geluid: 'stil',
    opening: 'Mijn man praat ineens heel raar en zijn mond hangt scheef.',
    antw: {
      adres: '{adres}.',
      plaats: 'In {plaats}.',
      gebeurd: 'Hij wilde koffie pakken en liet zijn kopje vallen. Nu komt er alleen gebrabbel uit.',
      naam: '{naam}.',
      tel: 'Ja, dit is ons huisnummer.',
      waarmee: 'Naast hem, in de keuken.',
      aanspreekbaar: 'Hij kijkt me aan, maar hij kan niets zeggen.',
      ademt: 'Ja, dat gaat gewoon.',
      letsel: 'Zijn rechterarm hangt er slap bij.',
      leeftijd: 'Hij is vierenzeventig.',
      klachten: 'Hij heeft een hoge bloeddruk.',
      aantal: 'Alleen mijn man.',
      nietbewegen: 'Goed, hij blijft op de stoel zitten.',
      onderweg: 'Dank u. Wilt u snel zijn?',
      rustig: 'Ik probeer het.',
      opvang: 'Ik doe de buitenlamp aan.',
    },
    feit: {
      gebeurd: 'Praat onduidelijk, scheve mond',
      letsel: 'Rechterarm verlamd',
      aanspreekbaar: 'Bij kennis, kan niet praten',
      ademt: 'Ademt normaal',
      leeftijd: 'Man, 74 jaar',
      klachten: 'Hoge bloeddruk',
    },
    sleutel: ['adres', 'aanspreekbaar', 'letsel', 'klachten'],
    zeg: ['nietbewegen', 'opvang', 'onderweg'],
    nodig: [n('AMB')],
    binnen: 840,
    eerste: 'Duidelijke beroerte, begin van de klachten is bekend. Wij pakken hem snel in.',
    duur: 420,
    vervoer: true,
    goed: 'Hij was op tijd bij de beroertezorg. Het praten komt langzaam terug.',
    matig: 'Hij wordt behandeld, maar zijn arm blijft voorlopig zwak.',
    slecht: 'De behandeling kwam te laat om blijvende schade te voorkomen.',
  },

  {
    id: 'bevalling',
    soort: ['bevalling'],
    prio: 1,
    waar: [
      { plek: 'huissen-kar', nr: '356', naam: 'Rick Jansen' },
      { plek: 'westerv-dorp', nr: '344', naam: 'Wouter Kamp' },
    ],
    stem: 'm',
    oud: 31,
    gemoed: 'paniek',
    geluid: 'stil',
    opening: 'Mijn vrouw moet bevallen! We halen het ziekenhuis niet meer!',
    antw: {
      adres: '{adres}!',
      plaats: '{plaats}!',
      gebeurd: 'De vliezen zijn gebroken en ze moet persen!',
      naam: '{naam}.',
      tel: 'Ja, ja!',
      waarmee: 'In de slaapkamer, bij haar.',
      aanspreekbaar: 'Ja, ze schreeuwt tegen mij!',
      ademt: 'Ja, ze puft.',
      letsel: 'Ze heeft veel pijn. Ik zie het hoofdje al!',
      leeftijd: 'Ze is dertig.',
      klachten: 'Het is ons tweede kind. De vorige ging ook snel.',
      aantal: 'Mijn vrouw. En straks de baby!',
      nietbewegen: 'Oké, ze blijft liggen. Ik pak handdoeken.',
      onderweg: 'Gelukkig! Schiet op!',
      rustig: 'Ja. Rustig. Rustig.',
      opvang: 'De buurvrouw staat al buiten.',
    },
    feit: {
      gebeurd: 'Bevalling thuis, vliezen gebroken, persdrang',
      letsel: 'Hoofdje zichtbaar',
      leeftijd: 'Vrouw, 30 jaar',
      klachten: 'Tweede kind, vorige ging snel',
    },
    sleutel: ['adres', 'letsel', 'klachten'],
    zeg: ['nietbewegen', 'rustig', 'onderweg'],
    nodig: [n('AMB')],
    binnen: 780,
    eerste: 'De baby is er al. Moeder en kind maken het goed.',
    duur: 600,
    vervoer: true,
    goed: 'Een gezonde dochter. Moeder en kind liggen samen warm in het ziekenhuis.',
    matig: 'Moeder en kind maken het goed, maar vader moest het lang alleen doen.',
    slecht: 'De ambulance kwam laat. Moeder verloor veel bloed en ligt op de intensive care.',
  },

  {
    id: 'motor',
    soort: ['zwaar', 'verkeer'],
    prio: 1,
    waar: [
      { plek: 'a15-valburg', nr: 'rechts 155,2', naam: 'Marcel Peters', detail: 'A15' },
      { plek: 'a325-elst', nr: 'zuidbaan', naam: 'Sandra Koster', stem: 'v', detail: 'A325' },
    ],
    terrein: 'snelweg',
    stem: 'm',
    oud: 39,
    gemoed: 'paniek',
    geluid: 'verkeer',
    opening: 'Een motorrijder is gevallen en tegen de vangrail geklapt! Hij ligt heel stil!',
    antw: {
      adres: 'Op de {detail}, bij {plaats}!',
      plaats: 'Vlak bij {plaats}.',
      paal: 'Er staat {nr}.',
      gebeurd: 'Hij gleed weg en klapte met een klap op de vangrail.',
      naam: '{naam}.',
      tel: 'Ja!',
      waarmee: 'Ik zit naast hem, op de vluchtstrook.',
      aanspreekbaar: 'Hij doet zijn ogen open, maar hij zegt niets.',
      ademt: 'Ja, maar heel oppervlakkig.',
      letsel: 'Zijn been ligt raar en hij heeft pijn aan zijn buik.',
      leeftijd: 'Veertig, denk ik.',
      aantal: 'Alleen hij.',
      rijbaan: 'Zijn motor ligt op de linkerbaan. Iedereen remt!',
      bekneld: 'Nee, hij ligt los.',
      gas: 'Er loopt benzine uit de motor.',
      nietbewegen: 'Ik laat zijn helm op en houd hem stil.',
      afstand: 'Anderen zetten hun auto dwars.',
      onderweg: 'Oké. Snel alsjeblieft.',
    },
    feit: {
      gebeurd: 'Motorrijder tegen de vangrail',
      paal: 'Locatie {nr}',
      aanspreekbaar: 'Ogen open, reageert niet',
      ademt: 'Ademt oppervlakkig',
      letsel: 'Beenbreuk, pijn aan buik',
      rijbaan: 'Motor op de linkerbaan',
      gas: 'Er lekt benzine',
    },
    sleutel: ['adres', 'aanspreekbaar', 'ademt', 'rijbaan'],
    zeg: ['nietbewegen', 'afstand', 'onderweg'],
    nodig: [n('AMB'), n(['VK', 'NH'])],
    binnen: 780,
    eerste: 'Motorrijder met zwaar letsel aan borst en bekken. Wij zijn bezig.',
    duur: 900,
    vervoer: true,
    goed: 'De arts van de helikopter hield hem stabiel. Hij is geopereerd en komt er bovenop.',
    matig: 'Hij leeft, maar het herstel gaat lang duren.',
    slecht: 'Hij kwam te laat op de operatiekamer en vecht voor zijn leven.',
  },

  {
    id: 'kind',
    soort: ['kind'],
    prio: 1,
    waar: [
      { plek: 'nijm-hatert', nr: '422', naam: 'Samira Bouali' },
      { plek: 'duiven-rijks', nr: '366', naam: 'Linda Wolters' },
    ],
    stem: 'v',
    oud: 33,
    gemoed: 'paniek',
    geluid: 'stil',
    opening: 'Mijn zoontje schokt helemaal! Hij reageert niet op mij!',
    antw: {
      adres: '{adres}!',
      plaats: 'In {plaats}!',
      gebeurd: 'Hij had koorts en ineens begon hij te schokken!',
      naam: '{naam}.',
      tel: 'Ja!',
      waarmee: 'Naast zijn bedje.',
      aanspreekbaar: 'Hij kijkt weg. Wacht, het schokken stopt nu.',
      ademt: 'Ja, hij ademt weer. Hij snurkt een beetje.',
      letsel: 'Hij heeft niets geraakt.',
      leeftijd: 'Hij is twee.',
      klachten: 'Sinds gisteren koorts, bijna veertig graden.',
      aantal: 'Alleen mijn zoontje.',
      nietbewegen: 'Ik leg hem op zijn zij.',
      rustig: 'Oké. Hij wordt rustiger.',
      onderweg: 'Dank u wel. Dank u.',
      opvang: 'Mijn dochter doet de deur open.',
    },
    feit: {
      gebeurd: 'Kind met schokken, hoge koorts',
      aanspreekbaar: 'Schokken gestopt, nog suf',
      ademt: 'Ademt weer',
      leeftijd: 'Jongen, 2 jaar',
      klachten: 'Koorts bijna 40 graden',
    },
    sleutel: ['adres', 'ademt', 'leeftijd', 'klachten'],
    zeg: ['nietbewegen', 'rustig', 'onderweg'],
    nodig: [n('AMB')],
    binnen: 780,
    eerste: 'Kind is weer bij. Koortsstuip, wij nemen hem mee voor controle.',
    duur: 420,
    vervoer: true,
    goed: 'Het jongetje mocht de volgende ochtend alweer naar huis.',
    matig: 'Het jongetje is in orde, maar zijn moeder zat lang in angst.',
    slecht: 'Het schokken begon opnieuw voordat er hulp was.',
  },

  {
    id: 'bus',
    soort: ['meer', 'verkeer'],
    prio: 1,
    waar: [
      { plek: 'arnhem-huis', nr: 'bij de halte', naam: 'Ingrid Mulder' },
      { plek: 'nijm-weurt', nr: 'bij het stoplicht', naam: 'Paul Reijnders', stem: 'm' },
    ],
    stem: 'v',
    oud: 47,
    gemoed: 'gehaast',
    geluid: 'straat',
    opening: 'Een stadsbus is tegen een boom gereden. Er zitten mensen in met bloed op hun gezicht.',
    antw: {
      adres: 'Op de {straat}, {nr}.',
      plaats: '{plaats}.',
      gebeurd: 'De bus week uit voor een fietser en reed vol tegen een boom.',
      naam: '{naam}.',
      tel: 'Ja hoor.',
      waarmee: 'Ik sta bij de voordeur van de bus.',
      aantal: 'Ik tel er drie die iets hebben. De rest loopt al buiten.',
      aanspreekbaar: 'Ja, iedereen praat.',
      ademt: 'Ja, allemaal.',
      letsel: 'Een man houdt zijn pols vast. Een vrouw heeft pijn in haar nek.',
      bekneld: 'Nee, de deuren gaan open.',
      leeftijd: 'Van alles door elkaar.',
      gas: 'Ik ruik niets. De motor is uit.',
      rijbaan: 'De bus staat half op de weg.',
      nietbewegen: 'Ik zeg tegen die mevrouw dat ze stil moet zitten.',
      opvang: 'Ik ga op de weg staan zwaaien.',
      onderweg: 'Mooi. Ik blijf hier.',
    },
    feit: {
      gebeurd: 'Stadsbus tegen boom',
      aantal: 'Drie gewonden',
      aanspreekbaar: 'Allen aanspreekbaar',
      letsel: 'Polsletsel en nekpijn',
      bekneld: 'Niemand bekneld',
      rijbaan: 'Bus staat half op de weg',
    },
    sleutel: ['adres', 'aantal', 'bekneld', 'aanspreekbaar'],
    zeg: ['nietbewegen', 'opvang', 'onderweg'],
    nodig: [n('AMB', 2), n('TS'), n(['NH', 'VK'])],
    binnen: 840,
    eerste: 'Drie gewonden in de bus, wij verdelen ze op urgentie.',
    duur: 1000,
    vervoer: true,
    goed: 'Alle passagiers zijn geholpen. De twee gewonden mochten dezelfde avond naar huis.',
    matig: 'Iedereen is geholpen, al moesten gewonden lang wachten.',
    slecht: 'Gewonden zaten lang in de kou te wachten op een ambulance.',
  },

  {
    id: 'steek',
    soort: ['steek', 'vechten'],
    prio: 1,
    waar: [
      { plek: 'arnhem-steen', nr: 'voor de snackbar', naam: 'Kevin Smit' },
      { plek: 'nijm-molen', nr: 'voor een kroeg', naam: 'Naomi Bakx', stem: 'v' },
    ],
    stem: 'm',
    oud: 24,
    gemoed: 'paniek',
    geluid: 'straat',
    opening: 'Er is iemand gestoken! Hij ligt hier op de stoep en hij bloedt!',
    antw: {
      adres: '{straat}, {nr}!',
      plaats: '{plaats}!',
      gebeurd: 'Twee gasten kregen ruzie en toen trok er één een mes!',
      naam: '{naam}.',
      tel: 'Ja man!',
      waarmee: 'Ik zit naast hem.',
      dader: 'Weg! Hij rende richting het station.',
      wapens: 'Een mes. Hij heeft het nog bij zich!',
      signalement: 'Zwarte jas, wit petje, lichte broek. Lang.',
      vlucht: 'Naar het station.',
      veilig: 'Ja, er staan veel mensen om ons heen.',
      aantal: 'Eén.',
      aanspreekbaar: 'Ja, maar hij wordt slap.',
      ademt: 'Ja, snel.',
      letsel: 'Links in zijn buik. Het bloedt hard.',
      leeftijd: 'Begin twintig.',
      druk: 'Ik druk mijn trui erop!',
      afstand: 'Ik laat hem niet alleen!',
      onderweg: 'Schiet op, alsjeblieft!',
    },
    feit: {
      gebeurd: 'Steekpartij na ruzie op straat',
      dader: 'Verdachte te voet weg',
      wapens: 'Verdachte heeft mes bij zich',
      signalement: 'Zwarte jas, wit petje, lichte broek, lang',
      vlucht: 'Richting station',
      letsel: 'Steekwond in buik, veel bloed',
      aanspreekbaar: 'Bij kennis, wordt zwakker',
    },
    sleutel: ['adres', 'wapens', 'dader', 'signalement', 'letsel'],
    zeg: ['druk', 'onderweg'],
    verdacht: { n: 1, wie: 'Man, zwarte jas en wit petje, steekpartij', pak: { matig: 0, slecht: 0 } },
    nodig: [n(['NH', 'HG', 'VK'], 2), n('AMB')],
    binnen: 600,
    eerste: 'Slachtoffer met steekwond in de buik. De omgeving is veilig, wij zoeken naar de verdachte.',
    duur: 900,
    vervoer: true,
    goed: 'Het slachtoffer is geopereerd en stabiel. De verdachte is twee straten verder aangehouden.',
    matig: 'Het slachtoffer leeft. De verdachte is nog niet gevonden.',
    slecht: 'Het slachtoffer verloor te veel bloed en is er heel slecht aan toe.',
  },

  {
    id: 'verward',
    soort: ['verward', 'ruzie'],
    prio: 2,
    waar: [
      { plek: 'elst-zuid', nr: 'bij de supermarkt', naam: 'Wendy Arts' },
      { plek: 'wijchen-oost', nr: 'bij het bushokje', naam: 'Ben Thijssen', stem: 'm' },
    ],
    stem: 'v',
    oud: 42,
    gemoed: 'kalm',
    geluid: 'straat',
    opening: 'Er loopt een man op blote voeten over straat. Hij praat hardop en lijkt in de war.',
    antw: {
      adres: '{straat}, {nr}.',
      plaats: 'In {plaats}.',
      gebeurd: 'Hij loopt heen en weer over de weg en praat tegen niemand.',
      naam: '{naam}.',
      tel: 'Prima.',
      waarmee: 'Ik zit in mijn auto.',
      wapens: 'Nee, hij heeft alleen een plastic tas.',
      dader: 'Hij is er nog, ja.',
      signalement: 'Man van een jaar of vijftig, joggingbroek, geen schoenen.',
      veilig: 'Ja, ik zit binnen. Hij doet niemand iets.',
      aantal: 'Alleen deze man.',
      letsel: 'Zijn voeten bloeden een beetje.',
      aanspreekbaar: 'Hij geeft geen antwoord als je iets vraagt.',
      rijbaan: 'Auto’s moeten om hem heen rijden.',
      leeftijd: 'Vijftig, ongeveer.',
      afstand: 'Ik blijf in de auto.',
      onderweg: 'Fijn, ik houd hem in de gaten.',
      blijf: 'Ja hoor, ik wacht.',
    },
    feit: {
      gebeurd: 'Verwarde man op straat',
      wapens: 'Geen wapens gezien',
      signalement: 'Man, rond de 50, joggingbroek, blote voeten',
      letsel: 'Schaafwonden aan voeten',
      rijbaan: 'Loopt op de rijbaan',
      veilig: 'Niet dreigend',
    },
    sleutel: ['adres', 'wapens', 'signalement'],
    zeg: ['afstand', 'blijf', 'onderweg'],
    nodig: [n('NH')],
    binnen: 1200,
    eerste: 'Contact met meneer. Hij is rustig, maar kan hier niet blijven.',
    duur: 500,
    goed: 'Meneer is rustig meegegaan. De crisisdienst zorgt voor opvang.',
    matig: 'Meneer is opgevangen, na lang wachten in de kou.',
    slecht: 'Meneer liep de drukke weg op voordat er iemand was.',
  },

  {
    id: 'burenruzie',
    soort: ['ruzie', 'vechten'],
    prio: 2,
    waar: [
      { plek: 'arnhem-witt', nr: '388', naam: 'Miranda Evers' },
      { plek: 'heteren-dorp', nr: '334', naam: 'Gerrit Vonk', stem: 'm' },
    ],
    stem: 'v',
    oud: 51,
    gemoed: 'boos',
    geluid: 'straat',
    opening: 'Mijn buurman staat op mijn deur te bonken en hij gooit met spullen. Ik ben het zat!',
    antw: {
      adres: '{adres}.',
      plaats: '{plaats}, waar anders.',
      gebeurd: 'Hij is kwaad over de schutting. Nu schopt hij mijn plantenbakken kapot.',
      naam: '{naam}.',
      tel: 'Ja.',
      waarmee: 'Binnen, achter de voordeur.',
      dader: 'Hij staat er nog. Hoor je hem?',
      wapens: 'Nee, alleen een hark. Die ligt nu op de grond.',
      signalement: 'Kale man in een blauwe overall.',
      veilig: 'De deur zit op slot.',
      aantal: 'Niemand is gewond. Nog niet.',
      letsel: 'Nee, niets.',
      afstand: 'Ik doe echt niet open.',
      buiten: 'Naar buiten? Echt niet.',
      rustig: 'Dat is makkelijk gezegd.',
      onderweg: 'Dat werd tijd.',
      blijf: 'Schiet dan wel op.',
    },
    feit: {
      gebeurd: 'Ruzie over schutting, buurman vernielt spullen',
      dader: 'Buurman nog ter plaatse',
      wapens: 'Geen wapens, wel een hark',
      signalement: 'Kale man, blauwe overall',
      veilig: 'Melder binnen, deur op slot',
    },
    sleutel: ['adres', 'dader', 'wapens', 'veilig'],
    zeg: ['afstand', 'rustig', 'onderweg'],
    nodig: [n('NH')],
    binnen: 1200,
    eerste: 'Partijen uit elkaar gehaald. Wij praten met beide buren.',
    duur: 500,
    goed: 'De buren hebben beloofd om met buurtbemiddeling te praten.',
    matig: 'Het is rustig, maar de voordeur is beschadigd.',
    slecht: 'De ruit ging eruit voordat er politie was.',
  },

  {
    id: 'spookrijder',
    soort: ['spook'],
    prio: 1,
    waar: [
      { plek: 'a50-heteren', nr: 'links 158,3', naam: 'Anja Vermeer', detail: 'A50' },
      { plek: 'a15-elst', nr: 'rechts 160,1', naam: 'Harm Kuiper', stem: 'm', detail: 'A15' },
    ],
    terrein: 'snelweg',
    stem: 'v',
    oud: 45,
    gemoed: 'bang',
    geluid: 'verkeer',
    opening: 'Er kwam net een auto recht op mij af! Hij rijdt tegen het verkeer in!',
    antw: {
      adres: 'Op de {detail}, bij {plaats}.',
      plaats: 'Ik reed net langs {plaats}.',
      paal: 'Ik zag {nr} staan, net daarvoor.',
      gebeurd: 'Hij reed op mijn rijstrook, de verkeerde kant op. Ik kon net uitwijken.',
      naam: '{naam}.',
      tel: 'Ja, ik bel handsfree.',
      waarmee: 'Ik sta nu op een parkeerplaats. Ik tril helemaal.',
      voertuig: 'Een kleine grijze auto. Een oudere man achter het stuur, dacht ik.',
      vlucht: 'Hij reed richting de volgende afrit.',
      aantal: 'Ik heb niets geraakt.',
      letsel: 'Nee, ik ben alleen geschrokken.',
      rijbaan: 'Er rijdt nog van alles.',
      veilig: 'Ja, ik sta stil.',
      signalement: 'Meer dan een oudere man zag ik niet.',
      rustig: 'Ja. Het gaat wel weer.',
      onderweg: 'Gelukkig.',
      afstand: 'Ik blijf hier staan.',
    },
    feit: {
      gebeurd: 'Auto rijdt tegen het verkeer in',
      paal: 'Laatst gezien bij {nr}',
      voertuig: 'Kleine grijze auto, oudere man',
      vlucht: 'Richting volgende afrit',
    },
    sleutel: ['paal', 'voertuig', 'vlucht'],
    zeg: ['afstand', 'rustig'],
    nodig: [n('VK'), n(['NH', 'OVDP'])],
    binnen: 600,
    eerste: 'Voertuig staat stil op de vluchtstrook. Bestuurder is in de war, wij sluiten de rijbaan af.',
    duur: 600,
    goed: 'De auto is veilig aan de kant gezet. Niemand raakte gewond.',
    matig: 'De auto stopte na een lichte aanrijding met de vangrail.',
    slecht: 'De auto botste op een tegenligger voordat iemand hem kon stoppen.',
  },

  {
    id: 'schuur',
    soort: ['schuur', 'brandbuiten'],
    prio: 1,
    waar: [
      { plek: 'huissen-kar', nr: '398', naam: 'Johan Derksen' },
      { plek: 'heteren-dorp', nr: '372', naam: 'Gea van Dam', stem: 'v' },
    ],
    stem: 'm',
    oud: 54,
    gemoed: 'gehaast',
    geluid: 'vuur',
    opening: 'Mijn schuur staat in brand, en de paarden staan ernaast in de stal!',
    antw: {
      adres: '{adres}.',
      plaats: '{plaats}, buiten het dorp.',
      gebeurd: 'Er sloeg vuur uit de accu van de trekker. Nu brandt de hele schuur.',
      naam: '{naam}.',
      tel: 'Ja.',
      waarmee: 'Op het erf.',
      binnen: 'Geen mensen. Mijn zoon haalt de paarden eruit.',
      vuur: 'De schuur, en het waait naar de stal toe.',
      rook: 'Donkere rook, het hooi brandt ook.',
      gebouw: 'Een houten schuur met een golfplaten dak. Oud dak.',
      gas: 'Er staan twee gasflessen in de schuur!',
      zon: 'Nee, geen panelen.',
      aantal: 'Niemand gewond.',
      letsel: 'Nee.',
      nietterug: 'Ik roep mijn zoon naar buiten!',
      buiten: 'We staan allemaal buiten.',
      opvang: 'Ik zet mijn auto met lichten bij de weg.',
      onderweg: 'Goed. Schiet op!',
      afstand: 'Ja, we gaan achteruit.',
    },
    feit: {
      gebeurd: 'Schuurbrand, begonnen bij accu trekker',
      binnen: 'Geen mensen binnen, paarden in stal ernaast',
      vuur: 'Wind staat naar de stal',
      gebouw: 'Houten schuur, oud golfplaten dak',
      gas: 'Twee gasflessen in de schuur',
      rook: 'Donkere rook, hooi brandt',
    },
    sleutel: ['adres', 'binnen', 'gebouw', 'gas'],
    zeg: ['nietterug', 'afstand', 'onderweg'],
    nodig: [n('TS', 2), n('NH')],
    binnen: 960,
    eerste: 'Schuur staat volledig in brand. Wij beschermen de stal.',
    later: { tekst: 'Mogelijk asbest in het dak. Graag een officier van dienst.', nodig: [n('OVD')] },
    duur: 1200,
    goed: 'De schuur is weg, maar de stal en alle paarden zijn gered.',
    matig: 'De paarden leven. De stal heeft veel schade.',
    slecht: 'Het vuur sloeg over op de stal.',
  },

  {
    id: 'omsvals',
    lijn: 'oms',
    soort: ['oms'],
    prio: 1,
    waar: [
      { plek: 'arnhem-apeld', nr: '418', naam: 'Receptie De Linde', detail: 'Woonzorgcentrum De Linde' },
      { plek: 'nijm-hatert', nr: '390', naam: 'Receptie Het Baken', detail: 'Studentenflat Het Baken' },
    ],
    stem: 'v',
    oud: 35,
    gemoed: 'kalm',
    geluid: 'stil',
    opening: '{detail}, met de receptie.',
    antw: {
      adres: '{adres} in {plaats}.',
      plaats: '{plaats}.',
      gebeurd:
        'Ons brandalarm gaat af. Het komt uit een keuken op de tweede verdieping. Iemand had brood laten verbranden.',
      naam: '{naam}.',
      tel: 'Dit nummer is altijd bezet.',
      waarmee: 'Achter de balie.',
      binnen: 'Iedereen blijft op zijn kamer, dat is ons plan.',
      vuur: 'Nee, er is geen vuur. Alleen rook uit een broodrooster.',
      rook: 'Een beetje, in de keuken. Het raam staat al open.',
      gebouw: 'Een gebouw van vier verdiepingen.',
      aantal: 'Niemand heeft iets.',
      onderweg: 'Goed, ik wacht ze op.',
      opvang: 'Ik ga bij de ingang staan.',
    },
    feit: {
      gebeurd: 'Verbrand brood in keuken, tweede verdieping',
      vuur: 'Geen vuur volgens receptie',
      rook: 'Lichte rook in keuken',
      gebouw: 'Vier verdiepingen',
    },
    sleutel: [],
    zeg: ['opvang'],
    nodig: [n('TS')],
    binnen: 780,
    eerste: 'Loos alarm, verbrand eten. Wij zetten de installatie terug.',
    duur: 240,
    goed: 'Loos alarm. De bewoners kregen nieuw brood.',
    matig: 'Loos alarm, maar de bewoners stonden lang op de gang.',
    slecht: 'De brandweer kwam laat. Gelukkig was het loos alarm.',
  },

  {
    id: 'omsecht',
    lijn: 'oms',
    soort: ['oms', 'brandwoning'],
    prio: 1,
    waar: [
      { plek: 'bemmel-kink', nr: '364', naam: 'Receptie Lingehof', detail: 'Woonzorgcentrum Lingehof' },
      { plek: 'arnhem-velper', nr: '476', naam: 'Receptie Parkzicht', detail: 'Woonzorgcentrum Parkzicht' },
    ],
    stem: 'm',
    oud: 48,
    gemoed: 'gehaast',
    geluid: 'vuur',
    opening: '{detail}! Goed dat u belt!',
    antw: {
      adres: '{adres} in {plaats}.',
      plaats: '{plaats}.',
      gebeurd: 'Er is echt brand! Een kamer op de eerste verdieping, de gang staat vol rook!',
      naam: '{naam}.',
      tel: 'Ja, dit nummer.',
      waarmee: 'Bij de ingang.',
      binnen: 'Zestig bewoners. We brengen iedereen naar de andere vleugel.',
      vuur: 'In één kamer, een kussen op de kachel.',
      rook: 'Grijze rook, tot in de gang.',
      gebouw: 'Drie verdiepingen, met een lift.',
      aantal: 'Eén bewoonster hoest heel erg.',
      letsel: 'Ze heeft rook ingeademd.',
      nietterug: 'We houden de deur dicht.',
      onderweg: 'Goddank.',
      opvang: 'Ik vang ze op.',
    },
    feit: {
      gebeurd: 'Brand in kamer eerste verdieping',
      binnen: 'Zestig bewoners, ontruiming loopt',
      vuur: 'Brand in één kamer',
      rook: 'Rook in de gang',
      aantal: 'Eén bewoonster met rook ingeademd',
    },
    sleutel: [],
    zeg: ['nietterug', 'opvang'],
    nodig: [n('TS')],
    binnen: 780,
    eerste: 'Rook op de eerste verdieping, dit is echt.',
    later: {
      tekst: 'Brand in een kamer. Graag een tweede tankautospuit, een ambulance en een officier van dienst.',
      nodig: [n('TS', 2), n('AMB'), n('OVD')],
    },
    duur: 900,
    vervoer: true,
    goed: 'De brand bleef bij één kamer. Alle bewoners zijn veilig.',
    matig: 'De brand is uit. Een vleugel is voorlopig onbewoonbaar.',
    slecht: 'De rook trok door de hele vleugel voordat er genoeg hulp was.',
  },

  {
    id: 'huisarts',
    lijn: 'zorg',
    soort: ['huisarts', 'hart'],
    prio: 1,
    waar: [
      { plek: 'elst-zuid', nr: '410', naam: 'Dokter Bruins' },
      { plek: 'velp-hoofd', nr: '472', naam: 'Dokter Aalbers', stem: 'v' },
    ],
    stem: 'm',
    oud: 52,
    gemoed: 'kalm',
    geluid: 'stil',
    opening: 'U spreekt met de huisarts. Ik heb hier een patiënt die met spoed naar het ziekenhuis moet.',
    antw: {
      adres: '{adres} in {plaats}, dat is mijn praktijk.',
      plaats: '{plaats}.',
      gebeurd: 'Plotseling erg benauwd, met pijn bij het ademen. Ik denk aan een longembolie.',
      naam: '{naam}.',
      tel: 'U kunt mij hier bereiken.',
      waarmee: 'In de behandelkamer, naast de patiënt.',
      aanspreekbaar: 'Ja, maar hij is erg angstig.',
      ademt: 'Snel, dertig keer per minuut.',
      letsel: 'Geen letsel.',
      leeftijd: 'Een man van zesenvijftig.',
      klachten: 'Vorige week geopereerd aan zijn knie.',
      waarheen: 'Het dichtstbijzijnde ziekenhuis met een spoedeisende hulp.',
      hoelaat: 'Nu meteen, graag.',
      liggend: 'Half zittend, anders krijgt hij geen lucht.',
      zuurstof: 'Hij heeft nu zuurstof van mij.',
      begeleid: 'Zijn vrouw rijdt achter u aan.',
      spoed: 'Met zwaailicht. Dit kan niet wachten.',
      aantal: 'Eén patiënt.',
      onderweg: 'Dank u, de deur staat open.',
    },
    feit: {
      gebeurd: 'Huisarts denkt aan longembolie',
      ademt: 'Ademt snel, 30 per minuut',
      leeftijd: 'Man, 56 jaar',
      klachten: 'Vorige week knie-operatie',
      zuurstof: 'Krijgt zuurstof',
      spoed: 'Spoed, met zwaailicht',
    },
    sleutel: ['adres', 'spoed', 'zuurstof'],
    zeg: ['onderweg'],
    nodig: [n('AMB')],
    binnen: 840,
    eerste: 'Overdracht van de huisarts gehad. Wij gaan snel rijden.',
    duur: 300,
    vervoer: true,
    goed: 'Het stolsel is op tijd opgelost.',
    matig: 'De patiënt ligt aan de bewaking en knapt op.',
    slecht: 'De patiënt ging onderuit voordat de ambulance er was.',
  },

  {
    id: 'overplaatsing',
    lijn: 'zorg',
    rit: { over: 1500 },
    soort: ['vervoer'],
    prio: 3,
    waar: [
      { plek: 'rijnstate', nr: 'afdeling B3', naam: 'Zuster Loes', naar: 'radboud' },
      { plek: 'cwz', nr: 'afdeling C12', naam: 'Broeder Mark', stem: 'm', naar: 'rijnstate' },
    ],
    stem: 'v',
    oud: 38,
    gemoed: 'kalm',
    geluid: 'stil',
    opening: 'Hallo, met de verpleegafdeling. Ik wil graag vervoer regelen voor een overplaatsing.',
    antw: {
      adres: 'Bij ons, {adres}. Meldt u zich bij de balie van de afdeling.',
      plaats: '{plaats}.',
      gebeurd: 'Meneer is geopereerd en gaat naar een ander ziekenhuis voor zijn herstel.',
      naam: '{naam}.',
      tel: 'Dit nummer is van de afdeling.',
      waarmee: 'Op de afdeling.',
      waarheen: 'Naar {naar}.',
      hoelaat: 'Om {tijd} is hij klaar.',
      liggend: 'Liggend, hij mag nog niet zitten.',
      zuurstof: 'Alleen een infuus, geen zuurstof.',
      begeleid: 'Nee, dat is niet nodig.',
      spoed: 'Geen haast, als het maar vandaag lukt.',
      aanspreekbaar: 'Ja, helemaal.',
      ademt: 'Ja hoor.',
      leeftijd: 'Zevenenzestig.',
      klachten: 'Hij is stabiel.',
      aantal: 'Eén patiënt.',
      onderweg: 'Fijn, dan maak ik hem klaar.',
    },
    feit: {
      gebeurd: 'Overplaatsing na operatie',
      waarheen: 'Bestemming {naar}',
      liggend: 'Liggend vervoer',
      zuurstof: 'Infuus, geen zuurstof',
      spoed: 'Geen spoed',
    },
    sleutel: ['adres', 'waarheen', 'hoelaat', 'liggend'],
    nodig: [n(['ZA', 'AMB'])],
    binnen: 1800,
    eerste: 'Wij zijn op de afdeling.',
    duur: 300,
    vervoer: true,
    goed: 'De patiënt ligt op tijd in zijn nieuwe bed.',
    matig: 'De patiënt is overgebracht, later dan afgesproken.',
    slecht: 'De patiënt moest een dag wachten op ander vervoer.',
  },

  {
    id: 'ontslag',
    lijn: 'zorg',
    rit: { over: 1200 },
    soort: ['vervoer'],
    prio: 3,
    waar: [
      { plek: 'radboud', nr: 'afdeling E10', naam: 'Zuster Fenna', naar: 'elst-dorp' },
      { plek: 'rijnstate', nr: 'afdeling A4', naam: 'Zuster Marloes', naar: 'zetten-hoofd' },
    ],
    stem: 'v',
    oud: 29,
    gemoed: 'kalm',
    geluid: 'stil',
    opening: 'Hallo, met de afdeling. Een mevrouw mag naar huis, maar ze moet liggend vervoerd worden.',
    antw: {
      adres: '{adres}, bij ons in het ziekenhuis.',
      plaats: '{plaats}.',
      gebeurd: 'Ze is hersteld van een heupoperatie en mag thuis verder opknappen.',
      naam: '{naam}.',
      tel: 'Ja, dit nummer.',
      waarmee: 'Bij de balie.',
      waarheen: 'Naar huis, {naar}.',
      hoelaat: 'Om {tijd} is haar tas ingepakt.',
      liggend: 'Liggend, ze kan nog niet zitten.',
      zuurstof: 'Nee, niets.',
      begeleid: 'Haar dochter wacht thuis.',
      spoed: 'Nee, geen haast.',
      aanspreekbaar: 'Ja, ze heeft er zin in.',
      leeftijd: 'Tweeëntachtig.',
      aantal: 'Alleen mevrouw.',
      klachten: 'Nee, verder gaat het goed.',
      onderweg: 'Dank je, tot zo.',
    },
    feit: {
      gebeurd: 'Ontslag na heupoperatie',
      waarheen: 'Bestemming {naar}',
      liggend: 'Liggend vervoer',
      begeleid: 'Dochter is thuis',
      spoed: 'Geen spoed',
    },
    sleutel: ['adres', 'waarheen', 'hoelaat', 'liggend'],
    nodig: [n(['ZA', 'AMB'])],
    binnen: 1800,
    eerste: 'Wij halen mevrouw op.',
    duur: 300,
    vervoer: true,
    goed: 'Mevrouw zit weer in haar eigen stoel bij het raam.',
    matig: 'Mevrouw is thuis, later dan beloofd.',
    slecht: 'Mevrouw moest nog een nacht in het ziekenhuis blijven.',
  },

  {
    id: 'opname',
    lijn: 'zorg',
    rit: { over: 900 },
    soort: ['vervoer', 'huisarts'],
    prio: 2,
    waar: [
      { plek: 'arnhem-apeld', nr: '452', naam: 'Dokter Van Rijn', naar: 'rijnstate' },
      { plek: 'nijm-graaf', nr: '436', naam: 'Dokter Peeters', stem: 'm', naar: 'cwz' },
    ],
    stem: 'v',
    oud: 44,
    gemoed: 'kalm',
    geluid: 'stil',
    opening: 'Met de huisarts. Ik ben bij een mevrouw thuis, zij moet worden opgenomen. Kunt u vervoer sturen?',
    antw: {
      adres: '{adres} in {plaats}.',
      plaats: '{plaats}.',
      gebeurd: 'Longontsteking. Ze is te zwak om thuis te blijven.',
      naam: '{naam}.',
      tel: 'U kunt mijn mobiel bellen.',
      waarmee: 'Bij mevrouw aan bed.',
      waarheen: 'Naar {naar}, ze is daar aangemeld.',
      hoelaat: 'Binnen het uur. Om {tijd} is ze klaar.',
      liggend: 'Liggend.',
      zuurstof: 'Ja, twee liter zuurstof graag.',
      begeleid: 'Haar buurvrouw gaat mee.',
      spoed: 'Geen zwaailicht, maar wacht niet te lang.',
      aanspreekbaar: 'Ja, een beetje suf.',
      ademt: 'Wat snel, maar rustig.',
      leeftijd: 'Zesentachtig.',
      klachten: 'Koorts en hoesten, al vijf dagen.',
      aantal: 'Eén.',
      onderweg: 'Prima, ik wacht zolang.',
    },
    feit: {
      gebeurd: 'Longontsteking, opname nodig',
      waarheen: 'Bestemming {naar}, aangemeld',
      liggend: 'Liggend vervoer',
      zuurstof: 'Twee liter zuurstof',
      spoed: 'Binnen het uur, geen zwaailicht',
    },
    sleutel: ['adres', 'waarheen', 'hoelaat', 'zuurstof'],
    nodig: [n(['AMB', 'ZA'])],
    binnen: 1800,
    eerste: 'Wij zijn bij mevrouw.',
    duur: 300,
    vervoer: true,
    goed: 'Mevrouw kreeg op tijd antibiotica en knapt al op.',
    matig: 'Mevrouw is opgenomen, maar moest lang wachten.',
    slecht: 'Mevrouw werd zieker terwijl zij op vervoer wachtte.',
  },

  {
    id: 'dialyse',
    lijn: 'zorg',
    rit: { over: 1800 },
    soort: ['vervoer'],
    prio: 3,
    waar: [
      { plek: 'duiven-rijks', nr: '392', naam: 'Harrie Beumer', naar: 'rijnstate' },
      { plek: 'wijchen-oost', nr: '318', naam: 'Toon Janssen', naar: 'cwz' },
    ],
    stem: 'm',
    oud: 68,
    gemoed: 'kalm',
    geluid: 'stil',
    opening: 'Hallo, ik moet straks naar de dialyse en mijn taxi komt niet. De planning zei dat ik u kon bellen.',
    antw: {
      adres: '{adres}, in {plaats}.',
      plaats: '{plaats}.',
      gebeurd: 'Mijn nieren werken niet meer. Drie keer per week ga ik spoelen.',
      naam: '{naam}.',
      tel: 'Ja, dit is mijn nummer.',
      waarmee: 'Thuis, in de gang. Mijn jas is al aan.',
      waarheen: 'Naar {naar}.',
      hoelaat: 'Om {tijd}, dan ben ik mooi op tijd.',
      liggend: 'Ik heb een been in het gips, dus liggend.',
      zuurstof: 'Nee hoor.',
      begeleid: 'Nee, ik ga alleen.',
      spoed: 'Als ik er maar op tijd ben.',
      aanspreekbaar: 'Ja, dat hoort u toch?',
      ademt: 'Prima.',
      leeftijd: 'Achtenzestig.',
      klachten: 'Behalve die nieren niets.',
      aantal: 'Alleen ik.',
      onderweg: 'Dank u wel, ik wacht op u.',
    },
    feit: {
      gebeurd: 'Naar de nierdialyse',
      waarheen: 'Bestemming {naar}',
      liggend: 'Liggend, been in het gips',
      spoed: 'Moet op tijd zijn',
    },
    sleutel: ['adres', 'waarheen', 'hoelaat', 'liggend'],
    nodig: [n(['ZA', 'AMB'])],
    binnen: 2100,
    eerste: 'Wij halen meneer op.',
    duur: 300,
    vervoer: true,
    goed: 'Meneer zat precies op tijd aan het apparaat.',
    matig: 'Meneer was iets te laat, maar kon nog geholpen worden.',
    slecht: 'Meneer miste zijn behandeling en moet morgen terug.',
  },
  ...MEER,
  ...NOG,
  ...FEEST,
  ...BUITEN,
  ...REEKS,
  ...LASTIG,
  ...REEKSAM,
  ...REEKSBR,
  ...REEKSPO,
  ...REEKSUIT,
  ...VERHALEN,
];
for (const m of MELDINGEN) if (ERGERBIJ[m.id]) m.erger = ERGERBIJ[m.id];
/** De meldingen die bij het spel horen. `MELDINGEN` is wat er nu geldt, met wat het beheer maakte of veranderde. */
export const VASTE: readonly Melding[] = [...MELDINGEN];
let OP_ID = new Map([...MELDINGEN, VERVOLG, ZELF, GEPLAND, OVERBRENG, REVALIDATIE, JACHT].map((m) => [m.id, m]));
/** Zet eigen en aangepaste meldingen erbij. Roep dit alleen aan via `gebruikEigen()`. */
export function zetMeldingen(l: Melding[]): void {
  const bij = new Map(l.map((m) => [m.id, m]));
  MELDINGEN.splice(
    0,
    MELDINGEN.length,
    ...VASTE.map((m) => bij.get(m.id) ?? m),
    ...l.filter((m) => !VASTE.some((v) => v.id === m.id)),
  );
  OP_ID = new Map([...MELDINGEN, VERVOLG, ZELF, GEPLAND, OVERBRENG, REVALIDATIE, JACHT].map((m) => [m.id, m]));
}
/** Wat de beheerder zelf mag sturen. Een achtervolging begint niet met een beller en staat daarom niet tussen de gewone meldingen. */
export const stuurbaar = (): Melding[] => [...MELDINGEN, JACHT];
export const vindMelding = (id: string): Melding | undefined => OP_ID.get(id);
/** De vaste melding waar deze op lijkt. */
export const wortel = (m: Pick<Melding, 'id' | 'van'>): string => m.van ?? m.id;
/** Helpt Burgernet hier? Bij een vermiste altijd: dan zoekt de hele buurt mee. */
export const burgertip = (m: Pick<Melding, 'tip' | 'soort'>): boolean =>
  !!m.tip || ['vermist', 'kindkwijt', 'zoekbos'].includes(m.soort[0]);
export const wortelSoort = (m: Pick<Melding, 'id' | 'van' | 'soort'>): SoortId =>
  m.van ? (VASTE.find((v) => v.id === m.van)?.soort[0] ?? m.soort[0]) : m.soort[0];
export const melding = (id: string): Melding => {
  const m = OP_ID.get(id);
  if (!m) throw new Error(`Onbekende melding ${id}`);
  return m;
};

/** Adres zoals mensen het zeggen: straat met nummer, of straat met een aanwijzing. */
export const adresTekst = (plekId: string, nr?: string): string => {
  const p = plek(plekId);
  return nr ? (/^\d/.test(nr) ? `${p.straat} ${nr}` : `${p.straat}, ${nr}`) : p.straat;
};
export function vul(tekst: string, w: Waar, naam = w.naam): string {
  const p = plek(w.plek);
  // Een straat die net zo heet als het dorp, noem je maar één keer.
  const t = p.soort === 'adres' && p.straat === p.plaats ? tekst.replace(/,? in \{plaats\}/, '') : tekst;
  return t.replace(
    /\{(\w+)\}/g,
    (_, k: string) =>
      ({
        adres: p.soort !== 'adres' ? `${plekNaam(p.id)}, ${w.nr ?? ''}` : adresTekst(w.plek, w.nr),
        straat: p.straat,
        plaats: p.plaats,
        nr: w.nr ?? '',
        naam,
        detail: w.detail ?? p.straat,
        naar: w.naar
          ? plek(w.naar).soort !== 'adres'
            ? plekNaam(w.naar)
            : adresTekst(w.naar, plek(w.naar).nrs?.[0] ?? '3' + String(10 + ((w.naam.length * 7) % 80)))
          : '',
      })[k] ?? '',
  );
}
/** Deze soorten lijken zo op elkaar dat allebei goed is als het langs de snelweg gebeurt. */
const WEGSCHADE = ['wegdek', 'snelwegschade'];
export const soortGoed = (m: Melding, x: SoortId): boolean =>
  m.soort.includes(x) || (m.terrein === 'snelweg' && WEGSCHADE.includes(x) && WEGSCHADE.includes(m.soort[0]));
/** Wat je zeker moet vragen. Heeft iemand geen spoed, dan rijdt er niemand en doen het adres en de dader er niet toe. */
export function sleutelVan(m: Melding): string[] {
  // Op de snelweg is de hectometerpaal het adres. Wie die vraagt, weet waar het is.
  if (m.terrein === 'snelweg' && m.antw.paal)
    return [...new Set([...m.sleutel.filter((x) => x !== 'adres' && x !== 'plaats'), 'paal'])];
  if (!m.geen || m.lastig) return m.sleutel;
  const l = m.sleutel.filter((x) => !['adres', 'plaats', 'dader', 'aantal'].includes(x));
  return l.length ? l : ['gebeurd'];
}
/** Antwoorden als de beller iets niet weet, per gemoed. */
export const WEETNIET: Record<Gemoed, string[]> = {
  paniek: ['Dat weet ik niet! Kom nou!', 'Geen idee! Stuur gewoon iemand!'],
  bang: ['Dat weet ik niet.', 'Dat kan ik niet zien.'],
  boos: ['Hoe moet ik dat weten?', 'Dat weet ik toch niet!'],
  kalm: ['Dat weet ik niet.', 'Dat kan ik hiervandaan niet zien.'],
  fluister: ['Weet ik niet.', 'Dat kan ik niet zien.'],
  verward: ['Eh, dat zou ik niet weten.', 'Dat durf ik niet te zeggen.'],
  gehaast: ['Geen idee.', 'Dat kan ik zo niet zien.'],
};
export const JA: Record<Gemoed, string[]> = {
  paniek: ['Ja, maar schiet op!', 'Oké, oké!'],
  bang: ['Ja, goed.', 'Oké.'],
  boos: ['Ja, ja.', 'Als het maar snel gaat.'],
  kalm: ['Is goed.', 'Doe ik.'],
  fluister: ['Ja.', 'Oké.'],
  verward: ['O. Nou, goed.', 'Ja, dat is goed.'],
  gehaast: ['Ja, is goed.', 'Oké.'],
};

export type Cat = 'am' | 'br' | 'po' | 'arrest' | 'vervoer' | 'oms' | 'instantie' | 'overig';
export const CAT: Record<Cat, string> = {
  am: 'Ambulance, spoed',
  vervoer: 'Gepland vervoer',
  br: 'Brandweer',
  oms: 'Automatische brandmelding',
  po: 'Politie',
  arrest: 'Verdachten vervoeren',
  instantie: 'Bellen met instanties',
  overig: 'Geen spoed',
};
export const CATS = Object.keys(CAT) as Cat[];
export const catVan = (m: Melding): Cat =>
  m.cel
    ? 'arrest'
    : m.buiten
      ? 'instantie'
      : m.rit
        ? 'vervoer'
        : m.lijn === 'oms'
          ? 'oms'
          : m.geen
            ? 'overig'
            : SOORTEN[m.soort[0]].dienst;

const VOOR = {
  v: ['Sanne', 'Joke', 'Esther', 'Hanneke', 'Yasmina', 'Truus', 'Iris', 'Manon', 'Willy', 'Demi'],
  m: ['Bas', 'Henk', 'Rachid', 'Wessel', 'Frans', 'Tom', 'Ali', 'Gijs', 'Rob', 'Jurre'],
};
const ACHTER = [
  'de Wit',
  'Brouwers',
  'Yilmaz',
  'van Doorn',
  'Hendrikse',
  'Meijer',
  'Groen',
  'Postma',
  'van Beek',
  'Teunissen',
  'El Idrissi',
  'Rutten',
  'Vink',
  'Sanders',
  'Kuijpers',
];
const snelweg = (straat: string): boolean => /^[AN]\d+/.test(straat);
/** Kan deze melding in deze meldkamer? Een eigen meldkamer heeft andere plaatsen. */
export const vastePlek = (m: Melding, w: number): boolean => {
  const x = m.waar[w];
  if (!x) return false;
  try {
    plek(x.plek);
    if (x.naar) plek(x.naar);
    return true;
  } catch {
    return false;
  }
};
const celplekken = (x: Celplek): Plek[] =>
  x === 'bureau' ? bureaus() : x === 'gevangenis' ? gevangenissen() : adressen().filter((p) => !snelweg(p.straat));
/** Is er een plek om de verdachte op te halen, en een andere om hem heen te brengen? */
export const celKan = (m: Melding): boolean =>
  !m.cel || (celplekken(m.cel.van).length > 0 && celplekken(m.cel.naar).length > (m.cel.van === m.cel.naar ? 1 : 0));
/** Goed gemengd getal bij een melding en een nummer, zodat elke plek even vaak aan de beurt komt. */
/** Een echt huisnummer van deze plek. Een aanwijzing zoals 'bij de kermis' blijft staan. */
const echtNr = (p: Plek, nr: string | undefined, h: number): string | undefined =>
  /^\d/.test(nr ?? '') && p.nrs?.length ? p.nrs[(h >>> 9) % p.nrs.length] : nr;
const meng = (k: number, w: number): number => {
  let h = Math.imul(k ^ Math.imul(w + 1, 0x9e3779b1), 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
};
/** Aantal nummers waar een melding vandaan kan komen. Onder `VERS` gelden de oude regels, voor diensten die toen begonnen. Nieuwe meldingen krijgen een nummer vanaf `VERS`. */
export const WAREN = 400,
  VERS = 40;
/** Plek, nummer en beller bij een nummer. De eerste twee zijn vast, daarna volgen plaatsen uit het gebied. Zelfde nummer, zelfde uitkomst, ook op de server. */
export function waarVan(m: Melding, w: number): Waar {
  // Op een straat klopt een melding op het water niet, dus daar geldt een vast adres nooit.
  const kust = m.terrein === 'strand' || m.terrein === 'zee';
  if (!kust && vastePlek(m, w)) return m.waar[w];
  const basis = m.waar[w % m.waar.length],
    k = [...m.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0,
    zh = ziekenhuizen(),
    adr = adressen();
  if (m.cel) {
    const van = celplekken(m.cel.van),
      p = (van.length ? van : adr)[(w < VERS ? k + w * 7 : meng(k, w)) % (van.length || adr.length)],
      l = celplekken(m.cel.naar)
        .filter((x) => x.id !== p.id)
        .sort((a, b) => afstandM(a.ll, p.ll) - afstandM(b.ll, p.ll)),
      naar = l[m.cel.van === 'adres' ? 0 : w % Math.min(2, l.length || 1)];
    return {
      plek: p.id,
      nr: w >= VERS ? echtNr(p, basis.nr, meng(k, w)) : basis.nr,
      naam: basis.naam,
      stem: basis.stem ?? m.stem,
      ...(naar ? { naar: naar.id } : {}),
    };
  }
  const ritUit = !!m.rit && m.id !== 'opname' && m.id !== 'dialyse' && zh.length > 0,
    buitenLijst = (w >= VERS || kust) && m.terrein && m.terrein !== 'snelweg' ? buiten(m.terrein) : [],
    lijst = ritUit
      ? zh
      : buitenLijst.length
        ? buitenLijst
        : m.terrein === 'snelweg'
          ? adr.filter((x) => snelweg(x.straat))
          : adr.filter((x) => !snelweg(x.straat)),
    ruim = lijst.length ? lijst : adr,
    metNr = w >= VERS && /^\d/.test(basis.nr ?? '') && !ritUit ? ruim.filter((x) => x.nrs?.length) : [],
    bron = metNr.length ? metNr : ruim,
    h = meng(k, w),
    p = bron[(w < VERS ? k + w * 7 : h) % bron.length],
    stem = basis.stem ?? m.stem;
  const getal = /^\d/.test(basis.nr ?? ''),
    nr =
      m.terrein === 'snelweg' && snelweg(p.straat)
        ? `${w % 2 ? 'links' : 'rechts'} ${100 + ((k + w * 13) % 90)},${w % 10}`
        : getal
          ? w >= VERS && p.nrs?.length
            ? echtNr(p, basis.nr, h)
            : String(301 + ((k + w * 37) % 190))
          : basis.nr;
  const naam = /^(Dokter|Zuster|Broeder|Receptie)/.test(basis.naam)
    ? basis.naam
    : `${VOOR[stem][(k + w) % 10]} ${ACHTER[(k + w * 4) % ACHTER.length]}`;
  const naar = m.rit
    ? (m.id === 'ontslag'
        ? adr.filter((x) => !snelweg(x.straat))[(k + w * 3) % Math.max(1, adr.filter((x) => !snelweg(x.straat)).length)]
        : (zh.filter((x) => x.id !== p.id)[(k + w) % Math.max(1, zh.filter((x) => x.id !== p.id).length)] ?? zh[0])
      )?.id
    : undefined;
  return {
    plek: p.id,
    nr,
    naam,
    detail: m.terrein === 'snelweg' || (w >= VERS && snelweg(m.waar[0].detail ?? '')) ? p.straat : basis.detail,
    stem,
    ...(naar ? { naar } : {}),
  };
}
