import { afterEach, describe, expect, it } from 'vitest';
import { ROLDIENST, type Dienst, type Rol } from '../src/spel/eenheden';
import { afstandM } from '../src/spel/gebied';
import { keurGroei, MAXPOSTEN, MAXWAGENS, STANDAARDGROEI } from '../src/spel/groei';
import {
  betaal,
  doeKorps,
  drukteVoor,
  GEWOON,
  groei,
  inzetbaar,
  nieuweTrede,
  mensPrijs,
  postPrijs,
  mkPrijs,
  waaromNiet,
  vol,
  wagenPrijs,
  WAGEN,
  type Korps,
  type KorpsActie,
} from '../src/spel/korps';
import { perUur } from '../src/spel/kamer';
import { CATS, catVan, MELDINGEN } from '../src/spel/meldingen';
import { NL, type Postsoort } from '../src/spel/nederland';
import { weeklijst } from '../src/spel/opdrachten';
import { doeRegels, gebiedRegels, STANDAARDREGELS, weekRegels, zetRegels, type Regels } from '../src/spel/regels';

const T = Date.UTC(2026, 0, 5, 12);
afterEach(() => zetRegels(null));
const mk = NL.mk.findIndex((m) => NL.post.filter((p) => m.regios.includes(p.regio)).length > 80);
const doe = (k: Korps | null, a: KorpsActie, nu = T): Korps => {
  const r = doeKorps(k, a, NL, nu, 7);
  if ('fout' in r) throw new Error(r.fout);
  return r.k!;
};
const lukt = (k: Korps, a: KorpsActie, nu = T): boolean => !('fout' in doeKorps(k, a, NL, nu, 7));
const vlak = (soort: Postsoort): string[] => {
  const plaats = NL.plaats.find((p) => NL.mk[mk].regios.includes(p.regio))!;
  return NL.post
    .filter((p) => p.soort === soort && NL.mk[mk].regios.includes(p.regio))
    .sort((a, b) => afstandM(a.ll, plaats.ll) - afstandM(b.ll, plaats.ll))
    .map((p) => p.id);
};
const nieuw = (): Korps =>
  doe(
    doe(null, {
      d: 'begin',
      mk,
      plaats: NL.plaats.findIndex((p) => NL.mk[mk].regios.includes(p.regio)),
      posten: [vlak('po')[0], vlak('br')[0], vlak('am')[0]],
    }),
    { d: 'snel' },
  );
const BIJ: Rol[] = ['NH', 'AMB', 'NH', 'TS', 'AMB'],
  SOORT: Record<Dienst, Postsoort> = { po: 'po', br: 'br', am: 'am' };
/** Koopt zoals iemand die zo snel mogelijk groot wil worden: een voertuig met bemanning, en een post op elke drie voertuigen. */
function koop(k: Korps, nu: number): Korps {
  for (let i = 0; i < 400; i++) {
    const rol = BIJ[k.wagens.length % BIJ.length],
      d = ROLDIENST[rol],
      wil: KorpsActie[] = [];
    const nodig = k.wagens.filter((w) => ROLDIENST[w.rol] === d).reduce((a, w) => a + WAGEN[w.rol].bemand, 0),
      heeft = k.mensen.filter((m) => m.d === d).length,
      post = [...k.posten].reverse().find((id) => NL.opPost.get(id)!.soort === SOORT[d])!;
    if (heeft < nodig)
      wil.push({ d: 'aanname', dienst: d, id: k.soll[d].find((s) => !s.spec)?.id ?? k.soll[d][0].id, post });
    else if (k.wagens.length >= k.posten.length * 3)
      wil.push({ d: 'post', id: vlak(SOORT[d]).find((id) => !k.posten.includes(id)) ?? '' });
    else wil.push({ d: 'wagen', rol, post });
    if (wil[0].d !== 'aanname')
      wil.push({ d: 'wagen', rol, post }, { d: 'post', id: vlak('po').find((id) => !k.posten.includes(id)) ?? '' });
    const a = wil.find((x) => lukt(k, x, nu));
    if (!a) return k;
    k = doe(k, a, nu);
  }
  return k;
}
/** Speelt dagen achter elkaar. `max` is hoeveel meldingen iemand per uur goed kan afhandelen. */
function speel(
  dagen: number,
  uren: number,
  tempo: number,
  max: number,
  zie: (dag: number, k: Korps) => void = () => {},
  zaad = 1,
): Korps {
  let k = koop(nieuw(), T),
    z = zaad;
  const kans = (): number => (z = (z * 48271) % 2147483647) / 2147483647,
    per = new Map(
      CATS.map((c) => [c, MELDINGEN.filter((m) => catVan(m) === c && !m.lastig && !m.groot && !m.feest && !m.weer)]),
    );
  for (let dag = 0; dag < dagen; dag++) {
    for (let u = 0; u < uren; u++) {
      const nu = T + dag * 86400_000 + u * 3600_000,
        b = drukteVoor(inzetbaar(k), 'normaal'),
        druk = CATS.map((c) => perUur(b, c, 14)),
        som = druk.reduce((x, y) => x + y, 0),
        n = Math.min(max, Math.round(som * tempo)),
        items = Array.from({ length: n }, () => {
          let x = kans() * som;
          const c =
              CATS[
                Math.max(
                  0,
                  druk.findIndex((y) => (x -= y) <= 0),
                )
              ],
            l = per.get(c)!,
            m = l[Math.floor(kans() * l.length)];
          return { m: m.id, c: 6.5 + kans() * 3, p: m.prio };
        });
      k = koop(betaal(k, `d${dag}-${u}`, 0, items, nu).k, nu);
    }
    zie(dag + 1, k);
  }
  return k;
}

const ZONDER: Regels = { ...STANDAARDREGELS, groei: { ...STANDAARDGROEI, aan: false } };
const alles = (k: Korps): boolean => k.posten.length > 50 || k.wagens.length > 100;

/** Koopt meldkamers zodra er geld voor is. Geeft per meldkamer op welke dag dat was. */
function meldkamers(dagen: number, uren: number, tempo: number, max: number): number[] {
  const op: number[] = [];
  speel(dagen, uren, tempo, max, (dag, k) => {
    // wat overblijft na alles wat het korps zelf nog kan kopen
    let q: Korps = { ...k, geld: k.geld - op.reduce((a, _, i) => a + 250_000 * (1 + i / 2), 0) };
    q = { ...q, extra: op.map((_, i) => ({ mk: (mk + 1 + i) % 10, basis: k.basis, p: 0 })) };
    for (let i = 0; i < 10; i++) {
      const plaats = NL.plaats.findIndex((p) => NL.mk[i].regios.includes(p.regio)),
        a: KorpsActie = { d: 'meldkamer', mk: i, plaats };
      if (!lukt(q, a)) continue;
      op.push(dag);
      return;
    }
  });
  return op;
}

describe('Groei van een korps', () => {
  it('behoudt de groeilimitering met vaste aankoopprijzen', () => {
    zetRegels(ZONDER);
    expect(alles(speel(7, 4, 2, 30))).toBe(true);
    zetRegels(null);
    for (const [uren, tempo, max] of [
      [1, 1, 22],
      [4, 2, 30],
      [8, 8, 45],
    ]) {
      for (const zaad of [1, 2, 3, 11, 77]) {
        const k = speel(7, uren, tempo, max, undefined, zaad),
          g = groei(k)!;
        // De limieten blijven werken, ook wanneer voertuigen eerder betaalbaar zijn.
        // Alleen de gratis voertuigen van nieuwe treden mogen boven de normale ruimte uitkomen.
        expect(k.posten.length).toBeLessThanOrEqual(Math.min(MAXPOSTEN, g.posten));
        expect(k.wagens.length).toBeLessThanOrEqual(Math.min(MAXWAGENS, g.wagens + STANDAARDGROEI.cadeau * (g.nr - 1)));
        expect(alles(k)).toBe(false);
      }
    }
  });
  it('geeft wie een uur per dag speelt wel elke week iets nieuws', () => {
    const l: Korps[] = [];
    speel(56, 1, 1, 22, (dag, k) => {
      if (dag % 7 === 0) l.push(k);
    });
    for (let i = 1; i < l.length; i++)
      expect(l[i].wagens.length + l[i].posten.length + l[i].mensen.length).toBeGreaterThan(
        l[i - 1].wagens.length + l[i - 1].posten.length + l[i - 1].mensen.length,
      );
    expect(l.at(-1)!.trede).toBe(5);
  });
  it('laat extra meldkamers alleen na de vereiste meldingen en voor de ingestelde prijs kopen', () => {
    const regels = gebiedRegels(),
      k = nieuw(),
      ander = (k.mk + 1) % NL.mk.length;
    const actie: KorpsActie = {
      d: 'meldkamer',
      mk: ander,
      plaats: NL.plaats.findIndex((p) => NL.mk[ander].regios.includes(p.regio)),
    };
    const kandidaat = { ...k, gratis: { ...k.gratis, mk: 0 }, missies: regels.na - 1, geld: 1e8 };
    expect(waaromNiet(kandidaat, ander)).toContain('nog 1');
    expect(lukt(kandidaat, actie)).toBe(false);
    const klaar = { ...kandidaat, missies: regels.na };
    const prijs = mkPrijs(klaar, ander, T);
    expect(lukt({ ...klaar, geld: prijs - 1 }, actie)).toBe(false);
    const gekocht = doe({ ...klaar, geld: prijs }, actie);
    expect(gekocht.geld).toBe(0);
    expect(gekocht.extra?.some((q) => q.mk === ander)).toBe(true);
    expect(lukt(gekocht, actie)).toBe(false);
    // Met de vaste aankoopprijzen spaart een speler sneller; het aantal dagen is geen vaste spelregel.
    const l = meldkamers(35, 8, 8, 45);
    expect(l.length).toBeGreaterThan(0);
    expect(l.length).toBeLessThanOrEqual(regels.max);
  });
  it('houdt prijzen voor voertuigen en mensen gelijk en laat posten duurder worden', () => {
    const k = { ...nieuw(), geld: 1e7, missies: 500 };
    k.gratis.w = 0;
    const NH = wagenPrijs(k, 'NH', T);
    expect(NH).toBeLessThanOrEqual(WAGEN.NH.prijs);
    let q = k;
    while (q.wagens.length < 12) q = doe(q, { d: 'wagen', rol: 'NH', post: k.posten[0] });
    expect(wagenPrijs(q, 'NH', T)).toBe(WAGEN.NH.prijs);
    const kandidaat = { id: 'test', naam: 'Test' },
      agent = { ...kandidaat, spec: 'hond' as const };
    const basis = { ...k, gratis: { ...k.gratis, po: 0 } };
    const gegroeid = { ...q, gratis: { ...q.gratis, po: 0 }, mensen: [...q.mensen, ...q.mensen, ...q.mensen] };
    expect(mensPrijs(gegroeid, 'po', kandidaat, T)).toBe(mensPrijs(basis, 'po', kandidaat, T));
    expect(mensPrijs(gegroeid, 'po', agent, T)).toBe(mensPrijs(basis, 'po', agent, T));
    expect(postPrijs('po', T, q)).toBe(10_000);
    q = doe(q, { d: 'post', id: vlak('po')[1] });
    expect(postPrijs('po', T, q)).toBe(16_000);
    zetRegels(ZONDER);
    expect(wagenPrijs(q, 'NH', T)).toBe(WAGEN.NH.prijs);
  });
  it('houdt een korps binnen zijn trede, en zegt wat er nodig is', () => {
    let k: Korps = { ...nieuw(), geld: 1e8 };
    for (const id of vlak('po').slice(1, 3)) k = doe(k, { d: 'post', id });
    expect(vol(k, 'post')).toBe('Je korps heeft nu plek voor 5 posten. Na nog 30 betaalde meldingen mag er een bij.');
    expect(lukt(k, { d: 'post', id: vlak('po')[4] })).toBe(false);
    expect(lukt({ ...k, missies: 30 }, { d: 'post', id: vlak('po')[4] })).toBe(true);
    // Wie al groter was, houdt alles en kan het blijven gebruiken.
    const groot = { ...k, posten: vlak('po').slice(0, 30) };
    expect(vol(groot, 'post')).toContain('Na nog 3215 betaalde meldingen mag er een bij');
    expect(doe(groot, { d: 'gelezen' }).posten).toHaveLength(30);
  });
  it('geeft bij een nieuwe trede één keer een voertuig en een bericht, en gaat nooit omlaag', () => {
    const k = { ...nieuw(), missies: 58, trede: 1 };
    k.gratis.w = 0;
    const a = betaal(k, 'groei-dienst', 0, Array(3).fill({ m: 'hart', c: 8 }), T).k;
    expect([a.missies, a.trede, a.gratis.w]).toEqual([61, 2, 1]);
    expect(a.nieuws![0].tekst).toBe(
      'Je korps groeit: groot dorp. Je mag nu 7 posten en 18 voertuigen hebben. Je krijgt een voertuig naar keuze gratis.',
    );
    expect(nieuweTrede(k, a)).toBe(2);
    const b = betaal(a, 'groei-dienst', 3, [{ m: 'hart', c: 8 }], T).k;
    expect([b.trede, b.gratis.w, nieuweTrede(a, b)]).toEqual([2, 1, 0]);
    const hoger = structuredClone(STANDAARDGROEI);
    hoger.treden[1].na = 150;
    zetRegels({ ...STANDAARDREGELS, groei: hoger });
    expect(groei(b)!.nr).toBe(2);
  });
  it('geeft een korps van voor de treden zijn plek, zonder cadeaus', () => {
    const { trede: _t, ...oud } = nieuw();
    const k = betaal(
      { ...oud, missies: 700, gratis: { ...oud.gratis, w: 0 } },
      'oud-korps',
      0,
      [{ m: 'hart', c: 8 }],
      T,
    );
    expect([k.k.trede, k.k.gratis.w, k.k.nieuws]).toEqual([4, 0, undefined]);
  });
  it('laat de weekbeloning meegroeien', () => {
    const k = nieuw(),
      som = (trede: number): number => weeklijst({ ...k, trede }, weekRegels(), 100).reduce((a, x) => a + x.o.geld, 0);
    expect(som(5)).toBe(som(1) * 2);
  });
  it('keurt wat het beheer invult', () => {
    const o = structuredClone(STANDAARDGROEI);
    expect(keurGroei(o)).toEqual(o);
    o.treden[3].na = 100;
    expect(keurGroei(o)).toEqual({ fout: 'Stad moet na meer meldingen komen dan Kleine stad.' });
    expect(keurGroei({ ...STANDAARDGROEI, wagen: 900 })).toHaveProperty('fout');
    const r = doeRegels(STANDAARDREGELS, { d: 'groei', groei: { ...STANDAARDGROEI, post: 30 } }, NL, GEWOON, T, 'x');
    expect(r).toMatchObject({ wat: 'Groei: post 30% duurder per stuk', r: { groei: { post: 30 } } });
  });
});
