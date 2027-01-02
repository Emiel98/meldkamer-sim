import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STANDAARDAVOND } from '../src/spel/avond';
import { avondDoet, dienstAan, ELKE, type Elke, meldingAan, meldingDienst, taakDienst } from '../src/spel/dienstaan';
import { groepenHier } from '../src/spel/groep';
import { gebruik } from '../src/spel/kamer';
import { BIJZKAMER, KMKAMER } from '../src/spel/kmproef';
import { bemanning, doeKorps, GEWOON, inzetbaar, koopbaar, type Korps, type KorpsActie } from '../src/spel/korps';
import { melding, MELDINGEN } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { gekozen, VASTEWEEK } from '../src/spel/opdrachten';
import { type PlusRegels, plusFout } from '../src/spel/plus';
import { doeRegels, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { type Routes, schat } from '../src/spel/route';
import { nieuwSpel, stap } from '../src/spel/sim';
import { heeftPlek, plan } from '../src/spel/sim/rooster';

const R: Routes = (a, b) => schat(a, b),
  T = Date.UTC(2026, 11, 1, 12),
  MK = 3,
  VELD: Record<Elke, keyof PlusRegels> = {
    po: 'dienstPo',
    br: 'dienstBr',
    am: 'dienstAm',
    km: 'dienstKm',
    rw: 'dienstRw',
    rd: 'dienstRd',
    df: 'dienstDf',
  };
const uitzetten = (...l: Elke[]): void =>
  zetRegels({ ...STANDAARDREGELS, plus: Object.fromEntries(l.map((d) => [VELD[d], 0])) });
beforeEach(() => zetRegels(null));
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
  hier = (s: string) => NL.post.filter((x) => x.soort === s && NL.mk[MK].regios.includes(x.regio)).map((x) => x.id);
const korps = (): Korps => {
  const p = NL.plaats.find((x) => NL.mk[MK].regios.includes(x.regio))!;
  return doe(null, { d: 'begin', mk: MK, plaats: p.nr, posten: [hier('po')[0], hier('br')[0], hier('am')[0]] });
};

describe('een dienst aan of uit', () => {
  it('staat standaard aan, voor alle zeven', () => {
    expect(ELKE.every(dienstAan)).toBe(true);
    expect(MELDINGEN.every(meldingAan)).toBe(true);
  });
  it.each(ELKE)('%s uit: geen melding meer van die dienst, en alles terug bij aan', (d) => {
    const eigen = MELDINGEN.filter((m) => meldingDienst(m) === d);
    expect(eigen.length).toBeGreaterThanOrEqual(20);
    uitzetten(d);
    expect(eigen.some(heeftPlek)).toBe(false);
    // Wat overblijft, is te doen zonder deze dienst.
    for (const m of MELDINGEN.filter(meldingAan))
      expect(
        m.nodig.every((x) => x.rol.some((r) => taakDienst(r) !== d)),
        m.id,
      ).toBe(true);
    zetRegels(null);
    expect(eigen.every(meldingAan)).toBe(true);
  });
  it('laat minstens een van de drie hoofddiensten aan', () => {
    expect(plusFout({ dienstPo: 0, dienstBr: 0 })).toBe('');
    expect(plusFout({ dienstPo: 0, dienstBr: 0, dienstAm: 0 })).toContain('Laat politie');
  });
  it('plant niets meer van een uitgezette dienst, ook niet wat al klaarstond', () => {
    for (const [d, kamer] of [
      ['km', KMKAMER],
      ['rw', BIJZKAMER],
      ['po', BIJZKAMER],
    ] as const) {
      zetRegels({ ...STANDAARDREGELS, plus: { kmKans: 60, bijzKans: 60, jachtKans: 40 } });
      const s = nieuwSpel({ duur: 4 * 3600, drukte: 'druk', kamer }, 7);
      plan(s);
      const eerst = s.rooster.length;
      expect(eerst, d).toBeGreaterThan(0);
      zetRegels({ ...STANDAARDREGELS, plus: { kmKans: 60, bijzKans: 60, jachtKans: 40, [VELD[d]]: 0 } });
      for (let i = 0; i < 3600; i++) stap(s, 1, R);
      const kwam = Object.values(s.zaken).map((z) => melding(z.m));
      expect(
        kwam.filter((m) => !meldingAan(m)).map((m) => m.id),
        d,
      ).toEqual([]);
    }
  });
});
describe('een korps met een uitgezette dienst', () => {
  it('houdt alles, maar rijdt en koopt er niets meer voor', () => {
    const k = { ...doe(korps(), { d: 'snel' }), geld: 1_000_000 },
      br = k.wagens.filter((w) => w.rol === 'TS');
    expect(br.length).toBeGreaterThan(0);
    const voor = inzetbaar(k).length;
    uitzetten('br');
    expect(inzetbaar(k).some((w) => w.rol === 'TS')).toBe(false);
    expect(bemanning(k).get(br[0].id)!.mist).toContain('doet nu niet mee');
    expect(koopbaar('TS')).toBe(false);
    expect(fout(k, { d: 'wagen', rol: 'TS', post: hier('br')[0] })).toContain('Brandweer doet nu niet mee');
    expect(fout(k, { d: 'post', id: hier('br')[1] })).toContain('Brandweer doet nu niet mee');
    // Het centrum van de brandweer leidt ook de waterredding op.
    expect(fout(k, { d: 'school', dienst: 'br' })).toBe('');
    uitzetten('br', 'rd');
    expect(fout(k, { d: 'school', dienst: 'br' })).toContain('Brandweer doet nu niet mee');
    zetRegels(null);
    expect(inzetbaar(k)).toHaveLength(voor);
  });
  it('vult bij het begin alleen de diensten die meedoen', () => {
    uitzetten('br');
    const k = doe(korps(), { d: 'snel' });
    expect(k.wagens.length).toBeGreaterThan(0);
    expect(k.wagens.some((w) => w.rol === 'TS')).toBe(false);
    expect(k.mensen.some((m) => m.d === 'br')).toBe(false);
  });
  it('kan geen avond kiezen die alleen om een uitgezette dienst draait', () => {
    uitzetten('br');
    expect(avondDoet(STANDAARDAVOND.brand)).toBe(false);
    for (const id of ['oudnieuw', 'uitgaan', 'verkeer', 'zorg'] as const)
      expect(avondDoet(STANDAARDAVOND[id]), id).toBe(true);
  });
  it('krijgt geen weekopdracht voor een dienst die uit staat', () => {
    uitzetten('am');
    const id = new Set(VASTEWEEK.filter((o) => ['am', 'reanimatie'].includes(o.tel)).map((o) => o.id));
    for (let w = 0; w < 40; w++)
      expect(gekozen(w, [{ rol: 'NH' }, { rol: 'TS' }, { rol: 'AMB' }], 3).some((x) => id.has(x))).toBe(false);
  });
  it('toont een groep in de dienst zolang er nog voertuigen van rijden', () => {
    const e = (rol: string) => ({ rol, dienst: rol === 'TS' ? 'br' : 'po' });
    uitzetten('br');
    expect(groepenHier({ kamer: { eenheden: [e('NH')] } } as never)).toEqual(['po', 'am']);
    expect(groepenHier({ kamer: { eenheden: [e('NH'), e('TS')] } } as never)).toEqual(['po', 'br', 'am']);
  });
});
describe('een foto die weg moet', () => {
  it('blijft bewaard en is terug te zetten', () => {
    const ID = 'a'.repeat(24),
      na = (r: typeof STANDAARDREGELS, a: object): typeof STANDAARDREGELS => {
        const u = doeRegels(r, a as never, {} as never, GEWOON, 1, 'x');
        if ('fout' in u) throw new Error(u.fout);
        return u.r;
      };
    const r = na(STANDAARDREGELS, { d: 'foto', w: 'NH', foto: ID });
    expect(r.fotosOud).toBeUndefined();
    for (const a of [
      { d: 'gewoon', id: 'fotos.NH' },
      { d: 'gewoon', id: 'alles' },
      { d: 'foto', w: 'NH', foto: '' },
      { d: 'foto', w: 'NH', foto: 'b'.repeat(24) },
    ]) {
      const weg = na(r, a);
      expect(weg.fotosOud).toEqual({ NH: ID });
      expect(na(weg, { d: 'foto', w: 'NH', foto: ID }).fotos).toEqual({ NH: ID });
    }
  });
});
