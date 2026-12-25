import { afterEach, describe, expect, it } from 'vitest';
import { beginKorps, NL_ } from './hulp-week';
import { betaal, nieuweOpdr, weekVan, type Korps } from '../src/spel/korps';
import {
  gekozen,
  keurOpdracht,
  opdrachtTekst,
  STANDAARDWEEK,
  VASTEWEEK,
  weeklijst,
  type WeekRegels,
} from '../src/spel/opdrachten';
import { doeRegels, STANDAARDREGELS, zetRegels, type Regels } from '../src/spel/regels';

const T = Date.UTC(2026, 11, 22, 12),
  WEEK = weekVan(T),
  regels = (week: Partial<WeekRegels>): Regels => ({ ...STANDAARDREGELS, week: { ...STANDAARDWEEK, ...week } });
const werk = (k: Korps, m: string, c: number, n: number, nu = T, d = 'dienst'): Korps => {
  for (let i = 0; i < n; i++) k = betaal(k, d, k.betaald.find((x) => x.id === d)?.n ?? 0, [{ m, c }], nu).k;
  return k;
};
afterEach(() => zetRegels(null));
describe('weekopdrachten', () => {
  it('elke week andere, voor iedereen dezelfde, en nooit twee van één soort', () => {
    const w = beginKorps().wagens,
      per = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const l = gekozen(i, w, 3);
      expect(l).toHaveLength(3);
      expect(new Set(l.map((x) => x.split('-')[0])).size).toBe(3);
      expect(gekozen(i, w, 3)).toEqual(l);
      per.add(l.join());
    }
    expect(per.size).toBeGreaterThan(20);
    expect(new Set(VASTEWEEK.map((o) => o.id)).size).toBe(VASTEWEEK.length);
  });
  it('vraagt niets waar je de voertuigen niet voor hebt', () => {
    for (let i = 0; i < 60; i++)
      expect(gekozen(i, [{ rol: 'NH' }], 6).some((x) => /^(br|am|brand|reanimatie)-/.test(x))).toBe(false);
  });
  it('telt alleen goede cijfers, betaalt één keer en begint na een week opnieuw', () => {
    zetRegels(regels({ vanzelf: 0, eigen: [{ id: 'e1', tel: 'brand', n: 2, min: 8, geld: 3000 }] }));
    let k = beginKorps();
    k = werk(k, 'woningbrand', 7.9, 3);
    expect(
      weeklijst(
        k,
        regels({ vanzelf: 0, eigen: [{ id: 'e1', tel: 'brand', n: 2, min: 8, geld: 3000 }] }).week!,
        WEEK,
      )[0],
    ).toMatchObject({ nu: 0 });
    k = werk(k, 'winkeldief', 10, 2);
    k = werk(k, 'woningbrand', 8, 1);
    expect(k.opdr!.tel.e1).toBe(1);
    const was = k;
    k = werk(k, 'woningbrand', 9, 1);
    expect(k.opdr!.klaar.e1).toBe(T);
    expect(nieuweOpdr(was, k)).toEqual(['e1']);
    expect(k.boek.filter((b) => b.wat === 'Weekopdracht gehaald')).toEqual([
      { t: T, wat: 'Weekopdracht gehaald', b: 3000 },
    ]);
    k = werk(k, 'woningbrand', 9, 4);
    expect(k.boek.filter((b) => b.wat === 'Weekopdracht gehaald')).toHaveLength(1);
    const straks = T + 7 * 86400_000;
    const n = werk(k, 'woningbrand', 9, 2, straks, 'later');
    expect(n.opdr!.w).toBe(WEEK + 1);
    expect(n.boek.filter((b) => b.wat === 'Weekopdracht gehaald')).toHaveLength(2);
    expect(nieuweOpdr(k, n)).toEqual(['e1']);
  });
  it('achter elkaar begint opnieuw na een lager cijfer', () => {
    zetRegels(regels({ vanzelf: 0, eigen: [{ id: 'e1', tel: 'reeks', n: 3, min: 7, geld: 10 }] }));
    let k = werk(beginKorps(), 'hart', 8, 2);
    k = werk(k, 'hart', 5, 1);
    expect(k.opdr!.tel.e1).toBe(0);
    k = werk(k, 'hart', 8, 3);
    expect(k.opdr!.klaar.e1).toBeDefined();
  });
  it('de keuze ligt vast zodra je begint, ook als je korps groeit', () => {
    zetRegels(regels({}));
    const k = beginKorps();
    const klein = { ...k, wagens: k.wagens.filter((w) => w.rol === 'NH') },
      a = werk(klein, 'winkeldief', 6, 1),
      kies = a.opdr!.kies;
    expect(kies).toHaveLength(3);
    const groot = werk({ ...a, wagens: k.wagens }, 'winkeldief', 6, 1);
    expect(groot.opdr!.kies).toEqual(kies);
  });
  it('uit is uit', () => {
    zetRegels(regels({ aan: false }));
    expect(werk(beginKorps(), 'hart', 9, 3).opdr).toBeUndefined();
    expect(weeklijst(beginKorps(), regels({ aan: false }).week!, WEEK)).toEqual([]);
  });
  it('het beheer past alles aan, en onzin wordt geweigerd', () => {
    const doe = (r: Regels, a: unknown, id = 'abc') =>
      doeRegels(r, a as never, NL_, { wagen: {}, post: {}, les: {} } as never, T, id);
    let u = doe(STANDAARDREGELS, { d: 'weekeigen', opdracht: { tel: 'brand', n: 5, min: 8, geld: 3000 } });
    if ('fout' in u) throw new Error(u.fout);
    expect(u.wat).toBe('Weekopdracht erbij: Rond 5 branden af met een 8 of hoger, € 3.000');
    expect(u.r.week!.eigen).toHaveLength(1);
    expect(doe(u.r, { d: 'weekeigen', opdracht: { tel: 'brand', n: 5, min: 8, geld: 1 } })).toHaveProperty('fout');
    const v = doe(u.r, { d: 'week', aan: true, vanzelf: 1, maal: 200 });
    if ('fout' in v) throw new Error(v.fout);
    expect(weeklijst(beginKorps(), v.r.week!, WEEK)).toHaveLength(2);
    u = doe(v.r, { d: 'weekweg', id: 'eabc' });
    expect('r' in u && u.r.week!.eigen).toEqual([]);
    for (const fout of [
      null,
      { tel: 'x', n: 1, min: 7, geld: 1 },
      { tel: 'constructor', n: 1, min: 7, geld: 1 },
      { tel: 'brand', n: 0, min: 7, geld: 1 },
      { tel: 'brand', n: 1, min: 6, geld: 1 },
      { tel: 'brand', n: 1, min: 7, geld: 1e9 },
    ])
      expect(keurOpdracht(fout, 'a')).toHaveProperty('fout');
    expect(doe(STANDAARDREGELS, { d: 'week', vanzelf: 9 })).toHaveProperty('fout');
    expect(opdrachtTekst({ id: '', tel: 'alles', n: 1, min: 5.5, geld: 1 })).toBe(
      'Rond 1 melding af met een 5,5 of hoger',
    );
  });
});
