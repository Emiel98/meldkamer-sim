import { afterEach, describe, expect, it } from 'vitest';
import { GROEPEN, groepBij, groepenHier, groepVan } from '../src/spel/groep';
import { GEWOON, koopbaar, wagenEis } from '../src/spel/korps';
import { melding } from '../src/spel/meldingen';
import { doeRegels, STANDAARDREGELS, zetRegels, type Regels } from '../src/spel/regels';
import { overzicht } from '../src/spel/voorwaarden';

afterEach(() => zetRegels(null));
const plus = (r: Regels, a: object) => doeRegels(r, { d: 'plus', plus: {}, ...a }, {} as never, GEWOON, 1, 'x');

describe('de marechaussee als eigen groep', () => {
  it('staat apart, en alleen in een dienst met eigen voertuigen', () => {
    expect(groepVan({ dienst: 'po', rol: 'NH' })).toBe('po');
    expect(groepBij(melding('kmspeurbos'))).toBe('km');
    expect(groepBij(melding('vermist'))).toBe('po');
    expect(groepenHier(null)).not.toContain('km');
    expect(
      groepenHier({ kamer: { eenheden: [{ rol: 'NH', type: 'KB' }] } } as never).every((g) => GROEPEN.includes(g)),
    ).toBe(true);
    expect(overzicht().filter((m) => m.groep === 'km').length).toBeGreaterThanOrEqual(200);
  });
});
describe('elk voertuig heeft een prijs en is te koop of niet', () => {
  it('bewaart de prijs van een basisvoertuig bij Prijzen', () => {
    const u = plus(STANDAARDREGELS, { wagen: { VK: 43210 } });
    if ('fout' in u) throw new Error(u.fout);
    expect(u.r.wagen).toEqual({ VK: 43210 });
    zetRegels(u.r);
    expect(wagenEis('VK').prijs).toBe(43210);
    const terug = plus(u.r, { wagen: { VK: GEWOON.wagen.VK } });
    expect('r' in terug && terug.r.wagen).toEqual({});
    expect(plus(STANDAARDREGELS, { wagen: { VK: 9_000_000 } })).toHaveProperty('fout');
  });
  it('verkoopt niets wat niet te koop is', () => {
    expect(koopbaar('VK')).toBe(true);
    zetRegels({ ...STANDAARDREGELS, plus: { koopVK: 0 } });
    expect(koopbaar('VK')).toBe(false);
    expect(koopbaar('NH')).toBe(true);
  });
});
