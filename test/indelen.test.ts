import { describe, expect, it } from 'vitest';
import { bemanning, doeKorps, zitOp, type Korps, type Mens, type Wagen } from '../src/spel/korps';
import { sleepActie, type Gepakt, type Sleepdoel } from '../src/spel/indelen';
import { NL } from '../src/spel/nederland';

const T = 1_800_000_000_000;
/** Een korps met twee ambulanceposten, één ambulance en vier mensen. */
function korps(): { k: Korps; een: string; twee: string } {
  const plaats = NL.plaats.findIndex((p) => p.naam === 'Apeldoorn'),
    regio = NL.plaats[plaats].regio,
    mk = NL.mk.findIndex((m) => m.regios.includes(regio)),
    van = (s: string) => NL.post.filter((p) => p.soort === s && p.regio === regio),
    [een, twee] = van('am').map((p) => p.id),
    u = doeKorps(null, { d: 'begin', mk, plaats, posten: [van('po')[0].id, van('br')[0].id, een] }, NL, T);
  if ('fout' in u) throw new Error(u.fout);
  const k = structuredClone(u.k!);
  k.posten.push(twee);
  k.wagens = [
    { id: 'AMB 06-01', rol: 'AMB', post: een } as Wagen,
    { id: 'AMB 06-02', rol: 'AMB', post: twee } as Wagen,
  ];
  k.mensen = ['a', 'b', 'c', 'd', 'e'].map(
    (id, i) => ({ ...u.k!.mensen[0], id, naam: id, d: 'am', post: i < 2 ? een : twee, spec: [] }) as Mens,
  );
  k.mensen.forEach((m, i) => (m.wagen = ['AMB 06-01', 'AMB 06-01', 'AMB 06-02', 'AMB 06-02', '-'][i]));
  return { k, een, twee };
}
const mens = (id: string): Gepakt => ({ soort: 'mens', id });
function sleep(k: Korps, wat: Gepakt, doel: Sleepdoel): Korps {
  const r = sleepActie(k, NL, wat, doel, T);
  if (!r || 'fout' in r) throw new Error(r?.fout ?? 'niets');
  const u = doeKorps(k, r.a, NL, T);
  if ('fout' in u) throw new Error(u.fout);
  return u.k!;
}
const op = (k: Korps, id: string): string =>
  zitOp(
    k,
    k.wagens.find((w) => w.id === id)!,
    bemanning(k),
  )
    .map((m) => m.id)
    .sort()
    .join('');

describe('slepen in de indeling', () => {
  it('op iemand loslaten wisselt de twee', () => {
    const { k, een, twee } = korps(),
      na = sleep(k, mens('a'), { post: twee, wagen: 'AMB 06-02', mens: 'c' });
    expect(op(na, 'AMB 06-01')).toBe('bc');
    expect(op(na, 'AMB 06-02')).toBe('ad');
    expect(na.mensen.find((m) => m.id === 'c')!.post).toBe(een);
  });
  it('op een vrije plek loslaten zet iemand erbij', () => {
    const { k, een } = korps(),
      na = sleep(k, mens('e'), { post: een, wagen: 'AMB 06-01' });
    expect(op(na, 'AMB 06-01')).toBe('abe');
  });
  it('van een voertuig af is op reserve, ook op een andere post', () => {
    const { k, een, twee } = korps();
    for (const post of [een, twee]) {
      const na = sleep(k, mens('a'), { post }),
        a = na.mensen.find((m) => m.id === 'a')!;
      expect(a.wagen).toBe('-');
      expect(a.post).toBe(post);
      expect(op(na, 'AMB 06-01')).not.toContain('a');
    }
  });
  it('wie nergens op zit, verhuist gewoon', () => {
    const { k, een } = korps();
    expect(sleep(k, mens('e'), { post: een }).mensen.find((m) => m.id === 'e')!.post).toBe(een);
  });
  it('een voertuig verhuist met zijn bemanning', () => {
    const { k, twee } = korps(),
      na = sleep(k, { soort: 'wagen', id: 'AMB 06-01' }, { post: twee });
    expect(na.wagens[0].post).toBe(twee);
    expect(na.mensen.filter((m) => m.post === twee)).toHaveLength(5);
  });
  it('waar het al ligt gebeurt niets, en wat niet mag zegt waarom', () => {
    const { k, een, twee } = korps(),
      bureau = k.posten[0];
    expect(sleepActie(k, NL, mens('a'), { post: een, wagen: 'AMB 06-01', mens: 'b' }, T)).toBeNull();
    expect(sleepActie(k, NL, mens('e'), { post: twee }, T)).toBeNull();
    expect(sleepActie(k, NL, { soort: 'wagen', id: 'AMB 06-01' }, { post: een }, T)).toBeNull();
    expect(sleepActie(k, NL, mens('a'), { post: bureau }, T)).toHaveProperty('fout');
    expect(sleepActie(k, NL, { soort: 'wagen', id: 'AMB 06-01' }, { post: bureau }, T)).toHaveProperty('fout');
  });
});
