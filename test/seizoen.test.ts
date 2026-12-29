import { afterEach, describe, expect, it } from 'vitest';
import { betaal, doeKorps, GEWOON, nieuwSeizoen, type Korps } from '../src/spel/korps';
import { MELDINGEN } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { doeRegels, regels, STANDAARDREGELS, zetRegels, type Regels } from '../src/spel/regels';
import {
  keurEigenSeizoen,
  keurZet,
  loopt,
  paasdag,
  periode,
  SEIZOEN,
  seizoenen,
  SEIZOENEN,
  STANDAARDSEIZOEN,
  telSeizoen,
} from '../src/spel/seizoen';

const op = (d: string): number => Date.parse(`${d}T12:00:00+01:00`),
  een = (id: string, r: Partial<Regels> = {}) => seizoenen(r).find((s) => s.id === id)!,
  dag = (t: number) => new Date(t).toISOString().slice(0, 10);
afterEach(() => zetRegels(null));
function korps(): Korps {
  const pl = NL.plaats.findIndex((p) => NL.mk[0].regios.includes(p.regio)),
    post = (s: string) => NL.post.find((p) => p.soort === s && NL.mk[0].regios.includes(p.regio))!.id,
    u = doeKorps(null, { d: 'begin', mk: 0, plaats: pl, posten: [post('po'), post('br'), post('am')] }, NL, 1e12, 7);
  if ('fout' in u) throw new Error(u.fout);
  return u.k!;
}

describe('seizoensacties', () => {
  it('kent de paasdagen', () => {
    for (const [j, d] of [
      [2024, '2024-03-31'],
      [2025, '2025-04-20'],
      [2026, '2026-04-05'],
      [2027, '2027-03-28'],
      [2038, '2038-04-25'],
    ] as const)
      expect(dag(paasdag(j))).toBe(d);
  });
  it('weet welke keer er loopt, ook over de jaarwisseling en op de laatste avond', () => {
    const o = een('nieuwjaar');
    expect(periode(o, op('2026-12-29'))).toMatchObject({ jaar: 2026, nu: true, sleutel: 'nieuwjaar-2026', rest: 9 });
    expect(periode(o, op('2027-01-06'))).toMatchObject({ jaar: 2026, nu: true, rest: 1 });
    expect(periode(o, Date.parse('2027-01-06T23:59:00+01:00')).nu).toBe(true);
    expect(periode(o, Date.parse('2027-01-07T00:01:00+01:00'))).toMatchObject({ jaar: 2027, nu: false });
    const c = periode(een('carnaval'), op('2027-01-20'));
    expect([dag(c.van), dag(c.tot)]).toEqual(['2027-02-05', '2027-02-09']);
  });
  it('geeft elk jaar elke actie, en nooit twee tegelijk', () => {
    const gezien = new Set<string>();
    for (let t = op('2027-01-01'); t < op('2030-01-01'); t += 86400_000) {
      const l = loopt({}, t);
      expect(l.length, dag(t)).toBeLessThanOrEqual(1);
      for (const p of l) gezien.add(p.sleutel);
    }
    for (const j of [2027, 2028, 2029]) for (const s of SEIZOENEN) expect(gezien).toContain(`${s}-${j}`);
  });
  it('telt voldoendes, en dubbel vanaf een 8', () => {
    const k: Parameters<typeof telSeizoen>[0] = {},
      nu = op('2026-12-20');
    telSeizoen(k, 5.4, {}, nu);
    expect(k.seizoen).toBeUndefined();
    telSeizoen(k, 5.5, {}, nu);
    telSeizoen(k, 8, {}, nu);
    expect(k.seizoen!.n).toEqual({ 'kerst-2026': 3 });
    // Buiten de dagen telt er niets, en een oude telling verdwijnt zodra de volgende begint.
    telSeizoen(k, 9, {}, op('2027-01-15'));
    expect(k.seizoen!.n).toEqual({ 'kerst-2026': 3 });
    telSeizoen(k, 9, {}, op('2026-12-30'));
    expect(k.seizoen!.n).toEqual({ 'nieuwjaar-2026': 2 });
  });
  it('betaalt één keer uit en bewaart het ereteken', () => {
    const nu = op('2026-12-20'),
      m = MELDINGEN.find((x) => x.nodig.length)!.id,
      items = Array.from({ length: 30 }, () => ({ m, c: 9 })),
      k = korps(),
      a = betaal(k, 'd', 0, items, nu, false).k;
    expect(a.seizoen!.n['kerst-2026']).toBe(40);
    expect(a.seizoen!.ere['kerst-2026']).toEqual({ t: nu, naam: 'Kerst 2026', beeld: 'kerst' });
    expect(a.boek.filter((x) => x.wat.startsWith('Kerst'))).toHaveLength(1);
    expect(nieuwSeizoen(k, a)).toEqual(['kerst-2026']);
    const b = betaal(a, 'd', 30, items, nu, false).k;
    expect(b.boek.filter((x) => x.wat.startsWith('Kerst')).length).toBeLessThanOrEqual(1);
    expect(nieuwSeizoen(a, b)).toEqual([]);
    // Volgend jaar is er een nieuwe.
    const c = betaal(b, 'e', 0, items, op('2027-12-20'), false).k;
    expect(Object.keys(c.seizoen!.ere)).toEqual(['kerst-2026', 'kerst-2027']);
  });
  it('is helemaal in te stellen', () => {
    const doe = (r: Regels, a: Parameters<typeof doeRegels>[1]) => {
      const u = doeRegels(r, a, NL, GEWOON, op('2026-06-01'), 'x1');
      if ('fout' in u) throw new Error(u.fout);
      return u.r;
    };
    let r = doe(STANDAARDREGELS, {
      d: 'seizoen',
      id: 'zomer',
      zet: { aan: true, van: '06-01', tot: '06-10', doel: '7', geld: '0' },
    });
    expect(loopt(r, op('2026-06-01')).map((p) => [p.s.id, p.s.doel])).toEqual([['zomer', 7]]);
    r = doe(r, { d: 'seizoen', id: 'zomer', zet: { ...r.seizoen!.zomer, aan: false } });
    expect(loopt(r, op('2026-06-01'))).toEqual([]);
    r = doe(r, {
      d: 'seizoenbij',
      seizoen: { naam: 'Verjaardag', ding: 'Taartjes', van: '05-30', tot: '06-03', doel: 5, geld: 10 },
    });
    expect(loopt(r, op('2026-06-01'))[0].s).toMatchObject({ naam: 'Verjaardag', ding: 'taartjes', beeld: 'eigen' });
    r = doe(r, { d: 'seizoenweg', id: r.seizoeneigen![0].id });
    expect(r.seizoeneigen).toEqual([]);
    expect(regels()).toBe(STANDAARDREGELS);
  });
  it('weigert wat niet kan', () => {
    const z = STANDAARDSEIZOEN.kerst;
    expect(keurZet(z, false)).toEqual(z);
    for (const x of [
      null,
      { ...z, van: '02-30' },
      { ...z, van: '' },
      { ...z, van: '', tot: '' },
      { ...z, van: '01-01', tot: '06-01' },
      { ...z, doel: 0 },
      { ...z, geld: -1 },
    ])
      expect(keurZet(x, false)).toHaveProperty('fout');
    expect(keurZet({ ...z, van: '', tot: '' }, true)).not.toHaveProperty('fout');
    expect(keurEigenSeizoen({ ...z, naam: 'A', ding: 'dingen' }, 'x')).toHaveProperty('fout');
    expect(Object.keys(SEIZOEN)).toHaveLength(8);
  });
});
