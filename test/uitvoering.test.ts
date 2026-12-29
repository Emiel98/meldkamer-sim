import { afterEach, describe, expect, it } from 'vitest';
import type { Rol, Vast } from '../src/spel/eenheden';
import { bemanning, doeBeheer, doeKorps, inDienst, inruil, wagenEis, wagenPrijs, type Korps } from '../src/spel/korps';
import { melding } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { regels, zetRegels } from '../src/spel/regels';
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
    const br = k.posten[1];
    for (const type of UITVOERINGEN) {
      const x = UITVOERING[type],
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
    expect(wagenEis('TS', 'NB')).toMatchObject({ bemand: 6, uitruk: 33, naam: 'Natuurbrandwagen' });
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
  it('gaat mee de dienst in, met naam en tank', () => {
    const k = korps(),
      w = k.wagens.find((x) => x.rol === 'TS')!;
    w.type = 'NB';
    const v: Vast = inDienst(k.wagens, NL, k).find((x) => x.id === w.id)!;
    expect(v).toMatchObject({ rol: 'TS', type: 'NB' });
    expect(v.naam).toMatch(/^Natuurbrandwagen /);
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
  it('elke uitvoering hoort bij een brandweervoertuig dat er al is', () => {
    expect(uitvoeringenVan('TS')).toEqual(['SI', 'TT', 'NB', 'CT']);
    expect(uitvoeringenVan('NH')).toEqual([]);
  });
});
