import { describe, expect, it } from 'vitest';
import { ranglijst, type SpelerInfo } from '../src/spel/account';
import {
  controleer,
  dienstNummer,
  eigenBewijs,
  inOrde,
  kamerVanDienst,
  kanKrijgen,
  LEGECONTROLE,
  losBewijs,
  magTot,
  nieuwBewijs,
  perUurMax,
  samenVerdacht,
  telLos,
  type Controle,
  type Gemeld,
} from '../src/spel/controle';
import { betaal, drukteVoor, type Korps } from '../src/spel/korps';
import type { Rol } from '../src/spel/eenheden';

const T = Date.UTC(2026, 0, 5, 12),
  MIN = 60_000,
  UUR = 60 * MIN;
const vloot = (n: number): { rol: Rol }[] =>
  Array.from({ length: n }, (_, i) => ({ rol: (['NH', 'AMB', 'TS', 'NH', 'AMB'] as Rol[])[i % 5] }));
const gemeld = (x: Partial<Gemeld> = {}): Gemeld => ({
  totaal: 0,
  betaald: [],
  laatste: [],
  rollen: ['NH', 'AMB', 'TS'],
  altijd: [],
  ...x,
});
const tien = (n: number, m = 'hart', c = 8) => Array.from({ length: n }, () => ({ m, c }));
const eigen = (op = T) => nieuwBewijs({ id: 'dienst-een', op, per: 80, eigen: true, rollen: ['NH', 'AMB', 'TS'] });

describe('Controle door de server', () => {
  it('keert uitsluitend loon uit voor een dienst waarvan het account eigenaar is', () => {
    const b = eigen(),
      gast = nieuwBewijs({ id: 'gast-dienst', op: T, per: 80 });
    const controle = { ...LEGECONTROLE, l: [b, gast, losBewijs('oude-dienst', T, 0)] };
    expect(eigenBewijs(controle, b.id)).toEqual(b);
    expect(eigenBewijs(controle, gast.id)).toBeUndefined();
    expect(eigenBewijs(controle, 'oude-dienst')).toBeUndefined();
    expect(eigenBewijs(controle, 'vreemde-dienst')).toBeUndefined();
  });
  it('geeft altijd twee keer zoveel ruimte als er gewoon meldingen komen', () => {
    for (const n of [5, 10, 20, 40])
      for (const tempo of [1, 2]) {
        const b = drukteVoor(vloot(n), 'normaal');
        for (const uur of [0, 6, 12, 18]) {
          const komt = (b.filter((x) => x.uur === uur).reduce((a, x) => a + x.aantal, 0) / 6) * tempo;
          expect(perUurMax(vloot(n), tempo)).toBeGreaterThanOrEqual(Math.min(200, Math.floor(komt * 2)));
        }
      }
  });
  it('betaalt niet meer dan er in de tijd kan, en later de rest', () => {
    const b = eigen();
    expect([magTot(b, T), magTot(b, T + 3 * MIN), magTot(b, T + UUR)]).toEqual([4, 8, 84]);
    const k = {
      v: 1,
      mensen: [],
      wagens: [],
      posten: [],
      betaald: [],
      boek: [],
      missies: 0,
      verdiend: 0,
      geld: 0,
      gratis: { w: 0, po: 0, br: 0, am: 0 },
      uur: { h: 0, n: 0 },
      soll: { po: [], br: [], am: [] },
      zaad: 1,
      blok: 0,
      teller: 0,
    } as unknown as Korps;
    const een = betaal(k, 'dienst-een', 0, tien(10), T, true, { tot: magTot(b, T), uur: 100 });
    expect(een.n).toBe(4);
    const twee = betaal(een.k, 'dienst-een', 4, tien(10).slice(4), T + UUR, true, {
      tot: magTot(b, T + UUR),
      uur: 100,
    });
    expect([twee.n, twee.k.missies]).toEqual([10, 10]);
    // De generieke betaalberekening respecteert de grens vanaf; de server controleert eigendom vóór deze berekening.
    const gast = betaal(k, 'dienst-twee', 30, [], T, true, { tot: 34, uur: 100, vanaf: 30 });
    expect(gast.n).toBe(30);
    expect(betaal(gast.k, 'dienst-twee', 0, tien(30), T, true, { tot: 34, uur: 100, vanaf: 30 }).erbij).toBe(0);
    expect(betaal(gast.k, 'dienst-twee', 30, tien(1), T, true, { tot: 34, uur: 100, vanaf: 30 }).k.missies).toBe(1);
  });
  it('ziet honderd verzonnen meldingen meteen, en een gewone drukke dienst niet', () => {
    const vals = controleer(LEGECONTROLE, eigen(), gemeld({ totaal: 100 }), T + 2 * MIN);
    expect(vals.l.map((x) => x.reden)).toEqual(['tempo']);
    expect(vals.l[0].wat).toBe('100 meldingen in 2 minuten. Er kunnen er hooguit 6 zijn.');
    let c: Controle = LEGECONTROLE;
    for (let n = 1; n <= 160; n++) {
      const r = controleer(c, c.l[0] ?? eigen(), gemeld({ totaal: n, betaald: tien(1) }), T + n * 1.5 * MIN);
      expect(r.l).toEqual([]);
      c = r.c;
    }
  });
  it('merkt meldingen op die een korps niet kan krijgen', () => {
    expect(kanKrijgen('hart', ['NH'])).toBe(false);
    expect(kanKrijgen('hart', ['AMB', 'NH'])).toBe(true);
    const b = { ...eigen(), rollen: ['NH'] as Rol[] },
      x = gemeld({ totaal: 8, betaald: tien(8), rollen: ['NH'] });
    expect(controleer(LEGECONTROLE, b, x, T + UUR).l.map((q) => q.reden)).toEqual(['vreemd']);
    // Een paar mag: het beheer kan een melding sturen, en een geleend voertuig rijdt ook mee.
    expect(controleer(LEGECONTROLE, b, { ...x, totaal: 4, betaald: tien(4) }, T + UUR).l).toEqual([]);
    expect(controleer(LEGECONTROLE, b, { ...x, altijd: ['hart'] }, T + UUR).l).toEqual([]);
    // Bij een ander rijden andere voertuigen, dus daar telt het niet.
    expect(controleer(LEGECONTROLE, { ...b, eigen: false }, x, T + UUR).l).toEqual([]);
  });
  it('let op alleen maar tienen, dagen zonder pauze en onbekende diensten', () => {
    const x = gemeld({ totaal: 1, betaald: tien(1, 'hart', 10), laatste: Array(60).fill(100) });
    expect(controleer(LEGECONTROLE, eigen(), x, T + UUR).l.map((q) => q.reden)).toEqual(['tien']);
    expect(controleer(LEGECONTROLE, eigen(), { ...x, laatste: [...Array(60).fill(100), 99] }, T + UUR).l).toEqual([]);
    let c: Controle = LEGECONTROLE,
      l: string[] = [];
    for (let u = 0; u < 20; u++) {
      const r = controleer(c, eigen(T + u * UUR), gemeld({ totaal: 1, betaald: tien(1) }), T + u * UUR);
      c = r.c;
      l = r.l.map((q) => q.reden);
      expect(l).toEqual(u < 19 ? [] : ['lang']);
    }
    let d: Controle = LEGECONTROLE;
    for (let i = 0; i < 7; i++) d = telLos(d, T);
    expect(controleer(d, losBewijs('x', T, 0), gemeld(), T).l.map((q) => q.reden)).toEqual(['nummer']);
    expect(controleer(d, losBewijs('x', T, 0), gemeld(), T + 24 * UUR).l).toEqual([]);
  });
  it('laat een dienst van voor deze controle gewoon doorgaan', () => {
    const b = losBewijs('oude-dienst', T, 57);
    expect(magTot(b, T)).toBeGreaterThan(57 + 40);
    expect(controleer(telLos(LEGECONTROLE, T), b, gemeld({ totaal: 60, betaald: tien(3) }), T).l).toEqual([]);
  });
  it('zwijgt dertig dagen over wat het beheer in orde vond', () => {
    const c = inOrde(LEGECONTROLE, ['tempo'], T),
      x = gemeld({ totaal: 100 });
    expect(controleer(c, eigen(), x, T + MIN).l).toEqual([]);
    expect(controleer(c, eigen(T + 31 * 24 * UUR), x, T + 31 * 24 * UUR).l).toHaveLength(1);
    const een = { t: 1, reden: 'tempo' as const, wat: 'a' };
    expect(
      samenVerdacht(
        [een],
        [
          { ...een, t: 2 },
          { ...een, reden: 'tien' },
        ],
      ),
    ).toHaveLength(2);
  });
  it('haalt de meldkamer uit het nummer van de dienst', () => {
    const id = dienstNummer('korps_abcdefghijkl_12', 'AbC-_9876543210');
    expect(id).toMatch(/^[\w-]{8,40}$/);
    expect(kamerVanDienst(id)).toBe('korps_abcdefghijkl_12');
    expect(kamerVanDienst(crypto.randomUUID())).toBe('');
  });
  it('houdt wie wordt nagekeken van de ranglijst, en zegt dat ook', () => {
    const speler = (naam: string, x: Partial<SpelerInfo> = {}): SpelerInfo =>
      ({
        sleutel: naam,
        naam,
        gemaakt: 0,
        gezien: T,
        n: 5,
        gem: 8,
        dicht: false,
        korps: { basis: 'Elst', verdiend: 100, missies: 1, geld: 1 },
        ...x,
      }) as SpelerInfo;
    const r = ranglijst([speler('an'), speler('bo', { verdacht: [{ t: T, reden: 'tempo', wat: '' }] })], 'bo', T);
    expect(r.lijst.altijd.map((x) => x.naam)).toEqual(['an']);
    expect([r.ik.altijd, r.nagekeken]).toEqual([0, true]);
  });
});
