/** Extra voertuigen van de juiste soort: samen zijn ze ter plaatse eerder klaar. */
import { LEIDING, type Rol } from '../eenheden';
import type { Nodig } from '../meldingen';
import { tekort } from './kiezen';

/** Zoveel van het werk blijft over met geen, een of twee extra voertuigen. Meer dan twee lopen elkaar in de weg. */
const WERK = [1, 0.7, 0.5];
/** Zoveel extra voertuigen kunnen hooguit meehelpen. */
export const MEEHELPERS = WERK.length - 1;
export const hulpMaal = (n: number): number => WERK[Math.min(MEEHELPERS, Math.max(0, n))];

/** Zij helpen een patiënt of geven leiding. Het werk zelf gaat daar niet sneller van. */
const ZORG: Rol[] = ['AMB', 'ZA', 'RR', 'MMT'];
const aantal = (l: Nodig[]): number => l.reduce((a, x) => a + x.n, 0);
/** Kan dit voertuig helpen bij het werk dat hier nodig is? */
export const kanHelpen = (nodig: Nodig[], rol: Rol): boolean =>
  !ZORG.includes(rol) && !LEIDING.includes(rol) && nodig.some((x) => x.rol.includes(rol));
/** Hoeveel voertuigen er meehelpen boven wat er nodig is. */
export function helpers(nodig: Nodig[], rollen: Rol[]): number {
  const nu: Rol[] = [];
  let over = 0;
  for (const rol of rollen) {
    if (aantal(tekort(nodig, [...nu, rol])) < aantal(tekort(nodig, nu))) nu.push(rol);
    else if (kanHelpen(nodig, rol)) over++;
  }
  return Math.min(MEEHELPERS, over);
}
