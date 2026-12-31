import { expect, test, vi } from 'vitest';
const gehoord = vi.hoisted(() => ({ berichten: [] as [string, { pak: string; tekst: string }[]][] }));
/** Luistert mee met alles wat een eenheid zegt. */
vi.mock('../src/spel/sim/porto', async (echt) => {
  const m = await echt<typeof import('../src/spel/sim/porto')>();
  return {
    ...m,
    bezorg: (s: Spel) => {
      const al = new Set(s.porto.map((p) => p.id));
      m.bezorg(s);
      for (const p of s.porto)
        if (p.van === 'e' && !al.has(p.id)) gehoord.berichten.push([p.tekst, opnamesPorto(s, p)]);
    },
  };
});
import { MELDINGEN } from '../src/spel/meldingen';
import { allePakken, opnamesPorto, opnamesVoor, pakkenVoor } from '../src/spel/opname';
import { adresKeuzes, doe, gesprekNu, nieuwSpel, stap, type Spel } from '../src/spel/sim';
import { losseZinnen, portoPakVan, portoZin } from '../src/spel/opname-porto';
import { proefbaar, proefId } from '../src/spel/proef';
import { BUITENVRAGEN, INFOS } from '../src/spel/instantie';
import { eigenTekst, geefInfo, noteert, vraagBuiten } from '../src/spel/sim/buiten';
import { externBij, EXTERNEN } from '../src/spel/zorg';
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

test('alles wat een eenheid zegt, bestaat uit opnames', () => {
  let berichten = 0;
  const mis: string[] = [],
    rest: string[] = [];
  for (const m of MELDINGEN.filter(proefbaar).filter((_, i) => i % 12 === 0)) proefId(m.id);
  for (const [tekst, l] of gehoord.berichten) {
    berichten++;
    if (!l.length || l.some((x) => !pakken.get(x.pak)?.has(x.tekst))) mis.push(tekst);
    if (l.some((x) => /in het scherm/.test(x.tekst))) rest.push(tekst);
  }
  expect(berichten).toBeGreaterThan(100);
  expect(mis).toEqual([]);
  // Dit zijn zinnen die nog niet op de lijst in `opname-porto.ts` staan.
  expect(rest).toEqual([]);
});

test('een vraag om hulp noemt elk voertuig, en een tijd blijft een tijd', () => {
  expect(portoZin('Wij hebben hier nog een tankautospuit, 2 keer een ambulance en politie nodig.')).toEqual([
    'Graag een tankautospuit.',
    'En 2 keer een ambulance.',
    'En politie.',
  ]);
  expect(portoZin('Wij rijden nog 7 minuten.')).toEqual(['Wij zijn onderweg.', 'Nog ongeveer 7 minuten.']);
  expect(portoZin('Begrepen, Rijnstate.')).toEqual(['Begrepen.']);
  for (const [pak, l] of losseZinnen()) for (const x of l) expect(portoPakVan(x), x).toBe(pak);
});

test('elke instantie heeft voor elk gesprek opnames', () => {
  for (const x of EXTERNEN) {
    const m = MELDINGEN.find((q) => externBij(q).includes(x))!,
      t = belt(m.id),
      g = t.gesprekken[0];
    doe(t, { d: 'neemop', id: g.id }, R);
    for (const v of ['adres', 'plaats', ...m.sleutel]) {
      doe(t, { d: 'vraag', id: v }, R);
      for (let n = 0; n < 3; n++) stap(t, 1, R);
    }
    const k = adresKeuzes(t, g)[0];
    doe(t, { d: 'voor', veld: { plek: k.plek, nr: k.nr, soort: m.soort[0], prio: m.prio } }, R);
    doe(t, { d: 'maak' }, R);
    doe(t, { d: 'ophangen' }, R);
    doe(t, { d: 'bel', wie: x, incident: t.incidenten[0].id }, R);
    const b = gesprekNu(t)!;
    for (const v of BUITENVRAGEN) vraagBuiten(t, b, v);
    for (const w of INFOS) geefInfo(t, b, [w], '');
    for (const v of BUITENVRAGEN) vraagBuiten(t, b, v);
    for (const w of ['hallo', 'dank u', 'geen idee', 'De lucht is blauw vandaag, toch wel mooi?']) {
      eigenTekst(t, b, w, '');
      if (b.bezig) noteert(t, b);
    }
    const zei = b.regels.filter((r) => r.w === 'b');
    expect(zei.length).toBeGreaterThan(8);
    for (const r of zei) {
      const l = opnamesVoor(t, b, r.t);
      expect(
        l?.every((q) => pakken.get(q.pak)?.has(q.tekst)),
        `${x}: ${r.t}`,
      ).toBe(true);
    }
  }
});

test('het spel leest een pak zoals het opneemscript het schrijft', async () => {
  const { schrijfPak, leesPak: leesTerug } = await import('../scripts/stemmen/neem-op.mjs'),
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
    'stem-a',
  );
  expect(leesTerug(pad, 'stem-a').size).toBe(2);
  // Met een andere stem moet alles opnieuw.
  expect(leesTerug(pad, 'stem-b').size).toBe(0);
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
