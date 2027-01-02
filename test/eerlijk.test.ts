import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Rol } from '../src/spel/eenheden';
import { gebruik, STANDAARD, type Kamer } from '../src/spel/kamer';
import { VASTE, melding } from '../src/spel/meldingen';
import { wieIs } from '../src/spel/persoon';
import { schat, type Routes } from '../src/spel/route';
import { adresKeuzes, dienstenVan, doe, nieuwSpel, stap, werk, type Incident, type Spel } from '../src/spel/sim';
import { pakAantal } from '../src/spel/sim/verdachte';
import { zoekSoort } from '../src/spel/zoek';

vi.setConfig({ testTimeout: 60_000 });
const R: Routes = (a, b) => schat(a, b);
afterEach(() => gebruik());
const korps = (po: number, br: number, am: number): Kamer => {
  const van = (rol: Rol, n: number) => {
    const v = STANDAARD.eenheden.find((x) => x.rol === rol)!;
    return Array.from({ length: n }, (_, i) => ({ ...v, id: `${rol} 55-${i + 1}`, uren: undefined }));
  };
  return {
    ...STANDAARD,
    id: 'proefeerlijk',
    naam: 'Proef',
    eenheden: [...van('NH', po), ...van('TS', br), ...van('AMB', am)],
  };
};
const leeg = (kamer: Kamer): Spel => {
  const s = nieuwSpel({ drukte: 'normaal', duur: 1e6, kamer }, 3);
  Object.assign(s.opties, { pager: false, spraak: false, uitmelden: false });
  s.rooster = [];
  s.gepland = 1e9;
  return s;
};
const loop = (s: Spel, n: number, na: () => void = () => {}): void => {
  for (let t = 0; t < n; t++) {
    stap(s, 1, R);
    na();
  }
};
/** Neemt op, vraagt alles wat telt en maakt het incident. */
function neem(s: Spel, m: string, w = 0): Incident {
  s.rooster = [{ t: s.tijd, m, w }];
  loop(s, 2);
  const g = s.gesprekken.at(-1)!;
  doe(s, { d: 'neemop', id: g.id }, R);
  for (const v of ['adres', 'plaats', ...melding(m).sleutel, ...(melding(m).zeg ?? [])]) {
    doe(s, { d: 'vraag', id: v }, R);
    loop(s, 2);
  }
  const k = adresKeuzes(s, g)[0];
  doe(s, { d: 'voor', veld: { plek: k.plek, nr: k.nr, soort: melding(m).soort[0], prio: melding(m).prio } }, R);
  doe(s, { d: 'maak' }, R);
  doe(s, { d: 'ophangen' }, R);
  return s.incidenten.at(-1)!;
}
const klaarMet = (s: Spel, i: Incident): void => {
  for (let t = 0; t < 9000 && i.status === 'open'; t++) loop(s, 1);
  expect(i.status).toBe('afgehandeld');
  doe(s, { d: 'sluit', incident: i.id }, R);
};

describe('wachten op een bezige eenheid', () => {
  it('meteen klaarzetten met Hierna geeft geen lager cijfer voor het wachten', () => {
    const s = leeg(korps(1, 1, 1)),
      a = neem(s, 'burenruzie');
    doe(s, { d: 'voorstel', incident: a.id }, R);
    doe(s, { d: 'alarmeer', incident: a.id }, R);
    const b = neem(s, 'bushok', 1),
      po = s.eenheden.find((e) => e.id.startsWith('NH'))!;
    doe(s, { d: 'hierna', incident: b.id, eenheid: po.id }, R);
    expect(b.gepland).toBe(s.tijd);
    klaarMet(s, a);
    klaarMet(s, b);
    const c = s.cijfers.at(-1)!;
    expect(b.alarm! - b.gepland!).toBeGreaterThan(200);
    expect(c.beter.join()).not.toMatch(/Alarmeren duurde/);
    expect(c.goed.join()).toMatch(/telt niet mee/);
    expect(c.cijfer).toBeGreaterThanOrEqual(8);
  });
  it('is er wel iemand vrij, dan telt het wachten gewoon mee', () => {
    const s = leeg(korps(2, 1, 1)),
      a = neem(s, 'burenruzie');
    doe(s, { d: 'voorstel', incident: a.id }, R);
    doe(s, { d: 'alarmeer', incident: a.id }, R);
    const b = neem(s, 'bushok', 1);
    doe(s, { d: 'hierna', incident: b.id, eenheid: a.eenheden[0] }, R);
    expect(b.gepland).toBeUndefined();
  });
  it('haal je de eenheid weer weg, dan stopt het voordeel', () => {
    const s = leeg(korps(1, 1, 1)),
      a = neem(s, 'burenruzie');
    doe(s, { d: 'voorstel', incident: a.id }, R);
    doe(s, { d: 'alarmeer', incident: a.id }, R);
    const b = neem(s, 'bushok', 1);
    for (let n = 0; n < 2; n++) doe(s, { d: 'hierna', incident: b.id, eenheid: a.eenheden[0] }, R);
    expect(b.gepland).toBeUndefined();
  });
});

describe('het slot klopt met wat er gebeurde', () => {
  const speel = (wacht: number): { s: Spel; i: Incident } => {
    const s = leeg(korps(1, 1, 1)),
      i = neem(s, 'loerder');
    loop(s, wacht);
    doe(s, { d: 'voorstel', incident: i.id }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    klaarMet(s, i);
    return { s, i };
  };
  it('op tijd: aangehouden, mee naar het bureau, en dat staat ook in het slot', () => {
    const { s } = speel(0);
    expect(s.porto.some((p) => /^(?:Meldkamer, wij zijn ter plaatse\. )?Verdachte aangehouden/.test(p.tekst))).toBe(
      true,
    );
    expect(s.incidenten.some((i) => i.soort === 'arrestant')).toBe(true);
    expect(s.cijfers[0].verhaal).toBe(melding('loerder').goed);
  });
  it('veel te laat: de verdachte is weg, en er gaat niemand mee', () => {
    const { s } = speel(2400);
    expect(s.porto.some((p) => /^(?:Meldkamer, wij zijn ter plaatse\. )?Verdachte aangehouden/.test(p.tekst))).toBe(
      false,
    );
    expect(s.porto.some((p) => /al weg/.test(p.tekst))).toBe(true);
    expect(s.incidenten.some((i) => i.soort === 'arrestant')).toBe(false);
    expect(s.cijfers[0].verhaal).toBe(melding('loerder').slecht);
  });
  it('zegt een slot dat iemand is ontkomen, dan gaat er ook niemand mee', () => {
    for (const m of VASTE.filter((x) => x.verdacht))
      for (const k of ['matig', 'slecht'] as const)
        if (
          /ontkomen|^De man is weg|fietste weg|al verdwenen|nog niet gevonden|zonder pasje/.test(m[k]) &&
          !/aangehouden/.test(m[k])
        )
          expect(pakAantal(m, k), `${m.id} ${k}`).toBe(0);
  });
  it('sluit je terwijl de berger nog moet komen, dan staat er dat het later zo afliep', () => {
    const s = leeg(korps(1, 1, 1)),
      i = neem(s, 'pech');
    doe(s, { d: 'bel', wie: 'berger', incident: i.id }, R);
    doe(s, { d: 'geefdoor' }, R);
    doe(s, { d: 'ophangen' }, R);
    klaarMet(s, i);
    expect(s.cijfers[0].verhaal).toMatch(/^Hoe het later afliep: /);
  });
});

describe('geen stilte als een dienst nog tijd heeft', () => {
  it('zit de politie vol, dan komt er iets voor een andere dienst', () => {
    const s = leeg(korps(1, 3, 1));
    for (const m of ['burenruzie', 'bushok']) doe(s, { d: 'extra', m, w: 1 }, R);
    doe(s, { d: 'extra', m: 'hart', w: 1 }, R);
    doe(s, { d: 'extra', m: 'valtrap', w: 2 }, R);
    const n = Object.keys(s.zaken).length;
    expect(werk(s).po.nu).toBe(werk(s).po.max);
    s.rooster = [{ t: s.tijd + 1, m: 'winkeldief', w: 0 }];
    loop(s, 3);
    const nieuw = Object.values(s.zaken).slice(n);
    expect(nieuw).toHaveLength(1);
    expect(nieuw[0].m).not.toBe('winkeldief');
    expect(dienstenVan(melding(nieuw[0].m))).not.toContain('po');
  });
});

describe('kladblok, zoeken en namen', () => {
  it('wat de beller zelf zei, komt in het kladblok, ook zonder vast feit', () => {
    const s = leeg(korps(2, 1, 1));
    s.rooster = [{ t: 0, m: 'thuis', w: 0 }];
    loop(s, 2);
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    doe(s, { d: 'vraag', id: 'wapens' }, R);
    loop(s, 3);
    doe(s, { d: 'maak' }, R);
    doe(s, { d: 'vraag', id: 'signalement' }, R);
    loop(s, 3);
    const t = s.incidenten[0].kladblok.map((n) => n.tekst);
    expect(t).toContain('Wapens gezien? Er liggen wel messen in de keuken.');
    expect(t).toContain('Signalement: Lang, donker haar, joggingbroek.');
  });
  it('buikpijn en een verloren lading zijn te vinden', () => {
    expect(zoekSoort('buikpijn')[0]).toBe('onwel');
    expect(zoekSoort('lading op de weg')).toContain('lading');
  });
  it('een kind heet geen man of vrouw', () => {
    expect([
      wieIs({ sekse: 'v', oud: 1 }),
      wieIs({ sekse: 'm', oud: 16 }),
      wieIs({ sekse: 'v', oud: 18 }),
      wieIs({ sekse: 'm', oud: 74 }),
    ]).toEqual(['Meisje', 'Jongen', 'Vrouw', 'Man']);
  });
});
