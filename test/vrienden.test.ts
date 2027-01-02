import { describe, expect, it } from 'vitest';
import {
  geldtNog,
  keurVriendActie,
  krijgtUitnodiging,
  krijgtVraag,
  LEGE,
  MAXVRIENDEN,
  nietGezien,
  MAXVERZOEK,
  opVolgorde,
  vers,
  vraagMag,
  vraagtNa,
  wordtVriend,
  zonderIemand,
  type Vriendenlijst,
} from '../src/spel/vrienden';

const T = 1_800_000_000_000,
  x = (s: string) => ({ s, naam: s.toUpperCase(), t: T }),
  met = (v: Partial<Vriendenlijst>): Vriendenlijst => ({ ...LEGE, ...v }),
  veel = (n: number) => Array.from({ length: n }, (_, i) => x(`v${i}x`));
describe('vrienden', () => {
  it('een verzoek komt binnen, en over en weer vragen is meteen goed', () => {
    const a = krijgtVraag(LEGE, x('bas'));
    expect(a.wat).toBe('nieuw');
    expect(a.v.in.map((q) => q.s)).toEqual(['bas']);
    expect(krijgtVraag(a.v, x('bas')).v.in).toHaveLength(1);
    const b = krijgtVraag(met({ uit: [x('bas')] }), x('bas'));
    expect(b.wat).toBe('ja');
    expect(b.v.l).toHaveLength(1);
    expect(b.v.uit).toEqual([]);
  });
  it('wie geweigerd is of wie geen verzoeken wil, merkt de ander niet', () => {
    expect(krijgtVraag(met({ blok: [x('bas')] }), x('bas'))).toMatchObject({ wat: 'stil', v: { in: [] } });
    expect(krijgtVraag(met({ open: false }), x('bas')).wat).toBe('stil');
    expect(krijgtVraag(met({ open: false, uit: [x('bas')] }), x('bas')).wat).toBe('ja');
  });
  it('grenzen', () => {
    expect(krijgtVraag(met({ in: veel(MAXVERZOEK) }), x('bas')).wat).toBe('vol');
    expect(vraagMag(met({ l: veel(MAXVRIENDEN) }), 'ik', 'bas')).toMatch(/vrienden/);
    expect(vraagMag(met({ uit: veel(MAXVERZOEK) }), 'ik', 'bas')).toMatch(/verzoeken/);
    expect(vraagMag(LEGE, 'ik', 'ik')).toMatch(/zelf/);
    expect(vraagMag(met({ l: [x('bas')] }), 'ik', 'bas')).toMatch(/al vrienden/);
    expect(vraagMag(LEGE, 'ik', 'bas')).toBe('');
  });
  it('alleen een vriend mag uitnodigen, en dat geldt twintig minuten', () => {
    expect(krijgtUitnodiging(LEGE, { ...x('bas'), code: 'ABCDE' })).toBeNull();
    const v = krijgtUitnodiging(met({ l: [x('bas')] }), { ...x('bas'), code: 'ABCDE' })!;
    expect(v.nodig).toHaveLength(1);
    expect(krijgtUitnodiging(v, { ...x('bas'), code: 'ABCDE' })).toBeNull();
    expect(krijgtUitnodiging(v, { ...x('bas'), code: 'BCDEF' })!.nodig.map((q) => q.code)).toEqual(['BCDEF']);
    expect(vers(v, T + 21 * 60_000).nodig).toEqual([]);
  });
  it('een verkeerde klok op het toestel verbergt geen uitnodiging', () => {
    const nodig = [{ ...x('bas'), code: 'ABCDE' }];
    expect(geldtNog({ nodig, nu: T + 60_000 }, 0, '')).toHaveLength(1);
    expect(geldtNog({ nodig, nu: T + 60_000 }, 20 * 60_000, '')).toEqual([]);
    expect(geldtNog({ nodig, nu: T }, 0, 'ABCDE')).toEqual([]);
    expect(geldtNog({ nodig }, 0, '')).toHaveLength(1);
  });
  it('een gemiste uitnodiging komt alsnog, en maar één keer', () => {
    const a = { ...x('bas'), code: 'ABCDE' },
      gezien = new Set<string>();
    expect(nietGezien([a], gezien)).toBe(a);
    gezien.add(`${a.s}:${a.t}`);
    expect(nietGezien([a], gezien)).toBeUndefined();
    expect(nietGezien([{ ...a, t: T + 1 }], gezien)).toBeTruthy();
    expect(vraagtNa(false, false)).toBeLessThan(20_000);
    expect(vraagtNa(true, false)).toBeLessThan(61_000);
    // Met de bel open komt alles vanzelf, dus dan vraagt het spel er minder vaak naar.
    expect(vraagtNa(false, false, true)).toBeLessThan(61_000);
    expect(vraagtNa(false, true, true)).toBeLessThan(20_000);
  });
  it('weghalen haalt alles weg, maar een weigering blijft', () => {
    const v = zonderIemand(
      met({ l: [x('bas'), x('sam')], nodig: [{ ...x('bas'), code: 'ABCDE' }], blok: [x('bas')] }),
      'bas',
    );
    expect(v.l.map((q) => q.s)).toEqual(['sam']);
    expect(v.nodig).toEqual([]);
    expect(v.blok).toHaveLength(1);
    expect(wordtVriend(v, x('bas')).blok).toEqual([]);
  });
  it('wie er is, staat vooraan', () => {
    expect(
      opVolgorde([
        { ...x('a1a'), waar: 'weg' },
        { ...x('b1b'), waar: 'samen' },
        { ...x('c1c'), waar: 'hier' },
      ]).map((q) => q.s),
    ).toEqual(['c1c', 'b1b', 'a1a']);
  });
  it('onzin van een ander toestel wordt geweigerd', () => {
    for (const f of [
      null,
      {},
      { d: 'ja' },
      { d: 'ja', s: '<b>' },
      { d: 'vraag', naam: 'a b' },
      { d: 'nodig', s: 'bas', code: 'abc' },
      { d: 'x', s: 'bas' },
    ])
      expect(keurVriendActie(f)).toBeNull();
    expect(keurVriendActie({ d: 'vraag', naam: ' Bas ' })).toEqual({ d: 'vraag', naam: 'Bas' });
    expect(keurVriendActie({ d: 'zet', zien: 'ja', open: false })).toEqual({ d: 'zet', open: false });
  });
});
