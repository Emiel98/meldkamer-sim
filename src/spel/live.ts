import type { Cijfer, Spel } from './sim';
/** Berichten tussen speler, server en beheer. */
export interface Kort { klok: string; tempo: number; pauze: boolean; open: number; wacht: number; gesprek: string; gem: number; klaar: number }
export interface Aanwezig { id: string; naam: string; sinds: number; kort?: Kort; kijkers: number }
export interface Dienst { op: number; naam: string; gem: number; duur: number; drukte: string; lijst: { titel: string; cijfer: number }[] }
export type VanSpeler = { t: 'ik'; id: string; naam: string } | { t: 'kort'; kort: Kort } | { t: 'stand'; s: Spel } | { t: 'klaar'; dienst: Omit<Dienst, 'op' | 'naam' | 'gem'> };
export type NaarSpeler = { t: 'kijkers'; n: number } | { t: 'bericht'; tekst: string } | { t: 'melding'; m: string; w: number };
export type VanBeheer = { t: 'kijk'; id: string | null } | { t: 'bericht'; id: string; tekst: string } | { t: 'melding'; id: string; m: string; w: number };
export type NaarBeheer = { t: 'lijst'; spelers: Aanwezig[] } | { t: 'stand'; id: string; s: Spel } | { t: 'weg'; id: string } | { t: 'diensten'; lijst: Dienst[] };
export const vat = (c: Cijfer[]): { titel: string; cijfer: number }[] => c.slice(-60).map((x) => ({ titel: x.titel, cijfer: x.cijfer }));
