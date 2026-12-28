import { describe, expect, it } from 'vitest';
import { doe, nieuwSpel, stap, type Spel } from '../src/spel/sim';
import { STANDAARD } from '../src/spel/kamer';
import { schat, type Routes } from '../src/spel/route';
import { houdOpen, Ontvanger, Zender } from '../src/spel/sync';
const R: Routes = (a, b) => schat(a, b);
it('de ander krijgt precies dezelfde stand, met weinig gegevens', () => {
  const s = nieuwSpel({ duur: 3600, drukte: 'druk' }, 77),
    z = new Zender(),
    o = new Ontvanger();
  let klein = 0,
    n = 0;
  for (let t = 0; t < 2500; t++) {
    stap(s, 1, R);
    const b = s.gesprekken.find((g) => g.status === 'belt');
    if (t % 9 === 0 && b) doe(s, { d: 'neemop', id: b.id }, R);
    if (t % 31 === 0) doe(s, { d: 'ophangen' }, R);
    const p = z.maak(s);
    if (!p) continue;
    const j = JSON.stringify(p);
    if (t) {
      klein += j.length;
      n++;
    }
    const uit = o.neem(JSON.parse(j));
    if (t % 200 === 0) expect(uit).toEqual(JSON.parse(JSON.stringify(s)));
  }
  expect(klein / n).toBeLessThan(6000);
});
it('zonder begin wacht de ontvanger op een volle stand', () => {
  const s = nieuwSpel({ duur: 600, drukte: 'rustig' }, 1),
    z = new Zender(),
    o = new Ontvanger();
  z.maak(s);
  stap(s, 1, R);
  expect(o.neem(z.maak(s)!)).toBeNull();
  z.leeg();
  expect(o.neem(z.maak(s)!)?.tijd).toBe(1);
});

describe('een stand van een ander toestel', () => {
  const stand = (): Spel => {
      const s = nieuwSpel({ duur: 3600, drukte: 'druk' }, 9);
      for (let t = 0; t < 300; t++) stap(s, 1, R);
      return s;
    },
    over = (s: Spel) => new Ontvanger().neem(JSON.parse(JSON.stringify(new Zender().maak(s))) as never);
  const kamer = () => structuredClone(STANDAARD),
    KWAAD = 'po"><img src=x onerror="alert(1)">';
  it('gewone standen komen altijd door, met en zonder eigen meldkamer', () => {
    const s = stand();
    expect(over(s)).not.toBeNull();
    s.kamer = kamer();
    expect(over(s)).not.toBeNull();
  });
  it('opmaak op een plek waar een vaste waarde hoort, wordt geweigerd', () => {
    for (const maak of [
      (s: Spel) => {
        s.kamer = kamer();
        s.kamer.eenheden[0].dienst = KWAAD as never;
      },
      (s: Spel) => {
        s.kamer = kamer();
        s.kamer.eenheden[0].rol = KWAAD as never;
      },
      (s: Spel) => {
        s.kamer = kamer();
        s.kamer.eenheden[0].id = KWAAD;
      },
      (s: Spel) => {
        s.kamer = kamer();
        s.kamer.plekken[0].soort = KWAAD as never;
      },
      (s: Spel) => {
        s.eenheden[0].status = KWAAD as never;
      },
      (s: Spel) => {
        s.eenheden[0].status = 'constructor' as never;
      },
      (s: Spel) => {
        s.eenheden[0].id = KWAAD;
      },
      (s: Spel) => {
        s.eenheden[0].ll = [KWAAD, 1] as never;
      },
      (s: Spel) => {
        s.incidenten = [{ id: KWAAD, eenheden: [], kladblok: [] }] as never;
      },
    ]) {
      const s = stand();
      maak(s);
      expect(over(s)).toBeNull();
    }
  });
});

it('een incident dat een medespeler opent, blijft open tot de leider het ook weet', () => {
  const s = nieuwSpel({ duur: 3600, drukte: 'rustig' }, 3);
  s.incidenten = [{ id: '14-1' }, { id: '14-2' }] as Spel['incidenten'];
  s.actief = { '1': '14-2', '2': '14-1' };
  const k = { id: '14-2', tot: 4000 };
  // De stand van de leider is van net voor de tik: daar staat het vorige nog open.
  expect(houdOpen(s, '2', k, 100)).toBe(true);
  expect(s.actief).toEqual({ '1': '14-2', '2': '14-2' });
  expect(houdOpen(s, '2', k, 200)).toBe(false);
  s.actief = { '2': '14-1' };
  expect(houdOpen(s, '2', k, 5000)).toBe(false);
  expect(houdOpen(s, '2', { id: '14-9', tot: 4000 }, 100)).toBe(false);
  expect(s.actief['2']).toBe('14-1');
});
