import { describe, expect, it } from 'vitest';
import { MELDINGEN } from '../src/spel/meldingen';
import { proefbaar, proefId } from '../src/spel/proef';
import { schat } from '../src/spel/route';
import { Ontvanger, Zender, betrouwbaar } from '../src/spel/sync';
import { goedeSpeler } from './hulp-spel';

describe('te veel eenheden', () => {
  it.each(MELDINGEN.filter(proefbaar).map((m) => m.id))('%s kost niets extra als je stuurt wat nodig is', (id) => {
    const p = proefId(id);
    expect(p).not.toHaveProperty('fout');
    expect((p as { over?: number[] }).over).toBeUndefined();
  });
});

describe('een cijfer met te veel eenheden', () => {
  const { s } = goedeSpeler('meterkast', (a, b) => schat(a, b), {});
  s.cijfers[0].over = [1, 0, 2];

  it('komt aan bij wie meespeelt of meekijkt', () => {
    const uit = new Ontvanger().neem(JSON.parse(JSON.stringify(new Zender().maak(s))));
    expect(uit?.cijfers[0].over).toEqual([1, 0, 2]);
  });
  it('mag alleen getallen bevatten', () => {
    for (const over of [['<img>'], [{ r: 'NH' }], 'x', Array(50).fill(1)])
      expect(betrouwbaar({ ...s, cijfers: [{ ...s.cijfers[0], over: over as never }] })).toBe(false);
  });
});
