import { afterEach, describe, expect, it } from 'vitest';
import { rijMaal } from '../src/spel/bijzonder';
import { vast, type Vast } from '../src/spel/eenheden';
import {
  bemanning,
  dagVan,
  doeKorps,
  eisVan,
  inDienst,
  klaarTijden,
  lessenVoor,
  oefenMist,
  werkBij,
  type Korps,
  type KorpsActie,
  type Spec,
  type Wagen,
} from '../src/spel/korps';
import { besteed } from '../src/spel/krediet';
import { STANDAARDMUNTEN } from '../src/spel/munten';
import { NL } from '../src/spel/nederland';
import type { PlusRegels } from '../src/spel/plus';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { doe as doeSpel, nieuwSpel, stap } from '../src/spel/sim';
import { chauffeurMaal, praatMaal, reaMaal } from '../src/spel/vakles';

const T = Date.UTC(2026, 11, 1, 12),
  UUR = 3600_000,
  R: Routes = (a, b) => schat(a, b);
const zet = (plus: Partial<PlusRegels>): void => zetRegels({ ...STANDAARDREGELS, plus });
afterEach(() => zetRegels(null));
const doe = (k: Korps | null, a: KorpsActie, nu = T): Korps => {
    const u = doeKorps(k, a, NL, nu, 5);
    if ('fout' in u) throw new Error(u.fout);
    return u.k!;
  },
  fout = (k: Korps, a: KorpsActie, nu = T): string => {
    const u = doeKorps(k, a, NL, nu, 5);
    return 'fout' in u ? u.fout : '';
  },
  post = (k: Korps, d: string): string => k.posten.find((x) => NL.opPost.get(x)!.soort === d)!;
function korps(): Korps {
  const p = NL.plaats.find((x) => NL.mk[0].regios.includes(x.regio))!,
    posten = (['po', 'br', 'am'] as const).map(
      (d) => NL.post.find((x) => x.soort === d && NL.mk[0].regios.includes(x.regio))!.id,
    );
  const k = doe(doe(null, { d: 'begin', mk: 0, plaats: p.nr, posten } as KorpsActie), { d: 'snel' });
  for (const m of k.mensen) {
    m.spec = [];
    m.xp = 0;
  }
  return { ...k, geld: 1_000_000 };
}
/** Alleen dit ene voertuig, met een volle ploeg zonder opleiding. */
function met(type: 'IC' | 'GB'): Korps {
  const k = korps();
  k.wagens = [];
  k.gratis = { w: 0, po: 0, br: 0, am: 0 };
  return doe(k, { d: 'wagen', rol: 'AMB', type, post: post(k, 'am') });
}
const klaar = (k: Korps): Wagen => k.wagens.find((w) => bemanning(k).get(w.id)?.mist === '')!;

describe('opleidingen voor de ambulance', () => {
  for (const [type, spec] of [
    ['IC', 'ic'],
    ['GB', 'groot'],
  ] as ['IC' | 'GB', Spec][])
    it(`een nieuwe ${type} vraagt de opleiding, en een oude rijdt door`, () => {
      const k = met(type);
      expect(eisVan(k.wagens[0])).toMatchObject({ spec, met: 1 });
      expect(bemanning(k).get(k.wagens[0].id)!.mist).not.toBe('');
      const oud = structuredClone(k);
      delete oud.wagens[0].eis;
      expect(bemanning(oud).get(k.wagens[0].id)!.mist).toBe('');
      const geleerd = structuredClone(k);
      geleerd.mensen.find((m) => m.d === 'am')!.spec = [spec];
      expect(bemanning(geleerd).get(k.wagens[0].id)!.mist).toBe('');
      zet({ zorgLesAan: 0 });
      expect(bemanning(k).get(k.wagens[0].id)!.mist).toBe('');
      expect(lessenVoor('am')).not.toContain(spec);
      expect(fout(k, { d: 'les', ids: [k.mensen.find((m) => m.d === 'am')!.id], spec })).toContain('nu niet');
    });
});

describe('vakopleidingen', () => {
  it('rijvaardigheid en reanimatie zijn voor elke dienst, onderhandelen alleen voor politie', () => {
    expect(lessenVoor('br')).toEqual(expect.arrayContaining(['rij', 'rea']));
    expect(lessenVoor('br')).not.toContain('praat');
    expect(lessenVoor('po')).toContain('praat');
    const k = korps(),
      wie = (d: string) => k.mensen.filter((m) => m.d === d);
    expect(
      doe(k, { d: 'les', ids: [wie('am')[0].id], spec: 'rij' }).mensen.find((m) => m.id === wie('am')[0].id)!.les,
    ).toBeTruthy();
    expect(fout(k, { d: 'les', ids: [wie('br')[0].id, wie('am')[0].id], spec: 'rij' })).not.toBe('');
    wie('br')[0].xp = 9999;
    expect(fout(k, { d: 'les', ids: [wie('br')[0].id], spec: 'praat' })).not.toBe('');
    zet({ vaklesAan: 0 });
    expect(lessenVoor('po')).not.toContain('rij');
    expect(fout(k, { d: 'les', ids: [wie('am')[0].id], spec: 'rij' })).toContain('nu niet');
  });
  it('telt één keer per voertuig, en met een grens per melding', () => {
    const v = { kan: ['rij', 'praat', 'rea'] as Vast['kan'] };
    expect(chauffeurMaal(v)).toBeCloseTo(0.95);
    expect(praatMaal([v])).toBeCloseTo(0.8);
    expect(reaMaal([v])).toBeCloseTo(0.85);
    expect(praatMaal([v, v, v, v])).toBeCloseTo(0.6);
    expect(praatMaal([{}])).toBe(1);
    zet({ vaklesAan: 0 });
    expect([chauffeurMaal(v), praatMaal([v]), reaMaal([v])]).toEqual([1, 1, 1]);
  });
  it('twee mensen met dezelfde opleiding tellen als één, en de ploeg neemt het mee de dienst in', () => {
    const k = korps(),
      w = klaar(k);
    for (const m of bemanning(k).get(w.id)!.mensen) m.spec = ['rij'];
    const v = inDienst([w], NL, k)[0];
    expect(v.kan).toEqual(['rij']);
    const s = nieuwSpel({ duur: 99999, drukte: 'rustig' }, 3);
    expect(rijMaal(s, v)).toBeCloseTo(rijMaal(s, { ...v, kan: undefined }) * 0.95);
  });
});

describe('oefenen', () => {
  it('kost een uur, geeft de hele ploeg ervaring en kan één keer per dag', () => {
    const k = korps(),
      w = klaar(k),
      ploeg = bemanning(k)
        .get(w.id)!
        .mensen.map((m) => m.id),
      u = doe(k, { d: 'oefen', id: w.id });
    expect(bemanning(u).get(w.id)!.mist).toBe('Oefent nog');
    expect([...bemanning(u).values()].flatMap((b) => b.mensen).some((m) => ploeg.includes(m.id))).toBe(false);
    expect(klaarTijden(u)).toEqual([T + UUR]);
    expect(fout(u, { d: 'oefen', id: w.id })).toContain('oefent al');
    const na = werkBij(u, T + UUR);
    for (const id of ploeg) expect(na.mensen.find((m) => m.id === id)!.xp).toBe(10);
    expect(na.mensen.filter((m) => m.xp).length).toBe(ploeg.length);
    expect(bemanning(na).get(w.id)!.mist).toBe('');
    expect(fout(na, { d: 'oefen', id: w.id }, T + 2 * UUR)).toContain('Vandaag al geoefend');
    expect(fout(na, { d: 'oefen', id: w.id }, T + 24 * UUR)).toBe('');
    expect(dagVan(Date.UTC(2026, 11, 1, 23, 30))).toBe('2026-12-02');
  });
  it('laat voertuig en ploeg zo lang met rust', () => {
    const k = korps(),
      w = klaar(k),
      m = bemanning(k).get(w.id)!.mensen[0],
      u = doe(k, { d: 'oefen', id: w.id }),
      ander = u.wagens.find((x) => x.id !== w.id)!;
    for (const a of [
      { d: 'verkoop', id: w.id },
      { d: 'uit', id: w.id, uit: true },
      { d: 'ontsla', id: m.id },
      { d: 'plaats', id: m.id, wagen: ander.id },
      { d: 'les', ids: [m.id], spec: 'rij' },
    ] as KorpsActie[])
      expect(fout(u, a), a.d).toContain('oefent nog');
  });
  it('weigert zonder ploeg, uit dienst, zonder geld en als het uit staat', () => {
    const k = korps(),
      w = klaar(k);
    expect(oefenMist(doe(k, { d: 'uit', id: w.id, uit: true }), { ...w, uit: true }, T)).toContain('uit dienst');
    expect(fout({ ...k, mensen: [] }, { d: 'oefen', id: w.id })).toContain('genoeg mensen');
    zet({ oefenPrijs: 500 });
    expect(fout({ ...k, geld: 100 }, { d: 'oefen', id: w.id })).not.toBe('');
    expect(doe(k, { d: 'oefen', id: w.id }).geld).toBe(k.geld - 500);
    zet({ oefenAan: 0 });
    expect(fout(k, { d: 'oefen', id: w.id })).toContain('nu niet');
  });
  it('is met credits meteen klaar, per kwartier dat over is', () => {
    const k0 = korps(),
      w = klaar(k0),
      ploeg = bemanning(k0)
        .get(w.id)!
        .mensen.map((m) => m.id),
      k = doe(k0, { d: 'oefen', id: w.id }),
      geef = (nu: number) =>
        besteed(
          { ...STANDAARDMUNTEN, aan: true },
          { beurs: { saldo: 50, log: [] }, korps: k },
          { d: 'oefen', id: w.id },
          1e6,
          NL,
          nu,
          'k-1',
        ),
      u = geef(T + 20 * 60_000);
    if ('fout' in u) throw new Error(u.fout);
    expect(u.beurs.saldo).toBe(47);
    expect(u.korps.wagens.find((x) => x.id === w.id)!.oefen).toBeUndefined();
    expect(u.korps.mensen.find((m) => m.id === ploeg[0])!.xp).toBe(10);
    expect(geef(T + UUR)).toHaveProperty('fout');
  });
  it('in de dienst: niet te sturen zolang het oefent, en daarna weer wel', () => {
    const s = nieuwSpel({ duur: 99999, drukte: 'rustig' }, 7),
      e = s.eenheden.find((x) => vast(x.id).rol === 'NH' && x.status !== 'BD')!;
    doeSpel(s, { d: 'oefen', ids: [e.id] }, R);
    expect(e).toMatchObject({ status: 'BD', oefent: true });
    for (let i = 0; i < 300; i++) stap(s, 1, R);
    expect(e.status).toBe('BD');
    doeSpel(s, { d: 'oefen', ids: [] }, R);
    expect(e.oefent).toBeUndefined();
    expect(e.status).not.toBe('BD');
  });
});
