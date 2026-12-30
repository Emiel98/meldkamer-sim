import { afterEach, describe, expect, it } from 'vitest';
import { vast, vliegt, type Rol } from '../src/spel/eenheden';
import { rijMaal } from '../src/spel/bijzonder';
import { STANDAARD } from '../src/spel/kamer';
import { bemanning, doeKorps, inDienst, kanHang, type Korps, wagenEis } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, wagensoort, type Routes } from '../src/spel/route';
import { doe, gesprekNu, nieuwSpel, past, stap, zaakVan, type Incident, type Spel } from '../src/spel/sim';
import { nodigNu, schatting, tekort, uitleg } from '../src/spel/sim/kiezen';
import { helpers } from '../src/spel/sim/meehelpen';
import { neemtMee, verdeel } from '../src/spel/sim/verdachte';
import { patientenBij } from '../src/spel/zorg';
import { melding, MELDINGEN } from '../src/spel/meldingen';
import { literSom } from '../src/spel/tank';
import { heeftRol, type Uitvoering } from '../src/spel/uitvoering';
import { celPlek, meeTekst, patPlek, rollenVan } from '../src/spel/meenemen';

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
  it('extra politie bij een arrestantenrit is weer vrij als de verdachte in de cel zit', () => {
    const [a, b, c] = van('NH'),
      s = dienst({ [a]: 'AB' }),
      i = maak(s, 'overval');
    erheen(s, i, [a, b]);
    loop(s, 9000, () => vervolg(s).length > 0);
    const v = vervolg(s)[0];
    doe(s, { d: 'keuze', incident: v.id, eenheid: c }, R);
    doe(s, { d: 'alarmeer', incident: v.id }, R);
    expect(eenheid0(s, c).incident).toBe(v.id);
    loop(s, 9000, () => v.status === 'gesloten');
    expect([v.status, eenheid0(s, c).incident, v.eenheden]).toEqual(['gesloten', undefined, []]);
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

describe('aanhangers', () => {
  const stapk = (k: Korps | null, a: Parameters<typeof doeKorps>[1]): Korps => {
    const u = doeKorps(k, a, NL, 1e12, 7);
    if ('fout' in u) throw new Error(u.fout);
    return u.k!;
  };
  const mis = (k: Korps, a: Parameters<typeof doeKorps>[1]): string => {
    const u = doeKorps(k, a, NL, 1e12, 7);
    return 'fout' in u ? u.fout : '';
  };
  const korps = (): Korps => {
    const post = (q: string) => NL.post.find((p) => p.soort === q && NL.mk[0].regios.includes(p.regio))!.id,
      pl = NL.plaats.findIndex((p) => NL.mk[0].regios.includes(p.regio)),
      k = stapk(stapk(null, { d: 'begin', mk: 0, plaats: pl, posten: [post('po'), post('br'), post('am')] }), {
        d: 'snel',
      });
    return { ...k, geld: 1e6, missies: 9999, gratis: { ...k.gratis, w: 0 } };
  };
  it('kopen, verplaatsen en verkopen kost en geeft het juiste bedrag', () => {
    let k = stapk(korps(), { d: 'wagen', rol: 'TS', post: korps().posten[1] });
    const [a, b] = k.wagens.filter((w) => w.rol === 'TS').map((w) => w.id),
      nh = k.wagens.find((w) => w.rol === 'NH')!.id,
      was = k.geld,
      w = (id: string) => k.wagens.find((x) => x.id === id)!;
    k = stapk(k, { d: 'hang', id: a, hang: 'DA' });
    expect(k.geld).toBe(was - 5000);
    expect(mis(k, { d: 'hang', id: a, hang: 'MS' })).toMatch(/hangt al iets/);
    expect(mis(k, { d: 'hang', id: nh, hang: 'DA' })).toMatch(/past niet/);
    expect(mis(k, { d: 'hang', id: b, hang: 'toString' as never })).toMatch(/bestaat niet/);
    expect(mis(k, { d: 'hangnaar', id: a, naar: nh })).not.toBe('');
    k = stapk(k, { d: 'hangnaar', id: a, naar: b });
    expect([w(a).hang, w(b).hang]).toEqual([undefined, 'DA']);
    k = stapk(k, { d: 'hang', id: b, hang: null });
    expect(k.geld).toBe(was - 2500);
    expect(w(b).hang).toBeUndefined();
    // Wat je verkoopt, neemt zijn aanhanger mee in de prijs.
    const met = stapk(k, { d: 'hang', id: b, hang: 'DA' }),
      zonder = stapk(k, { d: 'verkoop', id: b }).geld;
    expect(stapk(met, { d: 'verkoop', id: b }).geld).toBe(zonder - 5000 + 2500);
    zetRegels({ ...STANDAARDREGELS, plus: { DAKoop: 0 } });
    expect(mis(k, { d: 'hang', id: a, hang: 'DA' })).toMatch(/niet te koop/);
  });
  it('geeft water of een extra taak, en vraagt daar de opleiding voor', () => {
    expect(literSom([{ rol: 'TS', hang: 'DA' }, 'TS'])).toBe(4400);
    expect(rollenVan({ rol: 'TS', hang: 'BO' })).toEqual(['TS', 'RB']);
    expect(wagensoort({ rol: 'NH', hang: 'PA' })).toBe('zwaar');
    expect(wagenEis('TS', undefined, 'BO')).toMatchObject({ spec: 'boot', met: 1, uitruk: wagenEis('TS').uitruk + 40 });
    expect(kanHang({ rol: 'TS' }, 'BO')).toBe(true);
    // Deze wagen vraagt zelf al een opleiding.
    expect(kanHang({ rol: 'TS', type: 'HT' }, 'BO')).toBe(false);
    let k = korps();
    const ts = k.wagens.find((w) => w.rol === 'TS')!.id;
    k = stapk(k, { d: 'hang', id: ts, hang: 'BO' });
    expect(bemanning(k).get(ts)!.mist).toMatch(/reddingsboot/);
    k.mensen.find((m) => m.d === 'br' && !m.spec.length)!.spec.push('boot');
    expect(bemanning(k).get(ts)!.mist).toBe('');
    expect(inDienst([k.wagens.find((w) => w.id === ts)!], NL, k)[0]).toMatchObject({ rol: 'TS', hang: 'BO' });
  });
});

/** Een gewone melding waarbij alleen een ambulance hoeft te komen, met iemand die mee moet. */
const GEWOND = MELDINGEN.find(
  (m) =>
    !m.rit &&
    !m.erger &&
    !m.later &&
    !m.geen &&
    m.nodig.length === 1 &&
    m.nodig[0].rol[0] === 'AMB' &&
    m.nodig[0].n === 1 &&
    patientenBij(m).length === 1 &&
    patientenBij(m)[0].mee !== false,
)!.id;
describe('patiënten en verdachten meenemen', () => {
  /** Een ongeval met zoveel gewonden, met deze ambulances erheen. */
  const ongeval = (kleuren: (1 | 2 | 3)[], s: Spel, ids: string[]): Incident => {
    s.opties.zorg = 'auto';
    const i = maak(s, GEWOND),
      z = i.zaak;
    erheen(s, i, ids);
    stap(s, 1, R);
    const p = s.patienten.filter((x) => x.zaak === z);
    s.patienten = kleuren.map((kleur, n) => ({
      ...p[0],
      arts: undefined,
      til: undefined,
      id: `x${n}`,
      eenheid: undefined,
      sinds: undefined,
      kleur,
      mee: true,
    }));
    for (const id of ids) eenheid0(s, id).pat = undefined;
    return i;
  };
  const loopTot = (s: Spel, klaar: () => boolean, max = 4000): void => {
    for (let t = 0; t < max && !klaar(); t++) stap(s, 1, R);
  };
  it('laat zien wat er mee kan, en het beheer kan het veranderen', () => {
    const l = [
      'AMB',
      { rol: 'AMB', type: 'GB' },
      'ZA',
      'NH',
      { rol: 'NH', type: 'AB' },
      { rol: 'NH', type: 'MO' },
      'TS',
    ] as const;
    expect(l.map((v) => meeTekst(v))).toEqual([
      '1 patiënt',
      '4 patiënten',
      '1 patiënt',
      '1 verdachte',
      '5 verdachten',
      'Geen verdachte',
      '',
    ]);
    expect(tekort([{ rol: ['AMB'], n: 3 }], rollenVan({ rol: 'AMB', type: 'GB' }))).toEqual([]);
    zetRegels({ ...STANDAARDREGELS, plus: { patAMB: 2, celNH: 3 } });
    expect([patPlek('AMB'), celPlek({ rol: 'NH' } as never)]).toEqual([2, 3]);
  });
  it('op een paard gaat niemand mee', () => {
    expect([celPlek({ rol: 'ME', type: 'BB' }), meeTekst({ rol: 'ME', type: 'BB' })]).toEqual([0, '']);
  });
  it('een ambulancebus neemt in één rit iedereen mee naar hetzelfde ziekenhuis', () => {
    const amb = STANDAARD.eenheden.find((v) => v.rol === 'AMB')!.id,
      s = dienst({ [amb]: 'GB' });
    ongeval([1, 2, 3], s, [amb]);
    loopTot(s, () => s.patienten.every((p) => p.status === 'over'));
    expect(s.patienten.map((p) => [p.status, p.eenheid])).toEqual(Array(3).fill(['over', amb]));
    expect(new Set(s.patienten.map((p) => p.naar!.plek)).size).toBe(1);
    expect(new Set(s.patienten.map((p) => p.vertrok)).size).toBe(1);
  });
  it('een gewone ambulance neemt er één mee, en twee ernstig gewonden gaan nooit samen', () => {
    for (const type of [undefined, 'GB'] as const) {
      const amb = STANDAARD.eenheden.find((v) => v.rol === 'AMB')!.id,
        s = dienst(type ? { [amb]: type } : {});
      ongeval(type ? [1, 1] : [2, 3], s, [amb]);
      loopTot(s, () => s.patienten.some((p) => p.status === 'onderweg'));
      expect(s.patienten.map((p) => p.status).sort()).toEqual(['onderweg', 'plaats']);
      expect(s.porto.some((p) => /nog een patiënt die mee moet/.test(p.tekst))).toBe(true);
    }
  });
});

describe('meer verdachten dan plek', () => {
  const twee = MELDINGEN.find(
    (m) =>
      (m.verdacht?.n ?? 0) > m.nodig.filter((x) => x.rol.includes('NH')).reduce((a, x) => a + x.n, 0) &&
      !m.later &&
      !m.erger &&
      m.nodig[0].rol[0] === 'NH',
  )!;
  it('vraagt één keer om nog een auto, en met een arrestantenbus niet', () => {
    const n = twee.nodig.filter((x) => x.rol.includes('NH')).reduce((a, x) => a + x.n, 0),
      nh = STANDAARD.eenheden.filter((v) => v.rol === 'NH').map((v) => v.id);
    const vraagt = (s: Spel): string[] => {
      const i = maak(s, twee.id);
      erheen(s, i, nh.slice(0, n));
      for (let t = 0; t < 400; t++) stap(s, 1, R);
      return s.porto.filter((p) => /Graag nog een politieauto/.test(p.tekst)).map((p) => p.tekst);
    };
    expect(vraagt(dienst({}))).toHaveLength(1);
    expect(vraagt(dienst({ [nh[0]]: 'AB' }))).toEqual([]);
  });
});
