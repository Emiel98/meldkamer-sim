import { describe, expect, it } from 'vitest';
import {
  bemanning,
  BASIS_AANNAME,
  doeBeheer,
  doeKorps,
  inzetbaar,
  OPLEIDING,
  magOp,
  magWerken,
  WAGEN,
  type Korps,
  type KorpsActie,
  type Spec,
} from '../src/spel/korps';
import { BOUWDELEN } from '../src/spel/bouw';
import { HANGERS } from '../src/spel/aanhanger';
import { BAKKEN, isHaakarm, UITVOERING, UITVOERINGEN } from '../src/spel/uitvoering';
import { KAZERNES } from '../src/spel/kmar';
import { NL } from '../src/spel/nederland';
import type { Dienst, Rol } from '../src/spel/eenheden';

const T = 1_800_000_000_000,
  UUR = 3_600_000;
const vers = (): Korps => {
  const plaats = NL.plaats.findIndex((p) => p.naam === 'Apeldoorn'),
    pl = NL.plaats[plaats],
    mk = NL.mk.findIndex((m) => m.regios.includes(pl.regio)),
    bij = (soorten: string[]): string =>
      NL.post
        .filter((p) => soorten.includes(p.soort) && Math.hypot(p.ll[0] - pl.ll[0], p.ll[1] - pl.ll[1]) < 0.3)
        .sort(
          (a, b) =>
            Math.hypot(a.ll[0] - pl.ll[0], a.ll[1] - pl.ll[1]) - Math.hypot(b.ll[0] - pl.ll[0], b.ll[1] - pl.ll[1]),
        )[0].id,
    u = doeKorps(null, { d: 'begin', mk, plaats, posten: [bij(['po']), bij(['br']), bij(['am'])] }, NL, T);
  if ('fout' in u) throw new Error(u.fout);
  return u.k!;
};

describe(
  'korpsproef: weken willekeurig kopen, aannemen, opleiden, verplaatsen en ontslaan',
  { timeout: 120_000 },
  () => {
    for (const zaad of [2, 17, 40])
      it(`geld, bemanning en opleidingen blijven kloppen (${zaad})`, () => {
        let q = zaad,
          k = vers(),
          nu = T,
          gelukt = 0;
        const r = (): number => (q = (q * 16807) % 2147483647) / 2147483647,
          een = <X>(l: readonly X[]): X | undefined => l[Math.floor(r() * l.length)],
          soorten = new Set<string>();
        const start = k.geld;
        const stroom = { ...(k.geldstromen ?? { inkomsten: 0, uitgaven: 0 }) };
        for (let n = 0; n < 1500; n++) {
          nu += r() * 2 * UUR;
          // De beheerder geeft af en toe geld, zodat ook dure dingen langskomen.
          if (n % 200 === 0) {
            const u = doeBeheer(k, { d: 'geld', b: 900_000, reden: 'Proef' }, NL, nu);
            if ('fout' in u) throw new Error(u.fout);
            k = u.k!;
          }
          const d = een(['po', 'br', 'am'] as Dienst[])!,
            post = een(k.posten) ?? '',
            mens = een(k.mensen)?.id ?? '',
            wagen = een(k.wagens)?.id ?? '',
            a = een<KorpsActie>([
              { d: 'wagen', rol: een(Object.keys(WAGEN) as Rol[])!, post },
              { d: 'aanname', dienst: d, id: een(k.soll[d])?.id ?? BASIS_AANNAME, post },
              { d: 'aanname', dienst: d, id: BASIS_AANNAME, post },
              { d: 'hang', id: een(k.wagens)?.id ?? '', hang: r() < 0.3 ? null : een(HANGERS)! },
              { d: 'hangnaar', id: een(k.wagens.filter((w) => w.hang))?.id ?? '', naar: een(k.wagens)?.id ?? '' },
              ...(([type]) => [{ d: 'wagen', rol: UITVOERING[type].rol, type, post } as const])([een(UITVOERINGEN)!]),
              { d: 'verkoop', id: wagen },
              {
                d: 'bak',
                id: een(k.wagens.filter(isHaakarm))?.id ?? wagen,
                bak: een(BAKKEN)!,
                wat: een(['koop', 'zet', 'verkoop'] as const)!,
              },
              {
                d: 'baknaar',
                id: een(k.wagens.filter((w) => w.bakken))?.id ?? '',
                bak: een(BAKKEN)!,
                naar: een(k.wagens.filter(isHaakarm))?.id ?? '',
              },
              { d: 'ontsla', id: mens },
              { d: 'zet', wat: 'mens', id: mens, post },
              { d: 'zet', wat: 'wagen', id: wagen, post },
              { d: 'plaats', id: mens, wagen: een(['', '-', wagen])! },
              { d: 'school', dienst: d, ...(r() < 0.5 ? { plek: een(NL.school)!.naam } : {}) },
              { d: 'platform', id: post },
              { d: 'partner', id: een(NL.zorg)!.id },
              { d: 'bouw', id: post, deel: een(BOUWDELEN)! },
              { d: 'schooluitbreid', dienst: d },
              { d: 'les', ids: [mens, een(k.mensen)?.id ?? ''], spec: een(Object.keys(OPLEIDING) as Spec[])! },
              { d: 'les', ids: [mens], spec: een(Object.keys(OPLEIDING) as Spec[])!, wagen },
              { d: 'post', id: een(r() < 0.2 ? KAZERNES : NL.post)!.id },
              { d: 'sluit', id: post },
              { d: 'raap' },
              { d: 'vak', id: post, vak: een([null, 'water', 'natuur', 'snelweg'] as const)! },
              { d: 'uit', id: wagen, uit: r() < 0.5 },
              { d: 'oefen', id: wagen },
              { d: 'noem', id: wagen, naam: een(['Rex 1', 'PO 24-01', 'zonder', `K ${Math.floor(r() * 99)}`])! },
              { d: 'uren', id: wagen, uren: een([null, [7, 19], [19, 7], [5, 5]] as ([number, number] | null)[])! },
              { d: 'beurt', ids: [wagen] },
              {
                d: 'rondes',
                lijst: een([[], [{ id: 'r1', naam: 'Centrum', punten: [NL.post[0].ll, NL.post[1].ll] }]])! as never,
              },
            ])!,
            voor = JSON.stringify(k),
            u = doeKorps(k, a, NL, nu, Math.floor(r() * 1e9));
          // Een keuze verandert nooit het korps dat erin ging; anders kan een mislukte koop toch iets kosten.
          expect(JSON.stringify(k)).toBe(voor);
          if ('fout' in u) {
            expect(u.fout.length).toBeGreaterThan(5);
            continue;
          }
          k = u.k!;
          gelukt++;
          soorten.add(a.d);
          expect(Number.isInteger(k.geld) && k.geld >= 0, `${n} ${a.d} ${k.geld}`).toBe(true);
          // Niemand en niets staat dubbel, en alles hoort bij een post die er is.
          expect(new Set(k.mensen.map((m) => m.id)).size).toBe(k.mensen.length);
          expect(new Set(k.wagens.map((w) => w.id)).size).toBe(k.wagens.length);
          for (const x of [...k.mensen, ...k.wagens]) expect(k.posten, `${n} ${a.d}`).toContain(x.post);
          for (const m of k.mensen) expect(magWerken(m, NL.opPost.get(m.post)!.soort), `${n} ${a.d}`).toBe(true);
          for (const w of k.wagens) expect(magOp(w, NL.opPost.get(w.post)!.soort), `${n} ${a.d}`).toBe(true);
          const rijdt = [...bemanning(k).values()].flatMap((b) => b.mensen.map((m) => m.id));
          expect(new Set(rijdt).size, `${n} ${a.d}: iemand rijdt op twee voertuigen`).toBe(rijdt.length);
          for (const id of rijdt)
            expect(k.mensen.find((m) => m.id === id)!.les, 'wie leert, rijdt niet').toBeUndefined();
          expect(inzetbaar(k).length).toBeLessThanOrEqual(k.wagens.length);
        }
        const g = k.geldstromen!;
        expect(start + (g.inkomsten - stroom.inkomsten) - (g.uitgaven - stroom.uitgaven)).toBe(k.geld);
        expect(gelukt).toBeGreaterThan(120);
        for (const x of ['wagen', 'aanname', 'school', 'les', 'ontsla', 'verkoop', 'post'])
          expect([...soorten]).toContain(x);
      });
  },
);
