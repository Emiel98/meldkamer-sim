import { afterEach, describe, expect, it } from 'vitest';
import {
  BOUWBIJ,
  delenBij,
  doetTekst,
  trapPrijs,
  trapTijd,
  uitrukVast,
  werkPostMaal,
  zorgPostMaal,
} from '../src/spel/bouw';
import { plek } from '../src/spel/gebied';
import { besteed, creditprijs } from '../src/spel/krediet';
import {
  beurtPrijs,
  bouwt,
  doeBeheer,
  doeKorps,
  inDienst,
  klaarTijden,
  postRuimte,
  werkBij,
  type Korps,
  type KorpsActie,
} from '../src/spel/korps';
import { type Muntregels, STANDAARDMUNTEN } from '../src/spel/munten';
import { NL, type Postsoort } from '../src/spel/nederland';
import { STANDAARDPLUS } from '../src/spel/plus';
import { STANDAARDREGELS, zetRegels, type Regels } from '../src/spel/regels';
import { doe as sim, nieuwSpel } from '../src/spel/sim';
import { cellenOp } from '../src/spel/sim';
import { uitrukNaar } from '../src/spel/vak';
import { vast } from '../src/spel/eenheden';
import type { Kamer } from '../src/spel/kamer';
import { schat } from '../src/spel/route';

const T = Date.UTC(2027, 0, 1, 12),
  MIN = 60_000;
afterEach(() => zetRegels(null));
const met = (plus: Partial<typeof STANDAARDPLUS>): void =>
  zetRegels({ ...STANDAARDREGELS, plus: { ...STANDAARDPLUS, ...plus } } as Regels);
const mk = NL.mk.findIndex((m) => m.naam.includes('Den Haag') || m.plaats.includes('Den Haag'));
const van = (soort: Postsoort): string =>
  NL.post.find((p) => p.soort === soort && NL.mk[mk].regios.includes(p.regio))!.id;
const doe = (k: Korps, a: KorpsActie, nu = T): Korps => {
  const r = doeKorps(k, a, NL, nu);
  if ('fout' in r) throw new Error(r.fout);
  return r.k!;
};
const fout = (k: Korps, a: KorpsActie, nu = T): string => {
  const r = doeKorps(k, a, NL, nu);
  return 'fout' in r ? r.fout : '';
};
function rijk(): Korps {
  const r = doeKorps(
    null,
    {
      d: 'begin',
      mk,
      plaats: NL.plaats.findIndex((p) => NL.mk[mk].regios.includes(p.regio)),
      posten: [van('po'), van('br'), van('am')],
    },
    NL,
    T,
  );
  if ('fout' in r) throw new Error(r.fout);
  const k = doe(r.k!, { d: 'snel' });
  k.geld = 10_000_000;
  k.missies = 20_000;
  return k;
}
const op = (k: Korps, soort: Postsoort): string => k.posten.find((id) => NL.opPost.get(id)!.soort === soort)!;

describe('posten uitbreiden', () => {
  it('zegt hoeveel cellen er in totaal zijn', () => {
    met({ celAantal: 4, celBij: 2 });
    expect(doetTekst('cel', 0)).toBe('4 cellen op dit bureau');
    expect(doetTekst('cel', 1)).toBe('6 cellen op dit bureau');
  });
  it('elke soort post kan iets, en elke tekst klopt', () => {
    for (const s of Object.keys(BOUWBIJ) as Postsoort[]) {
      expect(delenBij(s).length, s).toBeGreaterThanOrEqual(2);
      for (const d of delenBij(s)) for (const n of [0, 1, 3]) expect(doetTekst(d, n)).toMatch(/^[A-Z\d].+[^.]$/);
    }
  });
  it('een volle post neemt niets meer aan, en na de bouw wel', () => {
    let k = rijk();
    const br = op(k, 'br'),
      p = { id: br, soort: 'br' as const };
    k.gratis.w = 0;
    while (postRuimte(k, p).n < 10) k = doe(k, { d: 'wagen', rol: 'TS', post: br });
    expect(fout(k, { d: 'wagen', rol: 'TS', post: br })).toContain('vol');
    const geld = k.geld;
    k = doe(k, { d: 'bouw', id: br, deel: 'stal' });
    expect(k.geld).toBe(geld - trapPrijs('stal', 0));
    expect(klaarTijden(k)).toContain(T + trapTijd('stal', 0) * MIN);
    expect(fout(k, { d: 'wagen', rol: 'TS', post: br })).toContain('vol');
    expect(fout(k, { d: 'bouw', id: br, deel: 'beurt' })).toContain('al gebouwd');
    const later = T + trapTijd('stal', 0) * MIN;
    k = doe(k, { d: 'wagen', rol: 'TS', post: br }, later);
    expect(postRuimte(k, p)).toEqual({ n: 11, max: 14 });
    expect(bouwt(k)).toEqual([]);
    expect([trapPrijs('stal', 1) > trapPrijs('stal', 0), trapTijd('stal', 1) > trapTijd('stal', 0)]).toEqual([
      true,
      true,
    ]);
  });
  it('wat er al te veel staat, blijft staan en blijft rijden', () => {
    let k = rijk();
    const br = op(k, 'br');
    k.gratis.w = 0;
    for (let i = 0; i < 6; i++) k = doe(k, { d: 'wagen', rol: 'TS', post: br });
    met({ postPlek: 2 });
    const n = k.wagens.length;
    expect(werkBij(k, T).wagens).toHaveLength(n);
    expect(fout(k, { d: 'wagen', rol: 'TS', post: br })).toContain('vol');
  });
  it('er is een grens aan hoeveel posten je tegelijk uitbreidt, en aan het aantal trappen', () => {
    let k = rijk();
    k = doe(k, { d: 'bouw', id: op(k, 'po'), deel: 'cel' });
    k = doe(k, { d: 'bouw', id: op(k, 'br'), deel: 'uitruk' });
    expect(fout(k, { d: 'bouw', id: op(k, 'am'), deel: 'zorg' })).toContain('al op 2');
    expect(fout(k, { d: 'bouw', id: op(k, 'am'), deel: 'cel' })).toContain('hoort niet');
    k.bouw = { [op(k, 'po')]: { cel: 3 } };
    expect(fout(k, { d: 'bouw', id: op(k, 'po'), deel: 'cel' })).toContain('helemaal');
  });
  it('staat uitbreiden uit, dan is er geen grens en doet wat er staat niets', () => {
    const k = rijk(),
      br = op(k, 'br');
    k.bouw = { [br]: { uitruk: 2, beurt: 1 } };
    met({ bouwAan: 0 });
    expect(postRuimte(k, { id: br, soort: 'br' }).max).toBe(Infinity);
    expect(inDienst(k.wagens, NL, k).some((v) => v.bouw)).toBe(false);
    expect(fout(k, { d: 'bouw', id: br, deel: 'stal' })).toContain('kan nu niet');
    expect(k.bouw[br]).toEqual({ uitruk: 2, beurt: 1 });
  });
  it('elk onderdeel doet wat er staat', () => {
    const k = rijk(),
      br = op(k, 'br'),
      am = op(k, 'am'),
      ts = k.wagens.find((w) => w.post === br)!;
    ts.slijt = 80;
    const was = beurtPrijs(ts, k, T);
    k.bouw = { [br]: { beurt: 2, uitruk: 2 }, [am]: { zorg: 1 } };
    expect(beurtPrijs(ts, k, T) / was).toBeCloseTo(0.7, 1);
    const v = inDienst(k.wagens, NL, k),
      brand = v.find((x) => x.thuis === br)!,
      amb = v.find((x) => x.thuis === am)!;
    expect(uitrukVast(brand)).toBe(Math.round(brand.uitruk * 0.84));
    expect(zorgPostMaal(amb)).toBeCloseTo(0.88);
    expect(werkPostMaal([brand, { bouw: { werk: 12 } }, { bouw: { werk: 6 } }])).toBeCloseTo(0.88);
    expect([werkPostMaal([]), zorgPostMaal(brand)]).toEqual([1, 1]);
  });
  it('een post die dicht gaat, neemt zijn uitbreidingen mee', () => {
    let k = rijk();
    const po = NL.post.find((p) => p.soort === 'po' && NL.mk[mk].regios.includes(p.regio) && !k.posten.includes(p.id))!;
    k = doe(k, { d: 'post', id: po.id });
    k.bouw = { [po.id]: { cel: 1 } };
    expect(doe(k, { d: 'sluit', id: po.id }).bouw).toBeUndefined();
  });
  it('de beheerder kan trappen geven en weghalen, en een bouw afronden', () => {
    let k = doe(rijk(), { d: 'bouw', id: rijk().posten[1], deel: 'stal' });
    const br = op(k, 'br'),
      b = (a: Parameters<typeof doeBeheer>[1]) => doeBeheer(k, a, NL, T);
    let r = b({ d: 'bouwklaar' });
    if ('fout' in r) throw new Error(r.fout);
    k = r.k!;
    expect(k.bouw![br]).toEqual({ stal: 1 });
    r = b({ d: 'bouw', id: br, deel: 'beurt', n: 3 });
    if ('fout' in r) throw new Error(r.fout);
    k = r.k!;
    expect(k.bouw![br]).toEqual({ stal: 1, beurt: 3 });
    expect(k.nieuws![0].tekst).toContain('werkplaats');
    expect([b({ d: 'bouw', id: br, deel: 'beurt', n: 9 }), b({ d: 'bouwklaar' })].every((x) => 'fout' in x)).toBe(true);
  });
});

describe('bouwtijd afkopen met credits', () => {
  const r: Muntregels = { ...STANDAARDMUNTEN, aan: true },
    beurs = { saldo: 100, log: [] } as unknown as Parameters<typeof besteed>[1]['beurs'];
  it('kost naar wat er nog over is, en is dan meteen klaar', () => {
    const k = doe(rijk(), { d: 'bouw', id: rijk().posten[1], deel: 'stal' }),
      br = op(k, 'br'),
      u = { d: 'bouw', id: br } as const,
      p = creditprijs(r, k, u, NL, T);
    if ('fout' in p) throw new Error(p.fout);
    expect(p.prijs).toBe(4); // twee uur, één credit per half uur
    expect(creditprijs(r, k, u, NL, T + 91 * MIN)).toMatchObject({ prijs: 1 });
    const x = besteed(r, { beurs, korps: k }, u, p.prijs, NL, T, 'een');
    if ('fout' in x) throw new Error(x.fout);
    expect(x.beurs.saldo).toBe(96);
    expect(x.korps.bouw![br]).toEqual({ stal: 1 });
    expect(x.korps.geld).toBe(k.geld);
    // Hetzelfde kenmerk nog een keer kost niets en bouwt niets extra.
    const y = besteed(r, x, u, 4, NL, T, 'een');
    expect('fout' in y ? y : [y.beurs.saldo, y.korps.bouw![br]]).toEqual([96, { stal: 1 }]);
    expect(besteed(r, x, u, 4, NL, T, 'twee')).toHaveProperty('fout');
  });
  it('kan niet als het beheer het uitzet, of als er niets wordt gebouwd', () => {
    const k = doe(rijk(), { d: 'bouw', id: rijk().posten[1], deel: 'stal' }),
      u = { d: 'bouw', id: op(k, 'br') } as const,
      uit = { ...r, veld: { ...r.veld, bouwAan: 0 } };
    expect(creditprijs(uit, k, u, NL, T)).toHaveProperty('fout');
    expect(creditprijs(r, k, { d: 'bouw', id: op(k, 'po') }, NL, T)).toHaveProperty('fout');
  });
});

describe('uitbreiden tijdens een dienst', () => {
  it('telt meteen mee, zonder opnieuw te beginnen', () => {
    const s = nieuwSpel({ duur: 1e8, drukte: 'normaal' }, 3);
    const e = vast(s.eenheden[0].id),
      p = plek(e.thuis);
    s.kamer = { plekken: [{ ...p, politie: true }, plek('elst-dorp')], eenheden: [e] } as unknown as Kamer;
    sim(s, { d: 'bouw', posten: [{ id: p.id, cellen: 4, bouw: { snel: 50 } }] }, (a, b) => schat(a, b));
    expect(cellenOp(p.id)).toBe(8);
    expect(uitrukNaar(vast(e.id), p.id)).toBe(Math.max(5, Math.round(e.uitruk / 2)));
    sim(s, { d: 'bouw', posten: [{ id: p.id }] }, (a, b) => schat(a, b));
    expect([cellenOp(p.id), vast(e.id).bouw]).toEqual([4, undefined]);
  });
});
