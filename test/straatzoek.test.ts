import { existsSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { adressen, kentPlek } from '../src/spel/gebied';
import { gebruik, STANDAARD } from '../src/spel/kamer';
import { NL } from '../src/spel/nederland';
import { doe, incidentNu, nieuwSpel } from '../src/spel/sim';
import { kanMeer, keurExtra, MEERSTRATEN, ontleed, plaatsenBij, plekVan, zoekRegels } from '../src/spel/straatzoek';
import { adresbestand } from '../src/worker/straten';

const epe = NL.plaats.find((p) => p.naam === 'Epe')!,
  vaassen = NL.plaats.find((p) => p.naam === 'Vaassen')!,
  lees = (p: typeof epe) => ({ p, tekst: readFileSync(`public${adresbestand(p)}`, 'utf8') });
afterEach(() => gebruik(undefined));

describe('elke straat in je gebied kiezen', () => {
  it('vindt een echte straat, hoe je hem ook typt', () => {
    expect(existsSync(`public${adresbestand(epe)}`)).toBe(true);
    for (const t of ['Hopstraat Epe', 'epe hopstraat', 'hopstr', 'hop straat', 'Hopstraat 12, Epe', 'hosptraat epe']) {
      const o = ontleed(t, [epe, vaassen]);
      expect(zoekRegels(o.in.map(lees), o.straat)[0], t).toMatchObject({ straat: 'Hopstraat', plaats: 'Epe' });
    }
    expect(ontleed('Hopstraat 12, Epe', [epe, vaassen])).toEqual({ straat: 'hopstraat', nr: '12', in: [epe] });
  });
  it('vindt niets als de straat er niet is', () => {
    expect(zoekRegels([lees(epe)], 'qwertystraat')).toEqual([]);
    expect(zoekRegels([lees(epe)], 'ho')).toEqual([]);
  });
  it('geeft de plek van het huisnummer, en anders het midden van de straat', () => {
    const x = zoekRegels([lees(epe)], 'hopstraat')[0],
      a = plekVan(x, '8')!,
      b = plekVan(x, '9999')!;
    expect(a.ll[0]).toBeCloseTo(epe.ll[0], 1);
    expect(b.nrs![0]).not.toBe('9999');
    expect(keurExtra(a)).toEqual(a);
  });
  it('alleen een meldkamer van een dienst krijgt er straten bij', () => {
    expect(kanMeer('korps_abcdEFGH_3')).toBe(true);
    for (const k of [undefined, 'standaard', 'aB3dE6gH9', 'korps_../x']) expect(kanMeer(k)).toBe(false);
  });
  it('de straat doet mee in de dienst, zonder dat adressen van meldingen verschuiven', () => {
    const s = nieuwSpel(
      {
        duur: 999,
        drukte: 'rustig',
        kamer: {
          ...STANDAARD,
          id: 'korps_abcdEFGH_3',
        },
      },
      5,
    );
    const voor = adressen().map((p) => p.id),
      p = plekVan(zoekRegels([lees(epe)], 'hopstraat')[0], '8')!;
    doe(s, { d: 'plek', p }, () => null);
    doe(s, { d: 'plek', p }, () => null);
    expect(kentPlek(p.id)).toBe(true);
    expect(s.kamer!.plekken.filter((x) => x.bij)).toHaveLength(1);
    expect(adressen().map((x) => x.id)).toEqual(voor);
    doe(s, { d: 'nieuw', veld: { plek: p.id, nr: '8' } }, () => null);
    expect(incidentNu(s)!.plek).toBe(p.id);
    for (let i = 0; i < 90; i++) doe(s, { d: 'plek', p: { ...p, id: `x${i}-1` } }, () => null);
    expect(s.kamer!.plekken.filter((x) => x.bij)).toHaveLength(MEERSTRATEN);
  });
  it('weigert een plek die niet klopt', () => {
    const g = { id: 'xa-b', straat: 'A', plaats: 'B', ll: [6, 52], soort: 'adres' };
    expect(keurExtra(g)).toBeTruthy();
    for (const f of [null, 3, { ...g, id: 's1' }, { ...g, ll: [0, 0] }, { ...g, straat: 5 }, { ...g, ll: 'x' }])
      expect(keurExtra(f)).toBeNull();
  });
  it('zoekt alleen in de plaatsen van de dienst', () => {
    const l = plaatsenBij(
      {
        ...STANDAARD,
        plekken: [{ id: 's1', straat: 'Koeweg', plaats: 'Epe', ll: epe.ll, soort: 'adres' }],
      },
      NL.plaats,
    );
    expect(l).toEqual([epe]);
  });
});
