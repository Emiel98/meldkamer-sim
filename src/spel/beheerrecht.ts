import type { Recht } from './beheerders';
import { instellingen, type Instelplek } from './instellingen';
import { BLADTAB, PLUSGROEP, PLUSVELD, type Plusgroep } from './plus';
import type { Gewoon, RegelActie, Regels } from './regels';

/** Welk recht een beheerder nodig heeft om iets aan de regels te veranderen. De server vraagt dit na bij elke wijziging. */

/** Alles waarmee je het spel zelf instelt, zonder premium. */
export const SPELRECHT: Recht[] = ['meldingen', 'acties', 'diensten', 'regels'];
/** Per tabblad met instellingen. */
export const PLEKRECHT: Record<Instelplek, Recht> = {
  erger: 'meldingen',
  realisme: 'meldingen',
  verloop: 'meldingen',
  avond: 'acties',
  seizoen: 'acties',
  week: 'acties',
  diensten: 'diensten',
  posten: 'diensten',
  voertuigen: 'diensten',
  rijden: 'diensten',
  opleiding: 'diensten',
  prijzen: 'regels',
  salaris: 'regels',
  begin: 'regels',
  groei: 'regels',
  teams: 'regels',
  premium: 'premium',
};
/** Per soort wijziging. Bij `plus` en `gewoon` hangt het af van wat erin staat. */
const ACTIERECHT: Record<Exclude<RegelActie['d'], 'plus' | 'gewoon'>, Recht> = {
  bericht: 'berichten',
  links: 'berichten',
  premium: 'premium',
  munten: 'premium',
  melding: 'meldingen',
  meldingweg: 'meldingen',
  erger: 'meldingen',
  realisme: 'meldingen',
  avond: 'acties',
  avondweg: 'acties',
  avondkeus: 'acties',
  event: 'acties',
  eventweg: 'acties',
  actie: 'acties',
  actieweg: 'acties',
  week: 'acties',
  weekeigen: 'acties',
  weekweg: 'acties',
  seizoen: 'acties',
  seizoenbij: 'acties',
  seizoenweg: 'acties',
  post: 'diensten',
  verberg: 'diensten',
  drone: 'diensten',
  foto: 'diensten',
  prijzen: 'regels',
  begin: 'regels',
  groei: 'regels',
  gebied: 'regels',
};
const plusRecht = (k: string): Recht => {
  const g = (Object.keys(PLUSVELD) as Plusgroep[]).find((x) => Object.hasOwn(PLUSVELD[x], k));
  return g ? PLEKRECHT[BLADTAB[PLUSGROEP[g].blad]] : 'regels';
};
/** Alle rechten die deze wijziging vraagt; iemand moet ze allemaal hebben. */
export function rechtenVoor(a: RegelActie, r: Regels, g: Gewoon): Recht[] {
  if (a?.d === 'gewoon') {
    if (a.id === 'alles') return SPELRECHT;
    const x = instellingen(r, g).find((y) => y.id === a.id);
    return [x ? PLEKRECHT[x.t] : 'regels'];
  }
  if (a?.d === 'plus') {
    const l = new Set<Recht>(Object.keys((a.plus as object | null) ?? {}).map(plusRecht));
    // Naam en prijs van een voertuig staan bij het voertuig zelf.
    if (a.namen || a.wagen || !l.size) l.add('diensten');
    return [...l];
  }
  return [(a && Object.hasOwn(ACTIERECHT, a.d) ? ACTIERECHT[a.d] : undefined) ?? 'regels'];
}
