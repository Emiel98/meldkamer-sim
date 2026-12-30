import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Dienst, Rol } from '../src/spel/eenheden';
import { gebruik, STANDAARD, type Kamer } from '../src/spel/kamer';
import { groepVan } from '../src/spel/groep';
import { KMKAMER } from '../src/spel/kmproef';
import { melding, MELDINGEN } from '../src/spel/meldingen';
import { schat, type Routes } from '../src/spel/route';
import { allesVol, dienstenVan, doe, nieuwSpel, ruimte, stap, wachtrij, werk, type Spel } from '../src/spel/sim';
import { rijVol } from '../src/spel/sim/ruimte';

/** Je krijgt per dienst hooguit één melding meer dan je voertuigen hebt. */
vi.setConfig({ testTimeout: 60_000 });
const R: Routes = (a, b) => schat(a, b),
  ALLE: Dienst[] = ['po', 'br', 'am'];
afterEach(() => gebruik());
/** Een korps met precies zoveel gewone voertuigen per dienst. */
const korps = (po: number, br: number, am: number, ook: Rol[] = []): Kamer => {
  const van = (rol: Rol, n: number) => {
    const v = STANDAARD.eenheden.find((x) => x.rol === rol)!;
    return Array.from({ length: n }, (_, i) => ({ ...v, id: `${rol} 55-${i + 1}`, uren: undefined }));
  };
  return {
    ...STANDAARD,
    id: 'proefruimte',
    naam: 'Proef',
    eenheden: [...van('NH', po), ...van('TS', br), ...van('AMB', am), ...ook.flatMap((r) => van(r, 1))],
  };
};
const dienst = (kamer: Kamer, zaad: number, vaart = 8): Spel => {
  const s = nieuwSpel({ drukte: 'normaal', duur: 1e6, kamer, vaart }, zaad);
  Object.assign(s.opties, { pager: false, spraak: false, uitmelden: false });
  return s;
};
/** Neemt alles op en maakt er een incident van, maar stuurt niemand. Zo loopt het vol. */
const neemAlles = (s: Spel): void => {
  for (const g of s.gesprekken.filter((x) => x.status === 'belt')) {
    doe(s, { d: 'neemop', id: g.id }, R);
    doe(s, { d: 'maak' }, R);
    doe(s, { d: 'ophangen' }, R);
  }
};

describe('niet meer meldingen dan je aankunt', () => {
  it('met 7 politieauto’s zijn er nooit meer dan 8 meldingen met politie, en zo voor elke dienst', () => {
    const top = { po: 0, br: 0, am: 0 };
    let samen = 0;
    for (const zaad of [1, 2, 3, 4]) {
      const s = dienst(korps(7, 2, 3), zaad);
      expect(ALLE.map((d) => werk(s)[d].max)).toEqual([8, 3, 4]);
      for (let t = 0; t < 5400; t++) {
        stap(s, 1, R);
        neemAlles(s);
        const w = werk(s);
        for (const d of ALLE) {
          const { nu, max } = w[d];
          expect(nu).toBeLessThanOrEqual(max);
          top[d] = Math.max(top[d], nu);
        }
        expect(w.los.nu).toBeLessThanOrEqual(3);
        const open = new Set(s.incidenten.filter((i) => i.status === 'open').map((i) => i.zaak));
        // Wat al een cijfer kreeg, vraagt geen werk meer.
        samen = Math.max(samen, [...open].filter((z) => !s.zaken[z].klaar).length);
      }
    }
    // De grens wordt ook echt gehaald: het blijft druk.
    expect(top).toEqual({ po: 8, br: 3, am: 4 });
    // Een tweede beller over hetzelfde voorval telt niet dubbel. Ook met bellers voor wie niemand hoeft te rijden, blijft het te overzien.
    expect(samen).toBeLessThanOrEqual(18);
  });
  it('telt een melding voor meer voertuigen ook voor zoveel mee, maar nooit voor meer dan je zelf hebt', () => {
    const groot = MELDINGEN.find((m) => m.nodig.some((x) => x.rol[0] === 'TS' && x.n === 2) && !m.later)!;
    for (const [heb, telt] of [
      [5, 2],
      [1, 1],
    ]) {
      const s = dienst(korps(3, heb, 2), 3);
      expect(werk(s).br.nu).toBe(0);
      s.zaken.proef = { ...s.zaken.proef, id: 'proef', m: groot.id, extern: {} } as Spel['zaken'][string];
      s.gesprekken.push({ id: 'gp', zaak: 'proef', status: 'belt', begon: s.tijd } as Spel['gesprekken'][number]);
      expect(werk(s).br.nu).toBe(telt);
    }
  });
  it('is er weer ruimte, dan komt er vanzelf een nieuwe melding', () => {
    const s = dienst(korps(1, 1, 1), 5);
    for (let t = 0; t < 5400; t++) {
      stap(s, 1, R);
      neemAlles(s);
    }
    expect(allesVol(s)).toBe(true);
    const n = Object.keys(s.zaken).length;
    for (let t = 0; t < 600; t++) stap(s, 1, R);
    expect(ALLE.every((d) => werk(s)[d].nu <= werk(s)[d].max)).toBe(true);
    for (const i of s.incidenten) if (i.status === 'open') doe(s, { d: 'sluit', incident: i.id }, R);
    for (let t = 0; t < 900; t++) stap(s, 1, R);
    expect(Object.keys(s.zaken).length).toBeGreaterThan(n + 1);
  });
  it('een melding voor twee diensten telt bij allebei', () => {
    const s = dienst(korps(1, 1, 1), 3);
    s.rooster = [];
    expect(dienstenVan(melding('hart'))).toEqual(['am']);
    const twee = MELDINGEN.find((m) => dienstenVan(m).join() === 'po,am')!;
    s.eenheden.filter((e) => e.id.startsWith('AMB')).forEach((e) => (e.status = 'BD'));
    s.zaken = {};
    s.rooster = [{ t: s.tijd, m: 'hart', w: 0 }];
    stap(s, 1, R);
    expect(ruimte(s, twee)).toBe(false);
  });
  it('heeft iedereen het druk, dan belt er ook niemand voor wie geen dienst nodig is', () => {
    const s = dienst(korps(1, 1, 1), 3),
      los = MELDINGEN.find((m) => !dienstenVan(m).length && !m.uit)!;
    expect(ruimte(s, los)).toBe(true);
    for (const e of s.eenheden) e.status = 'BD';
    s.rooster = [];
    s.gepland = 1e9;
    for (const m of ['hart', 'burenruzie', 'container']) doe(s, { d: 'extra', m, w: 1 }, R);
    expect(allesVol(s)).toBe(true);
    expect(ruimte(s, los)).toBe(false);
  });
  it('een officier en de helikopter tellen niet als voertuig', () => {
    const s = dienst(korps(2, 1, 1, ['OVDP', 'MMT']), 3);
    expect(ALLE.map((d) => werk(s)[d].max)).toEqual([3, 2, 2]);
  });
  it('wat is afgehandeld en alleen nog dicht moet, houdt niets tegen', () => {
    const s = dienst(korps(1, 1, 1), 3);
    s.rooster = [{ t: s.tijd, m: 'hart', w: 0 }];
    s.gepland = 1e9;
    stap(s, 1, R);
    neemAlles(s);
    expect(werk(s).am.nu).toBe(1);
    s.incidenten[0].status = 'afgehandeld';
    expect(werk(s).am.nu).toBe(0);
  });
  it('wat het beheer zelf stuurt, komt altijd meteen binnen', () => {
    const s = dienst(korps(1, 1, 1), 3);
    s.rooster = [];
    s.gepland = 1e9;
    for (let n = 0; n < 5; n++) doe(s, { d: 'extra', m: 'hart', w: n }, R);
    expect(Object.keys(s.zaken)).toHaveLength(5);
    expect(werk(s).am.nu).toBeGreaterThan(werk(s).am.max);
  });
});

describe('de rij aan de telefoon', () => {
  // Wie nog eens belt over hetzelfde, telt hier niet mee: die komt altijd door.
  const telop = (s: Spel): number => {
    let top = 0;
    for (let t = 0; t < 1800; t++) {
      stap(s, 1, R);
      top = Math.max(
        top,
        new Set(
          s.gesprekken.filter((g, i) => g.status === 'belt' && s.gesprekken.findIndex((q) => q.zaak === g.zaak) === i),
        ).size,
      );
    }
    return top;
  };
  it('ook met een groot korps op 8x wachten er hooguit zes bellers voor één speler', () => {
    const top = telop(dienst(korps(40, 15, 20), 3));
    expect(top).toBeGreaterThan(3);
    expect(top).toBeLessThanOrEqual(6);
  });
  it('nemen twee spelers op, dan mogen het er twee keer zoveel zijn', () => {
    const s = dienst(korps(40, 15, 20), 3);
    s.plekken = {
      '1': { naam: 'A', rol: 'Aanname', taken: ['bel'], leider: true },
      '2': { naam: 'B', rol: 'Aanname', taken: ['bel'] },
      '3': { naam: 'C', rol: 'Alle uitgiftes', taken: ['po', 'km', 'br', 'am'] },
    } as Spel['plekken'];
    const top = telop(s);
    expect(top).toBeGreaterThan(6);
    expect(top).toBeLessThanOrEqual(12);
  });
});
describe('wie telt voor de drukte', () => {
  it('telt alleen voertuigen die een melding zelf aankunnen, en de marechaussee apart', () => {
    expect(werk(dienst(korps(3, 2, 2, ['HG', 'HW', 'HV', 'WO', 'OVD']), 1))).toMatchObject({
      po: { max: 4 },
      br: { max: 3 },
      am: { max: 3 },
      km: { max: 1 },
    });
    const w = werk(dienst(KMKAMER, 1)),
      km = KMKAMER.eenheden.filter((e) => groepVan(e) === 'km' && !['OVDP', 'HG'].includes(e.rol)).length;
    expect(w.km.max).toBe(km + 1);
    expect(dienstenVan(melding('kmscooter'))).toEqual(['km']);
  });
});

describe('de rij aan de telefoon', () => {
  const beller = (s: Spel, id: string, lijn: '112' | 'politie', wacht: number): void => {
    s.gesprekken.push({ id, zaak: 'x', lijn, status: 'belt', begon: s.tijd - wacht } as Spel['gesprekken'][number]);
  };
  it('laat 112 voorgaan, maar niet op iemand die al lang wacht', () => {
    const s = dienst(korps(3, 2, 2), 3);
    s.gesprekken = [];
    beller(s, 'rustig', 'politie', 20);
    beller(s, 'spoed', '112', 5);
    expect(wachtrij(s).map((g) => g.id)).toEqual(['spoed', 'rustig']);
    s.gesprekken[0].begon = s.tijd - 80;
    expect(wachtrij(s).map((g) => g.id)).toEqual(['rustig', 'spoed']);
  });
  it('zet geen nieuwe beller in de rij als er al iemand lang wacht', () => {
    const s = dienst(korps(3, 2, 2), 3);
    s.gesprekken = [];
    beller(s, 'a', '112', 20);
    beller(s, 'b', '112', 5);
    expect(rijVol(s)).toBe(false);
    s.gesprekken[0].begon = s.tijd - 80;
    expect(rijVol(s)).toBe(true);
  });
  it('geeft op hoge snelheid niet steeds dezelfde melding', () => {
    const s = dienst(korps(28, 12, 22), 7),
      l: string[] = [];
    let was = new Set<string>();
    for (let t = 0; t < 900; t++) {
      stap(s, 1, R);
      for (const z of Object.values(s.zaken)) if (!was.has(z.id)) l.push(z.m);
      was = new Set(Object.keys(s.zaken));
      neemAlles(s);
    }
    const los = l.filter((m) => m !== 'achtervolging');
    expect(los.length).toBeGreaterThan(20);
    expect(new Set(los).size).toBe(los.length);
  });
});
