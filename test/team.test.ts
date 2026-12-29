import { describe, expect, it } from 'vitest';
import type { SpelerInfo } from '../src/spel/account';
import { DIENSTEN } from '../src/spel/eenheden';
import { weekVan } from '../src/spel/korps';
import { STANDAARDPLUS, type PlusRegels } from '../src/spel/plus';
import {
  gestuurd,
  GROOT,
  haalbaar,
  heeft,
  hooguit,
  kanSturen,
  keurTeamActie,
  krijgenWeek,
  maakDag,
  magErbij,
  nieuwLid,
  som,
  teamrang,
  verdeel,
  weekdoel,
  weekstand,
  zonderLid,
  zonderSpoor,
  type Aantal,
  type Team,
} from '../src/spel/team';

const NU = Date.parse('2026-12-29T12:00:00Z'),
  P: PlusRegels = { ...STANDAARDPLUS },
  acc = (s: string, n: number, soort: Aantal = { po: 3, br: 3, am: 3 }, week = weekVan(NU)): SpelerInfo =>
    ({
      sleutel: s,
      naam: s.toUpperCase(),
      gemaakt: 0,
      gezien: 0,
      n: 0,
      gem: 0,
      dicht: false,
      korps: { week: { w: week, b: 0, n }, soort },
    }) as unknown as SpelerInfo;
const maak = (l: SpelerInfo[], start = 0): { t: Team; kent: (s: string) => SpelerInfo | undefined } => ({
  t: {
    id: 'TEAM1234',
    naam: 'Proef',
    code: 'ABCDEF',
    open: false,
    baas: l[0].sleutel,
    gemaakt: NU,
    chat: [],
    weg: [],
    leden: l.map((a) => ({ ...nieuwLid(a, NU), vanaf: { w: weekVan(NU), n: start } })),
  },
  kent: (s) => l.find((a) => a.sleutel === s),
});

describe('weekdoel van een team', () => {
  it('telt pas vanaf het moment dat je erbij kwam', () => {
    const a = acc('anna', 8),
      { t, kent } = maak([a, acc('bob', 5)]);
    t.leden[0] = nieuwLid(a, NU);
    expect(weekstand(t, kent, NU)).toBe(5);
    // Een week later begint iedereen op nul.
    expect(weekstand(t, kent, NU + 7 * 86400_000)).toBe(0);
  });
  it('betaalt één keer per week, en alleen wie zelf genoeg deed', () => {
    const { t, kent } = maak([acc('anna', 19), acc('bob', 1)]);
    expect(weekdoel(t, P)).toBe(20);
    expect(krijgenWeek(t, kent, () => undefined, P, NU)).toEqual(['anna']);
    expect(krijgenWeek(t, kent, () => ({ week: weekVan(NU) }), P, NU)).toEqual([]);
    expect(krijgenWeek(t, kent, () => ({ week: weekVan(NU) - 1 }), P, NU)).toEqual(['anna']);
    expect(krijgenWeek(t, kent, () => undefined, { ...P, teamAan: 0 }, NU)).toEqual([]);
    const alleen = maak([acc('anna', 100)]);
    expect(krijgenWeek(alleen.t, alleen.kent, () => undefined, P, NU)).toEqual([]);
  });
  it('wie weggaat, neemt niets mee, en de leiding gaat over', () => {
    const { t, kent } = maak([acc('anna', 6), acc('bob', 5)]),
      n = zonderLid(t, 'anna', kent, NU)!;
    expect(n.baas).toBe('bob');
    expect(weekstand(n, kent, NU)).toBe(11);
    expect(zonderLid(n, 'bob', kent, NU)).toBeNull();
  });
  it('de ranglijst telt geen speler mee die wordt nagekeken', () => {
    const vals = { ...acc('bob', 50), verdacht: [{}] } as unknown as SpelerInfo,
      { t, kent } = maak([acc('anna', 6), vals]);
    expect(teamrang([t], kent, NU)[0].n).toBe(6);
  });
});

describe('grote inzet van vandaag', () => {
  it('kan nooit door één speler, en altijd door het hele team', () => {
    const groepen: Aantal[][] = [
      [
        { po: 3, br: 3, am: 3 },
        { po: 3, br: 3, am: 3 },
      ],
      [
        { po: 40, br: 40, am: 40 },
        { po: 1, br: 0, am: 0 },
      ],
      [
        { po: 9, br: 0, am: 0 },
        { po: 0, br: 9, am: 0 },
        { po: 0, br: 0, am: 2 },
      ],
      Array.from({ length: 10 }, () => ({ po: 5, br: 2, am: 4 })),
    ];
    for (const g of groepen)
      for (let dag = 0; dag < 25; dag++) {
        const nu = NU + dag * 86400_000,
          { t, kent } = maak(g.map((x, i) => acc(`s${i}x`, 0, x))),
          d = maakDag(t, kent, P, nu)!;
        expect(d, JSON.stringify(g)).not.toBeNull();
        const totaal = som(d.nodig);
        expect(hooguit(totaal, P)).toBeLessThan(totaal);
        expect(haalbaar(d.nodig, g, hooguit(totaal, P))).toBe(true);
        for (const s of t.leden) expect(kanSturen(d, s.s, heeft(kent(s.s)), P).samen).toBeLessThan(totaal);
      }
  });
  it('schuift voertuigen op als dat nodig is om het rond te krijgen', () => {
    // De eerste kan alles, de tweede alleen politie. De eerste moet dus de brandweer doen.
    expect(
      haalbaar(
        { po: 2, br: 2, am: 0 },
        [
          { po: 9, br: 9, am: 9 },
          { po: 2, br: 0, am: 0 },
        ],
        2,
      ),
    ).toBe(true);
    expect(
      haalbaar(
        { po: 1, br: 3, am: 0 },
        [
          { po: 9, br: 9, am: 9 },
          { po: 2, br: 0, am: 0 },
        ],
        2,
      ),
    ).toBe(false);
  });
  it('blijft de hele dag gelijk, ook als iemand een voertuig koopt', () => {
    const l = [acc('anna', 0), acc('bob', 0)],
      { t, kent } = maak(l);
    t.dag = maakDag(t, kent, P, NU)!;
    l[0] = acc('anna', 0, { po: 30, br: 30, am: 30 });
    expect(maakDag(t, kent, P, NU)).toBe(t.dag);
    expect(maakDag(t, kent, P, NU + 86400_000)!.dag).not.toBe(t.dag.dag);
    expect(maakDag({ ...t, dag: undefined, leden: [t.leden[0]] }, kent, P, NU)).toBeNull();
    expect(maakDag({ ...t, dag: undefined }, kent, { ...P, inzetAan: 0 }, NU)).toBeNull();
  });
  it('telt af wat er al is gestuurd', () => {
    const { t, kent } = maak([acc('anna', 0), acc('bob', 0)]),
      d = maakDag(t, kent, P, NU)!,
      x = DIENSTEN.find((q) => d.nodig[q])!,
      voor = kanSturen(d, 'anna', heeft(kent('anna')), P);
    d.gaf.anna = { po: 0, br: 0, am: 0, [x]: 1 };
    const na = kanSturen(d, 'anna', heeft(kent('anna')), P);
    expect(na.samen).toBeLessThan(voor.samen);
    expect(gestuurd(d)[x]).toBe(1);
    expect(kanSturen({ ...d, klaar: 1 }, 'anna', heeft(kent('anna')), P).samen).toBe(0);
  });
  it('vraagt niets waar niemand in het team iets voor heeft', () => {
    for (const g of GROOT) expect(verdeel(6, g.w, { po: 9, br: 0, am: 9 }).br).toBe(0);
  });
});

describe('wat een speler mag sturen', () => {
  it('keurt namen, codes en berichten', () => {
    expect(keurTeamActie({ d: 'maak', naam: '  Team   Rood ' })).toEqual({ d: 'maak', naam: 'Team Rood' });
    expect(keurTeamActie({ d: 'maak', naam: '<b>' })).toHaveProperty('fout');
    expect(keurTeamActie({ d: 'code', code: 'abc-def' })).toEqual({ d: 'code', code: 'ABCDEF' });
    expect(keurTeamActie({ d: 'code', code: 'ABC' })).toHaveProperty('fout');
    expect(keurTeamActie({ d: 'zeg', tekst: ' \n ' })).toBeNull();
    expect((keurTeamActie({ d: 'zeg', tekst: 'x'.repeat(900) }) as { tekst: string }).tekst).toHaveLength(300);
    expect(keurTeamActie({ d: 'stuur', po: -4, br: 'x', am: 0 })).toHaveProperty('fout');
    expect(keurTeamActie({ d: 'wis' })).toBeNull();
  });
  it('wie eruit is gezet of een vol team kiest, komt er niet bij', () => {
    const { t } = maak([acc('anna', 0), acc('bob', 0)]);
    expect(magErbij(t, 'cas', P)).toBe('');
    expect(magErbij({ ...t, weg: ['cas'] }, 'cas', P)).toMatch(/niet bij/);
    expect(magErbij(t, 'cas', { ...P, teamMax: 2 })).toMatch(/vol/);
  });
  it('een verwijderd account laat geen berichten achter, maar de inzet blijft kloppen', () => {
    const { t, kent } = maak([acc('anna', 0), acc('bob', 0)]);
    t.chat = [
      { id: 'a', t: 1, s: 'anna', naam: 'ANNA', tekst: 'hoi' },
      { id: 'b', t: 2, s: 'bob', naam: 'BOB', tekst: 'ja' },
    ];
    t.dag = maakDag(t, kent, P, NU)!;
    t.dag.gaf.anna = { po: 1, br: 0, am: 0 };
    const n = zonderSpoor(t, 'anna');
    expect(JSON.stringify([n.chat, n.dag])).not.toContain('anna');
    expect(gestuurd(n.dag!)).toEqual(gestuurd(t.dag));
  });
});
