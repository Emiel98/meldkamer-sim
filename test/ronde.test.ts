import { describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { adressen, afstandM, plek, type LL } from '../src/spel/gebied';
import { haltes, keurRondes, MAXPUNTEN, straatBij, type Ronde } from '../src/spel/ronde';
import { schat, type Routes } from '../src/spel/route';
import { doe, nieuwSpel, stap, vrij, type Spel } from '../src/spel/sim';
import { betrouwbaar } from '../src/spel/sync';

const R: Routes = (a, b) => schat(a, b);
const rustig = (): Spel => {
  const s = nieuwSpel({ duur: 1e6, drukte: 'rustig', opties: { pager: false, meldt: 0 } }, 5);
  s.rooster = [];
  s.gepland = 1e9;
  return s;
};
/** Drie straten bij elkaar in de buurt. */
function route(): Ronde {
  const l = adressen().filter((p) => !/^[AN]\d/.test(p.straat)),
    a = l[0],
    bij = l.filter((p) => afstandM(p.ll, a.ll) > 300).sort((x, y) => afstandM(x.ll, a.ll) - afstandM(y.ll, a.ll));
  return { id: 'r1', naam: 'Centrum', punten: [a.ll, bij[0].ll, bij[1].ll] };
}

describe('eigen surveillanceroutes', () => {
  it('keurt naam, punten en aantal', () => {
    const r = route();
    expect(keurRondes([r])).toHaveLength(1);
    expect(keurRondes([{ ...r, naam: ' <b>Noord</b> ' }])).toMatchObject([{ naam: 'bNoordb' }]);
    for (const x of [
      'x',
      [{ ...r, naam: '' }],
      [{ ...r, punten: [r.punten[0]] }],
      [
        {
          ...r,
          punten: [
            [1, 1],
            [2, 2],
          ],
        },
      ],
      [{ ...r, punten: Array(MAXPUNTEN + 1).fill(r.punten[0]) }],
      [r, r],
      [{ ...r, id: '../x' }],
      Array.from({ length: 11 }, (_, n) => ({ ...r, id: `r${n}` })),
    ])
      expect(keurRondes(x), JSON.stringify(x).slice(0, 80)).toHaveProperty('fout');
  });
  it('legt elk punt op een straat, en een route ver weg telt hier niet', () => {
    const r = route();
    expect(haltes(r)).toHaveLength(3);
    expect(straatBij(r.punten[0])!.ll).toEqual(r.punten[0]);
    expect(straatBij([4.9, 52.37] as LL)).toBeUndefined();
    expect(
      haltes({
        ...r,
        punten: [
          [4.9, 52.37],
          [4.95, 52.37],
        ],
      }),
    ).toEqual([]);
  });
  it('rijdt de punten op volgorde en gaat na een melding verder waar hij was', () => {
    const s = rustig(),
      r = route(),
      l = haltes(r),
      e = s.eenheden.find((x) => vast(x.id).rol === 'NH' && vrij(x))!;
    doe(s, { d: 'surveilleer', eenheid: e.id, aan: true, ronde: 'r1' }, R);
    expect(e.surv).toBeUndefined();
    doe(s, { d: 'rondes', lijst: [r] }, R);
    doe(s, { d: 'surveilleer', eenheid: e.id, aan: true, ronde: 'r1' }, R);
    expect(e.ronde).toBe('r1');
    expect(betrouwbaar(s)).toBe(true);
    const langs: string[] = [];
    for (let t = 0; t < 6000 && langs.length < 7; t++) {
      stap(s, 1, R);
      if (!e.rit && e.plek !== langs.at(-1) && l.includes(e.plek)) langs.push(e.plek);
    }
    expect(langs.slice(0, 7)).toEqual([...l, ...l, l[0]]);
    const n = e.rondeNr!;
    doe(s, { d: 'nieuw', veld: { plek: adressen()[9].id, soort: 'ruzie', prio: 2 } as never }, R);
    const i = s.incidenten.at(-1)!;
    doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    for (let t = 0; t < 30; t++) stap(s, 1, R);
    expect(e.incident).toBe(i.id);
    doe(s, { d: 'sluit', incident: i.id }, R);
    for (let t = 0; t < 3000 && e.rit?.naar !== l[n] && e.plek !== l[n]; t++) stap(s, 1, R);
    expect([e.rit?.naar, e.plek]).toContain(l[n]);
  });
  it('gaat gewoon rondjes rijden als de route wordt weggehaald, en stopt op verzoek', () => {
    const s = rustig(),
      e = s.eenheden.find((x) => vast(x.id).rol === 'NH' && vrij(x))!;
    doe(s, { d: 'rondes', lijst: [route()] }, R);
    doe(s, { d: 'surveilleer', eenheid: e.id, aan: true, ronde: 'r1' }, R);
    doe(s, { d: 'rondes', lijst: [] }, R);
    for (let t = 0; t < 1500; t++) stap(s, 1, R);
    expect(e.ronde).toBeUndefined();
    expect(e.surv).toBeTruthy();
    doe(s, { d: 'surveilleer', eenheid: e.id, aan: false }, R);
    for (let t = 0; t < 3000 && e.rit; t++) stap(s, 1, R);
    expect(plek(e.plek).id).toBe(vast(e.id).thuis);
  });
  it('laat een punt liggen waar je het zet, en de eenheid rijdt erheen', () => {
    const [a, b] = route().punten,
      los: LL = [(a[0] * 2 + b[0]) / 3 + 0.0007, (a[1] * 2 + b[1]) / 3 + 0.0007],
      [eerste, tweede] = haltes({ id: 'x', naam: 'Los', punten: [a, los] });
    expect(afstandM(plek(eerste).ll, a)).toBeLessThan(15);
    expect(afstandM(plek(tweede).ll, los)).toBeLessThan(15);
    expect(plek('rp:5.90000:52.00000').straat).toBeTruthy();
  });
});
