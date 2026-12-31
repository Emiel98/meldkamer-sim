/** Een melding die erger wordt, kan de hele omgeving raken. Dan vraagt een eenheid zelf om een NL-Alert of om GRIP. */
import type { Eenheid } from '../eenheden';
import type { Alertadvies, Griptrap, Melding } from '../meldingen';
import { ALERTADVIES, GRIPVRAAG } from '../omgeving';
import { praat } from './porto';
import type { Incident, Spel, Zaak } from './types';

/** Zoveel seconden na het vorige bericht komt de volgende vraag. */
const WACHT = 40;

/** Wat er tot nu toe nodig is: alle stappen die al gebeurd zijn samen. */
export function breedNu(m: Melding, z: Zaak): { grip?: Griptrap; alert?: Alertadvies } {
  // Koos het beheer voor een beetje erger, dan blijft het bij de plek zelf.
  if (z.maat === 'licht') return {};
  const l = (m.erger ?? []).slice(0, z.erger?.n ?? 0),
    grip = Math.max(0, ...l.map((e) => e.grip ?? 0)) as Griptrap | 0,
    alert = l.findLast((e) => e.alert)?.alert;
  return { ...(grip ? { grip } : {}), ...(alert ? { alert } : {}) };
}
/** Geeft `true` zolang er nog een vraag moet komen, want dan is het incident nog niet klaar. */
export function stapBreed(s: Spel, i: Incident, z: Zaak, m: Melding, eerste: Eenheid | undefined): boolean {
  if (!eerste || !z.erger?.gemeld) return false;
  const wil = breedNu(m, z),
    b = z.breed ?? { op: z.erger.op },
    alert = wil.alert && b.alert === undefined ? wil.alert : undefined,
    trap = wil.grip && wil.grip > (b.trap ?? 0) ? wil.grip : undefined;
  if (!alert && !trap) return false;
  if (s.tijd - Math.max(z.erger.op, b.op) < WACHT) return true;
  z.breed = b;
  b.op = s.tijd;
  if (alert) {
    b.alert = s.tijd;
    b.advies = alert;
    // Wie de omgeving al waarschuwde, krijgt de vraag niet meer.
    if (i.alert === undefined)
      praat(s, eerste, ALERTADVIES[alert].vraag, { vraag: true, incident: i.id, soort: 'alert' });
  } else if (trap) {
    b.trap = trap;
    if ((i.grip ?? 0) < trap)
      praat(s, eerste, GRIPVRAAG[trap], { vraag: true, incident: i.id, soort: 'grip', x: trap });
  }
  return true;
}
