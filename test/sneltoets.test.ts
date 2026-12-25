import { describe, expect, it } from 'vitest';
import {
  ACTIES,
  actieVan,
  anders,
  keurToetsen,
  magToets,
  STANDAARDTOETSEN,
  toetsKort,
  toetsNaam,
  toetsVan,
  zetToets,
} from '../src/spel/sneltoets';
import { GROEPEN, VRAGEN, vragenIn } from '../src/spel/vragen';

describe('sneltoetsen', () => {
  it('standaard: F1 neemt op, 1 tot 6 zijn vragen, pijltjes zijn tabbladen', () => {
    const t = keurToetsen(undefined);
    expect(actieVan(t, 'F1')).toBe('opnemen');
    expect(['1', '2', '3', '4', '5', '6'].map((x) => actieVan(t, x))).toEqual([
      'vraag1',
      'vraag2',
      'vraag3',
      'vraag4',
      'vraag5',
      'vraag6',
    ]);
    expect(actieVan(t, 'ArrowLeft')).toBe('terug');
    expect(actieVan(t, 'ArrowRight')).toBe('verder');
    expect(actieVan(t, '7')).toBeUndefined();
    expect(actieVan(t, '')).toBeUndefined();
  });
  it('leest een aanslag: hoofdletters, cijfers op elk toetsenbord, en niets met Ctrl, Alt of Shift', () => {
    expect(toetsVan({ key: 'Q' })).toBe('q');
    expect(toetsVan({ key: '&', code: 'Digit1' })).toBe('1');
    expect(toetsVan({ key: '3', code: 'Numpad3' })).toBe('3');
    for (const m of ['ctrlKey', 'altKey', 'metaKey', 'shiftKey'])
      expect(toetsVan({ key: '1', code: 'Digit1', [m]: true })).toBe('');
  });
  it('toetsen van de browser of voor de knoppen kunnen niet', () => {
    for (const t of ['F5', 'F11', 'F12', 'Enter', 'Escape', 'Tab', ' ', '', 'Q', 'Dead', null, 1])
      expect(magToets(t)).toBe(false);
    for (const t of ['F1', 'F10', 'q', '9', 'ArrowUp', 'Home']) expect(magToets(t)).toBe(true);
  });
  it('een toets die al bezet is, ruilt', () => {
    const { toetsen, ruil } = zetToets(keurToetsen({}), 'opnemen', '3');
    expect(ruil).toBe('vraag3');
    expect(toetsen.opnemen).toBe('3');
    expect(toetsen.vraag3).toBe('F1');
    expect(new Set(Object.values(toetsen)).size).toBe(ACTIES.length);
    expect(zetToets(toetsen, 'opnemen', '3').ruil).toBeUndefined();
  });
  it('bewaart alleen wat anders is, en leest dat goed terug', () => {
    const { toetsen } = zetToets(keurToetsen({}), 'verder', 'q');
    expect(anders(toetsen)).toEqual({ verder: 'q' });
    expect(keurToetsen(JSON.parse(JSON.stringify(anders(toetsen))))).toEqual(toetsen);
    expect(anders(STANDAARDTOETSEN)).toEqual({});
  });
  it('kapotte of dubbele gegevens geven de standaardtoetsen', () => {
    for (const x of [null, 'x', 5, [], { opnemen: 'Enter' }, { opnemen: 7 }, { vraag1: '2' }])
      expect(keurToetsen(x)).toEqual(STANDAARDTOETSEN);
  });
  it('elke toets heeft een naam', () => {
    expect(toetsKort('ArrowLeft')).toBe('←');
    expect(toetsNaam('ArrowLeft')).toBe('Pijl links');
    expect(toetsNaam('q')).toBe('Q');
  });
  it('de cijfers volgen de knoppen van het tabblad', () => {
    expect(
      vragenIn('begin')
        .map((v) => v.id)
        .slice(0, 2),
    ).toEqual(['adres', 'plaats']);
    expect(GROEPEN.flatMap(([g]) => vragenIn(g))).toHaveLength(VRAGEN.length);
  });
});
