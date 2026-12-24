import { describe, expect, it } from 'vitest';
import { keurBoek, keurNaam, MAXBOEK, naamSleutel, samenvatting, voegSamen, welkeDienst } from '../src/spel/account';

describe('account', () => {
  it('spelnaam: letters, cijfers, streepjes, en geen naam die op beheer lijkt', () => {
    for (const n of ['Emiel', 'Søren_1', 'a-b', ' Noor ']) expect(keurNaam(n)).toBe(n.trim()); for (const n of ['ab', 'Een Twee', 'x'.repeat(21), '<b>x</b>', 'Beheerder', 'ADMIN', '', null, 5]) expect(keurNaam(n)).toBeNull();
    expect(naamSleutel('EMIEL')).toBe(naamSleutel('emiel')); expect(naamSleutel('Zoe\u0308')).toBe(naamSleutel('zoë'));
  });
  it('cijfers van twee toestellen: dezelfde dienst telt één keer', () => {
    const a = [{ op: 1, gem: 6, n: 2 }, { op: 3, gem: 8, n: 2 }], b = [{ op: 2, gem: 9, n: 1 }, { op: 3, gem: 8, n: 2 }], s = voegSamen(a, b); expect(s.map((x) => x.op)).toEqual([1, 2, 3]); expect(voegSamen(s, a)).toEqual(s);
    expect(samenvatting(s)).toEqual({ diensten: 3, meldingen: 5, gem: 7.4, beste: 9 }); expect(samenvatting([])).toEqual({ diensten: 0, meldingen: 0, gem: 0, beste: 0 });
    expect(voegSamen([], Array.from({ length: 400 }, (_, i) => ({ op: i + 1, gem: 7, n: 1 })))).toHaveLength(MAXBOEK);
  });
  it('onzin in de cijfers valt eruit', () => { expect(keurBoek([{ op: 1, gem: 99, n: 1 }, null, { op: 'x', gem: 5, n: 1 }, { op: 5, gem: 7.26, n: 3 }, { op: 6, gem: NaN, n: 1 }])).toEqual([{ op: 5, gem: 7.3, n: 3 }]); expect(keurBoek('nee')).toEqual([]); });
  it('welke dienst telt', () => {
    const hier = (basis: number, los = false) => ({ basis, los });
    expect(welkeDienst(hier(4), { versie: 4, van: 'pc' }, 'pc')).toBe('hier'); // niets veranderd
    expect(welkeDienst(hier(4), { versie: 5, van: 'pc' }, 'pc')).toBe('hier'); // zelf bewaard, antwoord gemist door sluiten
    expect(welkeDienst(hier(4), { versie: 6, van: 'telefoon' }, 'pc')).toBe('server'); // ergens anders verder gespeeld
    expect(welkeDienst(hier(4), { versie: 7, van: null }, 'pc')).toBe('geen'); // ergens anders afgemaakt
    expect(welkeDienst(hier(4, true), { versie: 7, van: null }, 'pc')).toBe('hier'); // zonder verbinding begonnen
    expect(welkeDienst(null, { versie: 2, van: 'pc' }, 'telefoon')).toBe('server'); expect(welkeDienst(null, { versie: 2, van: null }, 'pc')).toBe('geen');
  });
});
