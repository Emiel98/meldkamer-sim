import { afterEach, describe, expect, it, vi } from 'vitest';
import { catVan, MELDINGEN, melding, sleutelVan, vindMelding } from '../src/spel/meldingen';
import { vast } from '../src/spel/eenheden';
import { schat, type Routes } from '../src/spel/route';
import { gebruik } from '../src/spel/kamer';
import {
  doe,
  eerder,
  klok,
  nieuwSpel,
  opTijd,
  openingVan,
  punten,
  ruimte,
  stap,
  verwacht,
  vrij,
  zaakVan,
  ziekenhuisKeuzes,
  type Spel,
} from '../src/spel/sim';
import { BENOEMD, pastNu } from '../src/spel/wanneer';
import { zoekSoort } from '../src/spel/zoek';

/** Wat er in de tweede proefdienst misging. */
vi.setConfig({ testTimeout: 60_000 });
const R: Routes = (a, b) => schat(a, b);
afterEach(() => gebruik());
const leeg = (begin = 12, datum = '2026-07-15'): Spel => {
  const s = nieuwSpel({ drukte: 'normaal', duur: 1e6, begin: begin * 3600, datum }, 7);
  Object.assign(s.opties, { pager: false, spraak: false, uitmelden: false });
  s.rooster = [];
  s.gepland = 1e9;
  return s;
};
const verder = (s: Spel, n: number): void => {
  for (let t = 0; t < n; t++) stap(s, 1, R);
};
/** Laat iemand bellen, vraagt alles en maakt er een incident van. */
function maak(s: Spel, m: string, w = 1) {
  s.rooster = [{ t: s.tijd, m, w }];
  const x = melding(m);
  stap(s, 1, R);
  // Is er geen ruimte, dan stuurt het beheer hem.
  if (!s.gesprekken.some((g) => g.status === 'belt')) {
    s.rooster = [];
    doe(s, { d: 'extra', m, w }, R);
  }
  const g = s.gesprekken.find((q) => q.status === 'belt')!;
  doe(s, { d: 'neemop', id: g.id }, R);
  for (const v of ['adres', 'plaats', ...x.sleutel]) {
    doe(s, { d: 'vraag', id: v }, R);
    verder(s, 2);
  }
  const waar = s.zaken[g.zaak];
  doe(s, { d: 'maak' }, R);
  const i = s.incidenten.at(-1)!;
  doe(s, { d: 'form', incident: i.id, veld: { plek: zaakVan(s, waar.id).w.plek, soort: x.soort[0], prio: x.prio } }, R);
  return { i, g, waar };
}

describe('tijd van de dag en het jaar', () => {
  it('noemt alleen meldingen die bestaan', () => {
    for (const id of BENOEMD) expect(vindMelding(id), id).toBeTruthy();
  });
  it('geen klimtoestel of verhoor in de nacht, en geen ooievaar met kerst', () => {
    expect(pastNu(melding('klimtoestel'), 23, 12)).toBe(false);
    expect(pastNu(melding('klimtoestel'), 15, 7)).toBe(true);
    expect(pastNu(melding('verhoor'), 23, 12)).toBe(false);
    expect(pastNu(melding('ooievaar'), 12, 12)).toBe(false);
    expect(pastNu(melding('ooievaar'), 12, 5)).toBe(true);
    expect(pastNu(melding('ramkraak'), 2, 5)).toBe(true);
    expect(pastNu(melding('ramkraak'), 14, 5)).toBe(false);
    expect(pastNu(melding('ijs'), 12, 1)).toBe(true);
    expect(pastNu(melding('hart'), 4, 12)).toBe(true);
  });
  it('op elk uur en in elke maand blijft er voor elke soort dienst genoeg over', () => {
    const cats = ['br', 'am', 'po'] as const,
      gewoon = MELDINGEN.filter((m) => !m.feest && !m.weer && !m.lastig && !m.uit);
    for (let maand = 1; maand <= 12; maand++)
      for (let uur = 0; uur < 24; uur++) {
        const l = gewoon.filter((m) => pastNu(m, uur, maand));
        for (const c of cats)
          expect(l.filter((m) => m.nodig.length > 0 && catVan(m) === c).length, `${c} ${uur} ${maand}`).toBeGreaterThan(
            12,
          );
        expect(l.filter((m) => m.geen).length).toBeGreaterThanOrEqual(3);
        expect(l.filter((m) => m.buiten).length).toBeGreaterThanOrEqual(8);
        expect(l.filter((m) => m.cel).length).toBeGreaterThanOrEqual(1);
        expect(l.filter((m) => m.rit && !m.cel).length).toBeGreaterThanOrEqual(1);
      }
  });
  it('een hele winternacht lang komt er niets wat daar niet hoort', () => {
    const s = nieuwSpel({ drukte: 'normaal', duur: 1e6, begin: 23 * 3600, datum: '2026-12-25', vaart: 8 }, 3);
    for (let t = 0; t < 7200; t++) {
      stap(s, 1, R);
      for (const g of s.gesprekken.filter((x) => x.status === 'belt')) {
        expect(
          opTijd(s, melding(s.zaken[g.zaak].m), s.zaken[g.zaak].begon - 900) ||
            opTijd(s, melding(s.zaken[g.zaak].m), s.zaken[g.zaak].begon),
          s.zaken[g.zaak].m,
        ).toBe(true);
        doe(s, { d: 'neemop', id: g.id }, R);
        doe(s, { d: 'maak' }, R);
        doe(s, { d: 'ophangen' }, R);
      }
      for (const i of s.incidenten)
        if (i.status === 'open' && s.tijd - i.gemaakt > 300) doe(s, { d: 'sluit', incident: i.id }, R);
    }
    expect(Object.keys(s.zaken).length).toBeGreaterThan(20);
  });
  it('de groet van de beller past bij het uur', () => {
    const s = leeg(20);
    s.rooster = [{ t: 0, m: 'enkel', w: 1 }];
    stap(s, 1, R);
    expect(openingVan(s, s.gesprekken[0])).toMatch(/^Goedenavond, /);
  });
});

describe('afspraken en tijden', () => {
  it('wie iemand laat ophalen, noemt dezelfde tijd als het incident', () => {
    for (const m of MELDINGEN.filter((x) => x.rit)) {
      const s = leeg(),
        { g, waar } = maak(s, m.id),
        op = klok(s, waar.op!, false);
      expect(m.antw.hoelaat, m.id).toContain('{tijd}');
      doe(s, { d: 'vraag', id: 'hoelaat' }, R);
      expect(g.regels.at(-1)!.t, m.id).toContain(op);
    }
  });
  it('de schatting telt de instantie mee waar een eenheid op wacht', () => {
    const s = leeg(),
      { i } = maak(s, 'overval');
    doe(s, { d: 'voorstel', incident: i.id }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    let n = 0;
    while (!Object.values(s.zaken[i.zaak].extern).some((x) => x?.gevraagd !== undefined) && n++ < 4000) stap(s, 1, R);
    const k = Object.keys(s.zaken[i.zaak].extern)[0],
      daar = s.eenheden.find((x) => i.eenheden.includes(x.id) && x.status === 'TP')!,
      tweede = maak(s, 'burenruzie').i;
    Object.assign(s.zaken[i.zaak].extern, { [k]: { keer: 1, gevraagd: s.tijd, gebeld: s.tijd, komt: s.tijd + 1500 } });
    expect(verwacht(s, daar, tweede)!.vrij).toBeGreaterThanOrEqual(1490);
  });
});

describe('sneller hulp bij spoed', () => {
  it('is er een half uur niemand vrij, dan komt er geen nieuwe spoedmelding maar wel iets dat kan wachten', () => {
    const s = leeg();
    for (const e of s.eenheden.filter((x) => x.id.startsWith('AMB'))) {
      e.status = 'NZ';
      e.rit = { van: e.plek, naar: e.plek, begon: s.tijd, duur: 1800, delen: [] } as never;
    }
    expect(ruimte(s, melding('hart'))).toBe(false);
    expect(ruimte(s, melding('ontslag'))).toBe(true);
    const e = s.eenheden.find((x) => x.id.startsWith('AMB'))!;
    e.status = 'OP';
    delete e.rit;
    expect(ruimte(s, melding('hart'))).toBe(true);
  });
  it('komt er een ander eerder vrij, dan stelt het spel een wissel voor en regelt die in één keer', () => {
    const s = leeg(),
      { i } = maak(s, 'burenruzie'),
      po = s.eenheden.filter((x) => x.id.startsWith('PO') && vrij(x)),
      [a, b] = po.filter((x) => vast(x.id).rol === 'NH');
    for (const e of po) {
      e.status = 'VV';
      e.rit = { van: e.plek, naar: e.plek, begon: s.tijd, duur: 1500, delen: [] } as never;
    }
    doe(s, { d: 'hierna', incident: i.id, eenheid: a.id }, R);
    expect(eerder(s, i)).toBeNull();
    b.status = 'VR';
    delete b.rit;
    expect(eerder(s, i)!.nu.id).toBe(b.id);
    expect(punten(s).some((p) => p.soort === 'eerder' && p.incident === i.id)).toBe(true);
    doe(s, { d: 'wissel', incident: i.id }, R);
    expect(i.eenheden).toEqual([b.id]);
    expect(a.hierna ?? []).toEqual([]);
    expect(eerder(s, i)).toBeNull();
  });
});

describe('kleine verbeteringen', () => {
  it('bij een ziekenhuis staat hoeveel plek er is als de patiënt aankomt', () => {
    const s = leeg(),
      { i } = maak(s, 'hart');
    const p = s.patienten.find((x) => x.zaak === i.zaak)!,
      z = ziekenhuisKeuzes(s, p).find((x) => x.van > 0)!;
    s.bedden = s.bedden.filter((b) => b.plek !== z.plek.id);
    for (let k = 0; k < z.van; k++)
      s.bedden.push({ id: `t${k}`, plek: z.plek.id, afd: p.afd, naam: 'x', van: s.tijd + 300, tot: s.tijd + 90000 });
    const nu = ziekenhuisKeuzes(s, p).find((x) => x.plek.id === z.plek.id)!;
    expect(nu.vrij).toBe(0);
    expect(nu.kan).toBe(false);
  });
  it('vindt de goede soort bij gewone woorden', () => {
    expect(zoekSoort('gebroken arm')[0]).toBe('val');
    expect(zoekSoort('gebroken arm')).not.toContain('oms');
    expect(zoekSoort('fiets gevallen')[0]).toBe('val');
    expect(zoekSoort('drugs')[0]).toBe('vergift');
    expect(zoekSoort('zwaan')).toEqual(['gewonddier']);
  });
  it('bij een beller zonder spoed telt het adres of de dader niet mee', () => {
    expect(sleutelVan(melding('portemonnee'))).toEqual(['gebeurd']);
    expect(sleutelVan(melding('hart'))).toEqual(melding('hart').sleutel);
  });
  it('de eerste zin van de beller staat in het kladblok', () => {
    const s = leeg(),
      { i } = maak(s, 'hart');
    expect(i.kladblok.some((r) => r.tekst.startsWith('Melder: Mijn man heeft'))).toBe(true);
  });
  it('sluit je een incident, dan blijft het andere in beeld', () => {
    const s = leeg(),
      a = maak(s, 'burenruzie').i,
      b = maak(s, 'hart').i;
    doe(s, { d: 'kies', incident: b.id }, R);
    a.status = 'afgehandeld';
    doe(s, { d: 'sluit', incident: a.id }, R);
    expect(Object.values(s.actief)).toEqual([b.id]);
  });
});
