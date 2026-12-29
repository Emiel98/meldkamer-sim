import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { gebruik, STANDAARD } from '../src/spel/kamer';
import { KMKAMER } from '../src/spel/kmproef';
import { soortHier, SOORTEN, type SoortId } from '../src/spel/meldingen';
import { bureaus, PLEKKEN, plekNaam, zetPlekken, type Plek } from '../src/spel/gebied';
import { fouten, zoekPlek, zoekSoort } from '../src/spel/zoek';
// Met een kazerne van de marechaussee staan er tien soorten meer in de lijst.
describe.each([STANDAARD, KMKAMER])('een soort zoeken door te typen in $id', (kamer) => {
  beforeEach(() => gebruik(kamer));
  afterEach(() => gebruik());
  const hier = (): [string, (typeof SOORTEN)[SoortId]][] =>
    Object.entries(SOORTEN).filter(([k]) => soortHier(k as SoortId));
  it('zonder tekst of met onzin komt er niets, en nooit de hele lijst', () => {
    expect(zoekSoort('')).toEqual([]);
    expect(zoekSoort('  ')).toEqual([]);
    expect(zoekSoort('xyzq')).toEqual([]);
    for (const l of 'abcdefghijklmnopqrstuvwxyz') expect(zoekSoort(l).length).toBeLessThanOrEqual(6);
  });
  it('elke soort vind je met zijn eigen naam, bovenaan', () => {
    for (const [k, x] of hier()) expect(zoekSoort(x.naam)[0], x.naam).toBe(k as SoortId);
  });
  it('elke soort vind je ook met een tikfout in het langste woord', () => {
    for (const [k, x] of hier()) {
      const w = x.naam.split(/[ ,]+/).sort((a, b) => b.length - a.length)[0];
      if (w.length < 6) continue;
      const m = Math.floor(w.length / 2);
      for (const t of [
        w.slice(0, m) + w[m + 1] + w[m] + w.slice(m + 2),
        w.slice(0, m) + w.slice(m + 1),
        w.slice(0, m) + 'x' + w.slice(m + 1),
      ])
        expect(zoekSoort(x.naam.replace(w, t)), `${x.naam}: ${t}`).toContain(k);
    }
  });
  it.each([
    ['brnad', 'brandwoning'],
    ['inbark', 'inbraak'],
    ['renaimatie', 'reanimatie'],
    ['schorsteen', 'schoorsteen'],
    ['spokrijder', 'spook'],
    ['winkeldeif', 'diefstal'],
    ['bevaling', 'bevalling'],
    ['huislijk geweld', 'huiselijk'],
  ])('%s begrijpt hij toch', (t, k) => {
    expect(zoekSoort(t)[0]).toBe(k);
  });
  it.each([
    ['hartaanval', 'hart'],
    ['mes', 'steek'],
    ['ongeluk', 'verkeer'],
    ['auto in brand', 'brandauto'],
    ['kind kwijt', 'kindkwijt'],
    ['koe', 'dierlos'],
    ['mountainbiker', 'bosongeval'],
    ['stroomstoring', 'stroom'],
    ['agressief', 'bedreiging'],
    ['agressie', 'bedreiging'],
    ['motor', 'verkeer'],
    ['motorrijder', 'verkeer'],
    ['verbrand', 'kind'],
    ['brandwond', 'kind'],
    ['hete thee', 'kind'],
    ['koorts', 'kind'],
  ])('%s staat niet in de naam, maar hij snapt het', (t, k) => {
    expect(zoekSoort(t)).toContain(k);
  });
  it('een baby is eerder ziek dan dat hij nog geboren wordt', () => {
    expect(zoekSoort('baby')[0]).toBe('kind');
    expect(zoekSoort('baby')).toContain('bevalling');
  });
  it.each([
    ['snijwond', 'val'],
    ['bloedt', 'val'],
    ['slagader', 'zwaar'],
    ['bloedneus', 'onwel'],
    ['oplichter', 'verdacht'],
    ['lantaarnpaal', 'wegdek'],
    ['ramkraak', 'inbraak'],
    ['matrixborden', 'snelwegschade'],
    ['drankje', 'vergift'],
  ])('een woord uit het verhaal van een beller: %s', (t, id) => {
    expect(zoekSoort(t)).toContain(id);
  });
  it('een kort woord midden in een ander woord telt niet', () => {
    expect(zoekSoort('uil')).toEqual(['gewonddier']);
  });
  it('telt tikfouten goed', () => {
    expect(fouten('brnad', 'brand', 2)).toBe(1);
    expect(fouten('inbrk', 'inbraak', 2)).toBe(1);
    expect(fouten('water', 'water', 1)).toBe(0);
    expect(fouten('kat', 'hond', 1)).toBe(2);
    expect(fouten('kat', 'katten', 1, true)).toBe(2);
  });
});

describe('een plaats zoeken door te typen', () => {
  const epe: Plek[] = [
    ['Hopstraat', 'Epe'],
    ['Hoofdstraat', 'Epe'],
    ['Beekstraat', 'Epe'],
    ['Eperweg', 'Heerde'],
    ['Hopveld', 'Vaassen'],
    ['Kerkstraat', 'Vaassen'],
    ['Dorpsstraat', 'Vaassen'],
    ['Burgemeester Weertsstraat', 'Epe'],
    ['1e Dwarsweg', 'Epe'],
    ['A50', 'Epe'],
  ].map(([straat, plaats], i) => ({ id: `e${i}`, straat, plaats, ll: [6, 52.3], soort: 'adres' }));
  const extra: Plek[] = [
    { id: 'z1', straat: 'Wagnerlaan', plaats: 'Arnhem', ll: [5.9, 52], soort: 'ziekenhuis', naam: 'Rijnstate' },
    { id: 'p1', straat: 'Beekweg', plaats: 'Epe', ll: [6, 52.3], soort: 'post', naam: 'Brandweer Epe' },
    {
      id: 'b1',
      straat: 'Hoofdweg',
      plaats: 'Epe',
      ll: [6, 52.3],
      soort: 'post',
      naam: 'Politiebureau Epe',
      politie: true,
    },
    { id: 'w1', straat: 'Kievitsveld', plaats: 'Emst', ll: [6, 52.3], soort: 'adres', aard: 'water' },
  ];
  const met = (f: () => void): void => {
      zetPlekken([...epe, ...extra]);
      try {
        f();
      } finally {
        zetPlekken(undefined);
      }
    },
    namen = (t: string, posten = false): string[] => zoekPlek(t, posten).lijst.map((p) => plekNaam(p.id));
  it('een stukje van de straat is genoeg, en een tikfout maakt niet uit', () =>
    met(() => {
      for (const t of [
        'hopst',
        'hosptraat epe',
        'Hopstraat, Epe',
        'epe hopstraat',
        'hop straat',
        'hopstaat',
        'hopstrat',
      ])
        expect(namen(t)[0], t).toBe('Hopstraat, Epe');
      expect(namen('weerts')[0]).toBe('Burgemeester Weertsstraat, Epe');
      expect(namen('burg weertsstraat')[0]).toBe('Burgemeester Weertsstraat, Epe');
    }));
  it('een plaats geeft de straten daar, niet de hele lijst', () =>
    met(() => {
      const g = zoekPlek('epe');
      expect(g.lijst.every((p) => p.plaats === 'Epe')).toBe(true);
      expect(g.lijst.length).toBeLessThanOrEqual(7);
      expect(zoekPlek('epe', false, 3)).toMatchObject({ meer: g.lijst.length + g.meer - 3 });
    }));
  it('vindt ziekenhuizen, water en bureaus, en posten alleen als dat mag', () =>
    met(() => {
      expect(namen('rijnstat')).toEqual(['Rijnstate']);
      expect(namen('ziekenhuis')).toEqual(['Rijnstate']);
      expect(namen('kievit')).toEqual(['Kievitsveld, Emst']);
      expect(namen('water emst')[0]).toBe('Kievitsveld, Emst');
      expect(namen('politie epe')[0]).toBe('Politiebureau Epe');
      expect(namen('brandweer epe')).not.toContain('Brandweer Epe');
      expect(namen('brandweer epe', true)[0]).toBe('Brandweer Epe');
      expect(bureaus()).toHaveLength(1);
    }));
  it('een straat die er niet is, geeft geen andere straten uit die plaats', () =>
    met(() => {
      expect(namen('Molenkampstraat Epe')).toEqual([]);
      expect(namen('epe molenkampstraat')).toEqual([]);
      expect(zoekPlek('hopstraat epe').half).toBeUndefined();
      expect(zoekPlek('hosptraat epe').half).toBe(true);
    }));
  it('haalt het huisnummer eruit, maar laat namen met een cijfer heel', () =>
    met(() => {
      expect(zoekPlek('hopstraat 12')).toMatchObject({ nr: '12', lijst: [{ id: 'e0' }] });
      expect(zoekPlek('hopstraat').nr).toBeUndefined();
      expect(namen('a50')).toEqual(['A50, Epe']);
      expect(namen('1e dwars')[0]).toBe('1e Dwarsweg, Epe');
    }));
  it('zonder tekst of met onzin komt er niets', () => {
    expect(zoekPlek('').lijst).toEqual([]);
    expect(zoekPlek('  ').lijst).toEqual([]);
    expect(zoekPlek('qqxzw').lijst).toEqual([]);
  });
  it('elke plek van de vaste meldkamer staat bovenaan met zijn eigen naam', () => {
    for (const p of PLEKKEN)
      expect(
        zoekPlek(plekNaam(p.id), true)
          .lijst.slice(0, 2)
          .map((q) => plekNaam(q.id)),
        p.id,
      ).toContain(plekNaam(p.id));
  });
});
