import { afterEach, describe, expect, it } from 'vitest';
import { gebruikEigen, kanKopie, keurEigen, maakMelding, type EigenMelding } from '../src/spel/eigen';
import { ergerVan, naarErger } from '../src/spel/eigen-erger';
import { inzetregel } from '../src/spel/inzetlijst';
import { VASTE, type Nodig } from '../src/spel/meldingen';
import { proefMelding } from '../src/spel/proef';
import { regels, STANDAARDREGELS } from '../src/spel/regels';

/** Politie telt als politie, ook als het verkeerspolitie mag zijn. */
const kort = (l: Nodig[]): string[] => l.map((x) => `${x.n} ${x.rol.join('/').replace('NH/VK', 'NH')}`).sort();
const vast = (id: string) => VASTE.find((m) => m.id === id)!;
const goed = (x: object): EigenMelding => {
  const e = keurEigen(x);
  if ('fout' in e) throw new Error(e.fout);
  return e;
};
const stap = (x: object = {}): object => ({
  tekst: 'Het vuur slaat over naar de buren',
  erbij: [['TS', 1]],
  na: 90,
  ...x,
});
const pas = (id: string, ...erger: object[]): object => ({ id, van: id, erger });
afterEach(() => gebruikEigen(undefined));

describe('het beheer kiest hoe een melding erger wordt', () => {
  it('zet elke vaste melding om en weer terug, zonder dat er iets verandert', () => {
    const l = VASTE.filter((m) => m.erger);
    expect(l.length).toBeGreaterThan(200);
    for (const m of l) {
      const stappen = ergerVan(m),
        terug = { ...m, erger: naarErger(stappen, m) };
      expect(kort(inzetregel(terug).hoogst), m.id).toEqual(kort(inzetregel(m).hoogst));
      expect(ergerVan(terug), m.id).toEqual(stappen);
    }
  });
  it('voegt eenheden toe bovenop wat er al nodig was', () => {
    const e = goed(
        pas(
          'container',
          stap({
            erbij: [
              ['TS', 2],
              ['HW', 1],
              ['NH', 1],
            ],
          }),
        ),
      ),
      m = maakMelding(e),
      was = vast('container');
    const ts = (l: Nodig[]): number => l.find((x) => x.rol[0] === 'TS')?.n ?? 0;
    expect(e.erger![0].tekst).toBe('Het vuur slaat over naar de buren.');
    expect(ts(m.erger![0].nodig)).toBe(ts(was.nodig) + 2);
    expect(inzetregel(m).stappen.at(-1)!.erbij).toContainEqual({ rol: ['HW'], n: 1 });
    expect(goed(e)).toEqual(e);
  });
  it('een melding die nooit erger werd, kan het nu wel, en andersom', () => {
    const gewoon = VASTE.find((m) => !m.erger && !m.groot && kanKopie(m) && m.nodig.some((x) => x.rol[0] === 'TS'))!,
      e = goed(pas(gewoon.id, stap()));
    expect(maakMelding(e).erger).toHaveLength(1);
    expect(proefMelding(e)).toMatchObject({ cijfer: expect.any(Number) });
    expect((proefMelding(e) as { cijfer: number }).cijfer).toBeGreaterThanOrEqual(7.5);
    const uit = goed(pas('container'));
    expect(uit.erger).toEqual([]);
    expect(maakMelding(uit).erger).toBeUndefined();
    // Niets aangeraakt: dan blijft het zoals het was, en is er niets te bewaren.
    expect(goed({ id: 'container', van: 'container' }).erger).toBeUndefined();
    expect(maakMelding(goed({ id: 'container', van: 'container' })).erger).toEqual(vast('container').erger);
  });
  it('verandert wie er meteen nodig is, dan komt er nog steeds evenveel bij', () => {
    const was = ergerVan(vast('laadpaal')),
      m = maakMelding(
        goed({
          id: 'laadpaal',
          van: 'laadpaal',
          nodig: [
            ['TS', 3],
            ['NH', 1],
          ],
        }),
      );
    expect(ergerVan(m)).toEqual(was);
  });
  it('speelt drie stappen met meer haast en een patiënt die achteruitgaat na', () => {
    const e = goed(
      pas(
        'laadpaal',
        stap(),
        stap({
          tekst: 'De gevel brandt mee.',
          erbij: [
            ['HW', 1],
            ['OVD', 1],
          ],
        }),
        stap({ tekst: 'Er valt een muur om.', erbij: [['HV', 1]], beller: 'Het gaat helemaal mis hier!' }),
      ),
    );
    expect(maakMelding(e).erger).toHaveLength(3);
    const p = proefMelding(e);
    expect(p, JSON.stringify(p)).toHaveProperty('cijfer');
    expect((p as { cijfer: number }).cijfer).toBeGreaterThanOrEqual(7.5);
    // Het naspelen verandert de instellingen niet.
    expect(regels()).toBe(STANDAARDREGELS);
  });
  it.each([
    [[stap(), stap(), stap(), stap()], 'hooguit 3'],
    [[stap({ tekst: '' })], 'eenheid dan ziet'],
    [[stap({ tekst: 'Kijk {geheim} daar' })], 'eenheid dan ziet'],
    [[stap({ erbij: [] })], 'welke eenheden'],
    [[stap({ erbij: [['TS', 9]] })], 'vier van elk'],
    [
      [
        stap({
          erbij: [
            ['TS', 1],
            ['HW', 1],
            ['HV', 1],
            ['WO', 1],
            ['OVD', 1],
          ],
        }),
      ],
      '4 soorten',
    ],
    [[stap({ na: 5 })], 'na aankomst'],
    [[stap({ prio: 3 })], 'prioriteit'],
    [[stap({ slechter: 'Hartstilstand' })], 'geen patiënt'],
    ['nee', 'hooguit'],
  ] as [unknown, string][])('weigert %j', (erger, t) => {
    const e = keurEigen({ id: 'container', van: 'container', erger });
    expect('fout' in e ? e.fout : '').toContain(t);
  });
  it('bij een groot incident kan het er niet bij', () => {
    const e = keurEigen(pas('bandenopslag', stap()));
    expect('fout' in e ? e.fout : '').toContain('groot incident');
  });
});
