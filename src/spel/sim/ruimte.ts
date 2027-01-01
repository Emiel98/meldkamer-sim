/** Nooit meer meldingen tegelijk dan je aankunt: per dienst hooguit één meer dan je voertuigen hebt. De marechaussee telt apart. */
import { meldingAan } from '../dienstaan';
import { rollenVan } from '../meenemen';
import { eigenVloot, type Nodigrol, vast } from '../eenheden';
import { type Groep, GROEPEN, groepVan, nodigGroep } from '../groep';
import { melding, type Melding } from '../meldingen';
import type { Prio } from '../route';
import { vrijOver } from './alarm';
import { plus } from '../regels';
import { wachtLang } from './bellers';
import { looptAf, takenVan } from './basis';
import { samen, tekort } from './kiezen';
import { anderNu, opTijd } from './rooster';
import type { Spel } from './types';

/** Zoveel meldingen mogen er meer zijn dan voertuigen, zodat je af en toe moet kiezen. */
const EXTRA = 1;
/** Bellers voor wie niemand hoeft te rijden: hooguit zoveel tegelijk, en iets meer bij een groot korps. */
const LOS = 2,
  LOSDEEL = 4;
/** Alleen deze kunnen een melding zelf aan. Een hoogwerker of een hond gaat mee, maar geeft geen ruimte voor meer meldingen. */
const TELT: Nodigrol[] = ['NH', 'VK', 'KM', 'TS', 'AMB', 'RR', 'ZA'];
/** Zoveel seconden wacht een melding op ruimte. Daarna vervalt hij, zodat er niet ineens een hele rij komt. */
const GEDULD = 600;
/** Zover vooruit mag een melding die wel kan, eerder komen in plaats van een die moet wachten. */
const VOORUIT = 900;

const rollen = (): Set<Nodigrol> => new Set(eigenVloot().flatMap(rollenVan));
/** Welke diensten bij deze melding moeten zijn, ook wat later pas nodig blijkt. Wat je niet hebt, telt niet. */
export function dienstenVan(m: Melding, heb = rollen()): Groep[] {
  const uit = new Set<Groep>(m.jacht ? ['po'] : []);
  for (const x of [...m.nodig, ...(m.later?.nodig ?? [])]) {
    const rol = x.rol.find((r) => heb.has(r));
    if (rol) uit.add(nodigGroep(rol));
  }
  return GROEPEN.filter((d) => uit.has(d));
}
/** Zoveel voertuigen van deze dienst heeft de melding nodig. Een melding voor drie auto's vraagt drie keer zoveel als een voor één. */
const vraagt = (m: Melding, d: Groep, heb: Set<Nodigrol>): number =>
  [...m.nodig, ...(m.later?.nodig ?? [])].reduce((n, x) => {
    const rol = x.rol.find((q) => heb.has(q));
    return rol && TELT.includes(rol) && nodigGroep(rol) === d ? n + x.n : n;
  }, 0);
/** Hoe zwaar een melding meetelt. Hooguit voor wat je zelf hebt, want de rest komt van de buren. */
const last = (m: Melding, d: Groep, heb: Set<Nodigrol>, max: number): number =>
  Math.max(1, Math.min(vraagt(m, d, heb), max - EXTRA));
/** De zaken die nu nog werk vragen. Wat is afgehandeld en alleen nog dicht moet, telt niet. */
function bezig(s: Spel): Set<string> {
  const uit = new Set<string>();
  for (const i of s.incidenten)
    if (i.status === 'open' && !s.zaken[i.zaak].zelf && !s.zaken[i.zaak].vervoer) uit.add(i.zaak);
  for (const g of s.gesprekken)
    if (!g.extern && (g.status === 'belt' || g.status === 'gesprek' || g.status === 'wacht')) uit.add(g.zaak);
  for (const z of Object.values(s.zaken)) {
    if (z.klaar) uit.delete(z.id);
    else if (z.terugOp !== undefined) uit.add(z.id);
  }
  return uit;
}

/** Wacht er al genoeg aan de telefoon, of wacht er iemand al lang? Hoe meer spelers opnemen, hoe meer er mogen wachten. */
export function rijVol(s: Spel): boolean {
  const nemenOp = Object.keys(s.plekken).filter((k) => takenVan(s, k).includes('bel')).length;
  const l = s.gesprekken.filter((g) => g.status === 'belt');
  return l.length >= plus().belMax * Math.max(1, nemenOp) || (l.length > 1 && l.some((g) => wachtLang(s, g)));
}

interface Drukte {
  nu: number;
  max: number;
}
/** Hoeveel meldingen elke dienst nu heeft, en hoeveel het er tegelijk mogen zijn. `los` zijn de meldingen zonder dienst. */
export function werk(s: Spel): Record<Groep | 'los', Drukte> {
  const uit: Record<Groep | 'los', Drukte> = {
      po: { nu: 0, max: EXTRA },
      km: { nu: 0, max: EXTRA },
      br: { nu: 0, max: EXTRA },
      am: { nu: 0, max: EXTRA },
      los: { nu: 0, max: 0 },
    },
    heb = rollen();
  let wagens = 0;
  for (const e of s.eenheden) {
    const v = vast(e.id);
    if (!v.leen && e.status !== 'BD' && rollenVan(v).some((x) => TELT.includes(x))) {
      uit[groepVan(v)].max++;
      wagens++;
    }
  }
  uit.los.max = Math.max(LOS, Math.ceil(wagens / LOSDEEL));
  for (const id of bezig(s)) {
    const m = melding(s.zaken[id].m),
      l = dienstenVan(m, heb);
    for (const d of l) uit[d].nu += last(m, d, heb, uit[d].max);
    if (!l.length) uit.los.nu++;
  }
  return uit;
}
/** Heeft elke dienst die je hebt nu zijn handen vol? */
export const allesVol = (s: Spel, w = werk(s)): boolean => {
  const l = GROEPEN.filter((d) => eigenVloot().some((v) => groepVan(v) === d));
  return l.length > 0 && l.every((d) => w[d].nu >= w[d].max);
};
/** Zo snel moet er iemand vrij zijn voor een nieuwe melding, per prioriteit. Wat kan wachten, mag altijd komen. */
const VRIJBINNEN: Record<Prio, number> = { 1: 480, 2: 1500, 3: Infinity };
/** Wat voor elke melding van dit moment gelijk is. Zo hoeft een keuze uit honderden meldingen het maar één keer uit te rekenen. */
interface Stand {
  w: ReturnType<typeof werk>;
  heb: Set<Nodigrol>;
  /** wie er op tijd vrij is, per prioriteit */ vrij: Map<Prio, Nodigrol[]>;
}
const standNu = (s: Spel): Stand => ({ w: werk(s), heb: rollen(), vrij: new Map() });
/** Wie er op tijd vrij is. Meldingen waar nog niemand heen is, gaan voor: die eenheden zijn al nodig. */
function vrijVoor(s: Spel, prio: Prio): Nodigrol[] {
  const over = s.eenheden.flatMap((e) => {
    const t = vrijOver(s, e);
    return t !== null && t <= VRIJBINNEN[prio] ? rollenVan(vast(e.id)) : [];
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
    ? l.every((d) => w[d].nu + last(m, d, st.heb, w[d].max) <= w[d].max) && opTijdDaar(s, m, st)
    : w.los.nu < w.los.max && !allesVol(s, w);
}

/**
 * De melding die nu mag bellen, of niets. Is er voor de eerste geen ruimte, dan ruilt hij met een latere die wel kan.
 * Kan er geen, dan komt er een andere die nu wel past. Is die er ook niet, dan wacht hij even.
 */
export function volgende(s: Spel): Spel['rooster'][number] | undefined {
  // Zette het beheer een dienst uit, dan bellen zijn meldingen ook in een lopende dienst niet meer.
  if (!s.les) s.rooster = s.rooster.filter((x) => x.t > s.tijd + VOORUIT || meldingAan(melding(x.m)));
  if (!s.rooster.length || s.rooster[0].t > s.tijd) return undefined;
  const st = standNu(s),
    vol = !s.les && rijVol(s);
  while (s.rooster.length && s.rooster[0].t <= s.tijd) {
    const x = s.rooster[0];
    if (s.les || (!vol && ruimte(s, melding(x.m), st))) return s.rooster.shift();
    const k = s.rooster.findIndex(
      (y) => !vol && y.t <= s.tijd + VOORUIT && opTijd(s, melding(y.m)) && ruimte(s, melding(y.m), st),
    );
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
    const y = vol || looptAf(s) || allesVol(s, st.w) ? undefined : anderNu(s, (m) => ruimte(s, m, st));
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
