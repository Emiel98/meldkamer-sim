import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AARD, adressen, afstandM, buiten, plek, VASTEAARD, type Aard, type LL, type Plek } from '../src/spel/gebied';
import { gebruik, keurKamer, STANDAARD, type Kamer } from '../src/spel/kamer';
import { isKm, melding, MELDINGEN, VERS, WAREN, waarVan } from '../src/spel/meldingen';
import type { Plaats } from '../src/spel/nederland';
import { schat, type Routes } from '../src/spel/route';
import { doe, heeftPlek, nieuwSpel, past, stap, zaakVan } from '../src/spel/sim';
import { betrouwbaar } from '../src/spel/sync';
import { DRONEMELDINGEN } from '../src/spel/drone';
import {
  buitenVoor,
  isVol,
  keurGebieden,
  keurWater,
  LEEG,
  rand,
  soortGebied,
  vulVerder,
  type Kast,
} from '../src/worker/buiten';

const R: Routes = (a, b) => schat(a, b),
  // Luchthavens, grenzen en stations horen bij de marechaussee, zie kmar.test.ts.
  SOORT: Aard[] = ['water', 'natuur', 'sport', 'camping'];
const b = (i: number, aard: Aard): Plek => ({
  id: `b${aard}${i}`,
  straat: `${AARD[aard]} ${'abcdef'[i]}`,
  plaats: ['Epe', 'Velp'][i % 2],
  ll: [5.8 + i * 0.01, 51.95 + i * 0.01],
  soort: 'adres',
  aard,
});
const MET: Kamer = {
    ...STANDAARD,
    id: 'korps_buiten',
    plekken: [
      ...STANDAARD.plekken.filter((p) => !p.aard),
      ...SOORT.flatMap((a) => Array.from({ length: 5 }, (_, i) => b(i, a))),
    ],
  },
  ZONDER: Kamer = { ...MET, plekken: MET.plekken.filter((p) => !p.aard) };
// Deze tests laten de kaartdienst expres mislukken. Die meldingen horen niet in het logboek van de bouw.
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  gebruik();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('meldingen op het water, in het bos en op sportterreinen', () => {
  // Strand en open water komen alleen waar die plekken er zijn, net als bij de marechaussee. Zie kust.test.ts.
  const l = MELDINGEN.filter(
    (m) => m.terrein && m.terrein !== 'snelweg' && !isKm(m) && !VASTEAARD.some((a) => a === m.terrein),
  );
  it('elke soort plek heeft eigen meldingen, en geen id komt twee keer voor', () => {
    for (const a of SOORT) expect(l.filter((m) => m.terrein === a).length, a).toBeGreaterThanOrEqual(3);
    expect(new Set(MELDINGEN.map((m) => m.id)).size).toBe(MELDINGEN.length);
    for (const id of DRONEMELDINGEN) expect(() => melding(id)).not.toThrow();
  });
  it('ze gebeuren op de juiste soort plek, zonder verzonnen huisnummer', () => {
    gebruik(MET);
    for (const m of l)
      for (let w = VERS; w < WAREN; w += 7) {
        const x = waarVan(m, w);
        expect(plek(x.plek).aard, m.id).toBe(m.terrein);
        expect(x.nr ?? '').not.toMatch(/^\d/);
      }
  });
  it('gewone meldingen blijven op straat, en verzamelplekken ook', () => {
    gebruik(MET);
    expect(adressen().every((p) => !p.aard)).toBe(true);
    expect(buiten()).toHaveLength(20);
    for (const m of MELDINGEN) if (!m.terrein) expect(plek(waarVan(m, VERS + 9).plek).aard, m.id).toBeUndefined();
  });
  it('heeft een gebied geen water of bos, dan komt de melding op een straat', () => {
    gebruik(ZONDER);
    for (const m of l) {
      expect(heeftPlek(m)).toBe(true);
      expect(plek(waarVan(m, VERS + 1).plek).soort).toBe('adres');
    }
  });
  it('alleen wie het juiste voertuig heeft, krijgt ze vanzelf', () => {
    const zonder = (r: string): Kamer => ({ ...MET, eenheden: MET.eenheden.filter((e) => e.rol !== r) });
    gebruik(MET);
    for (const id of ['bootje', 'zwemmer', 'hondwater', 'wandelaar', 'bosarbeider', 'mountainbiker'])
      expect(past(melding(id)), id).toBe(true);
    gebruik(zonder('WO'));
    for (const id of ['bootje', 'zwemmer', 'ijs', 'bootbrand', 'hondwater', 'tewater', 'sloot'])
      expect(past(melding(id)), id).toBe(false);
    expect(past(melding('wandelaar'))).toBe(true);
    gebruik(zonder('HG'));
    expect(past(melding('wandelaar'))).toBe(false);
    gebruik(zonder('HV'));
    expect(past(melding('bosarbeider'))).toBe(false);
  });
  it('in een dienst komen ze ook echt voor', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'druk', vaart: 8, kamer: MET } as never, 5);
    for (let t = 0; t < 5400; t++) stap(s, 1, R);
    const z = Object.keys(s.zaken)
      .map((id) => plek(zaakVan(s, id).w.plek).aard)
      .filter(Boolean);
    expect(z.length).toBeGreaterThan(3);
    expect(betrouwbaar(s)).toBe(true);
    expect(betrouwbaar({ ...s, kamer: { ...MET, plekken: [{ ...MET.plekken.at(-1)!, aard: 'maan' as Aard }] } })).toBe(
      false,
    );
  }, 30_000);
  it('het beheer kan ze sturen, ook zonder het voertuig', () => {
    const s = nieuwSpel(
      { duur: 7200, drukte: 'normaal', kamer: { ...MET, eenheden: MET.eenheden.filter((e) => e.rol !== 'WO') } },
      5,
    );
    s.rooster = [];
    s.gepland = 1e9;
    doe(s, { d: 'extra', m: 'bootje', w: VERS }, R);
    expect(plek(zaakVan(s, Object.keys(s.zaken)[0]).w.plek).aard).toBe('water');
  });
  it('wat vroeger alleen in de oefenkamer kon, kan nu overal', () => {
    gebruik({
      ...MET,
      plekken: MET.plekken.filter(
        (p) => !['bemmel-dorp', 'elst-dorp', 'a325-elst', 'elst-aam', 'arnhem-apeld', 'nijm-hatert'].includes(p.id),
      ),
    });
    for (const id of ['reanimatie', 'boom', 'omsvals', 'omsecht', 'overplaatsing', 'ontslag'])
      expect(heeftPlek(melding(id)), id).toBe(true);
    for (let w = VERS; w < VERS + 30; w++) {
      const x = waarVan(melding('boom'), w);
      expect(x.detail).toBe(plek(x.plek).straat);
    }
  });
  it('een bewaarde meldkamer onthoudt de soort plek', () => {
    const q = keurKamer({ ...MET, id: 'nieuw' });
    if ('fout' in q) throw new Error(q.fout);
    expect(q.kamer.plekken.filter((p) => p.aard)).toHaveLength(20);
    const r = keurKamer({
      ...MET,
      id: 'nieuw',
      plekken: MET.plekken.map((p) => (p.aard ? { ...p, aard: '<b>' as Aard } : p)),
    });
    if ('fout' in r) throw new Error(r.fout);
    expect(r.kamer.plekken.some((p) => p.aard)).toBe(false);
  });
});

const EPE = { naam: 'Epe', ll: [5.985, 52.35], inwoners: 15000 } as unknown as Plaats,
  vlak = (x: number, y: number, m = 0.002): { type: string; coordinates: LL[][] } => ({
    type: 'Polygon',
    coordinates: [
      [
        [x, y],
        [x + m, y],
        [x + m, y + m],
        [x, y + m],
        [x, y],
      ],
    ],
  });
const geo = (naamnl: string | null, type: string, x = 5.95, y = 52.36) => ({
    properties: { naamnl, typegeografischgebied: type },
    geometry: vlak(x, y),
  }),
  nat = (naamnl: string | null, typewater: string, breedteklasse: string, x: number, m = 0.002, hoogteniveau = 0) => ({
    properties: { naamnl, typewater, breedteklasse, hoogteniveau },
    geometry: vlak(x, 52.352, m),
  });
const doos = (): Kast & { n: Map<string, unknown> } => {
  const n = new Map<string, unknown>();
  return {
    n,
    get: async <T>(k: string[]) => new Map(k.filter((x) => n.has(x)).map((x) => [x, n.get(x) as T])),
    put: async (k, v) => {
      n.set(k, v);
    },
  };
};
describe('water, bos, sport en campings van het Kadaster', () => {
  it('kent de soorten gebied', () => {
    for (const [t, a] of [
      ['bosgebied', 'natuur'],
      ['heidegebied', 'natuur'],
      ['watergebied', 'water'],
      ['jachthaven', 'water'],
      ['camping, kampeerterrein', 'camping'],
      ['bungalowpark', 'camping'],
      ['recreatiegebied', 'sport'],
      ['sportterrein, sportcomplex', 'sport'],
      ['park', 'sport'],
      ['nationaal park', 'natuur'],
      ['streek, veld', null],
      ['heuvel, berg', null],
      ['zonnepark', null],
      ['militair oefengebied', null],
      ['begraafplaats', null],
    ] as const)
      expect(soortGebied(t), t).toBe(a);
  });
  it('pakt het punt aan de rand dat het dichtst bij de plaats ligt', () => {
    const r = rand(vlak(5.95, 52.36), EPE.ll)!;
    expect(r.ll).toEqual([5.952, 52.36]);
    expect(
      rand(
        { type: 'MultiPolygon', coordinates: [vlak(5.95, 52.36).coordinates, vlak(5.98, 52.35).coordinates] },
        EPE.ll,
      )!.ll,
    ).toEqual([5.982, 52.35]);
    expect(rand(undefined, EPE.ll)).toBeNull();
  });
  it('alleen gebieden met een nette naam in de buurt, elk één keer', () => {
    const l = keurGebieden(
      [
        geo('Eperholt', 'bosgebied'),
        geo('Eperholt', 'bosgebied', 5.96),
        geo('Morena|Moreen', 'heidegebied', 5.94),
        geo(null, 'bosgebied'),
        geo('<b>Bos', 'bosgebied'),
        geo('Ver Bos', 'bosgebied', 6.2),
        geo('Dorperveld', 'streek, veld'),
        ...Array.from({ length: 9 }, (_, i) => geo(`Bos ${'abcdefghi'[i]}`, 'bosgebied', 5.93)),
      ],
      EPE.ll,
    );
    expect(l.filter((x) => x[1] === 'Eperholt')).toHaveLength(1);
    expect(l.map((x) => x[1])).toContain('Morena');
    expect(l.length).toBe(5);
    expect(l.every((x) => afstandM([x[2], x[3]], EPE.ll) < 5000)).toBe(true);
  });
  it('geen sloten, wel plassen en kanalen', () => {
    const l = keurWater(
      [
        nat(null, 'waterloop', '6 - 12 meter', 5.98),
        nat(null, 'meer, plas', '', 5.97),
        nat(null, 'meer, plas', '', 5.971, 0.0002),
        nat('Apeldoorns Kanaal', 'waterloop', '12 - 50 meter', 6.0),
        nat('Apeldoorns Kanaal', 'waterloop', '12 - 50 meter', 6.02),
        nat(null, 'waterloop', '12 - 50 meter', 5.96, 0.002, -1),
      ],
      EPE.ll,
    );
    expect(l.map((x) => x.naam)).toEqual(['Apeldoorns Kanaal', '']);
  });
  it('haalt een plaats één keer op, en water zonder naam krijgt de straat erbij', async () => {
    const vragen: string[] = [];
    vi.stubGlobal('fetch', async (u: string) => {
      vragen.push(u);
      return u.includes('geografisch')
        ? Response.json({ features: [geo('Eperholt', 'bosgebied')] })
        : u.includes('functioneel')
          ? Response.json({
              features: [
                {
                  properties: { naamnl: 'De Wachtelenberg', typefunctioneelgebied: 'sportterrein, sportcomplex' },
                  geometry: vlak(5.99, 52.35),
                },
              ],
            })
          : u.includes('waterdeel')
            ? Response.json({ features: [nat(null, 'meer, plas', '', 5.97)] })
            : Response.json({ response: { docs: [{ straatnaam: 'Hopstraat' }] } });
    });
    const env = doos(),
      l = await buitenVoor({}, env, [EPE], 1);
    expect(l.map((x) => `${x.aard} ${x.straat} ${x.plaats}`).sort()).toEqual([
      'natuur Eperholt Epe',
      'sport De Wachtelenberg Epe',
      'water Water bij de Hopstraat Epe',
    ]);
    expect(vragen).toHaveLength(4);
    await buitenVoor({}, env, [EPE], 2);
    expect(vragen).toHaveLength(4);
  });
  it('hooguit tien per soort en zes nieuwe plaatsen per keer, en zonder antwoord valt hij niet om', async () => {
    let n = 0;
    vi.stubGlobal('fetch', async (u: string) => {
      if (u.includes('geografisch')) n++;
      const [x, y] = /bbox=([\d.]+),([\d.]+)/.exec(u)!.slice(1).map(Number);
      return Response.json({
        features: u.includes('geografisch')
          ? Array.from({ length: 5 }, (_, i) =>
              geo(`Bos ${'abcde'[i]} ${Math.round(x * 1000)}`, 'bosgebied', x + 0.04, y + 0.027),
            )
          : [],
      });
    });
    const l = Array.from(
        { length: 20 },
        (_, i) => ({ ...EPE, naam: `Dorp ${i}`, ll: [5.5 + i * 0.05, 52.3] }) as unknown as Plaats,
      ),
      env = doos(),
      q = await buitenVoor({}, env, l, 3);
    expect(n).toBe(6);
    expect(q).toHaveLength(10);
    expect(new Set(q.map((x) => x.plaats)).size).toBe(6);
    vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
    expect(await buitenVoor({}, doos(), l, 3)).toEqual([]);
  });
  it('een plek met alleen een Friese naam telt ook mee', () => {
    const f = geo(null, 'watergebied');
    expect(
      keurGebieden([{ ...f, properties: { ...f.properties, naamfries: 'Snitser Mar' } }], EPE.ll).map((x) => x[1]),
    ).toEqual(['Snitser Mar']);
  });
  it('haalt heel Nederland op, probeert mislukte plaatsen opnieuw en stopt vanzelf', async () => {
    const l = Array.from(
        { length: 11 },
        (_, i) => ({ ...EPE, nr: i, naam: `Dorp ${i}`, regio: i % 2, ll: [5.5 + i * 0.05, 52.3] }) as unknown as Plaats,
      ),
      env = doos();
    let stuk = true,
      v = LEEG,
      n = 0;
    vi.stubGlobal('fetch', async (u: string) => {
      const x = Number(/bbox=([\d.]+)/.exec(u)![1]);
      if (stuk && Math.abs(x + 0.044 - 5.6) < 0.01) return new Response('', { status: 500 });
      return Response.json({
        features: u.includes('geografisch') ? [geo('Eperholt', 'bosgebied', x + 0.04, 52.31)] : [],
      });
    });
    for (;;) {
      const r = await vulVerder({}, env, l, v);
      v = r.stand;
      n++;
      if (v.op >= l.length) stuk = false;
      if (!r.wacht || n > 20) break;
    }
    expect(n).toBe(5);
    expect(isVol(v, l)).toBe(true);
    expect(v.klaar).toBe(11);
    expect(v.mist).toEqual([]);
    expect(env.n.size).toBe(11);
    expect(v.per[0].natuur + v.per[1].natuur).toBe(11);
    expect(v.per[0].voorbeeld.natuur).toMatch(/^Eperholt, Dorp/);
    expect(LEEG.op).toBe(0);
    vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
    expect((await vulVerder({}, doos(), l, LEEG)).wacht).toBe(600);
    let w = LEEG,
      k = 0;
    for (;;) {
      const r = await vulVerder({}, doos(), l, w);
      w = r.stand;
      if (!r.wacht || ++k > 60) break;
    }
    expect(k).toBe(19);
    expect(w.mist).toHaveLength(11);
  });
});
