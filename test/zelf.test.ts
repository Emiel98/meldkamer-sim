import { EXTERNEN } from '../src/spel/zorg';
import { describe, expect, it } from 'vitest';
import { filterIncidenten, GEENFILTER } from '../src/spel/incidentfilter';
import { salaris } from '../src/spel/korps';
import type { Routes } from '../src/spel/route';
import { doe, eenheid, gesprekNu, incidentNu, nieuwSpel, stap, type Actie, type Spel, zaakVan } from '../src/spel/sim';

const R: Routes = () => null;
const loop = (s: Spel, sec: number, klaar: () => boolean = () => false): void => {
  for (let t = 0; t < sec && !klaar(); t += 5) {
    stap(s, 5, R);
    for (const e of s.eenheden) if (e.sa) doe(s, { d: 'kom', eenheid: e.id }, R);
    for (const e of s.eenheden)
      if (e.mislukt && e.incident) doe(s, { d: 'opnieuw', incident: e.incident, eenheid: e.id }, R);
  }
};
const dienst = (): Spel => {
  const s = nieuwSpel({ duur: 99999, drukte: 'rustig', opties: { spraak: false, pager: false, uitmelden: false } }, 5);
  s.rooster = [];
  s.gepland = 1e9;
  return s;
};
const nieuw = (s: Spel, plek = 'elst-valburg') => {
  doe(s, { d: 'nieuw', veld: { plek, soort: 'overlast', prio: 3 } }, R);
  return incidentNu(s)!;
};
const stuur = (s: Spel, incident: string): void => {
  doe(s, { d: 'voorstel', incident }, R);
  doe(s, { d: 'alarmeer', incident }, R);
};

describe('zelf een incident maken', () => {
  it('kan niet zonder plek', () => {
    const s = dienst();
    doe(s, { d: 'nieuw', veld: { soort: 'overlast' } }, R);
    expect(s.incidenten).toHaveLength(0);
  });
  it('loopt vanzelf af, zonder cijfer en zonder salaris', () => {
    const s = dienst(),
      i = nieuw(s);
    stuur(s, i.id);
    const e = eenheid(s, i.ingezet[0]);
    loop(s, 7200, () => i.status === 'afgehandeld');
    expect(i.status).toBe('afgehandeld');
    expect(e.incident).toBeUndefined();
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(i.status).toBe('gesloten');
    expect(s.cijfers).toHaveLength(0);
    expect(salaris('zelf', 10)).toBe(0);
  });
  it('een ander adres geldt ook voor wie al rijdt', () => {
    const s = dienst(),
      i = nieuw(s);
    stuur(s, i.id);
    doe(s, { d: 'form', incident: i.id, veld: { plek: 'huissen-lang' } }, R);
    loop(s, 7200, () => i.status === 'afgehandeld');
    expect(i.status).toBe('afgehandeld');
    expect(s.porto.map((p) => p.tekst).join()).not.toMatch(/Klopt het adres/);
  });
  it('gaat nergens op stuk, wat je er ook mee doet', () => {
    const s = dienst(),
      i = nieuw(s),
      id = i.id,
      l: Actie[] = [
        { d: 'schaal', incident: id, x: 2 },
        { d: 'grip', incident: id, x: 1 },
        { d: 'waarschuw', incident: id, soort: 'burgernet' },
        { d: 'waarschuw', incident: id, soort: 'nl' },
        { d: 'aed', incident: id },
        { d: 'ugs', incident: id, aan: true },
        { d: 'ugs', incident: id, aan: false },
        { d: 'staak', incident: id },
        { d: 'terugbel', incident: id },
        ...EXTERNEN.flatMap((wie): Actie[] => [{ d: 'bel', wie, incident: id }, { d: 'geefdoor' }, { d: 'ophangen' }]),
        { d: 'geefdoor' },
        { d: 'ophangen' },
      ];
    stuur(s, id);
    for (const a of l) {
      doe(s, a, R);
      loop(s, 30);
    }
    for (const wat of ['zien', 'gewonden', 'sitrep', 'terugzet'] as const) {
      for (const e of i.eenheden) doe(s, { d: 'opdracht', eenheid: e, wat }, R);
      loop(s, 600);
    }
    doe(s, { d: 'sluit', incident: id }, R);
    expect(s.cijfers).toHaveLength(0);
    for (const e of s.eenheden) expect(e.incident).toBeUndefined();
  });
  it.each([0, 3000])('koppel je er een gesprek aan, dan gaat het over die melding (na %i seconden)', (wacht) => {
    const s = dienst();
    s.rooster = [{ t: 1, m: 'winkeldief', w: 0 }];
    loop(s, 10);
    const b = s.gesprekken.find((g) => g.status === 'belt')!,
      { w, m } = zaakVan(s, b.zaak),
      i = nieuw(s, w.plek),
      oud = i.zaak;
    stuur(s, i.id);
    if (wacht) loop(s, wacht, () => i.eenheden.some((e) => eenheid(s, e).status === 'TP'));
    doe(s, { d: 'neemop', id: b.id }, R);
    expect(gesprekNu(s)!.zaak).toBe(b.zaak);
    doe(s, { d: 'koppel', incident: i.id }, R);
    expect(i.zaak).toBe(b.zaak);
    expect(s.zaken[oud]).toBeUndefined();
    doe(s, { d: 'form', incident: i.id, veld: { soort: m.soort[0], prio: m.prio } }, R);
    doe(s, { d: 'ophangen' }, R);
    loop(s, 9000, () => i.status === 'afgehandeld');
    expect(i.status).toBe('afgehandeld');
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers).toHaveLength(1);
  });
});

describe('alle incidenten terugzien', () => {
  it('zoekt op woorden, stand en dienst, de nieuwste eerst', () => {
    const s = dienst(),
      a = nieuw(s);
    s.tijd += 60;
    const b = nieuw(s, 'huissen-lang');
    doe(s, { d: 'sluit', incident: a.id }, R);
    const ids = (f: object) => filterIncidenten(s, { ...GEENFILTER, ...f }).map((i) => i.id);
    expect(ids({})).toEqual([b.id, a.id]);
    expect(ids({ stand: 'open' })).toEqual([b.id]);
    expect(ids({ stand: 'gesloten' })).toEqual([a.id]);
    expect(ids({ tekst: 'overlast huissen' })).toEqual([b.id]);
    expect(ids({ dienst: 'br' })).toEqual([]);
    expect(ids({ dienst: 'po' })).toHaveLength(2);
  });
});
