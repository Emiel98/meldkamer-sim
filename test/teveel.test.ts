import { describe, expect, it } from 'vitest';
import { MELDINGEN } from '../src/spel/meldingen';
import { proefbaar, proefId } from '../src/spel/proef';

describe('te veel eenheden', () => {
  it.each(MELDINGEN.filter(proefbaar).map((m) => m.id))('%s kost niets extra als je stuurt wat nodig is', (id) => {
    const p = proefId(id);
    expect(p).not.toHaveProperty('fout');
    expect((p as { over?: number[] }).over).toBeUndefined();
  });
});
