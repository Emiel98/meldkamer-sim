import { describe, expect, it } from 'vitest';
import { doe, eenheid, nieuwSpel, stap, wachtOp, zaakVan, type Incident, type Spel } from '../src/spel/sim';
import { opKleur, standkleur } from '../src/spel/stand';
import { vast } from '../src/spel/eenheden';
import type { Routes } from '../src/spel/route';

const R: Routes = () => null;
const loop = (s: Spel, t: number, tot?: () => boolean): void => {
  for (let k = 0; k < t && !tot?.(); k++) stap(s, 1, R);
};
/** Een dienst met deze meldingen, elk al als incident ingevuld. */
function dienst(...m: [string, string, 1 | 2 | 3][]): { s: Spel; l: Incident[] } {
  const s = nieuwSpel({ duur: 99999, drukte: 'rustig', opties: { spraak: false, pager: false, uitmelden: false } }, 5);
  s.gepland = 1e9;
  for (const [id, soort, prio] of m) {
    s.rooster = [{ t: s.tijd + 1, m: id, w: 0 }];
    loop(s, 4);
    const g = s.gesprekken.find((q) => q.status === 'belt')!;
    doe(s, { d: 'neemop', id: g.id }, R);
    doe(s, { d: 'voor', veld: { plek: zaakVan(s, g.zaak).w.plek, soort: soort as Incident['soort'], prio } }, R);
    doe(s, { d: 'maak' }, R);
    doe(s, { d: 'ophangen' }, R);
  }
  return { s, l: s.incidenten };
}

describe('de kleur van een incident', () => {
  it('loopt van rood naar blauw en is klaar aan het eind', () => {
    const {
      s,
      l: [i],
    } = dienst(['burenruzie', 'overlast', 3]);
    expect(standkleur(s, i)).toBe('rood');
    doe(s, { d: 'voorstel', incident: i.id }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    expect(standkleur(s, i)).toBe('oranje');
    const e = eenheid(s, i.eenheden[0]);
    loop(s, 900, () => e.status === 'AR');
    expect(standkleur(s, i)).toBe('geel');
    loop(s, 5000, () => e.status === 'TP');
    expect(standkleur(s, i)).toBe('blauw');
    loop(s, 20000, () => i.status !== 'open');
    expect(['klaar']).toContain(i.status === 'gesloten' ? 'klaar' : standkleur(s, i));
  });
  it('een mislukte alarmering is weer rood, ook als een ander al rijdt', () => {
    const {
      s,
      l: [i],
    } = dienst(['steek', 'steek', 1]);
    doe(s, { d: 'voorstel', incident: i.id }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    expect(standkleur(s, i)).toBe('oranje');
    eenheid(s, i.eenheden[0]).mislukt = true;
    expect(standkleur(s, i)).toBe('rood');
  });
  it('wie op een bezige eenheid wacht, staat op oranje', () => {
    const {
        s,
        l: [a, b],
      } = dienst(['burenruzie', 'overlast', 3], ['burenruzie', 'overlast', 2]),
      e = s.eenheden.find((x) => vast(x.id).rol === 'NH' && ['VR', 'OP'].includes(x.status))!;
    doe(s, { d: 'keuze', incident: a.id, eenheid: e.id }, R);
    doe(s, { d: 'alarmeer', incident: a.id }, R);
    doe(s, { d: 'hierna', incident: b.id, eenheid: e.id }, R);
    expect(wachtOp(s, b)).toEqual([e]);
    expect(standkleur(s, b)).toBe('oranje');
  });
  it('wat het eerst aandacht nodig heeft, staat bovenaan', () => {
    const {
      s,
      l: [a, b, c],
    } = dienst(['burenruzie', 'overlast', 3], ['steek', 'steek', 1], ['burenruzie', 'overlast', 2]);
    doe(s, { d: 'voorstel', incident: b.id }, R);
    doe(s, { d: 'alarmeer', incident: b.id }, R);
    expect(opKleur(s).map((q) => q.i.id)).toEqual([c.id, a.id, b.id]);
    doe(s, { d: 'sluit', incident: c.id }, R);
    expect(opKleur(s).some((q) => q.i.id === c.id)).toBe(false);
  });
});
