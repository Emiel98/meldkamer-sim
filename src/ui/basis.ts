import type { Groep as Wagengroep } from '../spel/groep';
import type { Periode } from '../spel/seizoen';
import type { Weeksoort } from '../spel/opdrachten';
import type { Cijfer, Spel } from '../spel/sim';
import type { Opties } from '../spel/kamer';
import type { Toetsen } from '../spel/sneltoets';
import type { Niveau } from '../spel/niveau';
import type { Groep } from '../spel/vragen';
import type { Rol, Status } from '../spel/eenheden';
import type { Lid, Praatje } from '../spel/live';

/** Het begin van elke pagina: waar je bent, wat dit toestel onthoudt en hoe het scherm ververst. Laadt niets van het spel zelf, zodat het inlogscherm meteen opent. Haal hier dus alleen types uit `src/spel`. */
export type Scherm = 1 | 2 | 3 | 4 | 5;
/** Werkplek: zes schermen aan de wand met een telefoon en porto op het bureau. Klassiek: één scherm tegelijk. */
export type Layout = 'klassiek' | 'werkplek';
export const SCHERMEN: Record<Scherm, string> = {
  1: 'Telefoon',
  2: 'Incidenten',
  3: 'Kaart',
  4: 'Eenheden',
  5: 'Zorg',
};
const q = new URLSearchParams(location.search),
  pad = location.pathname.replace(/\/$/, '');
/** Leider rekent, gast speelt mee op afstand, venster hangt aan een hoofdvenster, beheer kijkt mee. */
export type RolHier = 'leider' | 'gast' | 'venster' | 'beheer';
export const VENSTER = (Number(q.get('scherm')) || 0) as Scherm | 0,
  BEHEER = pad === '/beheer',
  HOOFD = !VENSTER && !BEHEER;
export const st: { s: Spel | null; rol: RolHier; /** nummer van jouw werkplek */ ik: string } = {
  s: null,
  rol: BEHEER ? 'beheer' : VENSTER ? 'venster' : 'leider',
  ik: '1',
};

/** Gegevens van een account staan apart van die van een gast. Zo raken twee spelers op één toestel niets van elkaar kwijt. */
export const MERK = 'meldkamer-account';
const achter = (naam: string): string => (naam ? `@${naam.toLowerCase()}` : ''),
  kopie = <T>(d: T): T => (Array.isArray(d) ? [...d] : d && typeof d === 'object' ? { ...d } : d) as T,
  uitOpslag = <T>(k: string, d: T): T => {
    try {
      const v = JSON.parse(localStorage.getItem(k) ?? 'null') as T | null;
      if (v === null) return kopie(d);
      // Een lijst of getal komt terug zoals het was; alleen een object krijgt aangevuld wat er nog niet in stond.
      if (d === null) return v;
      if (typeof d !== 'object') return typeof v === typeof d ? v : d;
      if (Array.isArray(d) || Array.isArray(v)) return Array.isArray(d) && Array.isArray(v) ? v : kopie(d);
      return typeof v === 'object' ? { ...d, ...v } : { ...d };
    } catch {
      return d;
    }
  };
export const schrijfBij = (k: string, v: unknown, naam: string): void => {
  try {
    if (v === null && k === MERK) localStorage.removeItem(k);
    else localStorage.setItem(k + achter(naam), JSON.stringify(v));
  } catch {
    /* geen opslag */
  }
};
/** Spelnaam van het account waarmee dit toestel is ingelogd, of leeg. */
export const ACCOUNT = uitOpslag(MERK, { naam: '' }).naam;
export const lees = <T>(k: string, d: T): T => uitOpslag(k + achter(ACCOUNT), d),
  leesGast = <T>(k: string, d: T): T => uitOpslag(k, d);
export const schrijf = (k: string, v: unknown): void => schrijfBij(k, v, ACCOUNT);
export const BEWAAR = 'meldkamer-spel2',
  KEUR = 'meldkamer-keuzes',
  BOEK = 'meldkamer-diensten';
export interface Plaatsing {
  x: number;
  y: number;
  w: number;
  h: number;
}
export const keur = lees(KEUR, {
  geluid: true,
  volumeTel: 100,
  volumePorto: 100,
  volumeEffecten: 100,
  /** ondergrond van de kaart */ kaart: '' as '' | 'lucht',
  voorlezen: false,
  /** natuurlijke stem of die van het toestel; leeg is nog niet gekozen */ stem: '' as '' | 'echt' | 'toestel',
  /** eenheden hoor je ook praten */ portostem: true,
  hulp: true,
  /** het scherm blijft aan tijdens een dienst */ wakker: true,
  /** trillen als er iemand belt */ tril: true,
  /** hoe snel meldingen komen aan het begin van een dienst */ vaart: 1,
  zorg: 'samen' as Opties['zorg'],
  kamer: '',
  naam: '',
  id: '',
  sleutel: '',
  donker: false,
  /** laatste nieuws dat je zag */ nieuws: '',
  /** de leerdienst is een keer afgemaakt, of overgeslagen */ les: false,
  /** hoe het spel eruitziet; leeg is nog niet gekozen, en dat is klassiek */ layout: '' as '' | Layout,
  kleuren: {} as Partial<Record<Status, string>>,
  /** eigen kleur per voertuigsoort, alleen wat de speler koos */ wagenkleur: {} as Partial<Record<Rol, string>>,
  /** in de lijst met incidenten alleen je eigen dienst */ mijnInc: false,
  /** blokken die de speler zelf open of dicht deed */ klap: {} as Record<string, boolean>,
  /** eigen sneltoetsen, alleen wat anders is dan de standaard */ toetsen: {} as Partial<Toetsen>,
  /** het niveau dat de server het laatst noemde */ niveau: 1 as Niveau,
  /** het laatste niveau waarvan je het bericht hebt gezien */ gehaald: 1,
  indeling: {} as Partial<Record<Scherm, Plaatsing>>,
});
if (!keur.id) keur.id = crypto.randomUUID();
if (!keur.sleutel) keur.sleutel = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, '');
schrijf(KEUR, keur);
try {
  localStorage.removeItem('meldkamer-spel');
} catch {
  /* oude stand, niet nodig */
}
let naKeur: () => void = () => {};
export const opKeur = (f: () => void): void => {
  naKeur = f;
};
export const bewaarKeur = (stil = false): void => {
  schrijf(KEUR, keur);
  if (!stil) naKeur();
};
export const wisVan = (naam: string): void => {
  try {
    const a = achter(naam);
    if (a) for (const k of Object.keys(localStorage)) if (k.endsWith(a)) localStorage.removeItem(k);
  } catch {
    /* geen opslag */
  }
};
/** Wat is meegenomen naar een account, hoeft niet ook nog bij de gast te staan. */
export const wisGast = (houdDienst: boolean): void => {
  try {
    for (const k of [...(houdDienst ? [] : [BEWAAR]), BOEK, 'meldkamer-eigen']) localStorage.removeItem(k);
  } catch {
    /* geen opslag */
  }
};

/** De vier delen van het overzicht van je korps. */
export type Deel = 'dienst' | 'samen' | 'voortgang' | 'geld' | 'instel';
export const ui = {
  deel: 'dienst' as Deel,
  /** telefoon: wat er onder het gesprek staat */ beltab: 'vraag' as 'vraag' | 'vul' | 'porto',
  /** telefoon: het deel van een incident; leeg is wat in `incTab` staat */ inctel: 'inzet' as 'inzet' | 'klad' | '',
  incvan: '',
  inclijst: false,
  /** telefoon: alle knoppen op de kaart */ kaartmeer: false,
  /** laag op de kaart: van welke dienst je de dekking bekijkt, en of het om nu gaat of om alle posten */ dek: '' as
    Wagengroep | '',
  dekNu: false,
  scherm: (VENSTER || 1) as Scherm,
  vraaggroep: 'begin' as Groep,
  /** gesprek van een medespeler dat je meeleest, met een streepje ervoor als je het sloot */ lees: '',
  porto: '' as Wagengroep | '',
  tekst: '',
  notitie: '',
  fout: '',
  neemt: false,
  hoort: false,
  venster: '' as
    | ''
    | 'instel'
    | 'schermen'
    | 'bellen'
    | 'uitleg'
    | 'eenheid'
    | 'samen'
    | 'layout'
    | 'weer'
    | 'nieuw'
    | 'paneel'
    | 'maken'
    | 'alle'
    | 'sluiten'
    | 'voegsamen'
    | 'stoppen'
    | 'agenda',
  /** incident dat in het open incident moet opgaan */ voeg: '',
  instelTab: 'jij' as 'jij' | 'toetsen' | 'spel' | 'drukte',
  eenheid: '',
  portotekst: '',
  oordeel: null as Cijfer | null,
  toast: null as Cijfer | null,
  /** een vriend nodigt je uit, wil vrienden worden of zei ja op je verzoek; `praat` is een bericht van een vriend */ vriend:
    null as {
      van: string;
      wat: 'nodigt' | 'vraagt' | 'ja' | 'link' | 'praat';
      /** sleutel van de vriend die schreef */ s?: string;
      /** bij een gedeelde link */ code?: string;
    } | null,
  /** eretekens die er net bij kwamen */ ere: [] as string[],
  /** trede die je korps net haalde, of 0 */ trede: 0,
  /** wat je net van de kaart pakte bij een seizoensactie */ vondst: null as { p: Periode; n: number } | null,
  /** weekopdrachten die er net bij kwamen */ weekklaar: [] as {
    tel: Weeksoort;
    n: number;
    min: number;
    geld: number;
    id: string;
  }[],
  filter: new Set<string>(),
  los: 0,
  geenHoofd: false,
  /** er staat een nieuwere versie van het spel online */ versie: '',
  kijkers: 0,
  leiding: '',
  /** een beheerder wil meekijken; dan staat jouw service-pin in beeld */ pinvraag: null as null | {
    pin: string;
    wie: string;
  },
  incTab: 'gegevens' as 'gegevens' | 'patienten' | 'alarm' | 'groot',
  paneel: '' as '' | 'open' | 'log' | 'chat',
  logZoek: '',
  stand: 'alle' as 'alle' | 'bezig' | 'vrij' | 'sa',
  pat: '',
  nieuwChat: 0,
  chattekst: '',
  /** met wie je chat: een roepnaam, `x:` met een instantie, of `samen` */ chat: '',
  menu: false,
  /** het korps staat open terwijl de dienst doorloopt */ korps: false,
  /** werkplek: één scherm vult het hele beeld */ groot: false,
  /** werkplek: wat er op het scherm rechtsboven staat */ bord: 'eenheden' as 'eenheden' | 'zorg',
  /** werkplek: tijdens dit gesprek bekijk je een ander incident */ ander: '',
  /** werkplek: aan wie je over de porto typt */ aan: '',
  aantekst: '',
};
/** Samen spelen. */
export const samen = {
  code: '',
  titel: '',
  /** deze dienst is van jou; anders neem je hooguit even waar */ baas: true,
  /** van wie de dienst is */ van: '',
  openbaar: false,
  leden: [] as Lid[],
  praat: [] as Praatje[],
  fout: '',
  /** kort bericht, bijvoorbeeld dat de leider jouw taken veranderde */ nieuws: '',
  stil: false,
  bezig: false,
  verbonden: false,
  gemist: 0,
};
export const smal = matchMedia('(max-width: 920px)'),
  ruim = matchMedia('(min-width: 1180px) and (min-height: 620px)');
/** Speel je in de layout Werkplek? */
/** Speel je op een telefoon? Dan gelden de schermen uit `gsm.ts`. */
export const opGsm = (): boolean => HOOFD && !BEHEER && smal.matches;
export const opWerkplek = (): boolean => keur.layout === 'werkplek' && !BEHEER;
/** Staan alle zes de schermen in beeld? Op een klein scherm of telefoon past dat niet. */
export const aanDeWand = (): boolean => opWerkplek() && HOOFD && ruim.matches && !ui.groot;
export const zetLayout = (): void => {
  document.documentElement.dataset.layout = opWerkplek() ? 'werkplek' : 'klassiek';
};
export const kiesLayout = (v: Layout): void => {
  keur.layout = v;
  ui.groot = false;
  ui.porto = '';
  bewaarKeur();
  zetLayout();
  ververs();
};

let teken = 0,
  tekenaar: () => void = () => {};
export const opTeken = (f: () => void): void => {
  tekenaar = f;
};
export const ververs = (): void => {
  if (!teken)
    teken = requestAnimationFrame(() => {
      teken = 0;
      tekenaar();
    });
};
