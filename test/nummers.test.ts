import { describe, expect, it } from 'vitest';
import { kaal, keurSnel, mobiel, netnummer, snelVan, STANDAARDSNEL, vastNummer } from '../src/spel/nummers';
import { STANDAARD } from '../src/spel/kamer';
import { schat, type Routes } from '../src/spel/route';
import { doe, gesprekNu, incidentNu, nieuwSpel, nummerVan, stap, zoekNummer, type Spel } from '../src/spel/sim';
import { EXTERNEN } from '../src/spel/zorg';

const R: Routes = (a, b) => schat(a, b),
  loop = (s: Spel, n: number): void => {
    for (let i = 0; i < n; i++) stap(s, 1, R);
  };
const met = (m: string): Spel => {
  const s = nieuwSpel(
    {
      duur: 1e6,
      drukte: 'rustig',
      kamer: { ...STANDAARD, id: 'proef' },
      opties: { pager: false, spraak: false, uitmelden: false },
    },
    5,
  );
  s.rooster = [{ t: 1, m, w: 0 }];
  s.gepland = 1e9;
  loop(s, 4);
  return s;
};

describe('telefoonnummers', () => {
  it('kloppen met de streek en kunnen niet bestaan', () => {
    for (const [ll, n] of [
      [[5.85, 51.92], '0481'],
      [[4.9, 52.37], '020'],
      [[5.86, 51.84], '024'],
      [[6.09, 52.51], '038'],
      [[3.61, 51.5], '0118'],
    ] as const)
      expect(netnummer([...ll])).toBe(n);
    for (let i = 0; i < 300; i++) {
      const m = mobiel(`wie${i}`),
        v = vastNummer(`wie${i}`, [5.85, 51.92]),
        w = vastNummer(`wie${i}`, [4.9, 52.37]);
      for (const x of [m, v, w]) expect(kaal(x), x).toHaveLength(10);
      expect(kaal(m)).toMatch(/^060/);
      expect(kaal(v)).toMatch(/^04810/);
      expect(kaal(w)).toMatch(/^0200/);
    }
    expect(STANDAARDSNEL.map((x) => x.wie)).toEqual(EXTERNEN);
    expect('lijst' in keurSnel(STANDAARDSNEL)).toBe(true);
    expect(kaal('+31 6 01 23 45 67')).toBe('0601234567');
  });
  it('een beller houdt zijn nummer, en is daarmee terug te bellen', () => {
    const s = met('hart'),
      g = s.gesprekken[0],
      nr = nummerVan(s, g);
    doe(s, { d: 'neemop', id: g.id }, R);
    expect(zoekNummer(s, nr)?.gesprek).toBeUndefined();
    doe(s, { d: 'vraag', id: 'adres' }, R);
    doe(s, { d: 'vraag', id: 'tel' }, R);
    expect(g.regels.some((r) => r.w === 'b' && r.t.includes(nr))).toBe(true);
    doe(s, { d: 'ophangen' }, R);
    const z = s.zaken[g.zaak];
    expect(z.terugOp).toBeDefined();
    expect(zoekNummer(s, nr)?.gesprek?.zaak).toBe(g.zaak);
    doe(s, { d: 'terugbel', gesprek: g.id }, R);
    const n = gesprekNu(s)!;
    expect(n.id).not.toBe(g.id);
    expect(nummerVan(s, n)).toBe(nr);
    expect(n.gevraagd).toContain('adres');
    expect(z.terugOp).toBeUndefined();
    doe(s, { d: 'maak' }, R);
    const i = incidentNu(s)!;
    expect(i.zaak).toBe(g.zaak);
    expect(i.kladblok[0].tekst).toContain(nr);
    doe(s, { d: 'ophangen' }, R);
    loop(s, 60);
    expect(s.gesprekken.filter((x) => x.status === 'belt')).toEqual([]);
    doe(s, { d: 'terugbel', gesprek: g.id }, R);
    expect(gesprekNu(s)).toMatchObject({ soort: 'terugbel', incident: i.id });
    doe(s, { d: 'ophangen' }, R);
  });
  it('een gemiste oproep zonder bekend nummer kan niet worden teruggebeld', () => {
    const s = met('hart'),
      g = s.gesprekken[0];
    loop(s, 115);
    expect(g.status).toBe('gemist');
    doe(s, { d: 'terugbel', gesprek: g.id }, R);
    expect(zoekNummer(s, nummerVan(s, g))?.gesprek).toBeUndefined();
    expect(gesprekNu(s)).toBeUndefined();
  });
  it('eigen snelkiesnummers werken in een lopende dienst, en onzin niet', () => {
    const s = met('hart'),
      eigen = [
        { toets: 7, wie: 'berger' as const, naam: 'Jansen Berging', nr: '0481 01 23 45' },
        { toets: 8, wie: 'berger' as const, naam: 'Truck Berging', nr: '0481 01 23 46' },
      ];
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    doe(s, { d: 'maak' }, R);
    doe(s, { d: 'ophangen' }, R);
    const i = incidentNu(s)!;
    doe(s, { d: 'snel', lijst: eigen }, R, '2');
    expect(snelVan(s.kamer)).toBe(STANDAARDSNEL);
    doe(s, { d: 'snel', lijst: eigen }, R);
    expect(snelVan(s.kamer).map((x) => x.toets)).toEqual([7, 8]);
    expect(zoekNummer(s, '8')?.snel?.naam).toBe('Truck Berging');
    expect(zoekNummer(s, '0481012345')?.snel?.toets).toBe(7);
    expect(zoekNummer(s, '3')).toBeNull();
    expect(zoekNummer(s, '')).toBeNull();
    doe(s, { d: 'bel', wie: 'berger', incident: i.id, toets: 8 }, R);
    const g = gesprekNu(s)!;
    expect(g.naam).toBe('Truck Berging');
    expect(nummerVan(s, g)).toBe('0481 01 23 46');
    expect(g.regels.map((r) => r.t).join()).toContain('Met Truck Berging');
    doe(s, { d: 'ophangen' }, R);
    const f = (x: unknown): boolean => 'fout' in keurSnel(x);
    for (const x of [
      null,
      [],
      [{}],
      [{ ...eigen[0], toets: 0 }],
      [eigen[0], eigen[0]],
      [{ ...eigen[0], wie: 'toString' }],
      [{ ...eigen[0], naam: '<' }],
      [{ ...eigen[0], nr: 'bel mij' }],
      [{ ...eigen[0], nr: '112' }],
    ])
      expect(f(x), JSON.stringify(x)).toBe(true);
    expect(snelVan({ snel: 'rommel' as never })).toBe(STANDAARDSNEL);
    doe(s, { d: 'snel', lijst: null }, R);
    expect(snelVan(s.kamer)).toBe(STANDAARDSNEL);
  });
});
