import { describe, expect, it } from 'vitest';
import { isDicht, type SpelerInfo } from '../src/spel/account';
import { dagUur, legeDag, spelcijfers, telMinuten } from '../src/spel/cijfers';
import type { Dienst } from '../src/spel/live';

const D = 86_400_000,
  NU = Date.UTC(2026, 11, 25, 19),
  speler = (naam: string, x: Partial<SpelerInfo> = {}, missies = -1): SpelerInfo => ({
    sleutel: naam.toLowerCase(),
    naam,
    gemaakt: NU - 3 * D,
    gezien: NU,
    n: 0,
    gem: 0,
    dicht: false,
    ...(missies >= 0
      ? { korps: { mk: 0, basis: 'Elst', ll: [5, 52], geld: 0, verdiend: 0, posten: 3, wagens: 3, mensen: 9, missies } }
      : {}),
    ...x,
  });
const dienst = (naam: string, op: number, duur: number, lijst: [string, number][] = []): Dienst => ({
  op,
  naam,
  gem: 7,
  duur,
  drukte: 'normaal',
  lijst: lijst.map(([titel, cijfer]) => ({ titel, cijfer })),
});
describe('cijfers over het spel', () => {
  it('rekent met de klok in Nederland, ook in de zomer', () => {
    expect(dagUur(Date.UTC(2026, 11, 25, 23, 30))).toEqual({ dag: '2026-12-26', uur: 0 });
    expect(dagUur(Date.UTC(2026, 6, 1, 22, 30))).toEqual({ dag: '2026-07-02', uur: 0 });
  });
  it('telt minuten per speler en uur', () => {
    const d = legeDag('2026-12-25');
    telMinuten(d, 'bas', 20, 5);
    telMinuten(d, 'bas', 20, 5.2);
    telMinuten(d, 'emiel', 21, 999);
    expect(d.wie).toEqual(['bas', 'emiel']);
    expect(d.uur[20]).toBe(10.2);
    expect(d.uur[21]).toBe(15);
  });
  it('vult de tijd van voor het tellen aan met afgeronde diensten', () => {
    const t = telMinuten(legeDag('2026-12-25'), 'bas', 20, 15),
      c = spelcijfers(
        [t],
        [
          speler('Bas', {}, 12),
          speler('Emiel', { gemaakt: NU - 40 * D }, 0),
          speler('Kim', { gezien: NU - 20 * D, gemaakt: NU - 30 * D }),
          speler('Joost', { gezien: NU - 30 * D, gemaakt: NU - 60 * D }, 4),
        ],
        [
          dienst('Bas', NU - D, 5400, [
            ['Brand', 4],
            ['Brand', 5],
            ['Val', 9],
            ['Val', 9],
          ]),
          dienst('Emiel', NU, 3600),
        ],
        NU,
        7,
      );
    expect(c.dagen).toHaveLength(7);
    expect(c.dagen.map((d) => d.spelers)).toEqual([0, 0, 0, 0, 0, 1, 1]);
    expect(c.dagen[5].min).toBe(90);
    expect(c.dagen[6].min).toBe(15);
    expect(c.spelers).toBe(1);
    expect(c.terug).toBe(1);
    expect(c.nieuw).toBe(1);
    expect(c.sinds).toBe('2026-12-25');
    expect(c.trechter.map((x) => x.n)).toEqual([4, 3, 2, 1, 0]);
    expect(c.wegTotaal).toBe(2);
    expect(c.weg.map((x) => x.n)).toEqual([1, 0, 1, 0, 0]);
    expect(c.laag.map((x) => x.titel)).toEqual(['Brand', 'Val']);
    expect(c.laag[0].gem).toBe(4.5);
  });
  it('kan met niets overweg', () => {
    const c = spelcijfers([], [], [], NU, 30);
    expect(c.dagen).toHaveLength(30);
    expect(c.perSpeler).toBe(0);
    expect(c.terug).toBe(0);
    expect(c.trechter[0].n).toBe(0);
  });
  it('telt waar iemand stopt in de leerdienst', () => {
    const c = spelcijfers([{ ...legeDag('2026-12-25'), les: { klaar: 2, weg: { prio: 1, soort: 3 } } }], [], [], NU, 7);
    expect(c.les).toEqual({
      klaar: 2,
      weg: [
        { stap: 'soort', n: 3 },
        { stap: 'prio', n: 1 },
      ],
    });
  });
});
describe('tijdelijk blokkeren', () => {
  it('gaat vanzelf voorbij', () => {
    expect(isDicht({ dicht: true }, NU)).toBe(true);
    expect(isDicht({ dicht: true, tot: NU + 1 }, NU)).toBe(true);
    expect(isDicht({ dicht: true, tot: NU - 1 }, NU)).toBe(false);
    expect(isDicht({ dicht: false, tot: NU + 1 }, NU)).toBe(false);
  });
});
