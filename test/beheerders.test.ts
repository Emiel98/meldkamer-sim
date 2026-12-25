import { describe, expect, it } from 'vitest';
import { keurBeheernaam, keurPin, keurRechten, magDit, RECHTEN } from '../src/spel/beheerders';

describe('beheerders', () => {
  it('de hoofdbeheerder mag alles, een ander alleen wat is aangevinkt', () => {
    const hoofd = { naam: 'A', hoofd: true, rechten: [] },
      ander = { naam: 'B', hoofd: false, rechten: keurRechten(['spelers']) };
    for (const r of RECHTEN) {
      expect(magDit(hoofd, r)).toBe(true);
      expect(magDit(ander, r)).toBe(r === 'spelers');
      expect(magDit(null, r)).toBe(false);
    }
  });
  it('onbekende rechten vallen weg', () => {
    expect(keurRechten(['wissen', 'alles', 'hoofd', 5, 'wissen'])).toEqual(['wissen']);
    for (const x of [null, 'spelers', {}, 7]) expect(keurRechten(x)).toEqual([]);
  });
  it('een service-pin is vier tot acht cijfers en niet te raden', () => {
    for (const p of ['4071', '902847', ' 55210 ']) expect(keurPin(p)).toBe(p.trim());
    for (const p of ['123', '1234', '8765', '0000', '123456789', '12a4', '', null, 4071]) expect(keurPin(p)).toBeNull();
  });
  it('namen', () => {
    for (const n of ['Emiel', 'Søren_1', 'beheer']) expect(keurBeheernaam(` ${n} `)).toBe(n);
    for (const n of ['ab', 'Een Twee', '<b>x</b>', 'x'.repeat(21), null, 5]) expect(keurBeheernaam(n)).toBeNull();
  });
});
