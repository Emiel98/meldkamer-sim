import { afterEach, describe, expect, it } from 'vitest';
import { bronnen } from '../src/spel/dekking';
import { type Vast, VLOOT } from '../src/spel/eenheden';
import { STANDAARD, type Kamer } from '../src/spel/kamer';
import { drukteVoor, wagenEis } from '../src/spel/korps';
import { patPlek, rollenVan } from '../src/spel/meenemen';
import { melding } from '../src/spel/meldingen';
import { magGratis, STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { teVeel } from '../src/spel/sim/cijfer';
import { roodMaal } from '../src/spel/sim/patient';
import { gewondMaal, steunMaal, steunt } from '../src/spel/steun';
import { isMotor, UITVOERING, type Uitvoering } from '../src/spel/uitvoering';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
afterEach(() => zetRegels(null));
const v = (type: Uitvoering, n = 1): Vast => ({
  id: `${UITVOERING[type].kort} 07-7${n}`,
  dienst: 'am',
  rol: UITVOERING[type].rol,
  type,
  naam: UITVOERING[type].naam,
  thuis: 'post-elst',
  uitruk: 30,
});
const amb = VLOOT.find((x) => x.rol === 'AMB')!,
  LOS = ['GG', 'NT'] as const;

describe('nieuwe voertuigen van de ambulance', () => {
  it('de medium care-ambulance doet spoed en gepland vervoer, maar is bij levensgevaar langer bezig', () => {
    expect(rollenVan(v('MD'))).toEqual(['AMB', 'ZA']);
    expect(patPlek(v('MD'))).toBe(1);
    expect(roodMaal(v('MD'), { kleur: 1 })).toBeCloseTo(1.5);
    expect(roodMaal(v('MD'), { kleur: 2 })).toBe(1);
    expect(roodMaal(amb, { kleur: 1 })).toBe(1);
    zetRegels({ ...STANDAARDREGELS, plus: { MDRood: 0 } });
    expect(roodMaal(v('MD'), { kleur: 1 })).toBe(1);
  });
  it('wie alleen helpt, vervangt geen ambulance en telt niet mee voor drukte en dekking', () => {
    for (const t of LOS) {
      expect(rollenVan(v(t)), t).toEqual([]);
      expect(patPlek(v(t)), t).toBe(0);
      expect(isMotor(v(t)), t).toBe(false);
      expect(magGratis(UITVOERING[t].rol, t), t).toBe(false);
    }
    expect(wagenEis('RR', 'GG')).toMatchObject({ bemand: 2, met: 1, spec: 'groot' });
    expect(wagenEis('RR', 'NT').spec).toBeUndefined();
    const am = (l: Vast[]): number =>
      drukteVoor(l, 'normaal')
        .filter((x) => x.cat === 'am')
        .reduce((n, x) => n + x.aantal, 0);
    expect(am([amb, v('GG'), v('NT')])).toBe(am([amb]));
    const { s } = goedeSpeler('ketting', R, {
      kamer: { ...STANDAARD, id: 'proef', eenheden: [...STANDAARD.eenheden, ...LOS.map((t) => v(t))] },
    });
    expect(bronnen(s, 'am', false).some((x) => x.type === 'GG' || x.type === 'NT')).toBe(false);
  });
  it('helpen alleen de patiënten, en pas met een ambulance erbij', () => {
    const veel = melding('ketting'),
      brand = melding('hotelgang');
    expect(gewondMaal(veel, [v('GG'), v('NT')])).toBe(1);
    expect(gewondMaal(veel, [amb, v('GG'), v('GG', 2)])).toBeCloseTo(0.8);
    expect(gewondMaal(veel, [amb, v('GG'), v('NT')])).toBeCloseTo(0.72);
    expect(steunMaal(veel, [amb, v('NT')])).toBe(1);
    expect(gewondMaal(brand, [amb, v('NT')])).toBeCloseTo(0.9);
    expect(steunMaal(brand, [amb, v('NT')])).toBe(1);
    expect(steunt(melding('reanimatie'), [], v('NT'), [amb, amb])).toBe(false);
  });
  it('in een dienst zijn patiënten eerder geholpen, zonder strafpunt of kosten', () => {
    zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, aan: false }, plus: { meeKans: 0 } });
    const kamer: Kamer = {
        ...STANDAARD,
        id: 'proef',
        eenheden: [...STANDAARD.eenheden, ...LOS.map((t) => v(t))],
      },
      speel = (ids: string[], m = 'ketting') => {
        const { s, i } = goedeSpeler(m, R, { kamer, bij: ids });
        expect(i.status).toBe('gesloten');
        return { i, klaar: s.patienten.map((p) => p.klaar ?? 0), over: teVeel(s, s.zaken[i.zaak], melding(m), []) };
      },
      ids = ['GGB 07-71', 'NHT 07-71'],
      zonder = speel([]),
      met = speel(ids);
    for (const id of ids) expect(met.i.terplaatse[id], id).toBeDefined();
    expect(met.klaar.filter(Boolean)).toHaveLength(2);
    met.klaar.forEach((x, n) => x && expect(x).toBeLessThan(zonder.klaar[n]));
    expect(met.i.overbodig).toBe(zonder.i.overbodig);
    expect(met.over).toEqual(zonder.over);
    // Bij een reanimatie hebben ze niets te doen.
    expect(speel(['NHT 07-71'], 'reanimatie').i.overbodig).toBeGreaterThan(speel([], 'reanimatie').i.overbodig);
  });
});
