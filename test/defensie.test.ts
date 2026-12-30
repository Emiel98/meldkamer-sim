import { afterEach, describe, expect, it } from 'vitest';
import { EIGEN } from '../src/spel/diensten';
import type { Vast } from '../src/spel/eenheden';
import { DEFENSIEPOSTEN } from '../src/spel/kmar';
import { bemanning, doeKorps, magOp, rangNaam, type Korps, type KorpsActie } from '../src/spel/korps';
import { rollenVan } from '../src/spel/meenemen';
import { isBijz, melding, MELDINGEN } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { steunMaal, steunt } from '../src/spel/steun';
import { UITVOERING, UITVOERINGEN, type Uitvoering } from '../src/spel/uitvoering';
import { goedeSpeler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b),
  T = Date.UTC(2026, 11, 1, 12),
  MK = 1;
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
  },
  hier = (s: string) => NL.post.filter((x) => x.soort === s && NL.mk[MK].regios.includes(x.regio)).map((x) => x.id),
  [een, twee] = hier('df');
function korps(): Korps {
  const p = NL.plaats.find((x) => NL.mk[MK].regios.includes(x.regio))!,
    k = doe(null, { d: 'begin', mk: MK, plaats: p.nr, posten: [hier('po')[0], hier('br')[0], hier('am')[0]] });
  return { ...doe(k, { d: 'snel' }), geld: 1_000_000 };
}
const v = (type: Uitvoering): Vast => ({
  id: `${UITVOERING[type].kort} 30-71`,
  dienst: 'po',
  rol: UITVOERING[type].rol,
  type,
  naam: UITVOERING[type].naam,
  thuis: 'post-arnhem',
  uitruk: 60,
});

describe('Defensie', () => {
  it('elke meldkamer heeft een kazerne, met een eigen sleutel', () => {
    expect(new Set(NL.post.map((x) => x.id)).size).toBe(NL.post.length);
    NL.mk.forEach((m, n) =>
      expect(DEFENSIEPOSTEN.filter((x) => m.regios.includes(x.regio)).length, `${n}`).toBeGreaterThan(0),
    );
  });
  it('voertuigen en mensen horen bij de kazerne, en die kan uit', () => {
    let k = korps();
    const auto: KorpsActie & { d: 'wagen' } = { d: 'wagen', rol: 'ME', type: 'EA', post: een };
    expect(fout(k, { ...auto, post: hier('po')[0] })).toContain('kazerne van Defensie');
    k = doe(doe(doe(k, { d: 'post', id: een }), auto), { d: 'aanname', dienst: 'po', id: 'basis-aanname', post: een });
    const m = k.mensen.at(-1)!;
    expect(m).toMatchObject({ bij: 'df', post: een });
    expect(rangNaam(m)).toBe(EIGEN.df.rangen[0]);
    expect(bemanning(k).get(k.wagens.at(-1)!.id)!.mist).not.toBe('');
    expect(magOp({ rol: 'ME', type: 'EA' }, 'km')).toBe(false);
    zetRegels({ ...STANDAARDREGELS, plus: { dfAan: 0 } });
    expect(fout(k, { d: 'post', id: twee })).toContain('kan nu niet');
  });
  it('elk voertuig doet zijn eigen taak en geen politiewerk', () => {
    for (const t of UITVOERINGEN.filter((u) => UITVOERING[u].bij === 'df'))
      expect(rollenVan(v(t)), t).toEqual(UITVOERING[t].taak ?? []);
  });
  it('robot, hond en zoekteam helpen pas als er iemand opruimt', () => {
    const m = melding('eodzolder');
    expect(steunMaal(m, [v('EB'), v('ER'), v('EH'), v('TV')])).toBeCloseTo(0.8 * 0.85 * 0.9);
    expect(steunMaal(m, [v('ER'), v('EH')])).toBe(1);
    expect(steunt(melding('stgasklap'), [], v('ER'))).toBe(false);
  });
  it('de meldingen lopen goed af', () => {
    const l = MELDINGEN.filter((m) => m.soort.some((s) => s === 'explosief' || s === 'duikbom'));
    expect(l.length).toBeGreaterThanOrEqual(6);
    for (const m of l) expect([isBijz(m), goedeSpeler(m.id, R).i.status], m.id).toEqual([true, 'gesloten']);
  });
});
