import { zetInzet } from '../src/spel/meldingen';
import { describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { STANDAARD } from '../src/spel/kamer';
import { schat, type Routes } from '../src/spel/route';
import {
  doe,
  gesprekNu,
  type Incident,
  nietVrijVoor,
  nieuwSpel,
  omleiding,
  type Spel,
  stap,
  zaakVan,
} from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b);
const leeg = (): Spel => {
  const s = nieuwSpel(
    { duur: 1e6, drukte: 'rustig', kamer: STANDAARD, opties: { spraak: false, pager: false, meldt: 0 } },
    5,
  );
  s.rooster = [];
  s.gepland = 1e9;
  return s;
};
function maak(s: Spel, id: string, w = 1): Incident {
  doe(s, { d: 'extra', m: id, w }, R);
  stap(s, 1, R);
  doe(s, { d: 'neemop', id: s.gesprekken.at(-1)!.id }, R);
  const { m, w: waar } = zaakVan(s, gesprekNu(s)!.zaak);
  doe(s, { d: 'voor', veld: { plek: waar.plek, nr: waar.nr, soort: m.soort[0], prio: m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  doe(s, { d: 'ophangen' }, R);
  return s.incidenten.at(-1)!;
}
/** Zet een eenheid ter plaatse alsof hij net aankomt. */
function erheen(s: Spel, i: Incident, ids: string[]): void {
  for (const id of ids) {
    const e = s.eenheden.find((x) => x.id === id)!;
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
const van = (s: Spel, rol: string): string[] => s.eenheden.filter((e) => vast(e.id).rol === rol).map((e) => e.id);
const loop = (s: Spel, n: number): void => {
  for (let k = 0; k < n; k++) stap(s, 1, R);
};

describe('politie wacht niet met z’n allen op een ambulance', () => {
  it('één auto blijft, de andere nemen de verdachten mee, en het loopt goed af', () => {
    const s = leeg(),
      i = maak(s, 'pleingroep'),
      po = van(s, 'NH').slice(0, 3);
    erheen(s, i, po);
    loop(s, 100);
    expect(i.eenheden).toHaveLength(3);
    loop(s, 1500);
    expect(i.status).toBe('open');
    expect(i.eenheden).toHaveLength(1);
    expect(s.incidenten.filter((x) => s.zaken[x.zaak].vervolg === i.id)).toHaveLength(2);
    const [amb] = van(s, 'AMB');
    erheen(s, i, [amb]);
    loop(s, 1500);
    expect(i.status).toBe('afgehandeld');
    // Niet nog een keer dezelfde verdachten.
    expect(s.incidenten.filter((x) => s.zaken[x.zaak].vervolg === i.id)).toHaveLength(2);
    expect(s.eenheden.every((e) => e.incident !== i.id)).toBe(true);
  });
  it('is de ambulance er al, dan verandert er niets', () => {
    const s = leeg(),
      i = maak(s, 'pleingroep');
    erheen(s, i, [...van(s, 'NH').slice(0, 3), van(s, 'AMB')[0]]);
    loop(s, 2500);
    expect(i.status).toBe('afgehandeld');
    expect(s.zaken[i.zaak].alvast).toBeUndefined();
  });
});

describe('omleiden naar spoed', () => {
  const vol = (): { s: Spel; laag: Incident; hoog: Incident; po: string } => {
    const s = leeg(),
      laag = maak(s, 'goudvis', 3),
      [po] = van(s, 'NH');
    doe(s, { d: 'keuze', incident: laag.id, eenheid: po }, R);
    doe(s, { d: 'alarmeer', incident: laag.id }, R);
    for (const e of s.eenheden) if (e.id !== po) e.status = 'BD';
    const hoog = maak(s, 'overval', 5);
    return { s, laag, hoog, po };
  };
  it('stelt de auto voor die naar iets minder dringends rijdt, en stuurt hem met één tik', () => {
    const { s, laag, hoog, po } = vol();
    // Alleen met een eigen voorstel zegt het spel wie er niet vrij is.
    expect(nietVrijVoor(s, hoog)).toEqual([]);
    zetInzet({ [hoog.soort!]: [['NH', 2]] });
    expect(nietVrijVoor(s, hoog)).toContain('NH');
    zetInzet({});
    expect(omleiding(s, hoog, ['NH'])?.e.id).toBe(po);
    doe(s, { d: 'omleid', incident: hoog.id, eenheid: po }, R);
    expect(s.eenheden.find((e) => e.id === po)!.incident).toBe(hoog.id);
    expect(hoog.eenheden).toEqual([po]);
    // Het andere incident wacht weer op een eenheid, zodat je het niet vergeet.
    expect(laag.eenheden).toEqual([]);
    expect(laag.ingezet).toEqual([]);
  });
  it('nooit andersom, en niet voor wie er al is', () => {
    const { s, laag, hoog, po } = vol();
    s.eenheden.find((e) => e.id === po)!.status = 'TP';
    expect(omleiding(s, hoog, ['NH'])).toBeNull();
    doe(s, { d: 'omleid', incident: hoog.id, eenheid: po }, R);
    expect(laag.eenheden).toEqual([po]);
    expect(omleiding(s, laag, ['NH'])).toBeNull();
  });
});

describe('een extra ambulance', () => {
  it('helpt mee, zodat de patiënt eerder weg is, en kost geen punt', () => {
    const speel = (n: number): { t: number; i: Incident; s: Spel } => {
      const s = leeg(),
        i = maak(s, 'hoofdpijn');
      erheen(s, i, van(s, 'AMB').slice(0, n));
      loop(s, 1500);
      const p = s.patienten.find((x) => x.zaak === i.zaak)!;
      return { t: p.vertrok!, i, s };
    };
    const een = speel(1),
      twee = speel(2);
    expect(twee.t).toBeLessThan(een.t - 60);
    expect(twee.i.overbodig).toBe(0);
    expect(twee.i.status).toBe('afgehandeld');
    expect(twee.s.eenheden.every((e) => e.incident !== twee.i.id)).toBe(true);
    // Punten kost het niet, geld wel.
    doe(een.s, { d: 'sluit', incident: een.i.id }, R);
    doe(twee.s, { d: 'sluit', incident: twee.i.id }, R);
    expect(een.s.cijfers[0]?.over).toBeUndefined();
    expect(twee.s.cijfers[0]?.over).toEqual([0, 0, 1]);
  });
});
