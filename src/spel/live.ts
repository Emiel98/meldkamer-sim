import type { Ergermaat } from './ergermaat';
import type { Geheim } from './geheim';
import type { Actie, Cijfer } from './sim';
import type { Lap } from './sync';
import type { Taak } from './taken';
/** Berichten tussen speler, server en beheer. */
export interface Kort {
  klok: string;
  /** hoe snel nieuwe meldingen komen, 0 is geen */ vaart: number;
  open: number;
  wacht: number;
  gesprek: string;
  gem: number;
  klaar: number;
  samen: number;
  kamer: string;
  /** wat deze speler doet, als hij met anderen speelt */ rol?: string;
  /** stap van de leerdienst, of `klaar` */ les?: string;
}
export interface Aanwezig {
  id: string;
  naam: string;
  sinds: number;
  kort?: Kort;
  kijkers: number;
  /** speelt mee in de dienst van deze leider */ bij?: string;
}
export interface Dienst {
  op: number;
  naam: string;
  gem: number;
  duur: number;
  drukte: string;
  lijst: { titel: string; cijfer: number }[];
}
export type VanSpeler =
  | { t: 'ik'; id: string; naam: string }
  | {
      t: 'kort';
      kort: Kort;
      /** de code van de dienst die je samen speelt */ code?: string;
      /** een ander leidt de dienst */ gast?: boolean;
    }
  | { t: 'stand'; p: Lap; /** jouw nummer in de dienst */ ik?: string }
  | /** of het spel nu in beeld is; zo niet, dan komt een chat als bericht op de telefoon */ {
      t: 'zicht';
      aan: boolean;
    }
  | { t: 'klaar'; dienst: Omit<Dienst, 'op' | 'naam' | 'gem'> };
export type NaarSpeler =
  | /** een vriend nodigt je uit of wil vrienden worden */ { t: 'vriend'; van: string; wat: 'nodigt' | 'vraagt' }
  | /** er is iets veranderd in je vrienden; met `ja` zei die speler ja op je verzoek */ { t: 'vrienden'; ja?: string }
  | {
      t: 'kijkers';
      n: number;
      /** zoveel kijken er ongezien; de speler krijgt dat niet in beeld, maar stuurt wel zijn stand */ stil?: number;
      /** kijken mee bij een ander in dezelfde dienst, en zien jouw gesprekken dus ook */ mee?: number;
    }
  | /** er is iets nieuws in je team */ { t: 'team' }
  | { t: 'bericht'; tekst: string }
  | { t: 'melding'; m: string; w: number; e?: Ergermaat }
  | /** een beheerder wil meekijken: laat de speler zijn service-pin zien; een lege pin haalt dat weer weg */ {
      t: 'pin';
      pin: string;
      wie: string;
      /** de vorige is gebruikt; dit is de volgende */ nieuw?: string;
    }
  | /** er is iets veranderd in de regels of in je korps */ {
      t: 'regels';
      /** nieuwste versie van de regels */ v: number;
    };
export type VanBeheer =
  | {
      t: 'kijk';
      id: string | null;
      /** service-pin die de speler doorgaf */ pin?: string;
      /** zonder pin, en zonder dat de speler het ziet */ stil?: boolean;
    }
  | { t: 'bericht'; /** leeg: iedereen die nu speelt */ id: string; tekst: string }
  | { t: 'melding'; id: string; m: string; w: number; e?: Ergermaat };
export type NaarBeheer =
  | { t: 'lijst'; spelers: Aanwezig[] }
  | { t: 'stand'; id: string; p: Lap; ik?: string }
  | { t: 'weg'; id: string }
  | /** meekijken mag nog niet: de service-pin van deze speler ontbreekt, klopt niet of was te vaak fout */ {
      t: 'pin';
      id: string;
      wat: 'nodig' | 'fout' | 'druk';
    }
  | { t: 'diensten'; lijst: Dienst[] }
  | /** er is een nieuw probleem gemeld of behandeld */ { t: 'problemen'; nieuw: number };
export const vat = (c: Cijfer[]): { titel: string; cijfer: number }[] =>
  c.slice(-60).map((x) => ({ titel: x.titel, cijfer: x.cijfer }));

/** Samen spelen. Eén speler rekent, de anderen krijgen de stand en sturen hun acties. */
export interface Lid {
  wie: string;
  naam: string;
  /** de taken in woorden */ rol: string;
  /** de browser van deze speler rekent */ leider: boolean;
  /** van deze speler is de dienst */ baas?: boolean;
  taken: Taak[];
  /** de baas koos deze taken */ vast?: boolean;
}
export interface Praatje {
  t: number;
  naam: string;
  tekst: string;
  systeem?: boolean;
  wie?: string;
}
export interface Openbaar {
  code: string;
  titel: string;
  leden: number;
  kamer: string;
}
export type VanLid =
  | {
      t: 'hoi';
      id: string;
      naam: string;
      /** deze browser heeft de stand al */ heeft?: boolean;
      maak?: { titel: string; openbaar: boolean; kamer: string };
    }
  | { t: 'stand'; p: Lap }
  | { t: 'actie'; a: Actie }
  | { t: 'chat'; tekst: string }
  | {
      t: 'rol';
      taken: Taak[];
      /** leeg: jezelf. Alleen de leider kiest voor een ander */ wie?: string;
      /** de ander mag weer zelf kiezen */ vrij?: boolean;
    }
  | { t: 'openbaar'; aan: boolean }
  | { t: 'vol' }
  | { t: 'eruit'; wie: string }
  | /** de baas is terug en neemt het rekenen weer over */ { t: 'leid' }
  | /** de baas stopt met samen spelen */ { t: 'dicht' };
export type NaarLid =
  | {
      t: 'welkom';
      ik: string;
      leider: boolean;
      baas?: boolean;
      /** naam van de baas */ van?: string;
      code: string;
      titel: string;
      openbaar: boolean;
      leden: Lid[];
      /** alleen voor wie rekent */ geheim?: Geheim;
    }
  | { t: 'leden'; leden: Lid[]; openbaar: boolean; van?: string }
  | { t: 'vol' }
  | { t: 'stand'; p: Lap }
  | { t: 'actie'; a: Actie; wie: string }
  | { t: 'chat'; p: Praatje }
  | /** jij rekent vanaf nu, met wat er nog moet gebeuren */ { t: 'leider'; geheim?: Geheim }
  | { t: 'fout'; tekst: string };
export const MAXLEDEN = 8;
/** Alleen de baas van de dienst mag dit. Pauze (`stil`) mag iedereen. */
export const LEIDERACTIES: Actie['d'][] = [
  'heel',
  'bouw',
  'oefen',
  'stal',
  'uren',
  'vaart',
  'langer',
  'erbij',
  'belasting',
  'optie',
  'werkplek',
  'extra',
  'stop',
  'weer',
  'feest',
  'avond',
  'eigen',
  'event',
  'grens',
  'lastig',
  'les',
  'lesdoor',
];
