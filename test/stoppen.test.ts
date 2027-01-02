import { describe, expect, it } from 'vitest';
import { schat } from '../src/spel/route';
import { doe, stap } from '../src/spel/sim';
import { goedeSpeler } from './hulp-spel';

const R = (a: string, b: string) => schat(a, b);

describe('stoppen met een dienst', () => {
  it('geeft alleen een cijfer voor wat klaar is, niet voor wat nog loopt', () => {
    const { s } = goedeSpeler('meterkast', R);
    expect(s.cijfers).toHaveLength(1);
    doe(s, { d: 'extra', m: 'meterkast', w: 1 }, R);
    doe(s, { d: 'extra', m: 'vraagje', w: 2 }, R);
    for (let t = 0; t < 8; t++) stap(s, 1, R);
    const [a, b] = s.gesprekken.filter((g) => g.status === 'belt');
    expect(b).toBeDefined();
    // De ene heeft een incident dat openstaat, de andere hangt nog aan de lijn.
    doe(s, { d: 'neemop', id: a.id }, R);
    doe(s, { d: 'maak' }, R);
    doe(s, { d: 'ophangen' }, R);
    doe(s, { d: 'stop' }, R);
    expect(s.afgelopen).toBe(true);
    expect(s.cijfers).toHaveLength(1);
  });
});
