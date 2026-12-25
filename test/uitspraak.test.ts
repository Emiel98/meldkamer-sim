import { describe, expect, it } from 'vitest';
import { GEMOED_TEST } from './hulp-gemoed';
import { getal, kiesStem, menselijk, stukken, uitspraak } from '../src/spel/uitspraak';

describe('uitspraak', () => {
  it('getallen voluit', () => {
    for (const [n, t] of [
      [0, 'nul'],
      [14, 'veertien'],
      [22, 'tweeëntwintig'],
      [31, 'eenendertig'],
      [100, 'honderd'],
      [112, 'honderdtwaalf'],
      [245, 'tweehonderdvijfenveertig'],
      [1000, 'duizend'],
      [1950, 'negentienhonderd vijftig'],
      [2026, 'tweeduizend zesentwintig'],
      [15000, 'vijftienduizend'],
    ] as const)
      expect(getal(n)).toBe(t);
  });
  it('codes, tijden en afkortingen zoals je ze zegt', () => {
    expect(uitspraak('Rozenstraat 14b in Elst')).toBe('Rozenstraat veertien B in Elst');
    expect(uitspraak('PO 08-01, ter plaatse')).toBe('politie nul acht, nul een, ter plaatse');
    expect(uitspraak('Bel 112!')).toBe('Bel een een twee!');
    expect(uitspraak('om 17:05 op de A12')).toBe('om zeventien uur vijf op de A twaalf');
    expect(uitspraak('± 3 km, 2,5 m')).toBe('ongeveer drie kilometer, twee komma vijf meter');
    expect(uitspraak('Incident 14-1163, P1')).toBe('Incident veertien, een een zes drie, prio een');
  });
  it('er blijft nooit een cijfer over', () => {
    for (const t of ['06-12345678', '€ 1.500', 'kenteken 12-AB-3', '100%', 'T1 en 007'])
      expect(uitspraak(t)).not.toMatch(/\d/);
  });
  it('haperen is gelijk voor dezelfde zin en verandert de woorden niet', () => {
    for (const g of GEMOED_TEST) {
      const z = 'Mijn man is gevallen. Hij ligt in de keuken, bij de trap.',
        a = menselijk(z, g);
      expect(menselijk(z, g)).toBe(a);
      const kaal = (x: string) =>
        x
          .replace(/<\w+>|\beh\b/gi, '')
          .toLowerCase()
          .replace(/[^a-z]+/g, ' ')
          .trim();
      expect(kaal(a)).toBe(kaal(z));
    }
  });
  it('lange tekst in stukken, zonder iets kwijt te raken', () => {
    const t = 'Help! Er is brand in de keuken. Mijn dochter is nog boven en ik kan er niet bij. Kom snel!';
    const s = stukken(t);
    expect(s.length).toBeGreaterThan(1);
    expect(s.join(' ')).toBe(t);
    expect(stukken('Ja')).toEqual(['Ja']);
    expect(stukken('')).toEqual([]);
  });
  it('iedereen heeft een vaste stem van het juiste geslacht', () => {
    const al = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const v = kiesStem(true, 20 + (i % 60), `z${i}`),
        m = kiesStem(false, 20 + (i % 60), `z${i}`);
      expect(Math.max(v.a, v.b)).toBeLessThan(5);
      expect(Math.min(m.a, m.b)).toBeGreaterThan(4);
      expect(v.f).toBeLessThanOrEqual(0.35);
      al.add(JSON.stringify(v));
    }
    expect(al.size).toBeGreaterThan(120);
    expect(kiesStem(true, 30, 'x')).toEqual(kiesStem(true, 30, 'x'));
  });
});
