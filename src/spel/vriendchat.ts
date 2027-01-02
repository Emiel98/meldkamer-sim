import { netjes } from './probleem';

/** Een gesprek tussen twee vrienden. Elke speler bewaart zijn eigen kant; de server houdt beide kanten gelijk. */
export interface Praatregel {
  /** wanneer, op de klok van de server */ t: number;
  x: string;
  /** door jou geschreven */ ik?: true;
}
export interface Praat {
  /** sleutel van de vriend */ s: string;
  l: Praatregel[];
}
/** Zoveel berichten blijven er per vriend staan. */
export const MAXPRAAT = 60,
  MAXPRAATREGEL = 300;
export const keurPraat = (v: unknown): string =>
  typeof v === 'string' ? netjes(v, MAXPRAATREGEL).replace(/\n+/g, ' ') : '';
export const praatErbij = (l: Praatregel[], r: Praatregel): Praatregel[] => [...l, r].slice(-MAXPRAAT);
/** Hoeveel berichten je nog niet las, per vriend. Met `n` nul is alles van die vriend gelezen. */
export function telNieuw(oud: Record<string, number>, s: string, n: number): Record<string, number> {
  const over = Object.entries(oud).filter(([k]) => k !== s);
  return Object.fromEntries(n ? [...over, [s, Math.min(n, MAXPRAAT)]] : over);
}
/** Waar een bericht op de telefoon heen gaat. */
export const praatPad = (s: string): string => `/?open=vriend&s=${encodeURIComponent(s)}`;
