/** Alle verhalen die in gewone tekst zijn geschreven. Hoe dat werkt, staat in `lees.ts`. */
import type { Melding } from '../meldingen';
import { GEWONDREEKS } from './gewond';
import { PLEKKENREEKS } from './plekken';
import { REDDINGREEKS } from './redding';
import { WONINGREEKS } from './woning';
import { ZIEKREEKS } from './ziek';

/** `zorg.ts` haalt de patiënten van alle reeksen via een rij op: elk bestand geeft die van het vorige door. */
export { NOGEXTERN, NOGPAT } from '../meldingen-uit';
export const VERHALEN: Melding[] = [...PLEKKENREEKS, ...WONINGREEKS, ...REDDINGREEKS, ...ZIEKREEKS, ...GEWONDREEKS];
