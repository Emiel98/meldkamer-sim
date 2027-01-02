import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { rijMaal } from '../src/spel/bijzonder';
import { instellingen, wijzigingen } from '../src/spel/instellingen';
import { GEWOON, pechKans, rang, salaris, uitrukVan, WAGEN } from '../src/spel/korps';
import { beginNiveau, telNiveau, trede } from '../src/spel/niveau';
import { keurPlus, plusFout, PLUSKEYS, PLUSVELDEN, UITRUK, type PlusRegels } from '../src/spel/plus';
import { doeRegels, STANDAARDREGELS, zetRegels, type Regels } from '../src/spel/regels';
import { schat, vertrekMaal, type Routes } from '../src/spel/route';
import { nieuwSpel } from '../src/spel/sim';
import { behandel } from '../src/spel/sim/patient';
import { betrouwbaar } from '../src/spel/sync';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
const zet = (p: Partial<PlusRegels>): void => zetRegels({ ...STANDAARDREGELS, plus: p });
const terug = (r: Regels, id: string): Regels => {
  const u = doeRegels(r, { d: 'gewoon', id }, {} as never, GEWOON, 1, 'x');
  if ('fout' in u) throw new Error(`${id}: ${u.fout}`);
  return u.r;
};
afterEach(() => zetRegels(null));

/** Van elke soort instelling staat er iets anders dan gewoon. */
const ANDERS: Regels = {
  ...STANDAARDREGELS,
  wagen: { NH: 1 },
  post: { po: 2 },
  les: { hond: 3 },
  lesMinuten: { hond: 4 },
  schoolPrijs: { po: 5 },
  lokaalPrijs: 6,
  lokaalCapaciteit: 7,
  schoolMaximum: 8,
  sollicitatieMinuten: 9,
  mens: 10,
  start: 11,
  loon: 90,
  lestijd: 80,
  mis: [1, 2],
  teveel: { po: 1, br: 2, am: 3 },
  blijft: 20,
  drone: {
    aan: false,
    procent: { brand: 1, buiten: 2, zoek: 3, weg: 4 },
    minuut: 50,
    eigen: 20,
    regio: 80,
    prijs: 1,
  },
  erger: { aan: false, kans: 1, laat: 200 },
  begin: {
    wagens: 1,
    mensen: { po: 7, br: 7, am: 7 },
    posten: 1,
    drone: true,
    vanaf: { HW: 10 },
    welkom: 'Hallo',
  },
  week: { aan: false, vanzelf: 1, maal: 50, eigen: [] },
  avond: { zorg: { aan: false, naam: 'Drukke zorg', soorten: ['hart'], extra: 80 } },
  plus: { celAan: 0, rang1: 50, niv3Gem: 8.5, uitrukTS: 30 },
};

describe('alle instellingen', () => {
  it('heeft voor alles een naam en een waarde, en elk pad één keer', () => {
    const l = instellingen(STANDAARDREGELS, GEWOON);
    expect(new Set(l.map((x) => x.id)).size).toBe(l.length);
    for (const x of l) {
      expect(x.naam, x.id).toBeTruthy();
      expect(`${x.naam}${x.nu}${x.gewoon}`, x.id).not.toMatch(/undefined|NaN|object/);
      expect(x.anders, x.id).toBe(false);
    }
  });
  it('kent elk onderdeel van de regels, zodat er later niets wordt vergeten', () => {
    const tekst = readFileSync(new URL('../src/spel/regels.ts', import.meta.url), 'utf8'),
      blok = tekst.slice(tekst.indexOf('export interface Regels {'), tekst.indexOf('export const STANDAARDMIS')),
      velden = [...blok.matchAll(/^ {2}(?:\/\*\*.*?\*\/ )?(\w+)\??:/gm)].map((m) => m[1]),
      al = new Set(instellingen(STANDAARDREGELS, GEWOON).map((x) => x.id.split('.')[0]));
    // Dit zijn geen waarden: `v` en `prijzen` houdt het spel zelf bij, `fotosOud` ook, de rest zijn lijsten met elk een eigen scherm.
    const lijsten = [
      'v',
      'prijzen',
      'acties',
      'bij',
      'weg',
      'bericht',
      'links',
      'avondkeus',
      'eigen',
      'events',
      'seizoeneigen',
      'avondeigen',
      'fotosOud',
    ];
    expect(velden.filter((x) => !al.has(x) && !lijsten.includes(x))).toEqual([]);
  });
  it('zet één instelling terug zonder de rest te raken', () => {
    const was = instellingen(ANDERS, GEWOON).filter((x) => x.anders);
    expect(was.length).toBeGreaterThan(40);
    for (const x of was) {
      const nu = instellingen(terug(ANDERS, x.id), GEWOON).filter((y) => y.anders);
      expect(
        nu.map((y) => y.id),
        x.id,
      ).toEqual(was.filter((y) => y !== x).map((y) => y.id));
    }
  });
  it('zet alles terug, behalve premium en wat het beheer zelf maakte', () => {
    const premium = {
        aan: false,
        deel: { tempo: false, drone: true, onderhoud: true, paneel: true },
        max: 4,
      },
      r = terug({ ...ANDERS, weg: ['p1'], premium }, 'alles');
    expect(
      instellingen(r, GEWOON)
        .filter((x) => x.anders)
        .map((x) => x.id),
    ).toEqual(['premium.deel.tempo', 'premium.max']);
    expect(r.weg).toEqual(['p1']);
    expect(r.plus).toBeUndefined();
  });
  it('weigert wat al gewoon is of niet bestaat', () => {
    for (const id of ['loon', 'v', '__proto__.x', 'acties', ''])
      expect(doeRegels(STANDAARDREGELS, { d: 'gewoon', id }, {} as never, GEWOON, 1, 'x')).toHaveProperty('fout');
  });
});

describe('wat eerst vast in het spel zat', () => {
  it('blijft zonder instelling precies zoals het was', () => {
    for (const [r, w] of Object.entries(WAGEN)) expect(w.uitruk).toBe(UITRUK[r as keyof typeof UITRUK]);
    expect([1, 2, 3].map((p) => vertrekMaal(p as 1 | 2 | 3))).toEqual([1, 1.4, 2]);
    expect([0, 40, 160, 420, 900].map((xp) => rang({ xp }))).toEqual([0, 1, 2, 3, 4]);
    expect([84, 85, 100].map((slijt) => pechKans({ slijt } as never))).toEqual([0, 0.06, 0.14]);
    expect([1, 2, 3].map((k) => behandel(k as 1 | 2 | 3))).toEqual([480, 540, 420]);
    expect([trede(2).n, trede(2).gem, trede(3).n, trede(3).gem]).toEqual([15, 7, 100, 7.5]);
  });
  it('volgt het beheer', () => {
    zet({ uitrukTS: 30, vertrek2: 300, rang1: 10, pechNa: 20, pechKans: 50, zorgRood: 2, rijTijd: 200, loon1: 9000 });
    expect(uitrukVan({ rol: 'TS' } as never, [])).toBe(30);
    expect(vertrekMaal(2)).toBe(3);
    expect(rang({ xp: 10 })).toBe(1);
    expect(pechKans({ slijt: 20 } as never)).toBe(0.5);
    expect(behandel(1)).toBe(120);
    expect(rijMaal(nieuwSpel({ duur: 999, drukte: 'rustig' }, 1))).toBe(2);
    const na = salaris('woningbrand', 7.5);
    zetRegels(null);
    expect(na - salaris('woningbrand', 7.5)).toBe(7000);
  });
  it('laat een speler met een lager doel eerder een niveau hoger komen', () => {
    zet({ niv2Na: 2, niv2Gem: 6 });
    let s = beginNiveau(0, []);
    for (let i = 0; i < 2; i++) s = telNiveau(s, 6);
    expect(s.top).toBe(2);
  });
  it('bewaart een cijfer met een komma en weigert een verkeerde volgorde', () => {
    expect(keurPlus({ niv2Gem: 6.55 })).toEqual({ niv2Gem: 6.6 });
    expect(plusFout({ rang1: 500 })).toContain('derde rang');
    expect(
      doeRegels(STANDAARDREGELS, { d: 'plus', plus: { niv2Na: 100 } }, {} as never, GEWOON, 1, 'x'),
    ).toHaveProperty('fout');
  });
  it.each(['min', 'max'] as const)('blijft spelen met alles op %s', (kant) => {
    zet({
      ...Object.fromEntries(PLUSKEYS.map((k) => [k, PLUSVELDEN[k][kant]])),
      planAan: 1,
      celAan: 1,
      dienstPo: 1,
      dienstBr: 1,
      dienstAm: 1,
    });
    for (const m of ['woningbrand', 'winkeldief', 'reanimatie']) {
      const { s, i } = goedeSpeler(m, R);
      expect(i.status, m).toBe('gesloten');
      expect(betrouwbaar(s), m).toBe(true);
    }
  });
});

describe('nakijken voordat het bewaard wordt', () => {
  const zet = (plus: Record<string, number>, oud: Regels = STANDAARDREGELS) =>
    wijzigingen(oud, { ...oud, plus: { ...oud.plus, ...plus } }, GEWOON);
  it('laat zien wat er verandert, met de oude en de nieuwe waarde', () => {
    expect(zet({})).toEqual([]);
    expect(zet({ plekTS: 8 })).toEqual([{ naam: 'Tankautospuit: maximaal aantal mensen', oud: '7', nu: '8' }]);
  });
  it('waarschuwt bij een sprong die op een typefout lijkt', () => {
    const vreemd = (plus: Record<string, number>, oud?: Regels): boolean => zet(plus, oud).some((x) => x.opvallend);
    // Een nul te veel, een nul te weinig, of helemaal gratis.
    expect([vreemd({ PBPrijs: 100000 }), vreemd({ PBPrijs: 1000 }), vreemd({ PBPrijs: 0 })]).toEqual([
      true,
      true,
      true,
    ]);
    expect([vreemd({ PBPrijs: 12000 }), vreemd({ plekTS: 8 }), vreemd({ PBAan: 0 })]).toEqual([false, false, false]);
    // Terug naar gewoon is nooit vreemd.
    expect(vreemd({ PBPrijs: PLUSVELDEN.PBPrijs.gewoon }, { ...STANDAARDREGELS, plus: { PBPrijs: 500000 } })).toBe(
      false,
    );
  });
  it('laat per voertuig hooguit twee mensen meer toe dan gewoon', () => {
    expect([PLUSVELDEN.plekTS.max, PLUSVELDEN.PBPlek.max, PLUSVELDEN.PBCel.max, PLUSVELDEN.patAMB.max]).toEqual([
      9, 8, 4, 3,
    ]);
    expect(keurPlus({ PBCel: 9 })).toMatchObject({ fout: expect.stringMatching(/kies 0 tot 4/) });
  });
});
