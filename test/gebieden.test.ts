import { afterEach, describe, expect, it } from 'vitest';
import { afstandM } from '../src/spel/gebied';
import {
  AANTALMK,
  gebiedPrijs,
  gebiedPrijzen,
  keurGebied,
  MKNAAM,
  SAMEN,
  STANDAARDGEBIED,
  type GebiedRegels,
} from '../src/spel/gebieden';
import {
  doeBeheer,
  doeKorps,
  gebiedenVan,
  GEWOON,
  groei,
  inzetbaar,
  kamerVan,
  korpsIn,
  meldkamersVan,
  mkPrijs,
  nieuwePosten,
  nieuweWagens,
  plekkenVoorDienst,
  postPrijs,
  vol,
  waaromNiet,
  werkgebied,
  werktIn,
  type Korps,
  type KorpsActie,
  type Straat,
} from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { doeRegels, STANDAARDREGELS, zetRegels, type Regels } from '../src/spel/regels';

const T = Date.UTC(2026, 11, 26, 12);
afterEach(() => zetRegels(null));
const OOST = MKNAAM.indexOf('Oost-Nederland'),
  ADAM = MKNAAM.indexOf('Amsterdam'),
  RDAM = MKNAAM.indexOf('Rotterdam');
const stad = (naam: string, mk: number): number =>
  NL.plaats.findIndex((p) => p.naam === naam && NL.mk[mk].regios.includes(p.regio));
const regel = (g: Partial<GebiedRegels>): void =>
  zetRegels({ ...STANDAARDREGELS, gebied: { ...STANDAARDGEBIED, ...g } });
const fout = (k: Korps, a: KorpsActie): string => {
  const r = doeKorps(k, a, NL, T, 7);
  return 'fout' in r ? r.fout : '';
};
const doe = (k: Korps | null, a: KorpsActie): Korps => {
  const r = doeKorps(k, a, NL, T, 7);
  if ('fout' in r) throw new Error(r.fout);
  return r.k!;
};
const begin = (geld = 2_000_000, missies = 500): Korps => {
  const plaats = stad('Apeldoorn', OOST),
    bij = (s: string): string =>
      NL.post
        .filter((p) => p.soort === s && NL.mk[OOST].regios.includes(p.regio))
        .sort((a, b) => afstandM(a.ll, NL.plaats[plaats].ll) - afstandM(b.ll, NL.plaats[plaats].ll))[0].id;
  const k = doe(doe(null, { d: 'begin', mk: OOST, plaats, posten: [bij('po'), bij('br'), bij('am')] }), { d: 'snel' });
  return { ...k, geld, missies };
};
const KOOP: KorpsActie = { d: 'meldkamer', mk: ADAM, plaats: stad('Amsterdam', ADAM) };
const straten = (mk: number): Straat[] =>
  werkgebied(korpsIn(gekocht(), NL, mk), NL)
    .slice(0, 12)
    .map((p, i) => ({ straat: `Proefstraat ${i}`, plaats: p.naam, ll: p.ll }));
/** Een korps met Amsterdam erbij, en daar een auto met twee agenten. */
function gekocht(): Korps {
  let k = doe(begin(), KOOP);
  const post = k.posten.find((id) => NL.opPost.get(id)!.regio === 13 && NL.opPost.get(id)!.soort === 'po')!;
  k = doe(k, { d: 'wagen', rol: 'NH', post });
  for (let i = 0; i < 2; i++) k = doe(k, { d: 'aanname', dienst: 'po', id: k.soll.po[i].id, post });
  return k;
}

describe('meldkamer erbij kopen', () => {
  it('kent dezelfde namen als de kaart van Nederland', () => {
    expect(NL.mk.map((m) => m.naam)).toEqual(MKNAAM);
  });
  it('kost geld en geeft posten in de buurt van de gekozen plaats', () => {
    const was = begin(),
      k = doe(was, KOOP);
    expect(was.geld - k.geld).toBe(250_000);
    expect(meldkamersVan(k)).toEqual([OOST, ADAM]);
    const nieuw = k.posten.slice(was.posten.length).map((id) => NL.opPost.get(id)!);
    expect(nieuw.map((p) => p.soort)).toEqual(['po', 'br', 'am']);
    for (const p of nieuw) expect(afstandM(p.ll, NL.plaats[stad('Amsterdam', ADAM)].ll)).toBeLessThan(6000);
    expect(k.boek[0].wat).toContain('Amsterdam');
  });
  it('maakt een volgende post niet ineens duurder', () => {
    const was = begin(),
      k = doe(was, KOOP);
    expect(postPrijs('po', T, k)).toBe(postPrijs('po', T, was));
  });
  it('laat je daarna posten openen in het nieuwe gebied, en nergens anders', () => {
    const was = begin(),
      k = doe(was, KOOP),
      ergens = (mk: number) =>
        NL.post.find((p) => p.soort === 'po' && NL.mk[mk].regios.includes(p.regio) && !k.posten.includes(p.id))!.id;
    expect(fout(was, { d: 'post', id: ergens(ADAM) })).toMatch(/buiten het gebied/);
    expect(fout(k, { d: 'post', id: ergens(ADAM) })).toBe('');
    expect(fout(k, { d: 'post', id: ergens(RDAM) })).toMatch(/buiten het gebied/);
    expect(gebiedenVan(k, NL)).toEqual([...NL.mk[OOST].regios, ...NL.mk[ADAM].regios]);
  });
  it('geeft extra plek boven op de trede', () => {
    const was = begin(),
      k = doe(was, KOOP);
    expect(groei(k)!.posten).toBe(groei(was)!.posten + 3);
    expect(groei(k)!.wagens).toBe(groei(was)!.wagens + 6);
    expect(vol(k, 'post')).toBe(vol(was, 'post'));
  });
  it('zegt waarom het niet kan', () => {
    expect(fout(begin(1000), KOOP)).toMatch(/250\.000/);
    expect(fout(begin(2_000_000, 50), KOOP)).toMatch(/nog 150 betaalde/);
    expect(fout(doe(begin(), KOOP), KOOP)).toMatch(/al van jou/);
    expect(fout(begin(), { ...KOOP, mk: OOST } as KorpsActie)).toMatch(/al van jou/);
    expect(fout(begin(), { ...KOOP, plaats: stad('Rotterdam', RDAM) } as KorpsActie)).toMatch(/Kies een plaats/);
    expect(fout(begin(), { ...KOOP, mk: 99 } as KorpsActie)).toMatch(/Kies een meldkamer/);
    expect(fout(begin(), { ...KOOP, mk: 'x' } as unknown as KorpsActie)).toMatch(/Kies een meldkamer/);
  });
});

describe('alles is in te stellen', () => {
  it('uit, niet te koop, hooguit, vanaf en prijzen', () => {
    regel({ aan: false });
    expect(waaromNiet(begin(), ADAM)).toMatch(/kan nu niet/);
    regel({ dicht: [ADAM] });
    expect(waaromNiet(begin(), ADAM)).toMatch(/niet te koop/);
    expect(waaromNiet(begin(), RDAM)).toBe('');
    regel({ max: 1 });
    expect(waaromNiet(doe(begin(), KOOP), RDAM)).toMatch(/hooguit 1 meldkamer/);
    regel({ na: 0 });
    expect(waaromNiet(begin(0, 0), ADAM)).toBe('');
    regel({ prijs: 100_000, stijgt: 10, los: { [RDAM]: 40_000 } });
    const k = begin();
    expect([mkPrijs(k, ADAM, T), mkPrijs(k, RDAM, T)]).toEqual([100_000, 40_000]);
    const twee = doe(k, KOOP);
    expect([mkPrijs(twee, 0, T), mkPrijs(twee, RDAM, T)]).toEqual([110_000, 44_000]);
  });
  it('elke stap een eigen prijs, voor alle negen', () => {
    const l = (g: Partial<GebiedRegels>, mk = ADAM): number[] =>
      Array.from({ length: AANTALMK - 1 }, (_, n) => gebiedPrijs({ ...STANDAARDGEBIED, ...g }, mk, n) / 1000);
    expect(l({})).toEqual([250, 375, 500, 625, 750, 875, 1000, 1125, 1250]);
    expect(l({ stap: { 1: 300_000, 8: 2_000_000 } })).toEqual([250, 300, 500, 625, 750, 875, 1000, 1125, 2000]);
    // een eigen prijs van de meldkamer gaat voor
    expect(l({ stap: { 1: 300_000 }, los: { [RDAM]: 100_000 } }, RDAM).slice(0, 3)).toEqual([100, 150, 200]);
    regel({ stap: { 1: 300_000 } });
    expect(mkPrijs(doe(begin(), KOOP), RDAM, T)).toBe(300_000);
    // regels van voor deze keuze hebben nog geen stappen
    regel({ stap: undefined });
    expect(mkPrijs(doe(begin(), KOOP), RDAM, T)).toBe(375_000);
    expect(keurGebied({ ...STANDAARDGEBIED, stap: { 9: 5 } })).toHaveProperty('fout');
    expect(keurGebied({ ...STANDAARDGEBIED, stap: { 0: 'x' } })).toHaveProperty('fout');
  });
  it('alle prijzen van een meldkamer op een rij', () => {
    const l = (g: Partial<GebiedRegels>, mk = ADAM): number[] =>
      gebiedPrijzen({ ...STANDAARDGEBIED, ...g }, mk).map((x) => x / 1000);
    expect(l({})).toEqual([250, 375, 500, 625, 750, 875, 1000, 1125, 1250]);
    expect(l({ max: 3, los: { [ADAM]: 400_000 } })).toEqual([400, 600, 800]);
    expect(l({ max: 3, los: { [ADAM]: 400_000 }, stap: { 1: 300_000 } }, RDAM)).toEqual([250, 300, 500]);
    // wat het beheer ziet, is wat een speler betaalt
    regel({ los: { [RDAM]: 400_000 } });
    expect(mkPrijs(doe(begin(), KOOP), RDAM, T)).toBe(
      gebiedPrijzen({ ...STANDAARDGEBIED, los: { [RDAM]: 400_000 } }, RDAM)[1],
    );
  });
  it('wat je erbij krijgt', () => {
    regel({
      posten: { po: 2, br: 0, am: 1 },
      wagens: 3,
      mensen: { po: 4, br: 0, am: 2 },
      plekposten: 0,
      plekwagens: 0,
    });
    const was = begin(),
      k = doe(was, KOOP);
    expect(k.posten.length - was.posten.length).toBe(3);
    expect(k.gratis.w - was.gratis.w).toBe(3);
    expect([k.gratis.po - was.gratis.po, k.gratis.br - was.gratis.br, k.gratis.am - was.gratis.am]).toEqual([4, 0, 2]);
    expect(groei(k)!.wagens).toBe(groei(was)!.wagens);
  });
  it('wie iets kocht, houdt het als het beheer het uitzet', () => {
    const k = gekocht();
    regel({ aan: false });
    expect(plekkenVoorDienst(k)).toEqual([OOST, ADAM]);
    expect(fout(k, { d: 'werkt', mk: ADAM })).toBe('');
  });
  it('keurt wat het beheer invult en zet het in het logboek', () => {
    expect(keurGebied(STANDAARDGEBIED)).toEqual(STANDAARDGEBIED);
    for (const x of [null, 5, {}, { ...STANDAARDGEBIED, prijs: -1 }, { ...STANDAARDGEBIED, max: AANTALMK }])
      expect(keurGebied(x)).toHaveProperty('fout');
    for (const x of [{ los: { 3: 'veel' } }, { los: { 12: 5 } }, { posten: { po: 9, br: 0, am: 0 } }, { mensen: null }])
      expect(keurGebied({ ...STANDAARDGEBIED, ...x })).toHaveProperty('fout');
    // zoals het scherm het stuurt: tekst in plaats van getallen
    const r = doeRegels(
      STANDAARDREGELS,
      { d: 'gebied', gebied: { ...STANDAARDGEBIED, prijs: '300000', los: { 4: '500000' }, dicht: [9], samen: true } },
      NL,
      GEWOON,
      T,
      'x',
    ) as { r: Regels; wat: string };
    expect(r.r.gebied).toMatchObject({ prijs: 300_000, los: { 4: 500_000 }, dicht: [9], samen: true });
    expect(r.wat).toMatch(/300\.000.*Amsterdam € 500\.000.*niet te koop: Limburg/);
    expect(doeRegels(r.r, { d: 'gebied', gebied: r.r.gebied }, NL, GEWOON, T, 'x')).toHaveProperty('fout');
  });
  it('het beheer kan een meldkamer geven', () => {
    const k = begin(0, 0),
      r = doeBeheer(k, { d: 'gebied', mk: RDAM }, NL, T) as { k: Korps; wat: string };
    expect(meldkamersVan(r.k)).toEqual([OOST, RDAM]);
    expect(r.k.geld).toBe(0);
    expect(r.k.extra![0].basis.naam).toBe('Rotterdam');
    expect(r.k.nieuws![0].tekst).toContain('Rotterdam');
    expect(doeBeheer(r.k, { d: 'gebied', mk: RDAM }, NL, T)).toHaveProperty('fout');
  });
});

describe('opties die het beheer aan één speler geeft', () => {
  const geef = (k: Korps, a: Parameters<typeof doeBeheer>[1]): Korps => {
    const r = doeBeheer(k, a, NL, T);
    if ('fout' in r) throw new Error(r.fout);
    return r.k!;
  };
  it('een gratis meldkamer naar keuze, ook als kopen uit staat of te vroeg is', () => {
    regel({ aan: false });
    let k = geef(begin(0, 0), { d: 'mkgratis', aan: true });
    expect(k.nieuws![0].tekst).toContain('gratis een meldkamer');
    expect([mkPrijs(k, ADAM, T), waaromNiet(k, ADAM)]).toEqual([0, '']);
    k = doe(k, KOOP);
    expect(meldkamersVan(k)).toEqual([OOST, ADAM]);
    expect([k.geld, k.gratis.mk]).toEqual([0, undefined]);
    expect(waaromNiet(k, RDAM)).toMatch(/kan nu niet/);
    // de eerste die je zelf koopt, kost daarna nog steeds de eerste prijs
    zetRegels(null);
    expect(mkPrijs(k, RDAM, T)).toBe(250_000);
  });
  it('is terug te nemen, en geeft niet meer dan er zijn', () => {
    let k = geef(begin(), { d: 'mkgratis', aan: true });
    k = geef(k, { d: 'mkgratis', aan: false });
    expect(k.gratis.mk).toBeUndefined();
    expect(doeBeheer(k, { d: 'mkgratis', aan: false }, NL, T)).toHaveProperty('fout');
    for (let i = 0; i < 9; i++) k = geef(k, { d: 'mkgratis', aan: true });
    expect(doeBeheer(k, { d: 'mkgratis', aan: true }, NL, T)).toHaveProperty('fout');
    regel({ dicht: [ADAM] });
    expect(waaromNiet(k, ADAM)).toMatch(/niet te koop/);
  });
  it('alle meldkamers samen voor één speler', () => {
    let k = gekocht();
    expect(fout(k, { d: 'werkt', mk: SAMEN })).toMatch(/geen dienst/);
    k = geef(k, { d: 'mksamen', aan: true });
    expect(plekkenVoorDienst(k)).toEqual([OOST, ADAM, SAMEN]);
    k = doe(k, { d: 'werkt', mk: SAMEN });
    expect(werktIn(k)).toBe(SAMEN);
    k = geef(k, { d: 'mksamen', aan: false });
    expect(werktIn(k)).toBe(OOST);
    expect(doeBeheer(k, { d: 'mksamen', aan: false }, NL, T)).toHaveProperty('fout');
  });
});
describe('waar je dienst is', () => {
  it('zonder extra meldkamer verandert er niets', () => {
    const k = begin();
    expect(korpsIn(k, NL, ADAM)).toBe(k);
    expect(plekkenVoorDienst(k)).toEqual([OOST]);
  });
  it('doet alleen mee wat in die meldkamer staat', () => {
    const k = gekocht(),
      oost = korpsIn(k, NL, OOST),
      adam = korpsIn(k, NL, ADAM);
    expect(adam.wagens.map((w) => w.rol)).toEqual(['NH']);
    expect(inzetbaar(adam)).toHaveLength(1);
    expect(oost.wagens.length + adam.wagens.length).toBe(k.wagens.length);
    expect(werkgebied(adam, NL).every((p) => NL.mk[ADAM].regios.includes(p.regio))).toBe(true);
    expect(werkgebied(oost, NL)).toEqual(werkgebied(begin(), NL));
  });
  it('maakt een meldkamer die weet waar hij hoort', () => {
    const k = gekocht(),
      kamer = kamerVan(korpsIn(k, NL, ADAM), NL, straten(ADAM), 'proef', ADAM);
    if ('fout' in kamer) throw new Error(kamer.fout);
    expect(kamer.mk).toBe(ADAM);
    expect(kamer.naam).toBe('Korps Amsterdam');
    expect(kamer.eenheden).toHaveLength(1);
    // een ziekenhuis en een cel in de buurt, niet in Apeldoorn
    const zorg = kamer.plekken.filter((p) => p.soort === 'ziekenhuis');
    expect(zorg.length).toBeGreaterThan(2);
    expect(Math.min(...zorg.map((p) => afstandM(p.ll, kamer.midden)))).toBeLessThan(8000);
    // wat in Apeldoorn staat, komt er tijdens de dienst niet bij
    const hier = korpsIn(k, NL, kamer.mk);
    expect(nieuweWagens(hier, kamer)).toEqual([]);
    expect(nieuwePosten(hier, NL, kamer)).toEqual([]);
  });
  it('onthoudt je keuze, en gaat terug naar je eerste als hij niet meer kan', () => {
    let k = gekocht();
    expect(werktIn(k)).toBe(OOST);
    k = doe(k, { d: 'werkt', mk: ADAM });
    expect(werktIn(k)).toBe(ADAM);
    expect(fout(k, { d: 'werkt', mk: RDAM })).toMatch(/geen dienst/);
    expect(fout(k, { d: 'werkt', mk: SAMEN })).toMatch(/geen dienst/);
    regel({ samen: true });
    k = doe(k, { d: 'werkt', mk: SAMEN });
    expect(werktIn(k)).toBe(SAMEN);
    regel({ samen: false });
    expect(werktIn(k)).toBe(OOST);
  });
  it('laat bij alles samen een gebied weg waar nog niets klaarstaat', () => {
    const k = doe(begin(), KOOP),
      hier = korpsIn(k, NL, SAMEN);
    expect(meldkamersVan(k)).toEqual([OOST, ADAM]);
    expect(meldkamersVan(hier)).toEqual([OOST]);
    expect(werkgebied(hier, NL)).toEqual(werkgebied(begin(), NL));
    expect(korpsIn(gekocht(), NL, SAMEN).extra).toHaveLength(1);
    // staat er alleen iets in Amsterdam, dan is dat de basis
    const adam = gekocht(),
      alleen = { ...adam, wagens: adam.wagens.filter((w) => NL.opPost.get(w.post)!.regio === 13) };
    expect(korpsIn(alleen, NL, SAMEN).basis.naam).toBe('Amsterdam');
  });
  it('alles samen geeft plaatsen, ziekenhuizen en cellen uit elk gebied', () => {
    const k = gekocht(),
      l = werkgebied(korpsIn(k, NL, SAMEN), NL);
    for (const mk of [OOST, ADAM]) expect(l.some((p) => NL.mk[mk].regios.includes(p.regio))).toBe(true);
    expect(l.length).toBeLessThanOrEqual(18);
    const kamer = kamerVan(k, NL, [...straten(OOST), ...straten(ADAM)], 'proef', SAMEN);
    if ('fout' in kamer) throw new Error(kamer.fout);
    expect(kamer.eenheden.length).toBe(inzetbaar(k).length);
    for (const b of [k.basis, k.extra![0].basis])
      expect(kamer.plekken.some((p) => p.soort === 'ziekenhuis' && afstandM(p.ll, b.ll) < 15_000)).toBe(true);
  });
});
