import { describe, expect, it } from 'vitest';
import { bijstand } from '../src/spel/bijzonder';
import { gebruik, STANDAARD } from '../src/spel/kamer';
import { melding, MELDINGEN } from '../src/spel/meldingen';
import { getalwoord, leeftijdVan, sekseVan } from '../src/spel/persoon';
import { doe, nieuwSpel, nodigNu, past, stap, type Spel } from '../src/spel/sim';
import { laterTekst } from '../src/spel/sim/kiezen';
import { komtBinnen } from '../src/spel/sim/stap';
import { patientenBij } from '../src/spel/zorg';

/** Wat een proefdienst van een half uur op 25 december 2026 aan fouten gaf. */
const R = () => null;
const begin = (zaad = 7, duur = 7200): Spel => nieuwSpel({ drukte: 'normaal', duur }, zaad);
const zonder = (...rollen: string[]) => ({
  ...STANDAARD,
  eenheden: STANDAARD.eenheden.filter((v) => !rollen.includes(v.rol)),
});
/** Een incident van deze melding, op de goede plek en klaar om iemand te sturen. */
function incident(s: Spel, mid: string) {
  s.rooster = [];
  komtBinnen(s, R, mid, 0);
  const g = s.gesprekken.at(-1)!;
  doe(s, { d: 'neemop', id: g.id }, R);
  const m = melding(mid),
    w = s.zaken[g.zaak].w;
  doe(s, { d: 'maak' }, R);
  const i = s.incidenten.at(-1)!;
  i.plek = (s.zaken[g.zaak].waar ?? m.waar[w % m.waar.length]).plek;
  i.soort = m.soort[0];
  i.prio = m.prio;
  return i;
}

describe('verdeling van de meldingen', () => {
  it('geeft bij hoge snelheid geen lange stilte en geen hele rij tegelijk', () => {
    for (const zaad of [1, 2, 3, 4, 5]) {
      const s = begin(zaad);
      doe(s, { d: 'vaart', x: 4 }, R);
      const t = s.rooster.map((x) => x.t),
        gem = (t.at(-1)! - t[0]) / (t.length - 1);
      for (let i = 1; i < t.length; i++) expect(t[i] - t[i - 1]).toBeLessThan(gem * 2.5);
      for (let i = 4; i < t.length; i++) expect(t[i] - t[i - 4]).toBeGreaterThan(gem * 1.5);
    }
  });
  it('herhaalt een melding pas als de rest is geweest, ook na wisselen van snelheid', () => {
    const s = begin(3);
    for (const x of [2, 4, 1, 4]) doe(s, { d: 'vaart', x }, R);
    const l = s.rooster.map((x) => x.m);
    expect(l.length).toBeGreaterThan(10);
    expect(new Set(l.slice(0, 14)).size).toBe(14);
  });
  it('geeft in een dienst van een half uur geen lange ritten', () => {
    for (let zaad = 1; zaad < 30; zaad++) {
      const s = begin(zaad, 1800);
      doe(s, { d: 'vaart', x: 8 }, R);
      expect(s.rooster.filter((x) => x.m !== 'achtervolging' && melding(x.m).rit)).toEqual([]);
    }
  });
});

describe('hulp die later nodig blijkt', () => {
  it('vraagt niet om een hond als je die niet hebt', () => {
    const s = nieuwSpel({ drukte: 'normaal', duur: 7200, kamer: zonder('HG') }, 5),
      i = incident(s, 'overval'),
      z = s.zaken[i.zaak];
    z.laterGemeld = 1;
    expect(laterTekst(z)).toBe('Scooter gevonden in de bosjes.');
    expect(nodigNu(z).some((x) => x.rol.includes('HG'))).toBe(false);
    gebruik();
  });
  it('maakt een geleende hond alleen verplicht bij de melding waarvoor je hem leende', () => {
    const s = nieuwSpel({ drukte: 'normaal', duur: 7200, kamer: zonder('HG') }, 5),
      a = incident(s, 'overval'),
      b = incident(s, 'schoten');
    s.zaken[a.zaak].laterGemeld = s.zaken[b.zaak].laterGemeld = 1;
    bijstand(s, R, a, 'HG', '1');
    expect(nodigNu(s.zaken[a.zaak]).some((x) => x.rol.includes('HG'))).toBe(true);
    expect(nodigNu(s.zaken[b.zaak]).some((x) => x.rol.includes('HG'))).toBe(false);
    // Lenen maakt je korps ook niet groter: er komen geen meldingen bij waar die hond meteen voor nodig is.
    expect(past(melding('wandelaar'))).toBe(false);
    gebruik();
  });
  it('vraagt niet opnieuw om wie al is klaargezet', () => {
    const s = begin(),
      i = incident(s, 'overval'),
      ander = incident(s, 'schoten'),
      hond = s.eenheden.find(
        (e) => e.id.startsWith('HG') || STANDAARD.eenheden.find((v) => v.id === e.id)?.rol === 'HG',
      )!,
      po = STANDAARD.eenheden.filter((v) => v.rol === 'NH').map((v) => v.id);
    ander.keuze = [hond.id];
    doe(s, { d: 'alarmeer', incident: ander.id }, R);
    i.keuze = po.slice(0, 2);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    for (let t = 0; t < 4000 && s.zaken[i.zaak].laterGemeld === undefined; t++) stap(s, 1, R);
    expect(s.zaken[i.zaak].laterGemeld).toBeDefined();
    hond.status = 'TP';
    hond.incident = ander.id;
    hond.rit = undefined;
    hond.tot = s.tijd + 9000;
    for (let t = 0; t < 5; t++) stap(s, 1, R);
    doe(s, { d: 'hierna', incident: i.id, eenheid: hond.id }, R);
    expect(s.porto.some((p) => p.incident === i.id && p.rol?.includes('HG') && p.antwoord === undefined)).toBe(false);
    const n = s.porto.length;
    for (let t = 0; t < 700; t++) stap(s, 1, R);
    const later = [...s.porto.slice(n), ...s.eenheden.flatMap((e) => e.sa ?? [])];
    expect(later.some((p) => /hondengeleider nodig/.test(p.tekst))).toBe(false);
  });
});

describe('de patiënt klopt met het verhaal', () => {
  it('leest getallen', () => {
    expect(['twee', 'Vijftien', 'tweeëntachtig', 'zevenenzestig', 'dertig'].map(getalwoord)).toEqual([
      2, 15, 82, 67, 30,
    ]);
    expect(['mensen', 'zegt', 'en', 'dertigers'].map(getalwoord)).toEqual([undefined, undefined, undefined, undefined]);
  });
  it('is hetzelfde man of vrouw en even oud als de beller zegt', () => {
    const fout: string[] = [];
    for (const m of MELDINGEN) {
      if (patientenBij(m).length !== 1) continue;
      const feit = m.feit.leeftijd ?? '',
        zegt = /^(Man|Jongen)/.test(feit) ? 'm' : /^(Vrouw|Meisje)/.test(feit) ? 'v' : undefined;
      if (zegt && sekseVan(m) !== zegt) fout.push(m.id);
      const [a, b] = patientenBij(m)[0].oud ?? [0, 100],
        n = leeftijdVan(m);
      if (n !== undefined && (n < a - 3 || n > b + 3)) fout.push(`${m.id} ${n}`);
    }
    expect(fout).toEqual([]);
    expect(sekseVan(melding('brandwond'))).toBe('v');
    expect(leeftijdVan(melding('valtrap'))).toBe(79);
    expect(leeftijdVan(melding('koortsstuip'))).toBe(1);
  });
});
