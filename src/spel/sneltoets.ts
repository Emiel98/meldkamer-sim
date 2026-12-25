/** Sneltoetsen: wat ze doen, welke toets erbij hoort en welke toetsen mogen. Zonder browser, zodat een test het kan nagaan. */
export const ACTIES = [
  'opnemen',
  'vraag1',
  'vraag2',
  'vraag3',
  'vraag4',
  'vraag5',
  'vraag6',
  'terug',
  'verder',
] as const;
export type Actie = (typeof ACTIES)[number];
export type Toetsen = Record<Actie, string>;

export const STANDAARDTOETSEN: Toetsen = {
  opnemen: 'F1',
  vraag1: '1',
  vraag2: '2',
  vraag3: '3',
  vraag4: '4',
  vraag5: '5',
  vraag6: '6',
  terug: 'ArrowLeft',
  verder: 'ArrowRight',
};
export const ACTIENAAM: Record<Actie, string> = {
  opnemen: 'Opnemen',
  vraag1: 'Vraag 1',
  vraag2: 'Vraag 2',
  vraag3: 'Vraag 3',
  vraag4: 'Vraag 4',
  vraag5: 'Vraag 5',
  vraag6: 'Vraag 6',
  terug: 'Vorig tabblad',
  verder: 'Volgend tabblad',
};

/** Wat er van een toetsaanslag nodig is. */
export interface Aanslag {
  key: string;
  code?: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
}
/**
 * De naam waaronder een toets wordt bewaard. Een letter is altijd klein.
 * De cijfers bovenaan werken ook op een toetsenbord waar je daar Shift voor nodig hebt.
 */
export function toetsVan(e: Aanslag): string {
  if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return '';
  const cijfer = /^Digit(\d)$/.exec(e.code ?? '');
  if (cijfer) return cijfer[1];
  return e.key.length === 1 ? e.key.toLowerCase() : e.key;
}

const NAMEN: Record<string, [string, string]> = {
  ArrowLeft: ['←', 'Pijl links'],
  ArrowRight: ['→', 'Pijl rechts'],
  ArrowUp: ['↑', 'Pijl omhoog'],
  ArrowDown: ['↓', 'Pijl omlaag'],
  PageUp: ['PgUp', 'Page Up'],
  PageDown: ['PgDn', 'Page Down'],
  Home: ['Home', 'Home'],
  End: ['End', 'End'],
  Insert: ['Ins', 'Insert'],
  Delete: ['Del', 'Delete'],
};
/** F5, F11 en F12 zijn van de browser. Enter, spatie, Tab en Escape bedienen de knoppen en vensters. */
const BROWSER = ['F5', 'F11', 'F12'];
export function magToets(t: unknown): t is string {
  if (typeof t !== 'string') return false;
  if (t.length === 1) return t !== ' ' && t === t.toLowerCase();
  return t in NAMEN || (/^F([1-9]|1[0-2])$/.test(t) && !BROWSER.includes(t));
}
/** Kort, voor op een knop. */
export const toetsKort = (t: string): string => NAMEN[t]?.[0] ?? t.toUpperCase();
/** Voluit, voor in een zin of lijst. */
export const toetsNaam = (t: string): string => NAMEN[t]?.[1] ?? t.toUpperCase();

/** Wat bewaard is, kan oud of kapot zijn. Bij een dubbele toets gelden de standaardtoetsen. */
export function keurToetsen(x: unknown): Toetsen {
  const uit = { ...STANDAARDTOETSEN };
  if (!x || typeof x !== 'object') return uit;
  const bron = x as Record<string, unknown>;
  for (const a of ACTIES) {
    const t = Object.hasOwn(bron, a) ? bron[a] : undefined;
    if (magToets(t)) uit[a] = t;
  }
  return new Set(Object.values(uit)).size === ACTIES.length ? uit : { ...STANDAARDTOETSEN };
}
export const actieVan = (toetsen: Toetsen, toets: string): Actie | undefined =>
  ACTIES.find((a) => toetsen[a] === toets);
/** Een andere toets kiezen. Had een andere actie hem al, dan ruilen ze, zodat alles een toets houdt. */
export function zetToets(oud: Toetsen, actie: Actie, toets: string): { toetsen: Toetsen; ruil?: Actie } {
  const ander = actieVan(oud, toets);
  const toetsen = { ...oud, [actie]: toets };
  if (!ander || ander === actie) return { toetsen };
  toetsen[ander] = oud[actie];
  return { toetsen, ruil: ander };
}
/** Alleen wat anders is dan de standaard hoeft bewaard te blijven. */
export const anders = (t: Toetsen): Partial<Toetsen> =>
  Object.fromEntries(ACTIES.filter((a) => t[a] !== STANDAARDTOETSEN[a]).map((a) => [a, t[a]]));
