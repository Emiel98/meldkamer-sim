import { afterEach, describe, expect, it } from 'vitest';
import { vast, vliegt, type Rol } from '../src/spel/eenheden';
import { rijMaal } from '../src/spel/bijzonder';
import { STANDAARD } from '../src/spel/kamer';
import { bemanning, doeKorps, type Korps, wagenEis } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, wagensoort, type Routes } from '../src/spel/route';
import { doe, gesprekNu, nieuwSpel, past, stap, zaakVan, type Incident, type Spel } from '../src/spel/sim';
import { nodigNu, schatting, tekort, uitleg } from '../src/spel/sim/kiezen';
import { helpers } from '../src/spel/sim/meehelpen';
import { celPlek, neemtMee, verdeel } from '../src/spel/sim/verdachte';
import { melding } from '../src/spel/meldingen';
import { heeftRol, rollenVan, type Uitvoering } from '../src/spel/uitvoering';

const R: Routes = (a, b) => schat(a, b);
afterEach(() => zetRegels(null));
/** De vaste meldkamer, met een paar voertuigen in een andere uitvoering en zonder deze rollen. */
function dienst(anders: Record<string, Uitvoering>, zonder: Rol[] = []): Spel {
  const kamer = structuredClone(STANDAARD);
  kamer.eenheden = kamer.eenheden
    .filter((v) => !zonder.includes(v.rol))
    .map((v) => (anders[v.id] ? { ...v, type: anders[v.id] } : v));
  const s = nieuwSpel({ duur: 1e6, drukte: 'rustig', kamer, opties: { spraak: false, pager: false, meldt: 0 } }, 5);
  s.rooster = [];
  s.gepland = 1e9;
  return s;
}
function maak(s: Spel, id: string, w = 1): Incident {
  doe(s, { d: 'extra', m: id, w }, R);
  stap(s, 1, R);
  doe(s, { d: 'neemop', id: s.gesprekken.at(-1)!.id }, R);
  const { m, w: waar } = zaakVan(s, gesprekNu(s)!.zaak);
  doe(
    s,
    { d: 'voor', veld: { plek: waar.plek, nr: waar.nr, soort: m.soort[0], prio: m.prio, rit: { naar: waar.naar } } },
    R,
  );
  doe(s, { d: 'maak' }, R);
  doe(s, { d: 'ophangen' }, R);
  return s.incidenten.at(-1)!;
}
function erheen(s: Spel, i: Incident, ids: string[]): void {
  for (const id of ids) {
    const e = eenheid0(s, id);
    e.plek = i.plek!;
    e.status = 'AR';
    e.incident = i.id;
    e.rit = {
      delen: [{ van: i.plek!, naar: i.plek!, a: 0, b: 1 }],
      naar: i.plek!,
      begon: s.tijd,
      duur: 1,
      prio: 1,
    } as never;
    i.eenheden.push(id);
    i.ingezet.push(id);
  }
}
const eenheid0 = (s: Spel, id: string) => s.eenheden.find((x) => x.id === id)!;
const van = (rol: Rol): string[] => STANDAARD.eenheden.filter((v) => v.rol === rol && !v.uren).map((v) => v.id);
const loop = (s: Spel, n: number, tot: () => boolean = () => false): void => {
  for (let k = 0; k < n && !tot(); k++) stap(s, 1, R);
};
const vervolg = (s: Spel) => s.incidenten.filter((x) => s.zaken[x.zaak].vervolg);

describe('wagens met een dubbele taak', () => {
  it('vult twee vragen tegelijk in, maar nooit twee keer dezelfde', () => {
    const v = { rol: 'TS', type: 'HT' } as const;
    expect(rollenVan(v)).toEqual(['TS', 'HV']);
    expect(heeftRol(v, ['HV'])).toBe(true);
    expect(rollenVan({ rol: 'TS' })).toEqual(['TS']);
    const nodig = [
      { rol: ['TS'] as Rol[], n: 2 },
      { rol: ['HV'] as Rol[], n: 1 },
    ];
    expect(tekort(nodig, rollenVan(v))).toEqual([{ rol: ['TS'], n: 1 }]);
    // Hij telt als één voertuig, ook bij het meehelpen.
    expect(helpers(nodig, [v, 'TS', 'TS'])).toBe(1);
    expect(helpers([{ rol: ['TS'], n: 1 }], ['TS', v])).toBe(1);
  });
  it('maakt meldingen mogelijk waar je anders een tweede wagen voor nodig hebt', () => {
    const ts = van('TS')[0],
      m = melding('put');
    expect(m.nodig.some((x) => x.rol.includes('HV'))).toBe(true);
    dienst({}, ['HV']);
    expect(past(m)).toBe(false);
    dienst({ [ts]: 'HT' }, ['HV']);
    expect(past(m)).toBe(true);
  });
  it('het voorstel stuurt geen tweede wagen voor wat hij al doet', () => {
    const ts = van('TS')[0],
      s = dienst({ [ts]: 'HT' }, ['HV']),
      i = maak(s, 'put'),
      l = uitleg(s, i, R).flatMap((x) => (x.eenheid ? [x.eenheid] : []));
    expect(l).toContain(ts);
    expect(new Set(l).size).toBe(l.length);
    expect(
      tekort(
        nodigNu(zaakVan(s, i.zaak).z).filter((x) => !x.rol.includes('NH')),
        l.flatMap((x) => rollenVan(vast(x))),
      ),
    ).toEqual([]);
  });
});

describe('politie: motor, arrestantenbus en meer', () => {
  it('weet hoeveel verdachten er mee kunnen, en het beheer stelt dat in', () => {
    const [a, b] = van('NH');
    dienst({ [a]: 'AB' });
    expect(celPlek(vast(a))).toBe(5);
    expect(celPlek(vast(b))).toBe(1);
    zetRegels({ ...STANDAARDREGELS, plus: { ABCel: 3 } });
    expect(celPlek(vast(a))).toBe(3);
  });
  it('een arrestantenbus neemt alle verdachten in één keer mee', () => {
    const [a, b, c] = van('NH'),
      s = dienst({ [a]: 'AB' }),
      i = maak(s, 'overval');
    erheen(s, i, [a, b, c]);
    expect(verdeel([eenheid0(s, b), eenheid0(s, a)], 2)).toEqual([{ e: eenheid0(s, a), n: 2 }]);
    loop(s, 9000, () => vervolg(s).length > 0);
    const v = vervolg(s);
    expect(v).toHaveLength(1);
    expect(v[0].eenheden).toEqual([a]);
    expect(s.zaken[v[0].zaak].boef!.n).toBe(2);
    loop(s, 9000, () => v[0].status === 'gesloten');
    expect(s.cellen?.filter((x) => x.incident === v[0].id)).toHaveLength(2);
  });
  it('een motoragent kan niemand meenemen en vraagt om een auto', () => {
    const vk = van('VK')[0],
      s = dienst({ [vk]: 'MO' }),
      i = maak(s, 'dronken');
    expect(neemtMee(vast(vk))).toBe(false);
    expect(wagensoort(vast(vk))).toBe('motor');
    erheen(s, i, [vk]);
    const vraagt = () => s.porto.filter((x) => /kan bij ons niet mee/.test(x.tekst));
    loop(s, 600);
    expect(i.status).toBe('open');
    const p = vraagt();
    expect(p).toHaveLength(1);
    expect(p[0].rol).toEqual(['NH']);
    const nh = van('NH')[0];
    erheen(s, i, [nh]);
    loop(s, 9000, () => vervolg(s).length > 0);
    expect(vervolg(s)[0]?.eenheden).toEqual([nh]);
  });
});

describe('ambulance: het traumateam over de weg', () => {
  it('rijdt in plaats van vliegt, en telt toch als het traumateam', () => {
    expect(vliegt('MMT')).toBe(true);
    expect(vliegt({ rol: 'MMT', type: 'MA' })).toBe(false);
    const mmt = van('MMT')[0],
      naar = van('AMB').map((x) => vast(x).thuis)[0],
      a = dienst({}),
      lucht = schatting(eenheid0(a, mmt), naar, R),
      b = dienst({ [mmt]: 'MA' }),
      weg = schatting(eenheid0(b, mmt), naar, R);
    expect(weg).not.toBe(lucht);
    expect(rollenVan(vast(mmt))).toEqual(['MMT']);
  });
});

describe('goed bij slecht weer', () => {
  it('een terreinvoertuig heeft de helft minder last van gladheid', () => {
    const s = dienst({});
    expect(rijMaal(s, { rol: 'AMB', type: 'TA' })).toBeCloseTo(rijMaal(s, 'AMB'));
    s.weer = { soort: 'glad' } as never;
    expect(rijMaal(s, 'AMB')).toBeCloseTo(1.35 * (s.opties.rijtijd / 100));
    expect(rijMaal(s, { rol: 'AMB', type: 'TA' })).toBeCloseTo(1.175 * (s.opties.rijtijd / 100));
  });
});

describe('opleidingen', () => {
  it('politie te paard vraagt ruiters, en een wagen met twee taken vraagt de tweede opleiding', () => {
    expect(wagenEis('ME', 'BB')).toMatchObject({ spec: 'paard', met: 4, bemand: 4 });
    expect(wagenEis('TS', 'HT')).toMatchObject({ spec: 'hv', met: 1, bemand: 4, plek: 6 });
    expect(wagenEis('TS', 'NB').spec).toBeUndefined();
    const post = (q: string) => NL.post.find((p) => p.soort === q && NL.mk[0].regios.includes(p.regio))!.id,
      pl = NL.plaats.findIndex((p) => NL.mk[0].regios.includes(p.regio)),
      stapk = (k: Korps | null, a: Parameters<typeof doeKorps>[1]): Korps => {
        const u = doeKorps(k, a, NL, 1e12, 7);
        if ('fout' in u) throw new Error(u.fout);
        return u.k!;
      };
    let k = stapk(null, { d: 'begin', mk: 0, plaats: pl, posten: [post('po'), post('br'), post('am')] });
    k = stapk(k, { d: 'snel' });
    k = stapk(
      { ...k, geld: 1e6, missies: 9999, gratis: { ...k.gratis, w: 0 } },
      { d: 'wagen', rol: 'TS', type: 'HT', post: k.posten[1] },
    );
    const w = k.wagens.at(-1)!;
    expect(bemanning(k).get(w.id)!.mist).toMatch(/technische hulpverlening/);
  });
});
