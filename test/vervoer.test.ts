import { afterEach, describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { betaal, doeBeheer, doeKorps, type Korps, partnerMist, zorgVoor } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { STANDAARDPLUS } from '../src/spel/plus';
import { AFD, type Afd } from '../src/spel/zorg';
import { bureaus, gevangenissen, plek, ziekenhuizen } from '../src/spel/gebied';
import { isVervoer } from '../src/spel/meer';
import { STANDAARD } from '../src/spel/kamer';
import { vindMelding } from '../src/spel/meldingen';
import { celPlek } from '../src/spel/meenemen';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import {
  busKeuzes,
  celDoelen,
  celKeuze,
  doe,
  herstelplekken,
  inDeCel,
  nieuwSpel,
  ritKeuzes,
  type Spel,
  stap,
  teVerplaatsen,
  vrijeBureaus,
  vrij,
  vrijeCellen,
} from '../src/spel/sim';
import { inCel } from '../src/spel/sim/cel';
import { maakVervolg } from '../src/spel/sim/verdachte';
import { boekPlek, capaciteit, overdracht } from '../src/spel/sim/patient';
import { betrouwbaar } from '../src/spel/sync';

const R: Routes = (a, b) => schat(a, b);
const zet = (p: Record<string, number>): void => zetRegels({ ...STANDAARDREGELS, plus: p });
/** Een stille dienst: er komt niets vanzelf binnen. */
function stil(): Spel {
  const s = nieuwSpel({ duur: 999999, drukte: 'rustig' }, 3);
  s.rooster = [];
  s.gepland = Infinity;
  return s;
}
const loop = (s: Spel, sec: number, klaar: () => boolean = () => false): void => {
  for (let t = 0; t < sec && !klaar(); t++) stap(s, 1, R);
};
const vul = (s: Spel, b: string): void => {
  while (vrijeCellen(s, b) > 0) inCel(s, b, { id: 'P0' } as never);
};
/** Een politieauto met een verdachte, onderweg naar een bureau. */
function metVerdachte(s: Spel): { e: Spel['eenheden'][number] } {
  const e = s.eenheden.find((x) => vast(x.id).rol === 'NH' && vrij(x))!;
  doe(s, { d: 'nieuw', veld: { plek: bureaus()[0].id, soort: 'diefstal', prio: 2 } as never }, R);
  const i = s.incidenten.at(-1)!;
  doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R);
  doe(s, { d: 'alarmeer', incident: i.id }, R);
  loop(s, 4000, () => e.status === 'TP');
  expect(e.status).toBe('TP');
  s.zaken[i.zaak].boef = { wie: 'een man', n: 1 } as never;
  maakVervolg(s, R, i, e, vindMelding('winkeldief')!);
  return { e };
}
afterEach(() => zetRegels(null));

describe('volle cellen', () => {
  const vol = { celVol: 0, celAantal: 1, celWacht: 15 };
  it('wacht tot er een cel vrij is, en brengt hem dan binnen', () => {
    zet(vol);
    const s = stil();
    for (const b of bureaus()) vul(s, b.id);
    const { e } = metVerdachte(s);
    loop(s, 5000, () => !!e.wacht);
    expect(e.status).toBe('OV');
    loop(s, 300);
    expect(e.wacht).toBeDefined();
    expect(celKeuze(s, e)).toBeDefined();
    expect(betrouwbaar(s)).toBe(true);
    s.cellen = s.cellen!.filter((c) => c.plek !== e.plek);
    const waar = e.plek;
    loop(s, 400, () => e.status !== 'OV');
    expect(e.status).not.toBe('OV');
    expect(inDeCel(s, waar)).toHaveLength(1);
    expect(s.porto.some((p) => p.soort === 'cel' && p.vraag && p.antwoord === undefined)).toBe(false);
  });
  it('laat vrij als de speler dat kiest, en alleen als het vol is', () => {
    zet(vol);
    const s = stil(),
      { e } = metVerdachte(s);
    expect(celKeuze(s, e)).toBeUndefined();
    doe(s, { d: 'arrestant', eenheid: e.id }, R);
    expect(e.status).toBe('VV');
    for (const b of bureaus()) vul(s, b.id);
    inCel(s, e.rit!.naar, { id: 'P9' } as never);
    const i = celKeuze(s, e)!,
      n = s.cellen!.length;
    doe(s, { d: 'arrestant', eenheid: e.id }, R);
    expect(i.status).toBe('gesloten');
    expect(e.incident).toBeUndefined();
    expect(s.vrijgelaten).toBe(1);
    expect(s.cellen).toHaveLength(n);
  });
  it('rijdt van een vol bureau door naar een bureau met plek', () => {
    zet(vol);
    const s = stil();
    for (const b of bureaus()) vul(s, b.id);
    const { e } = metVerdachte(s);
    loop(s, 5000, () => !!e.wacht);
    const ander = bureaus().find((b) => b.id !== e.plek)!.id;
    doe(s, { d: 'arrestant', eenheid: e.id, naar: ander }, R);
    expect(e.status).toBe('OV');
    s.cellen = s.cellen!.filter((c) => c.plek !== ander);
    expect(vrijeBureaus(s, e)[0].id).toBe(ander);
    const i = celKeuze(s, e)!;
    doe(s, { d: 'form', incident: i.id, veld: { rit: { naar: ander } } }, R);
    expect(e.status).toBe('VV');
    expect(i.rit!.naar).toBe(ander);
    expect(e.wacht).toBeUndefined();
    loop(s, 5000, () => inDeCel(s, ander).length > 0);
    expect(inDeCel(s, ander)).toHaveLength(1);
  });
  it('lost na de langste wachttijd altijd vanzelf op', () => {
    for (const celVrij of [0, 1]) {
      zet({ ...vol, celVrij });
      const s = stil();
      for (const b of bureaus()) vul(s, b.id);
      const { e } = metVerdachte(s);
      loop(s, 5000, () => !!e.wacht);
      const t = s.tijd;
      loop(s, 3000, () => e.status !== 'OV');
      expect(e.status).not.toBe('OV');
      expect(s.tijd - t).toBeLessThan(15 * 60 + 90);
      expect(s.tijd - t).toBeGreaterThan(14 * 60);
      expect(!!s.vrijgelaten).toBe(!!celVrij);
      expect(s.incidenten.filter((i) => i.soort === 'arrestant').every((i) => i.status === 'gesloten')).toBe(true);
    }
  });
  it('komt voor spoed meteen los, voor minder haast niet', () => {
    for (const prio of [1, 3] as const) {
      zet(vol);
      const s = stil();
      for (const b of bureaus()) vul(s, b.id);
      const { e } = metVerdachte(s);
      loop(s, 5000, () => !!e.wacht);
      doe(s, { d: 'nieuw', veld: { plek: bureaus()[0].id, soort: 'inbraak', prio } as never }, R);
      const i = s.incidenten.at(-1)!;
      doe(s, { d: 'hierna', incident: i.id, eenheid: e.id }, R);
      loop(s, 180);
      expect(!!e.wacht, `prio ${prio}`).toBe(prio === 3);
      loop(s, 1500, () => i.eenheden.includes(e.id));
      expect(i.eenheden).toContain(e.id);
    }
  });
});

describe('arrestanten naar de gevangenis', () => {
  it('haalt er zoveel op als er mee kunnen, maakt cellen vrij en betaalt één keer', () => {
    zet({ celVol: 0, celAantal: 4 });
    const s = stil(),
      b = bureaus()[0].id;
    for (let n = 0; n < 3; n++) inCel(s, b, { id: `P${n}` } as never);
    const e = busKeuzes(s, b)[0],
      mee = Math.min(3, celPlek(vast(e.id))),
      naar = celDoelen(b)[0].id;
    expect(gevangenissen().map((p) => p.id)).toContain(naar);
    doe(s, { d: 'haal', van: b, naar, eenheid: e.id }, R);
    expect(inDeCel(s, b)).toHaveLength(3 - mee);
    expect(vrijeCellen(s, b)).toBe(1);
    // Dezelfde eenheid of dezelfde mensen kunnen niet nog een keer.
    doe(s, { d: 'haal', van: b, naar, eenheid: e.id }, R);
    expect(s.incidenten).toHaveLength(1);
    loop(s, 20000, () => s.cijfers.length > 0);
    expect(s.cijfers).toHaveLength(1);
    expect(vrijeCellen(s, b)).toBe(1 + mee);
    expect(s.incidenten[0].status).toBe('gesloten');
    expect(s.zaken[s.cijfers[0].zaak].m).toBe('overbreng');
    loop(s, 4000);
    expect(s.cijfers).toHaveLength(1);
    expect(vrij(e)).toBe(true);
  });
  it('geeft de cellen terug als de rit niet doorgaat', () => {
    zet({ celVol: 0, celAantal: 4 });
    const s = stil(),
      b = bureaus()[0].id;
    inCel(s, b, { id: 'P1' } as never);
    const e = busKeuzes(s, b)[0];
    doe(s, { d: 'haal', van: b, naar: celDoelen(b)[0].id, eenheid: e.id }, R);
    const i = s.incidenten[0];
    doe(s, { d: 'terugroep', incident: i.id, eenheid: e.id }, R);
    doe(s, { d: 'sluit', incident: i.id }, R);
    loop(s, 30);
    expect(inDeCel(s, b)).toHaveLength(1);
    expect(s.cijfers).toHaveLength(0);
  });
});

describe('naar de revalidatie', () => {
  it('brengt een opgeknapte patiënt weg en maakt zijn bed vrij', () => {
    zet({ revNa: 1 });
    const s = stil(),
      zh = ziekenhuizen()[0],
      rv = ziekenhuizen()[1].id;
    s.kamer = { ...STANDAARD, bedden: { ...STANDAARD.bedden, [rv]: { AFD: 8 } } };
    expect(herstelplekken(s, zh.id).map((p) => p.id)).toEqual([rv]);
    s.zaken.z0 = { id: 'z0', m: 'vervolg', w: 0, begon: 0, gemist: 0, extra: [], extern: {}, geweest: [] } as never;
    s.patienten.push({
      id: 'x0',
      zaak: 'z0',
      code: 'A1',
      wat: 'Been gebroken',
      oud: 40,
      sekse: 'm',
      afd: 'SEH',
      kleur: 2,
      mee: true,
      status: 'over',
      toestand: 100,
    } as never);
    expect(boekPlek(s, s.patienten[0], zh.id)).toBe(true);
    expect(teVerplaatsen(s)).toHaveLength(0);
    loop(s, 61);
    expect(teVerplaatsen(s)).toHaveLength(1);
    const e = ritKeuzes(s, zh.id)[0],
      naar = herstelplekken(s, zh.id)[0].id,
      bed = s.bedden.find((b) => b.pat === 'x0')!.id;
    doe(s, { d: 'breng', pat: 'x0', naar, eenheid: e.id }, R);
    expect(s.incidenten).toHaveLength(1);
    expect(teVerplaatsen(s)).toHaveLength(0);
    loop(s, 20000, () => s.cijfers.length > 0);
    expect(s.cijfers).toHaveLength(1);
    expect(s.zaken[s.cijfers[0].zaak].m).toBe('revalidatie');
    expect(s.bedden.some((b) => b.id === bed)).toBe(false);
    expect(s.incidenten[0].status).toBe('gesloten');
    loop(s, 4000);
    expect(s.cijfers).toHaveLength(1);
    expect(teVerplaatsen(s)).toHaveLength(0);
  });
});

describe('een vol ziekenhuis', () => {
  /** Een ambulance met een patiënt bij een ziekenhuis zonder vrij bed. */
  function inDeGang(s: Spel): { e: Spel['eenheden'][number]; zh: string } {
    const zh = ziekenhuizen()[0].id,
      e = s.eenheden.find((x) => vast(x.id).rol === 'AMB' && vrij(x))!;
    for (const a of Object.keys(AFD) as Afd[])
      for (let n = 0; n < capaciteit(s, zh, a); n++)
        s.bedden.push({ id: `v${a}${n}`, plek: zh, afd: a, naam: 'ander', van: 0, tot: 1e9 });
    s.zaken.z0 = {
      id: 'z0',
      m: 'winkeldief',
      w: 0,
      begon: 0,
      gemist: 0,
      extra: [],
      extern: {},
      geweest: [],
      klaar: true,
    } as never;
    const p = {
      id: 'x0',
      zaak: 'z0',
      code: 'A1',
      wat: 'Been gebroken',
      oud: 40,
      sekse: 'm',
      afd: 'SEH',
      kleur: 2,
      mee: true,
      gemeld: 0,
      bekend: 0,
      status: 'onderweg',
      toestand: 100,
      eenheid: e.id,
      naar: { plek: zh, afd: 'SEH' },
    };
    s.patienten.push(p as never);
    e.pat = 'x0';
    e.plek = zh;
    e.ll = plek(zh).ll;
    overdracht(s, e);
    return { e, zh };
  }
  it('wacht in de gang tot er een bed vrij is', () => {
    const s = stil(),
      { e, zh } = inDeGang(s);
    loop(s, 300);
    expect(e.wacht?.op).toBe('bed');
    s.bedden = s.bedden.filter((b) => b.plek !== zh || b.afd !== 'SEH');
    loop(s, 400, () => e.status !== 'AZ');
    expect(s.patienten[0].status).toBe('over');
    expect(s.bedden.some((b) => b.pat === 'x0')).toBe(true);
  });
  it('rijdt door naar een ander ziekenhuis als de speler dat kiest', () => {
    const s = stil(),
      { e } = inDeGang(s),
      ander = ziekenhuizen()[1].id;
    loop(s, 60);
    doe(s, { d: 'bestemming', pat: 'x0', plek: ander }, R);
    expect(e.status).toBe('NZ');
    expect(e.wacht).toBeUndefined();
    loop(s, 8000, () => s.patienten[0].status === 'over');
    expect(s.patienten[0].status).toBe('over');
    expect(s.bedden.find((b) => b.pat === 'x0')!.plek).toBe(ander);
  });
  it('komt na de langste wachttijd altijd weer vrij', () => {
    zet({ bedWacht: 10 });
    const s = stil(),
      { e } = inDeGang(s);
    loop(s, 10 * 60 + 90, () => e.status !== 'AZ');
    expect(e.status).not.toBe('AZ');
    expect(s.patienten[0].status).toBe('over');
  });
});

describe('samenwerken met een ziekenhuis', () => {
  const T = Date.UTC(2027, 0, 1, 12),
    mk = NL.mk.findIndex((m) => m.naam.includes('Den Haag') || m.plaats.includes('Den Haag'));
  const begin = (): Korps => {
    const van = (soort: string): string =>
        NL.post.find((p) => p.soort === soort && NL.mk[mk].regios.includes(p.regio))!.id,
      plaats = NL.plaats.findIndex((p) => NL.mk[mk].regios.includes(p.regio)),
      r = doeKorps(null, { d: 'begin', mk, plaats, posten: [van('po'), van('br'), van('am')] }, NL, T);
    if ('fout' in r) throw new Error(r.fout);
    return { ...r.k!, geld: 100_000 };
  };
  it('kost geld, kan één keer en alleen in de buurt', () => {
    const k = begin(),
      zh = zorgVoor(k, NL).find((z) => z.soort === 'zs' || z.soort === 'zu')!,
      r = doeKorps(k, { d: 'partner', id: zh.id }, NL, T);
    if ('fout' in r) throw new Error(r.fout);
    expect(r.k!.partner).toEqual([zh.id]);
    expect(r.k!.geld).toBe(100_000 - STANDAARDPLUS.partnerPrijs);
    expect(partnerMist(r.k!, NL, zh.id)).toContain('al samen');
    const ver = NL.zorg.find((z) => z.soort === 'zs' && !zorgVoor(k, NL).includes(z))!;
    expect(partnerMist(k, NL, ver.id)).toContain('te ver');
    expect(partnerMist(k, NL, NL.zorg.find((z) => z.soort === 'rv')!.id)).not.toBe('');
    const weg = doeBeheer(r.k!, { d: 'partner', id: zh.id, aan: false }, NL, T);
    expect('fout' in weg ? weg.fout : weg.k!.partner).toBeUndefined();
  });
  it('geeft in een lopende dienst meteen extra bedden', () => {
    const s = stil(),
      zh = ziekenhuizen()[0].id,
      n = capaciteit(s, zh, 'SEH');
    s.kamer ??= STANDAARD;
    doe(s, { d: 'bouw', posten: [{ id: zh, partner: true }] }, R);
    expect(capaciteit(s, zh, 'SEH')).toBe(n + STANDAARDPLUS.partnerBed);
    doe(s, { d: 'bouw', posten: [{ id: zh, partner: false }] }, R);
    expect(capaciteit(s, zh, 'SEH')).toBe(n);
  });
  it('betaalt vervoer, maar telt het niet als melding', () => {
    const k = begin(),
      r = betaal(
        k,
        'd1',
        0,
        [
          { m: 'overbreng', c: 10 },
          { m: 'revalidatie', c: 10 },
        ],
        T,
      );
    expect(r.erbij).toBeGreaterThan(1500);
    expect(r.k.geld).toBe(k.geld + r.erbij);
    expect(r.k.missies).toBe(k.missies);
    expect(r.k.opdr).toEqual(k.opdr);
  });
});

describe('vervoer telt apart', () => {
  it('bestaat als melding, maar komt nooit vanzelf', () => {
    for (const id of ['overbreng', 'revalidatie']) {
      expect(vindMelding(id)).toBeDefined();
      expect(isVervoer(id)).toBe(true);
    }
    expect(isVervoer('winkeldief')).toBe(false);
  });
});
