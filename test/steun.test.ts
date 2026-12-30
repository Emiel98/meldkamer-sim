import { afterEach, describe, expect, it } from 'vitest';
import { type Vast, VLOOT } from '../src/spel/eenheden';
import { STANDAARD, type Kamer } from '../src/spel/kamer';
import { bemanning, eisVan, lessenVoor, solliciteert, wagenEis, type Korps } from '../src/spel/korps';
import { rollenVan } from '../src/spel/meenemen';
import { melding } from '../src/spel/meldingen';
import { keurPlus } from '../src/spel/plus';
import { STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes, wagensoort } from '../src/spel/route';
import { teVeel } from '../src/spel/sim/cijfer';
import { steunMaal, steunt } from '../src/spel/steun';
import { heeftRol, UITVOERING, type Uitvoering, zelfdeWerk } from '../src/spel/uitvoering';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
const zet = (plus: Record<string, number> = {}): void =>
  zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, aan: false }, plus });
afterEach(() => zetRegels(null));
const v = (type: Uitvoering, n = 1): Vast => ({
  id: `${UITVOERING[type].kort} 30-7${n}`,
  dienst: 'br',
  rol: UITVOERING[type].rol,
  type,
  naam: UITVOERING[type].naam,
  thuis: 'post-arnhem',
  uitruk: 60,
});
const ts = VLOOT.filter((x) => x.rol === 'TS'),
  brand = melding('hangarbrand');

describe('voertuigen die een grote inzet helpen', () => {
  it('een adembeschermingsvoertuig en een dienstbus tellen nooit als een ander voertuig', () => {
    for (const t of ['AD', 'DB', 'DI'] as const) {
      expect(rollenVan(v(t)), t).toEqual([]);
      expect(heeftRol(v(t), ['HV']), t).toBe(false);
      expect(wagenEis('HV', t).spec, t).toBeUndefined();
      expect(zelfdeWerk(v(t), { rol: 'HV' }), t).toBe(false);
    }
    expect(rollenVan(v('OB'))).toEqual(['WO']);
    expect(rollenVan(v('HO'))).toEqual(['OVD']);
    expect(rollenVan(v('CO'))).toEqual(['OVD']);
    expect(rollenVan(v('OL'))).toEqual(['OVD']);
    expect(rollenVan(v('VL'))).toEqual([]);
    expect([wagensoort(v('CO')), wagensoort(v('DB')), wagensoort(v('AD'))]).toEqual(['zwaar', 'licht', 'zwaar']);
    expect(wagenEis('OVD', 'CO')).toMatchObject({ bemand: 3, met: 1, spec: 'ovdb' });
  });
  it('het werk gaat sneller vanaf genoeg brandweervoertuigen, en van elke soort telt er één', () => {
    zet();
    expect(steunMaal(brand, [ts[0], v('AD')])).toBe(1);
    expect(steunMaal(brand, [ts[0], ts[1], v('AD')])).toBeCloseTo(0.85);
    expect(steunMaal(brand, [ts[0], ts[1], v('AD'), v('AD', 2)])).toBeCloseTo(0.85);
    expect(steunMaal(brand, [ts[0], ts[1], v('CO')])).toBe(1);
    expect(steunMaal(brand, [ts[0], ts[1], ts[2], v('CO'), v('HO')])).toBeCloseTo(0.9 * 0.95);
    zet({ ADSnel: 40, ADVanaf: 1 });
    expect(steunMaal(brand, [ts[0], v('AD')])).toBeCloseTo(0.6);
  });
  it('de voorlichter telt pas bij een grote inzet, en vraagt een eigen opleiding die niemand al heeft', () => {
    zet();
    const vier = Array.from({ length: 4 }, (_, n) => ({ ...ts[0], id: `TS 30-3${n}` }));
    expect(steunMaal(brand, [...vier.slice(1), v('VL')])).toBe(1);
    expect(steunMaal(brand, [...vier, v('VL')])).toBeCloseTo(0.95);
    expect(steunMaal(brand, [ts[0], ts[1], v('DI'), v('OL')])).toBeCloseTo(0.95 * 0.95);
    expect(wagenEis('HV', 'VL')).toMatchObject({ bemand: 1, met: 1, spec: 'pers' });
    expect(wagenEis('OVD', 'OL')).toMatchObject({ bemand: 1, met: 1, spec: 'ovdb' });
    expect([lessenVoor('br').includes('pers'), lessenVoor('po').includes('pers')]).toEqual([true, false]);
    expect(solliciteert('pers')).toBe(false);
  });
  it('ademlucht past bij brand en gevaarlijke stoffen, en niets past bij een andere dienst', () => {
    expect(steunt(brand, [], v('AD'))).toBe(true);
    expect(steunt(melding('laboratorium'), [], v('AD'))).toBe(true);
    expect(steunt(brand, [v('AD', 2)], v('AD'))).toBe(false);
    expect(steunt(melding('reanimatie'), [], v('AD'))).toBe(false);
    expect(steunt(melding('reanimatie'), [], v('DB'))).toBe(false);
    expect(steunt(brand, [], ts[0])).toBe(false);
  });
  it('het beheer houdt de velden binnen de grens', () => {
    expect(keurPlus({ ADSnel: 20, DBVanaf: 4 })).toMatchObject({ ADSnel: 20, DBVanaf: 4 });
    expect(keurPlus({ ADSnel: 90 })).not.toMatchObject({ ADSnel: 90 });
  });
  it('wie alleen helpt, krijgt pas mensen als de tankautospuit rijdt', () => {
    const k = {
      posten: ['p'],
      wagens: [
        { id: 'DBS 1', rol: 'HV', type: 'DB', post: 'p' },
        { id: 'TS 1', rol: 'TS', post: 'p' },
      ],
      mensen: Array.from({ length: 6 }, (_, i) => ({ id: `m${i}`, d: 'br', post: 'p', spec: [], xp: 0 })),
    } as unknown as Korps;
    const b = bemanning(k);
    expect(b.get('TS 1')!.mensen.length).toBeGreaterThanOrEqual(eisVan(k.wagens[1]).bemand);
    expect(b.get('DBS 1')!.mist).toMatch(/nodig/);
  });
  it('in een dienst is de brand eerder klaar, zonder strafpunt of kosten', () => {
    zet({ meeKans: 0 });
    const kamer: Kamer = {
        ...STANDAARD,
        id: 'proef',
        eenheden: [...STANDAARD.eenheden, v('AD'), v('DB'), v('DB', 2)],
      },
      speel = (ids: string[]) => {
        const { s, i } = goedeSpeler('hangarbrand', R, { kamer, bij: ids });
        expect(i.status).toBe('gesloten');
        return {
          s,
          i,
          duur: (i.klaarOp ?? 0) - i.compleet!,
          over: teVeel(s, s.zaken[i.zaak], brand, []),
        };
      };
    const zonder = speel([]),
      met = speel(['ADB 30-71', 'DBS 30-71']);
    expect(met.i.terplaatse['ADB 30-71']).toBeDefined();
    expect(met.duur).toBeLessThan(zonder.duur * 0.9);
    expect(met.i.overbodig).toBe(zonder.i.overbodig);
    expect(met.over).toEqual(zonder.over);
    expect(met.s.porto.some((p) => p.eenheid === 'ADB 30-71' && /helpen hier mee|staan klaar/.test(p.tekst))).toBe(
      true,
    );
    // Een tweede dienstbus voegt niets toe.
    expect(speel(['DBS 30-71', 'DBS 30-72']).over[1]).toBe(zonder.over[1] + 1);
  });
});
