import { rollenVan } from '../src/spel/meenemen';
import { isKmar } from '../src/spel/uitvoering';
import { describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { adressen } from '../src/spel/gebied';
import { deeltDienst, voorMij } from '../src/spel/incidentfilter';
import { KMKAMER } from '../src/spel/kmproef';
import { metVervanger } from '../src/spel/nodig';
import { schat, type Routes } from '../src/spel/route';
import {
  ietsVrij,
  doe,
  incidentNu,
  kanSturen,
  magHeen,
  nieuwSpel,
  stap,
  tekort,
  vrij,
  zaakVan,
  type Spel,
} from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b);
const loop = (s: Spel, t: number, klaar?: () => boolean): void => {
  for (let k = 0; k < t && !klaar?.(); k++) stap(s, 1, R);
};
/** Eén melding, aangenomen, met alleen deze soort voertuigen gestuurd. */
function stuur(id: string, rollen: string[]): Spel {
  const s = nieuwSpel({ duur: 99999, drukte: 'rustig', opties: { weer: false } }, 5);
  s.rooster = [{ t: 1, m: id, w: 0 }];
  s.gepland = 1e9;
  loop(s, 5);
  const { m, w } = zaakVan(s, s.gesprekken[0].zaak);
  doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  doe(s, { d: 'ophangen' }, R);
  const i = incidentNu(s)!;
  for (const r of rollen) {
    const e = s.eenheden.find((x) => vast(x.id).rol === r && vrij(x) && !i.keuze.includes(x.id))!;
    doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R);
  }
  doe(s, { d: 'alarmeer', incident: i.id }, R);
  return s;
}
const luister = (s: Spel): void => {
  for (const e of s.eenheden) if (e.sa) doe(s, { d: 'kom', eenheid: e.id }, R);
  loop(s, 15);
};

describe('zonder voorstel van het spel', () => {
  it('de eerste eenheid vraagt meteen om alles wat nog moet komen, en antwoorden telt niet als te laat', () => {
    const s = stuur('rampgas', ['NH']),
      i = incidentNu(s)!;
    loop(s, 4000, () => Object.keys(i.terplaatse).length > 0);
    luister(s);
    const p = s.porto.find((x) => x.vraag && x.incident === i.id)!;
    expect(p.tekst).toBe('Wij hebben hier nog een tankautospuit nodig.');
    expect(p.hulp).toEqual([{ rol: ['TS'], n: 1 }]);
    expect(s.zaken[i.zaak].mistOp).toBeDefined();
    expect(ietsVrij(s, i, p, () => true)).toBe(true);
    expect(ietsVrij(s, i, p, (id) => vast(id).rol === 'AMB')).toBe(false);
    doe(s, { d: 'voorstel', incident: i.id, rol: p.rol, bericht: p.id }, R);
    expect(i.keuze.map((x) => vast(x).rol)).toEqual(['TS']);
  });
  it('ook wie zelf niets kan doen, zegt wat er wel nodig is', () => {
    const s = stuur('rampgas', ['AMB']),
      i = incidentNu(s)!;
    loop(s, 4000, () => Object.keys(i.terplaatse).length > 0);
    luister(s);
    const p = s.porto.find((x) => x.vraag && x.incident === i.id)!;
    expect(p.hulp!.map((x) => x.rol[0]).sort()).toEqual(['NH', 'TS']);
  });
  it('vraagt niets als alles al onderweg is', () => {
    const s = stuur('rampgas', ['NH', 'TS']),
      i = incidentNu(s)!;
    loop(s, 4000, () => Object.keys(i.terplaatse).length > 0);
    luister(s);
    expect(s.porto.some((x) => x.tekst.startsWith('Wij hebben hier nog'))).toBe(false);
  });
});

describe('politie en marechaussee', () => {
  it('de marechaussee mag politiewerk doen, maar andersom niet', () => {
    const km = KMKAMER.eenheden.find((v) => isKmar(v))!,
      politie = KMKAMER.eenheden.find((v) => v.rol === 'NH' && !v.type)!;
    expect(tekort([{ rol: metVervanger('NH'), n: 1 }], rollenVan(km))).toEqual([]);
    expect(tekort([{ rol: metVervanger('KM'), n: 1 }], rollenVan(km))).toEqual([]);
    expect(tekort([{ rol: metVervanger('KM'), n: 1 }], rollenVan(politie))).toHaveLength(1);
  });
  it('de marechaussee ziet een vraag om politie, maar andersom niet', () => {
    expect(kanSturen({ rol: metVervanger('NH') }, ['km'])).toBe(true);
    expect(kanSturen({ rol: metVervanger('NH') }, ['po'])).toBe(true);
    expect(kanSturen({ rol: metVervanger('KM') }, ['km'])).toBe(true);
    expect(kanSturen({ rol: metVervanger('KM') }, ['po'])).toBe(false);
    expect(kanSturen({ rol: ['TS'] }, ['po', 'km'])).toBe(false);
  });
});

describe('arrestantenbus', () => {
  it('gaat alleen verdachten halen', () => {
    const wagen = KMKAMER.eenheden.find((v) => v.rol === 'NH' && !v.type)!,
      kamer = { ...KMKAMER, eenheden: [...KMKAMER.eenheden, { ...wagen, id: 'BUS 1', type: 'AB' as const }] },
      s = nieuwSpel({ duur: 99999, drukte: 'rustig', kamer }, 5);
    s.rooster = [];
    const maak = (soort: string) => {
        doe(s, { d: 'nieuw', veld: { plek: adressen()[0].id, soort, prio: 1 } as never }, R);
        return s.incidenten.at(-1)!;
      },
      bus = s.eenheden.find((e) => e.id === 'BUS 1')!,
      vechten = maak('vechten');
    expect(magHeen(s, vechten, bus)).toBe(false);
    doe(s, { d: 'keuze', incident: vechten.id, eenheid: bus.id }, R);
    expect(vechten.keuze).toEqual([]);
    vechten.keuze = [bus.id];
    doe(s, { d: 'alarmeer', incident: vechten.id }, R);
    expect(vechten.ingezet).toEqual([]);
    // Vraagt een eenheid om plek voor een verdachte, dan mag hij wel.
    s.zaken[vechten.zaak].celauto = true;
    expect(magHeen(s, vechten, bus)).toBe(true);
    expect(magHeen(s, maak('arrestant'), bus)).toBe(true);
  });
});

describe('alleen mijn dienst in de lijst', () => {
  it('toont wat bij je dienst hoort, en wat om jou vraagt', () => {
    const s = nieuwSpel({ duur: 99999, drukte: 'rustig' }, 5);
    s.rooster = [];
    const maak = (soort?: string) => {
      doe(s, { d: 'nieuw', veld: { plek: adressen()[0].id, ...(soort ? { soort } : {}), prio: 2 } as never }, R);
      return s.incidenten.at(-1)!;
    };
    const val = maak('val'),
      brand = maak('brandbuiten'),
      leeg = maak();
    expect(voorMij(s, val, ['am'])).toBe(true);
    expect(voorMij(s, val, ['br'])).toBe(false);
    expect(voorMij(s, brand, ['br'])).toBe(true);
    expect(voorMij(s, leeg, ['br'])).toBe(true);
    // De marechaussee ziet ook politiemeldingen, maar andersom niet.
    const ruzie = maak('vechten'),
      grens = maak('kmgrens');
    expect(voorMij(s, ruzie, ['km'])).toBe(true);
    expect(voorMij(s, ruzie, ['po'])).toBe(true);
    expect(voorMij(s, grens, ['km'])).toBe(true);
    expect(voorMij(s, grens, ['po'])).toBe(false);
    s.porto.push({
      id: 'q',
      eenheid: s.eenheden[0].id,
      van: 'e',
      t: 0,
      vraag: true,
      incident: val.id,
      rol: ['TS'],
    } as never);
    expect(voorMij(s, val, ['br'])).toBe(true);
    expect(deeltDienst(s, ['bel', 'po', 'km', 'br', 'am'])).toBe(false);
    expect(deeltDienst(s, ['br'])).toBe(true);
    expect(deeltDienst(s, ['bel'])).toBe(false);
  });
});
