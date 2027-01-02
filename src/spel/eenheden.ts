import type { Bouwnut } from './bouw';
import type { Vakles } from './opleiding';
import { type Bak, rijdtAls, vaart, type Soortig, type Uitvoering, vliegtZelf } from './uitvoering';
import type { Hang } from './aanhanger';
import type { Vak } from './vak';
import type { LL } from './gebied';
export type Dienst = 'po' | 'br' | 'am';
export const DIENSTEN: Dienst[] = ['po', 'br', 'am'];
export const DIENST: Record<Dienst, string> = { po: 'Politie', br: 'Brandweer', am: 'Ambulance' };
export type Rol =
  | 'NH'
  | 'VK'
  | 'HG'
  | 'OVDP'
  | 'TS'
  | 'HW'
  | 'HV'
  | 'WO'
  | 'OVD'
  | 'AMB'
  | 'RR'
  | 'ZA'
  | 'MMT'
  | 'OVDG'
  | 'ME'
  | 'AT'
  | 'HEP'
  | 'WT'
  | 'RB'
  | 'SB'
  | 'GS';
/** Werk dat bij geen enkele soort hoort: alles van de marechaussee, en taken van bijzondere voertuigen (`taak` in `uitvoering.ts`). De sleutels staan in meldingen en opgeslagen instellingen; nooit wijzigen. */
export type Extra = 'KM' | 'ST' | 'US' | 'RW' | 'BG' | 'ZB' | 'RD' | 'ZE' | 'EO' | 'ED';
/** Wat er bij een melding nodig kan zijn: een soort voertuig, of een voertuig met zo'n taak. */
export type Nodigrol = Rol | Extra;
export const ROL: Record<Rol, string> = {
  NH: 'Noodhulp',
  VK: 'Verkeer',
  HG: 'Hondengeleider',
  OVDP: 'Officier van dienst politie',
  TS: 'Tankautospuit',
  HW: 'Hoogwerker',
  HV: 'Hulpverlening',
  WO: 'Waterongevallen',
  OVD: 'Officier van dienst brandweer',
  AMB: 'Ambulance',
  RR: 'Snelle hulpverlener',
  ZA: 'Zorgambulance',
  MMT: 'Traumahelikopter',
  OVDG: 'Officier van dienst geneeskundig',
  ME: 'Mobiele Eenheid',
  AT: 'Arrestatieteam',
  HEP: 'Politiehelikopter',
  WT: 'Watertankwagen',
  RB: 'Reddingsboot',
  SB: 'Schuimblusvoertuig',
  GS: 'Verkenning gevaarlijke stoffen',
};
export const ROLDIENST: Record<Rol, Dienst> = {
  NH: 'po',
  VK: 'po',
  HG: 'po',
  OVDP: 'po',
  TS: 'br',
  HW: 'br',
  HV: 'br',
  WO: 'br',
  OVD: 'br',
  AMB: 'am',
  RR: 'am',
  ZA: 'am',
  MMT: 'am',
  OVDG: 'am',
  ME: 'po',
  AT: 'po',
  HEP: 'po',
  WT: 'br',
  RB: 'br',
  SB: 'br',
  GS: 'br',
};
export const ROLLEN = Object.keys(ROL) as Rol[];
/** Leiding is nooit te veel. */
/** Vliegt in een rechte lijn en staat nooit in het verkeer. */
/** Gaat in een rechte lijn, en niet over de weg. */
export const rechtuit = (v: Soortig): boolean => vliegt(v) || vaart(v);
export const vliegt = (v: Soortig): boolean =>
  vliegtZelf(v) || (!rijdtAls(v) && ['MMT', 'HEP'].includes(typeof v === 'string' ? v : v.rol));
export const LEIDING: Nodigrol[] = ['OVD', 'OVDP', 'OVDG'];
export const ROLVRAAG: Record<Rol, string> = {
  NH: 'politie',
  VK: 'een verkeerseenheid',
  HG: 'een hondengeleider',
  OVDP: 'een officier van dienst politie',
  TS: 'een tankautospuit',
  HW: 'een hoogwerker',
  HV: 'een hulpverleningsvoertuig',
  WO: 'een duikteam',
  OVD: 'een officier van dienst',
  AMB: 'een ambulance',
  RR: 'een snelle hulpverlener',
  ZA: 'een zorgambulance',
  MMT: 'de traumahelikopter',
  OVDG: 'een officier van dienst geneeskundig',
  ME: 'de Mobiele Eenheid',
  AT: 'een arrestatieteam',
  HEP: 'de politiehelikopter',
  WT: 'een watertankwagen',
  RB: 'een reddingsboot',
  SB: 'een schuimblusvoertuig',
  GS: 'een verkenner gevaarlijke stoffen',
};
export const EXTRA: Record<Extra, { naam: string; vraag: string; dienst: Dienst }> = {
  KM: { naam: 'Marechaussee', vraag: 'een eenheid van de marechaussee', dienst: 'po' },
  ST: { naam: 'Technische redding', vraag: 'een team technische redding (STH)', dienst: 'br' },
  US: { naam: 'Zoeken en redden', vraag: 'een zoek- en reddingsteam (USAR)', dienst: 'br' },
  RW: { naam: 'Weginspecteur', vraag: 'een weginspecteur van Rijkswaterstaat', dienst: 'po' },
  BG: { naam: 'Berger', vraag: 'een bergingsvoertuig', dienst: 'po' },
  ZB: { naam: 'Zware berger', vraag: 'een zware berger', dienst: 'po' },
  RD: { naam: 'Waterredding', vraag: 'een eenheid van de waterredding', dienst: 'br' },
  ZE: { naam: 'Boot of helikopter', vraag: 'een reddingsboot of helikopter van de waterredding', dienst: 'br' },
  EO: { naam: 'Explosievenopruiming', vraag: 'de explosievenopruiming van Defensie', dienst: 'po' },
  ED: { naam: 'Duikers van Defensie', vraag: 'de duikers van Defensie', dienst: 'po' },
};
export const EXTRAS = Object.keys(EXTRA) as Extra[];
export const isExtra = (t: Nodigrol): t is Extra => Object.hasOwn(EXTRA, t);
/** `ROL` en zijn broertjes gaan alleen over voertuigen. Deze drie kennen ook de andere taken. */
export const nodigNaam = (t: Nodigrol): string => (isExtra(t) ? EXTRA[t].naam : ROL[t]);
export const nodigVraag = (t: Nodigrol): string => (isExtra(t) ? EXTRA[t].vraag : ROLVRAAG[t]);
export const nodigDienst = (t: Nodigrol): Dienst => (isExtra(t) ? EXTRA[t].dienst : ROLDIENST[t]);
/** Elke taak, in de volgorde van het scherm. */
export const NODIGROLLEN: Nodigrol[] = [...ROLLEN, ...EXTRAS];
export const isNodigrol = (v: unknown): v is Nodigrol => NODIGROLLEN.includes(v as Nodigrol);
/** VR vrij op straat, OP op post, SB op voorpost, AL gealarmeerd, AR aanrijdend, UG op de verzamelplek, AV achtervolgt, TP ter plaatse, NZ rijdt met patiënt, AZ in ziekenhuis, VV rijdt met verdachte, OV draagt de verdachte over, TR terug naar post, BD buiten dienst */
export type Status = 'VR' | 'OP' | 'SB' | 'AL' | 'AR' | 'UG' | 'AV' | 'TP' | 'NZ' | 'AZ' | 'VV' | 'OV' | 'TR' | 'BD';
export const STATUS: Record<Status, { naam: string; kleur: string }> = {
  VR: { naam: 'Vrij', kleur: '#35c46a' },
  OP: { naam: 'Op post', kleur: '#35c46a' },
  SB: { naam: 'Voorpost', kleur: '#4fd3b0' },
  AL: { naam: 'Gealarmeerd', kleur: '#ffa63d' },
  AR: { naam: 'Aanrijdend', kleur: '#ffd43b' },
  UG: { naam: 'Op verzamelplek', kleur: '#ffbf80' },
  AV: { naam: 'Achtervolgt', kleur: '#ff8fce' },
  TP: { naam: 'Ter plaatse', kleur: '#ff6552' },
  NZ: { naam: 'Rijdt met patiënt', kleur: '#5fc3e8' },
  AZ: { naam: 'Bij ziekenhuis', kleur: '#8fa9ff' },
  VV: { naam: 'Rijdt met verdachte', kleur: '#c79bff' },
  OV: { naam: 'Draagt verdachte over', kleur: '#a7b4ff' },
  TR: { naam: 'Vrij, naar post', kleur: '#8fdcac' },
  BD: { naam: 'Buiten dienst', kleur: '#8b9aa6' },
};
export interface Vast {
  id: string;
  dienst: Dienst;
  rol: Rol;
  /** welke uitvoering van zijn soort; ontbreekt het, dan de gewone */ type?: Uitvoering;
  /** aanhanger achter dit voertuig */ hang?: Hang;
  naam: string;
  thuis: string;
  /** seconden tussen alarm en wegrijden */ uitruk: number;
  /** diensttijd in uren, bijvoorbeeld [7, 23] */ uren?: [number, number];
  /** waar zijn post zich op toelegt */ vak?: Vak;
  /** geleend van dit korps; komt alleen nog voor in een oude dienst */ leen?: string;
  /** voor welke melding je hem leende */ voor?: string;
  /** weer terug bij zijn eigen korps */ weg?: boolean;
  /** zoveel mensen meer dan het minimum */ extra?: number;
  /** vakopleidingen aan boord, zie `vakles.ts` */ kan?: Vakles[];
  /** wat zijn uitgebreide post hem scheelt, zie `bouw.ts` */ bouw?: Bouwnut;
  /** bakken die op dit haakarmvoertuig kunnen, met deze ploeg; `type` is de bak die erop staat */ bakken?: Bak[];
  /** kans dat hij onderweg stilvalt, als het onderhoud blijft liggen */ pech?: number;
}

const v = (id: string, rol: Rol, naam: string, thuis: string, uitruk: number, uren?: [number, number]): Vast => ({
  id,
  dienst: ROLDIENST[rol],
  rol,
  naam,
  thuis,
  uitruk,
  ...(uren ? { uren } : {}),
});
export const VLOOT: Vast[] = [
  v('PO 24-01', 'NH', 'Noodhulp Elst', 'elst-dorp', 10),
  v('PO 24-02', 'NH', 'Noodhulp Huissen', 'huissen-lang', 10),
  v('PO 24-03', 'NH', 'Noodhulp Zevenaar', 'zevenaar-markt', 10),
  v('PO 24-05', 'NH', 'Noodhulp Arnhem', 'post-arnhem', 15),
  v('PO 24-06', 'NH', 'Noodhulp Arnhem-Zuid', 'arnhem-kronen', 10),
  v('PO 24-07', 'NH', 'Noodhulp Nijmegen', 'post-nijmegen', 15),
  v('PO 24-08', 'NH', 'Noodhulp Nijmegen-Noord', 'nijm-singel', 10),
  v('PO 24-09', 'NH', 'Noodhulp uitgaan', 'arnhem-koren', 10, [20, 5]),
  v('PO 24-11', 'HG', 'Hondengeleider', 'post-arnhem', 15),
  v('PO 24-20', 'VK', 'Verkeer snelweg', 'a50-heteren', 10),
  v('OVD-P 24', 'OVDP', 'Officier van dienst politie', 'post-arnhem', 20),
  v('TS 31-1', 'TS', 'Tankautospuit Elst', 'post-elst', 200),
  v('OVD 39', 'OVD', 'Officier van dienst brandweer', 'post-elst', 60),
  v('TS 32-1', 'TS', 'Tankautospuit Bemmel', 'post-bemmel', 210),
  v('HV 32-2', 'HV', 'Hulpverlening Bemmel', 'post-bemmel', 210),
  v('TS 33-1', 'TS', 'Tankautospuit Zetten', 'post-zetten', 210),
  v('TS 30-1', 'TS', 'Tankautospuit Arnhem', 'post-arnhem', 60),
  v('HW 30-2', 'HW', 'Hoogwerker Arnhem', 'post-arnhem', 60),
  v('TS 40-1', 'TS', 'Tankautospuit Nijmegen', 'post-nijmegen', 60),
  v('HW 40-2', 'HW', 'Hoogwerker Nijmegen', 'post-nijmegen', 60),
  v('WO 40-3', 'WO', 'Waterongevallen Nijmegen', 'post-nijmegen', 70),
  v('WO 30-3', 'WO', 'Waterongevallen Arnhem', 'post-arnhem', 70),
  v('TS 35-1', 'TS', 'Tankautospuit Velp', 'post-velp', 200),
  v('AMB 07-11', 'AMB', 'Ambulance Elst', 'post-elst', 45),
  v('AMB 07-14', 'AMB', 'Ambulance Arnhem', 'post-arnhem', 45),
  v('AMB 07-15', 'AMB', 'Ambulance Arnhem', 'rijnstate', 45),
  v('AMB 07-16', 'AMB', 'Ambulance Nijmegen', 'post-nijmegen', 45),
  v('AMB 07-17', 'AMB', 'Ambulance Nijmegen', 'radboud', 45),
  v('AMB 07-18', 'AMB', 'Ambulance Bemmel', 'post-bemmel', 45),
  v('AMB 07-19', 'AMB', 'Ambulance Zevenaar', 'post-zevenaar', 45),
  v('RR 07-31', 'RR', 'Snelle hulpverlener', 'post-elst', 30, [7, 23]),
  v('ZA 07-51', 'ZA', 'Zorgambulance Arnhem', 'rijnstate', 60),
  v('ZA 07-52', 'ZA', 'Zorgambulance Nijmegen', 'radboud', 60, [7, 23]),
  v('OVD-G 07', 'OVDG', 'Officier van dienst geneeskundig', 'post-arnhem', 60),
  v('MMT 03', 'MMT', 'Traumahelikopter', 'post-volkel', 150),
  v('ME 24-30', 'ME', 'Mobiele Eenheid', 'post-arnhem', 240),
  v('AT 24-40', 'AT', 'Arrestatieteam', 'post-arnhem', 180),
  v('HEP 24-50', 'HEP', 'Politiehelikopter', 'post-volkel', 180),
  v('WT 31-6', 'WT', 'Watertankwagen Elst', 'post-elst', 110),
  v('RB 40-5', 'RB', 'Reddingsboot Nijmegen', 'post-nijmegen', 120),
  v('SB 30-6', 'SB', 'Schuimblusvoertuig Arnhem', 'post-arnhem', 120),
  v('GS 30-9', 'GS', 'Verkenning gevaarlijke stoffen Arnhem', 'post-arnhem', 100),
];
let nu: Vast[] = VLOOT,
  opId = new Map(VLOOT.map((x) => [x.id, x]));
export const zetVloot = (l: Vast[] | undefined): void => {
  const alle = l?.length ? l : VLOOT;
  nu = alle.filter((x) => !x.weg);
  opId = new Map(alle.map((x) => [x.id, x]));
};
export const vloot = (): Vast[] => nu;
/** Je eigen voertuigen. In een oude dienst kan er nog een geleend voertuig bij staan; met `zaak` telt dat mee voor die melding. */
export const eigenVloot = (zaak?: string): Vast[] =>
  nu.filter((v) => !v.leen || (zaak !== undefined && v.voor === zaak && !v.weg));
export const vast = (id: string): Vast => {
  const x = opId.get(id);
  if (!x) throw new Error(`Onbekende eenheid ${id}`);
  return x;
};
/** Heeft deze eenheid dienst op dit uur (0 tot 24)? */
export const heeftDienst = (x: Pick<Vast, 'uren'>, uur: number): boolean =>
  !x.uren || (x.uren[0] < x.uren[1] ? uur >= x.uren[0] && uur < x.uren[1] : uur >= x.uren[0] || uur < x.uren[1]);

/** Een begin van 0 tot 23 uur en een einde van 1 tot 24 uur. Een nacht mag over twaalf uur heen. */
export function keurUren(v: unknown): [number, number] | null {
  if (!Array.isArray(v) || v.length !== 2) return null;
  const [a, b] = v as unknown[];
  return Number.isInteger(a) &&
    Number.isInteger(b) &&
    (a as number) >= 0 &&
    (a as number) <= 23 &&
    (b as number) >= 1 &&
    (b as number) <= 24 &&
    (a as number) !== (b as number) &&
    !(a === 0 && b === 24)
    ? [a as number, b as number]
    : null;
}

/** Een stuk van een vaste route: van fractie `a` naar fractie `b`. Bij b < a rijdt de eenheid terug. Een helikopter vliegt recht vanaf `los`. */
export interface Deel {
  van: string;
  naar: string;
  a: number;
  b: number;
  los?: LL;
  /** varen: meters per seconde; ontbreekt bij vliegen */ v?: number;
}
export interface Rit {
  delen: Deel[];
  naar: string;
  begon: number;
  duur: number;
  /** rijwijze; ontbreekt bij ritten van voor deze keuze */ prio?: 1 | 2 | 3;
  /** licht als het ontbreekt */ soort?: 'licht' | 'zwaar' | 'motor';
}
/** De eenheid wil iets zeggen en wacht tot je hem oproept. */
export interface Spraak {
  t: number;
  urgent: boolean;
  tekst: string;
  vraag: boolean;
  incident?: string;
  pat?: string;
  soort?: 'bestemming' | 'uitmelden' | 'schaal' | 'grip' | 'alert' | 'erger' | 'mee' | 'jacht' | 'cel' | 'bed';
  /** gevraagde maat, GRIP of prioriteit */ x?: number;
  /** gevraagde eenheden */ rol?: Nodigrol[];
  /** alles waar hij om vraagt */ hulp?: { rol: Nodigrol[]; n: number }[];
  /** gevraagde instantie */ extern?: string;
}
/** Wat er op de knop staat om een vraag te beantwoorden. */
export const jaTekst = (p: { soort?: Spraak['soort'] }): string =>
  p.soort === 'uitmelden'
    ? 'Akkoord'
    : p.soort === 'jacht'
      ? 'Ga door'
      : p.soort === 'cel' || p.soort === 'bed'
        ? 'Laat wachten'
        : 'Begrepen';
export interface Eenheid {
  id: string;
  status: Status;
  ll: LL;
  hoek: number;
  /** snelheid nu, in kilometers per uur */ kmu?: number;
  /** laatste vaste plek waar hij stond */ plek: string;
  rit?: Rit;
  incident?: string;
  /** tijd waarop de huidige stap klaar is */ tot?: number;
  /** wachtende spraakaanvragen, de oudste eerst */ sa?: Spraak[];
  /** patiënt aan boord, of bij wie de arts meerijdt */ pat?: string;
  /** voorpost waar hij heen moet */ voorpost?: string;
  mislukt?: boolean;
  /** er wacht een volgende melding, dus hij maakt het kort */ volgrit?: boolean;
  /** waar hij heen gaat zodra hij vrij is, de eerste vooraan */ hierna?: { i: string; wie: string }[];
  /** staat met een verdachte bij een vol bureau */ wachtCel?: true;
  /** wacht tot er een cel of bed vrij is */ wacht?: { op: 'cel' | 'bed'; sinds: number };
  /** surveilleert rond deze plek */ surv?: string;
  survOp?: number;
  /** rijdt deze eigen route, en bij welk punt hij is */ ronde?: string;
  rondeNr?: number;
  /** is al eens op pad geweest */ geweest?: boolean;
  /** valt op dit moment stil, als hij dan nog rijdt */ pech?: number;
  /** staat in de garage tot dan */ stuk?: number;
  /** zoveel seconden duurt het nog tot de andere bak erop staat */ bakTijd?: number;
  /** oefent, of gaat oefenen zodra hij vrij is */ oefent?: true;
}
