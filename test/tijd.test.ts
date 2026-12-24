import { describe, expect, it } from 'vitest';
import { doe, eenheid, klok, nieuwSpel, schatting, stap, uurNu, zetKlok, type Spel } from '../src/spel/sim';
import { RIJDT, schat, type Prio, type Routes } from '../src/spel/route';

const R: Routes = (a, b) => schat(a, b), begin = (extra: Partial<Parameters<typeof nieuwSpel>[0]> = {}, zaad = 7): Spel => { const s = nieuwSpel({ duur: 7200, drukte: 'normaal', begin: 13 * 3600, datum: '2026-12-24', ...extra }, zaad); s.opties.pager = false; s.opties.spraak = false; return s; };
const loop = (s: Spel, sec: number): void => { for (let i = 0; i < sec; i++) stap(s, 1, R); };

describe('de klok', () => {
  it('loopt gelijk met de echte tijd, ook als het spel dicht was', () => {
    const s = begin(); loop(s, 60); zetKlok(s, 13 * 3600 + 61); expect(s.sprong).toBeUndefined(); expect(klok(s)).toBe('13:01:00');
    zetKlok(s, 14 * 3600); expect(klok(s)).toBe('14:00:00'); expect(klok(s, 30)).toBe('13:00:30'); loop(s, 30); expect(klok(s)).toBe('14:00:30'); expect(uurNu(s)).toBeCloseTo(14.008, 2);
    zetKlok(s, 14 * 3600 + 10); expect(klok(s)).toBe('14:00:10'); zetKlok(s, 600); expect(klok(s)).toBe('00:10:00');
  });
  it('er is geen manier om de tijd te versnellen of stil te zetten', () => { const s = begin(); for (const a of [{ d: 'tempo', x: 8 }, { d: 'pauze', aan: true }] as unknown as Parameters<typeof doe>[1][]) doe(s, a, R); loop(s, 10); expect(s.tijd).toBeCloseTo(10); });
});
describe('snelheid van de meldingen', () => {
  const tel = (x: number): number => { let n = 0; for (let z = 1; z <= 12; z++) { const s = begin({}, z * 31); doe(s, { d: 'vaart', x }, R); n += s.rooster.length; } return n; };
  it('meer vaart geeft meer meldingen, nul geeft geen nieuwe', () => { const een = tel(1), vier = tel(4); expect(vier).toBeGreaterThan(een * 2.5); expect(tel(0)).toBeLessThanOrEqual(12); });
  it('na nul komen ze weer, en onzin telt niet', () => { const s = begin(); loop(s, 20); doe(s, { d: 'vaart', x: 0 }, R); expect(s.rooster).toEqual([]); loop(s, 600); expect(Object.keys(s.zaken).length).toBe(1); doe(s, { d: 'vaart', x: 2 }, R); expect(s.rooster.length).toBeGreaterThan(2); const oud = JSON.stringify(s.rooster); for (const x of [2, 3, -1, 99, NaN]) doe(s, { d: 'vaart', x }, R); expect(s.vaart).toBe(2); expect(JSON.stringify(s.rooster)).toBe(oud); });
  it('een pauze stopt vanzelf en gaat verder met de oude snelheid', () => { const s = begin(); loop(s, 20); doe(s, { d: 'vaart', x: 4 }, R); doe(s, { d: 'vaart', x: 0 }, R); doe(s, { d: 'vaart', x: 0, duur: 300 }, R); expect(s.vaart).toBe(0); loop(s, 290); expect(s.vaart).toBe(0); expect(s.rooster).toEqual([]); loop(s, 20); expect(s.vaart).toBe(4); expect(s.rooster.length).toBeGreaterThan(4); expect(s.stilTot).toBeUndefined(); doe(s, { d: 'vaart', x: 0 }, R); loop(s, 1200); expect(s.vaart).toBe(0); });
  it('je ziet welke drukte aan staat', () => { const s = begin({ drukte: 'rustig' }); expect(s.druk).toBe('rustig'); doe(s, { d: 'belasting', b: s.belasting, druk: 'druk' }, R); expect(s.druk).toBe('druk'); doe(s, { d: 'belasting', b: s.belasting }, R); expect(s.druk).toBeUndefined(); });
});
describe('rijden naar prioriteit', () => {
  const rit = (prio: Prio): { s: Spel; id: string; duur: number } => { const s = begin({}, 3); loop(s, 8); const g = s.gesprekken.find((x) => x.status === 'belt')!; doe(s, { d: 'neemop', id: g.id }, R); doe(s, { d: 'maak' }, R); const i = s.incidenten.at(-1)!; doe(s, { d: 'form', incident: i.id, veld: { prio, plek: 'elst-dorp' } }, R); const e = s.eenheden.find((x) => x.id.startsWith('AMB') && x.status === 'OP')!; doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R); doe(s, { d: 'alarmeer', incident: i.id }, R); for (let t = 0; t < 400 && eenheid(s, e.id).status !== 'AR'; t++) stap(s, 1, R); return { s, id: e.id, duur: eenheid(s, e.id).rit!.duur }; };
  it('de schatting en de echte rit volgen de prioriteit', () => { const s = begin(), e = s.eenheden.find((x) => x.id.startsWith('AMB'))!, t = ([1, 2, 3] as Prio[]).map((p) => schatting(e, 'nijm-markt', R, p)); expect(t[1]).toBeGreaterThan(t[0] * 1.2); expect(t[2]).toBeGreaterThan(t[1]); const [a, b, c] = ([1, 2, 3] as Prio[]).map((p) => rit(p).duur); expect(b / a).toBeCloseTo(RIJDT[2] / RIJDT[1], 2); expect(c / a).toBeCloseTo(RIJDT[3] / RIJDT[1], 2); });
  it('andere prioriteit onderweg: de eenheid springt niet en rijdt vanaf daar anders', () => {
    const { s, id } = rit(3), e = eenheid(s, id), i = s.incidenten.at(-1)!, r = e.rit!; loop(s, 20); const hier = [...e.ll], over = r.begon + r.duur - s.tijd; doe(s, { d: 'form', incident: i.id, veld: { prio: 1 } }, R); expect(r.begon + r.duur - s.tijd).toBeCloseTo((over * RIJDT[1]) / RIJDT[3], 1); stap(s, 0.01, R); expect(Math.abs(e.ll[0] - hier[0])).toBeLessThan(0.0005); expect(i.kladblok.at(-1)!.tekst).toContain('zwaailicht');
  });
});
