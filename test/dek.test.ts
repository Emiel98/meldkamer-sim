import { zetInzet } from '../src/spel/meldingen';
import { afterEach, describe, expect, it } from 'vitest';
import { LEEGSTAND, maakDek, type Dekhulp, type Dekstand } from '../src/spel/dek';
import { keurKoppelcode, rijen, type BladId, type Dek, type Toets } from '../src/spel/toets';
import { MELDINGEN, SOORTEN } from '../src/spel/meldingen';
import { GROEPEN } from '../src/spel/vragen';
import { SOORTGROEPEN } from '../src/spel/soortgroepen';
import { STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import type { Kamer } from '../src/spel/kamer';
import { BIJZKAMER, KMKAMER } from '../src/spel/kmproef';
import { schat, type Routes } from '../src/spel/route';
import { doe, incidentNu, nieuwSpel, schatting, stap, zaakVan, type Spel } from '../src/spel/sim';

afterEach(() => zetRegels(null));
const R: Routes = (a, b) => schat(a, b),
  loop = (s: Spel, n: number): void => {
    for (let t = 0; t < n; t++) stap(s, 1, R);
  };
const alleen = (...m: [string, number][]): Spel => alleenIn(undefined, ...m);
const alleenIn = (kamer: Kamer | undefined, ...m: [string, number][]): Spel => {
  const s = nieuwSpel({ duur: 1e6, drukte: 'rustig', ...(kamer ? { kamer } : {}) }, 5);
  s.rooster = m.map(([id, t]) => ({ t, m: id, w: 0 }));
  s.gepland = 1e9;
  return s;
};
/** De pc-kant, zonder scherm: doet wat een knop vraagt. */
function kast(s: Spel): {
  dek: () => Dek;
  typ: (t: string) => void;
  druk: (id: string) => void;
  stand: () => Dekstand;
  pc: unknown[];
} {
  let d = { ...LEEGSTAND };
  const pc: unknown[] = [],
    h: Dekhulp = {
      tijd: (e, i) => schatting(e, i.plek!, R, i.prio ?? 2),
      waar: (i) => i.plek ?? '',
      toestand: (i) => i.status,
      top: 8,
      leidt: true,
      geluid: true,
      scherm: 1,
      porto: '',
    },
    maak = () => maakDek(s, '1', h, d);
  return {
    dek: () => maak().dek,
    stand: () => d,
    typ: (t) => {
      d = { ...d, typ: t };
    },
    pc,
    druk: (id) => {
      const w = maak().doe.get(id);
      if (!w) return;
      for (const a of w.a ?? []) doe(s, a, R, '1');
      for (const p of w.pc ?? [])
        if (p[0] === 'neemop') doe(s, { d: 'neemop', id: p[1] }, R, '1');
        else if (p[0] === 'stand') d = { ...d, ...p[1] };
        else pc.push(p);
    },
  };
}
const ids = (l: Toets[]): string[] => l.map((k) => k.id),
  zoek = (d: Dek, b: BladId, begin: string): Toets => {
    const k = d.b[b].l.find((q) => q.id.startsWith(begin));
    expect(k, `${begin} op ${b}: ${ids(d.b[b].l)}`).toBeDefined();
    return k!;
  };
const heel = (d: Dek): void => {
  for (const [n, b] of Object.entries(d.b)) {
    expect(rijen(b.l), `${n}: ${ids(b.l)}`).toBeLessThanOrEqual(6);
    expect(new Set(ids(b.l)).size, `${n}: ${ids(b.l)}`).toBe(b.l.length);
    expect(b.groot.length, n).toBeGreaterThan(0);
    for (const k of b.l) {
      expect(k.t.length, k.id).toBeGreaterThan(0);
      expect(k.id.length).toBeLessThanOrEqual(90);
    }
  }
  expect(JSON.stringify(d).length).toBeLessThan(39_000);
};

describe('soort kiezen op het paneel', () => {
  const inGesprek = (kamer?: Kamer): { s: Spel; p: ReturnType<typeof kast>; bij: string } => {
    const s = alleenIn(kamer, ['hart', 1]),
      p = kast(s);
    loop(s, 3);
    p.druk(zoek(p.dek(), 'bel', 'neem:').id);
    return { s, p, bij: s.gesprekken[0].id };
  };
  it('heeft elke soort in precies één groep, en elke groep past op één scherm', () => {
    const l = SOORTGROEPEN.flatMap((g) => g.l);
    expect([...l].sort()).toEqual(Object.keys(SOORTEN).sort());
    for (const g of SOORTGROEPEN) expect(g.l.length, g.naam).toBeLessThanOrEqual(10);
    const { p, bij } = inGesprek();
    // Zonder kazerne of bijzonder voertuig staan die soorten niet op het paneel.
    const verborgen = ['kmar', 'bijzonder'];
    p.druk(`srt:${bij}`);
    for (const id of verborgen)
      expect(
        p.dek().b.vraag.l.some((k) => k.id === `srt:${bij}:${id}`),
        id,
      ).toBe(false);
    p.druk(`srt:${bij}:weg`);
    for (const g of SOORTGROEPEN.filter((x) => !verborgen.includes(x.id))) {
      p.druk(`srt:${bij}`);
      p.druk(`srt:${bij}:${g.id}`);
      const d = p.dek();
      heel(d);
      expect(d.b.vraag.l.filter((k) => k.id.includes(':='))).toHaveLength(g.l.length);
      p.druk(`srt:${bij}:kies`);
      p.druk(`srt:${bij}:weg`);
      zoek(p.dek(), 'vraag', 'vraag:adres');
    }
  });
  it('past ook met een kazerne en bijzondere voertuigen op één scherm', () => {
    const { p, bij } = inGesprek({
      ...KMKAMER,
      eenheden: [...KMKAMER.eenheden, ...BIJZKAMER.eenheden.filter((e) => e.type)],
    });
    p.druk(`srt:${bij}`);
    const d = p.dek();
    heel(d);
    for (const g of SOORTGROEPEN) zoek(d, 'vraag', `srt:${bij}:${g.id}`);
  });
  it('vindt een soort met typen, ook met een tikfout', () => {
    const { s, p, bij } = inGesprek();
    p.druk(`srt:${bij}`);
    const knop = zoek(p.dek(), 'vraag', `srt:${bij}:typ`);
    expect(knop.typ).toBe(bij);
    p.druk(knop.id);
    let d = p.dek();
    heel(d);
    expect([d.b.vraag.typ, d.b.vraag.l.length]).toEqual([bij, 1]);
    p.typ('gevaln');
    d = p.dek();
    heel(d);
    zoek(d, 'vraag', `srt:${bij}:=val`);
    p.typ('qqxxzz');
    expect(p.dek().b.vraag.klein).toMatch(/Niets gevonden/);
    p.typ('brand');
    heel(p.dek());
    p.typ('ruzie');
    p.druk(`srt:${bij}:=ruzie`);
    expect(s.gesprekken[0].voor.soort).toBe('ruzie');
    d = p.dek();
    expect(d.b.vraag.typ).toBeUndefined();
    expect(zoek(d, 'vraag', `srt:${bij}`).t).toBe('Ruzie');
    expect(p.stand()).toMatchObject({ sbij: '', soort: '', typ: '' });
  });
  it('verklapt nooit welke soort past', () => {
    // twee heel verschillende bellers, dezelfde knoppen
    const beeld = (m: string, stap2: string): string => {
      const s = alleen([m, 1]),
        p = kast(s);
      loop(s, 3);
      p.druk(zoek(p.dek(), 'bel', 'neem:').id);
      const bij = s.gesprekken[0].id;
      p.druk('vraag:gebeurd');
      loop(s, 4);
      p.druk(`srt:${bij}`);
      if (stap2) p.druk(`srt:${bij}:${stap2}`);
      return JSON.stringify(p.dek().b.vraag.l).replaceAll(bij, 'gesprek');
    };
    for (const g of ['', 'brand', 'ziek', 'geweld', 'typ']) expect(beeld('hart', g)).toBe(beeld('burenruzie', g));
  });
  it('wijzigt de soort van een incident op Inzet', () => {
    const { s, p } = inGesprek(),
      { w } = zaakVan(s, s.gesprekken[0].zaak);
    doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: 'val' } }, R, '1');
    p.druk('maak');
    p.druk('ophangen');
    const i = incidentNu(s)!;
    let d = p.dek();
    heel(d);
    expect(zoek(d, 'inzet', `srt:${i.id}`).t).toBe('Soort');
    p.druk(`srt:${i.id}`);
    p.druk(`srt:${i.id}:ziek`);
    d = p.dek();
    heel(d);
    p.druk(`srt:${i.id}:=hart`);
    expect(i.soort).toBe('hart');
    expect(p.dek().b.inzet.l.some((k) => k.id.startsWith('voorstel:'))).toBe(false);
    zetInzet({ hart: [['AMB', 1]] });
    zoek(p.dek(), 'inzet', 'voorstel:');
    zetInzet({});
  });
});
describe('bedieningspaneel', () => {
  it('past knoppen in rijen van vier', () => {
    expect(rijen([])).toBe(0);
    expect(rijen([{}, {}, {}, {}])).toBe(1);
    expect(rijen([{ b: 3 }, { b: 2 }])).toBe(2);
    expect(rijen([{ b: 4, h: 3 }, { b: 2 }, {}, {}])).toBe(4);
    expect(rijen([{ h: 2 }, { h: 2 }, { h: 2 }, { h: 2 }, { b: 4 }])).toBe(3);
    expect(rijen([{ h: 2 }, { b: 3 }, { b: 3 }, {}])).toBe(3);
  });
  it('kent alleen codes van acht goede tekens', () => {
    expect(keurKoppelcode('k7rm 4txb')).toBe('K7RM4TXB');
    for (const x of ['', 'K7RM4TX', 'K7RM4TXB2', 'K7RM4TX0', 'O7RM4TXB', null, 12345678])
      expect(keurKoppelcode(x)).toBe('');
  });
  it('speelt een melding van opnemen tot sluiten, alleen met de knoppen', () => {
    // Of het toevallig erger wordt, hoort niet bij de knoppen.
    zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, aan: false } });
    const s = alleen(['hart', 3]),
      p = kast(s);
    heel(p.dek());
    expect(p.dek().nu).toBe('meer');
    loop(s, 5);
    let d = p.dek();
    heel(d);
    expect(d.nu).toBe('bel');
    expect(d.tel.bel).toBe(1);
    p.druk(zoek(d, 'bel', 'neem:').id);
    d = p.dek();
    heel(d);
    expect(d.nu).toBe('vraag');
    expect(zoek(d, 'vraag', 'maak').uit).toBe(true);
    p.druk('vraag:adres');
    loop(s, 3);
    d = p.dek();
    heel(d);
    expect(zoek(d, 'vraag', 'vraag:adres').k).toBe('klaar');
    p.druk(zoek(d, 'vraag', 'over:').id);
    expect(s.gesprekken[0].voor.plek).toBeTruthy();
    p.druk('prio:1');
    expect(zoek(p.dek(), 'vraag', 'prio:1').k).toBe('blauw');
    p.druk('maak');
    expect(s.incidenten).toHaveLength(0);
    // de soort kiezen, ook alleen met knoppen
    const bij = s.gesprekken[0].id;
    expect(zoek(p.dek(), 'vraag', `srt:${bij}`)).toMatchObject({ t: 'Kies de soort', k: 'amber' });
    p.druk(`srt:${bij}`);
    heel(p.dek());
    p.druk(`srt:${bij}:ziek`);
    heel(p.dek());
    p.druk(`srt:${bij}:=hart`);
    d = p.dek();
    heel(d);
    expect(zoek(d, 'vraag', `srt:${bij}`)).toMatchObject({ t: 'Pijn op de borst', k: 'klaar' });
    expect(zoek(d, 'vraag', 'maak').uit).toBeUndefined();
    p.druk('maak');
    expect(s.incidenten).toHaveLength(1);
    p.druk('ophangen');
    d = p.dek();
    heel(d);
    expect(d.nu).toBe('inzet');
    expect(zoek(d, 'inzet', 'alarm:').uit).toBe(true);
    p.druk(zoek(d, 'inzet', 'een:').id);
    d = p.dek();
    expect(zoek(d, 'inzet', 'alarm:').t).toMatch(/Alarmeer \(\d\)/);
    p.druk(zoek(d, 'inzet', 'alarm:').id);
    const i = incidentNu(s)!;
    expect(i.ingezet.length).toBeGreaterThan(0);
    for (let t = 0; t < 9000 && i.status !== 'gesloten'; t++) {
      stap(s, 1, R);
      if (t % 5) continue;
      d = p.dek();
      heel(d);
      if (d.nu === 'porto') {
        const l = d.b.porto.l.filter((k) => !k.uit);
        p.druk(l[0].id);
      }
      if (i.status === 'afgehandeld') p.druk(zoek(p.dek(), 'inzet', 'sluit:').id);
    }
    expect(i.status).toBe('gesloten');
    expect(s.cijfers[0].cijfer, JSON.stringify(s.cijfers[0])).toBeGreaterThan(7);
  });
  it('zegt nergens welke prioriteit goed is, en zonder prioriteit kan niemand alarmeren', () => {
    const s = alleen(['hart', 1]),
      p = kast(s);
    loop(s, 3);
    p.druk(zoek(p.dek(), 'bel', 'neem:').id);
    p.druk('vraag:adres');
    loop(s, 2);
    const drie = p.dek().b.vraag.l.filter((k) => k.id.startsWith('prio:'));
    expect(drie).toHaveLength(3);
    expect(new Set(drie.map(({ id, c, ...k }) => JSON.stringify(k))).size).toBe(1);
    p.druk(zoek(p.dek(), 'vraag', 'over:').id);
    doe(s, { d: 'voor', veld: { soort: 'hart' } }, R, '1');
    p.druk('maak');
    p.druk('ophangen');
    p.druk(zoek(p.dek(), 'inzet', 'een:').id);
    const d = p.dek();
    heel(d);
    expect(zoek(d, 'inzet', 'alarm:').uit).toBe(true);
    p.druk(zoek(d, 'inzet', 'alarm:').id);
    expect(incidentNu(s)!.ingezet).toEqual([]);
    p.druk(zoek(d, 'inzet', 'iprio:').id);
    expect(incidentNu(s)!.prio).toBe(1);
  });
  it('doet niets met een knop die er niet staat of niet kan', () => {
    const s = alleen(['hart', 1]),
      p = kast(s);
    loop(s, 3);
    const voor = JSON.stringify(s);
    for (const x of ['neem:g999', 'alarm:I-1', 'maak', 'x', '', 'vraag:adres']) p.druk(x);
    expect(JSON.stringify(s)).toBe(voor);
  });
  it('wisselt van onderwerp, en begint bij een nieuw gesprek weer vooraan', () => {
    const s = alleen(['hart', 1], ['burenruzie', 2]),
      p = kast(s);
    loop(s, 4);
    p.druk(zoek(p.dek(), 'bel', 'neem:').id);
    p.druk('groep:kies');
    let d = p.dek();
    heel(d);
    p.druk('groep:brand');
    d = p.dek();
    heel(d);
    zoek(d, 'vraag', 'vraag:rook');
    for (const [g] of GROEPEN) {
      p.druk('groep:kies');
      p.druk(`groep:${g}`);
      heel(p.dek());
    }
    p.druk('groep:zeg');
    d = p.dek();
    heel(d);
    zoek(d, 'vraag', 'vraag:reanimeer');
    p.druk('groep:verkeer');
    p.druk(zoek(p.dek(), 'bel', 'neem:').id);
    d = p.dek();
    heel(d);
    zoek(d, 'vraag', 'vraag:gebeurd');
    zoek(d, 'bel', 'neem:');
  });
  it('blijft bij veel incidenten op één scherm', () => {
    const s = alleen(
        ...MELDINGEN.filter((m) => !['oms', 'zorg', 'politie'].includes(m.lijn ?? '') && !m.geen)
          .slice(0, 14)
          .map((m, n): [string, number] => [m.id, n + 1]),
      ),
      p = kast(s);
    loop(s, 20);
    for (let n = 0; n < 14; n++) {
      const g = s.gesprekken.find((q) => q.status === 'belt');
      if (!g) break;
      doe(s, { d: 'neemop', id: g.id }, R, '1');
      const { m, w } = zaakVan(s, g.zaak);
      doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0] } }, R, '1');
      heel(p.dek());
      doe(s, { d: 'maak' }, R, '1');
      doe(s, { d: 'ophangen' }, R, '1');
      // Er wachten er nooit te veel tegelijk; de rest belt zodra er weer plek is.
      loop(s, 20);
    }
    let d = p.dek();
    heel(d);
    expect(s.incidenten.length).toBeGreaterThan(10);
    expect(d.inc.length).toBe(5);
    p.druk('lijst');
    d = p.dek();
    heel(d);
    expect(d.b.inzet.l).toHaveLength(10);
    const k = d.b.inzet.l[7];
    p.druk(k.id);
    expect(`inc:${incidentNu(s)!.id}`).toBe(k.id);
    expect(p.stand().lijst).toBe(false);
  });
});
