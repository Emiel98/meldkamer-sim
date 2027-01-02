import { afterEach, describe, expect, it } from 'vitest';
import { type Vast, VLOOT, vliegt } from '../src/spel/eenheden';
import { STANDAARD, type Kamer } from '../src/spel/kamer';
import { kanHang, kanLanden, lesMist, magOp, platformOp, solliciteert, wagenEis } from '../src/spel/korps';
import { rollenVan } from '../src/spel/meenemen';
import { melding } from '../src/spel/meldingen';
import { magGratis, STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { steunMaal, steunt } from '../src/spel/steun';
import { liters } from '../src/spel/tank';
import { UITVOERING, type Uitvoering } from '../src/spel/uitvoering';
import { waterMaal } from '../src/spel/water';
import type { Zaak } from '../src/spel/sim/types';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
afterEach(() => zetRegels(null));
const v = (type: Uitvoering, n = 1): Vast => ({
    id: `${UITVOERING[type].kort} 30-7${n}`,
    dienst: 'br',
    rol: UITVOERING[type].rol,
    type,
    naam: UITVOERING[type].naam,
    thuis: 'post-arnhem',
    uitruk: 60,
  }),
  LOS = ['LN', 'HC', 'NV', 'BL'] as const,
  ts = VLOOT.filter((x) => x.rol === 'TS'),
  heide = melding('heidevuur');

describe('hulp bij een natuurbrand', () => {
  it('vervangt geen ander voertuig, is niet gratis en vraagt een opleiding die je zelf geeft', () => {
    for (const t of [...LOS, 'BN'] as const) expect(rollenVan(v(t)), t).toEqual([]);
    for (const t of LOS) expect(magGratis('HV', t), t).toBe(false);
    expect(wagenEis('HV', 'HC')).toMatchObject({ bemand: 4, met: 2, spec: 'natuur' });
    expect(wagenEis('HV', 'NV').spec).toBeUndefined();
    expect([solliciteert('natuur'), solliciteert('blus')]).toEqual([false, false]);
    expect(lesMist({ d: 'br', spec: [], xp: 0 }, 'blus')).toContain('rang');
  });
  it('maakt alleen een natuurbrand sneller klaar, vanaf twee brandweervoertuigen', () => {
    expect(steunMaal(heide, [ts[0], v('HC')])).toBe(1);
    expect(steunMaal(heide, [ts[0], ts[1], v('HC'), v('HC', 2)])).toBeCloseTo(0.85);
    // De vrachtwagen en de haakarmbak doen hetzelfde.
    expect(steunMaal(heide, [ts[0], ts[1], v('NV'), v('BN')])).toBeCloseTo(0.9);
    expect(steunt(heide, [v('NV')], v('BN'))).toBe(false);
    expect(steunt(melding('hangarbrand'), [], v('HC'))).toBe(false);
  });
  it('de blushelikopter vliegt, brengt water en heeft een platform nodig', () => {
    const w = { rol: 'HV', type: 'BL' } as const;
    expect([vliegt(w), vliegt({ rol: 'HV', type: 'NV' }), vliegt('HV'), vliegt('HEP')]).toEqual([
      true,
      false,
      false,
      true,
    ]);
    expect([magOp(w, 'br'), magOp(w, 'po'), magOp(w, 'he')]).toEqual([true, false, false]);
    expect([kanLanden({}, w, 'x'), kanLanden({ platform: ['x'] }, w, 'x')]).toEqual([false, true]);
    expect(kanLanden({}, { rol: 'HV' }, 'x')).toBe(true);
    expect([platformOp('br'), platformOp('am')]).toEqual([true, false]);
    expect(kanHang(w, 'MS')).toBe(false);
    expect(liters(v('BL'))).toBe(7500);
    const z = {} as Zaak;
    expect(waterMaal(z, heide, [ts[0], v('BL')])).toBeLessThan(waterMaal(z, heide, [ts[0]]));
  });
  it('in een dienst is de brand eerder klaar, zonder strafpunt', () => {
    zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, aan: false }, plus: { meeKans: 0 } });
    const kamer: Kamer = {
        ...STANDAARD,
        id: 'proef',
        eenheden: [...STANDAARD.eenheden, ...LOS.map((t) => v(t))],
      },
      speel = (ids: string[]) => {
        const { i } = goedeSpeler('heidevuur', R, { kamer, bij: ids });
        expect(i.status).toBe('gesloten');
        return i;
      },
      zonder = speel([]),
      met = speel(LOS.map((t) => v(t).id));
    for (const t of LOS) expect(met.terplaatse[v(t).id], t).toBeDefined();
    expect(met.overbodig).toBe(zonder.overbodig);
  });
});
