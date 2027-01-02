import { describe, expect, it } from 'vitest';
import { bronnen, dekking, eersteBij, STREEF } from '../src/spel/dekking';
import { ERETEKENS, eretekens, telMee, type Tellen } from '../src/spel/eretekens';
import { gebruik, keurInzet } from '../src/spel/kamer';
import { lesNu, STAPPEN } from '../src/spel/les';
import { feitenVan, keurProbleem, MAXTEKST } from '../src/spel/probleem';
import { schat, type Routes } from '../src/spel/route';
import {
  doe,
  eenheid,
  gesprekNu,
  magAntwoord,
  nieuwSpel,
  punten,
  stap,
  wachtrij,
  ziekenhuisKeuzes,
  zaakVan,
  type Spel,
} from '../src/spel/sim';
import { betrouwbaar } from '../src/spel/sync';
import { vast } from '../src/spel/eenheden';

const R: Routes = (a, b) => schat(a, b),
  UUR12 = Date.UTC(2026, 11, 28, 11),
  NACHT = Date.UTC(2026, 11, 28, 2);
describe('eretekens', () => {
  it('elk ereteken is uniek en haalbaar', () => {
    expect(new Set(ERETEKENS.map((e) => e.id)).size).toBe(ERETEKENS.length);
    for (const e of ERETEKENS) {
      expect(e.naam && e.uitleg).toBeTruthy();
      expect(e.n).toBeGreaterThan(0);
    }
  });
  it('telt per onderwerp en geeft elk ereteken één keer', () => {
    const t: Tellen = {},
      had: Record<string, number> = {};
    expect(telMee(t, had, { m: 'reanimatie', c: 7 }, 1, UUR12)).toEqual(['alles1', 'reanimatie1']);
    expect(telMee(t, had, { m: 'reanimatie', c: 7 }, 2, UUR12)).toEqual([]);
    expect(t).toMatchObject({ alles: 2, reanimatie: 2, am: 2 });
    expect(t.nacht).toBeUndefined();
    for (let i = 0; i < 9; i++) telMee(t, had, { m: 'woningbrand', c: 9.6 }, 3 + i, NACHT);
    expect(had.brand10).toBeUndefined();
    expect(telMee(t, had, { m: 'container', c: 9.6 }, 12, NACHT)).toEqual(
      expect.arrayContaining(['brand10', 'top10', 'reeks10']),
    );
    expect(t.nacht).toBe(10);
    expect(t.br).toBeGreaterThanOrEqual(10);
  });
  it('een onvoldoende telt niet, en breekt de reeks', () => {
    const t: Tellen = { reeks: 9 },
      had = {};
    telMee(t, had, { m: 'reanimatie', c: 5 }, 1, UUR12);
    expect(t.reanimatie).toBeUndefined();
    expect(t.reeks).toBeUndefined();
  });
  it('een achtervolging en een onbekende melding gaan goed', () => {
    const t: Tellen = {};
    telMee(t, {}, { m: 'achtervolging', c: 8 }, 1, UUR12);
    telMee(t, {}, { m: 'bestaatniet', c: 8 }, 2, UUR12);
    expect(t.jacht).toBe(1);
  });
  it('het overzicht zet wat je hebt voorop, en daarna wat het dichtstbij is', () => {
    const o = eretekens({ missies: 49, tel: { brand: 1 }, ere: { alles1: 5 } });
    expect(o.heb.map((x) => x.e.id)).toEqual(['alles1']);
    expect(o.nog[0].e.id).toBe('alles50');
    expect(o.nog[0].nu).toBe(49);
    expect(o.heb.length + o.nog.length).toBe(ERETEKENS.length);
    expect(eretekens({ missies: 0 }).heb).toEqual([]);
  });
});
describe('eigen inzetvoorstel', () => {
  it('keurt een lijst en gooit onzin weg', () => {
    expect(
      keurInzet({
        brandwoning: [
          ['TS', 3],
          ['TS', 1],
          ['XX', 1],
          ['AMB', 99],
        ],
        onzin: [['TS', 1]],
        val: [],
      }),
    ).toEqual({
      brandwoning: [
        ['TS', 3],
        ['AMB', 9],
      ],
    });
    for (const x of [null, 'a', 3, [], { val: 'x' }, { val: [null] }]) expect(keurInzet(x)).toEqual({});
  });
});
describe('dekking', () => {
  const maak = (): Spel => {
    gebruik();
    return nieuwSpel({ duur: 7200, drukte: 'normaal' }, 7);
  };
  it('vlak bij een post ben je op tijd, ver weg niet', () => {
    const s = maak(),
      b = bronnen(s, 'am', false);
    expect(b.length).toBeGreaterThan(1);
    expect(eersteBij(b, b[0].ll)).toBeLessThan(STREEF.am);
    expect(eersteBij(b, [4.3, 52.1])).toBeGreaterThan(STREEF.am);
    expect(eersteBij([], b[0].ll)).toBe(Infinity);
  });
  it('minder vrije eenheden geeft een slechtere dekking', () => {
    const s = maak(),
      vol = dekking(s, 'am', true);
    for (const e of s.eenheden) if (vast(e.id).dienst === 'am') e.status = 'TP';
    const leeg = dekking(s, 'am', true);
    expect(vol.deel).toBeGreaterThan(0.3);
    expect(leeg.voertuigen).toBe(0);
    expect(leeg.deel).toBe(0);
    expect(dekking(s, 'am', false).deel).toBeGreaterThanOrEqual(vol.deel - 0.05);
  });
  it('is snel genoeg en geeft per dienst vakken', () => {
    const s = maak();
    for (const d of ['am', 'br', 'po'] as const) {
      const t = performance.now(),
        q = dekking(s, d, false);
      expect(performance.now() - t).toBeLessThan(600);
      expect(q.vakken.length).toBeGreaterThan(100);
      expect(q.vakken.length).toBeLessThan(4400);
      expect(q.deel).toBeGreaterThan(0);
      expect(q.deel).toBeLessThanOrEqual(1);
    }
  });
});
describe('leerdienst', () => {
  const maak = (z: number): Spel => {
    gebruik();
    return nieuwSpel({ duur: 1e8, drukte: 'normaal', les: true }, z);
  };
  /** Doet precies wat de uitleg zegt, en neemt bij de tweede en derde melding zelf de goede stappen. */
  function volg(s: Spel, id: string, hangOp = true): void {
    const g = gesprekNu(s),
      zo = (n: number): void => {
        const b = wachtrij(s)[0];
        if (!gesprekNu(s) && b) {
          doe(s, { d: 'neemop', id: b.id }, R);
          return;
        }
        const q = gesprekNu(s);
        if (!q) return;
        const { w, m } = zaakVan(s, q.zaak);
        for (const v of ['adres', 'gebeurd']) doe(s, { d: 'vraag', id: v }, R);
        doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
        doe(s, { d: 'maak' }, R);
        const i = s.incidenten.find((x) => x.zaak === s.les!.zaken[n])!;
        doe(s, { d: 'voorstel', incident: i.id }, R);
        doe(s, { d: 'alarmeer', incident: i.id }, R);
        if (hangOp) doe(s, { d: 'ophangen' }, R);
      };
    const i = s.incidenten.find((x) => x.zaak === s.les!.zaken[0]);
    switch (id) {
      case 'opnemen':
        doe(s, { d: 'neemop', id: wachtrij(s)[0].id }, R);
        break;
      case 'adres':
      case 'gebeurd':
        doe(s, { d: 'vraag', id }, R);
        break;
      case 'plaats': {
        const { w } = zaakVan(s, g!.zaak);
        doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr } }, R);
        break;
      }
      case 'soort':
        doe(s, { d: 'voor', veld: { soort: 'val' } }, R);
        break;
      case 'prio':
        doe(s, { d: 'voor', veld: { prio: 2 } }, R);
        break;
      case 'maak':
        doe(s, { d: 'maak' }, R);
        break;
      case 'voorstel':
        doe(s, { d: 'voorstel', incident: i!.id }, R);
        break;
      case 'alarmeer':
        doe(s, { d: 'alarmeer', incident: i!.id }, R);
        break;
      case 'ophangen':
        doe(s, { d: 'ophangen' }, R);
        break;
      case 'kom':
        doe(s, { d: 'kom', eenheid: s.eenheden.find((e) => e.sa?.length)!.id }, R);
        break;
      case 'begrepen': {
        const p = s.porto.findLast(
          (x) => x.soort !== 'bestemming' && ((x.vraag && x.antwoord === undefined) || magAntwoord(s, x)),
        )!;
        doe(s, { d: 'porto', id: p.id }, R);
        break;
      }
      case 'ziekenhuis': {
        const p = punten(s).find((x) => x.soort === 'ziekenhuis')!,
          q = s.patienten.find((x) => x.id === p.pat)!;
        doe(s, { d: 'bestemming', pat: q.id, plek: ziekenhuisKeuzes(s, q)[0].plek.id }, R);
        break;
      }
      case 'sluiten':
        doe(s, { d: 'sluit', incident: s.incidenten.find((x) => x.status === 'afgehandeld')!.id }, R);
        break;
      case 'tweede':
        zo(1);
        break;
      case 'derde':
        zo(2);
        break;
      default:
        doe(s, { d: 'les', stap: id }, R);
    }
  }
  it('wie de uitleg volgt, komt langs alle stappen en is binnen een kwartier klaar', () => {
    for (const z of [1, 22, 333, 4444]) {
      const s = maak(z),
        gezien: string[] = [];
      let vast_ = 0;
      for (let t = 0; t < 1500 && !lesNu(s).klaar; t++) {
        stap(s, 1, R);
        const { stap: q } = lesNu(s);
        if (!q) {
          vast_++;
          continue;
        }
        if (gezien[gezien.length - 1] !== q.id) gezien.push(q.id);
        if (t % 4 === 0) volg(s, q.id);
      }
      expect(lesNu(s).klaar, `${z}: ${gezien.join()} (${s.tijd})`).toBe(true);
      expect(s.tijd).toBeLessThan(15 * 60);
      expect(vast_).toBeLessThan(500);
      for (const k of [
        'welkom',
        'opnemen',
        'adres',
        'gebeurd',
        'plaats',
        'soort',
        'prio',
        'maak',
        'voorstel',
        'alarmeer',
        'ophangen',
        'kom',
        'begrepen',
        'sluiten',
        'cijfer',
        'kaart',
        'tweede',
        'derde',
        'tempo',
        'bellen',
      ])
        expect(gezien, `${z} ${k}`).toContain(k);
      expect(s.cijfers.length).toBeGreaterThan(0);
    }
  });
  it('hangt een speler niet op, dan zegt de uitleg dat hij moet afronden', () => {
    const s = maak(22);
    let gezien = 0,
      stil = 0;
    for (let t = 0; t < 1500 && !lesNu(s).klaar; t++) {
      stap(s, 1, R);
      const q = lesNu(s).stap;
      if (!q) {
        // Zonder uitleg mag er nooit nog een beller aan de lijn zijn voor wie al hulp onderweg is.
        const g = gesprekNu(s);
        if (g && s.incidenten.find((i) => i.id === g.incident)?.ingezet.length) stil++;
        continue;
      }
      if (q.id === 'afronden') {
        gezien++;
        expect(q.wijs).toEqual(['ophangen']);
        if (gezien % 5 === 0) doe(s, { d: 'ophangen' }, R);
      } else if (t % 4 === 0) volg(s, q.id, false);
    }
    expect(stil).toBe(0);
    expect(gezien).toBeGreaterThan(0);
    expect(lesNu(s).klaar).toBe(true);
  });
  it('begint pas na de eerste uitleg, en zonder meldingen die vanzelf komen', () => {
    const s = maak(5);
    for (let t = 0; t < 400; t++) stap(s, 1, R);
    expect(Object.keys(s.zaken)).toHaveLength(0);
    expect(lesNu(s)).toMatchObject({ stap: { id: 'welkom' }, af: 0, klaar: false });
    expect(lesNu(s).stap?.tekst).toBeTruthy();
    expect(STAPPEN).toBe(21);
  });
  it('een gemiste of weggedrukte beller is niet het einde', () => {
    const s = maak(6);
    doe(s, { d: 'les', stap: 'welkom' }, R);
    for (let t = 0; t < 700; t++) stap(s, 1, R);
    expect(wachtrij(s).length + Object.values(s.zaken).filter((z) => !z.klaar).length).toBeGreaterThan(0);
    expect(Object.keys(s.zaken).length).toBeGreaterThan(1);
  });
  it('verder zonder uitleg geeft een gewone oefendienst', () => {
    const s = maak(7);
    doe(s, { d: 'les', stap: 'welkom' }, R);
    doe(s, { d: 'lesdoor' }, R);
    expect(s.vaart).toBe(1);
    expect(s.rooster.length).toBeGreaterThan(3);
    for (let t = 0; t < 60; t++) stap(s, 1, R);
    expect(s.les!.zaken).toHaveLength(0);
  });
  it('verklapt de prioriteit niet, en verversen halverwege kan', () => {
    const s = maak(8);
    for (let t = 0; t < 200; t++) {
      stap(s, 1, R);
      const q = lesNu(s).stap;
      if (q) {
        expect(q.tekst).not.toMatch(/prioriteit (1|2|3) (kiezen|is goed)/i);
        volg(s, q.id);
      }
    }
    const k = JSON.parse(JSON.stringify(s)) as Spel;
    expect(lesNu(k)).toEqual(lesNu(s));
    expect(eenheid(k, k.eenheden[0].id)).toBeTruthy();
    expect(betrouwbaar(k)).toBeTruthy();
  });
});
describe('een probleem melden', () => {
  it('stuurt alles over het incident mee, maar geen gesprekken of notities', () => {
    gebruik();
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal' }, 11);
    for (let t = 0; t < 20; t++) stap(s, 1, R);
    const b = wachtrij(s)[0];
    doe(s, { d: 'neemop', id: b.id }, R);
    doe(s, { d: 'vraag', id: 'adres' }, R);
    doe(s, { d: 'zeg', tekst: 'GEHEIMGESPREK' }, R);
    const { w, m } = zaakVan(s, b.zaak);
    doe(s, { d: 'voor', veld: { plek: w.plek, soort: m.soort[0], prio: 2 } }, R);
    doe(s, { d: 'maak' }, R);
    const i = s.incidenten[0];
    doe(s, { d: 'notitie', incident: i.id, tekst: 'GEHEIMENOTITIE' }, R);
    doe(s, { d: 'voorstel', incident: i.id }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    doe(s, { d: 'ophangen' }, R);
    for (let t = 0; t < 200; t++) stap(s, 1, R);
    const f = feitenVan(s, i),
      t = JSON.stringify(f);
    expect(f.map((x) => x[0])).toEqual(
      expect.arrayContaining([
        'Dienst',
        'Klok',
        'Incident',
        'Melding',
        'Echte plaats',
        'Ingevuld',
        'Eenheden',
        'Gevraagd',
      ]),
    );
    expect(t).toContain(b.zaak ? m.id : '');
    expect(t).not.toContain('GEHEIM');
    for (const [, x] of f) expect(x.length).toBeLessThan(900);
    expect(feitenVan(null)).toEqual([]);
    expect(feitenVan(s).length).toBeGreaterThan(2);
    const k = keurProbleem({
      soort: 'klopt',
      tekst: '  De auto <b>staat</b> stil\u0007 ',
      feiten: [...f, ['x'], 3, ['a', '']],
    });
    expect(k).toMatchObject({ soort: 'klopt', tekst: 'De auto <b>staat</b> stil', feiten: f });
  });
  it('weigert onzin en kapt lange tekst af', () => {
    for (const x of [
      null,
      1,
      {},
      { soort: 'x', tekst: 'lang genoeg' },
      { soort: 'toString', tekst: 'lang genoeg' },
      { soort: 'klopt', tekst: 'kort' },
    ])
      expect(keurProbleem(x)).toHaveProperty('fout');
    expect(
      keurProbleem({ soort: 'vast', tekst: 'a'.repeat(5000), feiten: Array(200).fill(['k', 'v']) }) as {
        tekst: string;
        feiten: unknown[];
      },
    ).toMatchObject({ tekst: 'a'.repeat(MAXTEKST) });
  });
});
