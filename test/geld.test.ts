import { afterEach, describe, expect, it } from 'vitest';
import { doeKorps, inruil, krijgt, WAGEN, weekVan, werkBij, type Korps } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { nieuwePrijzen, STANDAARDREGELS, zetRegels } from '../src/spel/regels';

const T = Date.UTC(2026, 0, 5, 12),
  WEEK = 7 * 86_400_000;
afterEach(() => zetRegels(null));
function korps(): Korps {
  const mk = 0,
    soort = (s: string): string => NL.post.find((p) => p.soort === s && NL.mk[mk].regios.includes(p.regio))!.id,
    r = doeKorps(
      null,
      {
        d: 'begin',
        mk,
        plaats: NL.plaats.findIndex((p) => NL.mk[mk].regios.includes(p.regio)),
        posten: [soort('po'), soort('br'), soort('am')],
      },
      NL,
      T,
      7,
    );
  if ('fout' in r) throw new Error(r.fout);
  return r.k!;
}
describe('geld', () => {
  it('wie een duur opleidingscentrum kocht, krijgt één keer het verschil terug', () => {
    const { prijzen: _, ...oud } = korps(),
      k = werkBij({ ...oud, scholen: { po: true, br: 3 } }, T);
    expect(k.geld - oud.geld).toBe(2 * 425_000 + 2 * 75_000);
    expect(k.boek[0].b).toBe(k.geld - oud.geld);
    expect(k.nieuws![0].tekst).toContain('terug');
    expect(werkBij(k, T).geld).toBe(k.geld);
  });
  it('zonder centrum, bij een nieuw korps of bij een eigen prijs van het beheer verandert er niets', () => {
    const { prijzen: _, ...oud } = korps();
    expect(werkBij(oud, T).geld).toBe(oud.geld);
    expect(werkBij({ ...korps(), scholen: { po: true } }, T).geld).toBe(oud.geld);
    zetRegels({ ...STANDAARDREGELS, schoolPrijs: { po: 300_000 } });
    expect(werkBij({ ...oud, scholen: { po: true } }, T).geld).toBe(oud.geld);
  });
  it('een vanzelf bewaarde oude prijs wordt de nieuwe, een eigen prijs blijft', () => {
    const r = nieuwePrijzen({ ...STANDAARDREGELS, lokaalPrijs: 100_000, schoolPrijs: { po: 500_000, br: 300_000 } });
    expect(r.lokaalPrijs).toBeUndefined();
    expect(r.schoolPrijs).toEqual({ br: 300_000 });
    const later = { ...r, lokaalPrijs: 100_000 };
    expect(nieuwePrijzen(later)).toBe(later);
  });
  it('een helikopter van voor de nieuwe prijs brengt niet meer op dan hij toen waard was', () => {
    const w = { id: 'x', rol: 'HEP', post: 'p' } as const;
    expect(WAGEN.HEP.prijs).toBe(150_000);
    expect(inruil(w)).toBe(30_000);
    expect(inruil({ ...w, aankoop: 150_000 })).toBe(75_000);
  });
  it('telt per week en per soort, en bewaart de laatste acht weken', () => {
    let k = korps();
    for (let i = 0; i < 10; i++) k = krijgt(k, T + i * WEEK, 'Weekdoel', 100, 'x');
    k = krijgt(k, T + 9 * WEEK, 'Weekdoel', 50, 'x');
    expect(k.weken).toHaveLength(8);
    expect(k.weken!.at(-1)).toEqual({ w: weekVan(T + 9 * WEEK), in: { beloning: 150 }, uit: {} });
  });
});
