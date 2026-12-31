import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { rechtenVoor, SPELRECHT } from '../src/spel/beheerrecht';
import {
  keurBeheernaam,
  keurPin,
  keurRechten,
  magDit,
  oudeRechten,
  RECHTEN,
  RECHTGROEP,
  ROLKEUZE,
  wisselRecht,
} from '../src/spel/beheerders';
import { GEWOON } from '../src/spel/korps';
import { STANDAARDREGELS, type RegelActie } from '../src/spel/regels';

describe('beheerders', () => {
  it('de hoofdbeheerder mag alles, een ander alleen wat is aangevinkt', () => {
    const hoofd = { naam: 'A', hoofd: true, rechten: [] },
      ander = { naam: 'B', hoofd: false, rechten: keurRechten(['spelers']) };
    for (const r of RECHTEN) {
      expect(magDit(hoofd, r)).toBe(true);
      expect(magDit(ander, r)).toBe(r === 'spelers');
      expect(magDit(null, r)).toBe(false);
    }
  });
  it('onbekende rechten vallen weg', () => {
    expect(keurRechten(['wissen', 'alles', 'hoofd', 5, 'wissen'])).toEqual(['wissen']);
    for (const x of [null, 'spelers', {}, 7]) expect(keurRechten(x)).toEqual([]);
  });
  it('een service-pin is vier tot acht cijfers en niet te raden', () => {
    for (const p of ['4071', '902847', ' 55210 ']) expect(keurPin(p)).toBe(p.trim());
    for (const p of ['123', '1234', '8765', '0000', '123456789', '12a4', '', null, 4071]) expect(keurPin(p)).toBeNull();
  });
  it('namen', () => {
    for (const n of ['Emiel', 'Søren_1', 'beheer']) expect(keurBeheernaam(` ${n} `)).toBe(n);
    for (const n of ['ab', 'Een Twee', '<b>x</b>', 'x'.repeat(21), null, 5]) expect(keurBeheernaam(n)).toBeNull();
  });
  it('elk recht staat één keer in het formulier', () => {
    expect(RECHTGROEP.flatMap((g) => g.l).sort()).toEqual([...RECHTEN].sort());
    for (const k of ROLKEUZE) expect(keurRechten(k.l)).toHaveLength(k.l.length);
  });
  it('ongezien meekijken gaat samen met meekijken', () => {
    expect(wisselRecht([], 'ongezien')).toEqual(['meekijken', 'ongezien']);
    expect(wisselRecht(['meekijken', 'ongezien'], 'meekijken')).toEqual([]);
  });
  it('wie vroeger de spelregels mocht aanpassen, houdt alles', () => {
    for (const r of SPELRECHT) expect(oudeRechten(['regels'])).toContain(r);
    expect(oudeRechten(['spelers'])).toEqual(['spelers']);
  });
  const vraagt = (a: unknown): string[] => rechtenVoor(a as RegelActie, STANDAARDREGELS, GEWOON);
  it('elke wijziging van de regels heeft een eigen recht', () => {
    expect(vraagt({ d: 'links' })).toEqual(['berichten']);
    expect(vraagt({ d: 'avondkeus' })).toEqual(['acties']);
    expect(vraagt({ d: 'munten' })).toEqual(['premium']);
    expect(vraagt({ d: 'foto' })).toEqual(['diensten']);
    expect(vraagt({ d: 'melding' })).toEqual(['meldingen']);
    expect(vraagt({ d: 'prijzen' })).toEqual(['regels']);
    // Onzin van buiten geeft nooit zomaar toegang.
    for (const a of [null, {}, { d: 'toString' }, { d: 'zoietsbestaatniet' }, { d: 'gewoon', id: 'x' }])
      expect(vraagt(a)).toEqual(['regels']);
  });
  it('wie onderdelen van twee delen tegelijk wijzigt, heeft beide rechten nodig', () => {
    expect(vraagt({ d: 'plus', plus: { ritduur: 100 } })).toHaveLength(1);
    expect(vraagt({ d: 'plus', plus: {}, namen: { NH: 'x' } })).toEqual(['diensten']);
    expect(vraagt({ d: 'plus', plus: { ergensanders: 1 }, wagen: { NH: 1 } })).toEqual(['regels', 'diensten']);
    expect(vraagt({ d: 'gewoon', id: 'alles' })).toEqual(SPELRECHT);
    expect(vraagt({ d: 'gewoon', id: 'loon' })).toEqual(['regels']);
    expect(vraagt({ d: 'gewoon', id: 'erger.kans' })).toEqual(['meldingen']);
  });
  it('de server vraagt het bij elke wijziging na', () => {
    const t = readFileSync(new URL('../src/worker/zaal.ts', import.meta.url), 'utf8');
    expect(t).toContain('rechtenVoor(a, oud, GEWOON)');
    expect(t).toContain('recht.every(mag)');
  });
});
