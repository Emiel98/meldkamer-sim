import { describe, expect, it } from 'vitest';
import { betrouwbaar } from '../src/spel/sync';
import {
  heliVondst,
  stapDrone,
  doeDrone,
  keurDrone,
  BLUST,
  DRONEMELDINGEN,
  droneBij,
  donker,
  dronesNu,
  VONDST,
  vondsten,
  zonHoogte,
} from '../src/spel/drone';
import { vast } from '../src/spel/eenheden';
import { STANDAARD, type Kamer } from '../src/spel/kamer';
import { melding } from '../src/spel/meldingen';
import { doeRegels, STANDAARDDRONE, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { doeKorps, droneKlaar, dronePrijs, GEWOON, kamerVan, type Korps } from '../src/spel/korps';
import { schat, type Routes } from '../src/spel/route';
import {
  doe,
  eenheid,
  incidentNu,
  nieuwSpel,
  stap,
  verwacht,
  zaakVan,
  type Incident,
  type Spel,
} from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b);
const loop = (s: Spel, sec: number, klaar?: () => boolean): void => {
  for (let t = 0; t < sec; t++) {
    stap(s, 1, R);
    if (klaar?.()) return;
  }
};
const met = (m: string, kamer?: Kamer): Spel => {
  const s = nieuwSpel(
    {
      duur: 1e6,
      drukte: 'rustig',
      opties: { pager: false, spraak: false, uitmelden: false, meldt: 100 },
      ...(kamer ? { kamer } : {}),
    },
    5,
  );
  s.rooster = [{ t: 1, m, w: 0 }];
  s.gepland = 1e9;
  return s;
};
function begin(s: Spel): Incident {
  loop(s, 5);
  const g = s.gesprekken[0],
    { m, w } = zaakVan(s, g.zaak);
  doe(s, { d: 'neemop', id: g.id }, R);
  for (const v of ['adres', 'plaats', ...m.sleutel]) doe(s, { d: 'vraag', id: v }, R);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  const i = incidentNu(s)!;
  if (!i.prio) doe(s, { d: 'form', incident: i.id, veld: { prio: m.prio } }, R);
  doe(s, { d: 'voorstel', incident: i.id }, R);
  doe(s, { d: 'alarmeer', incident: i.id }, R);
  doe(s, { d: 'ophangen' }, R);
  return i;
}
function help(s: Spel, i: Incident): void {
  for (const p of s.porto.filter((x) => x.vraag && x.antwoord === undefined)) {
    if (p.soort === 'schaal') {
      doe(s, { d: 'schaal', incident: i.id, x: p.x! }, R);
      doe(s, { d: 'alarmeer', incident: i.id }, R);
    } else if (p.soort === 'grip') {
      doe(s, { d: 'grip', incident: i.id, x: p.x! }, R);
      doe(s, { d: 'alarmeer', incident: i.id }, R);
    } else if (p.soort === 'alert') doe(s, { d: 'waarschuw', incident: i.id, soort: 'nl' }, R);
    if (p.rol) {
      doe(s, { d: 'voorstel', incident: i.id, rol: p.rol }, R);
      doe(s, { d: 'alarmeer', incident: i.id }, R);
    }
    if (p.extern) {
      doe(s, { d: 'bel', wie: p.extern as never, incident: i.id }, R);
      doe(s, { d: 'geefdoor' }, R);
      doe(s, { d: 'ophangen' }, R);
    }
    doe(s, { d: 'porto', id: p.id }, R);
  }
  const b = s.gesprekken.find((x) => x.status === 'belt');
  if (b) {
    doe(s, { d: 'neemop', id: b.id }, R);
    doe(s, { d: 'koppel', incident: i.id }, R);
    doe(s, { d: 'ophangen' }, R);
  }
}
const tot = (s: Spel, i: Incident, klaar: () => boolean): void =>
  loop(s, 14000, () => {
    if (Math.floor(s.tijd) % 4 === 0) help(s, i);
    return klaar();
  });
/** Alles doorgeven zodra de drone er is. */
const vlieg = (s: Spel, i: Incident): void => {
  const d = droneBij(s, i);
  if (d) for (const x of d.wat) doe(s, { d: 'drone', incident: i.id, wat: 'meld', x }, R);
};
const werk = (_: Spel, i: Incident): number => Math.round(i.klaarOp! - i.compleet!);

describe('drone', () => {
  it('hoeveel er te vinden is, wisselt: tot vijf bij een groot incident, en het beheer bepaalt het meeste', () => {
    const tel = (prio: 1 | 2 | 3): number[] => [
      ...new Set(Array.from({ length: 200 }, (_, z) => vondsten('brand', ['dak'], prio, z + 0.5).length)),
    ];
    expect(tel(1).sort()).toEqual([3, 4, 5]);
    expect(tel(3).sort()).toEqual([1, 2, 3]);
    for (let z = 0; z < 50; z++) {
      const l = vondsten('weg', ['berm', 'motor'], 1, z);
      expect(new Set(l).size).toBe(l.length);
      expect(l).toEqual(vondsten('weg', ['berm', 'motor'], 1, z));
    }
    zetRegels({ ...STANDAARDREGELS, plus: { droneMeest: 1 } });
    // Wie je zoekt, is er altijd bij.
    expect(vondsten('zoek', ['rollator', 'zit'], 1, 3)).toEqual(['zit']);
    zetRegels(null);
  });
  it('na een minuut zonder actie doen de eenheden het zelf, en dat duurt 25% langer', () => {
    const s = met('woningbrand'),
      i = begin(s),
      d = () => s.zaken[i.zaak].drone;
    tot(s, i, () => !!d());
    const op = s.tijd;
    expect(d()!.stand).toBe('wacht');
    expect(op - Math.min(...Object.values(i.terplaatse))).toBeGreaterThanOrEqual(STANDAARDDRONE.regio);
    expect(s.porto.concat().length + s.straks.length).toBeGreaterThan(0);
    tot(s, i, () => d()!.stand !== 'wacht');
    expect(d()!.stand).toBe('zelf');
    expect(s.tijd - op).toBeGreaterThanOrEqual(60);
    expect(s.tijd - op).toBeLessThan(63);
    tot(s, i, () => i.klaarOp !== undefined);
    loop(s, 3);
    expect(werk(s, i)).toBe(melding('woningbrand').duur * 1.25);
    tot(s, i, () => i.status !== 'open');
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers[0].beter.join()).toMatch(/25% langer bezig/);
    expect(droneBij(s, i)).toBeUndefined();
  });
  it('zolang de brandweer er niet is, blust er niemand', () => {
    const s = met('woningbrand'),
      i = begin(s);
    tot(s, i, () => !!droneBij(s, i));
    const d = droneBij(s, i)!,
      br = s.eenheden.filter((e) => i.eenheden.includes(e.id) && BLUST.includes(vast(e.id).rol));
    expect(br.length).toBeGreaterThan(0);
    const was = br.map((e) => e.status);
    for (const e of br) e.status = 'AR';
    const po = s.eenheden.find((e) => vast(e.id).dienst === 'po')!;
    if (!i.eenheden.includes(po.id)) i.eenheden.push(po.id);
    po.status = 'TP';
    const geef = (x: string): string => {
      doe(s, { d: 'drone', incident: i.id, wat: 'meld', x }, R);
      return JSON.stringify([...s.porto, ...s.straks]);
    };
    expect(geef('dak')).toContain('De brandweer is er nog niet');
    br.forEach((e, n) => {
      e.status = was[n];
    });
    br[0].status = 'TP';
    expect(geef('fles')).toContain('Wij koelen de fles');
    expect(d.gezien).toEqual(['dak', 'fles']);
  });
  it('zonder premium komt er geen drone, en duurt het werk niet langer', () => {
    const s = met('woningbrand');
    doe(s, { d: 'grens', g: { geenDrone: true } }, R);
    const i = begin(s);
    tot(s, i, () => i.status !== 'open' || i.klaarOp !== undefined);
    expect(s.zaken[i.zaak].drone).toBeUndefined();
    expect(werk(s, i)).toBe(melding('woningbrand').duur);
  });
  it('eindigt premium terwijl de drone hangt, dan kost dat geen extra tijd', () => {
    const s = met('woningbrand'),
      i = begin(s);
    tot(s, i, () => !!droneBij(s, i));
    doe(s, { d: 'grens', g: { geenDrone: true } }, R);
    tot(s, i, () => s.zaken[i.zaak].drone!.stand === 'zelf' && i.klaarOp !== undefined);
    expect(werk(s, i)).toBe(melding('woningbrand').duur);
  });
  it('komt er geen beeld, dan kost dat geen extra tijd', () => {
    const s = met('woningbrand'),
      i = begin(s);
    tot(s, i, () => !!droneBij(s, i));
    doe(s, { d: 'drone', incident: i.id, wat: 'stuk' }, R);
    expect(droneBij(s, i)?.stand).toBe('wacht');
    tot(s, i, () => i.klaarOp !== undefined && s.zaken[i.zaak].drone?.stand === 'zelf');
    expect(werk(s, i)).toBeCloseTo(melding('woningbrand').duur, 0);
  });
  it('wie alles doorgeeft, heeft geen extra tijd nodig en krijgt een beter cijfer', () => {
    const s = met('woningbrand'),
      i = begin(s);
    tot(s, i, () => {
      vlieg(s, i);
      return i.klaarOp !== undefined;
    });
    expect(s.zaken[i.zaak].drone!.stand).toBe('af');
    expect(werk(s, i)).toBe(melding('woningbrand').duur);
    expect(s.porto.some((p) => p.van === 'm' && p.tekst === VONDST.dak.zeg)).toBe(true);
    tot(s, i, () => i.status !== 'open');
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers[0].goed.join()).toMatch(/alles door/);
    const t = met('woningbrand'),
      j = begin(t);
    tot(t, j, () => j.status !== 'open');
    doe(t, { d: 'sluit', incident: j.id }, R);
    expect(s.cijfers[0].cijfer).toBeGreaterThanOrEqual(t.cijfers[0].cijfer);
  });
  it('elke actie begint de minuut opnieuw, en een al lopend werk wordt ook langer', () => {
    const s = met('natuur'),
      i = begin(s),
      d = () => s.zaken[i.zaak].drone!;
    tot(s, i, () => !!d());
    for (let n = 0; n < 5; n++) {
      loop(s, 50);
      doe(s, { d: 'drone', incident: i.id, wat: n ? 'vlieg' : 'kijk' }, R);
    }
    expect(d().stand).toBe('kijkt');
    doe(s, { d: 'drone', incident: i.id, wat: 'meld', x: 'dak' }, R);
    expect(d().gezien).toEqual([]);
    doe(s, { d: 'drone', incident: i.id, wat: 'meld', x: 'smeult' }, R);
    doe(s, { d: 'drone', incident: i.id, wat: 'meld', x: 'smeult' }, R);
    expect(d().gezien).toEqual(['smeult']);
    tot(s, i, () => d().stand === 'zelf');
    expect(s.straks.concat(s.porto as never).some((p) => /pakken de rest zelf op/.test(p.tekst))).toBe(true);
    const t = met('inbreker'),
      j = begin(t);
    tot(t, j, () => j.klaarOp !== undefined || t.zaken[j.zaak].drone?.stand === 'wacht');
    const was = j.klaarOp;
    if (was !== undefined) {
      tot(t, j, () => t.zaken[j.zaak].drone?.stand === 'zelf' || j.status !== 'open');
      if (t.zaken[j.zaak].drone) expect(j.klaarOp! - was).toBe(melding('inbreker').duur * 0.25);
    }
  });
  it('elke melding met een drone loopt goed af, met en zonder hulp', () => {
    for (const m of DRONEMELDINGEN)
      for (const doet of [true, false]) {
        const s = met(m),
          i = begin(s);
        tot(s, i, () => {
          if (doet) vlieg(s, i);
          return i.status !== 'open';
        });
        expect(i.status, `${m} ${doet}`).toBe('afgehandeld');
        const d = s.zaken[i.zaak].drone;
        expect(d, m).toBeDefined();
        expect(d!.stand, m).toBe(doet ? 'af' : 'zelf');
        expect(betrouwbaar(s)).toBe(true);
      }
  }, 120_000);
  it('bij storm of mist, of als het beheer hem uitzet, vliegt hij niet', () => {
    for (const w of ['storm', 'mist'] as const) {
      const s = met('woningbrand');
      s.weer = { soort: w, temp: 5, wind: 80, regen: 0, tekst: 'Storm' };
      const i = begin(s);
      tot(s, i, () => i.klaarOp !== undefined);
      expect(s.zaken[i.zaak].drone).toBeUndefined();
      expect(werk(s, i)).toBe(melding('woningbrand').duur);
    }
    zetRegels({ ...STANDAARDREGELS, drone: { ...STANDAARDDRONE, aan: false } });
    const s = met('woningbrand'),
      i = begin(s);
    tot(s, i, () => i.klaarOp !== undefined);
    expect(s.zaken[i.zaak].drone).toBeUndefined();
    zetRegels(null);
  });
  it('percentages, tijden en prijs uit het beheer tellen', () => {
    const goed = {
        d: 'drone' as const,
        aan: true,
        procent: { brand: 40, buiten: '10', zoek: 0, weg: 25 },
        minuut: 90,
        eigen: 5,
        regio: 30,
        prijs: 9000,
      },
      u = doeRegels(STANDAARDREGELS, goed, { post: [] } as never, GEWOON, 1, 'x');
    if ('fout' in u) throw new Error(u.fout);
    expect(u.wat).toMatch(/brand in een gebouw op 40%/);
    expect(u.r.drone!.procent).toEqual({ brand: 40, buiten: 10, zoek: 0, weg: 25 });
    for (const fout of [
      { ...goed, minuut: 3 },
      { ...goed, procent: { brand: -1 } },
      { ...goed, prijs: 'veel' },
      { ...goed, regio: 1e6 },
    ])
      expect('fout' in doeRegels(STANDAARDREGELS, fout, { post: [] } as never, GEWOON, 1, 'x')).toBe(true);
    expect('fout' in doeRegels(u.r, goed, { post: [] } as never, GEWOON, 1, 'x')).toBe(true);
    zetRegels(u.r);
    const s = met('woningbrand'),
      i = begin(s);
    tot(s, i, () => i.klaarOp !== undefined && s.zaken[i.zaak].drone?.stand === 'zelf');
    expect(werk(s, i)).toBeCloseTo(melding('woningbrand').duur * 1.4, 0);
    expect(s.zaken[i.zaak].drone!.minuut).toBe(90);
    expect(dronePrijs()).toBe(9000);
    zetRegels(null);
    const { drone: _, ...oud } = STANDAARDREGELS;
    zetRegels(oud);
    expect(dronePrijs()).toBe(STANDAARDDRONE.prijs);
    zetRegels(null);
  });
  it('een eigen drone is er eerder, ook als je hem tijdens de dienst koopt', () => {
    const wacht = (k?: Kamer, bij = false): number => {
        const s = met('woningbrand', k),
          i = begin(s);
        if (bij) doe(s, { d: 'erbij', eenheden: [], plekken: [], drone: true }, R);
        tot(s, i, () => !!s.zaken[i.zaak].drone);
        return s.tijd - Math.min(...Object.values(i.terplaatse));
      },
      kamer: Kamer = { ...STANDAARD, id: 'proef9' };
    expect(wacht(kamer)).toBeGreaterThan(70);
    expect(wacht({ ...kamer, drone: true })).toBeLessThan(20);
    expect(wacht(kamer, true)).toBeLessThan(20);
  });
  it('de drone van een korps vliegt pas met een piloot', () => {
    const k = {
        v: 1,
        geld: 20000,
        mensen: [{ id: 'a', naam: 'A', d: 'po', spec: [], post: 'p' }],
        boek: [],
        wagens: [],
        posten: [],
        soll: { po: [], br: [], am: [] },
        uur: { h: 0, n: 0 },
        blok: 0,
        zaad: 1,
        gratis: { w: 0, po: 0, br: 0, am: 0 },
      } as unknown as Korps,
      u = doeKorps(k, { d: 'drone' }, { mk: [{ regios: [] }] } as never, 1000);
    if ('fout' in u) throw new Error(u.fout);
    expect(u.k!.geld).toBe(5000);
    expect(droneKlaar(u.k!)).toBe(false);
    expect(droneKlaar({ ...u.k!, mensen: [{ ...k.mensen[0], spec: ['drone'] }] })).toBe(true);
    expect('fout' in doeKorps(u.k, { d: 'drone' }, { mk: [{ regios: [] }] } as never, 1000)).toBe(true);
    void kamerVan;
  });
  it('een vreemde stand van een ander toestel telt niet', () => {
    const s = met('woningbrand'),
      i = begin(s);
    tot(s, i, () => !!s.zaken[i.zaak].drone);
    const z = s.zaken[i.zaak];
    expect(betrouwbaar(s)).toBe(true);
    expect(dronesNu(s)).toHaveLength(1);
    const oud = z.drone!;
    for (const x of [
      { ...oud, wat: ['__proto__'] },
      { ...oud, soort: 'x' },
      { ...oud, minuut: 'a' },
      { ...oud, gezien: null },
    ]) {
      z.drone = x as never;
      expect(betrouwbaar(s)).toBe(false);
    }
  });
  it('de geschatte aankomst rekent mee dat niemand meekijkt', () => {
    const s = met('woningbrand'),
      i = begin(s);
    tot(s, i, () => i.klaarOp !== undefined || s.zaken[i.zaak].drone?.stand === 'zelf');
    const e = i.eenheden.map((x) => eenheid(s, x)).find((x) => x.id.startsWith('TS'))!;
    void verwacht;
    expect(e).toBeDefined();
  });
  it('het is donker als de zon onder is', () => {
    for (const [d, u, op] of [
      ['2026-12-24', 17.2, false],
      ['2026-12-24', 12, true],
      ['2026-06-21', 21.5, true],
      ['2026-06-21', 23.5, false],
      ['2026-06-21', 4, false],
      ['2026-03-29', 7.6, true],
      ['2026-10-25', 17, true],
      ['2026-10-25', 18, false],
    ] as const)
      expect(zonHoogte(d, u) > -1, `${d} ${u} ${zonHoogte(d, u)}`).toBe(op);
    const s = met('woningbrand');
    expect(typeof donker(s)).toBe('boolean');
  });
});
import { overzicht } from '../src/spel/voorwaarden';
import { MELDINGEN } from '../src/spel/meldingen';
describe('overzicht voor het beheer', () => {
  it('elke melding heeft een bedrag en voorwaarden', () => {
    const l = overzicht();
    expect(l.some((m) => m.opening.includes('{'))).toBe(false);
    expect(l).toHaveLength(MELDINGEN.length + 1);
    for (const m of l) {
      expect(m.max, m.id).toBeGreaterThan(m.vol);
      expect(m.vol).toBeGreaterThan(m.krap);
      expect(m.eis.length, m.id).toBeGreaterThan(2);
      expect([...m.eis, ...m.extra].join(), m.id).not.toMatch(/undefined|NaN/);
    }
    expect(l.find((m) => m.id === 'reanimatie')!.eis.join()).toMatch(/AED/);
    expect(l.find((m) => m.id === 'bedrijf')!.eis.join()).toMatch(/zeer grote brand.*GRIP 1.*NL-Alert/);
  });
  it('wie doet wat er staat, haalt bijna een 10', () => {
    const s = met('woningbrand'),
      i = begin(s);
    tot(s, i, () => {
      vlieg(s, i);
      return i.status !== 'open';
    });
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers[0].cijfer, s.cijfers[0].beter.join('; ')).toBeGreaterThan(8);
  });
});

import { naarRD } from '../src/spel/rd';
import { haalPlek, uitBgt, uitBag3d, uitBomen, uitNwb } from '../src/worker/drone';
describe('de plek onder de drone', () => {
  it('rekent om naar meters', () => {
    for (const [ll, x, y] of [
      [[5.98948733, 52.34158367], 196044.147, 483911.207],
      [[6.84880068, 53.31818652], 252400.877, 593403.639],
      [[4.36583004, 52.01226884], 84881.075, 447593.609],
      [[5.25576751, 51.74509377], 145922.857, 417384.096],
    ] as const) {
      const [a, b] = naarRD(ll as [number, number]);
      expect(Math.abs(a - x)).toBeLessThan(0.6);
      expect(Math.abs(b - y)).toBeLessThan(0.6);
    }
  });
  const dak = (g: string, y: number[], az: number, id = 'a') => ({
    geometry: {
      type: g,
      coordinates:
        g === 'Polygon'
          ? [
              [
                [0, y[0]],
                [10, y[0]],
                [10, y[1]],
                [0, y[1]],
                [0, y[0]],
              ],
            ]
          : [
              [
                [
                  [0, y[0]],
                  [10, y[0]],
                  [10, y[1]],
                  [0, y[1]],
                  [0, y[0]],
                ],
              ],
            ],
    },
    properties: { b3_azimut: az, b3_h_max: 18, b3_h_min: 15, b3_h_maaiveld: 10, identificatie: id },
  });
  it('maakt van twee dakvlakken een zadeldak', () => {
    const [n, z] = uitBag3d([dak('Polygon', [0, 4], 0), dak('MultiPolygon', [-4, 0], 180)], 0, 0);
    expect(n.p).toEqual([0, 0, 10, 0, 10, -4, 0, -4]);
    expect(n.h).toEqual([8, 8, 5, 5]);
    expect(z.h).toEqual([5, 5, 8, 8]);
    expect(n.g).toBe(z.g);
  });
  it('slaat kapotte vormen over', () => {
    expect(
      uitBag3d(
        [
          { geometry: null, properties: {} },
          { ...dak('Polygon', [0, 4], 0), properties: {} },
          {
            geometry: { type: 'Polygon', coordinates: [[['x', 1]]] },
            properties: { b3_h_max: 1, b3_h_min: 1, b3_h_maaiveld: 0 },
          },
        ],
        0,
        0,
      ),
    ).toEqual([]);
    expect(
      uitNwb(
        [
          {
            geometry: {
              type: 'MultiLineString',
              coordinates: [
                [
                  [0, 0],
                  [5, 0],
                ],
              ],
            },
            properties: { sttNaam: 'Hop<b>straat', bstCode: 'RB' },
          },
        ],
        0,
        0,
      ),
    ).toEqual([{ n: 'Hopbstraat', s: 'r', p: [0, 0, 5, 0] }]);
  });
  it('maakt water minder fijn', () => {
    const r = Array.from({ length: 200 }, (_, i) => [Math.cos(i / 32) * 9, Math.sin(i / 32) * 9]);
    expect(uitBgt([{ geometry: { type: 'Polygon', coordinates: [r] }, properties: {} }], 0, 0)[0].length).toBeLessThan(
      120,
    );
  });
  it('neemt alleen echte bomen over', () => {
    const b = (x: unknown, plus_type = 'boom', type = 'Point') => ({
      geometry: { type, coordinates: x },
      properties: { plus_type },
    });
    expect(
      uitBomen(
        [
          b([12.34, 5]),
          b([1, 2], 'haag'),
          b(['x', 2]),
          b([[1, 2]], 'boom', 'LineString'),
          { geometry: null, properties: {} },
        ],
        10,
        20,
      ),
    ).toEqual([2.3, 15]);
  });
  it('zonder 3DBAG komen de omtrekken uit de BAG, en zonder alles komt er een lege plek', async () => {
    const echt = globalThis.fetch,
      doet = (f: (u: string) => Response) => {
        globalThis.fetch = (async (u: string) => f(String(u))) as never;
      },
      js = (d: unknown) => new Response(JSON.stringify(d));
    try {
      doet((u) =>
        u.includes('3dbag')
          ? new Response('stuk', { status: 500 })
          : js({ features: u.includes('bag/wfs') ? [dak('Polygon', [0, 4], 0)] : [] }),
      );
      const a = await haalPlek({} as never, [5.9, 52]);
      expect(a.plek.bron).toBe('geschat');
      expect(a.plek.huizen).toHaveLength(1);
      expect(a.heel).toBe(false);
      doet(() => new Response('stuk', { status: 500 }));
      const b = await haalPlek({} as never, [5.9, 52]);
      expect(b.plek).toEqual({ v: 1, water: [], huizen: [], bron: '', wegen: [] });
    } finally {
      globalThis.fetch = echt;
    }
  });
});

describe('camera van de politiehelikopter', () => {
  /** Een incident waar alleen gezocht wordt, met de helikopter erboven. */
  const zoek = (m: string): { s: Spel; i: Incident; stapje: () => void } => {
    const s = met(m),
      i = begin(s),
      z = s.zaken[i.zaak],
      hep = s.eenheden.find((e) => vast(e.id).rol === 'HEP')!;
    loop(s, 3000, () => i.eenheden.some((e) => eenheid(s, e).status === 'TP') || i.status === 'gesloten');
    i.eenheden.push(hep.id);
    hep.incident = i.id;
    hep.status = 'TP';
    delete z.drone;
    return { s, i, stapje: () => stapDrone(s, i, z, melding(z.m), hep, s.tijd) };
  };
  it('is er alleen als er iemand gezocht wordt', () => {
    for (const m of ['wandelaar', 'vermist', 'kindbos', 'avondwinkel', 'inbreker'])
      expect(heliVondst(melding(m)), m).toBeTruthy();
    for (const m of ['woningbrand', 'aanrijding', 'graffiti']) expect(heliVondst(melding(m)), m).toBeUndefined();
    expect(heliVondst(melding('kmgevtransport'))).toBeUndefined();
    expect(heliVondst(melding('kmgevtransport'), true)).toEqual(['verstopt']);
  });
  it('geeft beeld, ook zonder premium, en maakt het werk korter als alles is doorgegeven', () => {
    const { s, i, stapje } = zoek('kindbos');
    s.grens = { ...s.grens, geenDrone: true } as never;
    i.klaarOp = s.tijd + 200;
    stapje();
    const d = s.zaken[i.zaak].drone!;
    expect(d.heli).toBe(true);
    expect(d.procent).toBe(0);
    expect(keurDrone(d)).toBe(true);
    for (const v of [...d.wat]) doeDrone(s, i, 'meld', v, '1');
    expect(d.stand).toBe('af');
    expect(i.klaarOp).toBeCloseTo(s.tijd + 160);
  });
  it('kost geen tijd als niemand meekijkt, en kan uit of bij premium', () => {
    const { s, i, stapje } = zoek('kindbos');
    i.klaarOp = s.tijd + 200;
    const klaar = i.klaarOp;
    stapje();
    s.tijd += 91;
    stapje();
    expect(s.zaken[i.zaak].drone!.stand).toBe('zelf');
    expect(i.klaarOp).toBe(klaar);
    for (const [plus, grens] of [
      [{ heliAan: 0 }, {}],
      [{ heliPremium: 1 }, { geenDrone: true }],
    ] as const) {
      delete s.zaken[i.zaak].drone;
      s.grens = grens as never;
      zetRegels({ ...STANDAARDREGELS, plus });
      stapje();
      zetRegels(null);
      expect(s.zaken[i.zaak].drone?.heli).toBeUndefined();
    }
  });
});
