/** Extra voertuigen van de juiste soort: samen zijn ze ter plaatse eerder klaar. */
import { werkPostMaal } from '../bouw';
import { type Soortig } from '../uitvoering';
import { rollenVan } from '../meenemen';
import { LEIDING, type Nodigrol, type Vast } from '../eenheden';
import type { Melding, Nodig } from '../meldingen';
import { vakMaal } from '../vak';
import { plus, realismeRegels } from '../regels';
import { tekort } from './kiezen';

/** Hoeveel keer de winst van één extra voertuig je krijgt met nul tot vijf extra. Elk volgend voertuig scheelt minder. */
const WINST = [0, 1, 5 / 3, 2, 2.2, 2.3];
/** Zoveel extra voertuigen kunnen hooguit meehelpen, in te stellen bij Realisme. */
export const meehelpers = (): number => realismeRegels().extra ?? 3;
/** Zoveel van het werk blijft over. Het beheer stelt de winst in bij Realisme; een kwart blijft altijd staan. */
export const hulpMaal = (n: number, winst = realismeRegels().hulp ?? 30): number =>
  Math.max(0.25, 1 - (winst / 100) * WINST[Math.min(WINST.length - 1, Math.max(0, n))]);

/** Zij helpen een patiënt of geven leiding. Het werk zelf gaat daar niet sneller van; een extra ambulance helpt wel bij de patiënt (`verzorg()`). */
const ZORG: Nodigrol[] = ['AMB', 'ZA', 'RR', 'MMT'];
/** Meer mensen dan het minimum op de voertuigen: het werk gaat iets sneller, voor hooguit vijf van hen. Ook een materieelopslag of de juiste specialisatie van hun post scheelt. */
export const handenMaal = (l: Pick<Vast, 'rol' | 'extra' | 'bouw' | 'vak'>[], m?: Melding): number =>
  werkPostMaal(l) *
  vakMaal(m, l) *
  (1 -
    (plus().ploegSnel / 100) *
      Math.min(
        5,
        l.reduce((n, v) => n + (ZORG.includes(v.rol) || LEIDING.includes(v.rol) ? 0 : (v.extra ?? 0)), 0),
      ));
const aantal = (l: Nodig[]): number => l.reduce((a, x) => a + x.n, 0);
/** Kan dit voertuig helpen bij het werk dat hier nodig is? */
export const kanHelpen = (nodig: Nodig[], rol: Nodigrol): boolean =>
  !ZORG.includes(rol) && !LEIDING.includes(rol) && nodig.some((x) => x.rol.includes(rol));
/** Hoeveel voertuigen er meehelpen boven wat er nodig is. */
export function helpers(nodig: Nodig[], l: Soortig[]): number {
  const nu: Nodigrol[] = [];
  let over = 0;
  for (const v of l) {
    const erbij = rollenVan(v);
    if (aantal(tekort(nodig, [...nu, ...erbij])) < aantal(tekort(nodig, nu))) nu.push(...erbij);
    else if (erbij.some((rol) => kanHelpen(nodig, rol))) over++;
  }
  return Math.min(meehelpers(), over);
}
