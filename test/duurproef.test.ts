import { busKeuzes, celKeuze, herstelplekken, ritKeuzes, teVerplaatsen } from '../src/spel/sim';
import { bureaus, gevangenissen } from '../src/spel/gebied';
import { avondVoor, VASTEAVOND } from '../src/spel/avond';
import { STANDAARDREGELS } from '../src/spel/regels';
import { describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { adressen } from '../src/spel/gebied';
import { SOORTEN } from '../src/spel/meldingen';
import { schat, type Routes } from '../src/spel/route';
import { doe, nieuwSpel, stap, type Actie, type Spel } from '../src/spel/sim';
import { betrouwbaar } from '../src/spel/sync';

const R: Routes = (a, b) => schat(a, b);
/** Een speler die maar wat doet: soms verstandig, vaak niet. Alles wat hij kan drukken, komt langs. */
function rommel(s: Spel, k: () => number): Actie[] {
  const een = <T>(l: readonly T[]): T | undefined => l[Math.floor(k() * l.length)],
    g = een(s.gesprekken),
    i = een(s.incidenten.filter((x) => x.status !== 'gesloten')),
    e = een(s.eenheden),
    p = een(adressen())!,
    so = een(Object.keys(SOORTEN))!,
    prio = een([1, 2, 3] as const)!,
    veld = { plek: p.id, nr: p.nrs?.[0], soort: so, prio } as never;
  const uit: Actie[] = [{ d: 'nieuw', veld }];
  if (g)
    uit.push(
      { d: 'neemop', id: g.id },
      { d: 'vraag', id: 'adres' },
      { d: 'voor', veld },
      { d: 'maak' },
      { d: 'ophangen' },
    );
  if (i) {
    const incident = i.id;
    uit.push(
      { d: 'kies', incident },
      { d: 'form', incident, veld },
      { d: 'voorstel', incident },
      { d: 'alarmeer', incident },
      { d: 'voorstel', incident },
      { d: 'alarmeer', incident },
      { d: 'leeg', incident },
      { d: 'sluit', incident },
      { d: 'koppel', incident },
      { d: 'schaal', incident, x: 1 },
      { d: 'ugs', incident, aan: k() < 0.5 },
      { d: 'staak', incident },
      { d: 'wissel', incident },
      { d: 'mee', incident },
    );
    if (e) uit.push({ d: 'keuze', incident, eenheid: e.id }, { d: 'terugroep', incident, eenheid: e.id });
  }
  const wacht = s.eenheden.find((x) => celKeuze(s, x));
  if (wacht && k() < 0.1)
    uit.push({ d: 'arrestant', eenheid: wacht.id, ...(k() < 0.5 ? { naar: een(bureaus())!.id } : {}) });
  const vast = een(s.cellen ?? []),
    beter = een(teVerplaatsen(s));
  if (vast && k() < 0.1)
    return [
      { d: 'haal', van: vast.plek, naar: een(gevangenissen())!.id, eenheid: busKeuzes(s, vast.plek)[0]?.id ?? '' },
    ];
  if (beter && k() < 0.1)
    return [
      {
        d: 'breng',
        pat: beter.p.id,
        naar: een(herstelplekken(s, beter.van))?.id ?? '',
        eenheid: ritKeuzes(s, beter.van)[0]?.id ?? '',
      },
    ];
  if (e) uit.push({ d: 'kom', eenheid: e.id }, { d: 'voorpost', eenheid: e.id, plek: p.id });
  const g2 = een(s.agenda ?? []);
  if (g2) uit.push({ d: 'agenda', id: g2.id }, ...(e ? [{ d: 'agenda' as const, id: g2.id, eenheid: e.id }] : []));
  const m = een(s.porto);
  if (m) uit.push({ d: 'porto', id: m.id });
  if (k() < 0.05) uit.push({ d: 'avond', a: avondVoor(STANDAARDREGELS, VASTEAVOND[Math.floor(k() * 6)]) });
  return [een(uit)!];
}

describe('duurproef: een speler die maar wat doet', { timeout: 120_000 }, () => {
  for (const zaad of [3, 11, 29])
    it(`geen eenheid blijft vastzitten en niets raakt dubbel gekoppeld (${zaad})`, () => {
      const s = nieuwSpel({ duur: 1e6, drukte: 'druk' }, zaad);
      let q = zaad;
      const k = (): number => (q = (q * 16807) % 2147483647) / 2147483647;
      const fout: string[] = [];
      for (let t = 0; t < 9000 && !fout.length; t++) {
        stap(s, 1, R);
        if (t % 4 === 0) for (const a of rommel(s, k)) doe(s, a, R);
        if (t % 20) continue;
        const open = new Map(s.incidenten.filter((x) => x.status !== 'gesloten').map((x) => [x.id, x]));
        for (const e of s.eenheden) {
          if (e.incident && !open.has(e.incident) && !e.pat)
            fout.push(`${t} ${e.id} ${e.status} hoort bij gesloten ${e.incident}`);
          else if (e.incident && !open.get(e.incident)!.eenheden.includes(e.id))
            fout.push(`${t} ${e.id} ${e.status} kent ${e.incident}, maar dat incident kent hem niet`);
          if (e.ll.some((x) => !Number.isFinite(x))) fout.push(`${t} ${e.id} is van de kaart`);
        }
        for (const i of open.values())
          for (const id of i.eenheden) {
            const e = s.eenheden.find((x) => x.id === id);
            if (!e) fout.push(`${t} ${id} bestaat niet`);
            else if (e.incident !== i.id && !e.hierna)
              fout.push(`${t} ${id} staat bij ${i.id} maar is bij ${e.incident}`);
          }
      }
      expect(fout).toEqual([]);
      // Er moet ook echt iets gebeurd zijn, anders zegt deze proef niets. Meestal zijn het er 20 tot 35, van de 70.
      expect(s.incidenten.filter((x) => x.alarmen.length).length).toBeGreaterThan(15);
      expect(new Set(s.eenheden.filter((e) => e.geweest).map((e) => vast(e.id).dienst)).size).toBe(3);
      expect(betrouwbaar(s)).toBe(true);
      // Daarna rust: alles sluiten, en dan moet iedereen weer vrij zijn.
      s.rooster = [];
      s.gepland = 1e9;
      for (let n = 0; n < 3; n++) {
        for (const i of [...s.incidenten]) if (i.status !== 'gesloten') doe(s, { d: 'sluit', incident: i.id }, R);
        for (let t = 0; t < 2400; t++) stap(s, 1, R);
      }
      const klem = s.eenheden.filter((e) => e.incident || !['VR', 'OP', 'SB', 'TR', 'BD'].includes(e.status));
      expect(klem.map((e) => `${e.id} ${vast(e.id).rol} ${e.status} ${e.incident ?? ''} ${e.pat ?? ''}`)).toEqual([]);
    });
});
