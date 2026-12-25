import { afterEach, describe, expect, it, vi } from 'vitest';
import { adressen, isNr, plek, PLEKKEN } from '../src/spel/gebied';
import { gebruik, keurKamer, STANDAARD, type Kamer } from '../src/spel/kamer';
import { melding, MELDINGEN, VERS, WAREN, waarVan } from '../src/spel/meldingen';
import { schat, type Routes } from '../src/spel/route';
import { doe, heeftPlek, nieuwSpel, stap, verseWaar, zaakVan } from '../src/spel/sim';
import { betrouwbaar } from '../src/spel/sync';
import { adressenVoor, ADRESSEN, keurAdressen, zoekNummers, type Doc, type StratenEnv } from '../src/worker/straten';
import type { Plaats } from '../src/spel/nederland';

const R: Routes = (a, b) => schat(a, b), GROOT: Kamer = { ...STANDAARD, id: 'korps_proef', eenheden: STANDAARD.eenheden.map((e) => (PLEKKEN.find((p) => p.id === e.thuis)!.soort === 'adres' ? { ...e, thuis: 'post-elst' } : e)), plekken: [...PLEKKEN.filter((p) => p.soort !== 'adres' || /^[AN]\d/.test(p.straat)), ...Array.from({ length: 160 }, (_, i) => ({ id: `s${i}`, straat: `Proefstraat${i}`, plaats: ['Elst', 'Arnhem', 'Epe', 'Velp'][i % 4], ll: [5.8 + (i % 13) * 0.01, 51.9 + (i % 11) * 0.008] as [number, number], soort: 'adres' as const, nrs: [String(3 + (i * 7) % 90)] }))] };
afterEach(() => { gebruik(); vi.unstubAllGlobals(); });

describe('echte adressen', () => {
  it('vaste straten hebben echte huisnummers, op één na zonder huizen', () => { const l = PLEKKEN.filter((p) => p.soort === 'adres' && !p.aard && !/^[AN]\d/.test(p.straat)); expect(l.filter((p) => !p.nrs).map((p) => p.id)).toEqual(['nijm-singel']); for (const p of l) for (const n of p.nrs ?? []) expect(isNr(n), `${p.id} ${n}`).toBe(true); });
  it('een nieuwe melding met een huisnummer krijgt er een dat bestaat', () => {
    for (const k of [undefined, GROOT]) { gebruik(k); let n = 0; for (const m of MELDINGEN) { if (m.terrein === 'snelweg' || !heeftPlek(m)) continue; for (let w = VERS; w < WAREN; w += 9) { const a = waarVan(m, w), p = plek(a.plek); if (p.soort === 'adres' && /^\d/.test(a.nr ?? '') && !/^[AN]\d/.test(p.straat)) { n++; expect(p.nrs, `${m.id} ${w} ${p.id}`).toContain(a.nr); } } } expect(n).toBeGreaterThan(800); }
  });
  it('een dienst die al liep, houdt al zijn adressen', () => { let h = 0; for (const m of MELDINGEN.slice(0, 116).filter((x) => x.id !== 'slootauto')) for (let w = 0; w < VERS; w++) for (const c of JSON.stringify(waarVan(m, w))) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; expect(h).toBe(203723597); });
});

describe('niet steeds hetzelfde adres', () => {
  it('honderd meldingen achter elkaar zijn honderd verschillende adressen', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: GROOT }, 9), l = MELDINGEN.filter((m) => !m.terrein && !m.rit && !m.cel && !m.jacht && !m.lijn), had: string[] = []; s.rooster = [];
    for (let i = 0; i < 100; i++) { const m = l[(i * 7) % l.length], w = verseWaar(s, m); had.push(waarVan(m, w).plek); s.zaken[`q${i}`] = { m: m.id, w } as never; } expect(new Set(had).size).toBe(100);
  });
  it('is alles geweest, dan komt het adres dat het langst geleden is', () => { const klein: Kamer = { ...GROOT, plekken: GROOT.plekken.filter((p) => p.soort !== 'adres' || Number(p.id.slice(1)) < 10) }, s = nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: klein }, 4), m = MELDINGEN.find((x) => !x.terrein && !x.rit && !x.cel && !x.lijn && x.waar.every((q) => /^\d/.test(q.nr ?? '')))!, l: string[] = []; s.rooster = []; for (let i = 0; i < 40; i++) { const w = verseWaar(s, m); l.push(waarVan(m, w).plek); s.zaken[`q${i}`] = { m: m.id, w } as never; } for (let i = 10; i < 40; i++) expect(l.slice(i - 6, i)).not.toContain(l[i]); });
  it('drie keer dezelfde melding uit het beheer geeft drie adressen in dezelfde plaats', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: GROOT }, 3), m = melding(MELDINGEN.find((x) => !x.terrein && !x.rit && !x.cel && !x.lijn && !x.jacht && !x.feest && !x.weer)!.id); s.rooster = []; s.gepland = 1e9; const plaats = plek(waarVan(m, VERS + 3).plek).plaats; for (let i = 0; i < 3; i++) doe(s, { d: 'extra', m: m.id, w: VERS + 3 }, R);
    const l = Object.keys(s.zaken).map((z) => zaakVan(s, z).w); expect(l).toHaveLength(3); expect(new Set(l.map((w) => w.plek)).size).toBe(3); for (const w of l) expect(plek(w.plek).plaats).toBe(plaats);
  });
  it('een echte dienst van een uur herhaalt geen adres', () => { const s = nieuwSpel({ duur: 7200, drukte: 'druk', vaart: 4, kamer: GROOT } as never, 21); for (let t = 0; t < 3600; t++) stap(s, 1, R); const l = Object.keys(s.zaken).map((z) => zaakVan(s, z)).filter(({ m, w }) => !m.jacht && !m.terrein && !(m.rit && plek(w.plek).soort !== 'adres') && plek(w.plek).soort === 'adres').map(({ w }) => w.plek); expect(l.length).toBeGreaterThan(20); expect(new Set(l).size).toBeGreaterThanOrEqual(Math.min(l.length, 150) - 1); }, 30_000);
});

const d = (straatnaam: string, huis_nlt: string, woonplaatsnaam = 'Epe', lo = 5.985, la = 52.35): Doc => ({ straatnaam, huis_nlt, woonplaatsnaam, centroide_ll: `POINT(${lo} ${la})` }), EPE = { naam: 'Epe', ll: [5.985, 52.35], inwoners: 15000, regio: 6, nr: 1 } as unknown as Plaats;
const doos = (): StratenEnv & { n: Map<string, string> } => { const n = new Map<string, string>(); return { n, OPSLAG: { get: async (k: string) => (n.has(k) ? JSON.parse(n.get(k)!) : null), put: async (k: string, v: string) => { n.set(k, v); } } as unknown as KVNamespace }; };
describe('adressen van het Kadaster', () => {
  it('alleen gewone nummers in de buurt, met de naam van de plaats erbij', () => { expect(keurAdressen([d('Hoofdstraat', '14'), d('Hoofdstraat', '14a'), d('Koningsweg', '14-th3'), d('Markt', '7', 'Heerde', 6.04, 52.38), d('Markt', '7', 'Utrecht', 5.12, 52.09), d('A', '3')], EPE)).toEqual([['Hoofdstraat', '14', 5.985, 52.35, 'Epe'], ['Markt', '7', 6.04, 52.38, 'Heerde']]); expect(keurAdressen([d('Spui', '3', "'s-Gravenhage", 4.31, 52.08)], { naam: 'Den Haag', ll: [4.31, 52.08] })[0][4]).toBe('Den Haag'); for (const [van, naar] of [['Berg en Dal', 'Berg en Dal'], ['Hengelo (Gld)', 'Hengelo'], ['Beers NB', 'Beers'], ['Bergen aan Zee', 'Bergen aan Zee']]) expect(keurAdressen([d('Dorpsstraat', '9', van)], EPE)[0][4]).toBe(naar); });
  const net = (goed = true) => { const vragen: string[] = []; vi.stubGlobal('fetch', async (u: string) => { vragen.push(decodeURIComponent(u)); if (!goed) return new Response('', { status: 500 }); const nr = /huisnummer:\(?(\d+)/.exec(decodeURIComponent(u))?.[1] ?? '5'; return Response.json({ response: { docs: Array.from({ length: 90 }, (_, i) => d(`Laan${nr}x${String.fromCharCode(97 + (i % 26))}${String.fromCharCode(97 + Math.floor(i / 26))}straat`.replace(/\d/g, (c) => 'nulabcdefg'[Number(c)]), nr, 'Epe', 5.98 + i * 1e-4)) } }); }); return vragen; };
  it('elke dienst een andere greep, met een huisnummer erbij en elke straat één keer', async () => {
    const v = net(), env = doos(), grepen: string[] = []; for (let i = 0; i < 4; i++) { const l = await adressenVoor(env, [EPE, { ...EPE, naam: 'Vaassen', ll: [5.97, 52.29] } as Plaats], 100 + i, async () => true); expect(l.length).toBeGreaterThanOrEqual(20); expect(l.length).toBeLessThanOrEqual(ADRESSEN); for (const x of l) expect(isNr(x.nr)).toBe(true); expect(new Set(l.map((x) => `${x.straat}${x.plaats}`)).size).toBe(l.length); grepen.push(l.map((x) => `${x.straat} ${x.nr}`).sort().join()); }
    expect(new Set(grepen).size).toBe(4); expect(v.every((u) => u.includes('type:adres'))).toBe(true); const n = v.length; await adressenVoor(env, [EPE], 100, async () => true); expect(v.length).toBeLessThanOrEqual(n + 2);
  });
  it('zonder antwoord of over de grens valt hij niet om', async () => { net(false); expect(await adressenVoor(doos(), [EPE], 1, async () => true)).toEqual([]); expect(await adressenVoor(doos(), [EPE], 1, async () => false)).toEqual([]); });
  it('een zelfgemaakte meldkamer krijgt nummers bij zijn eigen straten', async () => { vi.stubGlobal('fetch', async () => Response.json({ response: { docs: [d('Beekstraat', '14'), d('Beekstraat', '16b'), d('Beekstraat', '18'), d('Beekstraatje', '9')] } })); const l = [{ id: 'a', straat: 'Beekstraat', plaats: 'Epe', ll: [5.98, 52.35] as [number, number], soort: 'adres' as const }, { id: 'b', straat: 'A50', plaats: 'Epe', ll: [5.98, 52.35] as [number, number], soort: 'adres' as const }], q = await zoekNummers(doos(), l); expect(q[0].nrs).toEqual(['14', '18']); expect(q[1]).toBe(l[1]); });
  it('nummers blijven bewaard in een meldkamer, en rare waarden vallen af', () => { const q = keurKamer({ ...STANDAARD, id: 'nieuw', plekken: STANDAARD.plekken.map((p, i) => (i ? p : { ...p, nrs: ['12', '<b>', 7, '12a'] })) }); if ('fout' in q) throw new Error(q.fout); expect(q.kamer.plekken[0].nrs).toEqual(['12']); expect(q.kamer.plekken[1].nrs).toEqual(STANDAARD.plekken[1].nrs); const s = nieuwSpel({ duur: 600, drukte: 'rustig', kamer: GROOT }, 1); expect(betrouwbaar(s)).toBe(true); expect(betrouwbaar({ ...s, kamer: { ...GROOT, plekken: [{ ...GROOT.plekken.at(-1)!, nrs: ['<img>'] }] } })).toBe(false); });
});
it('elke soort melding vindt een plek in een klein gebied', () => { gebruik(GROOT); expect(adressen().length).toBeGreaterThan(100); for (const m of MELDINGEN) if (heeftPlek(m)) expect(!!waarVan(m, VERS).plek, m.id).toBe(true); });
describe('elke straat kan een keer komen', () => {
  it.each([['stad', 400_000, 2500, 6000, 2400, 1200], ['dorp', 15_000, 300, 3800, 280, 150]] as const)('een nagebouwde %s komt na genoeg diensten bijna helemaal voorbij', async (_, inwoners, aantal, straal, minstens, diensten) => {
    const letter = (i: number): string => [i % 26, Math.floor(i / 26) % 26, Math.floor(i / 676)].map((x) => String.fromCharCode(97 + x)).join(''), STAD = { ...EPE, naam: 'Stad', ll: [5.0, 52.0], inwoners } as Plaats;
    const straten = Array.from({ length: aantal }, (_, i) => { const h = i * 2.39996, r = straal * Math.sqrt(i / aantal); return { naam: `Laan ${letter(i)}`, lon: 5 + (Math.cos(h) * r) / 68500, lat: 52 + (Math.sin(h) * r) / 111320, tot: 12 + ((i * 37) % 120) }; }), had = new Set<string>(), nrs = new Set<string>();
    vi.stubGlobal('fetch', async (u: string) => { const q = decodeURIComponent(u), n = /huisnummer:\(([^)]+)\)/.exec(q)![1].split(' OR ').map(Number), lat = Number(/lat=([\d.]+)/.exec(q)![1]), lon = Number(/lon=([\d.]+)/.exec(q)![1]); return Response.json({ response: { docs: straten.flatMap((s) => n.filter((x) => x <= s.tot).map((x) => ({ s, x, d: Math.hypot((s.lon - lon) * 0.615, s.lat - lat) }))).sort((a, b) => a.d - b.d).slice(0, 100).map(({ s, x }) => d(s.naam, String(x), 'Stad', s.lon, s.lat)) } }); });
    const env = doos(); for (let i = 0; i < diensten; i++) for (const x of await adressenVoor(env, [STAD], i, async () => true)) { had.add(x.straat); nrs.add(x.nr!); } expect(had.size).toBeGreaterThan(minstens); expect(nrs.size).toBeGreaterThan(40);
  }, 60_000);
});
