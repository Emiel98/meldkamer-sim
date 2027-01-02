import type { Rol } from './eenheden';
import { NOGEXTERN, NOGPAT } from './lastig';

/** Afdelingen waar een patiënt heen kan. */
export type Afd = 'SEH' | 'TRAUMA' | 'HART' | 'STROKE' | 'IC' | 'KIND' | 'VERLOS' | 'AFD';
export const AFD: Record<Afd, string> = {
  SEH: 'Spoedeisende hulp',
  TRAUMA: 'Traumakamer',
  HART: 'Hartcentrum',
  STROKE: 'Beroertezorg',
  IC: 'Intensive care',
  KIND: 'Kinderafdeling',
  VERLOS: 'Verloskunde',
  AFD: 'Verpleegafdeling',
};
export const AFDELINGEN = Object.keys(AFD) as Afd[];
export type Kleur = 1 | 2 | 3;
export const KLEUR: Record<Kleur, { naam: string; kleur: string }> = {
  1: { naam: 'Direct', kleur: '#ff6552' },
  2: { naam: 'Dringend', kleur: '#ffd43b' },
  3: { naam: 'Kan wachten', kleur: '#35c46a' },
};
/** Zo lang houdt een patiënt een plek bezet, in seconden. */
export const BEZET: Record<Kleur, number> = { 1: 7200, 2: 5400, 3: 3600 };
export type Bedden = Record<string, Partial<Record<Afd, number>>>;
/** Aantallen plekken zijn verzonnen voor het spel. */
export const BEDDEN: Bedden = {
  rijnstate: { SEH: 12, TRAUMA: 2, HART: 2, STROKE: 2, IC: 3, KIND: 3, VERLOS: 2, AFD: 18 },
  radboud: { SEH: 14, TRAUMA: 3, HART: 3, STROKE: 2, IC: 4, KIND: 4, VERLOS: 2, AFD: 22 },
  cwz: { SEH: 10, HART: 2, STROKE: 1, IC: 2, KIND: 2, VERLOS: 2, AFD: 16 },
};
export type PatStatus = 'plaats' | 'onderweg' | 'over' | 'behandeld' | 'overleden';
export interface Patient {
  id: string;
  zaak: string;
  code: string;
  wat: string;
  oud: number;
  sekse: 'm' | 'v';
  afd: Afd;
  kleur: Kleur;
  /** moet mee, of kan ter plaatse worden geholpen */ mee: boolean;
  /** heeft een arts van de helikopter nodig */ arts?: boolean;
  /** hulp nodig om de patiënt buiten te krijgen */ til?: Rol;
  status: PatStatus;
  toestand: number;
  eenheid?: string;
  sinds?: number;
  bekend?: number;
  gemeld?: number;
  klaar?: number;
  /** kan mee, zodra ook de anderen in dezelfde ambulance klaar zijn */ gereed?: boolean;
  gevraagd?: number;
  tilOp?: number;
  artsOp?: number;
  /** zoveel extra ambulances helpen nu mee */ hulp?: number;
  /** zoveel van de tijd blijft over door een ploeg die kan reanimeren */ rea?: number;
  /** door jou gekozen of door de eenheid voorgesteld */ naar?: { plek: string; afd?: Afd; door: 'jij' | 'eenheid' };
  weiger?: { plek: string; tekst: string; t: number };
  bed?: string;
  aan?: number;
  vertrok?: number;
}
export interface Sjabloon {
  wat: string;
  code: string;
  afd: Afd;
  kleur: Kleur;
  oud?: [number, number];
  mee?: boolean;
  arts?: boolean;
  til?: number;
}
/** Wie er gewond of ziek is, per melding. `til` is de kans dat de brandweer moet helpen tillen. */
export const PATIENTEN: Record<string, Sjabloon[]> = {
  ...NOGPAT,
  woningbrand: [{ wat: 'Rook ingeademd', code: 'ROOK', afd: 'SEH', kleur: 1, oud: [72, 88] }],
  aanrijding: [{ wat: 'Beide benen gebroken, hoofdwond', code: 'TRAUMA', afd: 'TRAUMA', kleur: 1, oud: [24, 38] }],
  valtrap: [{ wat: 'Heup gebroken', code: 'BOT', afd: 'SEH', kleur: 2, oud: [68, 84], til: 0.35 }],
  reanimatie: [{ wat: 'Hartstilstand', code: 'REA', afd: 'HART', kleur: 1, oud: [48, 66] }],
  hart: [{ wat: 'Hartinfarct', code: 'HART', afd: 'HART', kleur: 1, oud: [60, 78], til: 0.2 }],
  fietser: [{ wat: 'Gebroken sleutelbeen, hoofdwond', code: 'TRAUMA', afd: 'SEH', kleur: 2, oud: [17, 45] }],
  allergie: [{ wat: 'Ernstige allergische reactie', code: 'ALLERG', afd: 'SEH', kleur: 1, oud: [8, 30] }],
  tewater: [{ wat: 'Onderkoeld, water ingeademd', code: 'WATER', afd: 'IC', kleur: 1, oud: [19, 40] }],
  gaslucht: [{ wat: 'Duizelig en misselijk van gas', code: 'GAS', afd: 'SEH', kleur: 3, oud: [30, 70], mee: false }],
  vechten: [{ wat: 'Hoofdwond', code: 'WOND', afd: 'SEH', kleur: 3, oud: [19, 34], mee: false }],
  beroerte: [{ wat: 'Beroerte, arm en been verlamd', code: 'CVA', afd: 'STROKE', kleur: 1, oud: [64, 82], til: 0.3 }],
  bevalling: [{ wat: 'Bevalling is begonnen', code: 'VERLOS', afd: 'VERLOS', kleur: 2, oud: [26, 36] }],
  motor: [
    { wat: 'Zwaar letsel aan borst en bekken', code: 'TRAUMA', afd: 'TRAUMA', kleur: 1, oud: [28, 52], arts: true },
  ],
  kind: [{ wat: 'Koortsstuip', code: 'KIND', afd: 'KIND', kleur: 2, oud: [1, 3] }],
  bus: [
    { wat: 'Gebroken pols en hoofdwond', code: 'TRAUMA', afd: 'SEH', kleur: 2, oud: [40, 70] },
    { wat: 'Pijn in nek en rug', code: 'TRAUMA', afd: 'SEH', kleur: 2, oud: [20, 60] },
    { wat: 'Lichte kneuzing', code: 'TRAUMA', afd: 'SEH', kleur: 3, oud: [15, 50], mee: false },
  ],
  steek: [{ wat: 'Steekwond in de buik', code: 'WOND', afd: 'TRAUMA', kleur: 1, oud: [18, 35], arts: true }],
  huisarts: [{ wat: 'Verdenking longembolie', code: 'LONG', afd: 'SEH', kleur: 1, oud: [50, 75] }],
  omsecht: [{ wat: 'Rook ingeademd', code: 'ROOK', afd: 'SEH', kleur: 2, oud: [80, 92] }],
  overplaatsing: [{ wat: 'Overplaatsing na operatie', code: 'RIT', afd: 'AFD', kleur: 3, oud: [55, 80] }],
  ontslag: [{ wat: 'Mag naar huis, moet liggend', code: 'RIT', afd: 'AFD', kleur: 3, oud: [70, 90] }],
  opname: [{ wat: 'Longontsteking, opname nodig', code: 'RIT', afd: 'AFD', kleur: 2, oud: [74, 90] }],
  dialyse: [{ wat: 'Naar de nierdialyse', code: 'RIT', afd: 'AFD', kleur: 3, oud: [60, 82] }],
};

/** Instanties die je zelf belt. */
export type ExternId = 'rws' | 'net' | 'berger' | 'dier' | 'crisis' | 'gemeente' | 'forensisch';
export const EXTERN: Record<
  ExternId,
  { naam: string; /** in een zin */ bel: string; groet: string; komt: string; min: [number, number]; vraag: string }
> = {
  rws: {
    naam: 'Rijkswaterstaat',
    bel: 'Rijkswaterstaat',
    groet: 'Verkeerscentrale, zegt u het maar.',
    komt: 'Een weginspecteur gaat rijden. De matrixborden gaan nu op een kruis.',
    min: [8, 15],
    vraag: 'Kan Rijkswaterstaat komen voor de afzetting?',
  },
  net: {
    naam: 'Netbeheerder',
    bel: 'de netbeheerder',
    groet: 'Netbeheer, storingsdienst.',
    komt: 'Wij sturen een monteur om af te sluiten.',
    min: [12, 20],
    vraag: 'Graag de netbeheerder om gas en stroom af te sluiten.',
  },
  berger: {
    naam: 'Berger',
    bel: 'de berger',
    groet: 'Bergingscentrale.',
    komt: 'Er komt een bergingswagen aan.',
    min: [10, 18],
    vraag: 'Graag een berger voor het voertuig.',
  },
  dier: {
    naam: 'Dierenambulance',
    bel: 'de dierenambulance',
    groet: 'Dierenambulance, zegt u het maar.',
    komt: 'Wij rijden erheen.',
    min: [10, 20],
    vraag: 'Kan de dierenambulance komen?',
  },
  crisis: {
    naam: 'Crisisdienst',
    bel: 'de crisisdienst',
    groet: 'Crisisdienst, met de verpleegkundige.',
    komt: 'Er komt iemand van ons langs.',
    min: [15, 25],
    vraag: 'Graag iemand van de crisisdienst voor de opvang.',
  },
  gemeente: {
    naam: 'Gemeente',
    bel: 'de gemeente',
    groet: 'Wachtdienst van de gemeente.',
    komt: 'Wij sturen iemand met materiaal.',
    min: [10, 20],
    vraag: 'Kan de gemeente de weg komen opruimen?',
  },
  forensisch: {
    naam: 'Recherche',
    bel: 'de recherche',
    groet: 'Recherche, piketdienst.',
    komt: 'Er komt een team voor het sporenonderzoek.',
    min: [15, 25],
    vraag: 'Graag de recherche voor sporen.',
  },
};
export const EXTERNEN = Object.keys(EXTERN) as ExternId[];
export const EXTERNBIJ: Record<string, ExternId[]> = {
  ...NOGEXTERN,
  aanrijding: ['rws', 'berger'],
  motor: ['rws'],
  bus: ['berger'],
  woningbrand: ['net'],
  gaslucht: ['net'],
  autobrand: ['berger'],
  boom: ['gemeente'],
  overval: ['forensisch'],
  steek: ['forensisch'],
  verward: ['crisis'],
  schuur: ['dier'],
  zwaan: ['dier'],
  uil: ['dier'],
  wegdek: ['gemeente'],
  olie: ['gemeente'],
  vangrail: ['rws'],
  stroom: ['net'],
  pech: ['berger'],
  kabel: ['net'],
  lading: ['rws'],
  sloot: ['berger'],
  slootauto: ['berger'],
  kraak: ['forensisch'],
};

/** Bijzonderheden die je op het incident kunt aanvinken. */
export const GEVAREN: [string, string][] = [
  ['wapens', 'Wapens'],
  ['agressie', 'Agressie'],
  ['gas', 'Gas of gasflessen'],
  ['stof', 'Gevaarlijke stof'],
  ['zon', 'Zonnepanelen'],
  ['binnen', 'Personen binnen'],
  ['hoogte', 'Hoogte'],
  ['besmet', 'Besmetting'],
  ['weg', 'Verkeer rijdt nog'],
];

/** Wie er bij deze melding gewond of ziek is, en welke instanties erbij horen. Een eigen melding neemt dat over van waar hij van is gemaakt. */
type Bron = { id: string; van?: string; pat?: Sjabloon[]; extern?: ExternId[] };
export const patientenBij = (m: Bron): Sjabloon[] => m.pat ?? PATIENTEN[m.van ?? m.id] ?? [];
export const externBij = (m: Bron): ExternId[] => m.extern ?? EXTERNBIJ[m.van ?? m.id] ?? [];
