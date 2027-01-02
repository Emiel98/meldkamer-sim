import { STANDAARD } from '../src/spel/kamer';
import { nieuwSpel } from '../src/spel/sim';
import { handenMaal } from '../src/spel/sim/meehelpen';
import { opnieuwPlannen } from '../src/spel/sim/rooster';
import { afterEach, describe, expect, it } from 'vitest';
import type { Vast } from '../src/spel/eenheden';
import { betaal, doeBeheer, doeKorps, inDienst, salaris, vakPrijs, type Korps } from '../src/spel/korps';
import { type Melding, MELDINGEN, vindMelding } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { plekken } from '../src/spel/gebied';
import { plus, regels, zetRegels } from '../src/spel/regels';
import { uitrukNaar, vakLoont, vakMaal, vakPast, VAK, VAKKEN } from '../src/spel/vak';

const NU = 1e12,
  begin = structuredClone(regels());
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
  return { ...k, geld: 100000 };
}

describe('gespecialiseerde posten', () => {
  it('kost geld, is te wisselen en gaat gratis weer weg', () => {
    const k = korps(),
      id = k.posten[1],
      a = goed(k, { d: 'vak', id, vak: 'water' });
    expect(a.vak).toEqual({ [id]: 'water' });
    expect(a.geld).toBe(k.geld - vakPrijs(NU));
    expect(fout(a, { d: 'vak', id, vak: 'water' })).toMatch(/al/);
    const b = goed(a, { d: 'vak', id, vak: 'natuur' });
    expect(b.vak![id]).toBe('natuur');
    const c = goed(b, { d: 'vak', id, vak: null });
    expect(c.vak).toBeUndefined();
    expect(c.geld).toBe(b.geld);
    expect(fout({ ...k, geld: 10 }, { d: 'vak', id, vak: 'water' })).not.toBe('');
    expect(fout(k, { d: 'vak', id, vak: 'toString' as never })).not.toBe('');
    expect(fout(k, { d: 'vak', id: 'niet-van-mij', vak: 'water' })).not.toBe('');
  });
  it('houdt zich aan het maximum en de schakelaar van het beheer', () => {
    const k = korps();
    zetRegels({ ...structuredClone(begin), plus: { vakMax: 1 } } as never);
    const a = goed(k, { d: 'vak', id: k.posten[0], vak: 'water' });
    expect(fout(a, { d: 'vak', id: k.posten[1], vak: 'water' })).toMatch(/Meer kan niet/);
    expect(goed(a, { d: 'vak', id: k.posten[0], vak: 'snelweg' }).vak![k.posten[0]]).toBe('snelweg');
    zetRegels({ ...structuredClone(begin), plus: { vakAan: 0 } } as never);
    expect(fout(k, { d: 'vak', id: k.posten[0], vak: 'water' })).toMatch(/uit/);
    expect(vakLoont('water', { terrein: 'water' })).toBe(false);
  });
  it('verdwijnt mee als de post dichtgaat', () => {
    const k = korps(),
      extra = NL.post.find((p) => p.soort === 'br' && NL.mk[0].regios.includes(p.regio) && !k.posten.includes(p.id))!,
      a = goed(goed(k, { d: 'post', id: extra.id }), { d: 'vak', id: extra.id, vak: 'natuur' });
    expect(goed(a, { d: 'sluit', id: extra.id }).vak).toBeUndefined();
  });
  it('is sneller weg naar de eigen plekken en nergens anders', () => {
    const k = korps(),
      b = goed(k, { d: 'vak', id: k.posten[1], vak: 'water' }),
      l = inDienst(b.wagens, NL, b);
    expect(l.filter((v) => v.vak).every((v) => v.thuis === k.posten[1])).toBe(true);
    expect(l.some((v) => v.vak)).toBe(true);
    const v = { uitruk: 100, vak: 'water' } as Vast;
    for (const p of plekken()) expect(uitrukNaar(v, p.id)).toBe(vakPast('water', p) ? 100 - plus().vakSnel : 100);
    expect(vakPast('snelweg', { straat: 'A12' })).toBe(true);
    expect(vakPast('snelweg', { straat: 'Avenue 3' })).toBe(false);
    expect(uitrukNaar({ uitruk: 100 } as Vast, plekken()[0].id)).toBe(100);
  });
  it('verdient meer als een voertuig van die post erbij was', () => {
    const k = korps(),
      a = goed(k, { d: 'vak', id: k.posten[1], vak: 'water' }),
      m = MELDINGEN.find((x) => x.terrein === 'water' && salaris(x.id, 8, NU) > 0)!,
      van = a.wagens.find((w) => w.post === k.posten[1])!.id,
      ander = a.wagens.find((w) => w.post !== k.posten[1])!.id,
      s = salaris(m.id, 8, NU),
      krijgt = (e: string[], c = 8) => betaal(a, 'd1', 0, [{ m: m.id, c, e }], NU).erbij;
    expect(krijgt([ander])).toBe(s);
    expect(krijgt([ander, van])).toBe(s + Math.round((s * plus().vakLoon) / 100));
    expect(krijgt([van], 1)).toBe(0);
  });
  it('kan door het beheer worden gegeven, ook als iemand geen geld heeft', () => {
    const k = { ...korps(), geld: 0 },
      u = doeBeheer(k, { d: 'vak', id: k.posten[0], vak: 'snelweg' }, NL, NU);
    if ('fout' in u) throw new Error(u.fout);
    expect(u.k!.vak![k.posten[0]]).toBe('snelweg');
    expect(u.k!.geld).toBe(0);
  });
  it('werkt sneller op de eigen plekken, ook met meer voertuigen maar één keer', () => {
    const w = { vak: 'water' } as Vast;
    expect(vakMaal({ terrein: 'strand' }, [w])).toBe(1 - plus().vakWerk / 100);
    expect(vakMaal({ terrein: 'water' }, [w, w])).toBe(1 - plus().vakWerk / 100);
    expect(vakMaal({ terrein: 'natuur' }, [w])).toBe(1);
    expect(vakMaal({}, [w])).toBe(1);
    expect(handenMaal([{ ...w, rol: 'TS' }], { terrein: 'zee' } as Melding)).toBeCloseTo(0.85);
    zetRegels({ ...structuredClone(begin), plus: { vakAan: 0 } } as never);
    expect(vakMaal({ terrein: 'water' }, [w])).toBe(1);
  });
  it('krijgt vaker meldingen op de eigen plekken', () => {
    const tel = (vak?: 'snelweg'): number => {
      let n = 0;
      for (let zaad = 1; zaad <= 12; zaad++) {
        const kamer = { ...STANDAARD, eenheden: STANDAARD.eenheden.map((v) => ({ ...v, ...(vak ? { vak } : {}) })) },
          s = nieuwSpel({ duur: 4 * 3600, drukte: 'druk', kamer } as never, zaad);
        for (let t = 0; t < 3 * 3600; t += 600) {
          s.tijd = t;
          opnieuwPlannen(s);
          n += s.rooster.filter((x) => vindMelding(x.m)?.terrein === 'snelweg').length;
        }
      }
      return n;
    };
    expect(tel('snelweg')).toBeGreaterThan(tel() * 1.3);
  });
  it('heeft voor elk vak genoeg meldingen', () => {
    for (const v of VAKKEN)
      expect(MELDINGEN.filter((m) => m.terrein && VAK[v].terrein.includes(m.terrein)).length, v).toBeGreaterThan(8);
  });
});
