import { EIGENEN } from '../src/spel/diensten';
import { afterEach, describe, expect, it } from 'vitest';
import { ROL, ROLDIENST, type Rol, type Vast } from '../src/spel/eenheden';
import { keurPlus, plusFout } from '../src/spel/plus';
import { handenMaal } from '../src/spel/sim/meehelpen';
import {
  BASIS_AANNAME,
  bemanning,
  doeBeheer,
  doeKorps,
  inDienst,
  inruil,
  wagenEis,
  wagenPrijs,
  type Korps,
} from '../src/spel/korps';
import { melding } from '../src/spel/meldingen';
import { KAZERNES } from '../src/spel/kmar';
import { NL } from '../src/spel/nederland';
import { doeRegels, regels, zetRegels } from '../src/spel/regels';
import { liters, literSom, waterTekst } from '../src/spel/tank';
import { UITVOERING, UITVOERINGEN, uitvoeringenVan } from '../src/spel/uitvoering';
import { waterMaal } from '../src/spel/water';

const NU = 1e12,
  begin = structuredClone(regels()),
  zet = (plus: Record<string, number>): void => zetRegels({ ...structuredClone(begin), plus } as never);
afterEach(() => zetRegels(structuredClone(begin)));
const goed = (k: Korps | null, a: Parameters<typeof doeKorps>[1]): Korps => {
  const u = doeKorps(k, a, NL, NU, 7);
  if ('fout' in u) throw new Error(u.fout);
  return u.k!;
};
const fout = (k: Korps, a: Parameters<typeof doeKorps>[1]): string => {
  const u = doeKorps(k, a, NL, NU, 7);
  return 'fout' in u ? u.fout : '';
};
function korps(): Korps {
  const pl = NL.plaats.findIndex((p) => NL.mk[0].regios.includes(p.regio)),
    post = (s: string) => NL.post.find((p) => p.soort === s && NL.mk[0].regios.includes(p.regio))!.id,
    k = goed(goed(null, { d: 'begin', mk: 0, plaats: pl, posten: [post('po'), post('br'), post('am')] }), {
      d: 'snel',
    });
  return { ...k, geld: 500_000, gratis: { ...k.gratis, w: 0 } };
}

describe('uitvoeringen van voertuigen', () => {
  it('kopen: eigen prijs, roepnummer en tank, en ze tellen als hun gewone soort', () => {
    let k = korps();
    k.posten = [...k.posten, NL.post.find((p) => p.soort === 'he')!.id, KAZERNES[0].id];
    // Elke dienst met eigen mensen heeft een eigen post nodig.
    const eigen = Object.fromEntries(EIGENEN.map((e) => [e, NL.post.find((p) => p.soort === e)!.id]));
    k.posten.push(...Object.values(eigen).filter((id) => !k.posten.includes(id)));
    // Voor de blushelikopter en de SAR-helikopter.
    k.platform = [k.posten[1], eigen.rd];
    // Zoveel voertuigen passen alleen op een post die is uitgebreid.
    k.bouw = Object.fromEntries(k.posten.map((id) => [id, { stal: 20 }]));
    // Losse bakken koop je bij een haakarmvoertuig; zie haakarm.test.ts.
    for (const type of UITVOERINGEN.filter((u) => !UITVOERING[u].bak)) {
      const x = UITVOERING[type],
        br = x.bij
          ? eigen[x.bij]
          : x.kmar
            ? k.posten[4]
            : x.rol === 'MMT'
              ? k.posten[3]
              : k.posten[['po', 'br', 'am'].indexOf(ROLDIENST[x.rol])],
        n = goed({ ...k, missies: 9999, geld: 500_000 }, { d: 'wagen', rol: x.rol, type, post: br }),
        w = n.wagens.at(-1)!;
      expect(w, type).toMatchObject({ rol: x.rol, type, aankoop: x.prijs });
      expect(w.id.startsWith(x.kort), type).toBe(true);
      expect(n.geld, type).toBe(500_000 - x.prijs);
      expect(inruil(w), type).toBeLessThan(x.prijs);
      expect(liters(w), type).toBe(x.water);
      k = n;
    }
    expect(new Set(k.wagens.map((w) => w.id)).size).toBe(k.wagens.length);
  });
  it('weigert een uitvoering die niet bestaat, niet past of niet te koop is', () => {
    const k = { ...korps(), missies: 9999 },
      br = k.posten[1];
    expect(fout(k, { d: 'wagen', rol: 'TS', type: 'toString' as never, post: br })).toMatch(/bestaat niet/);
    expect(fout(k, { d: 'wagen', rol: 'TS', type: 'SL', post: br })).toMatch(/bestaat niet/);
    expect(fout(k, { d: 'wagen', rol: 'TS', type: 'NB', post: k.posten[0] })).not.toBe('');
    zet({ NBAan: 0 });
    expect(fout(k, { d: 'wagen', rol: 'TS', type: 'NB', post: br })).toMatch(/niet te koop/);
    // Het beheer mag hem nog wel geven.
    const u = doeBeheer(k, { d: 'wagen', rol: 'TS', type: 'NB', post: br }, NL, NU);
    expect('fout' in u ? u.fout : u.k!.wagens.at(-1)!.type).toBe('NB');
    expect(doeBeheer(k, { d: 'wagen', rol: 'HW', type: 'NB', post: br }, NL, NU)).toHaveProperty('fout');
  });
  it('alles is in te stellen: water, prijs, mensen en tijd', () => {
    const k = korps();
    zet({ NBWater: 7000, NBPrijs: 100, NBPloeg: 6, NBUitruk: 33, ploegTS: 6, ploegHG: 2, ploegWO: 1 });
    expect(liters({ rol: 'TS', type: 'NB' })).toBe(7000);
    expect(wagenPrijs(k, 'TS', NU, 'NB')).toBe(100);
    expect(wagenEis('TS', 'NB')).toMatchObject({ bemand: 6, uitruk: 33, naam: 'Tankautospuit natuurbrand 6/7' });
    expect(wagenEis('TS').bemand).toBe(6);
    // Wie alleen met opgeleide mensen rijdt, houdt dat. En er zijn nooit meer opgeleiden nodig dan er plek is.
    expect(wagenEis('HG')).toMatchObject({ bemand: 2, met: 2 });
    expect(wagenEis('WO')).toMatchObject({ bemand: 1, met: 1 });
  });
  it('een grotere ploeg moet er echt zijn', () => {
    const k = korps(),
      w = k.wagens.find((x) => x.rol === 'TS')!;
    expect(bemanning(k).get(w.id)!.mist).toBe('');
    zet({ ploegTS: 9 });
    expect(bemanning(k).get(w.id)!.mist).toMatch(/Nog/);
  });
  it('vult pas boven het minimum als elk voertuig kan rijden, en stopt bij het maximum', () => {
    let k = korps();
    const br = k.posten[1],
      w = k.wagens.find((x) => x.rol === 'TS')!,
      n = (q: Korps): number => bemanning(q).get(w.id)!.mensen.length;
    for (let i = 0; i < 12; i++) k = goed(k, { d: 'aanname', dienst: 'br', id: BASIS_AANNAME, post: br });
    expect(n(k)).toBe(7);
    expect(inDienst([w], NL, k)[0].extra).toBe(3);
    zet({ plekTS: 4 });
    expect(n(k)).toBe(4);
    expect(inDienst([w], NL, k)[0].extra).toBeUndefined();
    zet({ ploegTS: 8, plekTS: 8 });
    expect(n(k)).toBe(8);
    // Een tweede wagen krijgt eerst zijn minimum, daarna pas de extra plekken.
    zetRegels(structuredClone(begin));
    let m = korps();
    while (m.mensen.filter((x) => x.post === br && !x.spec.length).length < 9)
      m = goed(m, { d: 'aanname', dienst: 'br', id: BASIS_AANNAME, post: br });
    m = goed(m, { d: 'wagen', rol: 'TS', post: br });
    const b = bemanning(m);
    for (const x of m.wagens.filter((q) => q.rol === 'TS'))
      expect(b.get(x.id)!.mensen.length).toBeGreaterThanOrEqual(4);
    expect(new Set([...b.values()].flatMap((q) => q.mensen.map((y) => y.id))).size).toBe(
      [...b.values()].reduce((a, q) => a + q.mensen.length, 0),
    );
  });
  it('het maximum mag niet onder het minimum, en extra handen maken het werk korter', () => {
    expect(plusFout({ ploegTS: 5, plekTS: 4 })).toMatch(/minimum van 5/);
    expect(keurPlus({ ploegTS: 5, plekTS: 5 })).toEqual({ ploegTS: 5, plekTS: 5 });
    expect(plusFout({ NBPloeg: 8 })).toMatch(/Tankautospuit natuurbrand/);
    const u = doeRegels(regels(), { d: 'plus', plus: { ploegTS: 5, plekTS: 4 } }, NL, {} as never, NU, 'n');
    expect(u).toHaveProperty('fout');
    expect(handenMaal([{ rol: 'TS' }])).toBe(1);
    expect(handenMaal([{ rol: 'TS', extra: 2 }])).toBeCloseTo(0.94);
    expect(handenMaal([{ rol: 'TS', extra: 9 }])).toBeCloseTo(0.85);
    // Zorg en leiding doen het werk zelf niet.
    expect(handenMaal([{ rol: 'AMB', extra: 2 }])).toBe(1);
    zet({ ploegSnel: 0 });
    expect(handenMaal([{ rol: 'TS', extra: 5 }])).toBe(1);
  });
  it('een grotere tankautospuit neemt meer mensen mee, en een kleine is eerder weg', () => {
    for (const [klein, midden, groot] of [
      ['TK', undefined, 'TX'],
      ['RK', 'TT', 'RX'],
      ['NK', 'NB', 'NX'],
    ] as const) {
      const [a, b, c] = [klein, midden, groot].map((t) => wagenEis('TS', t));
      expect([a, b, c].map((x) => x.plek)).toEqual([5, 7, 9]);
      expect(a.prijs).toBeLessThan(b.prijs);
      expect(b.prijs).toBeLessThan(c.prijs);
      expect(a.uitruk).toBeLessThan(b.uitruk);
      expect(b.uitruk).toBeLessThan(c.uitruk);
    }
  });
  it('gaat mee de dienst in, met naam en tank', () => {
    const k = korps(),
      w = k.wagens.find((x) => x.rol === 'TS')!;
    w.type = 'NB';
    const v: Vast = inDienst(k.wagens, NL, k).find((x) => x.id === w.id)!;
    expect(v).toMatchObject({ rol: 'TS', type: 'NB' });
    expect(v.naam).toMatch(/^Tankautospuit natuurbrand 6\/7 /);
    expect(waterTekst(v)).toBe('4.000 liter');
  });
  it('slangen en pompen maken meer van het water dat er is, maar zijn zelf geen water', () => {
    const sl = { rol: 'WT' as Rol, type: 'SL' as const },
      dp = { rol: 'WT' as Rol, type: 'DP' as const };
    expect(literSom([sl, dp])).toBe(0);
    expect(literSom(['TS', 'TS', sl])).toBe(4600);
    expect(literSom(['TS', 'TS', sl, dp])).toBe(5600);
    const m = melding('rietpolder');
    expect(waterMaal({} as never, m, ['TS'])).toBeGreaterThan(1);
    expect(waterMaal({} as never, m, ['TS', { rol: 'TS', type: 'NB' }])).toBe(1);
  });
  it('elke uitvoering hoort bij een voertuig dat er al is, en heeft een eigen naam en roepnummer', () => {
    expect(uitvoeringenVan('TS')).toEqual([
      ...['TK', 'TX', 'SI', 'RK', 'TT', 'RX', 'NK', 'NB', 'NX', 'CK', 'CT', 'CX'],
      ...['HT', 'OR', 'TH', 'UT'],
    ]);
    expect(uitvoeringenVan('HEP')).toEqual([]);
    const l = Object.values(UITVOERING);
    expect(new Set([...l.map((x) => x.naam), ...Object.values(ROL)]).size).toBe(l.length + Object.keys(ROL).length);
    expect(new Set(l.map((x) => x.kort)).size).toBe(l.length);
    for (const x of l) {
      expect(x.plek, x.naam).toBeGreaterThanOrEqual(x.bemand);
      expect(x.met ?? 0, x.naam).toBeLessThanOrEqual(x.bemand);
      if (x.kmar) expect(ROLDIENST[x.rol], x.naam).toBe('po');
    }
  });
});
