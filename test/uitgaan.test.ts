import { describe, expect, it } from 'vitest';
import { REEKSUIT } from '../src/spel/meldingen-uit';
import { catVan, melding } from '../src/spel/meldingen';
import { doe, nieuwSpel, type Spel } from '../src/spel/sim';
import { isUitgaan, pastNu, uitgaansKans } from '../src/spel/wanneer';

const R = () => null;
/** Een drukke dienst die op deze dag en dit uur begint. */
const dienst = (datum: string, uur: number, zaad: number): Spel => {
  const s = nieuwSpel({ drukte: 'normaal', duur: 7200, begin: uur * 3600, datum }, zaad);
  doe(s, { d: 'vaart', x: 4 }, R);
  return s;
};
const deel = (datum: string, uur: number): number => {
  const l = [1, 2, 3, 4, 5, 6]
    .flatMap((z) => dienst(datum, uur, z).rooster.map((x) => melding(x.m)))
    .filter((m) => ['am', 'br', 'po'].includes(catVan(m)));
  return l.filter(isUitgaan).length / l.length;
};

describe('uitgaansleven', () => {
  it('elke melding uit deze reeks heeft eigen uren, en komt nooit overdag', () => {
    for (const m of REEKSUIT) {
      expect(isUitgaan(m), m.id).toBe(true);
      for (let uur = 6; uur < 18; uur++) expect(pastNu(m, uur, 6), `${m.id} ${uur}`).toBe(false);
      expect(pastNu(m, 23, 6), m.id).toBe(true);
    }
  });
  it('de nacht na vrijdag en zaterdag telt als uitgaansavond', () => {
    expect(uitgaansKans(23, 5)).toBe(uitgaansKans(2, 6));
    expect(uitgaansKans(2, 0)).toBe(uitgaansKans(23, 6));
    expect(uitgaansKans(2, 5)).toBeLessThan(uitgaansKans(2, 6));
    expect(uitgaansKans(2, 1)).toBeLessThan(uitgaansKans(2, 0));
    expect(uitgaansKans(14, 6)).toBe(0);
  });
  it('komt op zaterdagavond vaak, op dinsdagavond minder en overdag niet', () => {
    const zaterdag = deel('2026-06-13', 22.5),
      dinsdag = deel('2026-06-09', 22.5);
    expect(zaterdag).toBeGreaterThan(0.3);
    expect(zaterdag).toBeLessThan(0.75);
    expect(dinsdag).toBeLessThan(zaterdag - 0.1);
    expect(deel('2026-06-13', 13)).toBe(0);
  });
  it('dezelfde uitgaansmelding komt in een avond niet twee keer', () => {
    const l = dienst('2026-06-13', 22.5, 4)
      .rooster.map((x) => x.m)
      .filter((id) => isUitgaan(melding(id)));
    expect(new Set(l).size).toBe(l.length);
  });
});
