import { afterEach, describe, expect, it } from 'vitest';
import { MELDINGEN } from '../src/spel/meldingen';
import { afstandM } from '../src/spel/gebied';
import {
  betaal,
  cadeaus,
  doeBeheer,
  doeKorps,
  GEWOON,
  inzetbaar,
  inruil,
  kortKorps,
  lesDuur,
  lesPrijs,
  mensPrijs,
  OPLEIDING,
  postPrijs,
  salaris,
  wagenPrijs,
  WAGEN,
  type Korps,
} from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import {
  doeRegels,
  metPosten,
  openbaar,
  STANDAARDREGELS,
  zetRegels,
  type Actie,
  type BeheerActie,
  type RegelActie,
  type Regels,
} from '../src/spel/regels';

const T = 1_800_000_000_000,
  U = 3600_000,
  prijzen = { mens: 1000, start: 5000, loon: 100, lestijd: 100 };
const goed = (r: Regels, a: RegelActie, id = 'abcd1234', nu = T): Regels => {
  const u = doeRegels(r, a, NL, GEWOON, nu, id);
  if ('fout' in u) throw new Error(u.fout);
  return u.r;
};
const fout = (a: unknown, r = STANDAARDREGELS): string => {
  const u = doeRegels(r, a as RegelActie, NL, GEWOON, T, 'x');
  return 'fout' in u ? u.fout : '';
};
const korps = (nl = NL): Korps => {
  const pl = nl.plaats.find((p) => p.naam === 'Elst' && p.regio === 7)!,
    mk = nl.mk.find((m) => m.regios.includes(7))!,
    bij = (s: string) =>
      nl.post
        .filter((p) => p.soort === s && mk.regios.includes(p.regio))
        .sort((a, b) => afstandM(a.ll, pl.ll) - afstandM(b.ll, pl.ll))[0].id,
    u = doeKorps(null, { d: 'begin', mk: mk.nr, plaats: pl.nr, posten: [bij('po'), bij('br'), bij('am')] }, nl, T, 42);
  if ('fout' in u) throw new Error(u.fout);
  const v = doeKorps(u.k, { d: 'snel' }, nl, T);
  if ('fout' in v) throw new Error(v.fout);
  return v.k!;
};
const doe = (k: Korps, a: BeheerActie): { k: Korps; wat: string } => {
  const u = doeBeheer(k, a, NL, T);
  if ('fout' in u) throw new Error(u.fout);
  return u as { k: Korps; wat: string };
};
const actie = (a: Partial<Actie>): RegelActie => ({ d: 'actie', actie: { naam: 'Proef', van: T, tot: T + U, ...a } });
afterEach(() => zetRegels(null));

describe('regels van de beheerder', () => {
  it('prijzen, salaris en lestijd gelden meteen, en alleen wat afwijkt wordt bewaard', () => {
    const r = goed(STANDAARDREGELS, {
      d: 'prijzen',
      ...prijzen,
      wagen: { ...GEWOON.wagen, TS: 9000 },
      post: { po: 1 },
      les: { hv: 0 },
      mens: 500,
      start: 77,
      loon: 200,
      lestijd: 50,
    });
    expect(r.wagen).toEqual({ TS: 9000 });
    expect(r.post).toEqual({ po: 1 });
    expect(r.les).toEqual({ hv: 0 });
    const k = { ...korps(), gratis: { w: 0, po: 0, br: 0, am: 0 } },
      loon = salaris('hart', 8, T);
    zetRegels(r);
    expect(wagenPrijs(k, 'TS', T)).toBe(9000);
    expect(wagenPrijs(k, 'NH', T)).toBe(WAGEN.NH.prijs);
    expect(postPrijs('po', T)).toBe(1);
    expect(lesPrijs('hv', T)).toBe(0);
    expect(mensPrijs(k, 'po', { id: 'a', naam: 'b' }, T)).toBe(500);
    expect(salaris('hart', 8, T)).toBe(loon * 2);
    expect(lesDuur('hv', T)).toBe(OPLEIDING.hv.duur / 2);
    expect(korps().geld).toBe(77);
    expect(goed(r, { d: 'prijzen', ...prijzen }).wagen).toEqual({});
  });
  it('een verkeerde prioriteit kost het salaris dat het beheer instelt', () => {
    const loon = (p?: number, m = 'hart') => salaris(m, 7.5, T, p),
      vol = loon();
    expect(loon(1)).toBe(vol);
    expect(loon(2)).toBe(vol * 0.75);
    expect(loon(3)).toBe(vol / 2);
    expect(loon(1, 'kat')).toBe(loon(3, 'kat') / 2);
    const rit = MELDINGEN.find((x) => x.rit)!.id;
    expect(loon(1, rit)).toBe(loon(3, rit));
    const k = korps();
    expect(betaal(k, 'd-prio-1', 0, [{ m: 'hart', c: 7.5, p: 2 }], T).erbij).toBe(vol * 0.75);
    const r = goed(STANDAARDREGELS, { d: 'prijzen', ...prijzen, mis1: 10, mis2: '100' });
    zetRegels(r);
    expect(loon(2)).toBe(vol * 0.9);
    expect(loon(3)).toBe(0);
    expect(goed(r, { d: 'prijzen', ...prijzen, start: 1 }).mis).toEqual([10, 100]);
    expect(fout({ d: 'prijzen', ...prijzen, mis1: 101 })).toContain('prioriteit');
    const { mis: _, ...oud } = STANDAARDREGELS;
    zetRegels(oud);
    expect(loon(2)).toBe(vol * 0.75);
    zetRegels(null);
  });
  it('een eenheid te veel kost wat het beheer instelt, maar nooit het hele salaris', () => {
    const vol = salaris('hart', 7.5, T),
      krijg = (o?: number[]) => betaal(korps(), 'd-veel-1', 0, [{ m: 'hart', c: 7.5, o }], T);
    expect(krijg().erbij).toBe(vol);
    expect(krijg([1, 0, 0]).erbij).toBe(vol - 150);
    expect(krijg([1, 1, 1]).per).toEqual([vol - 700]);
    expect(krijg([50, 50, 50]).erbij).toBeGreaterThanOrEqual(vol * 0.1);
    const r = goed(STANDAARDREGELS, { d: 'prijzen', ...prijzen, teveel: { po: '40', br: 0, am: 60 } });
    expect(r.teveel).toEqual({ po: 40, br: 0, am: 60 });
    zetRegels(r);
    expect(krijg([1, 2, 1]).erbij).toBe(vol - 100);
    const alles = goed(r, { d: 'prijzen', ...prijzen, blijft: '50', teveel: { po: 9999 } });
    zetRegels(alles);
    expect(krijg([1, 0, 0]).erbij).toBe(vol / 2);
    zetRegels(goed(alles, { d: 'prijzen', ...prijzen, blijft: 0 }));
    expect(krijg([1, 0, 0]).erbij).toBe(0);
    expect(fout({ d: 'prijzen', ...prijzen, blijft: 101 })).toContain('overblijft');
    // Wie de prijzen bewaart zonder dit veld, laat het zoals het was.
    expect(goed(r, { d: 'prijzen', ...prijzen, start: 1 }).teveel).toEqual(r.teveel);
    expect(fout({ d: 'prijzen', ...prijzen, teveel: { po: -1 } })).toContain('te veel');
    const { teveel: _, ...oud } = STANDAARDREGELS;
    zetRegels(oud);
    expect(krijg([1, 0, 0]).erbij).toBe(vol - 150);
    zetRegels(null);
  });
  it('onzin komt er niet door', () => {
    expect(fout({ d: 'prijzen', ...prijzen })).toContain('niets veranderd');
    for (const x of [
      { mens: -1 },
      { mens: 'veel' },
      { mens: '' },
      { start: 1e12 },
      { loon: 0 },
      { lestijd: 9999 },
      { wagen: { TS: -5 } },
      { wagen: { TS: null } },
    ])
      expect(fout({ d: 'prijzen', ...prijzen, ...x }), JSON.stringify(x)).toBeTruthy();
    expect(fout({ d: 'prijzen', ...prijzen, wagen: { constructor: 5 } })).toContain('niets veranderd');
    for (const x of [
      { soort: 'toString', x: 5 },
      { soort: 'salaris', x: 5000 },
      { soort: 'salaris', x: 200, tot: T - 1 },
      { soort: 'salaris', x: 200, van: T + U, tot: T + 60_000 },
      { soort: 'ramp', x: 200, m: 'bestaat-niet' },
      { soort: 'ramp', x: 200 },
    ])
      expect(fout(actie(x as Partial<Actie>)), JSON.stringify(x)).toBeTruthy();
    for (const x of [
      null,
      {},
      { d: 'geld' },
      { d: 'post', soort: 'po', naam: 'x', ll: [5, 52] },
      { d: 'post', soort: 'po', naam: 'Bureau', ll: 'nee' },
      { d: 'post', soort: 'po', naam: 'Bureau', ll: [3.3, 53.6] },
      { d: 'verberg', id: 'nee', weg: true },
      { d: 'bericht', tekst: '', uren: 5 },
      { d: 'bericht', tekst: 'Hoi', uren: 0 },
    ])
      expect(fout(x), JSON.stringify(x)).toBeTruthy();
    const r = goed(STANDAARDREGELS, { d: 'bericht', tekst: ' <b>Hoi</b>\u0000 allemaal ', uren: 2 });
    expect(r.bericht!.tekst).toBe('b Hoi /b allemaal');
  });
  it('acties gelden alleen in hun tijd, en de hoogste telt', () => {
    let r = goed(STANDAARDREGELS, actie({ soort: 'salaris', x: 200 }), 'a');
    r = goed(r, actie({ soort: 'salaris', x: 150 }), 'b');
    r = goed(r, actie({ soort: 'korting', x: 20 }), 'c');
    r = goed(r, actie({ soort: 'opleiding', x: 50 }), 'd');
    const k = { ...korps(), gratis: { w: 0, po: 0, br: 0, am: 0 } },
      loon = salaris('hart', 8, T);
    zetRegels(r);
    expect(salaris('hart', 8, T)).toBe(loon * 2);
    expect(salaris('hart', 8, T + U)).toBe(loon);
    expect(wagenPrijs(k, 'NH', T)).toBe(WAGEN.NH.prijs * 0.8);
    expect(wagenPrijs(k, 'NH', T + U)).toBe(WAGEN.NH.prijs);
    expect(lesDuur('hv', T)).toBe(OPLEIDING.hv.duur / 2);
    expect(goed(r, { d: 'actieweg', id: 'a' }).acties).toHaveLength(3);
  });
  it('met korting kopen en weer verkopen levert nooit geld op', () => {
    const r = goed(STANDAARDREGELS, actie({ soort: 'korting', x: 45 }));
    zetRegels(r);
    let k: Korps = { ...korps(), geld: 100_000, gratis: { w: 0, po: 0, br: 0, am: 0 } };
    const po = k.posten.find((x) => x.startsWith('p'))!,
      u = doeKorps(k, { d: 'wagen', rol: 'NH', post: po }, NL, T);
    if ('fout' in u) throw new Error(u.fout);
    k = u.k!;
    const v = doeKorps(k, { d: 'verkoop', id: k.wagens.at(-1)!.id }, NL, T);
    if ('fout' in v) throw new Error(v.fout);
    expect(v.k!.geld).toBeLessThan(100_000);
  });
  it('een prijsverhoging na aankoop verhoogt de verkoopvergoeding niet', () => {
    zetRegels({ ...STANDAARDREGELS, wagen: { NH: 1000 } });
    const k: Korps = { ...korps(), geld: 100_000, gratis: { w: 0, po: 0, br: 0, am: 0 } };
    const u = doeKorps(k, { d: 'wagen', rol: 'NH', post: k.posten.find((x) => x.startsWith('p'))! }, NL, T);
    if ('fout' in u || !u.k) throw new Error('Aankoop mislukt');
    const bewaard = JSON.parse(JSON.stringify(u.k)) as Korps;
    zetRegels({ ...STANDAARDREGELS, wagen: { NH: 50_000 } });
    const w = bewaard.wagens.at(-1)!;
    expect(inruil(w)).toBe(500);
    const v = doeKorps(bewaard, { d: 'verkoop', id: w.id }, NL, T + U);
    if ('fout' in v || !v.k) throw new Error('Verkoop mislukt');
    expect(v.k.geld).toBe(99_500);
    expect(v.k.boek[0].b).toBe(500);
    expect(doeKorps(v.k, { d: 'verkoop', id: w.id }, NL, T + U)).toHaveProperty('fout');
  });
  it('bewaart de kortingsprijs en houdt gratis en oudere voertuigen bruikbaar', () => {
    zetRegels(goed(STANDAARDREGELS, actie({ soort: 'korting', x: 45 })));
    const k: Korps = { ...korps(), geld: 100_000, gratis: { w: 0, po: 0, br: 0, am: 0 } };
    const prijs = wagenPrijs(k, 'NH', T);
    const u = doeKorps(k, { d: 'wagen', rol: 'NH', post: k.posten.find((x) => x.startsWith('p'))! }, NL, T);
    if ('fout' in u || !u.k) throw new Error('Aankoop mislukt');
    const w = u.k.wagens.at(-1)!;
    expect(w.aankoop).toBe(prijs);
    zetRegels(null);
    expect(inruil(w)).toBe(Math.round(prijs / 2));
    expect(inruil({ ...w, gratis: true })).toBe(0);
    const oud = { ...w };
    delete oud.aankoop;
    expect(inruil(oud)).toBe(Math.round(WAGEN.NH.prijs / 2));
    zetRegels({ ...STANDAARDREGELS, wagen: { NH: 100 } });
    expect(inruil(w)).toBe(50);
  });
  it('een ramp betaalt extra, ook als je hem net na de actie afrondt', () => {
    const loon = salaris('container', 8, T);
    zetRegels(goed(STANDAARDREGELS, actie({ soort: 'ramp', x: 300, m: 'container' })));
    expect(salaris('container', 8, T)).toBe(loon * 3);
    expect(salaris('container', 8, T + 2 * U)).toBe(loon * 3);
    expect(salaris('container', 8, T + 4 * U)).toBe(loon);
    expect(salaris('hart', 8, T)).toBe(salaris('hart', 8, T + 9 * U));
  });
  it('geld voor iedereen komt één keer', () => {
    zetRegels(goed(STANDAARDREGELS, actie({ soort: 'cadeau', x: 2500, naam: 'Kerstcadeau' })));
    const k = korps(),
      a = cadeaus(k, T)!;
    expect(a.geld).toBe(k.geld + 2500);
    expect(a.nieuws![0].tekst).toContain('Kerstcadeau');
    expect(cadeaus(a, T)).toBeNull();
    expect(cadeaus(k, T + 2 * U)).toBeNull();
    const g = doeKorps(a, { d: 'gelezen' }, NL, T);
    expect('k' in g && g.k!.nieuws).toBeUndefined();
  });
  it('posten toevoegen en verbergen', () => {
    const r = goed(STANDAARDREGELS, {
        d: 'post',
        soort: 'br',
        naam: 'Kazerne Proef',
        straat: 'Dorpsstraat',
        ll: [5.8428, 51.9179],
      }),
      nl = metPosten(NL, r),
      p = r.bij[0];
    expect(p).toMatchObject({ plaats: 'Elst', regio: 7, soort: 'br' });
    expect(nl.opPost.get(p.id)).toBe(p);
    expect(nl.post.length).toBe(NL.post.length + 1);
    const k = { ...korps(), geld: 50_000 },
      u = doeKorps(k, { d: 'post', id: p.id }, nl, T);
    if ('fout' in u) throw new Error(u.fout);
    expect(u.k!.posten).toContain(p.id);
    const weg = goed(r, { d: 'verberg', id: p.id, weg: true }),
      nl2 = metPosten(NL, weg);
    expect(doeKorps(k, { d: 'post', id: p.id }, nl2, T)).toHaveProperty('fout');
    expect(nl2.opPost.get(p.id)).toBeTruthy();
    expect(inzetbaar(u.k!).length).toBeGreaterThan(0);
    expect(goed(weg, { d: 'verberg', id: p.id, weg: false }).weg).toEqual([]);
  });
  it('spelers zien geen acties die pas later beginnen', () => {
    let r = goed(STANDAARDREGELS, actie({ soort: 'salaris', x: 200, van: T + 24 * U, tot: T + 48 * U }));
    r = goed(r, { d: 'bericht', tekst: 'Hoi', uren: 1 });
    expect(openbaar(r, T).acties).toEqual([]);
    expect(openbaar(r, T + 25 * U).acties).toHaveLength(1);
    expect(openbaar(r, T).bericht!.tekst).toBe('Hoi');
    expect(openbaar(r, T + 2 * U).bericht).toBeNull();
  });
  it('het korps van een speler aanpassen, met bericht aan de speler', () => {
    const k = korps(),
      po = k.posten.find((x) => x.startsWith('p'))!;
    expect(doe(k, { d: 'geld', b: 1500, reden: 'Goed gedaan' }).k.geld).toBe(k.geld + 1500);
    expect(doe(k, { d: 'geld', b: -9e6, reden: '' }).k.geld).toBe(0);
    expect(doe(k, { d: 'geld', b: 1500, reden: 'Goed gedaan' }).k.nieuws![0].tekst).toContain('Goed gedaan');
    const w = doe(k, { d: 'wagen', rol: 'HG', post: po }).k;
    expect(w.wagens).toHaveLength(k.wagens.length + 1);
    expect(w.wagens.at(-1)!.gratis).toBe(true);
    expect(doe(w, { d: 'wagenweg', id: w.wagens.at(-1)!.id }).k.wagens).toHaveLength(k.wagens.length);
    const m = doe(k, { d: 'mens', dienst: 'po', spec: 'hond', post: po }).k;
    expect(m.mensen.at(-1)!.spec).toEqual(['hond']);
    expect(doe(m, { d: 'mensweg', id: m.mensen.at(-1)!.id }).k.mensen).toHaveLength(k.mensen.length);
    const nieuw = NL.post.find((p) => p.regio === 7 && !k.posten.includes(p.id))!.id,
      q = doe(k, { d: 'post', id: nieuw }).k;
    expect(doe(q, { d: 'postweg', id: nieuw }).k.posten).toEqual(k.posten);
    expect(k.geld).toBe(q.geld);
    expect(kortKorps(q)).toMatchObject({ basis: 'Elst', posten: 4 });
    for (const a of [
      { d: 'geld', b: 0, reden: '' },
      { d: 'geld', b: 'x', reden: '' },
      { d: 'wagen', rol: 'TS', post: po },
      { d: 'mens', dienst: 'po', spec: 'hv', post: po },
      { d: 'postweg', id: po },
      { d: 'lesklaar' },
      { d: 'x' },
      null,
    ])
      expect(doeBeheer(k, a as BeheerActie, NL, T), JSON.stringify(a)).toHaveProperty('fout');
    expect(doeBeheer(k, { d: 'opnieuw' }, NL, T)).toMatchObject({ k: null });
  });
  it('uitbetalen geeft per melding terug wat het was', () => {
    const k = korps(),
      r = betaal(
        k,
        'dienst-1',
        0,
        [
          { m: 'hart', c: 8 },
          { m: 'kat', c: 2 },
        ],
        T,
      );
    expect(r.per).toEqual([salaris('hart', 8, T), 0]);
    expect(
      betaal(
        r.k,
        'dienst-1',
        0,
        [
          { m: 'hart', c: 8 },
          { m: 'kat', c: 2 },
          { m: 'kat', c: 9 },
        ],
        T,
      ).per,
    ).toEqual([-1, -1, salaris('kat', 9, T)]);
  });
  it('de beheerder kiest waarmee een nieuwe speler begint', () => {
    const kd = (k: Korps, a: Parameters<typeof doeKorps>[1]): Korps => {
        const u = doeKorps(k, a, NL, T, 42);
        if ('fout' in u) throw new Error(u.fout);
        return u.k!;
      },
      nieuw = (): { k: Korps } => {
        const o = korps();
        return doeKorps(
          null,
          {
            d: 'begin',
            mk: o.mk,
            plaats: NL.plaats.find((p) => p.naam === 'Elst' && p.regio === 7)!.nr,
            posten: o.posten.slice(0, 3),
          },
          NL,
          T,
          42,
        ) as { k: Korps };
      },
      vers = (): Korps => nieuw().k,
      b = {
        d: 'begin',
        start: '7500',
        wagens: 4,
        mensen: { po: 4, br: 6, am: 2 },
        posten: 1,
        drone: true,
        vanaf: { MMT: 40, HV: '10', XX: 3 },
        welkom: ' Welkom <b>! ',
      } as RegelActie,
      r = goed(STANDAARDREGELS, b);
    zetRegels(r);
    expect(r.begin!.vanaf).toEqual({ MMT: 40, HV: 10 });
    let k = vers();
    expect(k.geld).toBe(7500);
    expect(k.gratis).toEqual({ w: 4, po: 4, br: 6, am: 2, p: 1 });
    expect(k.drone).toBe(true);
    expect(k.nieuws![0].tekst).toBe('Welkom b !');
    const br = k.posten.find((p) => p.startsWith('b'))!;
    expect(doeKorps(k, { d: 'wagen', rol: 'HV', post: br }, NL, T)).toEqual({
      fout: 'Hulpverlening komt vrij na nog 10 betaalde meldingen.',
    });
    expect(kd({ ...k, missies: 10 }, { d: 'wagen', rol: 'HV', post: br }).wagens).toHaveLength(1);
    const vol = kd(k, { d: 'snel' });
    expect(vol.gratis.w).toBe(0);
    expect(new Set(vol.wagens.map((w) => w.rol))).toEqual(new Set(['NH', 'AMB', 'TS']));
    expect(vol.mensen).toHaveLength(12);
    const bij = NL.post.find(
      (p) => p.soort === 'po' && NL.mk[k.mk].regios.includes(p.regio) && !k.posten.includes(p.id),
    )!;
    k = kd(k, { d: 'post', id: bij.id });
    expect(k.geld).toBe(7500);
    expect(k.gratis.p).toBeUndefined();
    for (const x of [
      { wagens: -1 },
      { start: 'veel' },
      { mensen: { po: 1, br: 1 } },
      { posten: 1e6 },
      { vanaf: { NH: 1, TS: 1, AMB: 1 } },
      { vanaf: { NH: -4 } },
    ])
      expect(fout({ ...b, ...x })).not.toBe('');
    expect(goed(r, { d: 'prijzen', ...prijzen, start: undefined, mens: 900 }).start).toBe(7500);
    expect(fout({ ...b }, r)).toContain('niets veranderd');
    const { begin: _, ...oud } = STANDAARDREGELS;
    zetRegels(oud);
    expect(vers().gratis).toEqual({ w: 10, po: 6, br: 6, am: 6 });
    zetRegels(null);
  });
});
