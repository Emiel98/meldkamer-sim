import { describe, expect, it } from 'vitest';
import { schat, type Routes } from '../src/spel/route';
import { doe, incidentNu, kanBellen, nieuwSpel, stap, teVertellen, zaakVan, type Spel } from '../src/spel/sim';
import { WIL } from '../src/spel/instantie';

const R: Routes = (a, b) => schat(a, b);
function metBeller(m: string): Spel {
  const s = nieuwSpel(
    { duur: 1e6, drukte: 'rustig', opties: { pager: false, spraak: false, uitmelden: false, meldt: 100 } },
    5,
  );
  s.rooster = [{ t: 1, m, w: 0 }];
  s.gepland = 1e9;
  for (let t = 0; t < 5; t++) stap(s, 1, R);
  const g = s.gesprekken[0],
    { m: x, w } = zaakVan(s, g.zaak);
  doe(s, { d: 'neemop', id: g.id }, R);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: x.soort[0], prio: x.prio } }, R);
  doe(s, { d: 'maak' }, R);
  return s;
}
describe('beller in de wacht', () => {
  it('zet de beller in de wacht, bel een instantie, haal de beller terug en vertel wie er komt', () => {
    const s = metBeller('aanrijding'),
      g = s.gesprekken[0],
      i = incidentNu(s)!;
    expect(teVertellen(s, g)).toEqual([]);
    doe(s, { d: 'wacht' }, R);
    expect(g.status).toBe('wacht');
    expect(g.regels.at(-1)!.t).toContain('Blijf aan de lijn');
    doe(s, { d: 'bel', wie: 'rws', incident: i.id }, R);
    const uit = s.gesprekken.at(-1)!;
    expect(uit.extern).toBe('rws');
    // Met een instantie aan de lijn kun je niet nog een instantie bellen.
    expect(kanBellen(s, '1')).toBe(false);
    for (const wat of WIL.rws) doe(s, { d: 'geefdoor', wat }, R);
    doe(s, { d: 'ophangen' }, R);
    doe(s, { d: 'neemop', id: g.id }, R);
    expect(g.status).toBe('gesprek');
    s.zaken[g.zaak].extern.rws ??= { keer: 0 };
    Object.assign(s.zaken[g.zaak].extern.rws!, { gebeld: s.tijd, komt: s.tijd + 600 });
    expect(teVertellen(s, g).map((x) => x.wie)).toEqual(['rws']);
    doe(s, { d: 'vertel', wie: 'rws' }, R);
    expect(g.regels.at(-2)!.t).toMatch(
      /^Ik heb Rijkswaterstaat gesproken\. Ze komen naar u toe en zijn er rond \d\d:\d\d\.$/,
    );
    expect(g.regels.at(-1)!.w).toBe('b');
    expect(teVertellen(s, g)).toEqual([]);
    const n = g.regels.length;
    doe(s, { d: 'vertel', wie: 'rws' }, R);
    expect(g.regels.length).toBe(n);
  });
  it('belt meteen een instantie: de beller gaat vanzelf in de wacht en wordt niet opgehangen', () => {
    const s = metBeller('aanrijding'),
      g = s.gesprekken[0];
    doe(s, { d: 'bel', wie: 'berger', incident: incidentNu(s)!.id }, R);
    expect(g.status).toBe('wacht');
    expect(s.gesprekken.at(-1)!.status).toBe('gesprek');
  });
});
