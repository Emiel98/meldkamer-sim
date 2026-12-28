import { afterEach, describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { adressen } from '../src/spel/gebied';
import { salaris } from '../src/spel/korps';
import { MELDINGEN } from '../src/spel/meldingen';
import { regels, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import {
  agendaOpen,
  doe,
  nieuwSpel,
  planMist,
  PLANSOORT,
  punten,
  stap,
  type Gepland,
  type Spel,
} from '../src/spel/sim';
import { betrouwbaar } from '../src/spel/sync';

const R: Routes = (a, b) => schat(a, b);
const stil = (begin = 15 * 3600): Spel => {
  const s = nieuwSpel({ duur: 1e6, drukte: 'rustig', begin, opties: { pager: false, meldt: 0 } }, 5);
  s.rooster = [];
  s.gepland = 1e9;
  return s;
};
const zet = (s: Spel, x: Partial<Gepland> = {}): Gepland => {
  const g: Gepland = {
    id: 'a1',
    soort: 'voetbal',
    plek: adressen()[3].id,
    van: 1200,
    tot: 3000,
    wie: [],
    goed: 0,
    ...x,
  };
  s.agenda = [g];
  s.agendaOp = 1e9;
  return g;
};
const loop = (s: Spel, t: number): void => {
  while (s.tijd < t) stap(s, 1, R);
};
afterEach(() => zetRegels(STANDAARDREGELS));

describe('geplande inzetten', () => {
  it('komen vanzelf, met een plek en een tijd die nog moet komen', () => {
    const s = nieuwSpel({ duur: 1e6, drukte: 'normaal', begin: 15 * 3600 }, 5);
    loop(s, 3600);
    expect(s.agenda!.length).toBeGreaterThan(0);
    const g = s.agenda![0];
    expect(g.tot).toBeGreaterThan(g.van);
    expect(betrouwbaar(s)).toBe(true);
    expect(betrouwbaar({ ...s, agenda: [{ ...g, soort: 'feest' as never }] })).toBe(false);
  });
  it('vraagt om indelen, rijdt er op tijd heen en geeft een hoog cijfer', () => {
    const s = stil(),
      g = zet(s);
    expect(punten(s).some((p) => p.soort === 'agenda')).toBe(true);
    doe(s, { d: 'agenda', id: 'a1' }, R);
    expect(g.wie).toHaveLength(2);
    expect(planMist(g)).toEqual([]);
    expect(punten(s).some((p) => p.soort === 'agenda')).toBe(false);
    loop(s, 1210);
    for (const x of g.wie) expect(s.eenheden.find((e) => e.id === x)).toMatchObject({ plek: g.plek, status: 'SB' });
    const wie = g.wie;
    loop(s, 3001);
    expect(agendaOpen(s)).toEqual([]);
    expect(s.cijfers.at(-1)).toMatchObject({ titel: 'Voetbalwedstrijd', cijfer: 10 });
    expect(s.gesprekken).toEqual([]);
    loop(s, 5000);
    for (const x of wie) expect(s.eenheden.find((e) => e.id === x)!.plek).toBe(vast(x).thuis);
  });
  it('zonder hulp loopt het uit de hand, op die plek, met een laag cijfer', () => {
    const s = stil(),
      g = zet(s);
    loop(s, 2400);
    expect(g.onrust).toBe(true);
    const z = Object.values(s.zaken).find((x) => x.m === 'langsdelijn' || x.m === 'vechten')!;
    expect(z.waar!.plek).toBe(g.plek);
    loop(s, 3001);
    expect(s.cijfers.find((c) => c.titel === 'Voetbalwedstrijd')!.cijfer).toBe(1);
  });
  it('wie voor een melding weg moest, komt daarna terug', () => {
    const s = stil(),
      g = zet(s);
    doe(s, { d: 'agenda', id: 'a1' }, R);
    loop(s, 1400);
    const x = g.wie[0],
      e = s.eenheden.find((q) => q.id === x)!;
    doe(s, { d: 'nieuw', veld: { plek: adressen()[20].id, soort: 'ruzie', prio: 1 } as never }, R);
    const i = s.incidenten.at(-1)!;
    doe(s, { d: 'keuze', incident: i.id, eenheid: x }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    loop(s, 1500);
    expect(e.incident).toBe(i.id);
    doe(s, { d: 'sluit', incident: i.id }, R);
    loop(s, 2800);
    expect(e.plek).toBe(g.plek);
    loop(s, 3001);
    expect(s.cijfers.at(-1)!.cijfer).toBeGreaterThan(6);
  });
  it('eraf halen of terug naar de post laat de eenheid ook echt gaan', () => {
    const s = stil(),
      g = zet(s);
    doe(s, { d: 'agenda', id: 'a1' }, R);
    const [a, b] = g.wie;
    loop(s, 1300);
    doe(s, { d: 'agenda', id: 'a1', eenheid: a }, R);
    doe(s, { d: 'voorpost', eenheid: b, plek: vast(b).thuis }, R);
    expect(g.wie).toEqual([]);
    loop(s, 2300);
    for (const x of [a, b]) expect(s.eenheden.find((e) => e.id === x)!.plek).toBe(vast(x).thuis);
  });
  it('betaalt wat het beheer instelt en kan uit', () => {
    const vol = salaris('gepland', 7.5);
    expect(vol).toBe(2500);
    zetRegels({ ...regels(), plus: { planLoon: 5000, planAan: 0 } });
    expect(salaris('gepland', 7.5)).toBe(5000);
    const s = nieuwSpel({ duur: 1e6, drukte: 'normaal', begin: 15 * 3600 }, 5);
    loop(s, 4000);
    expect(s.agenda ?? []).toEqual([]);
    // Ook wie geen meldingen wil, krijgt niets.
    zetRegels(STANDAARDREGELS);
    const leeg = stil();
    loop(leeg, 4000);
    expect(leeg.agenda ?? []).toEqual([]);
  });
  it('gebruikt alleen meldingen die bestaan', () => {
    for (const q of Object.values(PLANSOORT))
      for (const m of q.mis)
        expect(
          MELDINGEN.some((x) => x.id === m),
          m,
        ).toBe(true);
  });
});
