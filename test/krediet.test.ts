import { afterEach, describe, expect, it } from 'vitest';
import {
  afrondPrijs,
  afrondRef,
  besteed,
  creditprijs,
  isAfrondRef,
  vanIncident,
  verdien,
  type Uitgave,
} from '../src/spel/krediet';
import { doeKorps, lesDuur, OPLEIDING, postPrijs, SPECS, wagenPrijs, type Korps } from '../src/spel/korps';
import { isRef, LEGEBEURS, STANDAARDMUNTEN, type Beurs, type Muntregels } from '../src/spel/munten';
import { MELDINGEN } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { STANDAARDPREMIUM } from '../src/spel/premium';
import { schat, type Routes } from '../src/spel/route';
import { afrondbaar, doe } from '../src/spel/sim';
import { goedeSpeler } from './hulp-spel';

const T = Date.UTC(2027, 0, 11, 12),
  AAN: Muntregels = { ...STANDAARDMUNTEN, aan: true },
  R: Routes = (a, b) => schat(a, b),
  post = (s: string, n = 0): string => NL.post.filter((p) => p.soort === s && NL.mk[0].regios.includes(p.regio))[n].id,
  vol = (n: number): Beurs => ({ saldo: n, log: [] });
afterEach(() => zetRegels(null));
function korps(): Korps {
  const u = doeKorps(
    null,
    {
      d: 'begin',
      mk: 0,
      plaats: NL.plaats.findIndex((p) => NL.mk[0].regios.includes(p.regio)),
      posten: [post('po'), post('br'), post('am')],
    },
    NL,
    T,
    7,
  );
  if ('fout' in u) throw new Error(u.fout);
  const k = u.k!;
  k.gratis = { w: 0, po: 0, br: 0, am: 0 };
  return k;
}
const geef = (u: Uitgave, k = korps(), saldo = 500, hoogst = 1e6, r = AAN, ref = 'kenmerk-1') =>
    besteed(r, { beurs: vol(saldo), korps: k }, u, hoogst, NL, T, ref),
  goed = <X>(u: X | { fout: string }): X => {
    if ('fout' in (u as object)) throw new Error((u as { fout: string }).fout);
    return u as X;
  };

describe('credits uitgeven', () => {
  it('een voertuig of post kost credits naar zijn prijs, en laat het geld van het korps staan', () => {
    const k = korps(),
      heli = goed(creditprijs(AAN, k, { d: 'wagen', rol: 'TS', post: post('br') }, NL, T));
    expect(heli.prijs).toBe(Math.ceil(wagenPrijs(k, 'TS', T) / 1000));
    const w = goed(geef({ d: 'wagen', rol: 'TS', post: post('br') }, k));
    expect(w.korps.wagens).toHaveLength(1);
    expect(w.korps.geld).toBe(k.geld);
    expect(w.beurs.saldo).toBe(500 - heli.prijs);
    // Het saldo blijft gelijk aan de som van de boekingen.
    expect(w.korps.boek.slice(0, 2).reduce((a, b) => a + b.b, 0)).toBe(0);
    const p = goed(geef({ d: 'post', id: post('po', 1) }, k));
    expect(p.korps.posten).toHaveLength(4);
    expect(p.korps.geld).toBe(k.geld);
    expect(p.beurs.saldo).toBe(500 - Math.ceil(postPrijs('po', T, k) / 1000));
    expect(k.wagens).toHaveLength(0);
  });
  it('wat niet kan, kost niets', () => {
    const k = korps();
    for (const u of [
      { d: 'wagen', rol: 'TS', post: post('po') },
      { d: 'wagen', rol: 'toString', post: post('br') },
      { d: 'wagen', rol: 'TS', type: 'bestaatniet', post: post('br') },
      { d: 'post', id: 'x' },
      { d: 'post', id: k.posten[0] },
      { d: 'mens', spec: 'hv', post: post('po') },
      { d: 'mens', spec: 'hv', post: post('br', 1) },
      { d: 'mens', spec: 'toString', post: post('br') },
      { d: 'les', id: 'm1' },
      { d: 'iets' },
    ])
      expect(geef(u as Uitgave, k), JSON.stringify(u)).toHaveProperty('fout');
    expect(geef({ d: 'wagen', rol: 'TS', post: post('br') }, k, 1)).toHaveProperty('fout');
    // Een hogere prijs dan de speler zag, gaat nooit door.
    expect(geef({ d: 'mens', spec: 'hv', post: post('br') }, k, 500, 3)).toHaveProperty('fout');
    expect(geef({ d: 'mens', spec: 'hv', post: post('br') }, k, 500, 9, STANDAARDMUNTEN)).toHaveProperty('fout');
    // Wat gratis is, koop je niet met credits.
    k.gratis.w = 1;
    expect(geef({ d: 'wagen', rol: 'TS', post: post('br') }, k)).toHaveProperty('fout');
  });
  it('twee keer tikken kost één keer credits', () => {
    const u: Uitgave = { d: 'mens', spec: 'hv', post: post('br') },
      a = goed(geef(u)),
      b = goed(besteed(AAN, a, u, 99, NL, T, 'kenmerk-1'));
    expect(b.beurs).toEqual(a.beurs);
    expect(b.korps.mensen).toHaveLength(1);
  });
  it('iemand met opleiding kan meteen aan het werk, en de duur van de opleiding bepaalt de prijs', () => {
    const prijs = (s: (typeof SPECS)[number]) =>
      goed(creditprijs(AAN, korps(), { d: 'mens', spec: s, post: '' }, NL, T)).prijs;
    for (const s of SPECS) {
      const min = OPLEIDING[s].duur / 60;
      expect(prijs(s), s).toBe(min <= 60 ? 4 : min <= 120 ? 8 : 12);
    }
    const m = goed(geef({ d: 'mens', spec: 'hv', post: post('br') })).korps.mensen[0];
    expect(m).toMatchObject({ d: 'br', spec: ['hv'], post: post('br') });
    expect(m.les).toBeUndefined();
  });
  it('een lopende opleiding is meteen klaar, voor wat er nog over is', () => {
    const k = korps();
    k.mensen.push({ id: 'm9', naam: 'Test', d: 'br', spec: [], post: post('br') });
    k.mensen[0].les = { spec: 'hv', klaar: T + 31 * 60_000, school: '' };
    const u = goed(geef({ d: 'les', id: 'm9' }, k));
    expect(u.beurs.saldo).toBe(497);
    expect(u.korps.mensen[0]).toMatchObject({ spec: ['hv'] });
    expect(u.korps.mensen[0].les).toBeUndefined();
    k.mensen[0].les!.klaar = T;
    expect(geef({ d: 'les', id: 'm9' }, k)).toHaveProperty('fout');
    expect(lesDuur('hv', T)).toBeGreaterThan(0);
  });
});
describe('credits verdienen', () => {
  it('telt start, weekopdracht en trede elk één keer, ook na opnieuw beginnen', () => {
    const k = korps(),
      a = verdien(LEGEBEURS, k, AAN, T);
    expect(a.saldo).toBe(10);
    expect(verdien(a, k, AAN, T)).toBe(a);
    const later = { ...k, trede: 3, opdr: { w: 2900, kies: [], tel: {}, klaar: { x: T, y: T } } },
      b = verdien(a, later, AAN, T);
    expect(b.saldo).toBe(10 + 2 * 10 + 2 * 2);
    expect(verdien(b, later, AAN, T)).toBe(b);
    expect(verdien(b, korps(), AAN, T).saldo).toBe(b.saldo);
    expect(verdien(b, { ...later, trede: 3 }, AAN, T).saldo).toBe(b.saldo);
  });
  it('geeft niets voor oude treden, en niets als het uit staat', () => {
    expect(verdien(LEGEBEURS, { ...korps(), trede: 5 }, AAN, T).saldo).toBe(10);
    expect(verdien(LEGEBEURS, korps(), STANDAARDMUNTEN, T)).toBe(LEGEBEURS);
    expect(verdien(LEGEBEURS, korps(), { ...AAN, veld: { ...AAN.veld, verdienAan: 0 } }, T)).toBe(LEGEBEURS);
  });
  it('blijft kloppen als het overzicht vol is', () => {
    let b = verdien(LEGEBEURS, korps(), AAN, T);
    b = { ...b, log: [] };
    expect(verdien(b, korps(), AAN, T)).toBe(b);
  });
});
describe('een melding eerder afronden', () => {
  const premiumAan = () => zetRegels({ ...STANDAARDREGELS, premium: { ...STANDAARDPREMIUM, aan: true } });
  it('kost credits naar de tijd die nog over is, en is gratis met premium', () => {
    const prijs = (min: number, p: { sinds: number; tot: number } | null = null, r = AAN) =>
      afrondPrijs(r, p, min * 60, T);
    // Zolang het verschil met premium uit staat, heeft iedereen het.
    expect(prijs(90)).toBe(0);
    expect(prijs(90, null, { ...AAN, veld: { ...AAN.veld, afrondGratis: 0 } })).toBe(5);
    premiumAan();
    expect([5, 15, 16, 60, 61].map((m) => prijs(m))).toEqual([2, 2, 3, 3, 5]);
    expect(prijs(61, { sinds: 1, tot: 0 })).toBe(0);
    expect(prijs(61, { sinds: 1, tot: T - 1 })).toBe(5);
    expect(prijs(5, null, STANDAARDMUNTEN)).toBeNull();
  });
  it('heeft één kenmerk per incident', () => {
    const a = afrondRef('abc-korps_1_2', 'I-12');
    expect(isRef(a) && isAfrondRef(a) && vanIncident(a, 'I-12')).toBe(true);
    expect(vanIncident(a, '2')).toBe(false);
    expect(afrondRef('abd-korps_1_2', 'I-12')).not.toBe(a);
  });
  it('is sneller klaar en geeft hetzelfde of een beter cijfer', () => {
    let sneller = 0,
      n = 0;
    for (const m of MELDINGEN.filter((x, i) => i % 23 === 0 && !x.jacht && !x.cel && !x.rit)) {
      const teller = { n: 0 },
        a = goedeSpeler(m.id, R),
        b = goedeSpeler(m.id, R, { rondAf: teller });
      if (!teller.n) continue;
      n++;
      expect(b.i.status, m.id).toBe('gesloten');
      expect(b.s.cijfers[0].cijfer, m.id).toBeGreaterThanOrEqual(a.s.cijfers[0].cijfer - 0.3);
      if (b.i.gesloten! < a.i.gesloten!) sneller++;
    }
    expect(n).toBeGreaterThan(8);
    expect(sneller).toBeGreaterThan(n * 0.8);
  });
  it('laat eenheden daarna niet meer zeggen dat ze nog bezig zijn', () => {
    const { s } = goedeSpeler('woningbrand', R, { rondAf: { n: 0 } }),
      op = s.incidenten[0].kladblok.findIndex((x) => x.tekst === 'Werkzaamheden versneld afgerond');
    expect(op).toBeGreaterThan(0);
    expect(s.incidenten[0].kladblok.slice(op).some((x) => x.tekst.includes('bezig met de afhandeling'))).toBe(false);
  });
  it('kan niet zolang er nog hulp mist, en niet als een medespeler niet betaalde', () => {
    const { s, i } = goedeSpeler('woningbrand', R, { stil: true });
    expect(afrondbaar(s, i)).toBeNull();
    let gezien = false;
    const g = goedeSpeler('woningbrand', (a, b) => schat(a, b), { rondAf: { n: 0 } });
    for (const x of g.i.kladblok) gezien ||= x.tekst === 'Werkzaamheden versneld afgerond';
    expect(gezien).toBe(true);
    const oud = { ...i, status: 'open' as const };
    doe(s, { d: 'afrond', incident: oud.id, mag: false }, R);
    expect(s.incidenten[0].kladblok.some((x) => x.tekst.includes('versneld'))).toBe(false);
  });
});
