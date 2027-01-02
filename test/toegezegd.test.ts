import { describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { STANDAARD } from '../src/spel/kamer';
import { schat, type Routes } from '../src/spel/route';
import { doe, gesprekNu, nieuwSpel, type Spel, stap, zaakVan } from '../src/spel/sim';
import { wachtTekst } from '../src/spel/sim/kiezen';

const R: Routes = (a, b) => schat(a, b);
/** Twee groepen op een plein: de politie staat er al, en één gewonde moet mee. Alle ambulances zijn ergens anders bezig. */
function plein(): { s: Spel; i: Spel['incidenten'][number]; amb: string } {
  const s = nieuwSpel({ duur: 1e6, drukte: 'rustig', kamer: STANDAARD, opties: { spraak: false } }, 5);
  s.rooster = [];
  s.gepland = 1e9;
  doe(s, { d: 'extra', m: 'pleingroep', w: 1 }, R);
  stap(s, 1, R);
  doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
  const { m, w } = zaakVan(s, gesprekNu(s)!.zaak);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  doe(s, { d: 'ophangen' }, R);
  const i = s.incidenten[0];
  for (const e of s.eenheden.filter((x) => vast(x.id).rol === 'NH').slice(0, 3)) {
    e.status = 'TP';
    e.plek = i.plek!;
    e.incident = i.id;
    i.eenheden.push(e.id);
    i.ingezet.push(e.id);
    i.terplaatse[e.id] = s.tijd;
  }
  const amb = s.eenheden.filter((x) => vast(x.id).rol === 'AMB');
  for (const e of amb) {
    e.status = 'OV';
    e.tot = 1e7;
  }
  return { s, i, amb: amb[0].id };
}
const vragen = (s: Spel): number => s.porto.filter((p) => p.van === 'e' && p.vraag && p.rol?.includes('AMB')).length;

describe('hulp die al is toegezegd', () => {
  it('zonder ambulance blijft de eenheid erom vragen', () => {
    const { s } = plein();
    for (let k = 0; k < 900; k++) stap(s, 1, R);
    expect(vragen(s)).toBeGreaterThan(1);
  });
  it('komt er een zodra hij vrij is, dan vraagt niemand het nog een keer', () => {
    const { s, i, amb } = plein();
    for (let k = 0; k < 5; k++) stap(s, 1, R);
    const e = s.eenheden.find((x) => x.id === amb)!;
    doe(s, { d: 'hierna', incident: i.id, eenheid: amb }, R);
    expect(e.hierna?.length).toBe(1);
    e.tot = 1e7;
    const n = vragen(s);
    for (let k = 0; k < 900; k++) stap(s, 1, R);
    expect(vragen(s)).toBe(n);
    expect(s.porto.some((p) => p.tekst === 'Wij wachten op een ambulance voor twee hoofdwonden.')).toBe(true);
    // Vervalt die toezegging, dan vraagt hij het weer.
    doe(s, { d: 'hierna', incident: i.id, eenheid: amb }, R);
    for (let k = 0; k < 400; k++) stap(s, 1, R);
    expect(vragen(s)).toBeGreaterThan(n);
  });
  it('de zin blijft goed Nederlands', () => {
    expect(wachtTekst('Hij is weg. Graag een hond erbij.')).toBe('Hij is weg. Wij wachten op een hond.');
    expect(wachtTekst('Alles is rustig.')).toBe('Alles is rustig.');
  });
  it('na kom maar zegt een eenheid alles achter elkaar, tot en met zijn vraag', () => {
    const { s, i } = plein(),
      e = s.eenheden.find((x) => x.id === i.eenheden[0])!,
      q = (tekst: string, vraag = false) => ({ t: s.tijd, urgent: false, vraag, incident: i.id, tekst });
    e.sa = [q('Eerste.'), q('Tweede?', true), q('Derde.')];
    doe(s, { d: 'kom', eenheid: e.id }, R);
    expect(s.straks.filter((x) => x.van === 'e').map((x) => x.tekst)).toEqual(['Eerste.', 'Tweede?']);
    expect(e.sa?.map((x) => x.tekst)).toEqual(['Derde.']);
  });
});
