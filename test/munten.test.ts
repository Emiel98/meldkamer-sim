import type { Premium } from '../src/spel/premium';
import { afterEach, describe, expect, it } from 'vitest';
import { boekt, doeKorps, GEWOON, type Korps } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { doeRegels, STANDAARDREGELS, zetRegels, type Regels } from '../src/spel/regels';
import {
  ARTIKELEN,
  BETAALDIENST,
  heleMunten,
  isRef,
  keurMunten,
  koop,
  LEGEBEURS,
  MUNTSLEUTELS,
  MUNTVELDEN,
  naarWaarde,
  proefKoop,
  voordeel,
  schrijf,
  STANDAARDMUNTEN,
  type ArtikelId,
  type Beurs,
  type Muntregels,
} from '../src/spel/munten';

const T = Date.UTC(2027, 0, 10),
  AAN = { ...STANDAARDMUNTEN, aan: true },
  DAG = 86400_000;
afterEach(() => zetRegels(null));
function korps(): Korps {
  const pl = NL.plaats.findIndex((p) => NL.mk[0].regios.includes(p.regio)),
    post = (s: string) => NL.post.find((p) => p.soort === s && NL.mk[0].regios.includes(p.regio))!.id,
    u = doeKorps(null, { d: 'begin', mk: 0, plaats: pl, posten: [post('po'), post('br'), post('am')] }, NL, T, 7);
  if ('fout' in u) throw new Error(u.fout);
  return u.k!;
}
const vol = (n: number): Beurs => ({ saldo: n, log: [] }),
  neem = (k: ArtikelId, x: Partial<Parameters<typeof koop>[2]> = {}, r = AAN, premiumAan = true, ref = 'kenmerk-1') =>
    koop(r, k, { beurs: vol(500), korps: korps(), ...x }, premiumAan, T, ref, boekt),
  goed = <X>(u: X | { fout: string }): X => {
    if ('fout' in (u as object)) throw new Error((u as { fout: string }).fout);
    return u as X;
  };

describe('munten', () => {
  it('staan standaard uit, en echt geld kan niet zonder betaaldienst', () => {
    expect(BETAALDIENST).toBe(false);
    expect(heleMunten(undefined)).toMatchObject({ aan: false, kopen: false });
    // Ook niet als het in opgeslagen instellingen is gezet.
    expect(heleMunten({ aan: true, kopen: true }).kopen).toBe(false);
    expect(keurMunten({ ...AAN, kopen: true })).toHaveProperty('fout');
    expect(neem('geld', {}, STANDAARDMUNTEN)).toHaveProperty('fout');
  });
  it('gaan erbij en eraf, maar nooit onder nul en nooit twee keer met hetzelfde kenmerk', () => {
    const a = goed(schrijf(LEGEBEURS, 100, 'Pakket', T, 'betaling-1'));
    expect(a.saldo).toBe(100);
    expect(goed(schrijf(a, 100, 'Pakket', T, 'betaling-1'))).toBe(a);
    expect(schrijf(a, -101, 'x', T)).toHaveProperty('fout');
    for (const n of [0, 1.5, Number.NaN, Infinity, 1e9])
      expect(schrijf(a, n, 'x', T), String(n)).toHaveProperty('fout');
    let b = a;
    for (let i = 0; i < 200; i++) b = goed(schrijf(b, 1, 'x', T + i));
    expect(b.log).toHaveLength(100);
    expect(b.saldo).toBe(300);
    expect(isRef('zo kan het niet')).toBe(false);
  });
  it('geven precies wat er in de winkel ligt', () => {
    const k = korps(),
      g = goed(neem('geld', { korps: k }));
    expect(g.korps.geld).toBe(k.geld + 10_000);
    expect(g.beurs.saldo).toBe(490);
    // Die kosten credits naar hun echte prijs, zie `krediet.test.ts`.
    expect(neem('voertuig', { korps: k })).toHaveProperty('fout');
    expect(neem('post', { korps: k })).toHaveProperty('fout');
    expect(goed(neem('premium')).premium).toEqual({ sinds: T, tot: T + 30 * DAG });
    expect(goed(neem('premium', { premium: { sinds: 5, tot: T + DAG } })).premium).toEqual({
      sinds: 5,
      tot: T + 31 * DAG,
    });
    expect(neem('premium', { premium: { sinds: 5, tot: 0 } })).toHaveProperty('fout');
    // Zolang iedereen alles heeft, is premium kopen zonde van je munten.
    expect(neem('premium', {}, AAN, false)).toHaveProperty('fout');
    expect(neem('geld', { beurs: vol(9) })).toHaveProperty('fout');
    expect(neem('toString' as ArtikelId)).toHaveProperty('fout');
  });
  it('tellen een dubbele klik één keer', () => {
    const a = goed(neem('geld')),
      b = goed(neem('geld', { beurs: a.beurs, korps: a.korps }));
    expect(b.beurs).toEqual(a.beurs);
    expect(b.korps.geld).toBe(a.korps.geld);
  });
  it('zijn helemaal in te stellen', () => {
    const doe = (r: Regels, m: unknown) => doeRegels(r, { d: 'munten', munten: m }, NL, GEWOON, T, 'n');
    const u = goed(
      doe(STANDAARDREGELS, { ...AAN, artikel: { ...AAN.artikel, geld: { aan: false, prijs: '7', n: '99' } } }),
    );
    expect(u.r.munten!.artikel.geld).toEqual({ aan: false, prijs: 7, n: 99 });
    expect(u.wat).toMatch(/aan/);
    expect(doe(u.r, u.r.munten)).toHaveProperty('fout');
    for (const k of ARTIKELEN.filter((x) => !naarWaarde(x)))
      expect(
        doe(STANDAARDREGELS, { ...AAN, artikel: { ...AAN.artikel, [k]: { aan: true, prijs: 0, n: 1 } } }),
        k,
      ).toHaveProperty('fout');
    expect(doe(STANDAARDREGELS, { ...AAN, pakket: [] })).toHaveProperty('fout');
    for (const k of MUNTSLEUTELS) {
      const { min, max, gewoon } = MUNTVELDEN[k];
      for (const x of [min - 1, max + 1, 'x'])
        expect(doe(STANDAARDREGELS, { ...AAN, veld: { ...AAN.veld, [k]: x } }), `${k} ${x}`).toHaveProperty('fout');
      expect(gewoon >= min && gewoon <= max, k).toBe(true);
    }
    expect(doe(STANDAARDREGELS, { ...AAN, veld: { ...AAN.veld, mensLang: 60 } })).toHaveProperty('fout');
    const n = goed(doe(STANDAARDREGELS, { ...AAN, veld: { ...AAN.veld, bijTrede: '25' } }));
    expect(n.r.munten!.veld!.bijTrede).toBe(25);
    expect(n.wat).toContain('25 credits');
  });
  it('zijn na te spelen met een proefbetaling, maar alleen op de testsite', () => {
    const koopt = (
        id: string,
        cent: number,
        o: { test?: boolean; r?: Muntregels; prem?: boolean; premium?: Premium } = {},
        beurs = vol(5),
      ) =>
        proefKoop(
          o.r ?? AAN,
          id,
          cent,
          { beurs, ...(o.premium ? { premium: o.premium } : {}) },
          o.prem ?? true,
          o.test ?? true,
          T,
          'proef-1',
        ),
      zonder = (k: 'proefAan' | 'premAan' | 'bestelAan') => ({ ...AAN, veld: { ...AAN.veld, [k]: 0 } });
    const a = goed(koopt('pakket1', 999));
    expect(a.beurs.saldo).toBe(555);
    expect(a.beurs.log[0].wat).toContain('Proefbetaling');
    // Twee keer tikken telt één keer.
    expect(goed(koopt('pakket1', 999, {}, a.beurs)).beurs).toEqual(a.beurs);
    const p = goed(koopt('premium', 199));
    expect(p.premium).toEqual({ sinds: T, tot: T + 30 * DAG });
    expect(p.beurs.saldo).toBe(5);
    expect(p.beurs.log).toHaveLength(1);
    expect(goed(koopt('premium', 199, { premium: { sinds: 5, tot: T + DAG } })).premium!.tot).toBe(T + 31 * DAG);
    for (const u of [
      koopt('pakket1', 999, { test: false }),
      koopt('pakket1', 998),
      koopt('pakket9', 999),
      koopt('pakket1', 999, { r: STANDAARDMUNTEN }),
      koopt('pakket1', 999, { r: zonder('proefAan') }),
      koopt('pakket1', 999, { r: zonder('bestelAan') }),
      koopt('premium', 199, { r: zonder('premAan') }),
      koopt('premium', 199, { prem: false }),
      koopt('premium', 199, { premium: { sinds: 5, tot: 0 } }),
    ])
      expect(u).toHaveProperty('fout');
  });
  it('zeggen bij een pakket hoeveel extra je krijgt, en niets als het geen voordeel is', () => {
    const l = STANDAARDMUNTEN.pakket;
    expect(l.map((_, i) => voordeel(l, i))).toEqual([0, 10, 19]);
    expect(voordeel([l[2], l[0]], 1)).toBe(0);
  });
  it('van voor de credits blijven werken, met een eigen prijs zoals hij was', () => {
    const { veld: _, ...oud } = AAN,
      met = (n: number) => heleMunten({ ...oud, artikel: { ...oud.artikel, meergeld: { aan: true, prijs: 50, n } } });
    expect(met(60_000).artikel.meergeld.n).toBe(55_000);
    expect(met(70_000).artikel.meergeld.n).toBe(70_000);
    expect(met(1).veld.koers).toBe(1000);
  });
});
