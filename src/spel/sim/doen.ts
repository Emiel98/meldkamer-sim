/** Wat de speler doet. Elke actie staat in precies één van de vier bestanden `doe-…`. */
import type { Routes } from '../route';
import { EERST, STUREND, stuurt, takenVan } from './basis';
import { doeDienst } from './doe-dienst';
import { doeEenheid } from './doe-eenheid';
import { doeGesprek } from './doe-gesprek';
import { doeIncident } from './doe-incident';
import { herkenPorto } from './opdracht';
import type { Actie, Spel } from './types';

/** Wil deze speler een voertuig sturen dat bij de taak van een ander hoort? */
function vanEenAnder(s: Spel, a: Actie, wie: string): boolean {
  const niet = (id: string | undefined): boolean =>
    id !== undefined && s.eenheden.some((e) => e.id === id) && !stuurt(s, wie, id);
  switch (a.d) {
    case 'keuze':
    case 'hierna':
    case 'omleid':
    case 'opnieuw':
    case 'terugroep':
    case 'voorpost':
    case 'bak':
    case 'agenda':
    case 'arrestant':
    case 'haal':
    case 'breng':
      return niet(a.eenheid);
    case 'surveilleer':
      return a.eenheid === 'po' ? !takenVan(s, wie).some((t) => t === 'po' || t === 'km') : niet(a.eenheid);
    case 'opdracht':
      return STUREND.includes(a.wat) && niet(a.eenheid);
    case 'vrijuit': {
      const v = herkenPorto(a.tekst.trim().slice(0, 160));
      return !!v && STUREND.includes(v) && niet(a.eenheid);
    }
    case 'staak':
      return !takenVan(s, wie).some((t) => t === 'po' || t === 'km');
    default:
      return false;
  }
}

export function doe(s: Spel, a: Actie, r: Routes, wie = EERST): void {
  if (s.afgelopen || vanEenAnder(s, a, wie)) return;
  if (doeGesprek(s, a, wie)) return;
  if (doeIncident(s, a, r, wie)) return;
  if (doeEenheid(s, a, r, wie)) return;
  doeDienst(s, a, r, wie);
}
