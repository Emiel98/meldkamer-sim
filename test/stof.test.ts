import { afterEach, describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { inzetregel } from '../src/spel/inzetlijst';
import { STANDAARD, type Kamer } from '../src/spel/kamer';
import { melding, MELDINGEN } from '../src/spel/meldingen';
import { STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { metingNodig, SCHUIM, schuimNodig, stofMaal } from '../src/spel/stof';
import { schuim, schuimSom, waterTekst } from '../src/spel/tank';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
const zet = (plus: Record<string, number> = {}): void =>
  zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, aan: false }, plus });
afterEach(() => zetRegels(null));
const stof = MELDINGEN.filter((m) => m.soort[0] === 'stof');

describe('schuim en gevaarlijke stoffen', () => {
  it('kent het schuim per voertuig, en het beheer kan het veranderen', () => {
    const l = [
      { rol: 'SB' },
      { rol: 'SB', type: 'SH' },
      { rol: 'TS', type: 'CK' },
      { rol: 'TS', type: 'CT' },
      { rol: 'TS', type: 'CX' },
      { rol: 'TS', hang: 'SA' },
      'TS',
    ] as const;
    expect(l.map((x) => schuim(x))).toEqual([3000, 8000, 600, 800, 1600, 1000, 0]);
    expect(waterTekst({ rol: 'SB' })).toMatch(/3\.000 liter schuim/);
    zet({ schuimSB: 500, CTSchuim: 0, CXSchuim: 0 });
    expect(schuimSom([...l])).toBe(10100);
  });
  it('zonder schuim of meting duurt het langer, en uit is uit', () => {
    zet();
    const b = melding('hangarbrand'),
      m = melding('laboratorium');
    expect(SCHUIM.every((id) => schuimNodig(melding(id)) === 1000)).toBe(true);
    expect(schuimNodig(melding('container'))).toBe(0);
    expect(stofMaal(b, ['TS'])).toBeCloseTo(1.8);
    expect(stofMaal(b, ['TS', 'SB'])).toBe(1);
    expect(stofMaal(b, [{ rol: 'TS', hang: 'SA' }])).toBe(1);
    expect(stofMaal(m, ['TS'])).toBeCloseTo(1.6);
    expect(stofMaal(m, [{ rol: 'GS', type: 'AG' }])).toBe(1);
    zet({ stofAan: 0 });
    expect([stofMaal(b, []), stofMaal(m, [])]).toEqual([1, 1]);
    expect(metingNodig(m)).toBe(false);
  });
  it('de brandweer vraagt er één keer om, en met hulp loopt het goed af', () => {
    zet();
    let gevraagd = 0;
    for (const m of [...SCHUIM.map(melding), ...stof]) {
      const { s, i } = goedeSpeler(m.id, R),
        z = s.zaken[i.zaak],
        er = [...new Set([...i.ingezet, ...z.geweest])].map((x) => vast(x).rol),
        l = s.porto.filter((p) => /Graag een (schuimblusvoertuig|verkenner)/.test(p.tekst));
      expect(i.status, m.id).toBe('gesloten');
      expect(l.length, m.id).toBeLessThanOrEqual(1);
      for (const p of l) expect(vast(p.eenheid).dienst, m.id).toBe('br');
      if (z.stof) expect(er, m.id).toContain(schuimNodig(m) ? 'SB' : 'GS');
      expect(s.cijfers[0].cijfer, m.id).toBeGreaterThanOrEqual(7.5);
      gevraagd += l.length;
    }
    expect(gevraagd).toBeGreaterThan(3);
  });
  it('wie de voertuigen niet heeft, krijgt er geen vraag om en geen strafpunt voor', () => {
    zet();
    const kamer: Kamer = {
      ...STANDAARD,
      id: 'proef',
      eenheden: STANDAARD.eenheden.filter((v) => v.rol !== 'SB' && v.rol !== 'GS'),
    };
    for (const id of ['hangarbrand', 'laboratorium']) {
      const { s, i } = goedeSpeler(id, R, { kamer });
      expect(i.status, id).toBe('gesloten');
      expect(
        s.porto.some((p) => /Graag een (schuimblus|verkenner)/.test(p.tekst)),
        id,
      ).toBe(false);
      expect(
        s.porto.some((p) => /Dat duurt langer/.test(p.tekst)),
        id,
      ).toBe(true);
      expect(s.cijfers[0].beter.join(), id).not.toMatch(/[Ss]chuim|[Vv]erkenn/);
    }
  });
  it('staat in de inzetlijst van het beheer', () => {
    zet();
    const heeft = (id: string, rol: 'SB' | 'GS'): boolean =>
      inzetregel(melding(id)).hoogst.some((q) => q.rol.includes(rol));
    expect([heeft('hangarbrand', 'SB'), heeft('laboratorium', 'GS'), heeft('container', 'SB')]).toEqual([
      true,
      true,
      false,
    ]);
    zet({ stofAan: 0 });
    expect(heeft('hangarbrand', 'SB')).toBe(false);
  });
});
