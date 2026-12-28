import { afterEach, describe, expect, it } from 'vitest';
import { LEIDING, vast } from '../src/spel/eenheden';
import { melding, MELDINGEN, soort } from '../src/spel/meldingen';
import { STANDAARDREALISME } from '../src/spel/realisme';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { type Spel, tekort } from '../src/spel/sim';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
const altijd = (onverwacht: number): void =>
  zetRegels({ ...STANDAARDREGELS, realisme: { ...STANDAARDREALISME, onverwacht } });
afterEach(() => zetRegels(null));
/** Meldingen waar het gewone voorstel meer stuurt dan er nodig is. */
const RUIM = MELDINGEN.filter((m) => {
  if (m.groot || m.later || m.erger || m.rit || m.jacht || m.cel || m.geen || m.buiten || m.lastig || m.lijn === 'oms')
    return false;
  const inzet = soort(m.soort[0]).inzet.reduce((a, [rol, n]) => a + (LEIDING.includes(rol) ? 0 : n), 0);
  return inzet > m.nodig.reduce((a, x) => a + (x.rol.some((q) => LEIDING.includes(q)) ? 0 : x.n), 0);
});
const zegt = (s: Spel): boolean => s.porto.some((p) => /^Het valt hier mee/.test(p.tekst));

describe('het valt mee', { timeout: 120_000 }, () => {
  it('stuurt alleen terug wie echt niet nodig is, en het loopt goed af', () => {
    altijd(300);
    let keer = 0;
    for (const m of RUIM) {
      const { s, i } = goedeSpeler(m.id, R),
        weg = s.zaken[i.zaak].mee?.wie ?? [];
      expect(i.status, m.id).toBe('gesloten');
      expect(s.cijfers[0].cijfer, `${m.id} ${JSON.stringify(s.cijfers[0])}`).toBeGreaterThanOrEqual(7.5);
      if (!weg.length) continue;
      keer++;
      expect(zegt(s), m.id).toBe(true);
      const er = Object.keys(i.terplaatse);
      expect(
        er.some((x) => weg.includes(x)),
        m.id,
      ).toBe(false);
      expect(
        tekort(
          melding(m.id).nodig,
          er.map((x) => vast(x).rol),
        ),
        m.id,
      ).toEqual([]);
      expect(s.cijfers[0].goed.join(), m.id).toMatch(/teruggestuurd/);
    }
    expect(keer).toBeGreaterThan(5);
  });
  it('terugsturen geeft nooit een lager cijfer dan iedereen laten komen', () => {
    altijd(300);
    for (const m of RUIM.slice(0, 25)) {
      const terug = goedeSpeler(m.id, R).s,
        komen = goedeSpeler(m.id, R, { laatKomen: true }).s;
      expect(komen.cijfers[0].cijfer, m.id).toBeLessThanOrEqual(terug.cijfers[0].cijfer);
    }
  });
  it('gebeurt nooit als het beheer onverwachte gebeurtenissen uitzet', () => {
    altijd(0);
    for (const m of RUIM.slice(0, 25)) expect(zegt(goedeSpeler(m.id, R).s), m.id).toBe(false);
  });
  it('zwijgt bij een melding die nog kan groeien', () => {
    altijd(300);
    for (const m of MELDINGEN.filter((x) => x.groot || x.later).slice(0, 25))
      expect(goedeSpeler(m.id, R).s.zaken[goedeSpeler(m.id, R).i.zaak].mee, m.id).toBeUndefined();
  });
});
