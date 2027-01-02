import { describe, expect, it } from 'vitest';
import { salaris } from '../src/spel/korps';
import {
  adresKeuzes,
  BEGIN,
  bezet,
  capaciteit,
  doe,
  eenheid,
  gesprekNu,
  incidentNu,
  nieuwSpel,
  nodigNu,
  punten,
  ritKeuze,
  stap,
  tekort,
  uitleg,
  zaakVan,
  ziekenhuisKeuzes,
  type Incident,
  type Spel,
} from '../src/spel/sim';
import { drukteNaar, gebruik, keurKamer, perUur, STANDAARD, type Kamer, type Opties } from '../src/spel/kamer';
import { EXTERNBIJ, PATIENTEN, type ExternId } from '../src/spel/zorg';
import { proefKamer } from '../src/spel/kmproef';
import { CATS, melding, MELDINGEN, SOORTEN, stuurbaar, vul, WAREN, waarVan, type Melding } from '../src/spel/meldingen';
import { type Nodigrol, VLOOT } from '../src/spel/eenheden';
import { afstandM, plek, PLEKKEN } from '../src/spel/gebied';
import { INFOS } from '../src/spel/instantie';
import { decodeer, duur, omleiden, opRit, schat, type Routes } from '../src/spel/route';
import { VERHALEN } from '../src/spel/verhalen';
import { vraag } from '../src/spel/vragen';

const R: Routes = (a, b) => schat(a, b);
const loop = (s: Spel, sec: number, klaar?: () => boolean) => {
  for (let t = 0; t < sec; t++) {
    stap(s, 1, R);
    if (klaar?.()) return;
  }
};
/** Een dienst met precies één melding. */
const alleen = (m: string, w = 0, opties: Partial<Opties> = {}): Spel => {
  const s = nieuwSpel({ duur: 600, drukte: 'rustig', opties, kamer: proefKamer(melding(m)) }, 5);
  s.rooster = [{ t: 1, m, w }];
  s.gepland = 1e9;
  return s;
};
/** Handelt af wat eenheden vragen, zoals een goede centralist. */
function antwoord(s: Spel, i: Incident): void {
  for (const e of s.eenheden) {
    if (e.sa) doe(s, { d: 'kom', eenheid: e.id }, R);
    if (e.mislukt && e.incident) doe(s, { d: 'opnieuw', incident: e.incident, eenheid: e.id }, R);
  }
  const b = s.gesprekken.find((x) => x.status === 'belt');
  if (b) {
    doe(s, { d: 'neemop', id: b.id }, R);
    doe(s, { d: 'koppel', incident: i.id }, R);
    doe(s, { d: 'ophangen' }, R);
  }
  for (const p of s.porto.filter((x) => x.vraag && x.antwoord === undefined)) {
    const van = p.incident ?? i.id;
    if (p.soort === 'grip' && p.x) doe(s, { d: 'grip', incident: van, x: p.x }, R);
    if (p.soort === 'alert') doe(s, { d: 'waarschuw', incident: van, soort: 'nl' }, R);
    if (p.soort === 'erger' && p.x) doe(s, { d: 'form', incident: van, veld: { prio: p.x as 1 | 2 } }, R);
    if (p.rol) {
      doe(s, { d: 'voorstel', incident: van, rol: p.rol }, R);
      doe(s, { d: 'alarmeer', incident: van }, R);
    }
    if (p.extern && !gesprekNu(s)) {
      doe(s, { d: 'bel', wie: p.extern as ExternId, incident: van }, R);
      doe(s, { d: 'geefdoor' }, R);
      doe(s, { d: 'ophangen' }, R);
    }
    doe(s, { d: 'porto', id: p.id }, R);
  }
  for (const p of s.patienten)
    if (p.status === 'plaats' && p.gemeld && p.mee && !p.naar && !zaakVan(s, p.zaak).m.rit) {
      const k = ziekenhuisKeuzes(s, p).find((x) => x.kan);
      if (k) doe(s, { d: 'bestemming', pat: p.id, plek: k.plek.id }, R);
    }
}
/** Wat een goede centralist vraagt. Een lastige beller moet je eerst kalmeren, of nog een keer hetzelfde vragen. */
const vraagLijst = (m: Melding): string[] => {
  const l = ['adres', 'plaats', ...m.sleutel, ...(m.zeg ?? [])],
    eerst = m.lastig?.kalmeer?.met;
  return m.lastig ? [...(eerst ? [eerst] : []), ...l, ...l] : l;
};
/** Speler die alles goed doet. */
function speelGoed(s: Spel): void {
  loop(s, 5);
  const g = s.gesprekken[0],
    { m } = zaakVan(s, g.zaak);
  doe(s, { d: 'neemop', id: g.id }, R);
  if (m.lijn !== 'oms') {
    for (const v of vraagLijst(m)) {
      if (!g.gevraagd.includes(v)) {
        doe(s, { d: 'vraag', id: v }, R);
        loop(s, 3);
      }
    }
    if (m.geen) {
      doe(s, { d: 'ophangen' }, R);
      return;
    }
    const k = adresKeuzes(s, g);
    expect(k, `${m.id} adres`).toHaveLength(1);
    doe(
      s,
      {
        d: 'voor',
        veld: {
          plek: k[0].plek,
          nr: k[0].nr,
          soort: m.soort[0],
          prio: m.prio,
          ...(m.rit ? { rit: ritKeuze(s, g)! } : {}),
        },
      },
      R,
    );
    doe(s, { d: 'maak' }, R);
  }
  const i = incidentNu(s)!;
  if (m.lijn === 'oms') {
    expect(i.prio).toBeUndefined();
    doe(s, { d: 'form', incident: i.id, veld: { prio: m.prio } }, R);
  }
  doe(s, { d: 'voorstel', incident: i.id }, R);
  doe(s, { d: 'alarmeer', incident: i.id }, R);
  doe(s, { d: 'ophangen' }, R);
  if (m.buiten) {
    doe(s, { d: 'bel', wie: m.buiten, incident: i.id }, R);
    for (const k of INFOS) doe(s, { d: 'geefdoor', wat: k }, R);
    doe(s, { d: 'ophangen' }, R);
  }
  loop(s, 9000, () => {
    if (Math.floor(s.tijd) % 5 === 0) antwoord(s, i);
    return i.status === 'afgehandeld';
  });
  expect(
    i.status,
    `${m.id} ${JSON.stringify({ c: i.compleet, k: i.klaarOp, e: i.eenheden, x: s.zaken[i.zaak], p: s.patienten.map((p) => [p.status, p.eenheid]) })}`,
  ).toBe('afgehandeld');
  doe(s, { d: 'sluit', incident: i.id }, R);
}

describe('inhoud', () => {
  it('elke melding is compleet en verwijst naar bestaande vragen en plaatsen', () => {
    for (const m of MELDINGEN) {
      expect(m.waar.length, m.id).toBeGreaterThan(1);
      for (const v of [
        ...Object.keys(m.antw),
        ...Object.keys(m.feit),
        ...m.sleutel,
        ...(m.zeg ?? []),
        ...Object.keys(m.dubbel?.antw ?? {}),
      ])
        expect(vraag(v), `${m.id}: ${v}`).toBeDefined();
      for (const v of [...m.sleutel, 'adres', 'gebeurd', 'naam']) expect(m.antw[v], `${m.id}: ${v}`).toBeTruthy();
      for (const w of m.waar) {
        plek(w.plek);
        for (const t of [m.opening, ...Object.values(m.antw), ...Object.values(m.feit)])
          expect(vul(t, w), `${m.id}: ${t}`).not.toMatch(/[{}]|undefined/);
      }
      for (const x of m.soort) expect(SOORTEN[x]).toBeDefined();
      if (!m.geen && !m.buiten) expect(m.nodig.length).toBeGreaterThan(0);
    }
  });
  it('het standaardvoorstel dekt wat een melding direct nodig heeft', () => {
    for (const m of MELDINGEN) {
      if (m.geen) continue;
      const rollen = SOORTEN[m.soort[0]].inzet.flatMap(([r, n]) => Array<Nodigrol>(n).fill(r));
      expect(tekort(m.nodig, rollen), m.id).toEqual([]);
    }
  });
  it('er zijn genoeg eenheden en unieke plaatsen', () => {
    expect(new Set(VLOOT.map((v) => v.id)).size).toBe(VLOOT.length);
    expect(new Set(PLEKKEN.map((p) => p.id)).size).toBe(PLEKKEN.length);
    for (const v of VLOOT) plek(v.thuis);
  });
});

describe('goed gespeeld', () => {
  // Twee tegelijk speelt `lastig.test.ts`.
  // De eerste reeksen op drie plekken, de verhalen elk op één: samen zijn dat genoeg plekken en blijft de test vlot.
  const verhaal = new Map(VERHALEN.map((m, k) => [m.id, [0, 1, 7][k % 3]]));
  for (const m of MELDINGEN.filter((x) => !x.lastig?.tegelijk))
    for (const w of verhaal.has(m.id) ? [verhaal.get(m.id)!] : [0, 1, 7])
      it(`${m.id} op plek ${w} eindigt goed`, () => {
        const s = alleen(m.id, w);
        s.inst.duur = 99999;
        speelGoed(s);
        const c = s.cijfers[0];
        expect(c, 'er is een cijfer').toBeDefined();
        expect(c.cijfer, JSON.stringify(c)).toBeGreaterThanOrEqual(7.5);
        expect(c.verhaal).not.toBe(m.slecht);
        loop(s, 5000);
        expect(
          s.eenheden
            .filter((e) => !(['VR', 'OP', 'BD'].includes(e.status) && !e.incident && !e.rit))
            .map((e) => [e.id, e.status]),
        ).toEqual([]);
        s.inst.duur = 1;
        loop(s, 1);
        expect(s.afgelopen).toBe(true);
      });
});

describe('fouten van de speler', () => {
  it('een dienst begint niet steeds met dezelfde beller', () => {
    const eerste = new Set(
      Array.from({ length: 60 }, (_, k) => nieuwSpel({ duur: 1800, drukte: 'rustig' }, 7919 * (k + 1)).rooster[0].m),
    );
    expect(eerste.size).toBeGreaterThan(3);
    for (const m of eerste) expect(BEGIN).toContain(m);
  });
  it('niet opnemen: de beller belt terug en daarna een laag cijfer', () => {
    const s = alleen('valtrap');
    loop(s, 160);
    expect(s.gesprekken.map((g) => g.soort)).toEqual(['eerste', 'terug']);
    loop(s, 600);
    expect(s.cijfers[0].cijfer).toBeLessThan(4);
    expect(s.afgelopen).toBe(true);
  });
  it('ophangen zonder incident: de beller belt nog een keer', () => {
    const s = alleen('hart');
    loop(s, 3);
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    doe(s, { d: 'ophangen' }, R);
    loop(s, 50);
    expect(s.gesprekken[1].soort).toBe('terug');
    expect(s.cijfers).toHaveLength(0);
  });
  it('verkeerd adres: eenheid meldt dat er niets is en rijdt na verbetering door', () => {
    const s = alleen('valtrap', 0, { spraak: false, pager: false });
    loop(s, 3);
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    doe(s, { d: 'voor', veld: { plek: 'zetten-hoofd', soort: 'val', prio: 2 } }, R);
    doe(s, { d: 'maak' }, R);
    const i = incidentNu(s)!;
    doe(s, { d: 'keuze', incident: i.id, eenheid: 'AMB 07-14' }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    loop(s, 2000, () => s.porto.length > 0);
    expect(s.porto[0].tekst).toMatch(/adres/);
    expect(i.compleet).toBeUndefined();
    doe(s, { d: 'form', incident: i.id, veld: { plek: 'velp-hoofd' } }, R);
    expect(eenheid(s, 'AMB 07-14').status).toBe('AR');
    loop(s, 2000, () => i.compleet !== undefined);
    expect(i.compleet).toBeDefined();
  });
  it('een straatnaam die twee keer bestaat geeft twee keuzes', () => {
    const s = alleen('hart');
    loop(s, 3);
    const g = s.gesprekken[0];
    doe(s, { d: 'neemop', id: g.id }, R);
    expect(adresKeuzes(s, g)).toHaveLength(0);
    g.gevraagd.push('adres');
    expect(adresKeuzes(s, g).length).toBeGreaterThan(0);
  });
  it('te weinig gestuurd: eenheid vraagt om hulp en het loopt slecht af', () => {
    const s = alleen('reanimatie', 0, { spraak: false, pager: false });
    loop(s, 3);
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    doe(s, { d: 'voor', veld: { plek: 'bemmel-dorp', soort: 'reanimatie' } }, R);
    doe(s, { d: 'maak' }, R);
    const i = incidentNu(s)!;
    expect(i.prio).toBeUndefined();
    doe(s, { d: 'form', incident: i.id, veld: { prio: 1 } }, R);
    doe(s, { d: 'keuze', incident: i.id, eenheid: 'PO 24-02' }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    doe(s, { d: 'ophangen' }, R);
    loop(s, 1500);
    expect(s.porto.some((p) => p.vraag && /ambulance/.test(p.tekst))).toBe(true);
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers[0].cijfer).toBeLessThan(6);
  });
  it('eigen tekst krijgt even later een antwoord en telt mee als vraag', () => {
    const s = alleen('woningbrand');
    loop(s, 3);
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    doe(s, { d: 'zeg', tekst: 'Is er nog iemand binnen?' }, R);
    const g = gesprekNu(s)!;
    expect(g.bezig).toBe(true);
    loop(s, 3);
    expect(g.bezig).toBe(false);
    expect(g.gevraagd).toEqual(['binnen']);
    expect(g.regels.at(-1)!.w).toBe('b');
  });
});

describe('rijden', () => {
  it('rit begint en eindigt op de juiste plek', () => {
    const d = [{ van: 'post-elst', naar: 'elst-dorp', a: 0, b: 1 }],
      t = duur(R, d),
      rit = { delen: d, naar: 'elst-dorp', begon: 0, duur: t };
    expect(afstandM(opRit(R, rit, 0).ll, plek('post-elst').ll)).toBeLessThan(2);
    expect(afstandM(opRit(R, rit, t).ll, plek('elst-dorp').ll)).toBeLessThan(2);
  });
  it('omleiden springt niet', () => {
    const d = [{ van: 'post-elst', naar: 'nijm-markt', a: 0, b: 1 }],
      t = duur(R, d),
      rit = { delen: d, naar: 'nijm-markt', begon: 0, duur: t };
    for (const f of [0.1, 0.5, 0.9]) {
      const hier = opRit(R, rit, t * f).ll,
        n = omleiden(R, rit, t * f, 'arnhem-koren'),
        t2 = duur(R, n),
        r2 = { delen: n, naar: 'arnhem-koren', begon: 0, duur: t2 };
      expect(afstandM(opRit(R, r2, 0).ll, hier)).toBeLessThan(5);
      expect(afstandM(opRit(R, r2, t2).ll, plek('arnhem-koren').ll)).toBeLessThan(5);
    }
  });
  it('polyline lezen', () => expect(decodeer('_izlhA~rlgdF').length).toBe(1));
});

it('een hele drukke dienst zonder speler loopt niet vast', () => {
  const s = nieuwSpel({ duur: 3600, drukte: 'druk' }, 99);
  const n = s.rooster.length;
  expect(n).toBeGreaterThan(15);
  loop(s, 6000);
  expect(s.afgelopen).toBe(true);
  expect(s.cijfers).toHaveLength(n);
  expect(JSON.parse(JSON.stringify(s))).toEqual(s);
});

describe('naam en extra melding', () => {
  it('de naam van de melder staat er pas als je ernaar vraagt', () => {
    const s = alleen(MELDINGEN.find((m) => !m.geen)!.id);
    loop(s, 5);
    const g = s.gesprekken[0];
    doe(s, { d: 'neemop', id: g.id }, R);
    doe(s, { d: 'vraag', id: 'adres' }, R);
    loop(s, 3);
    doe(s, { d: 'vraag', id: 'plaats' }, R);
    loop(s, 3);
    doe(s, { d: 'maak' }, R);
    const i = incidentNu(s)!;
    expect(i.melder).toBe('Melder onbekend');
    doe(s, { d: 'vraag', id: 'naam' }, R);
    expect(i.melder).not.toBe('Melder onbekend');
  });
  it('een extra melding van de beheerder komt binnen, een onbekende niet', () => {
    const s = nieuwSpel({ duur: 600, drukte: 'rustig' }, 5);
    s.rooster = [];
    s.gepland = 1e9;
    doe(s, { d: 'extra', m: 'bestaat-niet', w: 0 }, R);
    doe(s, { d: 'extra', m: MELDINGEN[0].id, w: WAREN }, R);
    expect(s.rooster).toHaveLength(0);
    doe(s, { d: 'extra', m: MELDINGEN[0].id, w: 1 }, R);
    loop(s, 5);
    expect(s.gesprekken).toHaveLength(1);
  });
  it('de beheerder kan een achtervolging sturen, ook al staat die niet tussen de gewone meldingen', () => {
    const s = nieuwSpel({ duur: 600, drukte: 'rustig' }, 5);
    s.rooster = [];
    s.gepland = 1e9;
    expect(MELDINGEN.some((m) => m.jacht)).toBe(false);
    expect(stuurbaar().some((m) => m.jacht)).toBe(true);
    doe(s, { d: 'extra', m: 'achtervolging', w: 0 }, R);
    expect(s.jachten).toHaveLength(1);
    expect(s.incidenten.at(-1)?.soort).toBe('achtervolging');
  });
  it('een melding van het beheer gaat meteen over, ook als nieuwe meldingen op pauze staan', () => {
    for (const m of MELDINGEN) {
      if (m.jacht || m.lastig?.tegelijk) continue;
      const s = nieuwSpel({ duur: 1e9, drukte: 'rustig', kamer: proefKamer(m) }, 5);
      s.rooster = [];
      s.gepland = 1e9;
      doe(s, { d: 'stil', aan: true }, R);
      doe(s, { d: 'extra', m: m.id, w: 0 }, R);
      expect(
        s.gesprekken.map((g) => g.status),
        m.id,
      ).toEqual(['belt']);
      expect(s.vaart).toBe(0);
      loop(s, 600);
      expect(Object.keys(s.zaken)).toHaveLength(1);
    }
  }, 60_000);
});

describe('twee bellers tegelijk', () => {
  const twee = (): Spel => {
    const s = nieuwSpel({ duur: 600, drukte: 'rustig' }, 5),
      [a, b] = MELDINGEN.filter((m) => !m.geen);
    s.rooster = [
      { t: 1, m: a.id, w: 0 },
      { t: 2, m: b.id, w: 0 },
    ];
    s.gepland = 1e9;
    loop(s, 6);
    return s;
  };
  it('neem je de tweede op, dan gaat de eerste in de wacht en kun je terug', () => {
    const s = twee(),
      [a, b] = s.gesprekken;
    doe(s, { d: 'neemop', id: a.id }, R);
    doe(s, { d: 'vraag', id: 'adres' }, R);
    doe(s, { d: 'neemop', id: b.id }, R);
    expect([a.status, b.status]).toEqual(['wacht', 'gesprek']);
    expect(gesprekNu(s)).toBe(b);
    doe(s, { d: 'neemop', id: a.id }, R);
    expect([a.status, b.status]).toEqual(['gesprek', 'wacht']);
    expect(a.gevraagd).toContain('adres');
    expect(a.opgenomen).toBeLessThan(10);
    doe(s, { d: 'ophangen' }, R);
    expect(b.status).toBe('wacht');
    doe(s, { d: 'neemop', id: b.id }, R);
    expect(gesprekNu(s)).toBe(b);
  });
  it('wie te lang in de wacht staat, hangt op', () => {
    const s = twee(),
      [a, b] = s.gesprekken;
    doe(s, { d: 'neemop', id: a.id }, R);
    doe(s, { d: 'neemop', id: b.id }, R);
    loop(s, 200);
    expect(a.status).toBe('klaar');
    expect(b.status).toBe('gesprek');
  });
  it('een antwoord dat onderweg was, komt ook in de wacht nog aan', () => {
    const s = twee(),
      [a, b] = s.gesprekken;
    doe(s, { d: 'neemop', id: a.id }, R);
    doe(s, { d: 'zeg', tekst: 'Wat ziet u?' }, R);
    doe(s, { d: 'neemop', id: b.id }, R);
    const n = a.regels.length;
    loop(s, 3);
    expect(a.bezig).toBe(false);
    expect(a.regels).toHaveLength(n + 1);
    expect(a.regels.at(-1)!.w).toBe('b');
  });
});

/** Zet een incident klaar op de juiste plek, zonder te bellen. */
const klaarzetten = (m: string, w = 0, opties: Partial<Opties> = {}): { s: Spel; i: Incident } => {
  const s = alleen(m, w, { pager: false, ...opties });
  s.inst.duur = 99999;
  loop(s, 3);
  const g = s.gesprekken[0];
  doe(s, { d: 'neemop', id: g.id }, R);
  if (g.lijn !== 'oms') {
    const q = zaakVan(s, g.zaak);
    doe(s, { d: 'voor', veld: { plek: q.w.plek, nr: q.w.nr, soort: q.m.soort[0], prio: q.m.prio } }, R);
    doe(s, { d: 'maak' }, R);
    doe(s, { d: 'ophangen' }, R);
  }
  return { s, i: incidentNu(s)! };
};
const stuurAlles = (s: Spel, i: Incident) => {
  doe(s, { d: 'voorstel', incident: i.id }, R);
  doe(s, { d: 'alarmeer', incident: i.id }, R);
};

describe('porto', () => {
  it('een eenheid praat pas als je hem oproept', () => {
    const { s, i } = klaarzetten('container');
    stuurAlles(s, i);
    loop(s, 2000, () => s.eenheden.some((e) => e.sa));
    const e = s.eenheden.find((x) => x.sa)!;
    expect(s.porto.some((p) => p.van === 'e')).toBe(false);
    expect(punten(s)[0]).toMatchObject({ soort: 'spraak', eenheid: e.id });
    doe(s, { d: 'kom', eenheid: e.id }, R);
    expect(e.sa).toBeUndefined();
    expect(s.porto.at(-1)!.van).toBe('m');
    loop(s, 6);
    expect(s.porto.at(-1)).toMatchObject({ van: 'e', eenheid: e.id });
  });
  it('twee berichten op één kanaal komen na elkaar', () => {
    const { s } = klaarzetten('container');
    doe(s, { d: 'opdracht', eenheid: 'TS 31-1', wat: 'positie' }, R);
    doe(s, { d: 'opdracht', eenheid: 'TS 32-1', wat: 'positie' }, R);
    loop(s, 20);
    const t = s.porto.filter((p) => p.van === 'e').map((p) => p.t);
    expect(t).toHaveLength(2);
    expect(t[1] - t[0]).toBeGreaterThanOrEqual(2);
  });
  it('elke vaste vraag krijgt antwoord', () => {
    const { s, i } = klaarzetten('valtrap');
    stuurAlles(s, i);
    const e = i.eenheden[0];
    for (const wat of ['sitrep', 'positie', 'code', 'arts'] as const) {
      const n = s.porto.length;
      doe(s, { d: 'opdracht', eenheid: e, wat }, R);
      loop(s, 12);
      expect(s.porto.length - n, wat).toBeGreaterThanOrEqual(2);
    }
  });
  it('voorpost, terug naar post en met de hand terugzetten', () => {
    const { s } = klaarzetten('container'),
      e = eenheid(s, 'AMB 07-14');
    doe(s, { d: 'voorpost', eenheid: e.id, plek: 'elst-dorp' }, R);
    expect(e.status).toBe('SB');
    loop(s, 1500);
    expect([e.status, e.plek]).toEqual(['SB', 'elst-dorp']);
    doe(s, { d: 'opdracht', eenheid: e.id, wat: 'post' }, R);
    loop(s, 1500);
    expect([e.status, e.plek]).toEqual(['OP', 'post-arnhem']);
    e.status = 'TP';
    e.incident = 'weg';
    doe(s, { d: 'opdracht', eenheid: e.id, wat: 'terugzet' }, R);
    expect(e.incident).toBeUndefined();
    expect(e.status).toBe('OP');
  });
});

describe('alarmeren', () => {
  it('een mislukte alarmering blijft staan tot je hem herhaalt', () => {
    const { s, i } = klaarzetten('container');
    stuurAlles(s, i);
    const t = i.taken[0],
      e = eenheid(s, t.eenheid);
    t.runs[0].goed = false;
    loop(s, 10);
    expect(e.mislukt).toBe(true);
    expect(punten(s).some((p) => p.soort === 'alarm')).toBe(true);
    loop(s, 400);
    expect(e.status).toBe('AL');
    doe(s, { d: 'opnieuw', incident: i.id, eenheid: e.id }, R);
    loop(s, 400);
    expect(e.mislukt).toBeFalsy();
    expect(e.status).not.toBe('AL');
    expect(t.runs).toHaveLength(2);
  });
  it('elke alarmering krijgt een nummer', () => {
    const { s, i } = klaarzetten('container');
    stuurAlles(s, i);
    doe(s, { d: 'keuze', incident: i.id, eenheid: 'OVD 39' }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    expect(i.alarmen.map((a) => a.nr)).toEqual([1, 2]);
    expect(i.taken.at(-1)!.alarm).toBe(2);
  });
  it('het voorstel legt uit wie het snelst is en wie daarna komt', () => {
    const { s, i } = klaarzetten('woningbrand'),
      u = uitleg(s, i, R);
    expect(u.length).toBe(6);
    for (const x of u) {
      expect(x.eenheid).toBeDefined();
      for (const a of x.anders) expect(a.tijd).toBeGreaterThanOrEqual(x.tijd! - 0.01);
    }
    expect(new Set(u.map((x) => x.eenheid)).size).toBe(6);
  });
});

describe('patiënten en ziekenhuizen', () => {
  it('zelf kiezen: de ambulance wacht tot je een ziekenhuis geeft', () => {
    const { s, i } = klaarzetten('hart', 0, { zorg: 'zelf', spraak: false, vol: false });
    const p = s.patienten[0];
    p.til = undefined;
    stuurAlles(s, i);
    loop(s, 4000, () => p.gevraagd !== undefined);
    loop(s, 200);
    expect(p.status).toBe('plaats');
    expect(s.porto.some((x) => x.soort === 'bestemming')).toBe(true);
    const n = bezet(s, 'rijnstate', 'HART');
    doe(s, { d: 'bestemming', pat: p.id, plek: 'rijnstate' }, R);
    expect(p.naar?.plek).toBe('rijnstate');
    loop(s, 20);
    expect(p.status).toBe('onderweg');
    loop(s, 3000, () => p.status === 'over');
    expect(p.status).toBe('over');
    expect(bezet(s, 'rijnstate', 'HART')).toBe(n + 1);
  });
  it('een vol ziekenhuis of een afdeling die er niet is, weigert', () => {
    const { s } = klaarzetten('motor', 0, { vol: false }),
      p = s.patienten[0];
    doe(s, { d: 'bestemming', pat: p.id, plek: 'cwz' }, R);
    expect(p.naar).toBeUndefined();
    expect(p.weiger?.tekst).toMatch(/traumakamer/);
    for (let k = 0; k < capaciteit(s, 'rijnstate', 'TRAUMA'); k++)
      s.bedden.push({ id: `v${k}`, plek: 'rijnstate', afd: 'TRAUMA', naam: 'x', van: 0, tot: 1e6 });
    doe(s, { d: 'bestemming', pat: p.id, plek: 'rijnstate' }, R);
    expect(p.weiger?.tekst).toMatch(/geen plek/);
    expect(ziekenhuisKeuzes(s, p)[0].plek.id).not.toBe('cwz');
    doe(s, { d: 'bestemming', pat: p.id, plek: 'rijnstate', toch: true }, R);
    expect(p.naar?.plek).toBe('rijnstate');
    expect(p.bed).toBeUndefined();
  });
  it('onderweg van ziekenhuis wisselen kan', () => {
    const { s, i } = klaarzetten('allergie', 0, { vol: false, spraak: false }),
      p = s.patienten[0];
    stuurAlles(s, i);
    loop(s, 4000, () => p.status === 'onderweg');
    loop(s, 30);
    const e = eenheid(s, p.eenheid!),
      ander = e.rit!.naar === 'radboud' ? 'rijnstate' : 'radboud';
    doe(s, { d: 'bestemming', pat: p.id, plek: ander }, R);
    expect(e.rit!.naar).toBe(ander);
    loop(s, 4000, () => p.status === 'over');
    expect(e.plek).toBe(ander);
  });
  it('de helikopter vliegt recht en neemt de arts mee', () => {
    const { s, i } = klaarzetten('motor');
    stuurAlles(s, i);
    const h = eenheid(s, 'MMT 03');
    loop(s, 400, () => h.status === 'AR');
    expect(h.rit!.delen[0].los).toBeDefined();
    loop(s, 1500, () => h.status === 'TP');
    expect(h.status).toBe('TP');
    loop(s, 3000, () => h.status === 'NZ');
    expect(h.status).toBe('NZ');
    loop(s, 4000);
    expect(h.status).toBe('OP');
    expect(h.plek).toBe('post-volkel');
  });
  it('elke soort patiënt hoort bij een melding', () => {
    for (const k of [...Object.keys(PATIENTEN), ...Object.keys(EXTERNBIJ)])
      expect(
        MELDINGEN.some((m) => m.id === k),
        k,
      ).toBe(k !== 'schuur' || true);
    for (const m of MELDINGEN)
      if (m.vervoer)
        expect(
          PATIENTEN[m.id]?.some((p) => p.mee !== false),
          m.id,
        ).toBe(true);
  });
});

describe('zorglijn en brandmelders', () => {
  it('een rit wacht tot de afgesproken tijd en brengt de patiënt naar de juiste plek', () => {
    const { s, i } = klaarzetten('overplaatsing'),
      z = s.zaken[i.zaak];
    stuurAlles(s, i);
    expect(i.ingezet[0]).toMatch(/^ZA/);
    loop(s, 6000, () => s.patienten[0].status === 'onderweg');
    expect(s.tijd).toBeGreaterThanOrEqual(z.op! - 61);
    loop(s, 3000, () => s.patienten[0].status === 'over');
    expect(eenheid(s, i.ingezet[0]).plek).toBe(
      waarVan(
        MELDINGEN.find((m) => m.id === 'overplaatsing')!,
        0,
      ).naar,
    );
  });
  it('112 gaat voor de zorglijn', () => {
    const s = alleen('valtrap');
    s.rooster = [
      { t: 1, m: 'overplaatsing', w: 0 },
      { t: 2, m: 'hart', w: 0 },
    ];
    loop(s, 5);
    expect(s.gesprekken.map((g) => g.lijn)).toEqual(['zorg', '112']);
  });
  it('een brandmelder maakt meteen een incident, en je kunt terugbellen', () => {
    const { s, i } = klaarzetten('omsvals');
    expect(i.soort).toBe('oms');
    expect(gesprekNu(s)).toBeUndefined();
    doe(s, { d: 'terugbel', incident: i.id }, R);
    expect(gesprekNu(s)?.soort).toBe('terugbel');
    doe(s, { d: 'vraag', id: 'vuur' }, R);
    expect(gesprekNu(s)!.regels.at(-1)!.t).toMatch(/geen vuur/);
  });
  it('een instantie bellen werkt, en de verkeerde stuurt niemand', () => {
    const { s, i } = klaarzetten('aanrijding');
    doe(s, { d: 'bel', wie: 'dier', incident: i.id }, R);
    doe(s, { d: 'geefdoor' }, R);
    expect(gesprekNu(s)!.regels.at(-1)!.t).toMatch(/niet/);
    doe(s, { d: 'ophangen' }, R);
    doe(s, { d: 'bel', wie: 'rws', incident: i.id }, R);
    doe(s, { d: 'geefdoor' }, R);
    expect(s.zaken[i.zaak].extern.rws!.komt).toBeGreaterThan(s.tijd);
  });
});

describe('dienst en drukte', () => {
  it('het rooster volgt de ingestelde drukte', () => {
    const tel = (n: number) => {
      let k = 0;
      for (let z = 1; z < 30; z++) {
        const s = nieuwSpel(
          { duur: 7200, drukte: 'rustig', begin: 0, belasting: [{ cat: 'po', uur: 0, aantal: n * 24 }] },
          z * 7919,
        );
        loop(s, 5400);
        k += s.rooster.length + Object.keys(s.zaken).length - 1;
      }
      return k / 29;
    };
    expect(tel(0)).toBe(0);
    expect(tel(6)).toBeGreaterThan(8);
    expect(tel(6)).toBeLessThan(15);
  }, 20_000);
  it('het aantal per uur komt uit het juiste blok', () => {
    const b = [
      { cat: 'br' as const, uur: 0, aantal: 6 },
      { cat: 'br' as const, uur: 6, aantal: 36 },
    ];
    expect(perUur(b, 'br', 3)).toBe(1);
    expect(perUur(b, 'br', 12)).toBe(2);
    expect(perUur(b, 'po', 12)).toBe(0);
    for (const c of CATS) expect(perUur(drukteNaar('druk'), c, 13)).toBeGreaterThan(0);
  });
  it('aan het eind van een dienst vraagt een eenheid of hij naar huis mag', () => {
    const s = nieuwSpel({ duur: 9000, drukte: 'rustig', begin: 22.9 * 3600, belasting: [] }, 3);
    s.rooster = [];
    loop(s, 420);
    const e = eenheid(s, 'RR 07-31');
    expect(e.sa?.[0].soort).toBe('uitmelden');
    doe(s, { d: 'kom', eenheid: e.id }, R);
    loop(s, 8);
    doe(s, { d: 'porto', id: s.porto.findLast((p) => p.soort === 'uitmelden')!.id }, R);
    expect(e.status).toBe('BD');
  });
  it('twee werkplekken voeren elk hun eigen gesprek', () => {
    const s = alleen('hart');
    s.rooster.push({ t: 2, m: 'container', w: 0 });
    loop(s, 5);
    doe(s, { d: 'werkplek', wie: '2', plek: { naam: 'Sam', rol: 'Politie' } }, R);
    const [a, b] = s.gesprekken;
    doe(s, { d: 'neemop', id: a.id }, R, '1');
    doe(s, { d: 'neemop', id: b.id }, R, '2');
    expect(gesprekNu(s, '1')).toBe(a);
    expect(gesprekNu(s, '2')).toBe(b);
    expect(a.status).toBe('gesprek');
    doe(s, { d: 'werkplek', wie: '2' }, R);
    expect(b.status).toBe('wacht');
  });
  it('wie een beller niet helpt, krijgt een onvoldoende en geen salaris', () => {
    const bel = (id: string, vragen: string[], keer = 1): Spel => {
      const s = alleen(id);
      loop(s, 5);
      for (let k = 0; k < keer; k++) {
        const g = s.gesprekken.find((x) => x.status === 'belt')!;
        doe(s, { d: 'neemop', id: g.id }, R);
        for (const v of vragen) {
          doe(s, { d: 'vraag', id: v }, R);
          loop(s, 3);
        }
        doe(s, { d: 'ophangen' }, R);
        if (k + 1 < keer) loop(s, 60);
      }
      return s;
    };
    for (const m of MELDINGEN.filter((x) => x.geen && !x.lastig)) {
      // Belt iemand per ongeluk, dan is doorvragen juist genoeg.
      for (const v of m.vergist ? [[]] : [[], m.sleutel, ['adres', 'plaats', ...m.sleutel]]) {
        const c = bel(m.id, v).cijfers[0];
        expect(c.cijfer, m.id).toBeLessThan(3);
        expect(salaris(m.id, c.cijfer)).toBe(0);
        expect(c.verhaal).toBe('Deze beller is niet geholpen.');
      }
      const c = bel(m.id, m.vergist ? m.sleutel : [...m.sleutel, m.geen!]).cijfers[0];
      expect(c.cijfer, m.id).toBeGreaterThan(8);
      expect(c.verhaal).toBe(m.goed);
    }
    for (const m of MELDINGEN.filter((x) => !x.geen && x.lijn !== 'oms' && !x.lastig?.tegelijk)) {
      const c = bel(m.id, ['adres', 'plaats', ...m.sleutel, ...(m.zeg ?? [])], 2).cijfers[0];
      expect(c.cijfer, m.id).toBeLessThan(3);
      expect(salaris(m.id, c.cijfer)).toBe(0);
    }
  });
  it('een doorverwezen beller die lang aan de lijn blijft, geeft een lager cijfer', () => {
    const m = MELDINGEN.find((x) => x.geen)!,
      s = alleen(m.id);
    loop(s, 5);
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    for (const v of [...m.sleutel, m.geen!]) {
      doe(s, { d: 'vraag', id: v }, R);
      loop(s, 3);
    }
    loop(s, 200);
    doe(s, { d: 'ophangen' }, R);
    expect(s.cijfers[0].verhaal).toBe(m.matig);
    expect(s.cijfers[0].cijfer).toBeGreaterThan(6);
    expect(s.cijfers[0].cijfer).toBeLessThan(10);
  });
  it('je kiest zelf de prioriteit, en een verkeerde kost salaris', () => {
    const speel = (eerst: 1 | 2 | 3 | undefined, later?: 1 | 2 | 3, na = false) => {
      const s = alleen('hart', 0, { spraak: false, pager: false });
      s.loon = true;
      loop(s, 3);
      doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
      const { w } = zaakVan(s, s.gesprekken[0].zaak);
      doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr } }, R);
      doe(
        s,
        { d: 'voor', veld: { soort: zaakVan(s, s.gesprekken[0].zaak).m.soort[0], ...(eerst ? { prio: eerst } : {}) } },
        R,
      );
      doe(s, { d: 'maak' }, R);
      const i = incidentNu(s)!;
      doe(s, { d: 'voorstel', incident: i.id }, R);
      doe(s, { d: 'alarmeer', incident: i.id }, R);
      if (!eerst) return { i, c: undefined };
      doe(s, { d: 'ophangen' }, R);
      if (na) loop(s, 5000, () => Object.keys(i.terplaatse).length > 0);
      if (later) doe(s, { d: 'form', incident: i.id, veld: { prio: later } }, R);
      loop(s, 9000, () => {
        if (Math.floor(s.tijd) % 5 === 0) antwoord(s, i);
        return i.status === 'afgehandeld';
      });
      doe(s, { d: 'sluit', incident: i.id }, R);
      return { i, c: s.cijfers[0] };
    };
    const zonder = speel(undefined);
    expect(zonder.i.prio).toBeUndefined();
    expect(zonder.i.ingezet).toEqual([]);
    const goed = speel(1).c!,
      mis = speel(2).c!;
    expect(goed.prio).toBe(1);
    expect(mis.prio).toBe(2);
    expect(mis.cijfer).toBeLessThan(goed.cijfer);
    expect(mis.beter.join()).toContain('Dit was prioriteit 1, jij koos 2. Dat kost 25% salaris');
    expect(speel(2, 1).c!.prio).toBe(1);
    expect(speel(2, 1, true).c!.prio).toBe(2);
  });
  it('een hele drukke dienst loopt zonder fouten door', () => {
    for (const zaad of [11, 222]) {
      const s = nieuwSpel({ duur: 5400, drukte: 'druk' }, zaad);
      s.belasting = drukteNaar('druk');
      for (let t = 0; t < 20000 && !s.afgelopen; t++) {
        stap(s, 1, R);
        if (t % 7) continue;
        const b = s.gesprekken.find((g) => g.status === 'belt' || g.status === 'wacht');
        if (b && !gesprekNu(s)) {
          doe(s, { d: 'neemop', id: b.id }, R);
          if (b.lijn !== 'oms') {
            const q = zaakVan(s, b.zaak);
            const o = s.incidenten.find((x) => x.zaak === b.zaak && x.status !== 'gesloten');
            if (o) doe(s, { d: 'koppel', incident: o.id }, R);
            else if (!q.m.geen) {
              doe(s, { d: 'voor', veld: { plek: q.w.plek, soort: q.m.soort[0], prio: q.m.prio } }, R);
              doe(s, { d: 'maak' }, R);
            }
            doe(s, { d: 'ophangen' }, R);
          }
        }
        for (const i of s.incidenten) {
          if (
            i.status === 'open' &&
            !i.eenheden.length &&
            (!i.ingezet.length || punten(s).some((p) => p.id === `pa${i.id}`))
          ) {
            const buiten = zaakVan(s, i.zaak).m.buiten;
            if (buiten) for (const wat of INFOS) doe(s, { d: 'chat', wie: buiten, incident: i.id, wat }, R);
            else {
              if (!i.prio) doe(s, { d: 'form', incident: i.id, veld: { prio: 1 } }, R);
              stuurAlles(s, i);
            }
          }
          if (i.status === 'afgehandeld') doe(s, { d: 'sluit', incident: i.id }, R);
        }
        for (const i of s.incidenten.filter((x) => x.status === 'open').slice(0, 1)) antwoord(s, i);
        for (const e of s.eenheden) {
          expect(e.ll.every(Number.isFinite)).toBe(true);
          if (e.sa) doe(s, { d: 'kom', eenheid: e.id }, R);
        }
      }
      expect(s.cijfers.length).toBeGreaterThan(15);
      expect(JSON.stringify(s).length).toBeLessThan(400000);
      expect(s.afgelopen).toBe(true);
    }
  }, 30000);
});

describe('eigen meldkamer', () => {
  const eigen = (): Kamer => ({
    ...STANDAARD,
    id: 'nieuw',
    naam: 'Proefregio',
    eenheden: STANDAARD.eenheden.filter((e) => ['NH', 'TS', 'AMB'].includes(e.rol)),
    plekken: STANDAARD.plekken.map((p) => ({ ...p, id: `x-${p.id}` })).map((p) => p),
  });
  const goed = (): Kamer => {
    const k = eigen();
    k.eenheden = k.eenheden.map((e) => ({ ...e, thuis: `x-${e.thuis}` }));
    k.bedden = { 'x-rijnstate': { SEH: 3 } };
    const q = keurKamer(k);
    if ('fout' in q) throw new Error(q.fout);
    return q.kamer;
  };
  it('wordt gekeurd', () => {
    expect(keurKamer(null)).toHaveProperty('fout');
    expect(keurKamer({ naam: 'Te leeg' })).toHaveProperty('fout');
    expect(keurKamer(eigen())).toHaveProperty('fout');
    const k = goed();
    expect(k.eenheden.length).toBeGreaterThan(10);
    expect(k.bedden['x-radboud'].SEH).toBeGreaterThan(0);
    expect(keurKamer({ ...k, naam: '<script>' })).toMatchObject({ kamer: { naam: 'script' } });
  });
  it('is speelbaar, ook zonder helikopter en hoogwerker', () => {
    const k = goed();
    try {
      for (const m of ['motor', 'woningbrand', 'inbreker', 'ontslag', 'hart']) {
        const s = nieuwSpel({ duur: 99999, drukte: 'rustig', kamer: k, opties: { pager: false } }, 9);
        s.rooster = [{ t: 1, m, w: 3 }];
        s.gepland = 1e9;
        loop(s, 4);
        const g = s.gesprekken[0];
        doe(s, { d: 'neemop', id: g.id }, R);
        const q = zaakVan(s, g.zaak);
        expect(plek(q.w.plek).id).toMatch(/^x-/);
        expect(nodigNu(q.z).every((n) => n.rol.some((r) => ['NH', 'TS', 'AMB'].includes(r)))).toBe(true);
        doe(s, { d: 'voor', veld: { plek: q.w.plek, nr: q.w.nr, soort: q.m.soort[0], prio: q.m.prio } }, R);
        doe(s, { d: 'maak' }, R);
        doe(s, { d: 'ophangen' }, R);
        const i = incidentNu(s)!;
        if (q.m.rit) doe(s, { d: 'keuze', incident: i.id, eenheid: 'AMB 07-14' }, R);
        else doe(s, { d: 'voorstel', incident: i.id }, R);
        doe(s, { d: 'alarmeer', incident: i.id }, R);
        loop(s, 9000, () => {
          if (Math.floor(s.tijd) % 5 === 0) antwoord(s, i);
          return i.status === 'afgehandeld';
        });
        expect(i.status, m).toBe('afgehandeld');
      }
    } finally {
      gebruik();
    }
  });
  it('plaatsen bij een nummer zijn altijd hetzelfde en bestaan', () => {
    for (const m of MELDINGEN)
      for (let w = 0; w < WAREN; w += w < 44 ? 1 : 7) {
        const a = waarVan(m, w);
        expect(waarVan(m, w)).toEqual(a);
        plek(a.plek);
        if (m.rit) {
          expect(a.naar).toBeDefined();
          expect(a.naar).not.toBe(a.plek);
        }
        for (const t of [m.opening, ...Object.values(m.antw), ...Object.values(m.feit)])
          expect(vul(t, a)).not.toMatch(/[{}]|undefined/);
      }
  }, 20_000);
});
