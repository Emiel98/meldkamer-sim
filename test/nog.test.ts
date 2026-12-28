import { describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { STANDAARD } from '../src/spel/kamer';
import { MELDINGEN } from '../src/spel/meldingen';
import { schat, type Routes } from '../src/spel/route';
import { doe, gesprekNu, type Incident, nieuwSpel, nogDuur, type Spel, stap, zaakVan } from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b);
function maak(id: string): { s: Spel; i: Incident } {
  const s = nieuwSpel(
    { duur: 1e6, drukte: 'rustig', kamer: STANDAARD, opties: { spraak: false, pager: false, meldt: 0 } },
    5,
  );
  s.rooster = [];
  s.gepland = 1e9;
  doe(s, { d: 'extra', m: id, w: 1 }, R);
  stap(s, 1, R);
  doe(s, { d: 'neemop', id: s.gesprekken.at(-1)!.id }, R);
  const { m, w } = zaakVan(s, gesprekNu(s)!.zaak);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  doe(s, { d: 'ophangen' }, R);
  return { s, i: s.incidenten.at(-1)! };
}
/** Stuurt precies wat er nodig is. */
function stuur(s: Spel, i: Incident): boolean {
  for (const x of zaakVan(s, i.zaak).m.nodig) {
    const l = s.eenheden.filter(
      (e) => x.rol.includes(vast(e.id).rol) && ['VR', 'OP'].includes(e.status) && !i.keuze.includes(e.id),
    );
    if (l.length < x.n) return false;
    for (const e of l.slice(0, x.n)) doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R);
  }
  doe(s, { d: 'alarmeer', incident: i.id }, R);
  return true;
}
const min = (s: Spel, i: Incident): number => nogDuur(s, i)!.sec!;

describe('hoe lang een melding nog duurt, voor het beheer', () => {
  it('zegt wie er nog niet is gestuurd, en gokt dan geen tijd', () => {
    const { s, i } = maak('container');
    const n = nogDuur(s, i)!;
    expect(n.sec).toBeUndefined();
    expect(n.bij.join()).toContain('Nog niet gestuurd');
    expect(n.werk).toBeGreaterThan(60);
  });
  it('is niets meer als de melding klaar is', () => {
    const { s, i } = maak('container');
    stuur(s, i);
    for (let t = 0; t < 6000 && i.status === 'open'; t++) stap(s, 1, R);
    expect(i.status).toBe('afgehandeld');
    expect(nogDuur(s, i)).toBeNull();
  });
  it('klopt ongeveer zodra alle hulp er is', () => {
    const mis: string[] = [];
    let n = 0;
    for (const m of MELDINGEN.filter(
      (x) => x.nodig.length && !x.later && !x.erger && !x.extern && !x.lastig && !x.lijn && !x.jacht,
    )) {
      const { s, i } = maak(m.id);
      if (!stuur(s, i)) continue;
      for (let t = 0; t < 4000 && i.compleet === undefined && i.status === 'open'; t++) stap(s, 1, R);
      if (i.compleet === undefined || i.status !== 'open' || !nogDuur(s, i)) continue;
      const zeg = min(s, i),
        van = s.tijd;
      if (Number.isNaN(zeg) || zeg === undefined) continue;
      const vroeg = s.porto.length;
      for (let t = 0; t < 4000 && i.status === 'open'; t++) stap(s, 1, R);
      // Vroeg een eenheid onderweg om meer, dan kon niemand dit weten.
      if (i.status === 'open' || s.porto.slice(vroeg).some((p) => p.vraag)) continue;
      n++;
      if (Math.abs(s.tijd - van - zeg) > 120) mis.push(`${m.id}: ${zeg} werd ${Math.round(s.tijd - van)}`);
      if (n >= 60) break;
    }
    expect(n).toBeGreaterThan(20);
    expect(mis).toEqual([]);
  });
});
