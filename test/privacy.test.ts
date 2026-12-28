// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openSpel, SCHERMEN, sluitSpel } from './hulp-scherm';
import { afstandM, plek } from '../src/spel/gebied';
import { schat, type Routes } from '../src/spel/route';
import { beller, doe, gesprekNu, incidentNu, nieuwSpel, nummerVan, stap, type Spel } from '../src/spel/sim';
import { GLOBAAL, globaleplek } from '../src/spel/sim/bellers';
import { zaakVan } from '../src/spel/sim/basis';

vi.setConfig({ testTimeout: 30_000 });
const R: Routes = (a, b) => schat(a, b);
const met = (m: string, nr = 5): Spel => {
  const s = nieuwSpel({ duur: 1e6, drukte: 'rustig', opties: { pager: false, uitmelden: false } }, nr);
  s.rooster = [{ t: 1, m, w: 0 }];
  s.gepland = 1e9;
  for (let i = 0; i < 4; i++) stap(s, 1, R);
  return s;
};

describe('Wat nog niet is gevraagd', () => {
  afterEach(() => {
    sluitSpel();
    vi.unstubAllGlobals();
  });
  it('terugbellen kan alleen met een nummer dat de beller gaf', () => {
    for (const vraag of [false, true]) {
      const s = met('hart'),
        g = s.gesprekken[0];
      doe(s, { d: 'neemop', id: g.id }, R);
      doe(s, { d: 'vraag', id: 'adres' }, R);
      if (vraag) doe(s, { d: 'vraag', id: 'tel' }, R);
      doe(s, { d: 'maak' }, R);
      const i = incidentNu(s)!;
      doe(s, { d: 'ophangen' }, R);
      doe(s, { d: 'terugbel', incident: i.id }, R);
      expect(gesprekNu(s)?.soort).toBe(vraag ? 'terugbel' : undefined);
    }
  });
  it('de cirkel op de kaart bevat de beller, maar wijst hem niet aan', () => {
    for (let n = 1; n < 40; n++) {
      const s = met('hart', n),
        g = s.gesprekken[0],
        d = afstandM(globaleplek(s, g), plek(zaakVan(s, g.zaak).w.plek).ll);
      expect(d).toBeLessThan(GLOBAAL);
      expect(d).toBeGreaterThan(GLOBAAL * 0.25);
      expect(globaleplek(s, g)).toEqual(globaleplek(s, g));
    }
  });
  for (const scherm of SCHERMEN)
    it(`staat nergens in de pagina: ${scherm.naam}`, async () => {
      const v = await openSpel(scherm, 3);
      await v.belt('hart');
      const s = v.spel(),
        g = s.gesprekken.at(-1)!,
        { w } = zaakVan(s, g.zaak),
        p = plek(w.plek),
        geheim = [nummerVan(s, g), beller(s, g).naam, p.straat],
        pagina = (): string => document.getElementById('app')!.innerHTML;
      for (const t of geheim) expect(pagina()).not.toContain(t);
      await v.klik(v.knop('opnemen'), 'opnemen');
      for (const t of geheim) expect(pagina()).not.toContain(t);
      expect(pagina()).not.toContain(String(p.ll[1]));
    });
});
