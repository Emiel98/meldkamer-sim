import { describe, expect, it } from 'vitest';
import { inzetNaarTekst, inzetUitTekst, zelfdeVoorstel } from '../src/spel/inzetlink';
import { SOORTEN, type Inzet, type SoortId } from '../src/spel/meldingen';

describe('inzetvoorstellen in een link', () => {
  const alles = Object.fromEntries(
    (Object.keys(SOORTEN) as SoortId[]).filter((k) => SOORTEN[k].inzet.length).map((k) => [k, SOORTEN[k].inzet]),
  ) as Inzet;
  it('komt er precies zo uit als hij erin ging, ook als alles is aangepast', () => {
    const t = inzetNaarTekst(alles);
    expect(inzetUitTekst(t)).toEqual(alles);
    expect(inzetUitTekst(encodeURIComponent(t))).toEqual(alles);
    // Een link moet in een bericht passen en overal heel blijven.
    expect(t.length).toBeLessThan(4000);
    expect(t).toMatch(/^[A-Za-z0-9:;.]+$/);
  });
  it('gooit weg wat niet klopt', () => {
    for (const x of [
      '',
      'x',
      '%',
      'bestaatniet:TS1',
      'brandwoning:',
      'brandwoning:XX3',
      '__proto__:TS1',
      'constructor:TS2',
    ])
      expect(inzetUitTekst(x), x).toBeNull();
    expect(inzetUitTekst('brandwoning:TS2.XX1.TS4;<b>:TS1')).toEqual({ brandwoning: [['TS', 2]] });
    expect(inzetUitTekst('brandwoning:TS99')).toBeNull();
    expect(inzetUitTekst('brandwoning:TS1;'.repeat(100000))).toEqual({ brandwoning: [['TS', 1]] });
  });
  it('vergelijkt zonder op de volgorde te letten', () => {
    expect(
      zelfdeVoorstel(
        [
          ['TS', 1],
          ['HW', 2],
        ],
        [
          ['HW', 2],
          ['TS', 1],
        ],
      ),
    ).toBe(true);
    expect(zelfdeVoorstel([['TS', 1]], [['TS', 2]])).toBe(false);
    expect(zelfdeVoorstel(undefined, [])).toBe(true);
  });
});
