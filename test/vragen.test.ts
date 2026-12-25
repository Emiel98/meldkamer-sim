import { describe, expect, it } from 'vitest';
import { lesNu } from '../src/spel/les';
import { schat, type Routes } from '../src/spel/route';
import { doe, nieuwSpel, stap } from '../src/spel/sim';
import { gevraagdIn, GROEPEN, groepVan, VRAGEN } from '../src/spel/vragen';

const R: Routes = (a, b) => schat(a, b);

describe('tabbladen met vragen', () => {
  it('elke vraag staat op precies één tabblad, en geen tabblad is leeg', () => {
    const tabs = GROEPEN.map(([groep]) => groep);
    for (const v of VRAGEN) expect(tabs, v.id).toContain(groepVan(v.id));
    for (const groep of tabs) expect(VRAGEN.filter((v) => v.groep === groep).length, groep).toBeGreaterThan(0);
    expect(groepVan('bestaatniet')).toBeUndefined();
  });

  it('telt per tabblad wat er gevraagd is, elke vraag één keer', () => {
    const gevraagd = ['adres', 'gebeurd', 'adres', 'ademt', 'bestaatniet'];
    expect(gevraagdIn('begin', gevraagd)).toBe(2);
    expect(gevraagdIn('gewond', gevraagd)).toBe(1);
    expect(gevraagdIn('politie', gevraagd)).toBe(0);
    const som = GROEPEN.reduce((n, [groep]) => n + gevraagdIn(groep, gevraagd), 0);
    expect(som).toBe(3);
  });

  it('elke vraag die de leerdienst aanwijst, staat op een tabblad', () => {
    const s = nieuwSpel({ duur: 1e6, drukte: 'normaal', les: true }, 7),
      gezien: string[] = [];
    doe(s, { d: 'les', stap: 'welkom' }, R);
    for (let t = 0; t < 60; t++) {
      stap(s, 1, R);
      const belt = s.gesprekken.find((g) => g.status === 'belt');
      if (belt) doe(s, { d: 'neemop', id: belt.id }, R);
      const vraag = lesNu(s)
        .stap?.wijs?.find((k) => k.startsWith('vraag-'))
        ?.slice(6);
      if (!vraag) continue;
      expect(groepVan(vraag), vraag).toBeDefined();
      gezien.push(vraag);
      doe(s, { d: 'vraag', id: vraag }, R);
    }
    expect(gezien).toEqual(['adres', 'gebeurd']);
  });
});
