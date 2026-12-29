/** Wat een vakopleiding doet tijdens een dienst. Het telt één keer per voertuig, ook als meer mensen aan boord hem hebben. */
import type { Vakles } from './opleiding';
import { plus } from './regels';

interface Kan {
  /** vakopleidingen aan boord */ kan?: Vakles[];
}
const heeft = (v: Kan, l: Vakles): boolean => !!plus().vaklesAan && !!v.kan?.includes(l);
/** Zo lang duurt een rit nog, van 0 tot 1. */
export const chauffeurMaal = (v: Kan): number => (heeft(v, 'rij') ? 1 - plus().rijSnel / 100 : 1);
/** Hoeveel er overblijft van de kans of de tijd, met deze voertuigen ter plaatse. */
const samen = (l: Kan[], welke: Vakles, procent: number): number =>
  Math.max(0, 1 - (procent / 100) * Math.min(plus().vaklesMax, l.filter((v) => heeft(v, welke)).length));
/** De kans dat het uit de hand loopt. */
export const praatMaal = (l: Kan[]): number => samen(l, 'praat', plus().praatMin);
/** Hoe lang het duurt tot een patiënt stabiel is. Een kwart blijft altijd staan. */
export const reaMaal = (l: Kan[]): number => Math.max(0.25, samen(l, 'rea', plus().reaSnel));
