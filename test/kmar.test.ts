import { afterEach, describe, expect, it } from 'vitest';
import {
  bemanning,
  doeBeheer,
  doeKorps,
  lesMist,
  magOp,
  naarRang,
  postPrijs,
  rangNaam,
  ruitersTerug,
  volgendeRang,
  type Korps,
  type KorpsActie,
  type Mens,
} from '../src/spel/korps';
import { KAZERNES, KMARPLEKKEN } from '../src/spel/kmar';
import { KMARRANG } from '../src/spel/opleiding';
import { NL } from '../src/spel/nederland';
import type { PlusRegels } from '../src/spel/plus';
import { premiumMag, STANDAARDPREMIUM } from '../src/spel/premium';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';

const T = Date.UTC(2026, 11, 1, 12);
const zet = (plus: Partial<PlusRegels>): void => zetRegels({ ...STANDAARDREGELS, plus });
afterEach(() => zetRegels(null));
const uit = (k: Korps | null, a: KorpsActie, nu = T) => doeKorps(k, a, NL, nu, 5),
  doe = (k: Korps | null, a: KorpsActie, nu = T): Korps => {
    const u = uit(k, a, nu);
    if ('fout' in u) throw new Error(u.fout);
    return u.k!;
  },
  fout = (k: Korps, a: KorpsActie): string => {
    const u = uit(k, a);
    return 'fout' in u ? u.fout : '';
  };
const MK = 1,
  hier = (s: string) => NL.post.filter((x) => x.soort === s && NL.mk[MK].regios.includes(x.regio)),
  [een, twee] = hier('km').map((x) => x.id),
  bureau = hier('po')[0].id;
function korps(): Korps {
  const p = NL.plaats.find((x) => NL.mk[MK].regios.includes(x.regio))!;
  const k = doe(null, { d: 'begin', mk: MK, plaats: p.nr, posten: [bureau, hier('br')[0].id, hier('am')[0].id] });
  return { ...doe(k, { d: 'snel' }), geld: 1_000_000 };
}
const bus: KorpsActie & { d: 'wagen' } = { d: 'wagen', rol: 'NH', type: 'KS', post: een },
  neem = (post: string): KorpsActie => ({ d: 'aanname', dienst: 'po', id: 'basis-aanname', post });

describe('marechausseekazernes', () => {
  it('elke meldkamer heeft er minstens één, met eigen plekken in de buurt', () => {
    for (const m of NL.mk) expect(KAZERNES.filter((x) => m.regios.includes(x.regio)).length, m.naam).toBeGreaterThan(0);
    expect(new Set(NL.post.map((x) => x.id)).size).toBe(NL.post.length);
    for (const x of [...KAZERNES, ...KMARPLEKKEN]) {
      expect(x.ll[0], x.naam).toBeGreaterThan(3.3);
      expect(x.ll[1], x.naam).toBeGreaterThan(50.7);
      expect(NL.regio[x.regio], x.naam).toBeDefined();
    }
  });
  it('kost geld, ook als er nog een gratis post is, en kan uit', () => {
    let k = korps();
    k.gratis.p = 1;
    const prijs = postPrijs('km', T, k);
    expect(prijs).toBeGreaterThanOrEqual(15_000);
    k = doe(k, { d: 'post', id: een });
    expect(k.geld).toBe(1_000_000 - prijs);
    expect(k.gratis.p).toBe(1);
    zet({ kmAan: 0 });
    expect(fout(k, { d: 'post', id: twee })).toContain('kan nu niet');
  });
  it('heeft eigen voertuigen en eigen mensen', () => {
    let k = korps();
    expect(fout(k, { ...bus, post: bureau })).toContain('marechausseekazerne');
    k = doe(k, { d: 'post', id: een });
    expect(fout(k, { d: 'wagen', rol: 'NH', post: een })).toContain('kan niet op deze post');
    k = doe(doe(doe(k, bus), neem(een)), neem(een));
    const w = k.wagens.at(-1)!,
      m = k.mensen.at(-1)!,
      agent = k.mensen.find((x) => x.post === bureau)!,
      auto = k.wagens.find((x) => x.post === bureau)!;
    expect(m.km).toBe(true);
    expect(bemanning(k).get(w.id)!.mist).toBe('');
    // Politie en marechaussee ruilen niet van plek.
    expect(fout(k, { d: 'zet', wat: 'mens', id: m.id, post: bureau })).toContain('andere dienst');
    expect(fout(k, { d: 'zet', wat: 'mens', id: agent.id, post: een })).toContain('andere dienst');
    expect(fout(k, { d: 'plaats', id: agent.id, wagen: w.id })).toContain('andere dienst');
    expect(fout(k, { d: 'plaats', id: m.id, wagen: auto.id })).toContain('andere dienst');
    expect(fout(k, { d: 'zet', wat: 'wagen', id: w.id, post: bureau })).toContain('kan niet');
    // Tussen twee kazernes kan wel.
    k = doe(doe(k, { d: 'post', id: twee }), { d: 'zet', wat: 'wagen', id: w.id, post: twee });
    expect(k.mensen.filter((x) => x.post === twee).every((x) => x.km)).toBe(true);
  });
  it('laat oude voertuigen op het bureau rijden, en haalt ze op met hun ploeg', () => {
    zet({ kmAan: 0 });
    let k = doe(doe(doe(korps(), neem(bureau)), neem(bureau)), { ...bus, post: bureau });
    k = doe(doe(k, neem(bureau)), neem(bureau));
    const w = k.wagens.at(-1)!;
    zetRegels(null);
    expect(bemanning(k).get(w.id)!.mist).toBe('');
    const ploeg = bemanning(k)
      .get(w.id)!
      .mensen.map((m) => m.id);
    k = doe(k, { d: 'post', id: een });
    const nu = k.wagens.find((x) => x.id === w.id)!;
    expect(nu.post).toBe(een);
    expect(nu.reis?.van).toBe(bureau);
    // Een vlieger blijft op het bureau, de rest gaat mee. Een vrije collega vult de lege plek.
    for (const id of ploeg) {
      const m = k.mensen.find((x) => x.id === id)!;
      if (m.spec.includes('heli')) expect(m).toMatchObject({ post: bureau });
      else expect(m).toMatchObject({ post: een, km: true });
    }
    expect(bemanning(k).get(w.id)!.mist).toBe('Rijdt naar de nieuwe post');
    expect(k.mensen.filter((m) => m.km)).toHaveLength(ploeg.length);
    expect(k.wagens.filter((x) => x.post === bureau && !x.type).length).toBeGreaterThan(0);
  });
  it('het beheer geeft ook alleen wat past', () => {
    const k = doe(korps(), { d: 'post', id: een }),
      geef = (a: Parameters<typeof doeBeheer>[1]) => doeBeheer(k, a, NL, T);
    expect(geef({ d: 'wagen', rol: 'NH', post: een })).toHaveProperty('fout');
    expect(geef({ d: 'wagen', rol: 'NH', type: 'KS', post: een })).not.toHaveProperty('fout');
    const u = geef({ d: 'mens', dienst: 'po', post: een });
    expect('k' in u && u.k!.mensen.at(-1)!.km).toBe(true);
    expect(magOp({ rol: 'MMT' }, 'km')).toBe(false);
  });
  it('kan bij premium horen, ook in regels van voor dit onderdeel', () => {
    const { kazerne: _, ...deel } = STANDAARDPREMIUM.deel,
      r = { ...STANDAARDPREMIUM, aan: true, deel };
    expect(premiumMag(r, 'kazerne', null, T)).toBe(false);
    expect(premiumMag(r, 'kazerne', { sinds: 1, tot: 0 }, T)).toBe(true);
    expect(premiumMag({ ...r, deel: { ...deel, kazerne: false } }, 'kazerne', null, T)).toBe(true);
    expect(premiumMag({ ...r, aan: false }, 'kazerne', null, T)).toBe(true);
  });
  it('heeft geen ruiters en geen vliegers', () => {
    let k = doe(korps(), { d: 'post', id: een });
    k = doe(k, neem(een));
    const m = k.mensen.at(-1)!;
    k.scholen = { po: 1 } as never;
    k.soll.po = [{ id: 'r', naam: 'Ruiter', spec: 'paard' }];
    expect(fout(k, { d: 'aanname', dienst: 'po', id: 'r', post: een })).toContain('niet op een kazerne');
    expect(fout(k, { d: 'aanname', dienst: 'po', id: 'r', post: bureau })).toBe('');
    for (const spec of ['paard', 'heli'] as const)
      expect(fout(k, { d: 'les', ids: [m.id], spec }), spec).toContain('Niet iedereen');
  });
  it('gebruikt alle acht eigen rangen, in de goede volgorde', () => {
    const m = (xp: number, km = true): Mens => ({
        id: 'm',
        naam: 'A',
        d: 'po',
        spec: [],
        post: een,
        xp,
        ...(km ? { km: true as const } : {}),
      }),
      gezien = Array.from({ length: 1000 }, (_, xp) => rangNaam(m(xp)));
    expect([...new Set(gezien)]).toEqual(KMARRANG);
    expect(rangNaam(m(0, false))).toBe('Aspirant');
    expect(volgendeRang(m(0))).toBe('3e klasse');
    expect(volgendeRang(m(900))).toBe('');
    for (let xp = 0; xp < 1000; xp++) {
      const v = naarRang(m(xp));
      expect(v >= 0 && v <= 1, String(xp)).toBe(true);
    }
    // Ook als de punten in het beheer vlak na elkaar liggen.
    zet({ rang1: 1, rang2: 2, rang3: 3, rang4: 4 });
    for (let xp = 0; xp < 6; xp++) expect(naarRang(m(xp))).toBeGreaterThanOrEqual(0);
    zetRegels(null);
    expect(lesMist(m(0), 'ovdp')).toBe('Eerst de rang opperwachtmeester');
  });
  it('laat ruiters op het bureau, en haalt ze terug als ze al mee waren', () => {
    zet({ kmAan: 0 });
    let k = doe(doe(doe(korps(), neem(bureau)), neem(bureau)), { ...bus, post: bureau });
    zetRegels(null);
    const w = k.wagens.at(-1)!,
      ruiter = bemanning(k).get(w.id)!.mensen[0];
    ruiter.spec = ['paard'];
    ruiter.wagen = w.id;
    k = doe(k, { d: 'post', id: een });
    const na = k.mensen.find((m) => m.id === ruiter.id)!;
    expect(na.post).toBe(bureau);
    expect(na.km).toBeUndefined();
    expect(na.wagen).toBeUndefined();
    expect(ruitersTerug(k, NL)).toBeNull();
    // Zoals het even op de testsite stond.
    Object.assign(na, { post: een, km: true, wagen: w.id });
    const terug = ruitersTerug(k, NL)!.mensen.find((m) => m.id === ruiter.id)!;
    expect(terug).toMatchObject({ post: bureau, spec: ['paard'] });
    expect(terug.km ?? terug.wagen).toBeUndefined();
  });
});
