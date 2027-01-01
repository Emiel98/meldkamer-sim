import { afterEach, describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { groepVan } from '../src/spel/groep';
import { gebruik } from '../src/spel/kamer';
import { KMKAMER } from '../src/spel/kmproef';
import { schat } from '../src/spel/route';
import { doe, nieuwSpel, portoVoor, punten, takenVan, vrij, wieDoet, type Incident, type Spel } from '../src/spel/sim';
import { beginscherm, type Taak } from '../src/spel/taken';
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
  it('begint bij de telefoon als je opneemt, en anders bij de incidenten', () => {
    expect(beginscherm(['bel', 'po'])).toBe(1);
    expect(beginscherm(['am'])).toBe(2);
    expect(beginscherm(['po', 'km', 'br'])).toBe(2);
  });
  it('laat een stroomstoring over aan wie belt, daar hoeft geen voertuig heen', () => {
    const s = begin(['bel'], ['po'], ['km'], ['br'], ['am']);
    doe(s, { d: 'nieuw', veld: { plek: KMKAMER.plekken.at(-1)!.id, soort: 'stroom', prio: 2 } }, R, '1');
    const id = `le${s.incidenten.at(-1)!.id}`;
    expect(['1', '2', '3', '4', '5'].map((w) => punten(s, w).some((p) => p.id === id))).toEqual([
      true,
      false,
      false,
      false,
      false,
    ]);
  });
  it('stuurt alleen eigen voertuigen, en de politie alleen de hare', () => {
    const s = begin(['bel'], ['po'], ['km']),
      grens = maak(s, 'kmgrens'),
      inbraak = maak(s, 'inbraak');
    // Van een grenscontrole hoort alleen de marechaussee iets.
    expect(punten(s, '3').some((p) => p.incident === grens.id)).toBe(true);
    expect(punten(s, '2').some((p) => p.incident === grens.id)).toBe(false);
    doe(s, { d: 'voorstel', incident: grens.id }, R, '2');
    // Politie mag ook, maar stuurt nooit een voertuig van de marechaussee.
    expect(grens.keuze.length).toBeGreaterThan(0);
    expect(grens.keuze.some((x) => isKmar(vast(x)))).toBe(false);
    grens.keuze = [];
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

describe('een voertuig van een ander', () => {
  const samen = () => {
    const s = begin(['bel'], ['po'], ['am']),
      i = maak(s, 'steek'),
      po = s.eenheden.find((e) => groepVan(vast(e.id)) === 'po' && vrij(e))!;
    return { s, i, po };
  };
  it('kan de uitgifte ambulance niet sturen', () => {
    const { s, i, po } = samen();
    doe(s, { d: 'keuze', incident: i.id, eenheid: po.id }, R, '3');
    doe(s, { d: 'alarmeer', incident: i.id }, R, '3');
    doe(s, { d: 'voorpost', eenheid: po.id, plek: KMKAMER.plekken.at(-1)!.id }, R, '3');
    doe(s, { d: 'surveilleer', eenheid: 'po', aan: true }, R, '3');
    doe(s, { d: 'surveilleer', eenheid: po.id, aan: true }, R, '3');
    doe(s, { d: 'opdracht', eenheid: po.id, wat: 'uit' }, R, '3');
    expect(i.keuze).toEqual([]);
    expect(i.ingezet).toEqual([]);
    expect(vrij(po)).toBe(true);
    expect(po.voorpost ?? po.surv).toBeUndefined();
  });
  it('kan hij ook niet terugroepen of naar een volgende melding sturen, de politie wel', () => {
    const { s, i, po } = samen(),
      later = maak(s, 'inbraak');
    doe(s, { d: 'keuze', incident: i.id, eenheid: po.id }, R, '2');
    doe(s, { d: 'alarmeer', incident: i.id }, R, '2');
    expect(i.ingezet).toEqual([po.id]);
    doe(s, { d: 'terugroep', incident: i.id, eenheid: po.id }, R, '3');
    doe(s, { d: 'vrijuit', eenheid: po.id, tekst: 'Jullie kunnen omkeren' }, R, '3');
    expect(po.incident).toBe(i.id);
    doe(s, { d: 'hierna', incident: later.id, eenheid: po.id }, R, '3');
    expect(po.hierna ?? []).toEqual([]);
    doe(s, { d: 'hierna', incident: later.id, eenheid: po.id }, R, '2');
    expect(po.hierna).toHaveLength(1);
    doe(s, { d: 'terugroep', incident: i.id, eenheid: po.id }, R, '2');
    expect(po.incident).not.toBe(i.id);
  });
  it('mag hij wel iets vragen', () => {
    const { s, po } = samen(),
      n = s.porto.length;
    doe(s, { d: 'opdracht', eenheid: po.id, wat: 'positie' }, R, '3');
    expect(s.porto.length).toBeGreaterThan(n);
  });
});
