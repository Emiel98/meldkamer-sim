import { afterEach, describe, expect, it } from 'vitest';
import { EIGEN } from '../src/spel/diensten';
import { rechtuit, type Vast } from '../src/spel/eenheden';
import { doeKorps, kustPlekken, magOp, type Korps, type KorpsActie, rangNaam } from '../src/spel/korps';
import { KUSTPLEKKEN, REDDINGSSTATIONS } from '../src/spel/kust';
import { rollenVan } from '../src/spel/meenemen';
import { NL } from '../src/spel/nederland';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { UITVOERING, type Uitvoering } from '../src/spel/uitvoering';
import { plek } from '../src/spel/gebied';
import { MELDINGEN } from '../src/spel/meldingen';
import { type Routes, schat } from '../src/spel/route';
import { doe as speel, nieuwSpel, stap } from '../src/spel/sim';
import { goedeSpeler } from './hulp-spel';
import { kanHeen } from '../src/spel/vak';
import { gebruik } from '../src/spel/kamer';
import { BIJZKAMER } from '../src/spel/kmproef';

const R: Routes = (a, b) => schat(a, b);
const T = Date.UTC(2026, 11, 1, 12),
  MK = 3;
afterEach(() => {
  zetRegels(null);
  gebruik();
});
const uit = (k: Korps | null, a: KorpsActie) => doeKorps(k, a, NL, T, 5),
  doe = (k: Korps | null, a: KorpsActie): Korps => {
    const u = uit(k, a);
    if ('fout' in u) throw new Error(u.fout);
    return u.k!;
  },
  fout = (k: Korps, a: KorpsActie): string => {
    const u = uit(k, a);
    return 'fout' in u ? u.fout : '';
  },
  hier = (s: string) => NL.post.filter((x) => x.soort === s && NL.mk[MK].regios.includes(x.regio)).map((x) => x.id),
  station = 'rd-egmond-aan-zee';
function korps(): Korps {
  const p = NL.plaats.find((x) => NL.mk[MK].regios.includes(x.regio))!,
    k = doe(null, { d: 'begin', mk: MK, plaats: p.nr, posten: [hier('po')[0], hier('br')[0], hier('am')[0]] });
  return { ...doe(k, { d: 'snel' }), geld: 1_000_000 };
}
const v = (type: Uitvoering): Vast => ({
  id: `${UITVOERING[type].kort} 30-71`,
  dienst: 'br',
  rol: UITVOERING[type].rol,
  type,
  naam: UITVOERING[type].naam,
  thuis: 'post-arnhem',
  uitruk: 60,
});

describe('Waterredding', () => {
  it('elk station heeft een eigen sleutel en twee plekken vlakbij', () => {
    expect(new Set(REDDINGSSTATIONS.map((x) => x.id)).size).toBe(REDDINGSSTATIONS.length);
    expect(KUSTPLEKKEN).toHaveLength(REDDINGSSTATIONS.length * 2);
    expect(new Set(KUSTPLEKKEN.map((x) => x.id)).size).toBe(KUSTPLEKKEN.length);
    REDDINGSSTATIONS.forEach((s, i) => {
      for (const p of KUSTPLEKKEN.slice(i * 2, i * 2 + 2)) {
        expect(Math.abs(p.ll[0] - s.ll[0]), p.id).toBeLessThan(0.08);
        expect(Math.abs(p.ll[1] - s.ll[1]), p.id).toBeLessThan(0.05);
      }
    });
  });
  it('strand en open water komen pas in het gebied met een eigen station', () => {
    let k = korps();
    expect(kustPlekken(k, NL)).toEqual([]);
    k = doe(k, { d: 'post', id: station });
    const l = kustPlekken(k, NL);
    expect(l.map((x) => x.id)).toEqual(expect.arrayContaining(['kst-egmond-aan-zee', 'zee-egmond-aan-zee']));
    zetRegels({ ...STANDAARDREGELS, plus: { rdPlekken: 1 } });
    expect(kustPlekken(k, NL)).toHaveLength(2);
  });
  it('voertuigen en mensen horen bij het station', () => {
    let k = doe(korps(), { d: 'post', id: station });
    expect(fout(k, { d: 'wagen', rol: 'HV', type: 'RS', post: hier('br')[0] })).toContain('reddingsstation');
    k = doe(k, { d: 'wagen', rol: 'HV', type: 'RS', post: station });
    k = doe(k, { d: 'aanname', dienst: 'br', id: 'basis-aanname', post: station });
    expect(rangNaam(k.mensen.at(-1)!)).toBe(EIGEN.rd.rangen[0]);
    expect(magOp({ rol: 'TS' }, 'rd')).toBe(false);
  });
  it('een boot blijft bij het water, een auto op de kant, een helikopter kan overal heen', () => {
    gebruik(BIJZKAMER);
    const land = BIJZKAMER.plekken.find((p) => !p.aard)!.id,
      op = (t: Uitvoering) => ['proef-zee-0', 'proef-strand-0', land].map((p) => kanHeen(v(t), p));
    expect(op('RZ')).toEqual([true, true, false]);
    expect(op('KV')).toEqual([false, true, true]);
    expect(op('SR')).toEqual([true, true, true]);
    expect(kanHeen(v('RS'), 'post-arnhem')).toBe(true);
    expect([rechtuit(v('RS')), rechtuit(v('SR')), rechtuit(v('KV'))]).toEqual([true, true, false]);
  });
  it('elk voertuig doet zijn eigen taak', () => {
    expect(rollenVan(v('KV'))).toEqual(['RD']);
    expect(rollenVan(v('RS'))).toEqual(['ZE', 'RD']);
    expect(rollenVan(v('SR'))).toEqual(['ZE']);
  });
  it('de meldingen lopen goed af, ook op open water', () => {
    const l = MELDINGEN.filter((m) => ['strand', 'zee'].includes(m.terrein ?? ''));
    expect(l.length).toBeGreaterThanOrEqual(9);
    for (const m of l) {
      const { i } = goedeSpeler(m.id, R);
      expect(i.status, m.id).toBe('gesloten');
      expect(plek(i.plek!).aard, m.id).toBe(m.terrein);
    }
  });
  it('wie niet bij open water kan komen, blijft staan en dat staat in het logboek', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'rustig', kamer: BIJZKAMER }, 3);
    speel(s, { d: 'nieuw', veld: { plek: 'proef-zee-0', soort: 'opwater', prio: 1 } }, R);
    const i = s.incidenten.at(-1)!;
    speel(s, { d: 'form', incident: i.id, veld: { plek: 'proef-zee-0', soort: 'opwater', prio: 1 } }, R);
    const boot = BIJZKAMER.eenheden.find((e) => e.type === 'RZ')!.id,
      auto = BIJZKAMER.eenheden.find((e) => e.rol === 'TS')!.id;
    speel(s, { d: 'keuze', incident: i.id, eenheid: auto }, R);
    expect(i.keuze).not.toContain(auto);
    i.keuze = [auto, boot];
    speel(s, { d: 'alarmeer', incident: i.id }, R);
    expect(i.eenheden).toEqual([boot]);
    expect(s.log.some((x) => x.tekst.includes('kan daar niet komen'))).toBe(true);
    // De kaart blijkt over een adres op het land te gaan: de boot keert om.
    for (let n = 0; n < 1500 && s.eenheden.find((e) => e.id === boot)!.status !== 'TP'; n++) stap(s, 1, R);
    expect(s.eenheden.find((e) => e.id === boot)!.status).toBe('TP');
    speel(s, { d: 'form', incident: i.id, veld: { plek: BIJZKAMER.plekken.find((p) => !p.aard)!.id } }, R);
    expect(i.eenheden).toEqual([]);
  });
});
