import { describe, expect, it } from 'vitest';
import { GEWOON } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import {
  grensVan,
  heeftPremium,
  hoogsteTempo,
  keurGrens,
  keurTot,
  premiumMag,
  PREMIUMDELEN,
  STANDAARDPREMIUM,
  volledig,
  type PremiumRegels,
} from '../src/spel/premium';
import { heliBijPremium, doeRegels, openbaar, STANDAARDREGELS, type RegelActie, type Regels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { doe, nieuwSpel } from '../src/spel/sim';
import { betrouwbaar } from '../src/spel/sync';

const T = Date.UTC(2026, 11, 27, 12),
  DAG = 86_400_000,
  R: Routes = (a, b) => schat(a, b),
  aan: PremiumRegels = { ...STANDAARDPREMIUM, aan: true },
  p = { sinds: T - DAG, tot: T + DAG };
const doeAan = (r: Regels, a: Partial<Extract<RegelActie, { d: 'premium' }>>) =>
  doeRegels(r, { d: 'premium', ...STANDAARDPREMIUM, ...a }, NL, GEWOON, T, 'n');
describe('premium', () => {
  it('zolang het uit staat, heeft iedereen alles', () => {
    for (const r of [undefined, STANDAARDPREMIUM]) {
      for (const d of PREMIUMDELEN) expect(premiumMag(r, d, null, T)).toBe(true);
      expect(hoogsteTempo(r, null, T)).toBe(8);
      expect(grensVan(r, null, T)).toBeNull();
    }
  });
  it('staat het aan, dan telt alleen wie nu premium heeft', () => {
    const alles = { ...aan, deel: { ...aan.deel, heli: true } };
    for (const d of PREMIUMDELEN) {
      expect(premiumMag(alles, d, null, T)).toBe(false);
      expect(premiumMag(alles, d, p, T)).toBe(true);
      expect(premiumMag(alles, d, p, T + 2 * DAG)).toBe(false);
      expect(premiumMag(alles, d, { sinds: T, tot: 0 }, T + 9999 * DAG)).toBe(true);
    }
    expect(heeftPremium(undefined, T)).toBe(false);
    expect(grensVan(aan, null, T)).toEqual({ max: 2, geenDrone: true, nietVroegSluiten: true });
    expect(grensVan(aan, p, T)).toBeNull();
  });
  it('het beheer kiest per onderdeel', () => {
    const r = { ...aan, max: 4, deel: { tempo: true, drone: false, onderhoud: false, paneel: true } };
    expect(premiumMag(r, 'drone', null, T)).toBe(true);
    expect(premiumMag(r, 'paneel', null, T)).toBe(false);
    expect(grensVan(r, null, T)).toEqual({ max: 4, nietVroegSluiten: true });
    expect(grensVan({ ...r, deel: { ...r.deel, tempo: false } }, null, T)).toEqual({ nietVroegSluiten: true });
    expect(grensVan({ ...r, deel: { ...r.deel, tempo: false, sluiten: false } }, null, T)).toBeNull();
    expect(keurGrens({ nietVroegSluiten: true })).toEqual({ nietVroegSluiten: true });
  });
  it('een nieuw onderdeel hoort meteen bij premium, ook als de regels van eerder zijn', () => {
    const { paneel: _, ...deel } = aan.deel,
      oud = { ...aan, deel } as PremiumRegels;
    expect(premiumMag(oud, 'paneel', null, T)).toBe(false);
    expect(premiumMag(oud, 'paneel', p, T)).toBe(true);
    expect(volledig(oud)).toEqual(aan);
    expect(volledig({ ...oud, deel: { ...deel, drone: false } as PremiumRegels['deel'] }).deel).toMatchObject({
      drone: false,
      paneel: true,
    });
    expect(volledig(undefined)).toEqual(STANDAARDPREMIUM);
  });
  it('de politiehelikopter is van iedereen, tot het beheer hem bij premium zet, los van de drone', () => {
    expect(premiumMag(aan, 'heli', null, T)).toBe(true);
    const r = { ...aan, deel: { ...aan.deel, tempo: false, drone: false, sluiten: false, heli: true } };
    expect(grensVan(r, null, T)).toEqual({ geenHeli: true });
    expect(keurGrens({ geenHeli: true })).toEqual({ geenHeli: true });
    expect(grensVan(r, p, T)).toBeNull();
  });
  it('wat eerst bij de losse onderdelen stond, verhuist mee', () => {
    const { heli: _, ...deel } = aan.deel,
      oud = (heliPremium: number) =>
        ({ ...STANDAARDREGELS, premium: { ...aan, deel }, plus: { fotoAan: 0, heliPremium } }) as unknown as Regels;
    for (const n of [0, 1]) {
      const r = heliBijPremium(oud(n));
      expect(r.premium).toEqual({ ...aan, deel: { ...aan.deel, heli: n === 1 } });
      expect(r.plus).toEqual({ fotoAan: 0 });
      expect(heliBijPremium(r)).toBe(r);
    }
    expect(heliBijPremium({ ...oud(1), premium: undefined }).premium).toEqual({
      ...STANDAARDPREMIUM,
      deel: { ...STANDAARDPREMIUM.deel, heli: true },
    });
    expect(heliBijPremium(STANDAARDREGELS)).toBe(STANDAARDREGELS);
    // Een beheerscherm van voor deze keuze stuurt hem niet mee. Dan blijft hij staan.
    const u = doeAan(heliBijPremium(oud(1)), { aan: true, max: 1, deel });
    if ('fout' in u) throw new Error(u.fout);
    expect(u.r.premium?.deel.heli).toBe(true);
  });
  it('aanzetten en veranderen komt in het logboek, onzin niet', () => {
    const u = doeAan(STANDAARDREGELS, { aan: true, max: 1 });
    if ('fout' in u) throw new Error(u.fout);
    expect(u.r.premium).toEqual({ ...aan, max: 1 });
    expect(u.wat).toBe('Premium: verschil staat aan, zonder premium tot 1x');
    expect(openbaar(u.r, T).premium).toEqual(u.r.premium);
    expect(doeAan(u.r, { aan: true, max: 1 })).toHaveProperty('fout');
    expect(doeAan(STANDAARDREGELS, {})).toHaveProperty('fout');
    expect(doeAan(STANDAARDREGELS, { aan: true, max: 3 })).toHaveProperty('fout');
    expect(doeAan(STANDAARDREGELS, { aan: true, deel: {} })).toHaveProperty('fout');
  });
  it('een einddatum ligt in de toekomst, of er is er geen', () => {
    expect(keurTot(0, T)).toBe(0);
    expect(keurTot(T + DAG, T)).toBe(T + DAG);
    for (const x of [T, T - 1, -1, null, undefined, '0', NaN, Infinity, T + 4000 * DAG])
      expect(keurTot(x, T)).toBeNull();
  });
});
describe('een dienst zonder premium', () => {
  const dienst = (x = {}) => nieuwSpel({ duur: 1e6, drukte: 'normaal', ...x }, 7);
  it('begint en blijft op de gewone snelheid', () => {
    const s = dienst({ vaart: 8, grens: { max: 2 } });
    expect(s.vaart).toBe(2);
    doe(s, { d: 'vaart', x: 8 }, R);
    expect(s.vaart).toBe(2);
    doe(s, { d: 'vaart', x: 1 }, R);
    expect(s.vaart).toBe(1);
    expect(betrouwbaar(s)).toBe(true);
  });
  it('zakt terug als premium eindigt, ook vanaf een pauze, en kan daarna weer omhoog', () => {
    const s = dienst({ vaart: 8 });
    expect(s.grens).toBeUndefined();
    doe(s, { d: 'stil', aan: true }, R);
    doe(s, { d: 'grens', g: { max: 2, geenDrone: true } }, R);
    expect(s.vaart).toBe(0);
    doe(s, { d: 'stil', aan: false }, R);
    expect(s.vaart).toBe(2);
    doe(s, { d: 'grens', g: null }, R);
    doe(s, { d: 'vaart', x: 8 }, R);
    expect(s.vaart).toBe(8);
    doe(s, { d: 'grens', g: { max: 4 } }, R);
    expect(s.vaart).toBe(4);
  });
  it('rare grenzen tellen niet', () => {
    for (const x of [null, 3, {}, { max: 3 }, { max: '2' }, { geenDrone: 1 }]) expect(keurGrens(x)).toBeNull();
    expect(betrouwbaar({ ...dienst(), grens: { max: 99 } })).toBe(false);
  });
});
