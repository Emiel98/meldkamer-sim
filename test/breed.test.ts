import { afterEach, describe, expect, it } from 'vitest';
import { keurEigen, maakMelding } from '../src/spel/eigen';
import { ergerVan } from '../src/spel/eigen-erger';
import { opMaat } from '../src/spel/ergermaat';
import { inzetregel } from '../src/spel/inzetlijst';
import { melding, MELDINGEN } from '../src/spel/meldingen';
import { ALERTADVIES } from '../src/spel/omgeving';
import { STANDAARDERGER, STANDAARDREGELS, zetRegels, type ErgerRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { doe, stap } from '../src/spel/sim';
import { isBijztaak } from '../src/spel/meldingen';
import { meldingDienst } from '../src/spel/dienstaan';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b),
  zet = (x: Partial<ErgerRegels>): void => zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, ...x } }),
  BREED = MELDINGEN.filter((m) => m.erger?.some((e) => e.grip || e.alert));
afterEach(() => zetRegels(null));

describe('een melding die de hele omgeving raakt', { timeout: 120_000 }, () => {
  it('elke dienst heeft er een paar, ook met GRIP 3', () => {
    for (const d of ['rw', 'rd', 'df'] as const)
      expect(BREED.filter((m) => meldingDienst(m) === d).length, d).toBeGreaterThanOrEqual(6);
    for (const d of ['po', 'br', 'am'] as const)
      expect(BREED.filter((m) => meldingDienst(m) === d).length, d).toBeGreaterThanOrEqual(2);
    expect(BREED.filter((m) => m.erger!.some((e) => e.grip === 3)).length).toBeGreaterThan(8);
    // Bij elke melding van een bijzondere dienst komen ook gewone diensten.
    for (const m of BREED)
      expect(
        m.erger!.some((e) => e.nodig.some((x) => !x.rol.some(isBijztaak))),
        m.id,
      ).toBe(true);
  });
  it('de eenheid vraagt om alles wat bij de stappen staat, en goed spelen geeft een goed cijfer', () => {
    zet({ kans: 100 });
    for (const m of BREED) {
      const { s, i } = goedeSpeler(m.id, R),
        trap = Math.max(...m.erger!.map((e) => e.grip ?? 0)),
        alert = m.erger!.find((e) => e.alert)?.alert;
      expect(i.status, m.id).toBe('gesloten');
      expect(i.grip ?? 0, m.id).toBe(trap);
      expect(i.alert !== undefined, m.id).toBe(!!alert);
      if (alert) expect(s.zaken[i.zaak].breed!.advies, m.id).toBe(alert);
      expect(s.cijfers[0].cijfer, `${m.id} ${JSON.stringify(s.cijfers[0])}`).toBeGreaterThanOrEqual(7.5);
      expect(i.compleet, `${m.id} alle hulp is er`).toBeDefined();
      expect(s.cijfers[0].verhaal, m.id).not.toBe(m.slecht);
      expect(s.cijfers[0].goed.join(), m.id).toContain(`GRIP ${trap} afgekondigd`);
    }
  });
  it('blijft het klein, dan vraagt niemand erom', () => {
    zet({ kans: 0 });
    for (const m of BREED) {
      const { s, i } = goedeSpeler(m.id, R);
      expect(s.zaken[i.zaak].breed, m.id).toBeUndefined();
      expect([i.grip, i.alert], m.id).toEqual([undefined, undefined]);
    }
  });
  it('wie niets doet, krijgt een lager cijfer, maar het incident loopt wel af', () => {
    zet({ kans: 100 });
    const { s, i } = goedeSpeler('rampbom', R, { stil: true });
    expect(['afgehandeld', 'gesloten']).toContain(i.status);
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.zaken[i.zaak].breed!.trap).toBe(3);
    expect(s.cijfers[0].beter.join()).toMatch(/GRIP 3|niet gewaarschuwd/);
    expect(s.cijfers[0].cijfer).toBeLessThan(7.5);
  });
  it('een lagere GRIP dan gevraagd laat de vraag openstaan', () => {
    zet({ kans: 100 });
    const { s, i } = goedeSpeler('rampbom', R, { stil: true });
    i.status = 'open';
    s.porto.push({
      id: 'x1',
      t: s.tijd,
      eenheid: i.ingezet[0],
      van: 'e',
      tekst: 'Graag GRIP 3.',
      vraag: true,
      incident: i.id,
      soort: 'grip',
      x: 3,
    } as never);
    const p = s.porto.at(-1)!;
    i.grip = undefined;
    doe(s, { d: 'grip', incident: i.id, x: 1 }, R);
    expect(p.antwoord).toBeUndefined();
    doe(s, { d: 'grip', incident: i.id, x: 3 }, R);
    expect(p.antwoord).toBeDefined();
    stap(s, 1, R);
  });
  it('het NL-Alert geeft het advies dat bij het gevaar past', () => {
    zet({ kans: 100 });
    const { s } = goedeSpeler('rampbom', R);
    expect(JSON.stringify(s)).toContain(`NL-Alert verstuurd`);
    expect(JSON.stringify(s)).toContain(ALERTADVIES.weg.tekst);
  });
  it('het beheer ziet het, kan het kiezen, en bij een beetje erger valt het weg', () => {
    const m = melding('rampbom');
    expect(inzetregel(m).stappen.map((x) => x.titel)).toEqual([
      'Wordt erger',
      'GRIP 1',
      'Wordt nog erger, stap 2',
      'NL-Alert',
      'GRIP 3',
    ]);
    expect(opMaat(m, m.erger![1], 'licht')).not.toHaveProperty('grip');
    const stap1 = { tekst: 'Het vuur slaat over.', erbij: [['TS', 2]], na: 90 },
      e = keurEigen({
        id: 'container',
        van: 'container',
        erger: [{ ...stap1, grip: 2, alert: 'rook' }],
      });
    expect('fout' in e).toBe(false);
    if ('fout' in e) return;
    expect(maakMelding(e).erger![0]).toMatchObject({ grip: 2, alert: 'rook' });
    expect(ergerVan(maakMelding(e))[0]).toMatchObject({ grip: 2, alert: 'rook' });
    for (const fout of [{ grip: 4 }, { alert: 'constructor' }])
      expect(keurEigen({ id: 'container', van: 'container', erger: [{ ...stap1, ...fout }] })).toHaveProperty('fout');
  });
});
