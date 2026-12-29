import { afterEach, describe, expect, it } from 'vitest';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { doe, incidentNu, nieuwSpel, stap, voortgang, zaakVan } from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b);
describe('voortgang van een melding', () => {
  afterEach(() => zetRegels(null));
  it('loopt van alarm via onderweg en bezig naar klaar, en gaat binnen een stap nooit terug', () => {
    const s = nieuwSpel(
      { duur: 1e6, drukte: 'rustig', opties: { pager: false, spraak: false, uitmelden: false, meldt: 100 } },
      5,
    );
    s.rooster = [{ t: 1, m: 'woningbrand', w: 0 }];
    s.gepland = 1e9;
    for (let t = 0; t < 5; t++) stap(s, 1, R);
    const g = s.gesprekken[0],
      { m, w } = zaakVan(s, g.zaak);
    doe(s, { d: 'neemop', id: g.id }, R);
    doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
    doe(s, { d: 'maak' }, R);
    const i = incidentNu(s)!;
    expect(voortgang(s, i)).toBeNull();
    doe(s, { d: 'voorstel', incident: i.id }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    doe(s, { d: 'ophangen' }, R);
    const gezien = new Set<number>();
    for (let t = 0; t < 12000 && i.status === 'open'; t++) {
      stap(s, 1, R);
      for (const e of s.eenheden) if (e.sa?.length) doe(s, { d: 'kom', eenheid: e.id }, R);
      for (const p of s.porto.filter((x) => x.vraag && x.antwoord === undefined)) {
        if (p.rol) {
          doe(s, { d: 'voorstel', incident: i.id, rol: p.rol }, R);
          doe(s, { d: 'alarmeer', incident: i.id }, R);
        }
        doe(s, { d: 'porto', id: p.id }, R);
      }
      const v = voortgang(s, i);
      if (!v) continue;
      gezien.add(v.stap);
      if (v.deel !== undefined) {
        expect(v.deel).toBeGreaterThanOrEqual(0);
        expect(v.deel).toBeLessThanOrEqual(1);
      }
    }
    expect([...gezien].sort()).toEqual([0, 1, 2, 3]);
    expect(voortgang(s, i)).toEqual({ stap: 3, deel: 1 });
  });
  it('het beheer kan de tijd of de hele balk uitzetten', () => {
    const s = nieuwSpel({ duur: 1e6, drukte: 'rustig' }, 5);
    for (let t = 0; t < 600 && !s.gesprekken.length; t++) stap(s, 1, R);
    const g = s.gesprekken[0],
      { m, w } = zaakVan(s, g.zaak);
    doe(s, { d: 'nieuw', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
    const i = incidentNu(s)!;
    i.zaak = g.zaak;
    Object.assign(i, { ingezet: ['x'], compleet: s.tijd - 60, klaarOp: s.tijd + 60 });
    expect(voortgang(s, i)).toEqual({ stap: 2, deel: 0.5, sec: 60 });
    zetRegels({ ...STANDAARDREGELS, plus: { voortgangTijd: 0 } });
    expect(voortgang(s, i)).toEqual({ stap: 2, deel: 0.5 });
    zetRegels({ ...STANDAARDREGELS, plus: { voortgangAan: 0 } });
    expect(voortgang(s, i)).toBeNull();
  });
});
