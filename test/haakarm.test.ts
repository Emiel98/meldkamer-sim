import { afterEach, describe, expect, it } from 'vitest';
import { eigenVloot, type Vast, vast } from '../src/spel/eenheden';
import { gebruik, type Kamer, STANDAARD } from '../src/spel/kamer';
import {
  bakInruil,
  bakkenVan,
  bemanning,
  doeKorps,
  inruil,
  type Korps,
  type KorpsActie,
  inDienst,
} from '../src/spel/korps';
import { melding } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { plus, regels, WAGENSOORTEN, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { doe, eenheid, kanBak, nieuwSpel, past, schatting, type Spel, stap } from '../src/spel/sim';
import { genoeg } from '../src/spel/sim/rooster';
import { steunMaal } from '../src/spel/steun';
import { betrouwbaar } from '../src/spel/sync';
import { BAKKEN, UITVOERING } from '../src/spel/uitvoering';

const NU = 1e12,
  R: Routes = (a, b) => schat(a, b),
  begin = structuredClone(regels()),
  zet = (plus: Record<string, number>): void => zetRegels({ ...structuredClone(begin), plus } as never);
afterEach(() => {
  zetRegels(structuredClone(begin));
  gebruik(STANDAARD);
});
const goed = (k: Korps | null, a: KorpsActie): Korps => {
  const u = doeKorps(k, a, NL, NU, 7);
  if ('fout' in u) throw new Error(u.fout);
  return u.k!;
};
const fout = (k: Korps, a: KorpsActie): string => {
  const u = doeKorps(k, a, NL, NU, 7);
  return 'fout' in u ? u.fout : '';
};
function korps(): Korps {
  const pl = NL.plaats.findIndex((p) => NL.mk[0].regios.includes(p.regio)),
    post = (s: string) => NL.post.find((p) => p.soort === s && NL.mk[0].regios.includes(p.regio))!.id,
    k = goed(goed(null, { d: 'begin', mk: 0, plaats: pl, posten: [post('po'), post('br'), post('am')] }), {
      d: 'snel',
    });
  return { ...k, geld: 500_000, missies: 9999, gratis: { ...k.gratis, w: 0 } };
}
const met = (type: 'HA' | 'WB' | 'SH', k = korps()): Korps =>
  goed(k, { d: 'wagen', rol: UITVOERING[type].rol, type, post: k.posten[1] });

describe('haakarmvoertuig in het korps', () => {
  it('losse bakken staan niet als voertuig te koop, het haakarmvoertuig wel', () => {
    for (const b of ['BS', 'BP', 'BH', 'BA', 'BC'] as const) {
      expect(WAGENSOORTEN).not.toContain(b);
      const k = korps();
      expect(fout(k, { d: 'wagen', rol: UITVOERING[b].rol, type: b, post: k.posten[1] }), b).toMatch(/niet te koop/);
    }
    expect(WAGENSOORTEN).toEqual(expect.arrayContaining(['HA', 'WB', 'SH']));
  });
  it('een bak kopen, wisselen en verkopen: het geld klopt en je wordt er nooit rijker van', () => {
    let k = met('HA');
    const id = k.wagens.at(-1)!.id,
      w = () => k.wagens.find((x) => x.id === id)!;
    expect(inruil(w())).toBeLessThan(UITVOERING.HA.prijs);
    const waarde = inruil(w());
    k = goed(k, { d: 'bak', id, bak: 'BS', wat: 'koop' });
    expect(w()).toMatchObject({ type: 'BS', rol: 'WT', kocht: 'HA' });
    k = goed(k, { d: 'bak', id, bak: 'BC', wat: 'koop' });
    expect(w()).toMatchObject({ type: 'BS', bakken: ['BC'] });
    expect(fout(k, { d: 'bak', id, bak: 'BC', wat: 'koop' })).toMatch(/al/);
    // Een dure bak erop maakt het voertuig zelf niet meer waard.
    k = goed(k, { d: 'bak', id, bak: 'BC', wat: 'zet' });
    expect(w()).toMatchObject({ type: 'BC', rol: 'OVD', bakken: ['BS'] });
    expect(inruil(w())).toBe(waarde);
    const voor = k.geld;
    expect(bakInruil(w(), 'BC')).toBeLessThan(UITVOERING.BC.prijs);
    k = goed(k, { d: 'bak', id, bak: 'BC', wat: 'verkoop' });
    expect(k.geld).toBe(voor + Math.round((UITVOERING.BC.prijs * plus().inruil) / 100));
    expect(w().type).toBe('BS');
    k = goed(k, { d: 'bak', id, bak: 'BS', wat: 'verkoop' });
    expect(w()).toMatchObject({ type: 'HA', rol: 'HV' });
    expect(bakkenVan(w())).toEqual([]);
  });
  it('de eigen bak van een compleet voertuig verkoop of verplaats je niet los', () => {
    let k = met('HA', met('SH'));
    const [s, h] = k.wagens.slice(-2).map((x) => x.id);
    k = goed(k, { d: 'bak', id: s, bak: 'BH', wat: 'koop' });
    k = goed(k, { d: 'bak', id: s, bak: 'BH', wat: 'zet' });
    expect(fout(k, { d: 'bak', id: s, bak: 'SH', wat: 'verkoop' })).toMatch(/hoort bij/);
    expect(fout(k, { d: 'baknaar', id: s, bak: 'SH', naar: h })).toMatch(/hoort bij/);
    k = goed(k, { d: 'baknaar', id: s, bak: 'BH', naar: h });
    expect(k.wagens.find((x) => x.id === s)).toMatchObject({ type: 'SH' });
    expect(k.wagens.find((x) => x.id === h)!.bakken).toEqual(['BH']);
    expect(fout(k, { d: 'bak', id: k.wagens[0].id, bak: 'BH', wat: 'koop' })).toMatch(/past geen/);
    // Met het hele voertuig gaan ook de losse bakken weg, voor hun eigen inruilwaarde.
    const w = k.wagens.find((x) => x.id === h)!,
      n = goed(k, { d: 'verkoop', id: h });
    expect(n.geld - k.geld).toBe(inruil(w) + bakInruil(w, 'BH'));
  });
  it('uitgezet of te duur in het beheer kan niet', () => {
    const k = met('HA'),
      id = k.wagens.at(-1)!.id;
    zet({ BAAan: 0, WBBak: 1234 });
    expect(fout(k, { d: 'bak', id, bak: 'BA', wat: 'koop' })).toMatch(/niet te koop/);
    expect(k.geld - goed(k, { d: 'bak', id, bak: 'WB', wat: 'koop' }).geld).toBe(1234);
    expect(fout({ ...k, geld: 5 }, { d: 'bak', id, bak: 'WB', wat: 'koop' })).not.toBe('');
  });
  it('in de dienst kan alleen een bak waar de ploeg de opleiding voor heeft', () => {
    let k = met('HA');
    const id = k.wagens.at(-1)!.id;
    k.wagens = k.wagens.filter((w) => w.id === id);
    for (const bak of ['BS', 'BC'] as const) k = goed(k, { d: 'bak', id, bak, wat: 'koop' });
    // De slangen vragen iemand die met de pomp kan werken.
    k.mensen.find((m) => m.d === 'br' && m.post === k.wagens[0].post)!.spec = ['pomp'];
    const zonder = inDienst(k.wagens, NL, k)[0];
    expect(zonder.bakken).toBeUndefined();
    // De officier staat achteraan in de lijst, maar gaat juist op dit voertuig mee.
    const br = k.mensen.filter((m) => m.d === 'br' && m.post === k.wagens[0].post);
    expect(br.length).toBeGreaterThan(3);
    br.at(-1)!.spec = ['ovdb'];
    const ploeg = bemanning(k).get(id)!.mensen;
    expect(ploeg.map((m) => m.id)).toContain(br.at(-1)!.id);
    expect(inDienst(k.wagens, NL, k)[0].bakken).toEqual(['BS', 'BC']);
    zet({ HAWissel: 0 });
    expect(inDienst(k.wagens, NL, k)[0].bakken).toBeUndefined();
  });
});

const thuis = STANDAARD.eenheden.find((v) => v.rol === 'TS')!.thuis,
  haak: Vast = {
    id: 'HBS 30-91',
    dienst: 'br',
    rol: 'WT',
    type: 'BS',
    bakken: ['BS', 'BH', 'BC'],
    naam: 'Haakarmbak slangen',
    thuis,
    uitruk: 120,
  },
  dienst = (zonder: string[] = []): Spel => {
    const kamer: Kamer = {
      ...STANDAARD,
      eenheden: [...STANDAARD.eenheden.filter((v) => !zonder.includes(v.rol)), haak],
    };
    gebruik(kamer);
    return nieuwSpel({ duur: 3600, drukte: 'rustig', kamer }, 7);
  };

describe('een andere bak in de dienst', () => {
  it('wisselt op de post, met de goede taak en extra vertrektijd', () => {
    const s = dienst(),
      e = eenheid(s, haak.id)!,
      doel = s.eenheden.find((x) => vast(x.id).dienst === 'br' && x.plek !== e.plek)!.plek;
    expect(kanBak(s, e)).toBe(true);
    const voor = schatting(e, doel, R);
    doe(s, { d: 'bak', eenheid: e.id, bak: 'BH' }, R);
    expect(vast(e.id)).toMatchObject({ rol: 'HV', type: 'BH', bakken: ['BS', 'BH', 'BC'] });
    expect(vast(e.id).naam).toMatch(/^Haakarmbak hulpverlening /);
    expect(e.bakTijd).toBe(90);
    expect(schatting(e, doel, R)).toBeGreaterThan(voor + 80);
    expect(betrouwbaar(JSON.parse(JSON.stringify(s)))).toBe(true);
    for (let n = 0; n < 100; n++) stap(s, 1, R);
    expect(e.bakTijd).toBeUndefined();
  });
  it('niet onderweg, niet met een bak die er niet is, en niet bij een ander voertuig', () => {
    const s = dienst(),
      e = eenheid(s, haak.id)!;
    doe(s, { d: 'bak', eenheid: e.id, bak: 'SH' }, R);
    expect(vast(e.id).type).toBe('BS');
    e.status = 'AR';
    doe(s, { d: 'bak', eenheid: e.id, bak: 'BH' }, R);
    expect(vast(e.id).type).toBe('BS');
    const ts = s.eenheden.find((x) => vast(x.id).rol === 'TS')!;
    doe(s, { d: 'bak', eenheid: ts.id, bak: 'BH' }, R);
    expect(vast(ts.id).rol).toBe('TS');
  });
  it('een melding komt ook als een andere bak hem oplost, maar één voertuig telt nooit dubbel', () => {
    dienst(['HV', 'WT']);
    expect(eigenVloot().some((v) => v.rol === 'HV')).toBe(false);
    const hv = { rol: ['HV' as const], n: 1 },
      wt = { rol: ['WT' as const], n: 1 };
    expect(genoeg([hv], ['WT'])).toBe(true);
    expect(genoeg([wt], ['WT'])).toBe(true);
    expect(genoeg([hv, wt], ['WT'])).toBe(false);
    expect(past({ ...melding('hangarbrand'), nodig: [hv] })).toBe(true);
  });
  it('een bak en het hele voertuig helpen samen één keer', () => {
    const v = (type: 'AD' | 'BA', n: number): Vast => ({ ...haak, id: `X 1-${n}`, rol: 'HV', type }),
      ts = STANDAARD.eenheden.filter((x) => x.rol === 'TS').slice(0, 3),
      m = melding('hangarbrand');
    expect(steunMaal(m, [...ts, v('BA', 1)])).toBeCloseTo(0.85);
    expect(steunMaal(m, [...ts, v('BA', 1), v('AD', 2)])).toBeCloseTo(0.85);
  });
  it('elke bak heeft een eigen korte naam', () => {
    expect(new Set(BAKKEN.map((b) => UITVOERING[b].kort)).size).toBe(BAKKEN.length);
  });
});
