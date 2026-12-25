import { describe, expect, it } from 'vitest';
import { vast } from '../src/spel/eenheden';
import { LASTIG } from '../src/spel/lastig';
import { melding, soort, VASTE, vul } from '../src/spel/meldingen';
import { schat, type Routes } from '../src/spel/route';
import { doe, gesprekNu, incidentNu, nieuwSpel, stap, zaakVan, type Incident, type Spel } from '../src/spel/sim';
import { salaris } from '../src/spel/korps';
import { vraag } from '../src/spel/vragen';
import { voorwaarden } from '../src/spel/voorwaarden';

const R: Routes = (a, b) => schat(a, b);
const loop = (s: Spel, t: number, tot?: () => boolean): void => {
  for (let k = 0; k < t && !tot?.(); k++) stap(s, 1, R);
};
function begin(id: string): Spel {
  const s = nieuwSpel({ duur: 99999, drukte: 'rustig', opties: { spraak: false, pager: false, uitmelden: false } }, 5);
  s.rooster = [{ t: 1, m: id, w: 47 }];
  s.gepland = 1e9;
  loop(s, 2);
  return s;
}
const neem = (s: Spel, n = 0): void => doe(s, { d: 'neemop', id: s.gesprekken[n].id }, R);
/** Stelt een vraag en geeft het antwoord. */
function vraagt(s: Spel, id: string): string {
  doe(s, { d: 'vraag', id }, R);
  loop(s, 2);
  return gesprekNu(s)!.regels.findLast((x) => x.w === 'b')!.t;
}
const weet = (s: Spel, v: string): boolean => gesprekNu(s)!.gevraagd.includes(v);
/** Vult alles goed in, stuurt het voorstel en hangt op. */
function stuurt(s: Spel, veld: { soort?: string; prio?: 1 | 2 | 3 } = {}): Incident {
  const { m, w } = zaakVan(s, gesprekNu(s)!.zaak);
  doe(
    s,
    {
      d: 'voor',
      veld: { plek: w.plek, nr: w.nr, soort: (veld.soort ?? m.soort[0]) as never, prio: veld.prio ?? m.prio },
    },
    R,
  );
  doe(s, { d: 'maak' }, R);
  const i = incidentNu(s)!;
  doe(s, { d: 'voorstel', incident: i.id }, R);
  doe(s, { d: 'alarmeer', incident: i.id }, R);
  return i;
}
const antwoord = (s: Spel): void => {
  for (const p of s.porto)
    if (p.vraag && p.antwoord === undefined) {
      if (p.rol && p.incident) {
        doe(s, { d: 'voorstel', incident: p.incident, rol: p.rol }, R);
        doe(s, { d: 'alarmeer', incident: p.incident }, R);
      }
      doe(s, { d: 'porto', id: p.id }, R);
    }
};
function maaktAf(s: Spel, i: Incident): void {
  loop(s, 9000, () => {
    antwoord(s);
    return i.status === 'afgehandeld';
  });
  expect(i.status).toBe('afgehandeld');
  doe(s, { d: 'sluit', incident: i.id }, R);
}
const cijfer = (s: Spel, m: string): number => s.cijfers.find((c) => s.zaken[c.zaak].m === m)!.cijfer;

describe('lastige meldingen', () => {
  it('zijn er vijf, elk van een andere soort, en alle teksten kloppen', () => {
    expect(new Set(LASTIG.map((m) => m.lastig!.soort)).size).toBe(5);
    for (const m of LASTIG) {
      const l = m.lastig!,
        antw = { ...l.eerst, ...l.draai?.antw },
        feit = l.draai?.feit ?? {};
      for (const v of [...Object.keys(antw), ...Object.keys(feit), ...(l.draai?.na ?? []), ...(l.draai?.weer ?? [])])
        expect(vraag(v), `${m.id}: ${v}`).toBeDefined();
      for (const t of [
        ...Object.values(antw),
        ...Object.values(feit),
        ...(l.kalmeer?.gil ?? []),
        l.kalmeer?.dan ?? '',
        l.draai?.zegt ?? '',
      ])
        expect(vul(t, m.waar[0])).not.toMatch(/[{}]|undefined/);
      for (const x of l.tegelijk ?? []) expect(melding(x).prio).toBe(1);
      expect(voorwaarden(m).eis.length).toBeGreaterThan(3);
      expect(soort(m.soort[0])).toBeDefined();
    }
  });
  it('komen alleen als de speler het hoogste niveau heeft', () => {
    const tel = (lastig: boolean): number => {
      let n = 0;
      for (let z = 1; z < 13; z++) {
        const s = nieuwSpel(
          { duur: 1e8, drukte: 'druk', vaart: 4, ...(lastig ? { lastig: true as const } : {}) },
          z * 7919,
        );
        n += s.rooster.filter((x) => melding(x.m).lastig).length;
      }
      return n;
    };
    expect(tel(false)).toBe(0);
    expect(tel(true)).toBeGreaterThan(2);
    const s = nieuwSpel({ duur: 1e8, drukte: 'druk' }, 3);
    doe(s, { d: 'lastig', aan: true }, R);
    expect(s.lastig).toBe(true);
    doe(s, { d: 'lastig', aan: false }, R);
    expect(s.lastig).toBeUndefined();
    expect(nieuwSpel({ duur: 1e8, drukte: 'druk', lastig: true, les: true }, 3).lastig).toBeUndefined();
    expect(VASTE.filter((m) => m.lastig)).toHaveLength(5);
  }, 20_000);

  it('vage beller: het eerste antwoord telt niet, doorvragen wel', () => {
    const s = begin('vaagbeller');
    neem(s);
    expect(vraagt(s, 'adres')).toMatch(/gewoon thuis/);
    expect(weet(s, 'adres')).toBe(false);
    expect(vraagt(s, 'adres')).toMatch(/ in /);
    expect(weet(s, 'adres')).toBe(true);
    for (const v of ['gebeurd', 'aanspreekbaar', 'klachten']) {
      vraagt(s, v);
      expect(weet(s, v)).toBe(false);
      vraagt(s, v);
      expect(weet(s, v)).toBe(true);
    }
    vraagt(s, 'rustig');
    const i = stuurt(s);
    doe(s, { d: 'ophangen' }, R);
    maaktAf(s, i);
    expect(cijfer(s, 'vaagbeller')).toBeGreaterThanOrEqual(7.5);
  });
  it('vage beller: ook met eigen woorden moet je doorvragen', () => {
    const s = begin('vaagbeller');
    neem(s);
    doe(s, { d: 'zeg', tekst: 'Wat is er gebeurd?' }, R);
    loop(s, 3);
    expect(weet(s, 'gebeurd')).toBe(false);
    doe(s, { d: 'zeg', tekst: 'Vertel eens, wat is er gebeurd?' }, R);
    loop(s, 3);
    expect(weet(s, 'gebeurd')).toBe(true);
    expect(gesprekNu(s)!.regels.at(-1)!.t).toMatch(/koffie/);
  });

  it('paniek: pas na een kalmerende zin krijg je antwoord', () => {
    const s = begin('paniekbeller');
    neem(s);
    for (const v of ['adres', 'gebeurd', 'adres']) vraagt(s, v);
    expect(gesprekNu(s)!.gevraagd).toEqual([]);
    expect(vraagt(s, 'rustig')).toMatch(/ik luister/);
    expect(vraagt(s, 'adres')).toMatch(/ in /);
    for (const v of ['gebeurd', 'ademt', 'leeftijd']) vraagt(s, v);
    expect(gesprekNu(s)!.gevraagd).toEqual(['rustig', 'adres', 'gebeurd', 'ademt', 'leeftijd']);
    const i = stuurt(s);
    doe(s, { d: 'ophangen' }, R);
    maaktAf(s, i);
    expect(cijfer(s, 'paniekbeller')).toBeGreaterThanOrEqual(7.5);
  });

  it('verhaal verandert: door een vraag, en dan moet je opnieuw vragen wat er is', () => {
    const s = begin('verhaalbrand');
    neem(s);
    vraagt(s, 'adres');
    expect(vraagt(s, 'gebeurd')).toMatch(/container/);
    expect(vraagt(s, 'binnen')).toMatch(/slaat over/);
    expect(weet(s, 'binnen')).toBe(true);
    expect(weet(s, 'gebeurd')).toBe(false);
    expect(vraagt(s, 'gebeurd')).toMatch(/huis brandt/);
    for (const v of ['vuur', 'gebouw', 'opvang']) vraagt(s, v);
    const i = stuurt(s);
    doe(s, { d: 'ophangen' }, R);
    expect(i.kladblok.map((k) => k.tekst).join()).toMatch(/overgeslagen naar de woning/);
    maaktAf(s, i);
    expect(cijfer(s, 'verhaalbrand')).toBeGreaterThanOrEqual(7.5);
  });
  it('verhaal verandert: ook vanzelf als je aan de lijn blijft, maar niet als je ophangt', () => {
    const s = begin('verhaalbrand');
    neem(s);
    vraagt(s, 'adres');
    vraagt(s, 'gebeurd');
    loop(s, 45);
    expect(gesprekNu(s)!.regels.at(-1)!.t).toMatch(/slaat over/);
    expect(gesprekNu(s)!.regels.filter((x) => /slaat over/.test(x.t))).toHaveLength(1);
    const q = begin('verhaalbrand');
    neem(q);
    vraagt(q, 'adres');
    vraagt(q, 'gebeurd');
    const i = stuurt(q, { soort: 'brandbuiten', prio: 2 });
    doe(q, { d: 'ophangen' }, R);
    maaktAf(q, i);
    expect(cijfer(q, 'verhaalbrand')).toBeLessThan(7);
  });

  it('loos alarm: doorvragen en niemand sturen is een hoog cijfer', () => {
    const s = begin('waterpop');
    neem(s);
    vraagt(s, 'adres');
    vraagt(s, 'gebeurd');
    expect(vraagt(s, 'aanspreekbaar')).toMatch(/etalagepop/);
    doe(s, { d: 'ophangen' }, R);
    expect(cijfer(s, 'waterpop')).toBeGreaterThanOrEqual(9);
  });
  it('loos alarm: wie al stuurde, haalt een voldoende door ze te laten omkeren', () => {
    const speel = (keertOm: boolean): number => {
      const s = begin('waterpop');
      neem(s);
      vraagt(s, 'adres');
      vraagt(s, 'gebeurd');
      const i = stuurt(s);
      loop(s, 10);
      vraagt(s, 'aanspreekbaar');
      doe(s, { d: 'ophangen' }, R);
      expect(i.ingezet.length).toBeGreaterThan(0);
      if (!keertOm) loop(s, 2500);
      for (const e of i.eenheden.slice()) doe(s, { d: 'terugroep', incident: i.id, eenheid: e }, R);
      doe(s, { d: 'sluit', incident: i.id }, R);
      return cijfer(s, 'waterpop');
    };
    expect(speel(true)).toBeGreaterThanOrEqual(7.5);
    expect(speel(false)).toBeLessThan(5);
  });
  it('loos alarm: ophangen voordat je het weet, levert niets op', () => {
    const s = begin('waterpop');
    neem(s);
    vraagt(s, 'adres');
    doe(s, { d: 'ophangen' }, R);
    expect(cijfer(s, 'waterpop')).toBeLessThan(3);
    expect(salaris('waterpop', cijfer(s, 'waterpop'))).toBe(0);
  });

  it('twee tegelijk: na drie tellen belt er nog iemand, en allebei goed kan', () => {
    const s = begin('tweetegelijk');
    loop(s, 4);
    expect(s.gesprekken.filter((g) => g.status === 'belt')).toHaveLength(2);
    const [een, twee] = s.gesprekken;
    expect(melding('tweetegelijk').lastig!.tegelijk).toContain(s.zaken[twee.zaak].m);
    // Eerst het adres van de een, dan meteen de ander. Beide krijgen hulp voordat de vragen af zijn.
    const kort = (n: number): Incident => {
      neem(s, n);
      doe(s, { d: 'vraag', id: 'adres' }, R);
      doe(s, { d: 'vraag', id: 'plaats' }, R);
      doe(s, { d: 'vraag', id: 'gebeurd' }, R);
      return stuurt(s);
    };
    const a = kort(0),
      b = kort(1);
    const rest = (): void => {
      const { m } = zaakVan(s, gesprekNu(s)!.zaak);
      for (const v of [...m.sleutel, ...(m.zeg ?? [])]) if (!weet(s, v)) vraagt(s, v);
    };
    rest();
    doe(s, { d: 'ophangen' }, R);
    neem(s, 0);
    rest();
    doe(s, { d: 'ophangen' }, R);
    expect([een.status, twee.status]).toEqual(['klaar', 'klaar']);
    for (const i of [a, b]) maaktAf(s, i);
    expect(s.cijfers).toHaveLength(2);
    for (const c of s.cijfers) expect(c.cijfer, JSON.stringify(c)).toBeGreaterThanOrEqual(7.5);
    expect(a.ingezet.some((x) => vast(x).rol === 'AMB')).toBe(true);
    expect(b.ingezet.some((x) => vast(x).rol === 'AMB')).toBe(true);
  });
});
