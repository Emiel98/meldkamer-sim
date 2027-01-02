import { afterEach, describe, expect, it } from 'vitest';
import { bureaus } from '../src/spel/gebied';
import { keurPlus, PLUSKEYS, PLUSVELDEN, STANDAARDPLUS } from '../src/spel/plus';
import { doeRegels, plus, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { nieuwSpel, vrijeCellen, type Spel } from '../src/spel/sim';
import { bureauVoor, inCel } from '../src/spel/sim/cel';
import { betrouwbaar } from '../src/spel/sync';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
const zet = (p: Record<string, number>): void => zetRegels({ ...STANDAARDREGELS, plus: p });
const spel = (): Spel => nieuwSpel({ duur: 99999, drukte: 'rustig' }, 3);
afterEach(() => zetRegels(null));

describe('cellen op het bureau', () => {
  it('telt eigen verdachten en laat ze na een tijd weer gaan', () => {
    zet({ celVol: 0, celAantal: 2, celEigen: 60 });
    const s = spel(),
      b = bureaus()[0].id;
    expect(vrijeCellen(s, b)).toBe(2);
    inCel(s, b, { id: 'P1' } as never);
    inCel(s, b, { id: 'P2' } as never);
    expect(vrijeCellen(s, b)).toBe(0);
    expect(betrouwbaar(s)).toBe(true);
    s.tijd += 3601;
    expect(vrijeCellen(s, b)).toBe(2);
  });
  it('kiest een ander bureau als het dichtstbijzijnde vol zit', () => {
    zet({ celVol: 0, celAantal: 1 });
    const s = spel(),
      eerst = bureaus()[0];
    expect(bureauVoor(s, eerst.ll).kies!.id).toBe(eerst.id);
    inCel(s, eerst.id, { id: 'P1' } as never);
    const k = bureauVoor(s, eerst.ll);
    expect(k.kies!.id).not.toBe(eerst.id);
    expect(k.dichtst!.id).toBe(eerst.id);
    for (const b of bureaus()) inCel(s, b.id, { id: 'P2' } as never);
    expect(bureauVoor(s, eerst.ll)).toMatchObject({ kies: { id: eerst.id }, vol: true });
  });
  it('is gemiddeld zo vol als het beheer instelt, en verspringt niet vanzelf', () => {
    zet({ celVol: 50, celAantal: 10 });
    const s = spel();
    let som = 0,
      n = 0;
    for (s.tijd = 0; s.tijd < 200 * 3600; s.tijd += 1800)
      for (const b of bureaus()) {
        som += vrijeCellen(s, b.id);
        n++;
        expect(vrijeCellen(s, b.id)).toBe(vrijeCellen(s, b.id));
      }
    expect(som / n).toBeGreaterThan(4.3);
    expect(som / n).toBeLessThan(5.7);
  });
  it('laat een aanhouding ook goed aflopen als alles vol zit, of als het uit staat', () => {
    for (const p of [{ celVol: 95, celAantal: 1 }, { celAan: 0 }, { celVol: 0 }] as Record<string, number>[]) {
      zet(p);
      const { s, i } = goedeSpeler('winkeldief', R);
      expect(i.status).toBe('gesloten');
      const v = Object.values(s.zaken).filter((z) => z.vervolg);
      expect(v.length).toBeGreaterThan(0);
      if (p.celAan === 0) expect(vrijeCellen(s, bureaus()[0].id)).toBe(Infinity);
    }
  });
});

describe('extra onderdelen in het beheer', () => {
  it('bewaart alleen wat afwijkt en keurt de grenzen', () => {
    expect(keurPlus({ celAantal: '4', celVol: 60 })).toEqual({ celVol: 60 });
    expect(keurPlus({ celAantal: 0 })).toHaveProperty('fout');
    expect(keurPlus({ celAantal: 'veel' })).toHaveProperty('fout');
    expect(keurPlus({ onzin: 3 })).toEqual({});
    expect(keurPlus(null)).toHaveProperty('fout');
    for (const k of PLUSKEYS) {
      const q = PLUSVELDEN[k];
      expect(q.gewoon >= q.min && q.gewoon <= q.max, k).toBe(true);
    }
  });
  it('schrijft een wijziging in het logboek en zet hem ook weer terug', () => {
    const doe = (oud: typeof STANDAARDREGELS, p: unknown) =>
        doeRegels(oud, { d: 'plus', plus: p }, {} as never, {} as never, 1, 'x'),
      a = doe(STANDAARDREGELS, { celVol: 60, celAan: 0 });
    expect(a).toMatchObject({ r: { plus: { celVol: 60, celAan: 0 } } });
    expect('wat' in a && a.wat).toContain('cellen kunnen vol raken uit');
    if (!('r' in a)) return;
    zetRegels(a.r);
    expect(plus()).toEqual({ ...STANDAARDPLUS, celVol: 60, celAan: 0 });
    const b = doe(a.r, { celVol: 50, celAan: 1 });
    expect('r' in b && b.r.plus).toBeUndefined();
    expect(doe(STANDAARDREGELS, { celVol: 50 })).toHaveProperty('fout');
  });
});
