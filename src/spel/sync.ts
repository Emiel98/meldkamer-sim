import type { Spel } from './sim';
/** Verschil tussen twee standen, zodat er weinig over de lijn gaat. `vol` begint opnieuw. */
export interface Lap { vol?: true; zet: [string, unknown][]; weg: string[]; orde: Record<string, (string | number)[]> }
const LIJSTEN = ['gesprekken', 'incidenten', 'eenheden', 'patienten', 'bedden', 'porto', 'log'] as const, KAARTEN = ['zaken'] as const;
type Los = Record<string, unknown>;

export class Zender {
  private oud = new Map<string, string>(); private orde = new Map<string, string>();
  leeg(): void { this.oud.clear(); this.orde.clear(); }
  maak(s: Spel): Lap | null {
    const vol = !this.oud.size, zet: Lap['zet'] = [], orde: Lap['orde'] = {}, nu = new Set<string>(), o = s as unknown as Los;
    const kijk = (k: string, v: unknown) => { nu.add(k); const j = JSON.stringify(v) ?? 'null'; if (this.oud.get(k) !== j) { this.oud.set(k, j); zet.push([k, v === undefined ? null : JSON.parse(j)]); } };
    for (const k of Object.keys(o)) {
      if ((LIJSTEN as readonly string[]).includes(k)) { const l = o[k] as { id: string | number }[], ids = l.map((x) => x.id), j = ids.join(); for (const x of l) kijk(`${k}/${x.id}`, x); if (this.orde.get(k) !== j) { this.orde.set(k, j); orde[k] = ids; } }
      else if ((KAARTEN as readonly string[]).includes(k)) for (const [i, x] of Object.entries(o[k] as Los)) kijk(`${k}/${i}`, x); else kijk(k, o[k]);
    }
    const weg = [...this.oud.keys()].filter((k) => !nu.has(k)); for (const k of weg) this.oud.delete(k); if (!vol && !zet.length && !weg.length && !Object.keys(orde).length) return null; return { ...(vol ? { vol: true as const } : {}), zet, weg, orde };
  }
}
/** Bouwt de stand weer op bij de ontvanger. Zonder begin wacht hij op een volle stand. */
export class Ontvanger {
  private delen = new Map<string, unknown>(); private orde = new Map<string, (string | number)[]>(); private klaar = false;
  leeg(): void { this.delen.clear(); this.orde.clear(); this.klaar = false; }
  neem(p: Lap): Spel | null {
    if (!p || !Array.isArray(p.zet) || !Array.isArray(p.weg)) return null; if (p.vol) { this.leeg(); this.klaar = true; } if (!this.klaar) return null;
    for (const [k, v] of p.zet) this.delen.set(k, v); for (const k of p.weg) this.delen.delete(k); for (const [k, l] of Object.entries(p.orde ?? {})) this.orde.set(k, l);
    const uit: Los = {}; for (const [k, v] of this.delen) if (!k.includes('/')) uit[k] = v ?? undefined; for (const k of LIJSTEN) uit[k] = (this.orde.get(k) ?? []).map((i) => this.delen.get(`${k}/${i}`)).filter(Boolean); for (const k of KAARTEN) { const m: Los = {}; for (const [q, v] of this.delen) if (q.startsWith(`${k}/`)) m[q.slice(k.length + 1)] = v; uit[k] = m; } return uit as unknown as Spel;
  }
}
