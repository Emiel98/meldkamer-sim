import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { adressen, afstandM, isNr, plek, PLEKKEN } from '../src/spel/gebied';
import { gebruik, keurKamer, STANDAARD, type Kamer } from '../src/spel/kamer';
import { melding, MELDINGEN, VERS, WAREN, waarVan } from '../src/spel/meldingen';
import { schat, type Routes } from '../src/spel/route';
import { doe, heeftPlek, nieuwSpel, stap, verseWaar, zaakVan } from '../src/spel/sim';
import { betrouwbaar } from '../src/spel/sync';
import {
  adresbestand,
  adressenVoor,
  ADRESSEN,
  greep,
  leesStraat,
  zoekNummers,
  type Doc,
  type StratenEnv,
} from '../src/worker/straten';
import { NL, type Plaats } from '../src/spel/nederland';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const R: Routes = (a, b) => schat(a, b),
  GROOT: Kamer = {
    ...STANDAARD,
    id: 'korps_proef',
    eenheden: STANDAARD.eenheden.map((e) =>
      PLEKKEN.find((p) => p.id === e.thuis)!.soort === 'adres' ? { ...e, thuis: 'post-elst' } : e,
    ),
    plekken: [
      ...PLEKKEN.filter((p) => p.soort !== 'adres' || /^[AN]\d/.test(p.straat)),
      ...Array.from({ length: 160 }, (_, i) => ({
        id: `s${i}`,
        straat: `Proefstraat${i}`,
        plaats: ['Elst', 'Arnhem', 'Epe', 'Velp'][i % 4],
        ll: [5.8 + (i % 13) * 0.01, 51.9 + (i % 11) * 0.008] as [number, number],
        soort: 'adres' as const,
        nrs: [String(3 + ((i * 7) % 90))],
      })),
    ],
  };
// Deze tests laten de kaartdienst expres mislukken. Die meldingen horen niet in het logboek van de bouw.
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  gebruik();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('echte adressen', () => {
  it('vaste straten hebben echte huisnummers, op één na zonder huizen', () => {
    const l = PLEKKEN.filter((p) => p.soort === 'adres' && !p.aard && !/^[AN]\d/.test(p.straat));
    expect(l.filter((p) => !p.nrs).map((p) => p.id)).toEqual(['nijm-singel']);
    for (const p of l) for (const n of p.nrs ?? []) expect(isNr(n), `${p.id} ${n}`).toBe(true);
  });
  it('een nieuwe melding met een huisnummer krijgt er een dat bestaat', () => {
    for (const k of [undefined, GROOT]) {
      gebruik(k);
      let n = 0;
      for (const m of MELDINGEN) {
        if (m.terrein === 'snelweg' || !heeftPlek(m)) continue;
        for (let w = VERS; w < WAREN; w += 9) {
          const a = waarVan(m, w),
            p = plek(a.plek);
          if (p.soort === 'adres' && /^\d/.test(a.nr ?? '') && !/^[AN]\d/.test(p.straat)) {
            n++;
            expect(p.nrs, `${m.id} ${w} ${p.id}`).toContain(a.nr);
          }
        }
      }
      expect(n).toBeGreaterThan(800);
    }
  });
  it('een dienst die al liep, houdt al zijn adressen', () => {
    let h = 0;
    for (const m of MELDINGEN.slice(0, 116).filter((x) => x.id !== 'slootauto'))
      for (let w = 0; w < VERS; w++)
        for (const c of JSON.stringify(waarVan(m, w))) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
    expect(h).toBe(203723597);
  });
});

describe('niet steeds hetzelfde adres', () => {
  it('honderd meldingen achter elkaar zijn honderd verschillende adressen', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: GROOT }, 9),
      l = MELDINGEN.filter((m) => !m.terrein && !m.rit && !m.cel && !m.jacht && !m.lijn),
      had: string[] = [];
    s.rooster = [];
    for (let i = 0; i < 100; i++) {
      const m = l[(i * 7) % l.length],
        w = verseWaar(s, m);
      had.push(waarVan(m, w).plek);
      s.zaken[`q${i}`] = { m: m.id, w } as never;
    }
    expect(new Set(had).size).toBe(100);
  });
  it('is alles geweest, dan komt het adres dat het langst geleden is', () => {
    const klein: Kamer = {
        ...GROOT,
        plekken: GROOT.plekken.filter((p) => p.soort !== 'adres' || Number(p.id.slice(1)) < 10),
      },
      s = nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: klein }, 4),
      m = MELDINGEN.find(
        (x) => !x.terrein && !x.rit && !x.cel && !x.lijn && x.waar.every((q) => /^\d/.test(q.nr ?? '')),
      )!,
      l: string[] = [];
    s.rooster = [];
    for (let i = 0; i < 40; i++) {
      const w = verseWaar(s, m);
      l.push(waarVan(m, w).plek);
      s.zaken[`q${i}`] = { m: m.id, w } as never;
    }
    for (let i = 10; i < 40; i++) expect(l.slice(i - 6, i)).not.toContain(l[i]);
  });
  it('drie keer dezelfde melding uit het beheer geeft drie adressen in dezelfde plaats', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: GROOT }, 3),
      m = melding(
        MELDINGEN.find((x) => !x.terrein && !x.rit && !x.cel && !x.lijn && !x.jacht && !x.feest && !x.weer)!.id,
      );
    s.rooster = [];
    s.gepland = 1e9;
    const plaats = plek(waarVan(m, VERS + 3).plek).plaats;
    for (let i = 0; i < 3; i++) doe(s, { d: 'extra', m: m.id, w: VERS + 3 }, R);
    const l = Object.keys(s.zaken).map((z) => zaakVan(s, z).w);
    expect(l).toHaveLength(3);
    expect(new Set(l.map((w) => w.plek)).size).toBe(3);
    for (const w of l) expect(plek(w.plek).plaats).toBe(plaats);
  });
  it('een echte dienst van een uur herhaalt geen adres', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'druk', vaart: 4, kamer: GROOT } as never, 21);
    for (let t = 0; t < 3600; t++) stap(s, 1, R);
    const l = Object.keys(s.zaken)
      .map((z) => zaakVan(s, z))
      .filter(
        ({ m, w }) =>
          !m.jacht && !m.terrein && !(m.rit && plek(w.plek).soort !== 'adres') && plek(w.plek).soort === 'adres',
      )
      .map(({ w }) => w.plek);
    expect(l.length).toBeGreaterThan(20);
    expect(new Set(l).size).toBeGreaterThanOrEqual(Math.min(l.length, 150) - 1);
  }, 30_000);
});

const d = (straatnaam: string, huis_nlt: string, woonplaatsnaam = 'Epe', lo = 5.985, la = 52.35): Doc => ({
  straatnaam,
  huis_nlt,
  woonplaatsnaam,
  centroide_ll: `POINT(${lo} ${la})`,
});
const doos = (): StratenEnv & { n: Map<string, string> } => {
  const n = new Map<string, string>();
  return {
    n,
    OPSLAG: {
      get: async (k: string) => (n.has(k) ? JSON.parse(n.get(k)!) : null),
      put: async (k: string, v: string) => {
        n.set(k, v);
      },
    } as unknown as KVNamespace,
  };
};
const lees = async (pad: string): Promise<string | null> => {
    const f = `public${pad}`;
    return existsSync(f) ? readFileSync(f, 'utf8') : null;
  },
  plaats = (naam: string, regio?: number): Plaats =>
    NL.plaats.find((p) => p.naam === naam && (!regio || p.regio === regio))!;
describe('alle straten en huisnummers van Nederland', () => {
  it('elke plaats heeft een bestand met echte straten', () => {
    const er = new Set(readdirSync('public/adres/v1'));
    for (const p of NL.plaats) expect(er.has(adresbestand(p).split('/').pop()!), p.naam).toBe(true);
    expect(er.size).toBe(NL.plaats.length);
  });
  it('samen zijn dat meer dan 240.000 straten, elk goed te lezen en met een plek in Nederland', () => {
    let n = 0;
    const vreemd: string[] = [];
    for (const p of NL.plaats)
      for (const r of readFileSync(`public${adresbestand(p)}`, 'utf8').split('\n')) {
        const x = leesStraat(r, p.naam, n * 7919);
        n++;
        if (
          !x ||
          !isNr(x.nr) ||
          !x.straat ||
          /[<>\t]/.test(x.straat) ||
          x.ll[0] < 3.3 ||
          x.ll[0] > 7.3 ||
          x.ll[1] < 50.7 ||
          x.ll[1] > 53.6
        )
          vreemd.push(`${p.naam}: ${r.slice(0, 40)}`);
      }
    expect(vreemd).toEqual([]);
    expect(n).toBeGreaterThan(240_000);
  }, 60_000);
  it('leest huisnummers en plekken precies terug', () => {
    const r = 'Hopstraat\t\t598300,5235000\t1,0,0;2,a,-5;2,-3,1';
    expect([0, 1, 2].map((k) => leesStraat(r, 'Epe', k))).toEqual([
      { straat: 'Hopstraat', plaats: 'Epe', ll: [5.983, 52.35], nr: '1' },
      { straat: 'Hopstraat', plaats: 'Epe', ll: [5.9831, 52.34995], nr: '3' },
      { straat: 'Hopstraat', plaats: 'Epe', ll: [5.98307, 52.34996], nr: '5' },
    ]);
    expect(leesStraat('Leeg\t\t1,2\t', 'Epe', 0)).toBeNull();
  });
  it.each(['Epe', 'Amsterdam', 'Rotterdam', 'Vlieland', 'Maastricht'])(
    'in %s komt elke straat aan de beurt',
    (naam) => {
      const p = NL.plaats.find((x) => x.naam === naam) ?? plaats('Oost-Vlieland'),
        t = readFileSync(`public${adresbestand(p)}`, 'utf8'),
        alle = new Set(t.split('\n').map((r) => r.split('\t').slice(0, 2).join('|'))),
        had = new Set<string>();
      for (let i = 0; i < alle.size && had.size < alle.size; i++)
        for (const x of greep(t, p, 500 + i)) had.add(`${x.straat}|${x.plaats === p.naam ? '' : x.plaats}`);
      expect(had.size).toBe(alle.size);
    },
    60_000,
  );
  it('de Hopstraat in Epe staat erin, op de goede plek', () => {
    const r = readFileSync(`public${adresbestand(plaats('Epe'))}`, 'utf8')
      .split('\n')
      .find((x) => x.startsWith('Hopstraat\t'))!;
    const x = leesStraat(r, 'Epe', 0)!;
    expect(afstandM(x.ll, plaats('Epe').ll)).toBeLessThan(3000);
  });
  it('elke dienst een andere greep, met een huisnummer erbij en elke straat één keer', async () => {
    const l = ['Epe', 'Vaassen', 'Heerde', 'Emst', 'Apeldoorn', 'Hattem', 'Nunspeet', 'Elburg', 'Wezep', 'Oene'].map(
        (n) => plaats(n),
      ),
      grepen: string[] = [];
    for (let i = 0; i < 4; i++) {
      const g = await adressenVoor(lees, l, 100 + i);
      expect(g.length).toBeGreaterThan(80);
      expect(g.length).toBeLessThanOrEqual(ADRESSEN);
      for (const x of g) expect(isNr(x.nr)).toBe(true);
      expect(new Set(g.map((x) => `${x.straat}|${x.plaats}`)).size).toBe(g.length);
      grepen.push(
        g
          .map((x) => `${x.straat} ${x.nr}`)
          .sort()
          .join(),
      );
    }
    expect(new Set(grepen).size).toBe(4);
  });
  it('kan een bestand niet worden gelezen, dan valt hij niet om', async () => {
    expect(await adressenVoor(async () => null, [plaats('Epe')], 1)).toEqual([]);
    expect(
      await adressenVoor(
        async () => {
          throw new Error('weg');
        },
        [plaats('Epe')],
        1,
      ),
    ).toEqual([]);
  });
});
describe('zelfgemaakte meldkamers', () => {
  it('een zelfgemaakte meldkamer krijgt nummers bij zijn eigen straten', async () => {
    vi.stubGlobal('fetch', async () =>
      Response.json({
        response: {
          docs: [d('Beekstraat', '14'), d('Beekstraat', '16b'), d('Beekstraat', '18'), d('Beekstraatje', '9')],
        },
      }),
    );
    const l = [
        {
          id: 'a',
          straat: 'Beekstraat',
          plaats: 'Epe',
          ll: [5.98, 52.35] as [number, number],
          soort: 'adres' as const,
        },
        { id: 'b', straat: 'A50', plaats: 'Epe', ll: [5.98, 52.35] as [number, number], soort: 'adres' as const },
      ],
      q = await zoekNummers(doos(), l);
    expect(q[0].nrs).toEqual(['14', '18']);
    expect(q[1]).toBe(l[1]);
  });
  it('nummers blijven bewaard in een meldkamer, en rare waarden vallen af', () => {
    const q = keurKamer({
      ...STANDAARD,
      id: 'nieuw',
      plekken: STANDAARD.plekken.map((p, i) => (i ? p : { ...p, nrs: ['12', '<b>', 7, '12a'] })),
    });
    if ('fout' in q) throw new Error(q.fout);
    expect(q.kamer.plekken[0].nrs).toEqual(['12']);
    expect(q.kamer.plekken[1].nrs).toEqual(STANDAARD.plekken[1].nrs);
    const s = nieuwSpel({ duur: 600, drukte: 'rustig', kamer: GROOT }, 1);
    expect(betrouwbaar(s)).toBe(true);
    expect(betrouwbaar({ ...s, kamer: { ...GROOT, plekken: [{ ...GROOT.plekken.at(-1)!, nrs: ['<img>'] }] } })).toBe(
      false,
    );
  });
});
it('elke soort melding vindt een plek in een klein gebied', () => {
  gebruik(GROOT);
  expect(adressen().length).toBeGreaterThan(100);
  for (const m of MELDINGEN) if (heeftPlek(m)) expect(!!waarVan(m, VERS).plek, m.id).toBe(true);
});
