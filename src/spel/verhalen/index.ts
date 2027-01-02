import { EXPLOSIEF } from './explosief';
import { KUSTREEKS } from './kust';
import { WEGREEKS } from './weg';
/** Alle verhalen die in gewone tekst zijn geschreven. Hoe dat werkt, staat in `lees.ts`. */
import type { Melding } from '../meldingen';
import { BRANDREEKS2 } from './brand2';
import { BUITENREEKS } from './buiten';
import { DIEVENREEKS } from './dieven';
import { GEWONDREEKS } from './gewond';
import { GROOTREEKS } from './groot';
import { GROOTREEKS2 } from './groot2';
import { KMBEWAKINGREEKS } from './kmar-bewaking';
import { KMGRENSREEKS } from './kmar-grens';
import { KMLUCHTREEKS } from './kmar-lucht';
import { INSTORTREEKS } from './instort';
import { KLEINREEKS } from './klein';
import { NATUURREEKS } from './natuur';
import { ONRUSTREEKS } from './onrust';
import { PLEKKENREEKS } from './plekken';
import { POLITIEREEKS2 } from './politie2';
import { RAMPREEKS } from './ramp';
import { REDDINGREEKS } from './redding';
import { RUZIEREEKS } from './ruzie';
import { DAARNAREEKS } from './daarna';
import { SPECIAALREEKS } from './speciaal';
import { VERKEERREEKS } from './verkeer';
import { WONINGREEKS } from './woning';
import { ZIEKREEKS } from './ziek';
import { ZORGREEKS2 } from './zorg2';

/** `zorg.ts` haalt de patiënten van alle reeksen via een rij op: elk bestand geeft die van het vorige door. */
export { NOGEXTERN, NOGPAT } from '../meldingen-uit';
export const VERHALEN: Melding[] = [
  ...PLEKKENREEKS,
  ...WONINGREEKS,
  ...REDDINGREEKS,
  ...ZIEKREEKS,
  ...GEWONDREEKS,
  ...DIEVENREEKS,
  ...RUZIEREEKS,
  ...ONRUSTREEKS,
  ...VERKEERREEKS,
  ...KLEINREEKS,
  ...GROOTREEKS,
  ...GROOTREEKS2,
  ...BRANDREEKS2,
  ...ZORGREEKS2,
  ...POLITIEREEKS2,
  ...BUITENREEKS,
  ...SPECIAALREEKS,
  ...DAARNAREEKS,
  ...KMLUCHTREEKS,
  ...KMGRENSREEKS,
  ...KMBEWAKINGREEKS,
  ...NATUURREEKS,
  ...INSTORTREEKS,
  ...WEGREEKS,
  ...KUSTREEKS,
  ...EXPLOSIEF,
  ...RAMPREEKS,
];
