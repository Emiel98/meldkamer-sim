import { expect, test } from 'vitest';
import { MELDINGEN } from '../src/spel/meldingen';
import { allePakken, opnamesPorto, opnamesVoor, pakkenVoor } from '../src/spel/opname';
import { doe, nieuwSpel, stap, type Spel } from '../src/spel/sim';
import { schat, type Routes } from '../src/spel/route';
import { proefKamer } from '../src/spel/kmproef';
import { VRAGEN } from '../src/spel/vragen';

const R: Routes = (a, b) => schat(a, b),
  pakken = new Map(allePakken().map((p) => [p.id, new Set(p.regels)]));

function belt(id: string): Spel {
  const m = MELDINGEN.find((x) => x.id === id)!,
    kamer = proefKamer(m),
    s = nieuwSpel(
      {
        ...(kamer ? { kamer } : {}),
        duur: 1e8,
        drukte: 'rustig',
        opties: { pager: false, uitmelden: false, meldt: 0, weer: false },
      },
      5,
    );
  s.vaart = 0;
  s.rooster = [{ t: 1, m: id, w: 47 }];
  s.gepland = 1e9;
  for (let t = 0; t < 6; t++) stap(s, 1, R);
  return s;
}

test('elke zin van elke beller heeft een opname op de lijst', () => {
  const mis: string[] = [];
  let zinnen = 0;
  for (const m of MELDINGEN) {
    if (m.lijn === 'oms' || m.id === 'gepland' || m.id === 'zelf') continue;
    const s = belt(m.id),
      g = s.gesprekken[0];
    if (!g) continue;
    doe(s, { d: 'neemop', id: g.id }, R);
    for (const v of VRAGEN) {
      doe(s, { d: 'vraag', id: v.id }, R);
      for (let t = 0; t < 3; t++) stap(s, 1, R);
    }
    for (const r of g.regels.filter((x) => x.w === 'b')) {
      zinnen++;
      const l = opnamesVoor(s, g, r.t);
      if (!l || l.some((x) => !pakken.get(x.pak)?.has(x.tekst))) mis.push(`${m.id}: ${r.t}`);
    }
  }
  expect(zinnen).toBeGreaterThan(MELDINGEN.length * 5);
  expect(mis).toEqual([]);
});

test('een opname bevat nooit een gat, en wat wisselt wordt een vaste zin', () => {
  for (const p of pakken.values()) for (const r of p) expect(r).not.toMatch(/[{}]/);
  const s = belt('woningbrand'),
    g = s.gesprekken[0];
  doe(s, { d: 'neemop', id: g.id }, R);
  doe(s, { d: 'vraag', id: 'adres' }, R);
  for (let t = 0; t < 3; t++) stap(s, 1, R);
  const zei = g.regels.findLast((r) => r.w === 'b')!.t,
    [eigen, vast] = pakkenVoor(s, g);
  expect(opnamesVoor(s, g, zei)).toEqual([
    { pak: vast, tekst: 'Ik geef u het adres door.' },
    { pak: eigen, tekst: 'Alsjeblieft, schiet op!' },
  ]);
  expect(opnamesVoor(s, g, 'Dit zegt deze beller nooit.')).toBeNull();
});

test('wat een eenheid vertelt over een melding staat ook op de lijst', () => {
  const s = belt('valtrap'),
    m = MELDINGEN.find((x) => x.id === 'valtrap')!,
    zaak = s.gesprekken[0].zaak;
  s.incidenten.push({ id: 'i1', zaak } as never);
  const l = opnamesPorto(s, { incident: 'i1', tekst: m.eerste } as never)!;
  expect(pakken.get(l[0].pak)!.has(l[0].tekst)).toBe(true);
  expect(opnamesPorto(s, { incident: 'i1', tekst: 'Iets anders.' } as never)).toBeNull();
});

test('het spel leest een pak zoals het opneemscript het schrijft', async () => {
  const { schrijfPak } = await import('../scripts/stemmen/neem-op.mjs'),
    { leesPak } = await import('../src/ui/opname-speler'),
    { mkdtempSync, readFileSync } = await import('node:fs'),
    { join } = await import('node:path'),
    { tmpdir } = await import('node:os'),
    pad = join(mkdtempSync(join(tmpdir(), 'pak-')), 'a.bin');
  schrijfPak(
    pad,
    new Map([
      ['Eén zin.', Buffer.from([1, 2, 3])],
      ['Nog een.', Buffer.from([4, 5])],
    ]),
  );
  const b = readFileSync(pad),
    p = leesPak(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer)!,
    [van, lang] = p.lijst['Nog een.'];
  expect([...new Uint8Array(p.data.slice(van, van + lang))]).toEqual([4, 5]);
  expect(leesPak(new TextEncoder().encode('<!doctype html>').buffer as ArrayBuffer)).toBeNull();
});

test('elk pak heeft een eigen naam en alles past op de site', () => {
  const l = allePakken();
  expect(pakken.size).toBe(l.length);
  for (const p of l) expect(p.id).toMatch(/^[\w-]+$/);
  // Cloudflare neemt gratis hooguit 20.000 bestanden; de adressen gebruiken er al duizenden.
  expect(l.length).toBeLessThan(6000);
});
