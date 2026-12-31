import type { Nodigrol } from './eenheden';
import type { Alertadvies, Erger, Griptrap, Melding, Nodig } from './meldingen';
import { bijElkaar, erbovenop, verschil } from './nodig';

/** Wat het beheer kiest als een melding erger wordt. Hier staat wat er bij komt; het spel rekent met wat er dan in totaal moet zijn. */
export interface EigenErger {
  /** wat de eenheid dan ziet */ tekst: string;
  erbij: [Nodigrol, number][];
  /** seconden na aankomst, of na de vorige stap */ na: number;
  prio?: 1 | 2;
  /** wat de beller zegt als er te lang niemand komt */ beller?: string;
  /** dit heeft de patiënt dan */ slechter?: string;
  /** de eenheid vraagt dan om deze GRIP */ grip?: Griptrap;
  /** de eenheid vraagt dan om een NL-Alert met dit advies */ alert?: Alertadvies;
}
export const MAXSTAPPEN = 3,
  /** zoveel soorten voertuigen per stap; vraagt een eenheid om meer, dan duurt het te lang */ MAXSOORTEN = 4,
  /** zo lang na aankomst gebeurt het als er niets is gekozen */ NAGEWOON = 90;
const begin = (m: Melding): Nodig[] => bijElkaar([...m.nodig, ...(m.later?.nodig ?? [])]);
const naarRol = ([r, n]: [Nodigrol, number]): Nodig => ({ rol: r === 'NH' ? ['NH', 'VK'] : [r], n });

/** De stappen van een melding zoals het beheer ze invult. */
export function ergerVan(m: Melding): EigenErger[] {
  let nu = begin(m);
  return (m.erger ?? []).map((x) => {
    const samen = bijElkaar([...nu, ...x.nodig]),
      erbij = verschil(nu, samen).map((q): [Nodigrol, number] => [q.rol.includes('NH') ? 'NH' : q.rol[0], q.n]);
    nu = samen;
    return {
      tekst: x.tekst,
      erbij,
      na: x.na ?? NAGEWOON,
      ...(x.prio ? { prio: x.prio } : {}),
      ...(x.beller ? { beller: x.beller } : {}),
      ...(x.slechter ? { slechter: x.slechter } : {}),
      ...(x.grip ? { grip: x.grip } : {}),
      ...(x.alert ? { alert: x.alert } : {}),
    };
  });
}
/** Zet die stappen om naar wat het spel gebruikt. Meer haast dan de melding al heeft, valt weg. */
export function naarErger(l: EigenErger[], m: Melding): Erger[] {
  let nu = begin(m),
    prio = m.prio;
  return l.map((x) => {
    nu = erbovenop(nu, x.erbij.map(naarRol));
    const haast = x.prio && x.prio < prio ? x.prio : undefined,
      raakt = new Set(x.erbij.map(([r]) => r));
    if (haast) prio = haast;
    return {
      tekst: x.tekst,
      nodig: nu.filter((q) => q.rol.some((r) => raakt.has(r))),
      ...(x.na !== NAGEWOON ? { na: x.na } : {}),
      ...(haast ? { prio: haast } : {}),
      ...(x.beller ? { beller: x.beller } : {}),
      ...(x.slechter ? { slechter: x.slechter } : {}),
      ...(x.grip ? { grip: x.grip } : {}),
      ...(x.alert ? { alert: x.alert } : {}),
    };
  });
}
