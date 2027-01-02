import { afterEach, describe, expect, it } from 'vitest';
import { type Vast, VLOOT } from '../src/spel/eenheden';
import { STANDAARD, type Kamer } from '../src/spel/kamer';
import { BIJZKAMER, proefKamer } from '../src/spel/kmproef';
import { lesMist, solliciteert, wagenEis } from '../src/spel/korps';
import { rollenVan } from '../src/spel/meenemen';
import { isBijz, melding, MELDINGEN, soort } from '../src/spel/meldingen';
import { magGratis, plus, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { nieuwSpel, past } from '../src/spel/sim';
import { steunMaal, steunt } from '../src/spel/steun';
import { liters } from '../src/spel/tank';
import { UITVOERING, UITVOERINGEN, type Uitvoering } from '../src/spel/uitvoering';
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
  met = (...e: Vast[]): Kamer => ({ ...STANDAARD, id: 'proef', eenheden: [...STANDAARD.eenheden, ...e] }),
  ts = VLOOT.filter((x) => x.rol === 'TS'),
  huis = melding('stgasklap');

describe('technische redding en USAR', () => {
  it('elk voertuig doet zijn eigen taak', () => {
    expect(rollenVan(v('TH'))).toEqual(['TS', 'HV', 'ST']);
    expect(rollenVan(v('HS'))).toEqual(['ST']);
    expect(rollenVan(v('UT'))).toEqual(['TS', 'US']);
    expect(rollenVan(v('UV'))).toEqual(['US']);
    for (const t of ['UB', 'UM', 'UQ', 'UH'] as const) expect(rollenVan(v(t)), t).toEqual([]);
    expect([liters(v('TH')), liters(v('UT')), liters(v('UV'))]).toEqual([2000, 2000, 0]);
  });
  it('vraagt eigen opleidingen, die je zelf geeft', () => {
    expect([wagenEis('TS', 'TH').spec, wagenEis('HV', 'UV').spec, wagenEis('HV', 'UH').spec]).toEqual([
      'sth',
      'usar',
      'zoekhond',
    ]);
    for (const s of ['sth', 'usar', 'zoekhond'] as const) expect(solliciteert(s), s).toBe(false);
    expect(lesMist({ d: 'br', spec: [], xp: 99999 }, 'zoekhond')).toContain('puin');
    for (const t of ['TH', 'UT', 'UV', 'UB', 'UM', 'UQ', 'UH'] as const)
      expect(magGratis(UITVOERING[t].rol, t), t).toBe(false);
  });
  it('hond, bus, motor en quad helpen alleen bij een instorting', () => {
    expect(steunMaal(huis, [ts[0], v('UH')])).toBe(1);
    expect(steunMaal(huis, [ts[0], v('UV'), v('UH')])).toBeCloseTo(0.85);
    expect(steunMaal(huis, [ts[0], v('UV'), v('UB'), v('UM'), v('UQ')])).toBeCloseTo(0.9 * 0.95 * 0.95);
    expect(steunt(melding('hangarbrand'), [], v('UH'))).toBe(false);
  });
});

describe('meldingen voor bijzondere voertuigen', () => {
  const l = MELDINGEN.filter(isBijz);
  it('staan bij hun eigen soort en zijn na te spelen', () => {
    expect(l.length).toBeGreaterThanOrEqual(6);
    for (const m of l) {
      expect(soort(m.soort[0]).inzet.length, m.id).toBeGreaterThan(0);
      expect(proefKamer(m), m.id).toBe(BIJZKAMER);
    }
  });
  it('komen alleen bij wie een passend voertuig heeft', () => {
    const komt = (k: Kamer, id: string): boolean => {
      nieuwSpel({ duur: 3600, drukte: 'rustig', kamer: k }, 1);
      return past(melding(id));
    };
    expect(komt(STANDAARD, 'stsleuf')).toBe(false);
    expect(komt(met(v('TH')), 'stsleuf')).toBe(true);
    expect(komt(met(v('UV')), 'stsleuf')).toBe(false);
    expect(komt(met(v('UV')), 'stdek')).toBe(true);
    expect(komt(met(v('TH')), 'stgasklap')).toBe(false);
    expect(komt(met(v('TH'), v('UT')), 'stgasklap')).toBe(true);
    // Een helper alleen is niet genoeg.
    expect(komt(met(v('UH')), 'stdek')).toBe(false);
  });
  it('komen niet als het beheer ze op nul zet', () => {
    const tel = (): number => {
      let n = 0;
      for (let z = 1; z <= 12; z++)
        n += nieuwSpel({ duur: 4 * 3600, drukte: 'druk', kamer: BIJZKAMER }, z).rooster.filter((r) =>
          isBijz(melding(r.m)),
        ).length;
      return n;
    };
    expect(plus().bijzKans).toBe(12);
    expect(tel()).toBeGreaterThan(0);
    zetRegels({ ...STANDAARDREGELS, plus: { bijzKans: 0 } });
    expect(tel()).toBe(0);
  });
  it('lopen goed af met de juiste voertuigen', () => {
    for (const m of l) expect(goedeSpeler(m.id, R).i.status, m.id).toBe('gesloten');
  });
  it('elk voertuig met zo een taak komt ergens van pas', () => {
    const gevraagd = new Set(l.flatMap((m) => m.nodig.flatMap((x) => x.rol)));
    for (const u of UITVOERINGEN) for (const t of UITVOERING[u].taak ?? []) expect(gevraagd.has(t), t).toBe(true);
  });
});
