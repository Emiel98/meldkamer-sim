import { expect, it } from 'vitest';
import { splits, vulAan } from '../src/spel/geheim';
import { schat, type Routes } from '../src/spel/route';
import { doe, nieuwSpel, type Spel, stap } from '../src/spel/sim';
import { Ontvanger, Zender } from '../src/spel/sync';

const R: Routes = (a, b) => schat(a, b);
const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** Een dienst met een medespeler: de server verdeelt elke stand en onthoudt wat geheim is. */
function samen(zaad: number, sec: number, elke?: (s: Spel, g: Spel) => void) {
  const s = nieuwSpel({ duur: 7200, drukte: 'druk' }, zaad),
    z = new Zender(),
    o = new Ontvanger(),
    server = new Map<string, unknown>();
  let g!: Spel,
    lijn = '';
  for (let t = 0; t < sec; t++) {
    stap(s, 1, R);
    const b = s.gesprekken.find((x) => x.status === 'belt');
    if (t % 9 === 0 && b) doe(s, { d: 'neemop', id: b.id }, R);
    if (t % 31 === 0) doe(s, { d: 'ophangen' }, R);
    const p = z.maak(s);
    if (!p) continue;
    const d = splits(kopie(p))!;
    lijn = JSON.stringify(d.open);
    for (const [k, v] of d.geheim)
      if (v === null) server.delete(k);
      else server.set(k, v);
    g = o.neem(JSON.parse(lijn))!;
    expect(g).not.toBeNull();
    elke?.(s, g);
  }
  return { s, g, geheim: kopie([...server]) };
}

it('een medespeler krijgt niet wat er nog moet gebeuren', () => {
  let ooit = 0;
  const { s, g } = samen(77, 2500, (s, g) => {
    expect(g.rooster).toEqual([]);
    expect(g.straks).toEqual([]);
    expect(g.zaad).not.toBe(s.zaad);
    for (const z of Object.values(g.zaken)) {
      expect(z.dubbelOp).toBeUndefined();
      expect(z.terugOp).toBeUndefined();
      if (z.erger) expect(z.erger.gemeld).toBe(true);
    }
    if (Object.values(s.zaken).some((z) => z.terugOp !== undefined || z.dubbelOp !== undefined)) ooit++;
  });
  // De proef zegt alleen iets als er ook echt iets te verbergen was.
  expect(s.rooster.length).toBeGreaterThan(0);
  expect(ooit).toBeGreaterThan(0);
  // Wat iedereen ziet, blijft precies gelijk.
  for (const k of ['gesprekken', 'incidenten', 'eenheden', 'patienten', 'porto', 'log', 'cijfers', 'tijd'] as const)
    expect(g[k]).toEqual(kopie(s[k]));
});

it('wie het rekenen overneemt, krijgt alles en de dienst gaat gewoon door', () => {
  const { s, g, geheim } = samen(78, 1800);
  vulAan(g, geheim);
  expect({ ...g, zaad: 0 }).toEqual({ ...kopie(s), zaad: 0 });
  const voor = g.gesprekken.length + g.incidenten.length;
  for (let t = 0; t < 2400; t++) stap(g, 1, R);
  expect(g.gesprekken.length + g.incidenten.length).toBeGreaterThan(voor);
});

it('zonder het geheim, zoals bij een oude versie, loopt de dienst ook door', () => {
  const { g } = samen(79, 1200);
  const voor = g.gesprekken.length;
  for (let t = 0; t < 4800; t++) stap(g, 1, R);
  expect(g.gesprekken.length).toBeGreaterThan(voor);
});

it('onzin van een ander toestel wordt niet overgenomen', () => {
  const { g } = samen(80, 60),
    voor = kopie(g);
  expect(splits(null as never)).toBeNull();
  expect(splits({ zet: 3, weg: [] } as never)).toBeNull();
  expect(splits({ zet: [5], weg: [], orde: {} } as never)).toBeNull();
  for (const x of [null, 5, [5], [['rooster', 3]], [['zaken/__proto__', { terugOp: 3 }]], [['tijd', 9]]]) vulAan(g, x);
  vulAan(g, [['rooster', [{ t: 1, m: 'bestaat-niet', w: 0 }, null]]]);
  expect(g).toEqual({ ...voor, rooster: [] });
});
