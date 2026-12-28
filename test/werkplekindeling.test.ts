import { describe, expect, it } from 'vitest';
import { geldigeIndeling, standaardIndeling, verplaats } from '../src/spel/werkplekindeling';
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
});
