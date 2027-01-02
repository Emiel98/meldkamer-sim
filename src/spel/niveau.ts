import { plus } from './regels';
import type { Dienstcijfer } from './wachtwoord';

/** Niveaus: het spel begint makkelijk en vraagt meer van wie beter wordt. Alleen de server telt, in `Speler`. */
export type Niveau = 1 | 2 | 3;
export interface Trede {
  naam: string;
  /** zoveel betaalde meldingen */ n: number;
  /** met dit gemiddelde */ gem: number;
  wat: string;
}
export const TREDEN: Record<Niveau, Pick<Trede, 'naam' | 'wat'>> = {
  1: { naam: 'Proeftijd', wat: 'Een balk toont bij welke stap je bent.' },
  2: { naam: 'Centralist', wat: 'De stappenbalk gaat weg. Op de computer gaan je sneltoetsen aan.' },
  3: {
    naam: 'Ervaren centralist',
    wat: 'Er komen ook lastige meldingen: bellers die vaag zijn, in paniek raken of hun verhaal veranderen.',
  },
};
export const NIVEAUS: Niveau[] = [1, 2, 3];
/** Een niveau met wat ervoor nodig is. In te stellen bij Groei, Niveaus. */
export const trede = (x: Niveau): Trede => {
  const p = plus();
  return {
    ...TREDEN[x],
    n: x === 1 ? 0 : p[`niv${x}Na`],
    gem: x === 1 ? 0 : p[`niv${x}Gem`],
  };
};

/** Wat de server bewaart. Cijfers staan in tienden, zodat het gemiddelde precies klopt. */
export interface Niveaustand {
  /** het hoogste niveau dat is gehaald */ top: Niveau;
  /** alle betaalde meldingen */ n: number;
  /** de laatste cijfers, hooguit vijfhonderd */ l: number[];
}
/** Wat het scherm krijgt. `van` en `gem` gaan over de meldingen die tellen voor het volgende niveau. */
export interface Niveauinfo {
  top: Niveau;
  n: number;
  van: number;
  gem: number;
}

/** Zoveel cijfers bewaart de server. Nooit minder dan honderd, dan gaat er niets weg als het beheer het aantal verlaagt. */
const meest = (): number => Math.max(100, ...NIVEAUS.map((x) => trede(x).n));
const som = (l: number[]): number => l.reduce((a, b) => a + b, 0);
/** Gemiddeld over de laatste meldingen, zoveel als het niveau vraagt. Zo haalt een slecht begin je niet voor altijd in. */
function haalt(s: Niveaustand, x: Niveau): boolean {
  const t = trede(x),
    l = s.l.slice(-t.n);
  return l.length >= t.n && som(l) >= t.gem * 10 * l.length;
}
const hoogste = (s: Niveaustand): Niveau => NIVEAUS.reduce<Niveau>((a, x) => (x > a && haalt(s, x) ? x : a), s.top);

/** Eén betaalde melding erbij. Het niveau gaat alleen omhoog. */
export function telNiveau(oud: Niveaustand, cijfer: number): Niveaustand {
  const s: Niveaustand = { top: oud.top, n: oud.n + 1, l: [...oud.l, Math.round(cijfer * 10)].slice(-meest()) };
  return { ...s, top: hoogste(s) };
}
/**
 * Wie al speelde voordat er niveaus waren, neemt zijn meldingen mee. Het aantal telde de server al.
 * Losse cijfers zijn niet bewaard, dus daarvoor geldt het gemiddelde van de diensten.
 */
export function beginNiveau(missies: number, boek: Dienstcijfer[]): Niveaustand {
  const n = som(boek.map((d) => d.n));
  const gem = n ? som(boek.map((d) => d.gem * d.n)) / n : 0;
  const s: Niveaustand = {
    top: 1,
    n: missies,
    l: n ? new Array<number>(Math.min(missies, meest())).fill(Math.floor(gem * 10 + 1e-6)) : [],
  };
  return { ...s, top: hoogste(s) };
}
export function niveauInfo(s: Niveaustand): Niveauinfo {
  const doel = trede(Math.min(3, s.top + 1) as Niveau),
    l = s.l.slice(-doel.n);
  return { top: s.top, n: s.n, van: l.length, gem: l.length ? Math.floor(som(l) / l.length) / 10 : 0 };
}
