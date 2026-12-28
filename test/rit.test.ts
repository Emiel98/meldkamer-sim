import { describe, expect, it } from 'vitest';
import { STANDAARD } from '../src/spel/kamer';
import { nieuwSpel, stap } from '../src/spel/sim';
import { naarRD, VAK, VAKX, VAKY, vakGoed, vakVan } from '../src/spel/rd';
import { kruis, schat, type Routes } from '../src/spel/route';
import { haalVak } from '../src/worker/drone';
import {
  bijBaan,
  lokaal,
  maakBaan,
  wegsoort,
  wegMateriaal,
  zone30,
  rijOffset,
  overlapt,
  vrijeVoertuigPlek,
} from '../src/ui/drone/lijn';

const R: Routes = (a, b) => schat(a, b);
describe('meerijden', () => {
  it('kent de vakken van Nederland, en geen andere', () => {
    for (const ll of [
      [5.98, 52.34],
      [6.85, 53.32],
      [3.6, 51.45],
      [5.7, 50.85],
    ] as const) {
      const [x, y] = naarRD(ll as [number, number]),
        [kx, ky] = vakVan(x, y);
      expect(vakGoed(kx, ky)).toBe(true);
      const x0 = VAKX + kx * VAK,
        y0 = VAKY - ky * VAK;
      expect(x >= x0 && x < x0 + VAK && y <= y0 && y > y0 - VAK).toBe(true);
    }
    expect(vakGoed(0, 0)).toBe(false);
    expect(vakGoed(2000.5, 2000)).toBe(false);
    expect(vakGoed(NaN, 2000)).toBe(false);
  });
  it('de lijn loopt van begin tot eind en gaat nooit terug', () => {
    const s = nieuwSpel({ duur: 1e6, drukte: 'rustig' }, 5);
    stap(s, 1, R);
    const [a, b, c] = STANDAARD.plekken,
      r = R(a.id, b.id)!,
      q = R(b.id, c.id)!,
      rit = {
        delen: [
          { van: a.id, naar: b.id, a: 0, b: 1 },
          { van: b.id, naar: c.id, a: 0, b: 1 },
        ],
        begon: 100,
        duur: r.sec + q.sec,
        maal: 1,
        naar: c.id,
        prio: 2 as const,
      },
      n = naarRD(a.ll),
      l = maakBaan(R, rit as never, n);
    expect(l.nep).toBe(false);
    let was = -1;
    for (let t = 100; t <= 100 + rit.duur; t += 5) {
      const m = l.op(t);
      expect(m).toBeGreaterThanOrEqual(was);
      was = m;
    }
    const van = bijBaan(l, l.op(100)),
      tot = bijBaan(l, l.lang),
      [ex, ez] = lokaal(c.ll, n);
    expect(Math.hypot(van.x, van.z)).toBeLessThan(5);
    expect(Math.hypot(tot.x - ex, tot.z - ez)).toBeLessThan(5);
    for (let m = 0; m < l.lang; m += 40) {
      const p = bijBaan(l, m);
      expect(Math.hypot(p.dx, p.dz)).toBeCloseTo(1, 3);
    }
  });
  it('een vreemde route zonder antwoord is een rechte lijn', () => {
    const [a, b] = STANDAARD.plekken,
      l = maakBaan(
        () => null,
        { delen: [{ van: a.id, naar: b.id, a: 0, b: 1 }], begon: 0, duur: 60, naar: b.id } as never,
        naarRD(a.ll),
      );
    expect(l.nep).toBe(true);
    expect(l.lang).toBeGreaterThan(10);
  });
  it('je rijdt rechts, en een snelweg heeft geen tegenliggers', () => {
    for (const v of [8, 13.9, 20, 28]) expect(wegsoort(v).rij).toBeGreaterThan(0);
    expect(wegsoort(28).tegen).toBeNaN();
    expect(wegsoort(13.9).soort).toBe(3);
  });
  it('een 30-zone heeft eigen bestrating en een afzonderlijke spoedpositie', () => {
    const v = 30 / 3.6;
    expect(zone30(v)).toBe(true);
    expect(zone30(50 / 3.6)).toBe(false);
    expect(wegMateriaal(v)).not.toBe(wegMateriaal(50 / 3.6));
    expect(wegsoort(v).b).toBeLessThan(wegsoort(50 / 3.6).b);
    expect(rijOffset(v, true)).toBeLessThan(rijOffset(v, false));
    expect(kruis(30, 1, 'licht')).toBeGreaterThan(kruis(30, 2, 'licht'));
    expect(kruis(30, 1, 'licht')).toBe(50);
  });
  it('teken voertuigen met voldoende onderlinge afstand wanneer ze tegelijk uitrukken', () => {
    const a = { x: 0, z: 0, h: 0, l: 5, b: 2 };
    const bezet = [a];
    for (let i = 0; i < 3; i++) {
      const q = vrijeVoertuigPlek(a, bezet);
      expect(bezet.every((b) => !overlapt(b, q))).toBe(true);
      expect(q.z).toBeLessThan(0);
      bezet.push(q);
    }
    const naast = { ...a, x: 4 };
    expect(vrijeVoertuigPlek(naast, bezet)).toEqual(naast);
  });
  it('een vak heeft alleen wat erin staat, en lukt ook als een bron stuk is', async () => {
    const echt = globalThis.fetch,
      x0 = VAKX + 2000 * VAK,
      y0 = VAKY - 2000 * VAK,
      huis = (x: number, id: string) => ({
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [x0 + x, y0 - 20],
              [x0 + x + 8, y0 - 20],
              [x0 + x + 8, y0 - 28],
              [x0 + x, y0 - 28],
              [x0 + x, y0 - 20],
            ],
          ],
        },
        properties: { b3_azimut: 0, b3_h_max: 9, b3_h_min: 9, b3_h_maaiveld: 1, identificatie: id },
      });
    try {
      globalThis.fetch = (async (u: string) =>
        String(u).includes('3dbag')
          ? new Response(JSON.stringify({ features: [huis(40, 'a'), huis(-30, 'b')] }))
          : new Response('stuk', { status: 500 })) as never;
      const a = await haalVak({} as never, 2000, 2000);
      expect(a.vak.huizen).toHaveLength(1);
      expect(a.vak.huizen[0].p[0]).toBeCloseTo(40, 0);
      expect(a.vak.wegen).toEqual([]);
      expect(a.heel).toBe(false);
    } finally {
      globalThis.fetch = echt;
    }
  });
});
