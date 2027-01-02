import { afterEach, describe, expect, it } from 'vitest';
import {
  doeKorps,
  GEWOON,
  nieuweWagens,
  rijdtAls,
  vol,
  wagenPrijs,
  type Korps,
  type KorpsActie,
} from '../src/spel/korps';
import { besteed } from '../src/spel/krediet';
import { instellingen, zetGewoon } from '../src/spel/instellingen';
import { heleMunten, STANDAARDMUNTEN } from '../src/spel/munten';
import { NL } from '../src/spel/nederland';
import { doeRegels, magGratis, STANDAARDBEGIN, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import type { Kamer } from '../src/spel/kamer';

const T = Date.UTC(2026, 11, 1, 12);
afterEach(() => zetRegels(null));
const uit = (k: Korps | null, a: KorpsActie) => doeKorps(k, a, NL, T, 5),
  doe = (k: Korps | null, a: KorpsActie): Korps => {
    const u = uit(k, a);
    if ('fout' in u) throw new Error(u.fout);
    return u.k!;
  },
  fout = (k: Korps, a: KorpsActie): string => {
    const u = uit(k, a);
    return 'fout' in u ? u.fout : '';
  };
function korps(): Korps {
  const p = NL.plaats.find((x) => NL.mk[0].regios.includes(x.regio))!,
    posten = (['po', 'br', 'am'] as const).map(
      (d) => NL.post.find((x) => x.soort === d && NL.mk[0].regios.includes(x.regio))!.id,
    );
  return doe(null, { d: 'begin', mk: 0, plaats: p.nr, posten });
}
const post = (k: Korps, d: 'po' | 'br' | 'am'): string => k.posten.find((x) => NL.opPost.get(x)!.soort === d)!;

describe('welke voertuigen gratis mogen', () => {
  it('geeft gewone voertuigen gratis, en vraagt geld voor een helikopter zonder een gratis keuze te gebruiken', () => {
    const k = { ...korps(), geld: 500_000 };
    k.platform = [post(k, 'po')];
    expect([wagenPrijs(k, 'NH'), wagenPrijs(k, 'HEP')]).toEqual([0, 150_000]);
    const u = doe(k, { d: 'wagen', rol: 'HEP', post: post(k, 'po') });
    expect([u.gratis.w, u.geld, u.wagens[0].gratis]).toEqual([k.gratis.w, 350_000, undefined]);
    const v = doe(k, { d: 'wagen', rol: 'NH', post: post(k, 'po') });
    expect([v.gratis.w, v.geld, v.wagens[0].gratis]).toEqual([k.gratis.w - 1, 500_000, true]);
  });
  it('volgt het beheer, ook per uitvoering, en is per voertuig terug te zetten', () => {
    const basis = { d: 'begin', start: STANDAARDREGELS.start, ...STANDAARDBEGIN },
      zet = (gratis: Record<string, boolean>) =>
        doeRegels(STANDAARDREGELS, { ...basis, gratis } as never, NL, GEWOON, T, 'x');
    const u = zet({ HEP: true, OA: false, NH: true, onzin: true });
    if ('fout' in u) throw new Error(u.fout);
    expect(u.r.begin!.gratis).toEqual({ HEP: true, OA: false });
    zetRegels(u.r);
    expect([magGratis('HEP'), magGratis('NH'), magGratis('NH', 'OA'), magGratis('AT')]).toEqual([
      true,
      true,
      false,
      false,
    ]);
    const l = instellingen(u.r, GEWOON).filter((x) => x.anders);
    expect(l.map((x) => x.id).sort()).toEqual(['begin.gratis.HEP', 'begin.gratis.OA']);
    const terug = zetGewoon(u.r, 'begin.gratis.HEP', GEWOON);
    if ('fout' in terug) throw new Error(terug.fout);
    zetRegels(terug.r);
    expect([magGratis('HEP'), magGratis('NH', 'OA')]).toEqual([false, false]);
    expect('fout' in zet({ NH: false, TS: false, AMB: false })).toBe(true);
  });
  it('laat niemand met een gratis keuze langs de grens van zijn korps kopen', () => {
    const k = { ...korps(), geld: 9_000_000 };
    k.wagens = Array.from({ length: 60 }, (_, i) => ({
      id: `PO 01-${i + 10}`,
      rol: 'NH' as const,
      post: post(k, 'po'),
    }));
    k.platform = [post(k, 'po')];
    expect(vol(k, 'wagen')).toBe('');
    expect(fout(k, { d: 'wagen', rol: 'HEP', post: post(k, 'po') })).toContain('plek voor');
  });
});

describe('met credits meer dan de trede', () => {
  it('opent een post als het korps vol is, tenzij het beheer dat uitzet', () => {
    const k = korps(),
      vrij = NL.post.filter((p) => p.soort !== 'he' && NL.mk[0].regios.includes(p.regio) && !k.posten.includes(p.id));
    k.posten.push(...vrij.splice(0, 20).map((p) => p.id));
    k.geld = 5_000_000;
    expect(fout(k, { d: 'post', id: vrij[0].id })).toContain('plek voor');
    const r = heleMunten({ ...STANDAARDMUNTEN, aan: true }),
      x = { beurs: { saldo: 100_000, log: [], heeft: [], gehad: [] } as never, korps: k },
      koop = (m: typeof r) => besteed(m, x, { d: 'post', id: vrij[0].id }, 1e9, NL, T, 'ref-1');
    const u = koop(r);
    if ('fout' in u) throw new Error(u.fout);
    expect([u.korps.posten.length, u.korps.geld]).toEqual([k.posten.length + 1, k.geld]);
    expect(koop({ ...r, veld: { ...r.veld, postBoven: 0 } })).toHaveProperty('fout');
  });
});

describe('eigen roepnummer', () => {
  it('verandert het nummer en houdt de vaste plekken', () => {
    let k = doe(korps(), { d: 'snel' });
    const w = k.wagens.find((x) => x.rol === 'NH')!,
      m = k.mensen.find((x) => x.d === 'po')!;
    k = doe(k, { d: 'plaats', id: m.id, wagen: w.id });
    const u = doe(k, { d: 'noem', id: w.id, naam: ' Rex  7 ' });
    expect(u.wagens.some((x) => x.id === w.id)).toBe(false);
    expect(u.mensen.find((x) => x.id === m.id)!.wagen).toBe('Rex 7');
    const ander = u.wagens.find((x) => x.id !== 'Rex 7')!.id;
    for (const naam of ['', 'A', 'constructor', '<b>1</b>', 'rex 7', 'x'.repeat(14) + '1'])
      expect(fout(u, { d: 'noem', id: ander, naam }), naam).not.toBe('');
  });
  it('rijdt in een lopende dienst door onder het oude nummer en komt er niet dubbel bij', () => {
    const k = { ...doe(korps(), { d: 'snel' }), kamer: 'dienst-1' },
      kamer = { id: 'dienst-1', eenheden: k.wagens.map((w) => ({ id: w.id })) } as unknown as Kamer,
      oud = k.wagens[0].id;
    const u = doe(doe(k, { d: 'noem', id: oud, naam: 'Een 1' }), { d: 'noem', id: 'Een 1', naam: 'Twee 2' });
    expect(rijdtAls(u, u.wagens[0])).toBe(oud);
    expect(nieuweWagens(u, kamer)).toEqual([]);
    // Een ander voertuig krijgt het oude nummer pas als de dienst voorbij is.
    expect(fout(u, { d: 'noem', id: u.wagens[1].id, naam: oud })).toContain('al van een ander');
    expect(rijdtAls({ ...u, kamer: 'dienst-2' }, u.wagens[0])).toBe('Twee 2');
    expect(doe(u, { d: 'noem', id: 'Twee 2', naam: oud }).wagens[0].vorig).toBeUndefined();
  });
  it('is uit te zetten in het beheer', () => {
    const k = doe(korps(), { d: 'snel' });
    zetRegels({ ...STANDAARDREGELS, plus: { naamAan: 0 } });
    expect(fout(k, { d: 'noem', id: k.wagens[0].id, naam: 'Rex 7' })).toContain('kan nu niet');
  });
});
