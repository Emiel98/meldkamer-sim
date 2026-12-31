import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import {
  avonden,
  avondVan,
  avondVoor,
  keurAvond,
  keurAvondNu,
  samenAvond,
  soortTekst,
  STANDAARDAVOND,
  VASTEAVOND,
} from '../src/spel/avond';
import { GEWOON } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { melding, MELDINGEN, SOORTEN } from '../src/spel/meldingen';
import { doeRegels, STANDAARDREGELS, zetRegels, type RegelActie, type Regels } from '../src/spel/regels';
import { doe, nieuwSpel, perUurNu } from '../src/spel/sim';
import { SOORTGROEPEN } from '../src/spel/soortgroepen';
import { betrouwbaar } from '../src/spel/sync';

afterEach(() => zetRegels(null));
const pas = (r: Regels, a: RegelActie) => doeRegels(r, a, NL, GEWOON, 1e12, 'proef1');
const R = {} as never,
  uitgaan = avondVoor(STANDAARDREGELS, 'uitgaan')!,
  rooster = (avond?: typeof uitgaan) => {
    let al = 0,
      raak = 0;
    for (let z = 1; z < 25; z++) {
      const s = nieuwSpel({ duur: 7200, drukte: 'druk', begin: 22 * 3600, ...(avond ? { avond } : {}) }, z * 991);
      al += s.rooster.length;
      raak += s.rooster.filter((x) => uitgaan.soorten.includes(melding(x.m).soort[0])).length;
    }
    return { al, raak };
  };

describe('soort avond', () => {
  it('heeft vaste avonden die kloppen, met soorten die echt voorkomen', () => {
    const komt = new Set(MELDINGEN.filter((m) => !m.uit && !m.lastig && !m.na && !m.feest).map((m) => m.soort[0]));
    for (const id of VASTEAVOND) {
      expect(keurAvond(STANDAARDAVOND[id], id === 'oudnieuw'), id).toEqual(STANDAARDAVOND[id]);
      expect(
        STANDAARDAVOND[id].soorten.filter((x) => !komt.has(x)),
        id,
      ).toEqual([]);
    }
    // In het beheer kies je per groep, dus daar moet elke soort in staan.
    const inGroep = new Set(SOORTGROEPEN.flatMap((g) => g.l));
    expect(Object.keys(SOORTEN).filter((x) => komt.has(x as never) && !inGroep.has(x as never))).toEqual([]);
  });
  it('zet de extra meldingen boven op de standaardmeldingen', () => {
    const vast = rooster(),
      meer = rooster(uitgaan);
    expect(meer.al / vast.al).toBeGreaterThan(1.35);
    expect(meer.al / vast.al).toBeLessThan(1.65);
    // Wat er standaard al was, blijft er ongeveer evenveel.
    expect(Math.abs(meer.al - meer.raak - (vast.al - vast.raak)) / vast.al).toBeLessThan(0.15);
    expect(rooster({ ...uitgaan, extra: 0 })).toEqual(vast);
  });
  it('kan tijdens de dienst anders, en telt mee in het aantal per uur', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'druk', begin: 22 * 3600 }, 5),
      som = () => (['po', 'br', 'am'] as const).reduce((n, c) => n + perUurNu(s, c), 0),
      was = som();
    doe(s, { d: 'avond', a: uitgaan }, R);
    expect(s.avond).toEqual(uitgaan);
    expect(s.feestDoor).toBe('speler');
    expect(som()).toBeGreaterThan(was * 1.3);
    expect(betrouwbaar(s)).toBe(true);
    expect(betrouwbaar({ ...s, avond: { ...uitgaan, extra: 9999 } })).toBe(false);
    doe(s, { d: 'avond', a: { ...uitgaan, soorten: ['bestaatniet' as never] } }, R);
    expect(s.avond).toEqual(uitgaan);
    doe(s, { d: 'avond', a: avondVoor(STANDAARDREGELS, 'oudnieuw') }, R);
    expect(s.feest).toBe('oudnieuw');
    doe(s, { d: 'avond', a: null }, R);
    expect(s.feest).toBeUndefined();
    expect(s.avond).toBeUndefined();
    expect(som()).toBeCloseTo(was);
  });
  it('laat de leerdienst met rust', () => {
    expect(nieuwSpel({ duur: 7200, drukte: 'druk', les: true, avond: uitgaan }, 3).avond).toBeUndefined();
  });
  it('is helemaal in te stellen', () => {
    const doet = (r: Regels, a: RegelActie): Regels => {
      const u = pas(r, a);
      if ('fout' in u) throw new Error(u.fout);
      return u.r;
    };
    let r = doet(STANDAARDREGELS, {
      d: 'avond',
      id: 'voetbal',
      avond: { aan: true, naam: 'Derby', extra: '120', soorten: ['rellen', 'rellen', 'groep'] },
    });
    expect(avondVoor(r, 'voetbal')).toEqual({ id: 'voetbal', naam: 'Derby', extra: 120, soorten: ['rellen', 'groep'] });
    r = doet(r, { d: 'avond', id: 'zorg', avond: { ...STANDAARDAVOND.zorg, aan: false } });
    expect(avondVoor(r, 'zorg')).toBeNull();
    r = doet(r, { d: 'avond', avond: { naam: 'Kermis', extra: 40, soorten: ['val'] } });
    const { id } = r.avondeigen![0];
    expect(avondVoor(r, id)!.naam).toBe('Kermis');
    r = doet(r, { d: 'avond', id, avond: { naam: 'Kermis', extra: 60, soorten: ['val', 'onwel'] } });
    expect(r.avondeigen).toEqual([{ id, aan: true, naam: 'Kermis', extra: 60, soorten: ['val', 'onwel'] }]);
    const dubbel = { d: 'avond', avond: { naam: 'derby', extra: 40, soorten: ['val'] } } as const;
    expect(pas(r, dubbel)).toHaveProperty('fout');
    expect(pas(r, { d: 'avond', id: 'weg', avond: { ...STANDAARDAVOND.zorg } })).toHaveProperty('fout');
    r = doet(r, { d: 'avondweg', id });
    expect(avonden(r)).toHaveLength(VASTEAVOND.length);
    expect(avondVoor(r, id)).toBeNull();
  });
  it('weigert typfouten', () => {
    const goed = { aan: true, naam: 'Kermis', extra: 50, soorten: ['val'] };
    expect(keurAvond(goed)).not.toHaveProperty('fout');
    for (const x of [
      null,
      { ...goed, naam: 'x' },
      { ...goed, extra: 5 },
      { ...goed, extra: 301 },
      { ...goed, extra: '' },
      { ...goed, extra: '5o' },
      { ...goed, extra: 12.5 },
      { ...goed, soorten: [] },
      { ...goed, soorten: ['onzin'] },
      { ...goed, soorten: 'val' },
    ])
      expect(keurAvond(x), JSON.stringify(x)).toHaveProperty('fout');
    expect(keurAvond({ ...goed, extra: 50, soorten: [] }, true)).toHaveProperty('fout');
    expect(keurAvondNu({ id: '<b>', ...goed })).toBeNull();
  });
  it('zegt in woorden welke soorten het zijn', () => {
    expect(soortTekst([])).toBe('');
    expect(soortTekst(uitgaan.soorten)).toMatch(/ en nog \d+$/);
  });
  it('het beheer kiest voor iedereen of voor één speler, ook twee tegelijk', () => {
    const zet = (r: Regels, ids: unknown) => pas(r, { d: 'avondkeus', ids });
    const u = zet(STANDAARDREGELS, ['uitgaan', 'voetbal']);
    if ('fout' in u) throw new Error(u.fout);
    const a = avondVan(u.r, null, false)!;
    expect(a).toMatchObject({ id: 'uitgaan+voetbal', naam: 'Uitgaansavond en voetbalavond', extra: 100 });
    expect(a.delen).toHaveLength(2);
    expect(keurAvondNu(a)).toEqual(a);
    // Eén speler kan iets anders krijgen, ook niets.
    expect(avondVan(u.r, ['zorg'], false)!.id).toBe('zorg');
    expect(avondVan(u.r, [], false)).toBeNull();
    expect(zet(STANDAARDREGELS, ['uitgaan', 'voetbal', 'zorg'])).toHaveProperty('fout');
    expect(zet(STANDAARDREGELS, ['weg'])).toHaveProperty('fout');
    expect(zet(STANDAARDREGELS, [])).toHaveProperty('fout');
  });
  it('een keuze voor één speler komt ook aan in een dienst die al loopt', () => {
    const t = readFileSync(new URL('../src/ui/account.ts', import.meta.url), 'utf8');
    expect(t).toContain('acc.info.avond = a.avond;');
  });
  it('op 31 december komt oud en nieuw er vanzelf bij, tenzij dat uitstaat', () => {
    const r = { ...STANDAARDREGELS, avondkeus: ['uitgaan'] };
    const a = avondVan(r, null, true)!;
    expect(a.id).toBe('oudnieuw+uitgaan');
    expect(nieuwSpel({ duur: 7200, drukte: 'druk', avond: a }, 3).feest).toBe('oudnieuw');
    expect(avondVan({ ...r, avond: { oudnieuw: { ...STANDAARDAVOND.oudnieuw, aan: false } } }, null, true)!.id).toBe(
      'uitgaan',
    );
  });
  it('van twee avonden komt er van elk zoveel bij als ingesteld, en nooit te veel', () => {
    const a = samenAvond([
      { id: 'a', aan: true, naam: 'Eerste', soorten: ['val'], extra: 20 },
      { id: 'b', aan: true, naam: 'Tweede', soorten: ['vechten'], extra: 180 },
    ])!;
    let val = 0,
      vecht = 0;
    for (let z = 1; z < 40; z++)
      for (const x of nieuwSpel({ duur: 7200, drukte: 'druk', begin: 22 * 3600, avond: a }, z * 77).rooster) {
        if (melding(x.m).soort[0] === 'val') val++;
        if (melding(x.m).soort[0] === 'vechten') vecht++;
      }
    expect(vecht).toBeGreaterThan(val * 2);
    const vol = samenAvond([
      { id: 'a', aan: true, naam: 'Een', soorten: ['val'], extra: 300 },
      { id: 'b', aan: true, naam: 'Twee', soorten: ['onwel'], extra: 300 },
    ])!;
    expect(vol.extra).toBe(300);
  });
});
