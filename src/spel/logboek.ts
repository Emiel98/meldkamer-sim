import { vast } from './eenheden';
import type { Dienst } from './eenheden';
import type { Spel } from './sim';

/** Zoeken, filteren en tellen in het logboek. Zonder browser, zodat een test het kan nagaan. */
export type Regel = Spel['log'][number];
export interface LogFilter {
  zoek: string;
  incident: string;
  dienst: Dienst | '';
  eenheid: string;
  /** alleen wat de speler zelf markeerde */ ster: boolean;
  spoed: boolean;
  nieuwste: boolean;
}
export const LEEGFILTER: LogFilter = {
  zoek: '',
  incident: '',
  dienst: '',
  eenheid: '',
  ster: false,
  spoed: false,
  nieuwste: true,
};

const SPOED = /\b(dringend|spoed|prio 1|prioriteit 1|assistentie nodig)\b/i;
export const isSpoed = (x: Spel, r: Regel): boolean =>
  SPOED.test(r.tekst) ||
  x.porto.some((p) => p.urgent && p.eenheid === r.eenheid && p.tekst === r.tekst && Math.abs(p.t - r.t) <= 3);

/** Hoeveel filters er aan staan, zonder de zoektekst en de volgorde. */
export const aantalFilters = (f: LogFilter): number =>
  [f.incident, f.dienst, f.eenheid, f.ster, f.spoed].filter(Boolean).length;

export function filterLog(x: Spel, f: LogFilter, sterren: ReadonlySet<number>): Regel[] {
  const z = f.zoek.trim().toLowerCase(),
    vanDienst = new Set(f.dienst ? x.eenheden.filter((e) => vast(e.id).dienst === f.dienst).map((e) => e.id) : []);
  const past = (r: Regel): boolean =>
    (!f.ster || sterren.has(r.id)) &&
    (!f.incident || r.incident === f.incident) &&
    (!f.eenheid || r.eenheid === f.eenheid) &&
    (!f.dienst || (!!r.eenheid && vanDienst.has(r.eenheid))) &&
    (!z || `${r.wie} ${r.tekst} ${r.incident ?? ''} ${r.eenheid ?? ''}`.toLowerCase().includes(z)) &&
    (!f.spoed || isSpoed(x, r));
  // Bij gelijke tijd beslist het nummer, zodat de volgorde altijd klopt.
  return x.log.filter(past).sort((a, b) => (f.nieuwste ? b.t - a.t || b.id - a.id : a.t - b.t || a.id - b.id));
}

/** Wat het spel zelf noteert, telt niet als ongelezen: daar hoeft niemand op te letten. */
export const isOngelezen = (r: Regel, gelezen: number): boolean => r.id > gelezen && r.wie !== 'SYS';
export function telOngelezen(x: Spel, gelezen: number): { n: number; spoed: boolean } {
  const l = x.log.filter((r) => isOngelezen(r, gelezen));
  return { n: l.length, spoed: l.some((r) => isSpoed(x, r)) };
}
export const laatsteLog = (x: Spel): number => x.log.reduce((n, r) => Math.max(n, r.id), 0);

/** De maat van het paneel. Nul is de standaard. */
export interface PaneelMaat {
  b: number;
  h: number;
}
export function begrensPaneel(m: PaneelMaat, breedst: number, hoog: number): PaneelMaat {
  const tussen = (n: number, min: number, max: number): number =>
    Number.isFinite(n) && n > 0 ? Math.round(Math.max(min, Math.min(Math.max(min, max), n))) : 0;
  return { b: tussen(m.b, 280, breedst), h: tussen(m.h, 240, hoog) };
}
