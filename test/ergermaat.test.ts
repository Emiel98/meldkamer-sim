import { describe, expect, it } from 'vitest';
import { erbijBij, type Ergermaat, isMaat, matenBij, omgevingBij, opMaat } from '../src/spel/ergermaat';
import { vast } from '../src/spel/eenheden';
import { splits, vulAan } from '../src/spel/geheim';
import { melding, MELDINGEN, stuurbaar } from '../src/spel/meldingen';
import { schat, type Routes } from '../src/spel/route';
import { doe, eenheid, incidentNu, nieuwSpel, nodigNu, stap, zaakVan, type Spel } from '../src/spel/sim';
import { aankomst } from '../src/spel/sim/stap';
import { Zender } from '../src/spel/sync';

const R: Routes = (a, b) => schat(a, b);
const tel = (l: { n: number }[]): number => l.reduce((a, b) => a + b.n, 0);
/** Een melding voor één politiewagen die erger kan worden met nog een wagen erbij. */
const M = MELDINGEN.find(
  (m) =>
    m.erger &&
    !m.jacht &&
    !m.later &&
    m.nodig.length === 1 &&
    m.nodig[0].rol[0] === 'NH' &&
    m.nodig[0].n === 1 &&
    m.erger[0].nodig.some((x) => x.rol[0] === 'NH'),
)!;

/** Het beheer stuurt deze melding, en de eerste politiewagen is er meteen. */
function gestuurd(e?: Ergermaat, id = M.id): { s: Spel; zaak: string } {
  const s = nieuwSpel(
    { duur: 1e6, drukte: 'rustig', opties: { pager: false, spraak: false, uitmelden: false, meldt: 100 } },
    5,
  );
  s.rooster = [];
  s.gepland = 1e9;
  stap(s, 1, R);
  expect(doe(s, { d: 'extra', m: id, w: 0, ...(e ? { e } : {}) }, R)).toBeUndefined();
  const g = s.gesprekken.at(-1)!,
    { m: x, w } = zaakVan(s, g.zaak);
  doe(s, { d: 'neemop', id: g.id }, R);
  for (const v of ['adres', 'plaats', ...x.sleutel]) doe(s, { d: 'vraag', id: v }, R);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: x.soort[0], prio: x.prio } }, R);
  doe(s, { d: 'maak' }, R);
  const i = incidentNu(s)!,
    a = s.eenheden.find((u) => vast(u.id).rol === 'NH' && !u.incident)!.id,
    u = eenheid(s, a);
  doe(s, { d: 'ophangen' }, R);
  i.eenheden.push(a);
  i.ingezet.push(a);
  Object.assign(u, { incident: i.id, plek: i.plek!, status: 'TP' });
  delete u.tot;
  aankomst(s, i, u);
  return { s, zaak: g.zaak };
}
const na = (s: Spel, sec: number): void => {
  for (let t = 0; t < sec; t++) stap(s, 1, R);
};

describe('hoe erg een gestuurde melding wordt', () => {
  it('bij elke melding loopt de hulp op van licht naar zwaar', () => {
    for (const m of stuurbaar().filter((x) => x.erger)) {
      const [l, e, z] = (['licht', 'erg', 'zwaar'] as const).map((x) => tel(erbijBij(m, x)));
      expect(l <= e && e <= z, m.id).toBe(true);
      expect(erbijBij(m, 'nee')).toEqual([]);
      for (const x of m.erger!) {
        expect(opMaat(m, x, 'zwaar').prio).toBe(1);
        expect(opMaat(m, x, 'licht').prio).toBeUndefined();
        expect(opMaat(m, x)).toBe(x);
      }
      expect(matenBij(m)).toEqual(expect.arrayContaining(['nee', 'erg']));
    }
  });
  it('van een helikopter komt er nooit een tweede bij', () => {
    for (const m of stuurbaar().filter((x) => x.erger)) {
      const heli = (x: Ergermaat): number => tel(erbijBij(m, x).filter((q) => q.rol[0] === 'HEP'));
      expect(heli('zwaar'), m.id).toBe(heli('erg'));
    }
  });
  it('nee blijft altijd klein, veel erger gebeurt altijd en snel', () => {
    const n = gestuurd('nee');
    na(n.s, 400);
    expect(n.s.zaken[n.zaak].erger?.n ?? 0).toBe(0);
    const z = gestuurd('zwaar');
    na(z.s, 45);
    expect(z.s.zaken[z.zaak].erger?.n).toBe(1);
    expect(tel(nodigNu(z.s.zaken[z.zaak]))).toBeGreaterThan(tel(M.nodig));
  });
  it('zonder keuze staat er niets extra in de dienst', () => {
    const { s, zaak } = gestuurd();
    expect('maat' in s.zaken[zaak]).toBe(false);
  });
  it('een melding die niet erger kan worden, negeert de keuze', () => {
    const m = MELDINGEN.find((x) => !x.erger && !x.jacht && x.nodig[0]?.rol[0] === 'NH')!,
      { s, zaak } = gestuurd('zwaar', m.id);
    expect('maat' in s.zaken[zaak]).toBe(false);
  });
  it('een medespeler ziet de keuze niet, en wie overneemt krijgt hem terug', () => {
    const { s, zaak } = gestuurd('zwaar'),
      p = splits(JSON.parse(JSON.stringify(new Zender().maak(s))))!;
    expect(JSON.stringify(p.open)).not.toContain('"maat"');
    expect(JSON.stringify(p.geheim)).toContain('"maat":"zwaar"');
    const kaal = JSON.parse(JSON.stringify(s)) as Spel;
    delete kaal.zaken[zaak].maat;
    vulAan(kaal, p.geheim);
    expect(kaal.zaken[zaak].maat).toBe('zwaar');
  });
  it('alleen bekende keuzes tellen', () => {
    for (const x of ['', 'heel erg', 'toString', 3, null]) expect(isMaat(x)).toBe(false);
  });
});

describe('omgeving bij een melding van het beheer', () => {
  it('zegt of er een NL-Alert, GRIP of Burgernet bij komt', () => {
    expect(omgevingBij(melding('rampwinkel'))).toMatchObject({ nl: true, grip: 2 });
    const met = (k: 'nl' | 'burger'): number => MELDINGEN.filter((m) => omgevingBij(m)[k]).length;
    expect(met('nl')).toBeGreaterThan(20);
    expect(met('burger')).toBeGreaterThan(20);
  });
  it('telt elk voertuig één keer, ook als meer stappen erom vragen', () => {
    for (const m of MELDINGEN.filter((x) => x.erger)) {
      const l = erbijBij(m, 'zwaar').map((x) => (x.rol.includes('NH') ? 'NH' : [...x.rol].sort().join()));
      expect(new Set(l).size, m.id).toBe(l.length);
    }
  });
});
