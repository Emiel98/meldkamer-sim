/** Nooit meer meldingen tegelijk dan je aankunt: per dienst begrensd door de benodigde voertuigen. */
import { type Dienst, DIENSTEN, eigenVloot, type Rol, ROLDIENST, vast } from '../eenheden';
import { melding, type Melding } from '../meldingen';
import type { Prio } from '../route';
import { vrijOver } from './alarm';
import { looptAf } from './basis';
import { samen, tekort } from './kiezen';
import { anderNu } from './rooster';
import type { Spel } from './types';

/** Extra capaciteitsruimte boven het aantal inzetbare voertuigen. */
const EXTRA = 0;
/** Bellers voor wie niemand hoeft te rijden: hooguit zoveel tegelijk, en iets meer bij een groot korps. */
const LOS = 2,
  LOSDEEL = 4;
/** Deze gaan mee, maar kunnen een melding niet alleen aan. */
const TELTNIET: Rol[] = ['OVDP', 'OVD', 'OVDG', 'MMT'];
/** Zoveel seconden wacht een melding op ruimte. Daarna vervalt hij, zodat er niet ineens een hele rij komt. */
const GEDULD = 600;
/** Zover vooruit mag een melding die wel kan, eerder komen in plaats van een die moet wachten. */
const VOORUIT = 900;

const rollen = (): Set<Rol> => new Set(eigenVloot().map((v) => v.rol));
/** Welke diensten bij deze melding moeten zijn, ook wat later pas nodig blijkt. Wat je niet hebt, telt niet. */
export function dienstenVan(m: Melding, heb = rollen()): Dienst[] {
  const uit = new Set<Dienst>(m.jacht ? ['po'] : []);
  for (const x of [...m.nodig, ...(m.later?.nodig ?? [])]) {
    const rol = x.rol.find((r) => heb.has(r));
    if (rol) uit.add(ROLDIENST[rol]);
  }
  return DIENSTEN.filter((d) => uit.has(d));
}
/** De zaken die nu nog werk vragen. Wat is afgehandeld en alleen nog dicht moet, telt niet. */
function bezig(s: Spel): Set<string> {
  const uit = new Set<string>();
  for (const i of s.incidenten) if (i.status === 'open') uit.add(i.zaak);
  for (const g of s.gesprekken)
    if (!g.extern && (g.status === 'belt' || g.status === 'gesprek' || g.status === 'wacht')) uit.add(g.zaak);
  for (const z of Object.values(s.zaken)) {
    if (z.klaar) uit.delete(z.id);
    else if (z.terugOp !== undefined) uit.add(z.id);
  }
  return uit;
}

interface Drukte {
  nu: number;
  max: number;
}
/** Hoeveel meldingen elke dienst nu heeft, en hoeveel het er tegelijk mogen zijn. `los` zijn de meldingen zonder dienst. */
export function werk(s: Spel): Record<Dienst | 'los', Drukte> {
  const uit: Record<Dienst | 'los', Drukte> = {
      po: { nu: 0, max: EXTRA },
      br: { nu: 0, max: EXTRA },
      am: { nu: 0, max: EXTRA },
      los: { nu: 0, max: 0 },
    },
    heb = rollen();
  let wagens = 0;
  for (const e of s.eenheden) {
    const v = vast(e.id);
    if (!v.leen && e.status !== 'BD' && !TELTNIET.includes(v.rol)) {
      uit[v.dienst].max++;
      wagens++;
    }
  }
  uit.los.max = Math.max(LOS, Math.ceil(wagens / LOSDEEL));
  for (const id of bezig(s)) {
    const l = dienstenVan(melding(s.zaken[id].m), heb);
    for (const d of l) {
      const m = melding(s.zaken[id].m);
      const aantal = m.nodig.filter((x) => x.rol.some((rol) => heb.has(rol) && ROLDIENST[rol] === d)).reduce((som, x) => som + x.n, 0);
      uit[d].nu += Math.max(1, aantal);
    }
    if (!l.length) uit.los.nu++;
  }
  return uit;
}
/** Heeft elke dienst die je hebt nu zijn handen vol? */
export const allesVol = (s: Spel, w = werk(s)): boolean => {
  const l = DIENSTEN.filter((d) => eigenVloot().some((v) => v.dienst === d));
  return l.length > 0 && l.every((d) => w[d].nu >= w[d].max);
};
/** Zo snel moet er iemand vrij zijn voor een nieuwe melding, per prioriteit. Wat kan wachten, mag altijd komen. */
const VRIJBINNEN: Record<Prio, number> = { 1: 480, 2: 1500, 3: Infinity };
/** Wat voor elke melding van dit moment gelijk is. Zo hoeft een keuze uit honderden meldingen het maar één keer uit te rekenen. */
interface Stand {
  w: ReturnType<typeof werk>;
  heb: Set<Rol>;
  /** wie er op tijd vrij is, per prioriteit */ vrij: Map<Prio, Rol[]>;
}
const standNu = (s: Spel): Stand => ({ w: werk(s), heb: rollen(), vrij: new Map() });
/** Wie er op tijd vrij is. Meldingen waar nog niemand heen is, gaan voor: die eenheden zijn al nodig. */
function vrijVoor(s: Spel, prio: Prio): Rol[] {
  const over = s.eenheden.flatMap((e) => {
    const t = vrijOver(s, e);
    return t !== null && t <= VRIJBINNEN[prio] ? [vast(e.id).rol] : [];
  });
  for (const i of s.incidenten) {
    if (i.status !== 'open' || i.ingezet.length || s.eenheden.some((e) => e.hierna?.some((q) => q.i === i.id)))
      continue;
    const x = melding(s.zaken[i.zaak].m);
    if (x.prio > prio) continue;
    for (const n of x.nodig)
      for (let k = 0; k < n.n; k++) {
        const j = over.findIndex((r) => n.rol.includes(r));
        if (j >= 0) over.splice(j, 1);
      }
  }
  return over;
}
/** Kan er op tijd iemand heen? Een spoedmelding waar een half uur niemand voor is, kun je niet goed doen, dus die komt later. */
function opTijdDaar(s: Spel, m: Melding, st: Stand): boolean {
  if (VRIJBINNEN[m.prio] === Infinity) return true;
  let over = st.vrij.get(m.prio);
  if (!over) st.vrij.set(m.prio, (over = vrijVoor(s, m.prio)));
  return !tekort(samen(m.nodig), over).length;
}
/**
 * Past deze melding er nu nog bij, voor elke dienst die erheen moet?
 * Heeft iedereen het druk, dan komt er helemaal niets. Anders zou je weten dat er bij een nieuwe beller niemand heen hoeft.
 */
export function ruimte(s: Spel, m: Melding, st = standNu(s)): boolean {
  const l = dienstenVan(m, st.heb),
    { w } = st;
  return l.length
    ? l.every((d) => {
        const aantal = m.nodig.filter((x) => x.rol.some((rol) => st.heb.has(rol) && ROLDIENST[rol] === d)).reduce((som, x) => som + x.n, 0);
        return w[d].nu + Math.max(1, aantal) <= w[d].max;
      }) && opTijdDaar(s, m, st)
    : w.los.nu < w.los.max && !allesVol(s, w);
}

/**
 * De melding die nu mag bellen, of niets. Is er voor de eerste geen ruimte, dan ruilt hij met een latere die wel kan.
 * Kan er geen, dan komt er een andere die nu wel past. Is die er ook niet, dan wacht hij even.
 */
export function volgende(s: Spel): Spel['rooster'][number] | undefined {
  if (!s.rooster.length || s.rooster[0].t > s.tijd) return undefined;
  const st = standNu(s);
  while (s.rooster.length && s.rooster[0].t <= s.tijd) {
    const x = s.rooster[0];
    if (s.les || ruimte(s, melding(x.m), st)) return s.rooster.shift();
    const k = s.rooster.findIndex((y) => y.t <= s.tijd + VOORUIT && ruimte(s, melding(y.m), st));
    if (k > 0) {
      const [y] = s.rooster.splice(k, 1);
      x.sinds ??= x.t;
      x.t = Math.max(y.t, s.tijd + 1);
      s.rooster.sort((a, b) => a.t - b.t);
      return y;
    }
    s.rooster.shift();
    x.sinds ??= x.t;
    // Wie nooit belde, mag later gewoon nog komen.
    const vergeet = (): void => {
      const j = s.recent.lastIndexOf(x.m);
      if (j >= 0) s.recent.splice(j, 1);
    };
    const y = looptAf(s) || allesVol(s, st.w) ? undefined : anderNu(s, (m) => ruimte(s, m, st));
    if (y) {
      vergeet();
      return y;
    }
    if (s.tijd - x.sinds > GEDULD || looptAf(s)) {
      vergeet();
      continue;
    }
    x.t = s.tijd + 15;
    s.rooster.push(x);
    s.rooster.sort((a, b) => a.t - b.t);
  }
  return undefined;
}
