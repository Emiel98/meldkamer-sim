import { describe, expect, it } from 'vitest';
import {
  eersteDienstKlaar,
  keurBoek,
  keurNaam,
  MAXBOEK,
  naamSleutel,
  pastSoort,
  samenvatting,
  SPELERSOORT,
  voegSamen,
  welkeDienst,
  type SpelerInfo,
  type Spelersoort,
} from '../src/spel/account';

describe('account', () => {
  it('spelnaam: letters, cijfers, streepjes, en geen naam die op beheer lijkt', () => {
    for (const n of ['Emiel', 'Søren_1', 'a-b', ' Noor ']) expect(keurNaam(n)).toBe(n.trim());
    for (const n of ['ab', 'Een Twee', 'x'.repeat(21), '<b>x</b>', 'Beheerder', 'ADMIN', '', null, 5])
      expect(keurNaam(n)).toBeNull();
    expect(naamSleutel('EMIEL')).toBe(naamSleutel('emiel'));
    expect(naamSleutel('Zoe\u0308')).toBe(naamSleutel('zoë'));
  });
  it('cijfers van twee toestellen: dezelfde dienst telt één keer', () => {
    const a = [
        { op: 1, gem: 6, n: 2 },
        { op: 3, gem: 8, n: 2 },
      ],
      b = [
        { op: 2, gem: 9, n: 1 },
        { op: 3, gem: 8, n: 2 },
      ],
      s = voegSamen(a, b);
    expect(s.map((x) => x.op)).toEqual([1, 2, 3]);
    expect(voegSamen(s, a)).toEqual(s);
    expect(samenvatting(s)).toEqual({ diensten: 3, meldingen: 5, gem: 7.4, beste: 9 });
    expect(samenvatting([])).toEqual({ diensten: 0, meldingen: 0, gem: 0, beste: 0 });
    expect(
      voegSamen(
        [],
        Array.from({ length: 400 }, (_, i) => ({ op: i + 1, gem: 7, n: 1 })),
      ),
    ).toHaveLength(MAXBOEK);
  });
  it('de vraag over het scherm komt pas na een uitgespeelde dienst', () => {
    expect(eersteDienstKlaar([])).toBe(false);
    expect(eersteDienstKlaar([{ op: 1, gem: 0, n: 0 }])).toBe(false);
    expect(eersteDienstKlaar([{ op: 1, gem: 6.5, n: 1 }])).toBe(true);
  });
  it('onzin in de cijfers valt eruit', () => {
    expect(
      keurBoek([
        { op: 1, gem: 99, n: 1 },
        null,
        { op: 'x', gem: 5, n: 1 },
        { op: 5, gem: 7.26, n: 3 },
        { op: 6, gem: NaN, n: 1 },
      ]),
    ).toEqual([{ op: 5, gem: 7.3, n: 3 }]);
    expect(keurBoek('nee')).toEqual([]);
  });
  it('welke dienst telt', () => {
    const hier = (basis: number, los = false) => ({ basis, los });
    expect(welkeDienst(hier(4), { versie: 4, van: 'pc' }, 'pc')).toBe('hier'); // niets veranderd
    expect(welkeDienst(hier(4), { versie: 5, van: 'pc' }, 'pc')).toBe('hier'); // zelf bewaard, antwoord gemist door sluiten
    expect(welkeDienst(hier(4), { versie: 6, van: 'telefoon' }, 'pc')).toBe('server'); // ergens anders verder gespeeld
    expect(welkeDienst(hier(4), { versie: 7, van: null }, 'pc')).toBe('geen'); // ergens anders afgemaakt
    expect(welkeDienst(hier(4, true), { versie: 7, van: null }, 'pc')).toBe('hier'); // zonder verbinding begonnen
    expect(welkeDienst(null, { versie: 2, van: 'pc' }, 'telefoon')).toBe('server');
    expect(welkeDienst(null, { versie: 2, van: null }, 'pc')).toBe('geen');
  });
});

describe('spelerslijst van het beheer', () => {
  it('filtert spelers', () => {
    const nu = 1_800_000_000_000,
      dag = 86400_000,
      a = (x: Partial<SpelerInfo>): SpelerInfo => ({
        sleutel: 'x',
        naam: 'X',
        gemaakt: nu - 90 * dag,
        gezien: nu - dag,
        n: 0,
        gem: 0,
        dicht: false,
        ...x,
      });
    const w = (x: Partial<SpelerInfo>, speelt = false): string[] =>
      (Object.keys(SPELERSOORT) as Spelersoort[]).filter((s) => pastSoort(a(x), s, nu, speelt));
    expect(w({})).toEqual(['alle', 'leeg']);
    expect(w({ dicht: true, waarsch: 2 })).toEqual(['alle', 'dicht', 'waarsch', 'leeg']);
    expect(w({ gezien: nu - 40 * dag })).toContain('weg');
    expect(w({ gezien: nu - 40 * dag }, true)).toEqual(['alle', 'nu', 'leeg']);
    expect(w({ gemaakt: nu - dag })).toContain('nieuw');
    expect(w({ premium: { sinds: nu - 9 * dag, tot: nu - dag } })).not.toContain('premium');
    expect(w({ premium: { sinds: nu - 9 * dag, tot: 0 } })).toContain('premium');
  });
});
