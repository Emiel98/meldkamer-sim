import { afterEach, describe, expect, it } from 'vitest';
import { kanNu } from '../src/spel/bijzonder';
import { inzetregel } from '../src/spel/inzetlijst';
import { melding, MELDINGEN } from '../src/spel/meldingen';
import { STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { doe, nieuwSpel, stap } from '../src/spel/sim';
import { splits, vulAan } from '../src/spel/geheim';
import { Zender } from '../src/spel/sync';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
const zet = (plus: Record<string, number>): void =>
  zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, aan: false }, plus });
afterEach(() => zetRegels(null));
const NA = MELDINGEN.filter((m) => m.na);

describe('vervolg op dezelfde plek', () => {
  it('komt nooit vanzelf, en het beheer ziet waar het bij hoort', () => {
    expect(NA.length).toBeGreaterThan(6);
    const s = nieuwSpel({ duur: 3600, drukte: 'rustig' }, 3);
    for (const m of NA) {
      expect(kanNu(s, m), m.id).toBe(false);
      expect(inzetregel(m).alleen.join(), m.id).toMatch(/Op dezelfde plek, na /);
    }
  });
  it('belt na het sluiten op tijd, op hetzelfde adres, en is daarna gewoon te spelen', () => {
    zet({ naKans: 100, naVan: 10, naTot: 20 });
    const { s, i } = goedeSpeler('woningbrand', R),
      x = s.rooster.find((q) => melding(q.m).na)!;
    expect(x.waar).toMatchObject({ plek: i.plek, nr: i.nr });
    expect(x.t - s.tijd).toBeGreaterThanOrEqual(600);
    expect(x.t - s.tijd).toBeLessThanOrEqual(1200);
    // Een andere snelheid gooit het rooster leeg, maar dit blijft staan.
    doe(s, { d: 'vaart', x: 2 } as never, R);
    expect(s.rooster).toContainEqual(x);
    s.vaart = 0;
    s.rooster = [x];
    const al = s.gesprekken.length;
    for (let t = 0; t < 2400 && s.gesprekken.length === al; t++) stap(s, 1, R);
    const z = s.zaken[s.gesprekken.at(-1)!.zaak];
    expect(melding(z.m).na).toContain('brandwoning');
    expect(z.waar!.plek).toBe(i.plek);
  });
  it('staat er bij 0 procent nooit, en verklapt niets aan een medespeler', () => {
    zet({ naKans: 0 });
    expect(goedeSpeler('woningbrand', R).s.rooster).toHaveLength(0);
    zet({ naKans: 100 });
    const { s } = goedeSpeler('woningbrand', R),
      x = splits(new Zender().maak(s)!)!;
    expect(s.rooster).toHaveLength(1);
    expect(JSON.stringify(x.open)).not.toContain(s.rooster[0].m);
    // Wie het rekenen overneemt, krijgt het wel.
    const over = structuredClone(s);
    over.rooster = [];
    over.recent = [];
    vulAan(over, x.geheim);
    expect(over.rooster).toEqual(s.rooster);
    expect(over.recent).toEqual(s.recent);
  });
});
