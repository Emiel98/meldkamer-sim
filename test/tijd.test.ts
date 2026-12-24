import { describe, expect, it } from 'vitest';
import { doe, eenheid, klok, looptAf, nieuwSpel, perUurNu, schatting, stap, uurNu, zelfdeTempo, zetKlok, type Spel } from '../src/spel/sim';
import { drukteNaar } from '../src/spel/kamer';
import { CATS } from '../src/spel/meldingen';
import { bouw, duur, opRit, ritSec, schat, snel, type Prio, type Routes } from '../src/spel/route';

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
  it('een dienst met de oude schuiven houdt zijn tempo', () => {
    const s = begin({}); doe(s, { d: 'belasting', b: CATS.flatMap((cat) => [0, 6, 12, 18].map((uur) => ({ cat, uur, aantal: 72 }))) }, R); const b = drukteNaar('normaal'), som = () => CATS.reduce((n, c) => n + perUurNu(s, c), 0), was = som(), x = zelfdeTempo(s, b); expect(x).toBeGreaterThan(1); doe(s, { d: 'belasting', b, druk: 'normaal' }, R); doe(s, { d: 'vaart', x }, R); expect(som()).toBeGreaterThan(was * 0.9); expect(zelfdeTempo(s, b)).toBe(x);
  });
  it('na het einde komt er niets meer, tot je doorspeelt', () => {
    const s = begin({ duur: 1800, vaart: 8 }); for (let t = 0; t < 1600; t++) stap(s, 1, R); expect(looptAf(s)).toBe(true); expect(perUurNu(s, 'am')).toBe(0); for (const i of Object.values(s.zaken)) i.klaar = i.klaar ?? false; const n = Object.keys(s.zaken).length; doe(s, { d: 'langer', x: 0 }, R); expect(looptAf(s)).toBe(false); for (let t = 0; t < 900; t++) stap(s, 1, R); expect(s.afgelopen).toBeUndefined(); expect(Object.keys(s.zaken).length).toBeGreaterThan(n + 8);
    const q = begin({ duur: 1800 }); for (let t = 0; t < 1600; t++) stap(q, 1, R); doe(q, { d: 'vaart', x: 8 }, R); expect(looptAf(q)).toBe(false); doe(q, { d: 'langer', x: 1800 }, R); expect(q.inst.duur).toBeGreaterThan(q.tijd + 5000);
  });
  it('de gekozen snelheid telt vanaf het begin, en rommel wordt 1x', () => { expect(begin({ vaart: 4 }).vaart).toBe(4); expect(begin({ vaart: 3 }).vaart).toBe(1); expect(begin().vaart).toBe(1); expect(begin({ vaart: 8 }, 3).rooster.length).toBeGreaterThan(begin({}, 3).rooster.length * 3); const s = begin({ begin: 14 * 3600, datum: '2026-12-24' }), een = perUurNu(s, 'am'); expect(een).toBeGreaterThan(0); doe(s, { d: 'vaart', x: 4 }, R); expect(perUurNu(s, 'am')).toBeCloseTo(een * 4); doe(s, { d: 'vaart', x: 0 }, R); expect(perUurNu(s, 'am')).toBe(0); });
});
describe('rijden naar prioriteit', () => {
  const rit = (prio: Prio): { s: Spel; id: string; duur: number } => { const s = begin({}, 3); loop(s, 8); const g = s.gesprekken.find((x) => x.status === 'belt')!; doe(s, { d: 'neemop', id: g.id }, R); doe(s, { d: 'maak' }, R); const i = s.incidenten.at(-1)!; doe(s, { d: 'form', incident: i.id, veld: { prio, plek: 'elst-dorp' } }, R); const e = s.eenheden.find((x) => x.id.startsWith('AMB') && x.status === 'OP')!; doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R); doe(s, { d: 'alarmeer', incident: i.id }, R); for (let t = 0; t < 400 && eenheid(s, e.id).status !== 'AR'; t++) stap(s, 1, R); return { s, id: e.id, duur: eenheid(s, e.id).rit!.duur }; };
  it('de schatting en de echte rit volgen de prioriteit', () => { const s = begin(), e = s.eenheden.find((x) => x.id.startsWith('AMB'))!, t = ([1, 2, 3] as Prio[]).map((p) => schatting(e, 'nijm-markt', R, p)); expect(t[1]).toBeGreaterThan(t[0] * 1.2); expect(t[2]).toBeGreaterThan(t[1]); const [a, b, c] = ([1, 2, 3] as Prio[]).map((p) => rit(p).duur); expect(b / a).toBeGreaterThan(1.25); expect(b / a).toBeLessThan(1.52); expect(c / b).toBeCloseTo(1 / 0.87, 2); });
  it('andere prioriteit onderweg: de eenheid springt niet en rijdt vanaf daar anders', () => {
    const { s, id } = rit(3), e = eenheid(s, id), i = s.incidenten.at(-1)!, r = e.rit!; loop(s, 20); const hier = [...e.ll], over = r.begon + r.duur - s.tijd; doe(s, { d: 'form', incident: i.id, veld: { prio: 1 } }, R); expect((r.begon + r.duur - s.tijd) / over).toBeCloseTo(0.87 / 1.5, 1); stap(s, 0.01, R); expect(Math.abs(e.ll[0] - hier[0])).toBeLessThan(0.0005); expect(i.kladblok.at(-1)!.tekst).toContain('zwaailicht');
  });
});

describe('echte snelheden', () => {
  const kmu = (v: number, prio: Prio, soort: 'licht' | 'zwaar' | 'motor' = 'licht'): number => Math.round(snel(v / 3.6, { prio, soort }) * 3.6);
  it('blijven binnen wat hulpdiensten mogen, en een zware wagen is langzamer', () => {
    for (const limiet of [15, 30, 50, 80, 100]) { expect(kmu(limiet, 1)).toBeLessThanOrEqual(limiet + 40); expect(kmu(limiet, 1, 'zwaar')).toBeLessThanOrEqual(limiet + 20); expect(kmu(limiet, 2)).toBe(limiet); expect(kmu(limiet, 3)).toBeLessThan(limiet); expect(kmu(limiet, 1, 'zwaar')).toBeLessThan(kmu(limiet, 1)); expect(kmu(limiet, 1, 'motor')).toBeGreaterThan(kmu(limiet, 1)); }
    expect(kmu(100, 1)).toBe(130); expect(kmu(100, 1, 'zwaar')).toBe(100); expect(kmu(100, 2, 'zwaar')).toBe(85); expect(kmu(130, 1)).toBe(140);
  });
  it('op de snelweg gaat het harder dan in de wijk, en alles telt op tot de rijtijd', () => {
    const p: [number, number][] = [[5.8, 51.9], [5.81, 51.9], [5.82, 51.9], [5.9, 51.9]], kaal = bouw(p, 400), d1 = kaal.cum[1] / (30 / 3.6), d3 = (kaal.cum[3] - kaal.cum[1]) / (100 / 3.6), rt = bouw(p, d1 + d3, false, [[1, d1], [3, d3]]), W: Routes = () => rt, delen = [{ van: 'a', naar: 'b', a: 0, b: 1 }];
    expect(ritSec(rt, {})).toBeCloseTo(d1 + d3, 3); const t = duur(W, delen, 1, { prio: 1 }), rit = { delen, naar: 'b', begon: 0, duur: t, prio: 1 as const }; expect(t).toBeLessThan(d1 + d3); expect(t).toBeLessThan(duur(W, delen, 1, { prio: 1, soort: 'zwaar' }));
    expect(opRit(W, rit, 10).kmu).toBeCloseTo(45, 0); expect(opRit(W, rit, t - 5).kmu).toBeCloseTo(130, 0); expect(opRit(W, rit, t).kmu).toBe(0); expect(opRit(W, rit, t).ll[0]).toBeCloseTo(5.9, 5);
    const terug = [{ van: 'a', naar: 'b', a: 0.5, b: 0 }], tt = duur(W, terug, 1, { prio: 2 }), q = opRit(W, { delen: terug, naar: 'a', begon: 0, duur: tt, prio: 2 }, tt - 1); expect(q.kmu).toBeCloseTo(30, 0); expect(q.ll[0]).toBeLessThan(5.801);
  });
});
