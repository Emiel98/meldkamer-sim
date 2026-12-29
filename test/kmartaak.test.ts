import { afterEach, describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { gebruik } from '../src/spel/kamer';
import { KMKAMER } from '../src/spel/kmproef';
import { schat } from '../src/spel/route';
import { doe, nieuwSpel, portoVoor, punten, takenVan, wieDoet, type Incident, type Spel } from '../src/spel/sim';
import type { Taak } from '../src/spel/taken';
import { isKmar } from '../src/spel/uitvoering';

const R = (a: string, b: string) => schat(a, b);
afterEach(() => gebruik());
const begin = (...taken: Taak[][]): Spel => {
  const s = nieuwSpel({ duur: 7200, drukte: 'rustig', opties: { weer: false }, kamer: KMKAMER }, 5);
  taken.forEach((l, n) =>
    doe(s, { d: 'werkplek', wie: String(n + 1), plek: { naam: `Speler ${n + 1}`, rol: '', taken: l, leider: !n } }, R),
  );
  return s;
};
const maak = (s: Spel, soort: 'kmgrens' | 'steek' | 'inbraak'): Incident => {
  doe(s, { d: 'nieuw', veld: { plek: KMKAMER.plekken.at(-1)!.id, soort, prio: 2 } }, R, '1');
  return s.incidenten.at(-1)!;
};

describe('uitgifte marechaussee', () => {
  it('gaat mee met de politie zolang niemand hem kiest', () => {
    const s = begin(['bel'], ['po'], ['br', 'am']);
    expect(takenVan(s, '1')).toEqual(['bel']);
    expect(takenVan(s, '2')).toEqual(['po', 'km']);
    expect(wieDoet(s, 'km')).toEqual(['Speler 2']);
  });
  it('is los te kiezen, en komt terug bij de politie als die speler weggaat', () => {
    const s = begin(['bel'], ['po'], ['km'], ['br'], ['am']);
    expect(['1', '2', '3', '4', '5'].map((w) => takenVan(s, w))).toEqual([['bel'], ['po'], ['km'], ['br'], ['am']]);
    doe(s, { d: 'werkplek', wie: '3' }, R);
    expect(takenVan(s, '2')).toEqual(['po', 'km']);
  });
  it('stuurt alleen eigen voertuigen, en de politie alleen de hare', () => {
    const s = begin(['bel'], ['po'], ['km']),
      grens = maak(s, 'kmgrens'),
      inbraak = maak(s, 'inbraak');
    // Van een grenscontrole hoort alleen de marechaussee iets.
    expect(punten(s, '3').some((p) => p.incident === grens.id)).toBe(true);
    expect(punten(s, '2').some((p) => p.incident === grens.id)).toBe(false);
    doe(s, { d: 'voorstel', incident: grens.id }, R, '2');
    expect(grens.keuze).toEqual([]);
    doe(s, { d: 'voorstel', incident: grens.id }, R, '3');
    expect(grens.keuze).toHaveLength(1);
    expect(isKmar(vast(grens.keuze[0]))).toBe(true);
    doe(s, { d: 'alarmeer', incident: grens.id }, R, '2');
    expect(grens.ingezet).toEqual([]);
    doe(s, { d: 'alarmeer', incident: grens.id }, R, '3');
    expect(grens.ingezet).toHaveLength(1);
    // Ook als de marechaussee dichterbij is, krijgt de politie een voertuig dat zij zelf stuurt.
    for (const e of s.eenheden) if (isKmar(vast(e.id))) e.ll = [...KMKAMER.plekken.at(-1)!.ll];
    doe(s, { d: 'voorstel', incident: inbraak.id }, R, '2');
    expect(inbraak.keuze.length).toBeGreaterThan(0);
    expect(inbraak.keuze.some((x) => isKmar(vast(x)))).toBe(false);
  });
  it('hoort zijn eigen berichten, en die van een ander die om de marechaussee vraagt', () => {
    begin(['bel']);
    expect(portoVoor({ eenheid: 'KM 24-01' }, ['km'])).toBe(true);
    expect(portoVoor({ eenheid: 'KM 24-01' }, ['po'])).toBe(false);
    const po = KMKAMER.eenheden.find((e) => e.dienst === 'po')!.id;
    expect(portoVoor({ eenheid: po }, ['km'])).toBe(false);
    expect(portoVoor({ eenheid: po, rol: ['KM'] }, ['km'])).toBe(true);
  });
});
