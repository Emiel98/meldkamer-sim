import { afterEach, describe, expect, it } from 'vitest';
import { vast, type Rol } from '../src/spel/eenheden';
import { inzetregel } from '../src/spel/inzetlijst';
import { STANDAARD, type Kamer } from '../src/spel/kamer';
import { melding, MELDINGEN } from '../src/spel/meldingen';
import { STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { liters, literSom } from '../src/spel/tank';
import { waterMaal, waterNodig, waterWagens } from '../src/spel/water';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
const zet = (plus: Record<string, number> = {}): void =>
  zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, aan: false }, plus });
afterEach(() => zetRegels(null));
const groot = MELDINGEN.filter((m) => waterWagens(m, m.groot?.schaal ?? 0) > 0);

describe('water bij grote branden', () => {
  it('kent de liters per voertuig, en het beheer kan ze veranderen', () => {
    expect([liters('TS'), liters('WT'), liters('AMB')]).toEqual([2000, 12000, 0]);
    zet({ waterTS: 3000 });
    expect(literSom(['TS', 'TS', 'NH'])).toBe(6000);
  });
  it('laat het beheer water in elk brandweervoertuig zetten, en telt dat mee', () => {
    const rollen: Rol[] = ['HW', 'HV', 'WO', 'OVD'];
    for (const rol of rollen) expect(liters(rol), rol).toBe(0);
    zet({ waterHW: 500, waterHV: 1500, waterWO: 300, waterOVD: 100 });
    expect(rollen.map(liters)).toEqual([500, 1500, 300, 100]);
    expect(literSom(['TS', ...rollen])).toBe(4400);
    // Met genoeg water in de wagens die er al horen, hoeft er geen watertankwagen bij.
    const m = melding('bandenopslag');
    expect(waterWagens(m, 3)).toBeGreaterThan(0);
    zet({ waterTS: 20000 });
    expect(waterWagens(m, 3)).toBe(0);
  });
  it('vraagt alleen water bij een grote brand of natuurbrand', () => {
    expect(groot.length).toBeGreaterThan(8);
    expect(waterNodig(melding('container'), 0)).toBe(0);
    expect(waterNodig(melding('bandenopslag'), 1)).toBe(4000);
    expect(waterNodig(melding('bandenopslag'), 3)).toBe(16000);
    expect(waterNodig(melding('rietpolder'), 0)).toBe(6000);
    // Een groot ongeval is geen brand.
    for (const m of MELDINGEN)
      if (m.groot && !m.soort[0].startsWith('brand') && !['schuur', 'vreugdevuur'].includes(m.soort[0]))
        expect(waterNodig(m, 3), m.id).toBe(0);
    zet({ waterAan: 0 });
    expect(waterNodig(melding('bandenopslag'), 3)).toBe(0);
  });
  it('de ploeg vraagt om een watertankwagen, en met die wagen is er genoeg', () => {
    zet();
    let gevraagd = 0;
    for (const m of groot.filter((_, k) => k % 3 === 0)) {
      const { s, i } = goedeSpeler(m.id, R),
        z = s.zaken[i.zaak];
      expect(i.status, m.id).toBe('gesloten');
      expect(z.water, m.id).toMatchObject({ fase: m.groot?.schaal ?? 0 });
      const er = [...new Set([...i.ingezet, ...z.geweest])].map((x) => vast(x).rol);
      expect(er, m.id).toContain('WT');
      expect(literSom(er), m.id).toBeGreaterThanOrEqual(z.water!.wil);
      expect(s.cijfers[0].cijfer, m.id).toBeGreaterThanOrEqual(7.5);
      const l = s.porto.filter((p) => /liter water en er is .* Graag een watertankwagen\./.test(p.tekst));
      // Alleen de brandweer vraagt om water, ook als de politie er het eerst was.
      for (const p of l) expect(vast(p.eenheid).dienst, m.id).toBe('br');
      for (const p of l) expect(p.tekst, m.id).not.toMatch(/ 0 liter/);
      gevraagd += l.length;
    }
    expect(gevraagd).toBeGreaterThan(0);
  });
  it('te weinig water maakt het blussen langer, genoeg water niet', () => {
    zet();
    const { s, i } = goedeSpeler('bandenopslag', R),
      z = s.zaken[i.zaak],
      m = melding('bandenopslag'),
      ts: Rol[] = ['TS', 'TS', 'TS', 'TS'];
    expect(waterMaal(z, m, ts)).toBeCloseTo(1.5);
    expect(waterMaal(z, m, [])).toBe(2);
    expect(waterMaal(z, m, [...ts, 'WT'])).toBe(1);
    zet({ waterTraag: 0 });
    expect(waterMaal(z, m, [])).toBe(1);
  });
  it('wie geen watertankwagen heeft, krijgt er geen vraag om en geen strafpunt voor', () => {
    zet();
    const kamer: Kamer = { ...STANDAARD, id: 'proef', eenheden: STANDAARD.eenheden.filter((v) => v.rol !== 'WT') },
      { s, i } = goedeSpeler('bandenopslag', R, { kamer });
    expect(i.status).toBe('gesloten');
    expect(s.porto.some((p) => /watertankwagen/.test(p.tekst))).toBe(false);
    expect(s.porto.some((p) => /Het blussen gaat langer duren/.test(p.tekst))).toBe(true);
    expect(s.cijfers[0].beter.join()).not.toMatch(/Watertank/);
  });
  it('staat in de inzetlijst van het beheer', () => {
    const x = inzetregel(melding('bandenopslag'));
    expect(x.hoogst.find((q) => q.rol.includes('WT'))).toMatchObject({ n: 1 });
    expect(x.stappen.filter((q) => q.titel === 'Meer water nodig')).toHaveLength(1);
    zet({ waterAan: 0 });
    expect(inzetregel(melding('bandenopslag')).hoogst.some((q) => q.rol.includes('WT'))).toBe(false);
  });
});
