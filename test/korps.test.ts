import { afterEach, describe, expect, it } from 'vitest';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { afstandM } from '../src/spel/gebied';
import { gebruik, type Kamer } from '../src/spel/kamer';
import { melding, MELDINGEN, waarVan } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { ranglijst } from '../src/spel/account';
import {
  beurtPrijs,
  doeBeheer,
  geldstromen,
  BASIS_AANNAME,
  kortKorps,
  moetNaGarage,
  rangNaam,
  uitrukVan,
  bemanning,
  betaal,
  doeKorps,
  GRATISMENSEN,
  GRATISWAGENS,
  inzetbaar,
  inDienst,
  kamerVan,
  nieuweWagens,
  nieuwePosten,
  OPLEIDING,
  salaris,
  WAGEN,
  werkBij,
  werkgebied,
  zitOp,
  type Korps,
  type KorpsActie,
  vanMij,
  type Straat,
} from '../src/spel/korps';
import type { Vast } from '../src/spel/eenheden';
import { doe, heeftPlek, nieuwSpel, past, ritKeuze, spoedKeuze, stap, voorstel, zaakVan } from '../src/spel/sim';
import { betrouwbaar } from '../src/spel/sync';
import { schat, type Routes } from '../src/spel/route';

import { keurStraten } from '../src/worker/straten';

const T = 1_800_000_000_000,
  STARTGELD = 5000,
  R: Routes = (a, b) => schat(a, b);
const goed = (k: Korps | null, a: KorpsActie, nu = T): Korps => {
  const u = doeKorps(k, a, NL, nu, 42);
  if ('fout' in u) throw new Error(u.fout);
  return u.k!;
};
const fout = (k: Korps | null, a: KorpsActie, nu = T): string => {
  const u = doeKorps(k, a, NL, nu, 42);
  return 'fout' in u ? u.fout : '';
};
const begin = (naam: string, regio?: number): Korps => {
  const pl = NL.plaats.find((p) => p.naam === naam && (!regio || p.regio === regio))!,
    mk = NL.mk.find((m) => m.regios.includes(pl.regio))!,
    bij = (s: string) =>
      NL.post
        .filter((p) => p.soort === s && mk.regios.includes(p.regio))
        .sort((a, b) => afstandM(a.ll, pl.ll) - afstandM(b.ll, pl.ll))[0].id;
  return goed(null, { d: 'begin', mk: mk.nr, plaats: pl.nr, posten: [bij('po'), bij('br'), bij('am')] });
};
const straten = (k: Korps, n = 30): Straat[] =>
  Array.from({ length: n }, (_, i) => ({
    straat: `Proefstraat ${i}`,
    plaats: k.basis.naam,
    ll: [k.basis.ll[0] + (i % 6) * 0.006 - 0.015, k.basis.ll[1] + Math.floor(i / 6) * 0.004 - 0.01],
  }));

afterEach(() => zetRegels(null));
describe('Basispersoneel aannemen', () => {
  it('blijft beschikbaar zonder sollicitanten voor alle drie de diensten, met vaste prijzen', () => {
    let k = begin('Apeldoorn');
    k.geld = 20_000;
    k.gratis.po = k.gratis.br = k.gratis.am = 0;
    for (const [dienst, post] of [
      ['po', k.posten[0]],
      ['br', k.posten[1]],
      ['am', k.posten[2]],
    ] as const) {
      k.soll[dienst] = [];
      const n = k.mensen.length,
        geld = k.geld;
      for (let i = 0; i < 2; i++) k = goed(k, { d: 'aanname', dienst, id: BASIS_AANNAME, post });
      expect(k.mensen).toHaveLength(n + 2);
      expect(k.mensen.slice(-2).every((m) => m.d === dienst && m.spec.length === 0 && m.post === post)).toBe(true);
      expect(k.geld).toBe(geld - 2000);
    }
  });
  it('houdt de gratis aanname, geld-, post- en personeelsgrenzen en wisselende specialisten intact', () => {
    let k = begin('Apeldoorn');
    const post = k.posten[1],
      actie = { d: 'aanname', dienst: 'br', id: BASIS_AANNAME, post } as const;
    k.soll.br = [{ id: 'specialist', naam: 'Proef Medewerker', spec: 'hv' }];
    const geld = k.geld;
    k = goed(k, actie);
    expect(k.geld).toBe(geld);
    expect(k.mensen.at(-1)?.spec).toEqual([]);
    expect(k.soll.br[0].id).toBe('specialist');
    expect(fout(k, { ...actie, id: 'niet-beschikbaar' })).toContain('niet meer');
    expect(fout(k, { ...actie, post: k.posten[0] })).toContain('Kies een post');
    k.gratis.br = 0;
    expect(fout({ ...k, geld: 0 }, actie)).toBeTruthy();
    expect(
      fout({ ...k, mensen: Array.from({ length: 300 }, (_, i) => ({ ...k.mensen[0], id: `proef${i}` })) }, actie),
    ).toContain('300');
  });
});

describe('Nederland', () => {
  it('heeft alle tien meldkamers, en elke regio hoort bij precies één', () => {
    expect(NL.mk).toHaveLength(10);
    expect(NL.mk.flatMap((m) => m.regios).sort((a, b) => a - b)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
  });
  it('elke plaats en post ligt in Nederland en in een bekende regio', () => {
    for (const x of [...NL.post, ...NL.zorg, ...NL.plaats]) {
      expect(x.ll[0]).toBeGreaterThan(3.3);
      expect(x.ll[0]).toBeLessThan(7.3);
      expect(x.ll[1]).toBeGreaterThan(50.7);
      expect(x.ll[1]).toBeLessThan(53.6);
      expect(NL.regio[x.regio]).toBeTruthy();
      expect(x.naam).toBeTruthy();
    }
    expect(new Set(NL.post.map((p) => p.id)).size).toBe(NL.post.length);
  });
  it('geen plaatsen over de grens, en de kleinste dorpen staan erin', () => {
    const n = new Set(NL.plaats.map((p) => p.naam));
    for (const x of ['Uikhoven', 'De Klinge', 'Hommersum', 'Baarle-Hertog']) expect(n.has(x), x).toBe(false);
    for (const x of ['Bern', 'Den Bosch', 'Den Haag', 'Baarle-Nassau', 'Elst', 'Vlieland'])
      expect(
        NL.plaats.some((p) => p.naam.includes(x)),
        x,
      ).toBe(true);
  });
  it('elke meldkamer heeft alle soorten posten en ziekenhuizen', () => {
    for (const m of NL.mk)
      for (const s of ['po', 'br', 'am'])
        expect(
          NL.post.filter((p) => p.soort === s && m.regios.includes(p.regio)).length,
          `${m.naam} ${s}`,
        ).toBeGreaterThan(5);
  });
});
describe('straten', () => {
  const d = (straatnaam: string, woonplaatsnaam: string, lo = 4.705, la = 52.668) => ({
    straatnaam,
    woonplaatsnaam,
    centroide_ll: `POINT(${lo} ${la})`,
  });
  it('alleen echte straten van de goede plaats', () => {
    const l = [
      d('Dreef', 'Bergen (NH)'),
      d('Zeeweg', 'Bergen aan Zee'),
      d('Markt', 'Bergen op Zoom', 4.29, 51.49),
      d('Bergen op Zoom 28', 'Bergen'),
      d('Strand Bergen', 'Bergen'),
      d('Harlingen - Vlieland', 'Bergen'),
      d('Fietspad', 'Bergen'),
      d('Kerkstraat', 'Bergen', 6.1, 51.6),
      d('Hoopweg', 'Bergen'),
    ];
    expect(keurStraten(l, 'Bergen', [4.7054, 52.6686], false).map((x) => x[0])).toEqual(['Dreef', 'Hoopweg']);
    expect(keurStraten(l, 'Bergen', [4.7054, 52.6686], true).map((x) => x[0])).toEqual(['Dreef', 'Zeeweg', 'Hoopweg']);
    expect(keurStraten([d('Broekkant', 'Beers NB', 5.83, 51.72)], 'Beers', [5.8307, 51.7264], false)).toHaveLength(1);
  });
});
describe('korps', () => {
  it('begint leeg: posten zonder voertuigen en mensen', () => {
    const k = begin('Elst', 7);
    expect(k.posten).toHaveLength(3);
    expect(k.wagens).toEqual([]);
    expect(k.mensen).toEqual([]);
    expect(k.geld).toBe(STARTGELD);
    expect(k.soll.po).toHaveLength(6);
    expect(kamerVan(k, NL, straten(k), 'x')).toHaveProperty('fout');
  });
  it('een plaats of post buiten je meldkamer mag niet', () => {
    const mk = NL.mk.find((m) => m.naam === 'Limburg')!,
      pl = NL.plaats.find((p) => p.naam === 'Groningen')!;
    expect(fout(null, { d: 'begin', mk: mk.nr, plaats: pl.nr, posten: [] })).toContain('hoort niet bij');
    const k = begin('Elst', 7);
    expect(fout(k, { d: 'post', id: NL.post.find((p) => p.regio === 24)!.id })).toContain('buiten het gebied');
  });
  it('de eerste tien voertuigen en zes mensen per dienst zijn gratis, daarna betaal je', () => {
    let k = begin('Elst', 7);
    const po = k.posten.find((x) => x.startsWith('p'))!;
    for (let i = 0; i < GRATISWAGENS; i++) k = goed(k, { d: 'wagen', rol: 'NH', post: po });
    expect(k.geld).toBe(STARTGELD);
    expect(k.gratis.w).toBe(0);
    expect(fout(k, { d: 'wagen', rol: 'NH', post: po })).toContain('nodig');
    for (let i = 0; i < GRATISMENSEN; i++) k = goed(k, { d: 'aanname', dienst: 'po', id: k.soll.po[0].id, post: po });
    expect(k.geld).toBe(STARTGELD);
    const s = k.soll.po.find((x) => !x.spec)!;
    k = goed(k, { d: 'aanname', dienst: 'po', id: s.id, post: po });
    expect(k.geld).toBe(STARTGELD - 1000);
    expect(k.gratis.am).toBe(GRATISMENSEN);
    expect(inzetbaar(k)).toHaveLength(3);
    k.bouw = { [po]: { stal: 1 } }; // een nieuwe post heeft plek voor tien
    k = goed({ ...k, geld: 50_000 }, { d: 'wagen', rol: 'NH', post: po });
    expect(k.geld).toBe(50_000 - WAGEN.NH.prijs);
    k = goed(k, { d: 'verkoop', id: k.wagens[0].id });
    expect(k.geld).toBe(50_000 - WAGEN.NH.prijs);
    k = goed(k, { d: 'verkoop', id: k.wagens.at(-1)!.id });
    expect(k.geld).toBe(50_000 - WAGEN.NH.prijs / 2);
  });
  it('een brandweerwagen kan niet op een politiebureau', () => {
    const k = begin('Elst', 7);
    expect(fout(k, { d: 'wagen', rol: 'TS', post: k.posten.find((x) => x.startsWith('p'))! })).toContain(
      'niet op deze post',
    );
    expect(fout(k, { d: 'wagen', rol: 'MMT', post: k.posten.find((x) => x.startsWith('a'))! })).toContain(
      'niet op deze post',
    );
  });
  it('een opleiding kost geld en echte tijd, en daarna rijdt het voertuig', () => {
    let k = goed(begin('Zwolle'), { d: 'snel' });
    expect(k.gratis).toEqual({ w: 2, po: 0, br: 0, am: 0 });
    if (!k.wagens.some((w) => w.rol === 'HV'))
      k = goed(k, { d: 'wagen', rol: 'HV', post: k.posten.find((x) => x.startsWith('b'))! });
    for (const m of k.mensen) m.spec = [];
    const br = k.posten.find((x) => x.startsWith('b'))!,
      hv = k.wagens.find((w) => w.rol === 'HV')!;
    expect(bemanning(k).get(hv.id)!.mist).toContain('technische hulpverlening');
    const m = k.mensen.find((x) => x.d === 'br')!;
    zetRegels({ ...STANDAARDREGELS, plus: { externAan: 0 } });
    expect(fout(k, { d: 'les', ids: [m.id], spec: 'hv' })).toContain('opleidingscentrum');
    zetRegels(null);
    k.scholen = { br: true };
    k = goed(k, { d: 'les', ids: [m.id], spec: 'hv' });
    expect(k.geld).toBe(STARTGELD - OPLEIDING.hv.prijs);
    expect(k.mensen.find((x) => x.id === m.id)!.les!.school).toContain('Eigen opleidingscentrum');
    expect(fout(k, { d: 'les', ids: [m.id], spec: 'hv' })).toBeTruthy();
    expect(fout(k, { d: 'les', ids: [k.mensen.find((x) => x.d === 'po')!.id], spec: 'hv' })).toBeTruthy();
    expect(werkBij(k, T + 60_000).mensen.find((x) => x.id === m.id)!.les).toBeTruthy();
    const later = werkBij(k, T + OPLEIDING.hv.duur * 1000 + 1);
    expect(later.mensen.find((x) => x.id === m.id)!.spec).toEqual(['hv']);
    expect(bemanning(later).get(hv.id)!.mist).toBe('');
    expect(br).toBeTruthy();
  });
  it('je kiest zelf wie waar rijdt: vaste plek, wisselen, reserve en weer vanzelf', () => {
    // Met precies twee plekken is een noodhulpwagen vol. Hoeveel er kunnen, stelt het beheer in.
    zetRegels({ ...STANDAARDREGELS, plus: { plekNH: 2 } });
    let k = goed(begin('Elst', 7), { d: 'snel' });
    const nh = k.wagens.filter((w) => w.rol === 'NH'),
      op = (id: string) =>
        bemanning(k)
          .get(id)!
          .mensen.map((m) => m.id)
          .sort(),
      [a, b] = nh,
      x = op(a.id)[0],
      x2 = op(a.id)[1],
      y = op(b.id)[0],
      y2 = op(b.id)[1];
    expect(fout(k, { d: 'plaats', id: y, wagen: a.id })).toContain('zit vol');
    k = goed(k, { d: 'plaats', id: y, wagen: a.id, voor: x });
    expect(op(a.id)).toEqual([x2, y].sort());
    expect(op(b.id)).toEqual([x, y2].sort());
    expect(inzetbaar(k).filter((w) => w.rol === 'NH')).toHaveLength(nh.length);
    k = goed(k, { d: 'plaats', id: y, wagen: '-' });
    expect(inzetbaar(k).filter((w) => w.rol === 'NH')).toHaveLength(nh.length - 1);
    expect([...bemanning(k).values()].some((q) => q.mensen.some((m) => m.id === y))).toBe(false);
    expect(op(a.id)).toContain(x2);
    k = goed(k, { d: 'plaats', id: y, wagen: '' });
    expect(inzetbaar(k).filter((w) => w.rol === 'NH')).toHaveLength(nh.length);
    k = goed(k, { d: 'plaats', id: y, wagen: '-' });
    for (const m of k.mensen.filter((q) => q.d === 'po' && q.id !== x2))
      k = goed(k, { d: 'plaats', id: m.id, wagen: '-' });
    expect(bemanning(k).get(a.id)!.mist).toBe('Nog 1 persoon nodig');
    expect(zitOp(k, a).map((m) => m.id)).toEqual([x2]);
    const br = k.mensen.find((m) => m.d === 'br')!;
    expect(fout(k, { d: 'plaats', id: br.id, wagen: a.id })).toContain('andere dienst');
    expect(fout(k, { d: 'plaats', id: 'weg', wagen: a.id })).toBeTruthy();
    k = goed(k, { d: 'verkoop', id: a.id });
    expect(k.mensen.some((m) => m.wagen === a.id)).toBe(false);
  });
  it('een voertuig verhuist met zijn bemanning naar een andere post, ook tijdens een dienst', () => {
    let k = goed(begin('Elst', 7), { d: 'snel' });
    const po = NL.post
        .filter((p) => p.soort === 'po' && NL.mk[k.mk].regios.includes(p.regio) && !k.posten.includes(p.id))
        .sort((x, y) => afstandM(x.ll, k.basis.ll) - afstandM(y.ll, k.basis.ll))[2],
      w = k.wagens.find((x) => x.rol === 'NH')!,
      oud = w.post,
      kamer = kamerVan({ ...k }, NL, straten(k), 'korps_x') as Kamer,
      s = nieuwSpel({ duur: 7200, drukte: 'rustig', begin: 13 * 3600, kamer }, 3),
      wie = bemanning(k)
        .get(w.id)!
        .mensen.map((m) => m.id)
        .sort();
    k = goed({ ...k, geld: 50_000 }, { d: 'post', id: po.id });
    k = goed(k, { d: 'zet', wat: 'wagen', id: w.id, post: po.id });
    // Hij rijdt er eerst heen, en is daarna met dezelfde ploeg weer inzetbaar.
    expect(bemanning(k).get(w.id)).toMatchObject({ mensen: [], mist: 'Rijdt naar de nieuwe post' });
    k = werkBij(k, k.wagens.find((x) => x.id === w.id)!.reis!.klaar);
    expect(
      bemanning(k)
        .get(w.id)!
        .mensen.map((m) => m.id)
        .sort(),
    ).toEqual(wie);
    expect(k.mensen.filter((m) => wie.includes(m.id)).every((m) => m.post === po.id)).toBe(true);
    expect(nieuweWagens(k, kamer)).toEqual([]);
    doe(s, { d: 'stal', id: w.id, post: po.id, naam: 'Noodhulp elders' }, R);
    expect(s.kamer!.eenheden.find((v) => v.id === w.id)!.thuis).toBe(oud);
    doe(s, { d: 'erbij', eenheden: [], plekken: nieuwePosten(k, NL, s.kamer!) }, R);
    doe(s, { d: 'stal', id: w.id, post: po.id, naam: 'Noodhulp elders' }, R);
    s.rooster = [];
    s.gepland = 1e9;
    const e = s.eenheden.find((v) => v.id === w.id)!;
    expect(e.rit?.naar).toBe(po.id);
    for (let t = 0; t < 5400 && e.rit; t++) stap(s, 1, R);
    expect(e.plek).toBe(po.id);
  });
  it('sollicitanten zijn overal hetzelfde en wisselen elke drie uur', () => {
    const k = begin('Elst', 7),
      a = werkBij(k, T + 4 * 3600_000),
      b = werkBij(k, T + 4 * 3600_000);
    expect(a.soll).toEqual(b.soll);
    expect(a.soll).not.toEqual(k.soll);
    const veel = Array.from({ length: 80 }, (_, i) => werkBij(k, T + i * 4 * 3600_000).soll.po).flat();
    expect(veel.some((x) => x.spec)).toBe(true);
    expect(veel.some((x) => !x.spec)).toBe(true);
  });
  it('beter werk levert meer salaris op, en elke melding telt één keer', () => {
    for (const m of MELDINGEN) {
      expect(salaris(m.id, 9)).toBeGreaterThan(salaris(m.id, 6));
      expect(salaris(m.id, 6)).toBeGreaterThan(salaris(m.id, 3));
      expect(salaris(m.id, 3)).toBeGreaterThan(0);
      expect(salaris(m.id, 2.9)).toBe(0);
    }
    expect(salaris('bestaat-niet', 9)).toBe(0);
    expect(salaris('hart', 99)).toBe(0);
    const k = begin('Elst', 7),
      a = betaal(
        k,
        'd1',
        0,
        [
          { m: 'hart', c: 8 },
          { m: 'valtrap', c: 6 },
        ],
        T,
      );
    expect(a.erbij).toBe(salaris('hart', 8) + salaris('valtrap', 6));
    expect(a.k.geld).toBe(STARTGELD + a.erbij);
    const b = betaal(
      a.k,
      'd1',
      0,
      [
        { m: 'hart', c: 8 },
        { m: 'valtrap', c: 6 },
        { m: 'kat', c: 10 },
      ],
      T,
    );
    expect(b.erbij).toBe(salaris('kat', 10));
    expect(b.n).toBe(3);
    expect(betaal(b.k, 'd1', 1, [{ m: 'hart', c: 10 }], T).erbij).toBe(0);
  });
  it('overal in Nederland kun je beginnen, met genoeg zorg in de buurt', () => {
    for (const naam of [
      'Den Helder',
      'Maastricht',
      'Middelburg',
      'Groningen',
      'Winterswijk',
      'Oost-Vlieland',
      'Amsterdam',
      'Lelystad',
      'Den Haag',
      'Eindhoven',
      'Hoek van Holland',
    ]) {
      if (!NL.plaats.some((p) => p.naam === naam)) throw new Error(naam);
      const k = goed(begin(naam), { d: 'snel' }),
        q = kamerVan(k, NL, straten(k), 'korps_x');
      if ('fout' in q) throw new Error(`${naam}: ${q.fout}`);
      expect(betrouwbaar(nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: q }, 1)), naam).toBe(true);
      expect(q.plekken.filter((p) => p.soort === 'ziekenhuis').length, naam).toBeGreaterThan(3);
      expect(q.eenheden.length, naam).toBeGreaterThanOrEqual(7);
      expect(
        Object.values(q.bedden).some((b) => b.TRAUMA),
        naam,
      ).toBe(true);
      expect(new Set(q.plekken.map((p) => p.id)).size).toBe(q.plekken.length);
      expect(werkgebied(k, NL).length, naam).toBeGreaterThan(0);
    }
  });
  it('een voertuig dat je tijdens de dienst koopt, doet meteen mee', () => {
    let k = goed(begin('Elst', 7), { d: 'snel' });
    const q = kamerVan(k, NL, straten(k), 'korps_x');
    if ('fout' in q) throw new Error(q.fout);
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: q }, 5);
    for (let t = 0; t < 60; t++) stap(s, 1, R);
    expect(nieuweWagens(k, s.kamer!)).toEqual([]);
    k = { ...k, geld: 90_000 };
    const po = k.posten.find((x) => x.startsWith('p'))!;
    k = goed(k, { d: 'wagen', rol: 'NH', post: po });
    expect(nieuweWagens(k, s.kamer!), 'zonder mensen').toEqual([]);
    for (let i = 0; i < 2; i++)
      k = goed(k, { d: 'aanname', dienst: 'po', id: k.soll.po.find((x) => !x.spec)!.id, post: po });
    const nieuw = NL.post.find((p) => p.soort === 'am' && p.regio === 7 && !k.posten.includes(p.id))!;
    k = goed(k, { d: 'post', id: nieuw.id });
    k = goed(k, { d: 'wagen', rol: 'AMB', post: nieuw.id });
    for (let i = 0; i < 2; i++)
      k = goed(k, { d: 'aanname', dienst: 'am', id: k.soll.am.find((x) => !x.spec)!.id, post: nieuw.id });
    const w = nieuweWagens(k, s.kamer!);
    expect(w.map((x) => x.rol).sort()).toEqual(['AMB', 'NH']);
    const n = s.eenheden.length;
    doe(s, { d: 'erbij', eenheden: inDienst(w, NL, k), plekken: nieuwePosten(k, NL, s.kamer!) }, R);
    expect(s.eenheden).toHaveLength(n + 2);
    expect(s.eenheden.at(-1)!.status).toMatch(/OP|VR/);
    expect(nieuweWagens(k, s.kamer!)).toEqual([]);
    doe(s, { d: 'erbij', eenheden: inDienst(w, NL, k), plekken: [] }, R);
    expect(s.eenheden).toHaveLength(n + 2);
    for (let t = 0; t < 600; t++) stap(s, 1, R);
    gebruik();
  });
  it('het voorstel kiest een voertuig dat je wel hebt', () => {
    const k = goed(begin('Elst', 7), { d: 'snel' }),
      q = kamerVan(k, NL, straten(k), 'korps_x');
    if ('fout' in q) throw new Error(q.fout);
    expect(q.eenheden.some((e) => e.rol === 'ZA')).toBe(false);
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: q }, 5);
    s.rooster = [{ t: 0, m: 'huisarts', w: 3 }];
    stap(s, 1, R);
    stap(s, 1, R);
    const g = s.gesprekken.find((x) => x.status === 'belt')!;
    doe(s, { d: 'neemop', id: g.id }, R);
    const w = waarVan(melding('huisarts'), 3);
    doe(s, { d: 'voor', veld: { soort: 'vervoer', plek: w.plek, prio: 1 } }, R);
    expect(ritKeuze(s, g)).toBeNull();
    for (const v of ['waarheen', 'hoelaat']) doe(s, { d: 'vraag', id: v }, R);
    for (let t = 0; t < 30; t++) stap(s, 1, R);
    const r = ritKeuze(s, g)!;
    expect(q.bedden[r.naar!].SEH).toBeGreaterThan(0);
    expect(r.op).toBeLessThan(60);
    expect(spoedKeuze(s, g)).toBe(true);
    doe(s, { d: 'maak' }, R);
    const i = s.incidenten[0];
    for (const [so, rol] of [
      ['vervoer', 'AMB'],
      ['huisarts', 'AMB'],
      ['verkeer', 'NH'],
    ] as const) {
      doe(s, { d: 'form', incident: i.id, veld: { soort: so } }, R);
      const l = voorstel(s, i, R);
      expect(l.length, so).toBeGreaterThan(0);
      expect(
        l.map((e) => q.eenheden.find((x) => x.id === e)!.rol),
        so,
      ).toContain(rol);
    }
    gebruik();
  });
  it('wie de telefoon laat gaan, verdient niets', () => {
    const k = goed(begin('Elst', 7), { d: 'snel' }),
      q = kamerVan(k, NL, straten(k), 'korps_x');
    if ('fout' in q) throw new Error(q.fout);
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: q }, 5);
    for (let t = 0; t < 9000 && !s.afgelopen; t++) stap(s, 1, R);
    expect(s.cijfers.length).toBeGreaterThan(5);
    expect(s.cijfers.reduce((a, c) => a + salaris(s.zaken[c.zaak].m, c.cijfer), 0)).toBe(0);
    gebruik();
  });
  it('een dienst met een klein korps geeft alleen meldingen die je aankunt', () => {
    const k = goed(begin('Elst', 7), { d: 'snel' }),
      q = kamerVan(k, NL, straten(k), 'korps_x');
    if ('fout' in q) throw new Error(q.fout);
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', kamer: q }, 77),
      rollen = q.eenheden.map((e) => e.rol);
    for (let t = 0; t < 9000 && !s.afgelopen; t++) {
      stap(s, 1, R);
      const b = s.gesprekken.find((g) => g.status === 'belt');
      if (b && t % 7 === 0) doe(s, { d: 'neemop', id: b.id }, R);
      if (t % 40 === 0) doe(s, { d: 'ophangen' }, R);
    }
    const ids = new Set(Object.values(s.zaken).map((z) => z.m));
    expect(ids.size).toBeGreaterThan(4);
    for (const m of ids)
      for (const n of melding(m).nodig)
        expect(rollen.filter((r) => n.rol.includes(r)).length, m).toBeGreaterThanOrEqual(n.n);
    gebruik();
  });
});
describe('een melding van het beheer', () => {
  it('komt ook binnen bij een klein korps dat niet alle voertuigen heeft', () => {
    const k = goed(begin('Elst', 7), { d: 'snel' }),
      kam = kamerVan(k, NL, straten(k), 'korps_x');
    if ('fout' in kam) throw new Error(kam.fout);
    let mist = 0;
    for (const m of MELDINGEN) {
      const s = nieuwSpel({ duur: 1e9, drukte: 'rustig', kamer: kam }, 5);
      s.rooster = [];
      s.gepland = 1e9;
      doe(s, { d: 'stil', aan: true }, R);
      doe(s, { d: 'extra', m: m.id, w: 0 }, R);
      expect(Object.keys(s.zaken).length, m.id).toBe(heeftPlek(m) ? 1 : 0);
      if (heeftPlek(m) && !past(m)) mist++;
    }
    expect(mist).toBeGreaterThan(5);
    gebruik();
  }, 60_000);
});
describe('ervaring, onderhoud en ranglijst', () => {
  const vol = (): Korps => goed(begin('Elst', 7), { d: 'snel' }),
    werk = (k: Korps, n: number, ids: string[], d = 'dx'): Korps => {
      let q = k;
      for (let i = 0; i < n; i++) q = betaal(q, d, i, [{ m: 'hart', c: 8, e: ids }], T).k;
      return q;
    };
  it('wie rijdt, wordt ervaren, en zijn voertuig slijt', () => {
    const k = vol(),
      w = k.wagens.find((x) => x.rol === 'AMB')!,
      ploeg = bemanning(k)
        .get(w.id)!
        .mensen.map((m) => m.id),
      ander = k.wagens.find((x) => x.rol === 'NH')!;
    const u = werk(k, 6, [w.id, 'BESTAAT-NIET']);
    const m = u.mensen.filter((x) => ploeg.includes(x.id));
    expect(m.every((x) => x.xp === 48)).toBe(true);
    expect(rangNaam(m[0])).toBe('Medewerker');
    expect(u.wagens.find((x) => x.id === w.id)!.slijt).toBe(18);
    expect(u.wagens.find((x) => x.id === ander.id)!.slijt).toBeUndefined();
    expect(u.mensen.filter((x) => x.xp).length).toBe(ploeg.length);
    expect(uitrukVan(w, m)).toBeLessThan(WAGEN.AMB.uitruk);
    expect(uitrukVan({ ...w, slijt: 80 }, [])).toBeGreaterThan(WAGEN.AMB.uitruk);
  });
  it('een slecht cijfer levert geen ervaring en geen slijtage op', () => {
    const k = vol(),
      id = k.wagens[0].id,
      u = betaal(k, 'dy', 0, [{ m: 'hart', c: 1, e: [id] }], T).k;
    expect(u.wagens[0].slijt).toBeUndefined();
    expect(u.mensen.some((m) => m.xp)).toBe(false);
  });
  it('onderhoud kost geld en maakt het voertuig weer goed', () => {
    let k = werk(vol(), 25, [vol().wagens[0].id]);
    const w = k.wagens[0];
    expect(w.slijt).toBe(75);
    expect(moetNaGarage(k)).toHaveLength(1);
    const prijs = beurtPrijs(w, k, T),
      geld = k.geld;
    k = goed(k, { d: 'beurt', ids: [w.id] });
    expect(k.geld).toBe(geld - prijs);
    expect(k.wagens[0].slijt).toBeUndefined();
    expect(doeKorps(k, { d: 'beurt', ids: [w.id] }, NL, T)).toHaveProperty('fout');
  });
  it('onderhoud van meerdere voertuigen vereist het volledige getoonde bedrag', () => {
    const k = vol();
    const wagens = k.wagens.slice(0, 2);
    for (const w of wagens) w.slijt = 80;
    const som = wagens.reduce((n, w) => n + beurtPrijs(w, k, T), 0);
    const ids = wagens.map((w) => w.id);
    k.geld = som - 1;
    const voor = structuredClone(k);
    expect(fout(k, { d: 'beurt', ids })).toContain('nodig');
    expect(k).toEqual(voor);
    k.geld = som;
    const klaar = goed(k, { d: 'beurt', ids: [...ids, ids[0]] });
    expect(klaar.geld).toBe(0);
    expect(klaar.wagens.filter((w) => ids.includes(w.id)).every((w) => !w.slijt)).toBe(true);
    expect(klaar.boek[0].b).toBe(-som);
    expect(klaar.boek[0].wat).toBe('Onderhoud, 2 voertuigen');
    expect(fout(klaar, { d: 'beurt', ids })).toContain('geen onderhoud');
  });
  it('automatisch onderhoud blijft betaalbare voertuigen afzonderlijk onderhouden', () => {
    const k = vol();
    for (const w of k.wagens) w.slijt = 80;
    k.geld = beurtPrijs(k.wagens[0], k, T);
    const klaar = goed(k, { d: 'auto', aan: true });
    expect(klaar.geld).toBe(0);
    expect(klaar.wagens[0].slijt).toBeUndefined();
    expect(klaar.wagens.slice(1).every((w) => w.slijt === 80)).toBe(true);
  });
  it('onderhoud kan vanzelf, en gaat nooit onder nul', () => {
    let k = goed(vol(), { d: 'auto', aan: true });
    k = werk(k, 30, [k.wagens[0].id]);
    expect(k.wagens[0].slijt ?? 0).toBeLessThan(30);
    expect(k.boek.some((x) => x.wat.startsWith('Onderhoud'))).toBe(true);
    const arm = { ...k, geld: 10, wagens: k.wagens.map((w) => ({ ...w, slijt: 90 })) };
    expect(goed(arm, { d: 'auto', aan: true }).geld).toBe(10);
  });
  it('hoort onderhoud vanzelf niet bij je account, dan wacht het voertuig tot je hem zelf stuurt', () => {
    let k = goed(vol(), { d: 'auto', aan: true });
    const id = k.wagens[0].id;
    for (let i = 0; i < 30; i++) k = betaal(k, 'dx', i, [{ m: 'hart', c: 8, e: [id] }], T, false).k;
    expect(k.wagens[0].slijt).toBe(90);
    expect(k.auto).toBe(true);
    expect(betaal(k, 'dx', 30, [{ m: 'hart', c: 8, e: [id] }], T).k.wagens[0].slijt ?? 0).toBeLessThan(10);
  });
  it('een verwaarloosd voertuig kan stilvallen, en is er een kwartier later weer', () => {
    const k = vol(),
      q = kamerVan({ ...k, wagens: k.wagens.map((w) => ({ ...w, slijt: 100 })) }, NL, straten(k), 'korps_x');
    if ('fout' in q) throw new Error(q.fout);
    expect(q.eenheden[0].pech).toBeGreaterThan(0);
    let stil = 0;
    for (let z = 1; z < 40 && !stil; z++) {
      const s = nieuwSpel({ duur: 1e6, drukte: 'rustig', kamer: q, opties: { pager: false, spraak: false } }, z);
      s.rooster = [{ t: 1, m: 'hart', w: 0 }];
      s.gepland = 1e9;
      for (let t = 0; t < 4; t++) stap(s, 1, R);
      doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
      const { w } = zaakVan(s, s.gesprekken[0].zaak);
      doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: 'hart', prio: 1 } }, R);
      doe(s, { d: 'maak' }, R);
      doe(s, { d: 'voorstel', incident: s.incidenten[0].id }, R);
      doe(s, { d: 'alarmeer', incident: s.incidenten[0].id }, R);
      for (let t = 0; t < 900; t++) stap(s, 1, R);
      const e = s.eenheden.find((x) => x.stuk);
      if (!e) continue;
      stil++;
      expect(e.status).toBe('BD');
      expect(s.porto.some((p) => p.eenheid === e.id && p.tekst.includes('pech') && p.rol)).toBe(true);
      expect(s.incidenten[0].eenheden).not.toContain(e.id);
      for (let t = 0; t < 1000; t++) stap(s, 1, R);
      expect(e.stuk).toBeUndefined();
      expect(['OP', 'VR']).toContain(e.status);
      doe(s, { d: 'heel', ids: q.eenheden.map((x) => x.id) }, R);
      expect(s.kamer!.eenheden.some((x) => x.pech)).toBe(false);
    }
    expect(stil).toBe(1);
    gebruik();
  });
  it('de ranglijst telt per week en laat weg wie niet wil', () => {
    const mk = (naam: string, b: number, o: object = {}) => ({
        sleutel: naam.toLowerCase(),
        naam,
        gemaakt: 0,
        gezien: T,
        n: 5,
        gem: 7,
        dicht: false,
        korps: { ...kortKorps(werk(vol(), b, [])) },
        ...o,
      }),
      l = [
        mk('Bas', 3),
        mk('Emiel', 5),
        mk('Stil', 9, { stil: true }),
        mk('Dicht', 9, { dicht: true }),
        mk('Nieuw', 1, { n: 1, gem: 9 }),
      ],
      r = ranglijst(l, 'bas', T);
    expect(r.lijst.week.map((x) => x.naam)).toEqual(['Emiel', 'Bas', 'Nieuw']);
    expect(r.ik.week).toBe(2);
    expect(r.lijst.cijfer.map((x) => x.naam)).toEqual(['Bas', 'Emiel']);
    expect(ranglijst(l, 'bas', T + 8 * 86_400_000).lijst.week).toEqual([]);
    expect(ranglijst(l, 'bas', T + 8 * 86_400_000).lijst.altijd).toHaveLength(3);
    expect(JSON.stringify(r)).not.toContain('sleutel');
  });
});

describe('samen spelen met een ander korps', () => {
  it('ervaring en slijtage zijn alleen voor je eigen voertuigen', () => {
    const e = (id: string, leen = false) => ({ id, ...(leen ? { leen: 'Buur' } : {}) }) as unknown as Vast,
      kamer = { id: 'korps_abc_4', eenheden: [e('PO 08-01'), e('TS 08-31'), e('AM 99-01', true)] },
      ids = ['PO 08-01', 'TS 08-31', 'AM 99-01'];
    expect(vanMij({ kamer: 'korps_abc_4' }, kamer, ids)).toEqual(['PO 08-01', 'TS 08-31']);
    expect(vanMij({ kamer: 'korps_abc_5' }, kamer, ids)).toHaveLength(2);
    expect(vanMij({ kamer: 'korps_xyz_4' }, kamer, ids)).toEqual([]);
    expect(vanMij({ kamer: '' }, kamer, ids)).toEqual([]);
    expect(vanMij(null, kamer, ids)).toEqual([]);
    expect(vanMij({ kamer: 'korps_abc_4' }, undefined, ids)).toEqual([]);
  });
});

describe('P3 cumulatieve geldstromen', () => {
  it('bewaart inkomsten en uitgaven na meer dan zestig boekingen en herladen', () => {
    let k = begin('Apeldoorn');
    const start = k.geld;
    for (let i = 0; i < 80; i++) {
      const u = doeBeheer(k, { d: 'geld', b: i % 2 ? -25 : 100, reden: 'Testboeking' }, NL, T + i);
      if ('fout' in u || !u.k) throw new Error('Testboeking mislukt');
      k = JSON.parse(JSON.stringify(u.k)) as Korps;
    }
    expect(k.boek).toHaveLength(60);
    expect(k.geld).toBe(start + 3000);
    expect(geldstromen(k, T + 80)).toMatchObject({ inkomsten: 4000, uitgaven: 1000, volledig: true });
  });
  it('migreert oude historie precies eenmaal en blijft onvolledigheid vermelden', () => {
    const k = begin('Apeldoorn');
    delete k.geldstromen;
    k.boek = [
      { t: T - 10, wat: 'Oud inkomen', b: 200 },
      { t: T - 20, wat: 'Oude aankoop', b: -50 },
    ];
    expect(geldstromen(k, T)).toEqual({ inkomsten: 200, uitgaven: 50, vanaf: T - 20, volledig: false });
    expect(k.geldstromen).toBeUndefined();
    const u = doeBeheer(k, { d: 'geld', b: 100, reden: 'Nieuwe boeking' }, NL, T);
    if ('fout' in u || !u.k) throw new Error('Testboeking mislukt');
    expect(geldstromen(u.k, T)).toEqual({ inkomsten: 300, uitgaven: 50, vanaf: T - 20, volledig: false });
    expect(geldstromen(werkBij(u.k, T + 1), T + 1)).toEqual(u.k.geldstromen);
    expect(k.geldstromen).toBeUndefined();
  });
  it('telt samengevoegde salarisboekingen eenmaal en betaalt een herhaling niet', () => {
    let k = begin('Apeldoorn');
    const a = betaal(k, 'geldstroom-test', 0, [{ m: 'hart', c: 8 }], T);
    const b = betaal(a.k, 'geldstroom-test', 1, [{ m: 'hart', c: 9 }], T + 1);
    expect(b.k.boek).toHaveLength(1);
    expect(b.k.boek[0].b).toBe(a.erbij + b.erbij);
    expect(geldstromen(b.k, T).inkomsten).toBe(a.erbij + b.erbij);
    k = betaal(
      b.k,
      'geldstroom-test',
      0,
      [
        { m: 'hart', c: 8 },
        { m: 'hart', c: 9 },
      ],
      T + 2,
    ).k;
    expect(k.geld).toBe(b.k.geld);
    expect(k.geldstromen).toEqual(b.k.geldstromen);
  });
});
