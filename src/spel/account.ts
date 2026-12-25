import { afstandM, type LL } from './gebied';
import { dezeWeek, type Korps, type Korpskort } from './korps';
import type { Verdenking } from './controle';
import { heeftPremium, type Premium } from './premium';
import type { Regels } from './regels';
import type { Niveauinfo } from './niveau';
import { MAXBOEK, type Dienstcijfer } from './wachtwoord';
export { keurBoek, MAXBOEK, MINWACHTWOORD, type Dienstcijfer } from './wachtwoord';

/** Regels voor accounts die speler en server delen. Geen browser en geen netwerk nodig. */
/** Wat het beginscherm van een bewaarde dienst laat zien. */
export interface Dienstkop {
  klok: string;
  kamer: string;
  /** toestel dat de dienst bewaarde */ van: string;
}
export interface AccountInfo {
  naam: string;
  keur: Record<string, unknown> | null;
  boek: Dienstcijfer[];
  kamersleutel: string;
  /** service-pin die je aan een beheerder geeft als hij mag meekijken */ pin?: string;
  kamers: { id: string; naam: string }[];
  versie: number;
  dienst: (Dienstkop & { op: number }) | null;
  korps: Korps | null;
  regels: Regels;
  /** een waarschuwing van het beheer die nog niet is gelezen */ waarschuwing?: Waarschuwing | null;
  /** ook als het al voorbij is */ premium?: Premium | null;
  /** hoe ver de speler is, geteld door de server */ niveau?: Niveauinfo;
}
export interface Waarschuwing {
  t: number;
  tekst: string;
  /** door welke beheerder; de speler ziet dat niet */ door?: string;
  gelezen?: number;
}
/** Bewaarde stand van een korps. */
export interface Kopie {
  id: string;
  t: number;
  waarom: string;
  kort: Korpskort;
}
/** Is iemand nu geblokkeerd? Een tijdelijke blokkade gaat vanzelf voorbij. */
export const isDicht = (a: { dicht: boolean; tot?: number }, nu: number): boolean => a.dicht && (!a.tot || a.tot > nu);
export const DUREN: [uren: number, naam: string][] = [
  [1, '1 uur'],
  [24, '1 dag'],
  [72, '3 dagen'],
  [168, '1 week'],
  [720, '30 dagen'],
  [0, 'Voorgoed'],
];
export interface SpelerInfo {
  sleutel: string;
  naam: string;
  gemaakt: number;
  gezien: number;
  n: number;
  gem: number;
  dicht: boolean;
  korps?: Korpskort | null;
  /** tijdelijk geblokkeerd, tot wanneer */ tot?: number;
  /** waarom, dat leest de speler ook */ reden?: string;
  /** aantal waarschuwingen */ waarsch?: number;
  /** wat er volgens de server niet kan kloppen; staat dan niet op de ranglijst */ verdacht?: Verdenking[];
  /** wil niet op de ranglijst */ stil?: boolean;
  /** kreeg premium van het beheer */ premium?: Premium;
}

/* ---------- Ranglijst ---------- */
export interface Rang {
  naam: string;
  basis: string;
  /** euro's of een cijfer */ x: number;
  /** aantal meldingen of diensten */ n: number;
}
export type Lijst = 'week' | 'altijd' | 'cijfer';
export interface Ranglijst {
  lijst: Record<Lijst, Rang[]>;
  /** jouw plaats, 0 als je er niet op staat */ ik: Record<Lijst, number>;
  stil: boolean;
  /** het beheer kijkt je diensten na */ nagekeken?: true;
}
/** Twintig beste korpsen: deze week, sinds het begin, en op cijfer. Wie niet mee wil doen, geblokkeerd is of wordt nagekeken, staat er niet op. */
export function ranglijst(alle: SpelerInfo[], ik: string, nu: number): Ranglijst {
  const mee = alle.filter((a) => a.korps && !a.dicht && !a.stil && !a.verdacht?.length),
    maak = (f: (a: SpelerInfo) => { x: number; n: number }): [Rang[], number] => {
      const l = mee
        .map((a) => ({ a, ...f(a) }))
        .filter((q) => q.x > 0)
        .sort((p, q) => q.x - p.x || q.n - p.n || p.a.naam.localeCompare(q.a.naam));
      return [
        l.slice(0, 20).map(({ a, x, n }) => ({ naam: a.naam, basis: a.korps!.basis, x, n })),
        l.findIndex((q) => q.a.sleutel === ik) + 1,
      ];
    };
  const w = maak((a) => {
      const d = dezeWeek(a.korps!, nu);
      return { x: d.b, n: d.n };
    }),
    t = maak((a) => ({ x: a.korps!.verdiend, n: a.korps!.missies })),
    c = maak((a) => ({ x: a.n >= 3 ? a.gem : 0, n: a.n }));
  return {
    lijst: { week: w[0], altijd: t[0], cijfer: c[0] },
    ik: { week: w[1], altijd: t[1], cijfer: c[1] },
    stil: !!alle.find((a) => a.sleutel === ik)?.stil,
    ...(alle.find((a) => a.sleutel === ik)?.verdacht?.length ? { nagekeken: true as const } : {}),
  };
}
/** Korpsen in de buurt die een voertuig kunnen uitlenen. */
export const buren = (alle: SpelerInfo[], ik: string, ll: LL, nu: number): SpelerInfo[] =>
  alle.filter(
    (a) =>
      a.sleutel !== ik &&
      !a.dicht &&
      a.korps &&
      a.korps.wagens > 2 &&
      nu - a.gezien < 45 * 86_400_000 &&
      afstandM(a.korps.ll, ll) < 80_000,
  );

const BEZET = ['beheer', 'beheerder', 'admin', 'meldkamer', 'centralist'];
/** Geeft de nette spelnaam, of null als hij niet mag. */
export function keurNaam(v: unknown): string | null {
  const n = typeof v === 'string' ? v.trim().normalize('NFC') : '';
  return /^[\p{L}\p{N}_-]{3,20}$/u.test(n) && !BEZET.includes(n.toLowerCase()) ? n : null;
}
export const naamSleutel = (n: string): string => n.normalize('NFC').toLowerCase();

/** Voegt cijfers van twee toestellen samen. Dezelfde dienst telt één keer. */
export function voegSamen(a: Dienstcijfer[], b: Dienstcijfer[]): Dienstcijfer[] {
  const m = new Map<number, Dienstcijfer>();
  for (const x of [...a, ...b]) m.set(x.op, x);
  return [...m.values()].sort((x, y) => x.op - y.op).slice(-MAXBOEK);
}
/** Is er al een dienst uitgespeeld, met minstens één afgeronde melding? De leerdienst telt niet mee, want die komt niet in het boek. */
export const eersteDienstKlaar = (boek: Dienstcijfer[]): boolean => boek.some((d) => d.n > 0);
export const samenvatting = (
  b: Dienstcijfer[],
): { diensten: number; meldingen: number; gem: number; beste: number } => {
  const n = b.reduce((a, x) => a + x.n, 0);
  return {
    diensten: b.length,
    meldingen: n,
    gem: n ? Math.round((b.reduce((a, x) => a + x.gem * x.n, 0) / n) * 10) / 10 : 0,
    beste: b.reduce((a, x) => Math.max(a, x.gem), 0),
  };
};

/**
 * Welke dienst telt: die op dit toestel of die van de server?
 * Elke keer bewaren of overnemen hoogt de versie op. Staat de server verder dan dit toestel, dan is er ergens anders gespeeld,
 * behalve als dit toestel zelf als laatste bewaarde: dan is de stand hier minstens zo nieuw.
 */
export function welkeDienst(
  hier: { basis: number; los: boolean } | null,
  server: { versie: number; van: string | null },
  ik: string,
): 'hier' | 'server' | 'geen' {
  if (hier && (hier.basis === server.versie || server.van === ik || (hier.los && server.van === null))) return 'hier';
  return server.van === null ? 'geen' : 'server';
}

/* ---------- De spelerslijst van het beheer ---------- */
export type Spelersoort = 'alle' | 'nu' | 'premium' | 'verdacht' | 'dicht' | 'waarsch' | 'nieuw' | 'weg' | 'leeg';
export const SPELERSOORT: Record<Spelersoort, string> = {
  alle: 'Alle',
  nu: 'Speelt nu',
  premium: 'Premium',
  verdacht: 'Na te kijken',
  dicht: 'Geblokkeerd',
  waarsch: 'Gewaarschuwd',
  nieuw: 'Nieuw deze week',
  weg: 'Maand niet gezien',
  leeg: 'Zonder korps',
};
/** Hoort deze speler bij het gekozen filter? `speelt` zegt of hij nu bezig is. */
export function pastSoort(a: SpelerInfo, w: Spelersoort, nu: number, speelt: boolean): boolean {
  switch (w) {
    case 'nu':
      return speelt;
    case 'premium':
      return heeftPremium(a.premium, nu);
    case 'verdacht':
      return !!a.verdacht?.length;
    case 'dicht':
      return a.dicht;
    case 'waarsch':
      return !!a.waarsch;
    case 'nieuw':
      return nu - a.gemaakt < 7 * 86400_000;
    case 'weg':
      return !speelt && nu - a.gezien > 30 * 86400_000;
    case 'leeg':
      return !a.korps;
    default:
      return true;
  }
}
