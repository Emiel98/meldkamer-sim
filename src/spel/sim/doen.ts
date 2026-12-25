/** Wat de speler doet. Elke actie staat in precies één van de vier bestanden `doe-…`. */
import type { Routes } from '../route';
import { EERST } from './basis';
import { doeDienst } from './doe-dienst';
import { doeEenheid } from './doe-eenheid';
import { doeGesprek } from './doe-gesprek';
import { doeIncident } from './doe-incident';
import type { Actie, Spel } from './types';

export function doe(s: Spel, a: Actie, r: Routes, wie = EERST): void {
  if (s.afgelopen) return;
  if (doeGesprek(s, a, wie)) return;
  if (doeIncident(s, a, r, wie)) return;
  if (doeEenheid(s, a, r, wie)) return;
  doeDienst(s, a, r, wie);
}
