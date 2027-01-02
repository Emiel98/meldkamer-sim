import { afterEach, describe, expect, it } from 'vitest';
import {
  bemanning,
  doeKorps,
  lesDuur,
  lesMist,
  LESNUMMER,
  lesplek,
  lesPrijs,
  mistLes,
  OPLEIDING,
  RANG,
  schoolBezet,
  schoolVoor,
  SPECS,
  werkBij,
  zonder,
  type Korps,
  type KorpsActie,
  type Mens,
} from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { keurPlus, plusFout, PLUSVELDEN, plusTekst, type PlusRegels } from '../src/spel/plus';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';

const T = Date.UTC(2026, 11, 1, 12);
const zet = (plus: Partial<PlusRegels>): void => zetRegels({ ...STANDAARDREGELS, plus });
afterEach(() => zetRegels(null));

const doe = (k: Korps | null, a: KorpsActie, nu = T): Korps => {
    const u = doeKorps(k, a, NL, nu, 5);
    if ('fout' in u) throw new Error(u.fout);
    return u.k!;
  },
  fout = (k: Korps, a: KorpsActie): string => {
    const u = doeKorps(k, a, NL, T, 5);
    return 'fout' in u ? u.fout : '';
  };
function korps(): Korps {
  const mk = 0,
    p = NL.plaats.find((x) => NL.mk[mk].regios.includes(x.regio))!,
    posten = (['po', 'br', 'am'] as const).map(
      (d) => NL.post.find((x) => x.soort === d && NL.mk[mk].regios.includes(x.regio))!.id,
    );
  const k = doe(doe(null, { d: 'begin', mk, plaats: p.nr, posten } as KorpsActie), { d: 'snel' });
  for (const m of k.mensen) {
    m.spec = [];
    m.xp = 0;
  }
  return { ...k, geld: 1_000_000 };
}
const van = (k: Korps, d: Mens['d']): Mens[] => k.mensen.filter((m) => m.d === d),
  post = (k: Korps, d: string): string => k.posten.find((x) => NL.opPost.get(x)!.soort === d)!;

describe('extern opleiden', () => {
  it('kost zonder eigen centrum twee keer zoveel en duurt anderhalf keer zo lang', () => {
    const k = korps(),
      m = van(k, 'br')[0],
      u = doe(k, { d: 'les', ids: [m.id], spec: 'hv' }),
      les = u.mensen.find((x) => x.id === m.id)!.les!;
    expect(k.geld - u.geld).toBe(OPLEIDING.hv.prijs * 2);
    expect(les.klaar - T).toBe(OPLEIDING.hv.duur * 1500);
    expect(les).toMatchObject({ extern: true, school: schoolVoor(k, NL, 'br').naam });
    expect(werkBij(u, les.klaar).mensen.find((x) => x.id === m.id)!.spec).toEqual(['hv']);
  });
  it('laat twee mensen per dienst tegelijk toe, en telt ze niet mee in een eigen centrum', () => {
    const k = korps(),
      br = van(k, 'br');
    expect(br.length).toBeGreaterThan(3);
    expect(fout(k, { d: 'les', ids: br.slice(0, 3).map((m) => m.id), spec: 'hv' })).toContain('2 mensen');
    let u = doe(k, { d: 'les', ids: br.slice(0, 2).map((m) => m.id), spec: 'hv' });
    expect(fout(u, { d: 'les', ids: [br[2].id], spec: 'pomp' })).toBe(
      'Extern kunnen 2 mensen tegelijk leren. Er is nu geen plek vrij.',
    );
    // Een andere dienst heeft eigen plekken.
    expect(fout(u, { d: 'les', ids: [van(k, 'po')[0].id], spec: 'hond' })).toBe('');
    u = doe(u, { d: 'school', dienst: 'br' });
    expect(lesplek(u, 'br')).toEqual({ extern: false, plekken: 5, vrij: 5 });
    expect([schoolBezet(u, 'br'), schoolBezet(u, 'br', true)]).toEqual([0, 2]);
    const v = doe(u, { d: 'les', ids: [br[2].id], spec: 'hv' });
    expect(u.geld - v.geld).toBe(OPLEIDING.hv.prijs);
    expect(v.mensen.find((x) => x.id === br[2].id)!.les!.extern).toBeUndefined();
  });
  it('volgt wat het beheer instelt, en kan helemaal uit', () => {
    const k = korps();
    zet({ externPrijs: 300, externTijd: 100, externPlek: 4 });
    expect(lesPrijs('hv', T, true)).toBe(OPLEIDING.hv.prijs * 3);
    expect(lesDuur('hv', T, true)).toBe(OPLEIDING.hv.duur);
    expect(lesplek(k, 'br')!.vrij).toBe(4);
    zet({ externAan: 0 });
    expect(lesplek(k, 'br')).toBeNull();
    expect(fout(k, { d: 'les', ids: [van(k, 'br')[0].id], spec: 'hv' })).toContain('Koop eerst');
  });
  it('laat een oude opleiding zonder kenmerk gewoon aflopen', () => {
    const k = korps(),
      m = van(k, 'po')[0];
    k.scholen = { po: true };
    m.les = { spec: 'at', klaar: T + 1000, school: 'Eigen opleidingscentrum Politie' };
    expect(schoolBezet(k, 'po')).toBe(1);
    expect(werkBij(k, T + 1000).mensen.find((x) => x.id === m.id)!.spec).toEqual(['at']);
  });
});

describe('leerlijnen', () => {
  const m = (d: Mens['d'], spec: Mens['spec'] = [], xp = 0): Mens => ({ id: 'm', naam: 'A', d, spec, xp, post: '' });
  it('vraagt eerst een andere opleiding of een rang', () => {
    expect(lesMist(m('po'), 'at')).toBe('Eerst de opleiding mobiele eenheid');
    expect(lesMist(m('po', ['me']), 'at')).toBe('');
    expect(lesMist(m('po', [], 159), 'heli')).toBe('Eerst de rang hoofdagent');
    expect(lesMist(m('po', [], 160), 'heli')).toBe('');
    expect(lesMist(m('br'), 'duik')).toContain('reddingsboot');
    expect(lesMist(m('br'), 'stof')).toContain('brandwacht');
    expect(lesMist(m('am'), 'mmt')).toContain('alleen op pad');
    for (const [d, s] of [
      ['po', 'ovdp'],
      ['br', 'ovdb'],
      ['am', 'ovdg'],
    ] as const) {
      expect(lesMist(m(d, [], 419), s)).toBe(`Eerst de rang ${RANG[d][3].toLowerCase()}`);
      expect(lesMist(m(d, [], 420), s)).toBe('');
    }
    expect(lesMist(m('br'), 'hv')).toBe('');
  });
  it('weigert het ook op de server, zonder iets te rekenen', () => {
    const k = korps();
    expect(fout(k, { d: 'les', ids: [van(k, 'po')[0].id], spec: 'at' })).toContain('Eerst de opleiding');
    zet({ leerAan: 0 });
    expect(fout(k, { d: 'les', ids: [van(k, 'po')[0].id], spec: 'at' })).toBe('');
  });
  it('is in te stellen, maar niet in een kring', () => {
    zet({ eisLesat: 0, eisRangat: 2 });
    expect(lesMist(m('po'), 'at')).toBe('Eerst de rang hoofdagent');
    const nr = (s: (typeof LESNUMMER)[number]): number => LESNUMMER.indexOf(s) + 1;
    expect(plusFout({ eisLesme: nr('at') })).toContain('wachten op elkaar');
    expect(plusFout({ eisLesme: nr('hond') })).toBe('');
    expect(keurPlus({ eisLesat: nr('hv') })).toHaveProperty('fout');
    expect(keurPlus({ eisLesat: 99 })).toHaveProperty('fout');
    expect(plusTekst('eisLesat', nr('me'))).toBe('mobiele eenheid');
  });
  it('heeft voor elke opleiding een vast nummer', () => {
    expect([...LESNUMMER].sort()).toEqual([...SPECS].sort());
    // Deze nummers staan in opgeslagen instellingen.
    expect(LESNUMMER.slice(0, 19).join()).toBe(
      'verkeer,hond,ovdp,drone,hv,hoogte,duik,ovdb,solo,ovdg,mmt,me,at,heli,paard,pomp,schuim,stof,boot',
    );
    for (const s of SPECS) expect(PLUSVELDEN[`eisRang${s}`].kies).toHaveLength(5);
  });
});

describe('opleiden vanaf het voertuig', () => {
  it('zet wie je kiest na de opleiding op dat voertuig', () => {
    let k = korps();
    k.wagens = [];
    k = doe(k, { d: 'wagen', rol: 'HV', post: post(k, 'br') });
    const w = k.wagens[0];
    expect(mistLes(w, bemanning(k).get(w.id))).toBe('hv');
    const m = van(k, 'br')[0],
      u = doe(k, { d: 'les', ids: [m.id], spec: 'hv', wagen: w.id }),
      na = werkBij(u, T + 7 * 3600_000);
    expect(na.mensen.find((x) => x.id === m.id)).toMatchObject({ wagen: w.id, post: w.post });
    expect(bemanning(na).get(w.id)!.mist).toBe('');
    expect(mistLes(w, bemanning(na).get(w.id))).toBeUndefined();
    expect(fout(k, { d: 'les', ids: [m.id], spec: 'hv', wagen: 'x' })).toContain('niet van jou');
  });
  it('vertelt welk voertuig stil komt te staan', () => {
    const k = korps();
    k.wagens = [];
    const nh = doe(k, { d: 'wagen', rol: 'NH', post: post(k, 'po') }),
      po = van(nh, 'po');
    nh.mensen = nh.mensen.filter((m) => m.d !== 'po' || po.indexOf(m) < 2);
    expect(zonder(nh, po[0])).toMatchObject({ op: { id: nh.wagens[0].id }, mist: [{ id: nh.wagens[0].id }] });
    const ruim = structuredClone(nh);
    ruim.mensen.push({ id: 'extra', naam: 'B', d: 'po', spec: [], post: po[0].post });
    expect(
      zonder(
        ruim,
        ruim.mensen.find((m) => m.id === po[0].id)!,
      ).mist,
    ).toEqual([]);
  });
});
