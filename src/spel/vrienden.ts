import { keurPraat, type Praat } from './vriendchat';

/** Vrienden: wie wie kent, en de verzoeken en uitnodigingen daarbij. Elke speler heeft zijn eigen lijst; de server houdt beide kanten gelijk. */
export interface Vriend {
  /** sleutel van het account */ s: string;
  naam: string;
  t: number;
}
export interface Uitnodiging extends Vriend {
  code: string;
}
export interface Vriendenlijst {
  l: Vriend[];
  /** wil met jou bevriend zijn */ in: Vriend[];
  /** heb jij gevraagd */ uit: Vriend[];
  /** wil je geen verzoeken meer van */ blok: Vriend[];
  nodig: Uitnodiging[];
  /** vrienden zien of je er bent */ zien: boolean;
  /** anderen mogen je vragen */ open: boolean;
}
export const LEGE: Vriendenlijst = { l: [], in: [], uit: [], blok: [], nodig: [], zien: true, open: true };
export const MAXVRIENDEN = 50,
  MAXVERZOEK = 20,
  NODIGT = 20 * 60_000;
/** Waar een vriend is. `weg` kan ook betekenen dat hij dat niet laat zien. */
export type Waar = 'weg' | 'hier' | 'speelt' | 'samen';
export interface Vriendbeeld {
  l: (Vriend & { waar: Waar; /** laatst gezien, als hij dat laat zien */ op?: number })[];
  in: Vriend[];
  uit: Vriend[];
  blok: Vriend[];
  nodig: Uitnodiging[];
  zien: boolean;
  open: boolean;
  /** hoe laat het op de server is; de klok van een toestel kan anders staan */ nu?: number;
  /** berichten die je nog niet las, per vriend */ nieuw?: Record<string, number>;
  /** het gesprek dat je opende of waarin je net iets schreef */ praat?: Praat;
}
/** Zo lang wacht het spel tussen twee keer vragen of er iets nieuws is. Tijdens een dienst en met de bel open komt er meestal vanzelf een seintje. */
export const vraagtNa = (inDienst: boolean, venster: boolean, bel = false): number =>
  inDienst ? (venster ? 10_000 : 55_000) : bel && !venster ? 55_000 : 14_000;
/** Welke uitnodigingen nog gelden. `sinds` is hoe lang geleden de lijst is opgehaald. */
export const geldtNog = (b: Pick<Vriendbeeld, 'nodig' | 'nu'>, sinds: number, code: string): Uitnodiging[] =>
  b.nodig.filter((x) => (b.nu ?? x.t) + sinds - x.t < NODIGT && x.code !== code);
/** Een uitnodiging die nog niet in beeld was, bijvoorbeeld omdat het seintje niet aankwam. */
export const nietGezien = (l: Uitnodiging[], gezien: Set<string>): Uitnodiging | undefined =>
  l.findLast((x) => !gezien.has(`${x.s}:${x.t}`));
export type VriendActie =
  | { d: 'vraag'; naam: string }
  | { d: 'ja'; s: string }
  | { d: 'nee'; s: string; /** ook geen nieuw verzoek meer */ blok?: boolean }
  | { d: 'weg'; s: string }
  | { d: 'vrij'; s: string }
  | { d: 'zet'; zien?: boolean; open?: boolean }
  | { d: 'nodig'; s: string; code: string }
  | { d: 'nodigweg'; s: string }
  | { d: 'zeg'; s: string; tekst: string }
  | /** haalt het gesprek op; daarna is het gelezen */ { d: 'lees'; s: string };
export const WAARTEKST: Record<Waar, string> = {
  weg: 'Niet in het spel',
  hier: 'Op het beginscherm',
  speelt: 'Speelt een dienst',
  samen: 'Speelt samen met anderen',
};
const zonder = <T extends Vriend>(l: T[], s: string): T[] => l.filter((x) => x.s !== s),
  met = <T extends Vriend>(l: T[], x: T, max: number): T[] => [...zonder(l, x.s), x].slice(-max);
export const kent = (l: Vriend[], s: string): boolean => l.some((x) => x.s === s);
/** Haalt iemand overal weg, behalve uit de lijst met geweigerde spelers. */
export const zonderIemand = (v: Vriendenlijst, s: string): Vriendenlijst => ({
  ...v,
  l: zonder(v.l, s),
  in: zonder(v.in, s),
  uit: zonder(v.uit, s),
  nodig: zonder(v.nodig, s),
});
export const wordtVriend = (v: Vriendenlijst, x: Vriend): Vriendenlijst => ({
  ...zonderIemand(v, x.s),
  blok: zonder(v.blok, x.s),
  l: met(v.l, x, MAXVRIENDEN),
});
/** Mag je deze speler vragen? Geeft de reden als het niet kan. */
export function vraagMag(v: Vriendenlijst, ik: string, s: string): string {
  if (s === ik) return 'Dat ben je zelf.';
  if (kent(v.l, s)) return 'Jullie zijn al vrienden.';
  if (kent(v.uit, s)) return 'Je hebt dit al gevraagd. Wacht op antwoord.';
  if (v.l.length >= MAXVRIENDEN) return `Je hebt al ${MAXVRIENDEN} vrienden. Haal er eerst een weg.`;
  if (!kent(v.in, s) && v.uit.length >= MAXVERZOEK) return `Er staan al ${MAXVERZOEK} verzoeken open.`;
  return '';
}
/** Er komt een verzoek binnen. `ja` betekent dat jij hem ook al had gevraagd; `stil` dat je het niet wilt zien, en dat hoort de ander niet. */
export function krijgtVraag(v: Vriendenlijst, x: Vriend): { v: Vriendenlijst; wat: 'nieuw' | 'ja' | 'stil' | 'vol' } {
  if (kent(v.blok, x.s) || (!v.open && !kent(v.uit, x.s))) return { v, wat: 'stil' };
  if (kent(v.l, x.s) || kent(v.uit, x.s))
    return v.l.length >= MAXVRIENDEN && !kent(v.l, x.s) ? { v, wat: 'vol' } : { v: wordtVriend(v, x), wat: 'ja' };
  if (v.in.length >= MAXVERZOEK) return { v, wat: 'vol' };
  return { v: { ...v, in: met(v.in, x, MAXVERZOEK) }, wat: 'nieuw' };
}
/** Een vriend nodigt je uit. Hooguit één keer per minuut dezelfde. */
export function krijgtUitnodiging(v: Vriendenlijst, x: Uitnodiging): Vriendenlijst | null {
  const al = v.nodig.find((q) => q.s === x.s);
  if (!kent(v.l, x.s) || (al && al.code === x.code && x.t - al.t < 60_000)) return null;
  return {
    ...v,
    nodig: met(
      v.nodig.filter((q) => x.t - q.t < NODIGT),
      x,
      5,
    ),
  };
}
export const vers = (v: Vriendenlijst, nu: number): Vriendenlijst => ({
  ...v,
  nodig: v.nodig.filter((q) => nu - q.t < NODIGT),
});
const VOLG: Waar[] = ['hier', 'speelt', 'samen', 'weg'];
/** Wie er is, staat bovenaan. */
export const opVolgorde = (l: Vriendbeeld['l']): Vriendbeeld['l'] =>
  [...l].sort((a, b) => VOLG.indexOf(a.waar) - VOLG.indexOf(b.waar) || a.naam.localeCompare(b.naam, 'nl'));
const isS = (s: unknown): s is string =>
  typeof s === 'string' && s.length >= 3 && s.length <= 20 && /^[\p{L}\p{N}_-]+$/u.test(s);
export function keurVriendActie(x: unknown): VriendActie | null {
  const a = x as Record<string, unknown> | null;
  if (!a || typeof a !== 'object') return null;
  if (a.d === 'zet')
    return {
      d: 'zet',
      ...(typeof a.zien === 'boolean' ? { zien: a.zien } : {}),
      ...(typeof a.open === 'boolean' ? { open: a.open } : {}),
    };
  if (a.d === 'vraag') {
    const n = typeof a.naam === 'string' ? a.naam.trim() : '';
    return isS(n) ? { d: 'vraag', naam: n } : null;
  }
  if (!isS(a.s)) return null;
  if (a.d === 'nee') return { d: 'nee', s: a.s, ...(a.blok === true ? { blok: true } : {}) };
  if (a.d === 'nodig')
    return typeof a.code === 'string' && /^[A-HJ-NP-Z2-9]{5}$/.test(a.code)
      ? { d: 'nodig', s: a.s, code: a.code }
      : null;
  if (a.d === 'zeg') {
    const tekst = keurPraat(a.tekst);
    return tekst ? { d: 'zeg', s: a.s, tekst } : null;
  }
  return a.d === 'ja' || a.d === 'weg' || a.d === 'vrij' || a.d === 'nodigweg' || a.d === 'lees'
    ? { d: a.d, s: a.s }
    : null;
}
