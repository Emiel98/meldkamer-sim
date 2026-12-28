import { afterEach, describe, expect, it } from 'vitest';
import { STANDAARD } from '../src/spel/kamer';
import { vast } from '../src/spel/eenheden';
import { STANDAARDREALISME } from '../src/spel/realisme';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { behandel } from '../src/spel/sim/patient';
import { schat, type Routes } from '../src/spel/route';
import { doe, gesprekNu, type Incident, nieuwSpel, type Spel, stap, zaakVan } from '../src/spel/sim';
import { helpers, hulpMaal, kanHelpen } from '../src/spel/sim/meehelpen';

const R: Routes = (a, b) => schat(a, b);
const SOORT = 'container';
/** Eén containerbrand met zoveel tankautospuiten. Na `later` seconden werk komt er nog een bij. */
function speel(wagens: number, later?: number, ook: string[] = []): { s: Spel; i: Incident } {
  const s = nieuwSpel({ duur: 7200, drukte: 'rustig', kamer: STANDAARD }, 5);
  s.rooster = [];
  s.gepland = 1e9;
  doe(s, { d: 'extra', m: SOORT, w: 1 }, R);
  stap(s, 1, R);
  doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
  const { m, w } = zaakVan(s, gesprekNu(s)!.zaak);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  doe(s, { d: 'ophangen' }, R);
  const i = s.incidenten[0],
    ts = s.eenheden.filter((e) => vast(e.id).rol === 'TS').map((e) => e.id),
    zet = (l: string[]): void => {
      for (const id of l) {
        const e = s.eenheden.find((x) => x.id === id)!;
        // Ze staan er al naast, zodat iedereen tegelijk aankomt.
        e.plek = i.plek!;
        e.status = 'AR';
        e.incident = i.id;
        e.rit = {
          delen: [{ van: e.plek, naar: i.plek!, a: 0, b: 1 }],
          naar: i.plek!,
          begon: s.tijd,
          duur: 1,
          prio: 1,
        } as never;
        i.eenheden.push(id);
        i.ingezet.push(id);
      }
    };
  expect(ts.length).toBeGreaterThan(wagens);
  zet([...ts.slice(0, wagens), ...ook]);
  let bij = false;
  for (let t = 0; t < 4000 && i.status === 'open'; t++) {
    stap(s, 1, R);
    if (later !== undefined && !bij && i.compleet !== undefined && s.tijd - i.compleet >= later) {
      bij = true;
      zet([ts[wagens]]);
    }
  }
  return { s, i };
}
/** Hoe lang het werk duurde. */
const duur = ({ i }: { i: Incident }): number => i.klaarOp! - i.compleet!;

describe('extra voertuigen helpen mee', () => {
  it('een tot drie van de juiste soort maken het werk steeds korter, en meer dan drie niet', () => {
    const nodig = [{ rol: ['TS' as const], n: 1 }];
    expect(helpers(nodig, ['TS'])).toBe(0);
    expect(helpers(nodig, ['TS', 'TS'])).toBe(1);
    expect(helpers(nodig, ['TS', 'TS', 'TS', 'TS', 'TS'])).toBe(3);
    expect(helpers(nodig, ['TS', 'NH', 'AMB'])).toBe(0);
    expect(kanHelpen([{ rol: ['AMB'], n: 1 }], 'AMB')).toBe(false);
    [1, 0.7, 0.5, 0.4, 0.34, 0.31, 0.31].forEach((x, n) => expect(hulpMaal(n, 30)).toBeCloseTo(x, 5));
    const met = (extra: number): number => {
      zetRegels({ ...STANDAARDREGELS, realisme: { ...STANDAARDREALISME, extra } });
      const n = helpers(nodig, ['TS', 'TS', 'TS', 'TS', 'TS', 'TS', 'TS']);
      zetRegels(null);
      return n;
    };
    expect([met(1), met(5)]).toEqual([1, 5]);
    expect(hulpMaal(3, 0)).toBe(1);
    expect(hulpMaal(3, 45)).toBe(0.25);
  });
  it('in een dienst is een containerbrand met een extra wagen eerder klaar, zonder strafpunt', () => {
    const een = speel(1),
      twee = speel(2);
    expect(duur(twee) / duur(een)).toBeCloseTo(0.7, 2);
    expect(twee.i.overbodig).toBe(0);
    expect(twee.i.status).toBe('afgehandeld');
  });
  it('komt de extra wagen pas tijdens het werk, dan telt hij voor de rest', () => {
    const een = duur(speel(1)),
      later = duur(speel(1, 120));
    expect(later).toBeLessThan(een - 30);
    expect(later).toBeGreaterThan(een * 0.7);
  });
  it('een voertuig dat hier niets kan, helpt niet en kost nog steeds een punt', () => {
    const { s } = speel(1),
      am = s.eenheden.find((e) => vast(e.id).rol === 'AMB')!.id,
      met = speel(1, undefined, [am]);
    expect(met.i.overbodig).toBe(1);
    expect(duur(met)).toBeCloseTo(duur(speel(1)), 0);
  });
});

describe('hoe lang een melding duurt', () => {
  afterEach(() => zetRegels(null));
  const zet = (x: object): void => zetRegels({ ...STANDAARDREGELS, realisme: { ...STANDAARDREALISME, ...x } });
  it('het beheer maakt al het werk korter of langer', () => {
    const gewoon = duur(speel(1));
    zet({ werk: 50 });
    expect(duur(speel(1))).toBeCloseTo(gewoon / 2, 0);
    expect(behandel(2)).toBe(225);
    zet({ werk: 200 });
    expect(duur(speel(1))).toBeCloseTo(gewoon * 2, 0);
    // De bovengrens gaat voor.
    zet({ werk: 200, duur: 3 });
    expect(duur(speel(1))).toBeCloseTo(180, 0);
  });
  it('het beheer kiest hoeveel een extra voertuig scheelt', () => {
    const gewoon = duur(speel(1));
    zet({ hulp: 0 });
    expect(duur(speel(2))).toBeCloseTo(gewoon, 0);
    zet({ hulp: 45 });
    expect(duur(speel(2))).toBeCloseTo(gewoon * 0.55, 0);
  });
});

describe('hoe lang een melding hooguit duurt', () => {
  const grens = (duur?: number): void =>
    zetRegels({ ...STANDAARDREGELS, realisme: { ...STANDAARDREALISME, duur: duur as number } });
  afterEach(() => zetRegels(null));
  it('kort een langere melding in, en een kortere niet', () => {
    const gewoon = duur(speel(1));
    grens(3);
    expect(gewoon).toBeGreaterThan(180);
    expect(duur(speel(1))).toBeCloseTo(180, 0);
    // Extra hulp maakt het dan nog korter.
    expect(duur(speel(2))).toBeCloseTo(126, 0);
    grens(60);
    expect(duur(speel(1))).toBeCloseTo(gewoon, 0);
  });
  it('geldt ook voor het helpen van een patiënt', () => {
    expect(behandel(2)).toBe(540);
    grens(5);
    expect(behandel(2)).toBe(210);
    grens(2);
    expect(behandel(1)).toBe(30);
  });
  it('0 en regels van voor deze instelling hebben geen grens', () => {
    const gewoon = duur(speel(1));
    for (const x of [0, undefined]) {
      grens(x);
      expect(duur(speel(1))).toBeCloseTo(gewoon, 5);
      expect(behandel(2)).toBe(540);
    }
  });
});
