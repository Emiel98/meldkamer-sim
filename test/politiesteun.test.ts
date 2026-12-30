import { afterEach, describe, expect, it } from 'vitest';
import { type Vast, VLOOT } from '../src/spel/eenheden';
import { STANDAARD, type Kamer } from '../src/spel/kamer';
import { wagenEis } from '../src/spel/korps';
import { celPlek, rollenVan } from '../src/spel/meenemen';
import { melding } from '../src/spel/meldingen';
import { magGratis, STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { teVeel } from '../src/spel/sim/cijfer';
import { steunMaal, steunt } from '../src/spel/steun';
import { opTerrein, UITVOERING, type Uitvoering } from '../src/spel/uitvoering';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
afterEach(() => zetRegels(null));
const v = (type: Uitvoering, n = 1): Vast => ({
  id: `${UITVOERING[type].kort} 24-7${n}`,
  dienst: 'po',
  rol: UITVOERING[type].rol,
  type,
  naam: UITVOERING[type].naam,
  thuis: 'post-arnhem',
  uitruk: 30,
});
const een = (rol: string): Vast => VLOOT.find((x) => x.rol === rol)!;
const nh = een('NH'),
  me = een('ME'),
  at = een('AT'),
  LOS = ['MC', 'AC', 'AM', 'AO', 'VA'] as const;

describe('steunvoertuigen van de politie', () => {
  it('vervangen nooit een echt team, nemen niemand mee en zijn niet gratis', () => {
    for (const t of LOS) {
      expect(rollenVan(v(t)), t).toEqual([]);
      expect(celPlek(v(t)), t).toBe(0);
      expect(magGratis(UITVOERING[t].rol, t), t).toBe(false);
    }
    expect(wagenEis('ME', 'MC')).toMatchObject({ bemand: 2, met: 1, spec: 'ovdp' });
    expect(wagenEis('AT', 'AO')).toMatchObject({ bemand: 1, met: 1, spec: 'at' });
    expect(wagenEis('ME', 'VA')).toMatchObject({ bemand: 2, met: 1, spec: 'verkeer' });
  });
  it('de biketeambus en de terreinwagen zijn gewone noodhulp', () => {
    for (const t of ['BT', 'TW'] as const) {
      expect(rollenVan(v(t)), t).toEqual(['NH']);
      expect(celPlek(v(t)), t).toBe(1);
      expect(wagenEis('NH', t).spec, t).toBeUndefined();
    }
    expect([opTerrein(v('TW')), opTerrein(v('BT'))]).toEqual([true, false]);
  });
  it('helpen pas als het team er is', () => {
    const rel = melding('strandrel'),
      wapen = melding('schuurschutter'),
      botsing = melding('ketting');
    expect(steunMaal(rel, [nh, v('MC')])).toBe(1);
    expect(steunMaal(rel, [nh, me, v('MC')])).toBeCloseTo(0.9);
    expect(steunMaal(wapen, [nh, v('AC'), v('AM')])).toBe(1);
    expect(steunMaal(wapen, [nh, at, v('AC'), v('AM'), v('AO'), v('AO', 2)])).toBeCloseTo(0.9 * 0.9 * 0.95);
    expect(steunMaal(botsing, [v('VA')])).toBe(1);
    expect(steunMaal(botsing, [nh, v('VA')])).toBeCloseTo(0.9);
    // Een ME-voertuig helpt een arrestatieteam niet, en andersom.
    expect(steunMaal(wapen, [nh, at, v('MC')])).toBe(1);
  });
  it('een biketeam vindt een vermiste eerder, samen met een andere auto', () => {
    const zoek = melding('paddenfoto');
    expect(zoek.soort[0]).toBe('vermist');
    expect(steunMaal(zoek, [v('BT'), v('BT', 2)])).toBe(1);
    expect(steunMaal(zoek, [nh, v('BT')])).toBeCloseTo(0.9);
    expect(steunMaal(melding('strandrel'), [nh, v('BT')])).toBe(1);
  });
  it('zijn welkom waar hun team ook heen gaat, ook als ze er eerder zijn', () => {
    const inval = melding('schuurschutter'),
      ruzie = melding('groepnieuw');
    expect(steunt(inval, [], v('AC'))).toBe(true);
    expect(steunt(ruzie, [], v('AC'))).toBe(false);
    expect(steunt(ruzie, [], v('AC'), [v('AC'), at])).toBe(true);
    expect(steunt(melding('reanimatie'), [], v('AC'), [at])).toBe(false);
    expect(steunt(melding('hangarbrand'), [], v('MC'), [me])).toBe(false);
  });
  it('in een dienst is de inzet eerder klaar, zonder strafpunt of kosten', () => {
    zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, aan: false }, plus: { meeKans: 0 } });
    const kamer: Kamer = {
        ...STANDAARD,
        id: 'proef',
        eenheden: [...STANDAARD.eenheden, ...LOS.map((t) => v(t))],
      },
      speel = (m: string, ids: string[]) => {
        const { s, i } = goedeSpeler(m, R, { kamer, bij: ids });
        expect(i.status, m).toBe('gesloten');
        return { i, duur: (i.klaarOp ?? 0) - i.compleet!, over: teVeel(s, s.zaken[i.zaak], melding(m), []) };
      };
    for (const [m, ids] of [
      ['strandrel', ['MEC 24-71']],
      ['schuurschutter', ['ATC 24-71', 'ATM 24-71', 'ATO 24-71']],
      ['ketting', ['VOA 24-71']],
    ] as [string, string[]][]) {
      const zonder = speel(m, []),
        met = speel(m, ids);
      for (const id of ids) expect(met.i.terplaatse[id], id).toBeDefined();
      expect(met.duur, m).toBeLessThan(zonder.duur);
      expect(met.i.overbodig, m).toBe(zonder.i.overbodig);
      expect(met.over, m).toEqual(zonder.over);
    }
  });
});
