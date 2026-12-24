import type { Korps, Korpskort } from './korps';
import type { Regels } from './regels';

/** Regels voor accounts die speler en server delen. Geen browser en geen netwerk nodig. */
export interface Dienstcijfer { op: number; gem: number; n: number }
/** Wat het beginscherm van een bewaarde dienst laat zien. */
export interface Dienstkop { klok: string; kamer: string; /** toestel dat de dienst bewaarde */ van: string }
export interface AccountInfo { naam: string; keur: Record<string, unknown> | null; boek: Dienstcijfer[]; kamersleutel: string; /** service-pin die je aan een beheerder geeft als hij mag meekijken */ pin?: string; kamers: { id: string; naam: string }[]; versie: number; dienst: (Dienstkop & { op: number }) | null; korps: Korps | null; regels: Regels }
export interface SpelerInfo { sleutel: string; naam: string; gemaakt: number; gezien: number; n: number; gem: number; dicht: boolean; korps?: Korpskort | null }

export const MAXBOEK = 200, MINWACHTWOORD = 10;
const BEZET = ['beheer', 'beheerder', 'admin', 'meldkamer', 'centralist'];
/** Geeft de nette spelnaam, of null als hij niet mag. */
export function keurNaam(v: unknown): string | null { const n = typeof v === 'string' ? v.trim().normalize('NFC') : ''; return /^[\p{L}\p{N}_-]{3,20}$/u.test(n) && !BEZET.includes(n.toLowerCase()) ? n : null; }
export const naamSleutel = (n: string): string => n.normalize('NFC').toLowerCase();

const heel = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
export const keurBoek = (v: unknown): Dienstcijfer[] => (Array.isArray(v) ? v : []).slice(-MAXBOEK).flatMap((x: Partial<Dienstcijfer> | null) => (x && heel(x.op) && heel(x.gem) && heel(x.n) && x.op > 0 && x.gem >= 1 && x.gem <= 10 && x.n > 0 && x.n < 1000 ? [{ op: Math.round(x.op), gem: Math.round(x.gem * 10) / 10, n: Math.round(x.n) }] : []));
/** Voegt cijfers van twee toestellen samen. Dezelfde dienst telt één keer. */
export function voegSamen(a: Dienstcijfer[], b: Dienstcijfer[]): Dienstcijfer[] { const m = new Map<number, Dienstcijfer>(); for (const x of [...a, ...b]) m.set(x.op, x); return [...m.values()].sort((x, y) => x.op - y.op).slice(-MAXBOEK); }
export const samenvatting = (b: Dienstcijfer[]): { diensten: number; meldingen: number; gem: number; beste: number } => { const n = b.reduce((a, x) => a + x.n, 0); return { diensten: b.length, meldingen: n, gem: n ? Math.round((b.reduce((a, x) => a + x.gem * x.n, 0) / n) * 10) / 10 : 0, beste: b.reduce((a, x) => Math.max(a, x.gem), 0) }; };

/**
 * Welke dienst telt: die op dit toestel of die van de server?
 * Elke keer bewaren of overnemen hoogt de versie op. Staat de server verder dan dit toestel, dan is er ergens anders gespeeld,
 * behalve als dit toestel zelf als laatste bewaarde: dan is de stand hier minstens zo nieuw.
 */
export function welkeDienst(hier: { basis: number; los: boolean } | null, server: { versie: number; van: string | null }, ik: string): 'hier' | 'server' | 'geen' {
  if (hier && (hier.basis === server.versie || server.van === ik || (hier.los && server.van === null))) return 'hier';
  return server.van === null ? 'geen' : 'server';
}
