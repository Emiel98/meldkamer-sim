import { describe, expect, it } from 'vitest';
import {
  doe,
  eenheid,
  klok,
  looptAf,
  nieuwSpel,
  perUurNu,
  schatting,
  stap,
  uurNu,
  zelfdeTempo,
  zetKlok,
  type Spel,
} from '../src/spel/sim';
import { drukteNaar } from '../src/spel/kamer';
import { CATS } from '../src/spel/meldingen';
import type { Rit } from '../src/spel/eenheden';
import {
  bouw,
  duur,
  leesLimieten,
  nogTeRijden,
  omleiden,
  opRit,
  ritSec,
  schat,
  type Prio,
  type Route,
  type Routes,
  type Wagensoort,
} from '../src/spel/route';

const R: Routes = (a, b) => schat(a, b),
  begin = (extra: Partial<Parameters<typeof nieuwSpel>[0]> = {}, zaad = 7): Spel => {
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', begin: 13 * 3600, datum: '2026-12-24', ...extra }, zaad);
    s.opties.pager = false;
    s.opties.spraak = false;
    return s;
  };
const loop = (s: Spel, sec: number): void => {
  for (let i = 0; i < sec; i++) stap(s, 1, R);
};

describe('de klok', () => {
  it('loopt gelijk met de echte tijd, ook als het spel dicht was', () => {
    const s = begin();
    loop(s, 60);
    zetKlok(s, 13 * 3600 + 61);
    expect(s.sprong).toBeUndefined();
    expect(klok(s)).toBe('13:01:00');
    zetKlok(s, 14 * 3600);
    expect(klok(s)).toBe('14:00:00');
    expect(klok(s, 30)).toBe('13:00:30');
    loop(s, 30);
    expect(klok(s)).toBe('14:00:30');
    expect(uurNu(s)).toBeCloseTo(14.008, 2);
    zetKlok(s, 14 * 3600 + 10);
    expect(klok(s)).toBe('14:00:10');
    zetKlok(s, 600);
    expect(klok(s)).toBe('00:10:00');
  });
  it('er is geen manier om de tijd te versnellen of stil te zetten', () => {
    const s = begin();
    for (const a of [
      { d: 'tempo', x: 8 },
      { d: 'pauze', aan: true },
    ] as unknown as Parameters<typeof doe>[1][])
      doe(s, a, R);
    loop(s, 10);
    expect(s.tijd).toBeCloseTo(10);
  });
});
describe('snelheid van de meldingen', () => {
  const tel = (x: number): number => {
    let n = 0;
    for (let z = 1; z <= 12; z++) {
      const s = begin({}, z * 31);
      doe(s, { d: 'vaart', x }, R);
      n += s.rooster.length;
    }
    return n;
  };
  it('meer vaart geeft meer meldingen, nul geeft geen nieuwe', () => {
    const een = tel(1),
      vier = tel(4);
    expect(vier).toBeGreaterThan(een * 2.5);
    expect(tel(0)).toBeLessThanOrEqual(12);
  });
  it('na nul komen ze weer, en onzin telt niet', () => {
    const s = begin();
    loop(s, 20);
    doe(s, { d: 'vaart', x: 0 }, R);
    expect(s.rooster).toEqual([]);
    loop(s, 600);
    expect(Object.keys(s.zaken).length).toBe(1);
    doe(s, { d: 'vaart', x: 2 }, R);
    expect(s.rooster.length).toBeGreaterThan(2);
    const oud = JSON.stringify(s.rooster);
    for (const x of [2, 3, -1, 99, NaN]) doe(s, { d: 'vaart', x }, R);
    expect(s.vaart).toBe(2);
    expect(JSON.stringify(s.rooster)).toBe(oud);
  });
  it('een pauze stopt vanzelf en gaat verder met de oude snelheid', () => {
    const s = begin();
    loop(s, 20);
    doe(s, { d: 'vaart', x: 4 }, R);
    doe(s, { d: 'vaart', x: 0 }, R);
    doe(s, { d: 'vaart', x: 0, duur: 300 }, R);
    expect(s.vaart).toBe(0);
    loop(s, 290);
    expect(s.vaart).toBe(0);
    expect(s.rooster).toEqual([]);
    loop(s, 20);
    expect(s.vaart).toBe(4);
    expect(s.rooster.length).toBeGreaterThan(4);
    expect(s.stilTot).toBeUndefined();
    doe(s, { d: 'vaart', x: 0 }, R);
    loop(s, 1200);
    expect(s.vaart).toBe(0);
  });
  it('een dienst met de oude schuiven houdt zijn tempo', () => {
    const s = begin({});
    doe(s, { d: 'belasting', b: CATS.flatMap((cat) => [0, 6, 12, 18].map((uur) => ({ cat, uur, aantal: 72 }))) }, R);
    const b = drukteNaar('normaal'),
      som = () => CATS.reduce((n, c) => n + perUurNu(s, c), 0),
      was = som(),
      x = zelfdeTempo(s, b);
    expect(x).toBeGreaterThan(1);
    doe(s, { d: 'belasting', b, druk: 'normaal' }, R);
    doe(s, { d: 'vaart', x }, R);
    expect(som()).toBeGreaterThan(was * 0.9);
    expect(zelfdeTempo(s, b)).toBe(x);
  });
  it('na het einde komt er niets meer, tot je doorspeelt', () => {
    const s = begin({ duur: 1800, vaart: 8 });
    for (let t = 0; t < 1600; t++) stap(s, 1, R);
    expect(looptAf(s)).toBe(true);
    expect(perUurNu(s, 'am')).toBe(0);
    for (const i of Object.values(s.zaken)) i.klaar = i.klaar ?? false;
    const n = Object.keys(s.zaken).length;
    doe(s, { d: 'langer', x: 0 }, R);
    expect(looptAf(s)).toBe(false);
    for (let t = 0; t < 900; t++) stap(s, 1, R);
    expect(s.afgelopen).toBeUndefined();
    expect(Object.keys(s.zaken).length).toBeGreaterThan(n + 8);
    const q = begin({ duur: 1800 });
    for (let t = 0; t < 1600; t++) stap(q, 1, R);
    doe(q, { d: 'vaart', x: 8 }, R);
    expect(looptAf(q)).toBe(false);
    doe(q, { d: 'langer', x: 1800 }, R);
    expect(q.inst.duur).toBeGreaterThan(q.tijd + 5000);
  });
  it('de gekozen snelheid telt vanaf het begin, en rommel wordt 1x', () => {
    expect(begin({ vaart: 4 }).vaart).toBe(4);
    expect(begin({ vaart: 3 }).vaart).toBe(1);
    expect(begin().vaart).toBe(1);
    expect(begin({ vaart: 8 }, 3).rooster.length).toBeGreaterThan(begin({}, 3).rooster.length * 3);
    const s = begin({ begin: 14 * 3600, datum: '2026-12-24' }),
      een = perUurNu(s, 'am');
    expect(een).toBeGreaterThan(0);
    doe(s, { d: 'vaart', x: 4 }, R);
    expect(perUurNu(s, 'am')).toBeCloseTo(een * 4);
    doe(s, { d: 'vaart', x: 0 }, R);
    expect(perUurNu(s, 'am')).toBe(0);
  });
});
describe('rijden naar prioriteit', () => {
  const rit = (prio: Prio): { s: Spel; id: string; duur: number } => {
    const s = begin({}, 3);
    loop(s, 8);
    const g = s.gesprekken.find((x) => x.status === 'belt')!;
    doe(s, { d: 'neemop', id: g.id }, R);
    doe(s, { d: 'maak' }, R);
    const i = s.incidenten.at(-1)!;
    doe(s, { d: 'form', incident: i.id, veld: { prio, plek: 'elst-dorp' } }, R);
    const e = s.eenheden.find((x) => x.id.startsWith('AMB') && x.status === 'OP')!;
    doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    for (let t = 0; t < 400 && eenheid(s, e.id).status !== 'AR'; t++) stap(s, 1, R);
    return { s, id: e.id, duur: eenheid(s, e.id).rit!.duur };
  };
  it('de schatting en de echte rit volgen de prioriteit', () => {
    const s = begin(),
      e = s.eenheden.find((x) => x.id.startsWith('AMB'))!,
      t = ([1, 2, 3] as Prio[]).map((p) => schatting(e, 'nijm-markt', R, p));
    expect(t[1]).toBeGreaterThan(t[0] * 1.2);
    expect(t[2]).toBeGreaterThan(t[1]);
    const [a, b, c] = ([1, 2, 3] as Prio[]).map((p) => rit(p).duur);
    expect(b / a).toBeGreaterThan(1.25);
    expect(b / a).toBeLessThan(1.52);
    expect(c / b).toBeCloseTo(1 / 0.87, 2);
  });
  it('andere prioriteit onderweg: de eenheid springt niet en rijdt vanaf daar anders', () => {
    const { s, id } = rit(3),
      e = eenheid(s, id),
      i = s.incidenten.at(-1)!,
      r = e.rit!;
    loop(s, 20);
    const hier = [...e.ll],
      over = r.begon + r.duur - s.tijd;
    doe(s, { d: 'form', incident: i.id, veld: { prio: 1 } }, R);
    expect((r.begon + r.duur - s.tijd) / over).toBeCloseTo(0.87 / 1.5, 1);
    stap(s, 0.01, R);
    expect(Math.abs(e.ll[0] - hier[0])).toBeLessThan(0.0005);
    expect(i.kladblok.at(-1)!.tekst).toContain('zwaailicht');
  });
});

describe('echte snelheden', () => {
  const recht = (m: number, limiet: number, licht: number[] = [], n = 200): Route => {
    const p = Array.from({ length: n + 1 }, (_, i): [number, number] => [5.8 + (i * m) / n / 68800, 51.9]);
    return bouw(p, m / ((limiet * 0.7) / 3.6), false, [[n, m / ((limiet * 0.7) / 3.6)]], [[n, limiet]], licht);
  };
  const rijdt = (rt: Route, prio: Prio, soort: Wagensoort = 'licht') => {
    const W: Routes = () => rt,
      delen = [{ van: 'a', naar: 'b', a: 0, b: 1 }],
      t = duur(W, delen, 1, { prio, soort }),
      rit = { delen, naar: 'b', begon: 0, duur: t, prio, soort },
      l: number[] = [];
    for (let q = 1; q < t; q++) l.push(opRit(W, rit, q).kmu);
    return { t, top: Math.max(...l), laag: Math.min(...l.slice(12, -12)), l };
  };
  it('met zwaailicht hard, maar nooit harder dan een hulpdienst mag', () => {
    for (const limiet of [15, 30, 50, 60, 80, 100, 130]) {
      const l = rijdt(recht(6000, limiet), 1).top,
        z = rijdt(recht(6000, limiet), 1, 'zwaar').top;
      expect(l, `licht ${limiet}`).toBeLessThanOrEqual(Math.min(limiet + 40, 143));
      expect(z, `zwaar ${limiet}`).toBeLessThanOrEqual(Math.min(limiet + 21, 103));
      expect(z).toBeLessThanOrEqual(l);
    }
    expect(rijdt(recht(6000, 50), 1).top).toBeGreaterThan(84);
    expect(rijdt(recht(6000, 80), 1).top).toBeGreaterThan(112);
    expect(rijdt(recht(6000, 50), 1, 'zwaar').top).toBeGreaterThan(65);
  });
  it('zonder zwaailicht nooit boven de limiet, en prio 3 is het rustigst', () => {
    for (const limiet of [30, 50, 80, 100])
      for (const soort of ['licht', 'zwaar', 'motor'] as const) {
        const [a, b, c] = ([1, 2, 3] as Prio[]).map((p) => rijdt(recht(6000, limiet), p, soort));
        expect(b.top).toBeLessThanOrEqual(limiet + 0.1);
        expect(c.top).toBeLessThan(b.top + 0.1);
        expect(a.t).toBeLessThan(b.t);
        expect(b.t).toBeLessThan(c.t);
      }
  });
  it('voor rood: met zwaailicht hooguit 20, anders langzaam, maar niemand staat stil', () => {
    const licht = [30, 60, 90, 120, 150, 180],
      rt = recht(6000, 80, licht),
      kaal = recht(6000, 80);
    const a = rijdt(rt, 1),
      b = rijdt(rt, 2);
    expect(a.laag).toBeGreaterThan(8);
    expect(a.laag).toBeLessThan(23);
    for (const p of [2, 3] as Prio[])
      for (const soort of ['licht', 'zwaar', 'motor'] as const) {
        const x = rijdt(rt, p, soort);
        expect(x.laag).toBeGreaterThan(8);
        expect(x.laag).toBeLessThan(26);
      }
    expect(b.t).toBeGreaterThan(rijdt(kaal, 2).t + 10);
    expect(b.t).toBeGreaterThan(a.t);
  });
  it('in een scherpe bocht gaat het langzaam', () => {
    const p: [number, number][] = [
        [5.8, 51.9],
        [5.81, 51.9],
        [5.81, 51.906],
      ],
      rt = bouw(p, 200, false, [[2, 200]], [[2, 50]]),
      W: Routes = () => rt,
      delen = [{ van: 'a', naar: 'b', a: 0, b: 1 }],
      t = duur(W, delen, 1, { prio: 1 }),
      rit = { delen, naar: 'b', begon: 0, duur: t, prio: 1 as const };
    let bij = 99;
    for (let q = 0; q < t; q += 0.5) {
      const x = opRit(W, rit, q);
      if (Math.hypot((x.ll[0] - 5.81) * 68800, (x.ll[1] - 51.9) * 111320) < 8) bij = Math.min(bij, x.kmu);
    }
    expect(bij).toBeLessThan(32);
    expect(bij).toBeGreaterThan(10);
  });
  it('de rit begint en eindigt goed, ook terug en vanaf halverwege', () => {
    const rt = recht(4000, 50),
      W: Routes = () => rt,
      heen = [{ van: 'a', naar: 'b', a: 0, b: 1 }],
      t = duur(W, heen, 1, { prio: 1 }),
      rit = { delen: heen, naar: 'b', begon: 0, duur: t, prio: 1 as const };
    expect(ritSec(rt, { prio: 1 })).toBeCloseTo(t, 6);
    expect(opRit(W, rit, t).kmu).toBe(0);
    expect(opRit(W, rit, t).ll[0]).toBeCloseTo(rt.punten.at(-1)![0], 5);
    expect(opRit(W, rit, t / 2).limiet).toBe(50);
    let vorig = -1;
    for (let q = 0; q <= t; q += 2) {
      const f = opRit(W, rit, q).f;
      expect(f).toBeGreaterThan(vorig);
      vorig = f;
    }
    const terug = [{ van: 'a', naar: 'b', a: 0.5, b: 0 }],
      tt = duur(W, terug, 1, { prio: 2 }),
      q = opRit(W, { delen: terug, naar: 'a', begon: 0, duur: tt, prio: 2 }, tt - 0.5);
    expect(q.ll[0]).toBeLessThan(5.8005);
    expect(opRit(W, { delen: terug, naar: 'a', begon: 0, duur: tt, prio: 2 }, 0).f).toBeCloseTo(0.5, 2);
  });
  it('een route van voor de limieten werkt nog, en zonder prioriteit telt het gewone verkeer', () => {
    const p: [number, number][] = [
        [5.8, 51.9],
        [5.82, 51.9],
      ],
      oud = bouw(p, 140, false, [[1, 140]]);
    expect(oud.lim![1]).toBe(50);
    expect(ritSec(oud, {})).toBeCloseTo(140, 3);
    expect(ritSec(oud, { prio: 1 })).toBeLessThan(110);
    expect(ritSec(schat('nijm-markt', 'elst-dorp'), { prio: 1 })).toBeGreaterThan(60);
  });
  it('de lijn op de kaart loopt door, ook als een eenheid onderweg omkeert naar waar hij vandaan kwam', () => {
    const rt = recht(4000, 50),
      W: Routes = (a, b) => (a === b ? null : rt),
      heen: Rit = {
        delen: [{ van: 'nijm-markt', naar: 'elst-dorp', a: 0, b: 1 }],
        naar: 'elst-dorp',
        begon: 0,
        duur: 0,
        prio: 2,
      };
    heen.duur = duur(W, heen.delen, 1, heen);
    const t = heen.duur / 2,
      w = nogTeRijden(W, heen, t);
    expect(w.length).toBeGreaterThan(50);
    expect(w[0][0]).toBeCloseTo(opRit(W, heen, t).ll[0], 6);
    expect(w.at(-1)![0]).toBeCloseTo(rt.punten.at(-1)![0], 6);
    const delen = omleiden(W, heen, t, 'nijm-markt'),
      om: Rit = { delen, naar: 'nijm-markt', begon: t, duur: 0, prio: 1 };
    om.duur = duur(W, delen, 1, om);
    const q = nogTeRijden(W, om, t + 1);
    expect(q.length).toBeGreaterThan(50);
    expect(q.at(-1)![0]).toBeCloseTo(rt.punten[0][0], 5);
    for (let i = 1; i < q.length; i++) expect(q[i][0]).toBeLessThanOrEqual(q[i - 1][0] + 1e-9);
    expect(nogTeRijden(() => null, heen, t)).toEqual([]);
  });
  it('komt de echte route pas na het vertrek, dan rijdt niemand te hard of te zacht', () => {
    const s = begin({}, 3);
    loop(s, 8);
    const g = s.gesprekken.find((x) => x.status === 'belt')!;
    doe(s, { d: 'neemop', id: g.id }, R);
    doe(s, { d: 'maak' }, R);
    const i = s.incidenten.at(-1)!;
    doe(s, { d: 'form', incident: i.id, veld: { prio: 1, plek: 'elst-dorp' } }, R);
    const e = s.eenheden.find((x) => x.id.startsWith('AMB') && x.status === 'OP')!;
    doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    for (let t = 0; t < 400 && e.status !== 'AR'; t++) stap(s, 1, R);
    for (const lang of [14000, 1500]) {
      const rt = recht(lang, 100),
        W: Routes = () => rt;
      e.rit!.duur = 300;
      e.rit!.begon = s.tijd - 60;
      stap(s, 1, W);
      let top = 0;
      for (let t = 0; t < 60 && e.rit; t++) {
        stap(s, 1, W);
        top = Math.max(top, e.kmu ?? 0);
      }
      expect(top).toBeLessThanOrEqual(143);
      expect(top).toBeGreaterThan(60);
    }
  });
  it('leest limieten en verkeerslichten uit het antwoord van de routedienst', () => {
    expect(
      leesLimieten({
        edges: [
          { speed_limit: 50, speed: 35, end_shape_index: 4, traffic_signal: true },
          { speed_limit: 50, speed: 35, end_shape_index: 9, traffic_signal: false },
          { speed: 17, end_shape_index: 12 },
        ],
      }),
    ).toEqual({
      l: [
        [9, 50],
        [12, 30],
      ],
      r: [4],
    });
    for (const x of [null, {}, { edges: [] }, { edges: [{ speed_limit: 50 }] }]) expect(leesLimieten(x)).toBeNull();
  });
});
