import { describe, expect, it } from 'vitest';
import { LEEGSTAND, maakDek, type Dekhulp, type Dekstand } from '../src/spel/dek';
import { keurKoppelcode, rijen, type BladId, type Dek, type Toets } from '../src/spel/toets';
import { MELDINGEN } from '../src/spel/meldingen';
import { schat, type Routes } from '../src/spel/route';
import { doe, incidentNu, nieuwSpel, schatting, stap, zaakVan, type Spel } from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b),
  loop = (s: Spel, n: number): void => {
    for (let t = 0; t < n; t++) stap(s, 1, R);
  };
const alleen = (...m: [string, number][]): Spel => {
  const s = nieuwSpel({ duur: 1e6, drukte: 'rustig' }, 5);
  s.rooster = m.map(([id, t]) => ({ t, m: id, w: 0 }));
  s.gepland = 1e9;
  return s;
};
/** De pc-kant, zonder scherm: doet wat een knop vraagt. */
function kast(s: Spel): { dek: () => Dek; druk: (id: string) => void; stand: () => Dekstand; pc: unknown[] } {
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
    doe(s, { d: 'voor', veld: { soort: 'hart' } }, R, '1');
    p.druk('maak');
    expect(s.incidenten).toHaveLength(1);
    p.druk('ophangen');
    d = p.dek();
    heel(d);
    expect(d.nu).toBe('inzet');
    expect(zoek(d, 'inzet', 'alarm:').uit).toBe(true);
    p.druk(zoek(d, 'inzet', 'voorstel:').id);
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
    expect(s.cijfers[0].cijfer).toBeGreaterThan(7);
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
    p.druk(zoek(p.dek(), 'inzet', 'voorstel:').id);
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
