import { afterEach, describe, expect, it } from 'vitest';
import { GEWOON } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { MELDINGEN } from '../src/spel/meldingen';
import { DELEN, keurRealisme, NIVEAU, niveauVan, STANDAARDREALISME, type RealismeRegels } from '../src/spel/realisme';
import { doeRegels, STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import {
  adresKeuzes,
  doe,
  gesprekNu,
  incidentNu,
  nieuwSpel,
  stap,
  toonVan,
  uitleg,
  zaakVan,
  type Spel,
} from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b);
const zet = (r: Partial<RealismeRegels>): void =>
  zetRegels({
    ...STANDAARDREGELS,
    realisme: { ...STANDAARDREALISME, ...r },
    // Of het toevallig erger wordt, hoort niet bij wat hier wordt gemeten.
    erger: { ...STANDAARDERGER, aan: false },
  });
afterEach(() => zetRegels(null));
const tik = (s: Spel, n: number): void => {
  for (let i = 0; i < n; i++) stap(s, 1, R);
};
function begin(m: string, zaad = 7): Spel {
  const s = nieuwSpel({ duur: 36000, drukte: 'normaal', begin: 13 * 3600, opties: { weer: false } }, zaad);
  s.vaart = 0;
  s.rooster = [{ t: 1, m, w: 0 }];
  s.gepland = 1e9;
  tik(s, 3);
  return s;
}
/** Speelt één gewone melding. `wacht` is hoeveel tellen je treuzelt voor het alarm. */
function speel(o: { wacht?: number; adres?: boolean; prio?: 1 | 2 | 3; m?: string } = {}): Spel {
  const s = begin(o.m ?? 'container');
  const g = s.gesprekken[0],
    { m } = zaakVan(s, g.zaak);
  doe(s, { d: 'neemop', id: g.id }, R);
  for (const v of ['adres', 'plaats', ...m.sleutel]) {
    doe(s, { d: 'vraag', id: v }, R);
    tik(s, 3);
  }
  const k = adresKeuzes(s, g)[0];
  doe(s, { d: 'voor', veld: { plek: k.plek, nr: k.nr, soort: m.soort[0], prio: o.prio ?? m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  const i = incidentNu(s)!;
  tik(s, o.wacht ?? 0);
  for (const x of m.nodig) {
    const u = uitleg(s, i, R, x.rol)[0];
    for (const q of [u.eenheid!, ...(u.anders ?? []).map((a) => a.id)].slice(0, x.n))
      doe(s, { d: 'keuze', incident: i.id, eenheid: q }, R);
  }
  doe(s, { d: 'alarmeer', incident: i.id }, R);
  if (gesprekNu(s)) doe(s, { d: 'ophangen' }, R);
  for (let t = 0; t < 9000 && i.status === 'open'; t++) {
    stap(s, 1, R);
    for (const e of s.eenheden) if (e.sa) doe(s, { d: 'kom', eenheid: e.id }, R);
    for (const p of s.porto) if (p.vraag && p.antwoord === undefined) doe(s, { d: 'porto', id: p.id }, R);
  }
  doe(s, { d: 'sluit', incident: i.id }, R);
  return s;
}
const som = (l: number[]): number => Math.round(l.reduce((a, b) => a + b, 0) * 10) / 10;

describe('rapport bij een cijfer', () => {
  it('laat precies zien waar de punten bleven, ook bij fouten', () => {
    for (const o of [{}, { wacht: 200 }, { prio: 3 as const }, { wacht: 900, prio: 3 as const }]) {
      const c = speel(o).cijfers[0];
      expect(som(c.rapport!.af.map(([, n]) => n)), JSON.stringify(c)).toBe(som([10 - c.cijfer]));
      for (const [t] of c.rapport!.af) expect(t.length).toBeGreaterThan(3);
      expect(new Set(c.rapport!.delen.map(([d]) => d)).size).toBe(c.rapport!.delen.length);
      for (const [, n] of c.rapport!.delen) expect(n >= 1 && n <= 10).toBe(true);
    }
  });
  it('vertelt het verloop op volgorde en wie er reed', () => {
    const { rapport } = speel().cijfers[0],
      t = rapport!.loop.map(([x]) => x);
    expect(t).toEqual([...t].sort((a, b) => a - b));
    expect(rapport!.loop.map(([, w]) => w)).toEqual(
      expect.arrayContaining(['Melding komt binnen', 'Opgenomen', 'Eerste alarm', 'Eerste eenheid ter plaatse']),
    );
    expect(rapport!.wie.length).toBeGreaterThan(0);
    expect(rapport!.wie.every(([, x]) => x !== null)).toBe(true);
  });
  it('trekt voor een laat alarm maar één keer punten af', () => {
    zet({});
    const m = MELDINGEN.find((x) => x.id === 'container')!;
    const c = speel({ wacht: m.binnen }).cijfers[0];
    expect(c.rapport!.af.filter(([, , d]) => d === 'alarm')).toHaveLength(1);
    expect(c.rapport!.af.filter(([, , d]) => d === 'afloop')).toHaveLength(0);
    expect(c.beter.join()).toMatch(/doordat alarmeren/);
  });
  it('rekent pech onderweg niet aan', () => {
    const s = begin('container'),
      g = s.gesprekken[0],
      { m, w } = zaakVan(s, g.zaak);
    doe(s, { d: 'neemop', id: g.id }, R);
    doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
    doe(s, { d: 'maak' }, R);
    const i = incidentNu(s)!;
    i.alarm = s.tijd;
    i.compleet = s.tijd + m.binnen + 300;
    i.ingezet = ['A', 'B'];
    i.uitval = { t: s.tijd + 100, er: s.tijd + 200 };
    const e = s.eenheden.find((x) => uitleg(s, i, R, m.nodig[0].rol)[0].eenheid === x.id)!;
    i.terplaatse = { [e.id]: s.tijd + m.binnen + 300 };
    s.tijd += m.binnen + 900;
    i.status = 'afgehandeld';
    const met = structuredClone(s);
    met.incidenten[0].uitval = undefined;
    doe(s, { d: 'sluit', incident: i.id }, R);
    doe(met, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers[0].cijfer).toBeGreaterThan(met.cijfers[0].cijfer);
    expect(s.cijfers[0].goed.join()).toMatch(/telt niet mee/);
  });
  it('houdt een lange dienst klein: alleen de laatste veertig houden hun rapport', () => {
    const s = speel(),
      c = s.cijfers[0];
    s.cijfers = Array.from({ length: 45 }, () => structuredClone(c));
    const g = begin('container', 8);
    g.cijfers = s.cijfers;
    doe(g, { d: 'neemop', id: g.gesprekken[0].id }, R);
    const { m, w } = zaakVan(g, g.gesprekken[0].zaak);
    doe(g, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
    doe(g, { d: 'maak' }, R);
    doe(g, { d: 'sluit', incident: incidentNu(g)!.id }, R);
    expect(g.cijfers).toHaveLength(46);
    expect(g.cijfers[5].rapport).toBeUndefined();
    expect(g.cijfers[45].rapport).toBeDefined();
  });
});

describe('realisme uit het beheer', () => {
  it('keurt de standaard en de drie moeilijkheden, en herkent ze', () => {
    expect(keurRealisme(STANDAARDREALISME)).toEqual(STANDAARDREALISME);
    for (const n of ['rustig', 'gewoon', 'zwaar'] as const) {
      const r = { ...NIVEAU[n], duur: 15, werk: 80, hulp: 20, extra: 4, weging: STANDAARDREALISME.weging };
      expect(keurRealisme(r)).toEqual(r);
      expect(niveauVan(r)).toBe(n);
    }
  });
  it('weigert wat niet kan', () => {
    for (const x of [
      null,
      'x',
      {},
      { ...STANDAARDREALISME, ophang: 5 },
      { ...STANDAARDREALISME, tijd: 1e9 },
      { ...STANDAARDREALISME, spontaan: 12 },
      { ...STANDAARDREALISME, emotie: 'veel' },
      { ...STANDAARDREALISME, duur: 1 },
      { ...STANDAARDREALISME, duur: 61 },
      { ...STANDAARDREALISME, weging: { ...STANDAARDREALISME.weging, alarm: -1 } },
      { ...STANDAARDREALISME, weging: Object.fromEntries(DELEN.map((k) => [k, 0])) },
    ])
      expect(keurRealisme(x), JSON.stringify(x)).toHaveProperty('fout');
    expect(keurRealisme({ ...STANDAARDREALISME, spontaan: 0 })).toMatchObject({ spontaan: 0 });
  });
  it('bewaart via doeRegels en zet het in het logboek', () => {
    const doeHet = (realisme: unknown) =>
      doeRegels(STANDAARDREGELS, { d: 'realisme', realisme }, NL, GEWOON, Date.now(), 'x');
    expect(doeHet(STANDAARDREALISME)).toEqual({ fout: 'Er is niets veranderd.' });
    const u = doeHet({ ...STANDAARDREALISME, ophang: 60, weging: { ...STANDAARDREALISME.weging, alarm: 200 } });
    expect(u).toMatchObject({ r: { realisme: { ophang: 60 } } });
    expect('wat' in u && u.wat).toMatch(/60 seconden.*alarmeren telt 200%/);
  });
  it('laat bellers eerder ophangen en later terugbellen', () => {
    zet({ ophang: 45, terugbel: 100 });
    const s = begin('container');
    tik(s, 50);
    expect(s.gesprekken[0].status).toBe('gemist');
    tik(s, 80);
    expect(s.gesprekken).toHaveLength(1);
    tik(s, 25);
    expect(s.gesprekken).toHaveLength(2);
  });
  it('maakt bellers kalm als emotie uit staat, zonder de feiten te veranderen', () => {
    const m = MELDINGEN.find((x) => x.gemoed === 'paniek' && !x.lastig && !x.lijn && !x.geen && !x.uit)!,
      s = begin(m.id),
      g = s.gesprekken[0];
    expect(toonVan(s, g, m)).toBe('paniek');
    zet({ emotie: 0 });
    expect(toonVan(s, g, m)).toBe('kalm');
    doe(s, { d: 'neemop', id: g.id }, R);
    expect(g.regels.some((r) => r.w === 'b')).toBe(true);
  });
  it('zwijgt als spontane informatie uit staat', () => {
    const m = MELDINGEN.find((x) => x.gemoed === 'bang' && !x.geen && !x.lastig && !x.lijn)!;
    const regels = (spontaan: number): number => {
      zet({ spontaan, wegval: 0 });
      const s = begin(m.id);
      doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
      tik(s, 200);
      return s.gesprekken[0].regels.length;
    };
    expect(regels(0)).toBeLessThan(regels(90));
  });
  it('geeft bij meer tijd een hoger cijfer voor hetzelfde werk', () => {
    const gewoon = speel({ wacht: 200 }).cijfers[0].cijfer;
    zet({ tijd: 300 });
    expect(speel({ wacht: 200 }).cijfers[0].cijfer).toBeGreaterThan(gewoon);
  });
  it('laat een onderdeel met weging 0 helemaal weg', () => {
    zet({});
    const met = speel({ prio: 3 }).cijfers[0];
    zet({ weging: { ...STANDAARDREALISME.weging, prioriteit: 0 } });
    const zonder = speel({ prio: 3 }).cijfers[0];
    expect(zonder.cijfer).toBeGreaterThan(met.cijfer);
    expect(zonder.rapport!.delen.some(([d]) => d === 'prioriteit')).toBe(false);
  });
});
