import { describe, expect, it } from 'vitest';
import { beginNiveau, niveauInfo, telNiveau, type Niveaustand } from '../src/spel/niveau';

const tel = (s: Niveaustand, ...l: number[]): Niveaustand => l.reduce(telNiveau, s);
const maal = (n: number, c: number): number[] => new Array<number>(n).fill(c);
const nieuw = beginNiveau(0, []);

describe('niveaus', () => {
  it('een nieuwe speler begint in de proeftijd', () => {
    expect(niveauInfo(nieuw)).toEqual({ top: 1, n: 0, van: 0, gem: 0 });
  });
  it('na precies 15 meldingen met gemiddeld een 7', () => {
    expect(tel(nieuw, ...maal(14, 10)).top).toBe(1);
    expect(tel(nieuw, ...maal(15, 7)).top).toBe(2);
    expect(tel(nieuw, ...maal(14, 7), 6.9).top).toBe(1);
  });
  it('na 100 met gemiddeld een 7,5', () => {
    expect(tel(nieuw, ...maal(99, 9)).top).toBe(2);
    expect(tel(nieuw, ...maal(100, 7.5)).top).toBe(3);
    expect(tel(nieuw, ...maal(99, 7.5), 7.4).top).toBe(2);
  });
  it('zakt nooit terug', () => {
    expect(tel(nieuw, ...maal(15, 8), ...maal(200, 3)).top).toBe(2);
    expect(tel(nieuw, ...maal(100, 8), ...maal(200, 3)).top).toBe(3);
  });
  it('een slecht begin haal je in, want de laatste meldingen tellen', () => {
    const s = tel(nieuw, ...maal(30, 4));
    expect(s.top).toBe(1);
    expect(tel(s, ...maal(15, 7)).top).toBe(2);
  });
  it('wie halverwege even goed genoeg was, heeft het niveau, ook binnen één zending', () => {
    expect(tel(nieuw, ...maal(15, 7), 3, 3, 3).top).toBe(2);
  });
  it('bewaart hooguit honderd cijfers', () => {
    const s = tel(nieuw, ...maal(500, 6));
    expect(s.l).toHaveLength(100);
    expect(s.n).toBe(500);
  });
  it('een bestaande speler neemt zijn meldingen en gemiddelde mee', () => {
    expect(beginNiveau(20, [{ op: 1, gem: 7.2, n: 20 }]).top).toBe(2);
    expect(
      beginNiveau(120, [
        { op: 1, gem: 8, n: 100 },
        { op: 2, gem: 7, n: 20 },
      ]).top,
    ).toBe(3);
    expect(beginNiveau(120, [{ op: 1, gem: 7.2, n: 120 }]).top).toBe(2);
    expect(beginNiveau(14, [{ op: 1, gem: 9, n: 14 }]).top).toBe(1);
    expect(tel(beginNiveau(14, [{ op: 1, gem: 9, n: 14 }]), 7).top).toBe(2);
    expect(beginNiveau(40, []).top).toBe(1);
  });
  it('het scherm rondt het gemiddelde nooit naar boven af', () => {
    expect(niveauInfo(tel(nieuw, 7, 7, 6.9)).gem).toBe(6.9);
    expect(niveauInfo(tel(nieuw, ...maal(15, 7), 9))).toEqual({ top: 2, n: 16, van: 16, gem: 7.1 });
  });
});
