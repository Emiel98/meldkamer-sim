import { isHang } from './aanhanger';
import { BAKKEN, isBak, isUitvoering } from './uitvoering';
import { DIENSTEN, ROL, STATUS } from './eenheden';
import { keurWeer } from './bijzonder';
import { keurDrone } from './drone';
import { isAard, isNr } from './gebied';
import { keurLijst } from './eigen';
import { keurAvondNu } from './avond';
import { keurEventNu } from './event';
import { keurGrens } from './premium';
import { keurAgenda } from './sim/agenda';
import { keurRondes } from './ronde';
import type { Spel } from './sim';
/** Verschil tussen twee standen, zodat er weinig over de lijn gaat. `vol` begint opnieuw. */
export interface Lap {
  vol?: true;
  zet: [string, unknown][];
  weg: string[];
  orde: Record<string, (string | number)[]>;
}
const LIJSTEN = ['gesprekken', 'incidenten', 'eenheden', 'patienten', 'bedden', 'porto', 'log'] as const,
  KAARTEN = ['zaken'] as const;
type Los = Record<string, unknown>;

/**
 * Een stand van een ander toestel is nooit te vertrouwen: iemand kan er van alles in zetten.
 * Klopt iets niet dat het scherm als vaste waarde gebruikt, dan telt de hele stand niet.
 */
const naam = (v: unknown): boolean => typeof v === 'string' && /^[\p{L}\p{N} ._:'()-]{1,60}$/u.test(v),
  rij = (v: unknown): v is Los[] => Array.isArray(v) && v.every((x) => !!x && typeof x === 'object');
const soms = (v: unknown, goed: (v: unknown) => boolean): boolean => v === undefined || v === null || goed(v),
  maat = (v: unknown): boolean => v === 1 || v === 2 || v === 3,
  punt = (v: unknown): boolean =>
    Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'number' && Number.isFinite(x));
/** Dezelfde lijst komt elke keer langs, dus één keer nakijken is genoeg. */
const gezien = new WeakMap<object, boolean>(),
  eigenGoed = (l: unknown): boolean => {
    if (!rij(l)) return false;
    let g = gezien.get(l);
    if (g === undefined) gezien.set(l, (g = l.length <= 200 && keurLijst(l).length === l.length));
    return g;
  };
const keurRapport = (v: unknown): boolean => {
  const r = v as Los;
  return (
    typeof v === 'object' &&
    ['delen', 'af', 'loop', 'wie'].every((k) => Array.isArray(r[k]) && (r[k] as unknown[]).every(Array.isArray)) &&
    ['goed', 'matig', 'slecht'].includes(r.afloop as string)
  );
};
export function betrouwbaar(s: Spel): boolean {
  const o = s as unknown as Los,
    k = o.kamer as Los | undefined | null;
  if (!rij(o.eenheden) || !rij(o.incidenten) || !rij(o.gesprekken) || typeof o.tijd !== 'number') return false;
  if (
    !o.eenheden.every(
      (e) => naam(e.id) && typeof e.status === 'string' && Object.hasOwn(STATUS, e.status) && punt(e.ll),
    )
  )
    return false;
  if (
    !o.incidenten.every(
      (i) =>
        naam(i.id) &&
        soms(i.prio, (p) => p === 1 || p === 2 || p === 3) &&
        soms(i.schaal, maat) &&
        soms(i.grip, maat) &&
        Array.isArray(i.eenheden) &&
        Array.isArray(i.kladblok),
    )
  )
    return false;
  if (!soms(o.feest, (f) => f === 'oudnieuw') || !soms(o.weer, (w) => !!keurWeer(w))) return false;
  if (
    !soms(
      o.zaken,
      (z) => typeof z === 'object' && Object.values(z as Los).every((x) => !x || soms((x as Los).drone, keurDrone)),
    )
  )
    return false;
  if (!soms(o.avond, (a) => !!keurAvondNu(a))) return false;
  if (!soms(o.event, (e) => !!keurEventNu(e)) || !soms(o.eigen, eigenGoed) || !soms(o.grens, (g) => !!keurGrens(g)))
    return false;
  if (
    !soms(
      o.jachten,
      (l) =>
        rij(l) &&
        l.length < 20 &&
        l.every(
          (j) =>
            naam(j.id) &&
            naam(j.incident) &&
            typeof j.auto === 'string' &&
            typeof j.kenteken === 'string' &&
            typeof j.hoek === 'number' &&
            punt(j.ll),
        ),
    )
  )
    return false;
  if (!soms(o.cellen, (l) => rij(l) && l.length < 500 && l.every((c) => naam(c.plek) && typeof c.tot === 'number')))
    return false;
  if (!soms(o.rondes, (l) => rij(l) && !('fout' in keurRondes(l)))) return false;
  if (!soms(o.agenda, keurAgenda)) return false;
  // Een rapport bij een cijfer gaat het scherm op, dus de vorm moet kloppen.
  if (
    !soms(
      o.cijfers,
      (l) =>
        rij(l) &&
        l.every(
          (c) =>
            soms(c.rapport, keurRapport) &&
            soms(c.over, (o) => Array.isArray(o) && o.length < 20 && o.every((n) => Number.isFinite(n))),
        ),
    )
  )
    return false;
  if (!k) return true;
  if (typeof k !== 'object' || !soms(k.id, naam) || !rij(k.eenheden) || !rij(k.plekken)) return false;
  return (
    k.eenheden.every(
      (v) =>
        naam(v.id) &&
        DIENSTEN.includes(v.dienst as never) &&
        typeof v.rol === 'string' &&
        Object.hasOwn(ROL, v.rol) &&
        soms(v.type, isUitvoering) &&
        soms(v.hang, isHang) &&
        soms(v.bakken, (l) => Array.isArray(l) && l.length <= BAKKEN.length && l.every(isBak)) &&
        typeof v.naam === 'string',
    ) &&
    k.plekken.every(
      (p) =>
        naam(p.id) &&
        punt(p.ll) &&
        ['adres', 'post', 'ziekenhuis', 'gevangenis'].includes(p.soort as string) &&
        soms(p.aard, isAard) &&
        soms(p.nrs, (l) => Array.isArray(l) && l.every(isNr)),
    )
  );
}

export class Zender {
  private oud = new Map<string, string>();
  private orde = new Map<string, string>();
  leeg(): void {
    this.oud.clear();
    this.orde.clear();
  }
  maak(s: Spel): Lap | null {
    const vol = !this.oud.size,
      zet: Lap['zet'] = [],
      orde: Lap['orde'] = {},
      nu = new Set<string>(),
      o = s as unknown as Los;
    const kijk = (k: string, v: unknown) => {
      nu.add(k);
      const j = JSON.stringify(v) ?? 'null';
      if (this.oud.get(k) !== j) {
        this.oud.set(k, j);
        zet.push([k, v === undefined ? null : JSON.parse(j)]);
      }
    };
    for (const k of Object.keys(o)) {
      if ((LIJSTEN as readonly string[]).includes(k)) {
        const l = o[k] as { id: string | number }[],
          ids = l.map((x) => x.id),
          j = ids.join();
        for (const x of l) kijk(`${k}/${x.id}`, x);
        if (this.orde.get(k) !== j) {
          this.orde.set(k, j);
          orde[k] = ids;
        }
      } else if ((KAARTEN as readonly string[]).includes(k))
        for (const [i, x] of Object.entries(o[k] as Los)) kijk(`${k}/${i}`, x);
      else kijk(k, o[k]);
    }
    const weg = [...this.oud.keys()].filter((k) => !nu.has(k));
    for (const k of weg) this.oud.delete(k);
    if (!vol && !zet.length && !weg.length && !Object.keys(orde).length) return null;
    return { ...(vol ? { vol: true as const } : {}), zet, weg, orde };
  }
}
/** Bouwt de stand weer op bij de ontvanger. Zonder begin wacht hij op een volle stand. */
export class Ontvanger {
  private delen = new Map<string, unknown>();
  private orde = new Map<string, (string | number)[]>();
  private klaar = false;
  leeg(): void {
    this.delen.clear();
    this.orde.clear();
    this.klaar = false;
  }
  neem(p: Lap): Spel | null {
    if (!p || !Array.isArray(p.zet) || !Array.isArray(p.weg)) return null;
    if (p.vol) {
      this.leeg();
      this.klaar = true;
    }
    if (!this.klaar) return null;
    for (const [k, v] of p.zet) this.delen.set(k, v);
    for (const k of p.weg) this.delen.delete(k);
    for (const [k, l] of Object.entries(p.orde ?? {})) this.orde.set(k, l);
    const uit: Los = {};
    for (const [k, v] of this.delen) if (!k.includes('/')) uit[k] = v ?? undefined;
    for (const k of LIJSTEN) uit[k] = (this.orde.get(k) ?? []).map((i) => this.delen.get(`${k}/${i}`)).filter(Boolean);
    for (const k of KAARTEN) {
      const m: Los = {};
      for (const [q, v] of this.delen) if (q.startsWith(`${k}/`)) m[q.slice(k.length + 1)] = v;
      uit[k] = m;
    }
    const s = uit as unknown as Spel;
    return betrouwbaar(s) ? s : null;
  }
}

/** Een incident dat een medespeler net opende, en tot wanneer dat zonder antwoord van de leider in beeld blijft. */
export interface Gekozen {
  id: string;
  tot: number;
}
/** Houdt dat incident open in de stand. Geeft false als dat niet meer hoeft: de leider weet het, het duurt te lang of het incident is er niet meer. */
export function houdOpen(s: Spel, ik: string, k: Gekozen, nu: number): boolean {
  if (s.actief[ik] === k.id || nu > k.tot || !s.incidenten.some((i) => i.id === k.id)) return false;
  s.actief = { ...s.actief, [ik]: k.id };
  return true;
}
