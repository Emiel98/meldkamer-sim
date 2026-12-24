import type { Actie, Cijfer } from './sim';
import type { Lap } from './sync';
import type { Taak } from './taken';
/** Berichten tussen speler, server en beheer. */
export interface Kort { klok: string; /** hoe snel nieuwe meldingen komen, 0 is geen */ vaart: number; open: number; wacht: number; gesprek: string; gem: number; klaar: number; samen: number; kamer: string }
export interface Aanwezig { id: string; naam: string; sinds: number; kort?: Kort; kijkers: number; /** speelt mee in de dienst van deze leider */ bij?: string }
export interface Dienst { op: number; naam: string; gem: number; duur: number; drukte: string; lijst: { titel: string; cijfer: number }[] }
export type VanSpeler = { t: 'ik'; id: string; naam: string } | { t: 'kort'; kort: Kort; /** de code van de dienst die je samen speelt */ code?: string; /** een ander leidt de dienst */ gast?: boolean } | { t: 'stand'; p: Lap; /** jouw nummer in de dienst */ ik?: string } | { t: 'klaar'; dienst: Omit<Dienst, 'op' | 'naam' | 'gem'> };
export type NaarSpeler = { t: 'kijkers'; n: number; /** kijken mee bij een ander in dezelfde dienst, en zien jouw gesprekken dus ook */ mee?: number } | { t: 'bericht'; tekst: string } | { t: 'melding'; m: string; w: number } | /** er is iets veranderd in de regels of in je korps */ { t: 'regels'; /** nieuwste versie van de regels */ v: number };
export type VanBeheer = { t: 'kijk'; id: string | null } | { t: 'bericht'; /** leeg: iedereen die nu speelt */ id: string; tekst: string } | { t: 'melding'; id: string; m: string; w: number };
export type NaarBeheer = { t: 'lijst'; spelers: Aanwezig[] } | { t: 'stand'; id: string; p: Lap; ik?: string } | { t: 'weg'; id: string } | { t: 'diensten'; lijst: Dienst[] };
export const vat = (c: Cijfer[]): { titel: string; cijfer: number }[] => c.slice(-60).map((x) => ({ titel: x.titel, cijfer: x.cijfer }));

/** Samen spelen. Eén speler rekent, de anderen krijgen de stand en sturen hun acties. */
export interface Lid { wie: string; naam: string; /** de taken in woorden */ rol: string; leider: boolean; taken: Taak[]; /** de leider koos deze taken */ vast?: boolean }
export interface Praatje { t: number; naam: string; tekst: string; systeem?: boolean; wie?: string }
export interface Openbaar { code: string; titel: string; leden: number; kamer: string }
export type VanLid = { t: 'hoi'; id: string; naam: string; maak?: { titel: string; openbaar: boolean; kamer: string } } | { t: 'stand'; p: Lap } | { t: 'actie'; a: Actie } | { t: 'chat'; tekst: string } | { t: 'rol'; taken: Taak[]; /** leeg: jezelf. Alleen de leider kiest voor een ander */ wie?: string; /** de ander mag weer zelf kiezen */ vrij?: boolean } | { t: 'openbaar'; aan: boolean } | { t: 'vol' } | { t: 'eruit'; wie: string };
export type NaarLid = { t: 'welkom'; ik: string; leider: boolean; code: string; titel: string; openbaar: boolean; leden: Lid[] } | { t: 'leden'; leden: Lid[]; openbaar: boolean } | { t: 'vol' } | { t: 'stand'; p: Lap } | { t: 'actie'; a: Actie; wie: string } | { t: 'chat'; p: Praatje } | { t: 'leider' } | { t: 'fout'; tekst: string };
export const MAXLEDEN = 6;
/** Alleen wie de dienst leidt, mag dit. */
export const LEIDERACTIES: Actie['d'][] = ['vaart', 'langer', 'erbij', 'belasting', 'optie', 'werkplek', 'extra', 'stop', 'antwoord', 'portoantwoord'];
