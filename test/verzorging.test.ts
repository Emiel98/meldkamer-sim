import { afterEach, describe, expect, it } from 'vitest';
import { type Vast, VLOOT } from '../src/spel/eenheden';
import { rollenVan } from '../src/spel/meenemen';
import { melding } from '../src/spel/meldingen';
import { klein } from '../src/spel/namen';
import { magGratis, zetRegels } from '../src/spel/regels';
import { steunMaal, steunt } from '../src/spel/steun';
import { BAKKEN, UITVOERING, type Uitvoering } from '../src/spel/uitvoering';

afterEach(() => zetRegels(null));
const v = (type: Uitvoering): Vast => ({
    id: `${UITVOERING[type].kort} 30-71`,
    dienst: 'br',
    rol: UITVOERING[type].rol,
    type,
    naam: UITVOERING[type].naam,
    thuis: 'post-arnhem',
    uitruk: 60,
  }),
  br = VLOOT.filter((x) => x.dienst === 'br' && (x.rol === 'TS' || x.rol === 'HW')).slice(0, 3),
  brand = melding('hangarbrand');

describe('verzorging en logistiek', () => {
  it('vervangt geen ander voertuig en is niet gratis', () => {
    for (const t of ['VZ', 'BK', 'LV'] as const) {
      expect(rollenVan(v(t)), t).toEqual([]);
      expect(magGratis('HV', t), t).toBe(false);
    }
    expect(BAKKEN).toContain('BK');
  });
  it('helpt vanaf drie brandweervoertuigen, en de bak telt samen met het voertuig één keer', () => {
    expect(br).toHaveLength(3);
    expect(steunMaal(brand, [...br.slice(1), v('VZ'), v('LV')])).toBe(1);
    expect(steunMaal(brand, [...br, v('VZ'), v('BK'), v('LV')])).toBeCloseTo(0.95 * 0.9);
    expect(steunt(brand, [v('VZ')], v('BK'))).toBe(false);
    expect(steunt(melding('eodzolder'), [], v('LV'))).toBe(false);
  });
  it('de naam Defensie houdt een hoofdletter midden in een zin', () => {
    expect(klein('Duiker Defensie')).toBe('duiker Defensie');
    expect(klein('Bus TEV')).toBe('bus TEV');
  });
});
