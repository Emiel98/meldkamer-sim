import { describe, expect, it } from 'vitest';
import { MELDINGEN } from '../src/spel/meldingen';
import type { Routes } from '../src/spel/route';
import { doe, gesprekNu, incidentNu, nieuwSpel, stap, zaakVan, type Spel } from '../src/spel/sim';
import { STAPPEN, stapNu } from '../src/spel/stappen';

const R: Routes = () => null;
const loop = (s: Spel, t: number): void => {
  for (let k = 0; k < t; k++) stap(s, 1, R);
};
function alleen(m: string): Spel {
  const s = nieuwSpel({ duur: 99999, drukte: 'rustig', opties: { spraak: false, pager: false, uitmelden: false } }, 5);
  s.rooster = [{ t: 1, m, w: 0 }];
  s.gepland = 1e9;
  return s;
}

describe('stappenbalk', () => {
  it('volgt een melding van opnemen tot afronden', () => {
    const s = alleen('hart');
    expect(stapNu(s).nr).toBe(0);
    loop(s, 4);
    expect(STAPPEN[stapNu(s).nr - 1]).toBe('Opnemen');
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    expect(STAPPEN[stapNu(s).nr - 1]).toBe('Vragen');
    doe(s, { d: 'vraag', id: 'adres' }, R);
    loop(s, 3);
    expect(STAPPEN[stapNu(s).nr - 1]).toBe('Vragen');
    doe(s, { d: 'vraag', id: 'gebeurd' }, R);
    loop(s, 3);
    expect(STAPPEN[stapNu(s).nr - 1]).toBe('Incident maken');
    const { w } = zaakVan(s, gesprekNu(s)!.zaak);
    doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: 'hart', prio: 1 } }, R);
    doe(s, { d: 'maak' }, R);
    expect(STAPPEN[stapNu(s).nr - 1]).toBe('Hulp sturen');
    const i = incidentNu(s)!;
    doe(s, { d: 'voorstel', incident: i.id }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    expect(STAPPEN[stapNu(s).nr - 1]).toBe('Afronden');
    doe(s, { d: 'ophangen' }, R);
    for (let k = 0; k < 9000 && i.status !== 'afgehandeld'; k++) {
      stap(s, 1, R);
      for (const p of s.porto) if (p.vraag && p.antwoord === undefined) doe(s, { d: 'porto', id: p.id }, R);
    }
    expect(i.status).toBe('afgehandeld');
    expect(stapNu(s)).toMatchObject({ nr: 5, scherm: 2 });
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(stapNu(s).nr).toBe(0);
  });
  it('verklapt niets: bij elke beller zie je na dezelfde keuzes precies hetzelfde', () => {
    const gezien = new Set<string>();
    // Een beller in paniek zegt nog niets bruikbaars, dus dan blijf je langer bij Vragen. Die krijg je in de proeftijd niet.
    for (const m of MELDINGEN.filter((x) => !x.lastig?.kalmeer)) {
      const s = alleen(m.id);
      loop(s, 4);
      const g = s.gesprekken[0];
      if (!g || g.lijn === 'oms') continue;
      const l = [stapNu(s)];
      doe(s, { d: 'neemop', id: g.id }, R);
      l.push(stapNu(s));
      for (const v of ['naam', 'waarmee', 'gebeurd', 'adres']) {
        doe(s, { d: 'vraag', id: v }, R);
        loop(s, 4);
        l.push(stapNu(s));
      }
      gezien.add(JSON.stringify(l));
    }
    expect([...gezien]).toHaveLength(1);
  }, 60_000);
  it('ook een verkeerde soort verandert de balk niet', () => {
    const na = (soort: 'hart' | 'dier'): string => {
      const s = alleen('hart');
      loop(s, 4);
      doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
      const { w } = zaakVan(s, gesprekNu(s)!.zaak);
      doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort, prio: 3 } }, R);
      doe(s, { d: 'maak' }, R);
      return JSON.stringify(stapNu(s));
    };
    expect(na('hart')).toBe(na('dier'));
  });
});
