import { afterEach, describe, expect, it } from 'vitest';
import { EIGEN, EIGENEN } from '../src/spel/diensten';
import { type Vast, VLOOT } from '../src/spel/eenheden';
import {
  bemanning,
  doeBeheer,
  doeKorps,
  lessenVoor,
  magOp,
  magWerken,
  pastBij,
  postPrijs,
  rangNaam,
  type Korps,
  type KorpsActie,
} from '../src/spel/korps';
import { rollenVan } from '../src/spel/meenemen';
import { melding } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { STEUNPUNTEN } from '../src/spel/rws';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { steunMaal, steunt } from '../src/spel/steun';
import { UITVOERING, UITVOERINGEN, type Uitvoering } from '../src/spel/uitvoering';

const T = Date.UTC(2026, 11, 1, 12),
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
  hier = (s: string) => NL.post.filter((x) => x.soort === s && NL.mk[MK].regios.includes(x.regio)),
  [een, twee] = hier('rw').map((x) => x.id),
  bureau = hier('po')[0].id,
  kazerne = hier('km')[0].id,
  neem = (post: string): KorpsActie => ({ d: 'aanname', dienst: 'po', id: 'basis-aanname', post }),
  auto: KorpsActie & { d: 'wagen' } = { d: 'wagen', rol: 'ME', type: 'WI', post: een };
function korps(): Korps {
  const p = NL.plaats.find((x) => NL.mk[MK].regios.includes(x.regio))!;
  const k = doe(null, { d: 'begin', mk: MK, plaats: p.nr, posten: [bureau, hier('br')[0].id, hier('am')[0].id] });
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

describe('Rijkswaterstaat en bergers', () => {
  it('elke regio heeft steunpunten, met een eigen sleutel', () => {
    for (let r = 1; r <= 25; r++) expect(STEUNPUNTEN.filter((x) => x.regio === r).length, `${r}`).toBeGreaterThan(0);
    expect(new Set(NL.post.map((x) => x.id)).size).toBe(NL.post.length);
    for (const e of EIGENEN) expect(EIGEN[e].rangen, e).toHaveLength(5);
  });
  it('een steunpunt kost geld, is nooit gratis en kan uit', () => {
    let k = korps();
    k.gratis.p = 1;
    const prijs = postPrijs('rw', T, k);
    expect(prijs).toBeGreaterThan(0);
    k = doe(k, { d: 'post', id: een });
    expect([k.geld, k.gratis.p]).toEqual([1_000_000 - prijs, 1]);
    zetRegels({ ...STANDAARDREGELS, plus: { rwAan: 0 } });
    expect(fout(k, { d: 'post', id: twee })).toContain('kan nu niet');
  });
  it('voertuigen en mensen horen bij het steunpunt, en alleen daar', () => {
    let k = korps();
    expect(fout(k, { ...auto, post: bureau })).toContain('steunpunt van Rijkswaterstaat');
    k = doe(k, { d: 'post', id: een });
    expect(fout(k, { d: 'wagen', rol: 'NH', post: een })).toContain('kan niet op deze post');
    k = doe(doe(k, auto), neem(een));
    const m = k.mensen.at(-1)!,
      w = k.wagens.at(-1)!;
    expect(m).toMatchObject({ d: 'po', bij: 'rw', post: een });
    expect(m.km).toBeUndefined();
    expect(rangNaam(m)).toBe(EIGEN.rw.rangen[0]);
    expect([magWerken(m, 'rw'), magWerken(m, 'po'), magWerken(m, 'km')]).toEqual([true, false, false]);
    expect(magWerken({ d: 'po', km: true }, 'rw')).toBe(false);
    expect(fout(k, { d: 'zet', wat: 'mens', id: m.id, post: bureau })).not.toBe('');
    expect(magOp({ rol: 'ME', type: 'WI' }, 'km')).toBe(false);
    expect(bemanning(k).get(w.id)!.mist).not.toBe('');
    m.spec = ['weg'];
    expect(bemanning(k).get(w.id)!.mist).toBe('');
  });
  it('leert alleen het eigen vak en wat voor iedereen is', () => {
    const l = lessenVoor('po', 'rw');
    expect(l).toEqual(expect.arrayContaining(['weg', 'berg']));
    for (const s of ['paard', 'heli', 'praat', 'hond'] as const) expect(l, s).not.toContain(s);
    expect([pastBij('weg'), pastBij('weg', 'km'), pastBij('weg', 'rw')]).toEqual([false, false, true]);
    expect(lessenVoor('po')).not.toContain('berg');
    let k = doe(korps(), { d: 'post', id: een });
    k = doe(k, neem(bureau));
    k = doe(k, neem(een));
    const [agent, weg] = k.mensen.slice(-2);
    expect(fout(k, { d: 'les', ids: [agent.id], spec: 'weg' })).not.toBe('');
    expect(fout(k, { d: 'les', ids: [weg.id], spec: 'weg' })).toBe('');
  });
  it('het beheer kan er ook iemand neerzetten, en alleen met een vak dat past', () => {
    const k = doe(korps(), { d: 'post', id: een }),
      geef = (spec: 'weg' | 'paard') => doeBeheer(k, { d: 'mens', dienst: 'po', spec, post: een }, NL, T);
    const u = geef('weg');
    expect('k' in u && u.k!.mensen.at(-1)).toMatchObject({ bij: 'rw', spec: ['weg'] });
    expect('fout' in geef('paard')).toBe(true);
  });
  it('elk voertuig doet zijn eigen taak en geen politiewerk', () => {
    expect(rollenVan(v('WI'))).toEqual(['RW']);
    expect(rollenVan(v('WM'))).toEqual(['RW']);
    expect(rollenVan(v('BV'))).toEqual(['BG']);
    expect(rollenVan(v('BZ'))).toEqual(['ZB', 'BG']);
    expect(rollenVan(v('WS'))).toEqual([]);
    for (const t of UITVOERINGEN.filter((u) => UITVOERING[u].bij))
      expect([UITVOERING[t].los, magOp({ rol: UITVOERING[t].rol, type: t }, UITVOERING[t].bij!)], t).toEqual([
        true,
        true,
      ]);
  });
  it('de botswagen helpt bij werk op de weg', () => {
    const m = melding('rwkant');
    expect(steunMaal(m, [v('WI'), v('BZ'), v('WS')])).toBeCloseTo(0.85);
    expect(steunt(melding('stgasklap'), VLOOT.slice(0, 1), v('WS'))).toBe(false);
  });
  it('een marechausseekazerne blijft los van een steunpunt', () => {
    expect(kazerne).not.toBe(een);
    expect(magOp({ rol: 'NH', type: 'KS' }, 'rw')).toBe(false);
  });
});
