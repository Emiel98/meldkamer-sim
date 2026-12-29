import { MELDINGEN } from '../src/spel/meldingen';
import { MUNTGROEP } from '../src/spel/munten';
import { PLUSGROEP, PLUSVELDEN } from '../src/spel/plus';
import { proefbaar, proefId } from '../src/spel/proef';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Tab } from '../src/ui/beheer';
import { DELEN, delenVoor, NODIG, ONDERIN, plekVan, WIJZERS, zoekWijzer } from '../src/ui/beheer-wijzer';

const ALLES = (): boolean => true;
const lees = (naam: string): string => readFileSync(new URL(`../src/ui/${naam}.ts`, import.meta.url), 'utf8');
/** Alle tabbladen, zoals `beheer.ts` ze noemt. */
const TABS = [
  ...lees('beheer')
    .match(/export type Tab =([^;]+);/)![1]
    .matchAll(/'(\w+)'/g),
].map((m) => m[1] as Tab);

describe('indeling van het beheer', () => {
  it('heeft elk tabblad precies één keer', () => {
    const inDelen = DELEN.flatMap((d) => d.tabs.map((x) => x.t));
    expect([...inDelen].sort()).toEqual([...TABS].sort());
  });
  it('past op een telefoon: vier delen onderin en hooguit vijf tabbladen per deel', () => {
    expect(ONDERIN).toHaveLength(4);
    for (const d of DELEN) expect(d.tabs.length, d.naam).toBeLessThanOrEqual(5);
  });
  it('laat een beheerder zonder rechten alleen zien wat hij mag', () => {
    const l = delenVoor((t) => t !== 'log' && !NODIG[t], false);
    expect(l.flatMap((d) => d.tabs.map((x) => x.t)).sort()).toEqual(['kaart', 'kamers', 'nu', 'spelers', 'toegang']);
    // één tabblad over: dan heet het deel zoals dat tabblad
    expect(l.map((d) => d.naam)).toEqual(['Overzicht', 'Spelers', 'Mijn account']);
  });
  it('houdt de rechten zoals ze waren', () => {
    expect(NODIG).toEqual({
      inbox: 'problemen',
      cijfers: 'cijfers',
      status: 'cijfers',
      evenementen: 'regels',
      week: 'regels',
      premium: 'premium',
      posten: 'regels',
      prijzen: 'regels',
      begin: 'regels',
      groei: 'regels',
      drone: 'regels',
      erger: 'regels',
      realisme: 'regels',
      extra: 'regels',
      alles: 'regels',
      test: 'regels',
      inzet: 'regels',
      meldingen: 'regels',
      acties: 'regels',
      berichten: 'berichten',
      teams: 'spelers',
    });
  });
});

describe('zoeken in het beheer', () => {
  const eerste = (q: string): Tab | undefined => zoekWijzer(q, ALLES)[0]?.t;
  it.each<[string, Tab]>([
    ['prijzen', 'prijzen'],
    ['ambulance', 'prijzen'],
    ['salaris', 'prijzen'],
    ['verkeerde prio', 'prijzen'],
    ['welkom', 'begin'],
    ['startgeld', 'begin'],
    ['treden', 'groei'],
    ['drone', 'drone'],
    ['premium', 'premium'],
    ['uitnodigen', 'toegang'],
    ['wachtwoord', 'toegang'],
    ['storing', 'status'],
    ['klachten', 'inbox'],
    ['evenemnt', 'evenementen'],
    ['weekopdracht', 'week'],
    ['uitgaansavond', 'evenementen'],
    ['logboek', 'log'],
    ['beginscherm', 'berichten'],
  ])('%s komt uit bij %s', (q, t) => {
    expect(eerste(q)).toBe(t);
  });
  it('vindt elk tabblad op zijn eigen naam', () => {
    for (const d of DELEN)
      for (const x of d.tabs)
        expect(
          zoekWijzer(x.naam, ALLES, 4).map((y) => y.t),
          x.naam,
        ).toContain(x.t);
  });
  it('toont niets wat je niet mag zien, en niets bij onzin', () => {
    expect(zoekWijzer('prijzen', (t) => t !== 'prijzen').some((x) => x.t === 'prijzen')).toBe(false);
    expect(zoekWijzer('qqxxzz', ALLES)).toEqual([]);
    expect(zoekWijzer(' ', ALLES)).toEqual([]);
  });
  it('zegt waar iets staat', () => {
    expect(plekVan('prijzen')).toBe('Geld en groei, Prijzen');
    expect(plekVan('acties')).toBe('Acties');
  });
  it('wijst alleen naar teksten die echt op het scherm staan', () => {
    const scherm = [
      'beheer-delen',
      'beheer-meer',
      'beheer-groei',
      'beheer-gebied',
      'beheer-erger',
      'beheer-realisme',
      'beheer-inzet',
      'beheer-premium',
      'beheer-munten',
      'beheer-toegang',
      'beheer-week',
      'beheer-seizoen',
      'beheer-avond',
      'beheer-test',
      'beheer-alles',
      'beheer-stuur',
    ]
      .map(lees)
      .join('\n')
      .concat(
        ...Object.values(PLUSVELDEN).map((q) => `\n${q.naam}`),
        ...Object.values(PLUSGROEP).map((q) => `\n${q.naam}`),
        ...Object.values(MUNTGROEP).map((q) => `\n${q.naam}`),
      );
    // namen van voertuigen, posten en diensten komen uit het spel zelf
    for (const x of WIJZERS.filter(
      (y) => y.bij && !y.naam.startsWith('Prijs van ') && !y.naam.startsWith('Prijzen van '),
    ))
      expect(scherm, x.naam).toContain(x.bij!);
  });
});

describe('testcentrum', () => {
  it('speelt meldingen na zoals ze in het spel zitten, en meldt een eigen melding die niet kan', () => {
    const l = MELDINGEN.filter(proefbaar);
    expect(l.length).toBeGreaterThan(600);
    for (const m of l.filter((_, i) => i % 97 === 0)) {
      const r = proefId(m.id);
      expect('fout' in r ? r.fout : r.cijfer >= 7.5, m.id).toBe(true);
    }
    expect(() => proefId('bestaat-niet')).toThrow(); // het scherm toont dan een fout
  });
});
