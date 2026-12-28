import { describe, expect, it } from 'vitest';
import {
  geldigeIndeling,
  PANELEN,
  schuifRand,
  standaardIndeling,
  toon,
  verberg,
  verplaats,
  type Indeling,
} from '../src/spel/werkplekindeling';
describe('Eigen werkplekindeling', () => {
  it('wisselt panelen zonder overlap', () => {
    const l = standaardIndeling(),
      n = verplaats(l, 'm-lijst', 4, 0, false);
    expect(n['m-lijst'].x).toBe(4);
    expect(n['m-kaart'].x).toBe(0);
    expect(geldigeIndeling(n)).toBe(true);
  });
  it('verkleint een paneel en benut de vrije ruimte', () => {
    const l = verplaats(standaardIndeling(), 'm-kaart', -2, 0, true);
    expect(l['m-kaart'].w).toBe(2);
    const n = verplaats(l, 'm-bord', -2, 0, false);
    expect(n['m-bord'].x).toBe(6);
    expect(geldigeIndeling(n)).toBe(true);
  });
  it('weigert overlap en ongeldige opgeslagen waarden', () => {
    const l = standaardIndeling();
    expect(verplaats(l, 'm-lijst', 2, 0, true)).toEqual(l);
    expect(geldigeIndeling({ ...l, 'm-lijst': { x: 11, y: 0, w: 4, h: 5 } })).toBe(false);
  });
  const vol = (l: Indeling): number => Object.values(l).reduce((n, v) => n + v.w * v.h, 0);
  it('ruilt ook met een paneel van een andere maat', () => {
    const l = schuifRand(standaardIndeling(), 'm-lijst', 'x', 2),
      n = verplaats(l, 'm-lijst', 4, 0, false);
    expect(n['m-lijst']).toEqual(l['m-kaart']);
    expect(n['m-kaart']).toEqual(l['m-lijst']);
  });
  it('schuift een scheiding zonder gaten, en niet verder dan kan', () => {
    const l = schuifRand(standaardIndeling(), 'm-lijst', 'x', 1);
    expect(l['m-lijst'].w).toBe(5);
    expect(l['m-kaart']).toMatchObject({ x: 5, w: 3 });
    const r = schuifRand(standaardIndeling(), 'm-lijst', 'y', 99);
    expect(r['m-lijst'].h).toBe(10);
    for (const n of [l, r]) {
      expect(geldigeIndeling(n)).toBe(true);
      expect(vol(n)).toBe(144);
    }
    expect(schuifRand(l, 'm-bord', 'x', 1)).toBe(l);
  });
  it('verbergt en toont elk paneel, en houdt er altijd een over', () => {
    let l = standaardIndeling();
    for (const k of PANELEN) {
      l = verberg(l, k);
      expect(geldigeIndeling(l)).toBe(true);
    }
    expect(Object.keys(l)).toHaveLength(1);
    for (const k of PANELEN) {
      l = toon(l, k);
      expect(geldigeIndeling(l)).toBe(true);
    }
    expect(Object.keys(l)).toHaveLength(6);
    expect(vol(verberg(standaardIndeling(), 'm-kaart'))).toBe(144);
  });
  it('blijft geldig bij willekeurig schuiven', () => {
    let l = standaardIndeling(),
      z = 7;
    const k = (n: number): number => (z = (z * 48271) % 2147483647) % n;
    for (let i = 0; i < 3000; i++) {
      const p = PANELEN[k(6)],
        w = k(4);
      l =
        w === 0
          ? verberg(l, p)
          : w === 1
            ? toon(l, p)
            : w === 2
              ? verplaats(l, p, k(13) - 6, k(13) - 6, false)
              : schuifRand(l, p, k(2) ? 'x' : 'y', k(9) - 4);
      expect(geldigeIndeling(l)).toBe(true);
    }
  });
});
