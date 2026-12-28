import { expect, it } from 'vitest';
import { adressen, plek } from '../src/spel/gebied';
import { STANDAARD } from '../src/spel/kamer';
import { schat, type Routes } from '../src/spel/route';
import { doe, gesprekNu, type Incident, nieuwSpel, type Spel, stap, zaakVan } from '../src/spel/sim';
import { samenMet } from '../src/spel/sim/samenvoegen';

const R: Routes = (a, b) => schat(a, b);
function begin(m: string, zaad = 5): Spel {
  const s = nieuwSpel({ duur: 7200, drukte: 'rustig', kamer: STANDAARD }, zaad);
  s.rooster = [];
  s.gepland = 1e9;
  doe(s, { d: 'extra', m, w: 1 }, R);
  return s;
}
const loop = (s: Spel, n: number): void => {
  for (let t = 0; t < n; t++) stap(s, 1, R);
};
/** Neemt op, vult het echte adres in en maakt een incident. */
function maak(s: Spel): Incident {
  loop(s, 1);
  doe(s, { d: 'neemop', id: s.gesprekken.find((g) => g.status === 'belt')!.id }, R);
  const { m, w } = zaakVan(s, gesprekNu(s)!.zaak);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  doe(s, { d: 'ophangen' }, R);
  return s.incidenten.at(-1)!;
}
/** Er belt nog iemand over hetzelfde. */
function nogEen(s: Spel, i: Incident): Incident {
  s.zaken[i.zaak].dubbelOp = s.tijd;
  loop(s, 1);
  return maak(s);
}
const stuur = (s: Spel, i: Incident): void => {
  doe(s, { d: 'voorstel', incident: i.id }, R);
  doe(s, { d: 'alarmeer', incident: i.id }, R);
};
/** Niets mag nog naar een incident wijzen dat er niet meer is. */
function heel(s: Spel): void {
  const ids = new Set(s.incidenten.map((i) => i.id));
  for (const l of [s.eenheden, s.gesprekken, s.porto, s.straks, s.log])
    for (const x of l) if (x.incident) expect(ids).toContain(x.incident);
  for (const x of Object.values(s.actief)) if (x) expect(ids).toContain(x);
  for (const i of s.incidenten) expect(s.zaken[i.zaak]).toBeDefined();
  for (const g of s.gesprekken) expect(s.zaken[g.zaak]).toBeDefined();
  for (const i of s.incidenten) expect(new Set(i.eenheden).size).toBe(i.eenheden.length);
}
function speelUit(s: Spel, i: Incident): void {
  for (let t = 0; t < 6000 && s.incidenten.find((x) => x.id === i.id)?.status === 'open'; t++) {
    stap(s, 1, R);
    for (const e of s.eenheden) {
      if (e.sa) doe(s, { d: 'kom', eenheid: e.id }, R);
      if (e.mislukt && e.incident) doe(s, { d: 'opnieuw', incident: e.incident, eenheid: e.id }, R);
    }
    for (const p of s.porto) if (p.vraag && p.antwoord === undefined) doe(s, { d: 'porto', id: p.id }, R);
  }
}

it('twee bellers over hetzelfde: alles gaat mee en er blijft één incident over', () => {
  const s = begin('burenruzie'),
    a = maak(s),
    b = nogEen(s, a);
  expect(b.zaak).toBe(a.zaak);
  stuur(s, a);
  stuur(s, b);
  doe(s, { d: 'notitie', incident: b.id, tekst: 'Tweede beller hoort glas' }, R);
  doe(s, { d: 'gevaar', incident: b.id, wat: 'wapen' }, R);
  const alles = [...a.eenheden, ...b.eenheden],
    alarmen = a.alarmen.length + b.alarmen.length;
  expect(b.eenheden.length).toBeGreaterThan(0);
  expect(samenMet(s, a)).toEqual([b]);
  doe(s, { d: 'samen', incident: a.id, met: b.id }, R);
  expect(s.incidenten).toEqual([a]);
  expect(a.eenheden).toEqual(alles);
  expect(a.alarmen.map((x) => x.nr)).toEqual(Array.from({ length: alarmen }, (_, n) => n + 1));
  expect(a.gevaren).toContain('wapen');
  expect(a.kladblok.map((n) => n.tekst)).toContain('Tweede beller hoort glas');
  expect(a.kladblok.at(-1)!.tekst).toBe(`Samengevoegd met ${b.id}`);
  heel(s);
  speelUit(s, a);
  heel(s);
  expect(s.incidenten[0].status).not.toBe('open');
  doe(s, { d: 'sluit', incident: a.id }, R);
  expect(s.cijfers).toHaveLength(1);
  loop(s, 1800);
  // Iedereen is weer vrij, ook wie van het andere incident kwam.
  for (const x of alles) expect(s.eenheden.find((e) => e.id === x)!.incident).toBeUndefined();
});

it('samenvoegen scheelt het punt dat je kwijt bent met twee incidenten', () => {
  const cijfer = (samen: boolean): number => {
    const s = begin('burenruzie'),
      a = maak(s),
      b = nogEen(s, a);
    stuur(s, a);
    stuur(s, b);
    if (samen) doe(s, { d: 'samen', incident: a.id, met: b.id }, R);
    speelUit(s, a);
    for (const i of [...s.incidenten]) doe(s, { d: 'sluit', incident: i.id }, R);
    return s.cijfers[0].cijfer;
  };
  expect(cijfer(true)).toBeGreaterThan(cijfer(false));
});

it.each(['zelf blijft', 'beller blijft'])('een eigen incident zonder beller: %s', (hoe) => {
  const s = begin('burenruzie'),
    a = maak(s);
  doe(s, { d: 'nieuw', veld: { plek: a.plek, soort: a.soort, prio: 2 } }, R);
  const eigen = s.incidenten.at(-1)!,
    zaak = a.zaak;
  stuur(s, eigen);
  while (!Object.keys(eigen.terplaatse).length && s.tijd < 3000) stap(s, 1, R);
  const [i, j] = hoe === 'zelf blijft' ? [eigen, a] : [a, eigen];
  doe(s, { d: 'samen', incident: i.id, met: j.id }, R);
  expect(s.incidenten).toEqual([i]);
  expect(i.zaak).toBe(zaak);
  expect(Object.keys(i.terplaatse).length).toBeGreaterThan(0);
  heel(s);
  speelUit(s, i);
  expect(i.status).not.toBe('open');
  heel(s);
});

it('stond het andere incident op een verkeerd adres, dan rijden die eenheden door', () => {
  const s = begin('burenruzie'),
    a = maak(s),
    b = nogEen(s, a),
    echt = plek(a.plek!);
  doe(
    s,
    { d: 'plek', p: { ...echt, id: 'x1-1', straat: 'Verkeerde straat', ll: [echt.ll[0], echt.ll[1] + 0.003] } },
    R,
  );
  doe(s, { d: 'form', incident: b.id, veld: { plek: 'x1-1' } }, R);
  stuur(s, b);
  while (!Object.keys(b.terplaatse).length && s.tijd < 3000) stap(s, 1, R);
  const e = s.eenheden.find((x) => x.incident === b.id && x.status === 'TP')!;
  expect(e).toBeDefined();
  doe(s, { d: 'samen', incident: a.id, met: b.id }, R);
  expect(e.status).toBe('AR');
  expect(a.terplaatse[e.id]).toBeUndefined();
  loop(s, 600);
  expect(a.terplaatse[e.id]).toBeDefined();
  heel(s);
});

it('twee verschillende meldingen blijven los, en ver uit elkaar kan niet', () => {
  const s = begin('burenruzie'),
    a = maak(s);
  doe(s, { d: 'extra', m: 'hart', w: 3 }, R);
  const b = maak(s),
    ver = adressen().find((p) => Math.abs(p.ll[1] - plek(a.plek!).ll[1]) > 0.02)!;
  expect(b.zaak).not.toBe(a.zaak);
  doe(s, { d: 'form', incident: b.id, veld: { plek: ver.id } }, R);
  expect(samenMet(s, a)).toEqual([]);
  // Zet je ze op hetzelfde adres, dan staan ze in de lijst. Het spel zegt pas bij het samenvoegen dat het niet klopt.
  doe(s, { d: 'form', incident: b.id, veld: { plek: a.plek } }, R);
  expect(samenMet(s, a)).toEqual([b]);
  doe(s, { d: 'samen', incident: a.id, met: b.id }, R);
  expect(s.incidenten).toHaveLength(2);
  expect(a.kladblok.at(-1)!.tekst).toContain('is niet samengevoegd');
  doe(s, { d: 'samen', incident: a.id, met: a.id }, R);
  doe(s, { d: 'samen', incident: a.id, met: 'bestaat-niet' }, R);
  expect(s.incidenten).toHaveLength(2);
  heel(s);
});
