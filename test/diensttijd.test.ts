import { describe, expect, it } from 'vitest';
import { heeftDienst, keurUren } from '../src/spel/eenheden';
import { STANDAARD, type Kamer } from '../src/spel/kamer';
import { doeKorps, drukteVoor, inDienst, type Korps } from '../src/spel/korps';
import { melding } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { schat, type Routes } from '../src/spel/route';
import { doe, eenheid, nieuwSpel, stap } from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b);
const goed = (k: Korps | null, a: Parameters<typeof doeKorps>[1]): Korps => {
  const u = doeKorps(k, a, NL, 1e12, 7);
  if ('fout' in u) throw new Error(u.fout);
  return u.k!;
};
function korps(): Korps {
  const mk = 0,
    pl = NL.plaats.findIndex((p) => NL.mk[mk].regios.includes(p.regio)),
    post = (s: string) => NL.post.find((p) => p.soort === s && NL.mk[mk].regios.includes(p.regio))!.id;
  return goed(goed(null, { d: 'begin', mk, plaats: pl, posten: [post('po'), post('br'), post('am')] }), { d: 'snel' });
}

describe('diensttijden', () => {
  it('keurt een begin en een einde', () => {
    expect(keurUren([7, 19])).toEqual([7, 19]);
    expect(keurUren([19, 7])).toEqual([19, 7]);
    for (const v of [[7, 7], [0, 24], [-1, 5], [3, 25], [1.5, 4], ['7', 19], [7], null, 'x'])
      expect(keurUren(v)).toBeNull();
    expect(heeftDienst({ uren: [19, 7] }, 2)).toBe(true);
    expect(heeftDienst({ uren: [19, 7] }, 12)).toBe(false);
  });
  it('bewaart de tijden in het korps en houdt altijd één voertuig de hele dag', () => {
    let k = korps();
    const [a, ...rest] = k.wagens;
    k = goed(k, { d: 'uren', id: a.id, uren: [7, 19] });
    expect(inDienst([k.wagens[0]], NL, k)[0].uren).toEqual([7, 19]);
    for (const w of rest.slice(1)) k = goed(k, { d: 'uren', id: w.id, uren: [7, 19] });
    expect(doeKorps(k, { d: 'uren', id: rest[0].id, uren: [7, 19] }, NL, 1e12)).toHaveProperty('fout');
    expect(doeKorps(k, { d: 'uren', id: a.id, uren: [7, 7] }, NL, 1e12)).toHaveProperty('fout');
    k = goed(k, { d: 'uren', id: a.id, uren: null });
    expect(k.wagens[0].uren).toBeUndefined();
  });
  it('geeft minder meldingen op uren dat er minder rijdt', () => {
    const l = [{ rol: 'AMB' as const }, { rol: 'AMB' as const, uren: [6, 18] as [number, number] }],
      n = (uur: number, x: Parameters<typeof drukteVoor>[0]): number =>
        drukteVoor(x, 'normaal').find((b) => b.cat === 'am' && b.uur === uur)!.aantal,
      heel = [{ rol: 'AMB' as const }, { rol: 'AMB' as const }];
    expect(n(6, l)).toBe(n(6, heel));
    expect(n(0, l)).toBeLessThan(n(0, heel));
  });
  it('past zich aan in een lopende dienst', () => {
    const kamer: Kamer = { ...STANDAARD, id: 'proef1' },
      s = nieuwSpel({ duur: 1e6, drukte: 'rustig', begin: 12 * 3600, kamer, opties: { uitmelden: false } }, 4),
      id = kamer.eenheden.find((v) => v.rol === 'AMB' && !v.uren)!.id;
    s.rooster = [];
    s.gepland = 1e9;
    doe(s, { d: 'uren', id, uren: [19, 7] }, R);
    for (let t = 0; t < 70; t++) stap(s, 1, R);
    expect(eenheid(s, id).status).toBe('BD');
    doe(s, { d: 'uren', id, uren: [11, 15] }, R);
    for (let t = 0; t < 70; t++) stap(s, 1, R);
    expect(eenheid(s, id).status).toBe('OP');
    doe(s, { d: 'uren', id, uren: [19, 7] }, R);
    stap(s, 1, R);
    doe(s, { d: 'uren', id, uren: null }, R);
    expect(eenheid(s, id).status).toBe('OP');
    doe(s, { d: 'uren', id, uren: [4, 4] }, R);
    expect(s.kamer!.eenheden.find((v) => v.id === id)!.uren).toBeUndefined();
  });
  it('geeft geen melding voor een dienst die dan niet rijdt', () => {
    const kamer: Kamer = {
        ...STANDAARD,
        id: 'proef2',
        eenheden: STANDAARD.eenheden.map((v) => (v.dienst === 'am' ? { ...v, uren: [7, 19] as [number, number] } : v)),
      },
      s = nieuwSpel({ duur: 4 * 3600, drukte: 'druk', begin: 1 * 3600, kamer, opties: { uitmelden: false } }, 9);
    expect(s.rooster.length).toBeGreaterThan(3);
    for (const x of s.rooster) for (const n of melding(x.m).nodig) expect(n.rol.every((r) => r === 'AMB')).toBe(false);
  });
});
