import { jaTekst } from '../src/spel/eenheden';
import { describe, expect, it } from 'vitest';
import { betrouwbaar } from '../src/spel/sync';
import {
  extraDruk,
  isOudNieuw,
  jaagt,
  kanNu,
  keurWeer,
  leesMet,
  rijMaal,
  schaalNaam,
  weerUit,
} from '../src/spel/bijzonder';
import { vast, vloot } from '../src/spel/eenheden';
import { plek } from '../src/spel/gebied';
import { gebruik, STANDAARD, type Kamer } from '../src/spel/kamer';
import { melding, MELDINGEN } from '../src/spel/meldingen';
import { bouw, schat, type Routes } from '../src/spel/route';
import {
  doe,
  eenheid,
  incidentNu,
  nieuwSpel,
  nodigNu,
  stap,
  vrij,
  zaakVan,
  type Incident,
  type Spel,
} from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b);
const loop = (s: Spel, sec: number, klaar?: () => boolean): void => {
  for (let t = 0; t < sec; t++) {
    stap(s, 1, R);
    if (klaar?.()) return;
  }
};
const met = (m: string, w = 0, kamer?: Kamer): Spel => {
  const s = nieuwSpel(
    {
      duur: 1e6,
      drukte: 'rustig',
      opties: { pager: false, spraak: false, uitmelden: false, meldt: 100 },
      ...(kamer ? { kamer } : {}),
    },
    5,
  );
  s.rooster = [{ t: 1, m, w }];
  s.gepland = 1e9;
  return s;
};
const eigen = (): Kamer => ({ ...STANDAARD, id: 'proef1', naam: 'Korps Proef' });
/** Neemt op, maakt het incident en stuurt het voorstel. */
function begin(s: Spel, vragen: string[] = []): Incident {
  loop(s, 5);
  const g = s.gesprekken[0],
    { m, w } = zaakVan(s, g.zaak);
  doe(s, { d: 'neemop', id: g.id }, R);
  for (const v of ['adres', 'plaats', ...vragen]) doe(s, { d: 'vraag', id: v }, R);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: m.prio } }, R);
  doe(s, { d: 'maak' }, R);
  const i = incidentNu(s)!;
  doe(s, { d: 'voorstel', incident: i.id }, R);
  doe(s, { d: 'alarmeer', incident: i.id }, R);
  doe(s, { d: 'ophangen' }, R);
  return i;
}
/** Doet wat eenheden vragen. */
function help(s: Spel, i: Incident): void {
  for (const p of s.porto.filter((x) => x.vraag && x.antwoord === undefined)) {
    if (p.soort === 'schaal') {
      doe(s, { d: 'schaal', incident: i.id, x: p.x! }, R);
      doe(s, { d: 'alarmeer', incident: i.id }, R);
    } else if (p.soort === 'grip') {
      doe(s, { d: 'grip', incident: i.id, x: p.x! }, R);
      doe(s, { d: 'alarmeer', incident: i.id }, R);
    } else if (p.soort === 'alert') doe(s, { d: 'waarschuw', incident: i.id, soort: 'nl' }, R);
    if (p.rol) {
      doe(s, { d: 'voorstel', incident: i.id, rol: p.rol }, R);
      doe(s, { d: 'alarmeer', incident: i.id }, R);
    }
    if (p.extern) {
      doe(s, { d: 'bel', wie: p.extern as never, incident: i.id }, R);
      doe(s, { d: 'geefdoor' }, R);
      doe(s, { d: 'ophangen' }, R);
    }
    doe(s, { d: 'porto', id: p.id }, R);
  }
  const b = s.gesprekken.find((x) => x.status === 'belt');
  if (b) {
    doe(s, { d: 'neemop', id: b.id }, R);
    doe(s, { d: 'koppel', incident: i.id }, R);
    doe(s, { d: 'ophangen' }, R);
  }
}
const maakAf = (s: Spel, i: Incident, sec = 12000): void => {
  loop(s, sec, () => {
    if (Math.floor(s.tijd) % 4 === 0) help(s, i);
    return i.status !== 'open';
  });
  expect(i.status).toBe('afgehandeld');
  doe(s, { d: 'sluit', incident: i.id }, R);
};

describe('opschalen', () => {
  it('een grote brand groeit, en wie meegroeit krijgt een hoog cijfer', () => {
    const s = met('bedrijf'),
      i = begin(s, melding('bedrijf').sleutel);
    maakAf(s, i);
    expect(i.schaal).toBe(3);
    expect(i.grip).toBe(1);
    expect(i.alert).toBeDefined();
    expect(i.ingezet.filter((x) => vast(x).rol === 'TS').length).toBeGreaterThanOrEqual(4);
    expect(s.cijfers[0].goed.join()).toMatch(/Opgeschaald naar zeer grote brand/);
    expect(s.cijfers[0].cijfer).toBeGreaterThan(7);
  });
  it('niet reageren: het incident komt toch af, met een lager cijfer', () => {
    const s = met('bedrijf'),
      i = begin(s, melding('bedrijf').sleutel);
    loop(s, 14000, () => {
      for (const p of s.porto)
        if (p.extern && p.antwoord === undefined && p.vraag) {
          doe(s, { d: 'bel', wie: p.extern as never, incident: i.id }, R);
          doe(s, { d: 'geefdoor' }, R);
          doe(s, { d: 'ophangen' }, R);
          doe(s, { d: 'porto', id: p.id }, R);
        }
      return i.status !== 'open';
    });
    expect(i.status).toBe('afgehandeld');
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers[0].beter.join()).toMatch(/schaal op/);
    const goed = met('bedrijf'),
      j = begin(goed, melding('bedrijf').sleutel);
    maakAf(goed, j);
    expect(s.cijfers[0].cijfer).toBeLessThan(goed.cijfers[0].cijfer);
  });
  it('de naam hangt af van het soort incident', () => {
    expect(schaalNaam(1, 'brandgebouw')).toBe('Middelbrand');
    expect(schaalNaam(2, 'meer')).toBe('Grote hulpverlening');
    expect(schaalNaam(1, 'stof')).toBe('Middel gevaarlijke stoffen');
    expect(schaalNaam(0)).toBe('');
  });
  // In twee helften, zodat elke helft ruim binnen de tijd blijft.
  it.each([0, 1])(
    'elk groot incident komt af als je doet wat er wordt gevraagd, helft %i',
    (helft) => {
      for (const m of MELDINGEN.filter((x) => x.groot).filter((_, n) => n % 2 === helft)) {
        const s = met(m.id);
        s.opties.meldt = 100;
        if (m.weer) s.weer = { soort: m.weer, temp: 10, wind: 10, regen: 0, tekst: '' };
        const i = begin(s, m.sleutel);
        loop(s, 1);
        maakAf(s, i, 15000);
        expect(s.cijfers[0].cijfer, m.id).toBeGreaterThan(5.5);
      }
    },
    20_000,
  );
});

describe('hulp van anderen', () => {
  it('een voertuig dat nog geleend was in een oude dienst, maakt zijn werk af en gaat naar huis', () => {
    try {
      const s = met('container', 0, eigen()),
        i = begin(s),
        k = s.kamer!,
        thuis = k.plekken.find((p) => p.soort === 'post')!,
        id = 'TS 99-01';
      s.kamer = {
        ...k,
        plekken: [...k.plekken, { ...thuis, id: 'buur-1', straat: 'Post Limburg', plaats: 'Limburg' }],
        eenheden: [
          ...k.eenheden,
          { id, dienst: 'br', rol: 'TS', naam: 'Tankautospuit', thuis: 'buur-1', uitruk: 60, leen: 'Limburg' },
        ],
      };
      gebruik(s.kamer);
      s.eenheden.push({ id, status: 'OP', ll: thuis.ll, hoek: 0, plek: 'buur-1' });
      i.keuze = [id];
      expect(betrouwbaar(s)).toBe(true);
      doe(s, { d: 'alarmeer', incident: i.id }, R);
      loop(s, 9000, () => eenheid(s, id).status === 'BD');
      expect(eenheid(s, id).status).toBe('BD');
      expect(vloot().some((x) => x.id === id)).toBe(false);
    } finally {
      gebruik();
    }
  });
  it('Burgernet helpt alleen met een signalement en bij een zaak waar iemand gezocht wordt', () => {
    let tips = 0;
    for (let z = 1; z < 12; z++) {
      const s = met('loerder');
      s.zaad = z * 7919;
      const i = begin(s, ['signalement']);
      doe(s, { d: 'waarschuw', incident: i.id, soort: 'burgernet' }, R);
      loop(s, 260);
      if (s.zaken[i.zaak].burgernet!.uit === 'tip') tips++;
    }
    expect(tips).toBeGreaterThan(3);
    const s = met('loerder'),
      i = begin(s);
    doe(s, { d: 'waarschuw', incident: i.id, soort: 'burgernet' }, R);
    loop(s, 260);
    expect(s.zaken[i.zaak].burgernet!.uit).toBe('niets');
  });
  it('burgerhulp met een AED houdt een patiënt langer goed', () => {
    const zonder = met('reanimatie'),
      mee = met('reanimatie');
    for (const s of [zonder, mee]) {
      loop(s, 5);
      const g = s.gesprekken[0],
        { w, m } = zaakVan(s, g.zaak);
      doe(s, { d: 'neemop', id: g.id }, R);
      doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: m.soort[0], prio: 1 } }, R);
      doe(s, { d: 'maak' }, R);
      if (s === mee) doe(s, { d: 'aed', incident: incidentNu(s)!.id }, R);
      loop(s, 900);
    }
    expect(mee.patienten[0].toestand).toBeGreaterThan(zonder.patienten[0].toestand);
  });
  it('op de verzamelplek wachten brandweer en ambulance, de politie rijdt door', () => {
    const s = met('steek'),
      i = begin(s);
    doe(s, { d: 'ugs', incident: i.id, aan: true }, R);
    expect(i.ugs).toBeTruthy();
    loop(s, 1500, () => i.eenheden.some((x) => eenheid(s, x).status === 'UG'));
    const wacht = i.eenheden.filter((x) => eenheid(s, x).status === 'UG');
    expect(wacht.length).toBeGreaterThan(0);
    expect(wacht.every((x) => vast(x).dienst !== 'po')).toBe(true);
    loop(s, 600);
    expect(eenheid(s, wacht[0]).status).toBe('UG');
    doe(s, { d: 'ugs', incident: i.id, aan: false }, R);
    loop(s, 900, () => eenheid(s, wacht[0]).status === 'TP');
    expect(eenheid(s, wacht[0]).status).toBe('TP');
    expect(eenheid(s, wacht[0]).plek).toBe(i.plek);
  });
});

describe('achtervolging', () => {
  const jacht = (z: number, stuur: number): { s: Spel; hoe?: string } => {
    const s = met('achtervolging');
    s.zaad = z * 104729;
    loop(s, 3);
    const j = s.jachten![0],
      i = s.incidenten[0];
    expect(jaagt(s, i)).toBe(j);
    expect(s.gesprekken).toHaveLength(0);
    if (stuur) {
      const l = s.eenheden.filter((e) => vrij(e) && ['NH', 'VK', 'HG'].includes(vast(e.id).rol)).slice(0, stuur);
      for (const e of l) doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R);
      doe(s, { d: 'alarmeer', incident: i.id }, R);
    }
    loop(s, 4000, () => !!j.uit);
    expect(j.uit).toBeDefined();
    return { s, hoe: j.uit!.hoe };
  };
  it('met hulp erbij wordt de auto vaker gepakt dan alleen', () => {
    let mee = 0,
      alleen = 0;
    for (let z = 1; z <= 30; z++) {
      if (jacht(z, 5).hoe === 'gepakt') mee++;
      if (jacht(z, 0).hoe === 'gepakt') alleen++;
    }
    expect(mee).toBeGreaterThan(18);
    expect(mee).toBeGreaterThan(alleen + 5);
  });
  it('na de aanhouding gaat de verdachte mee en volgt er een cijfer', () => {
    for (let z = 1; z < 40; z++) {
      const { s, hoe } = jacht(z, 5);
      if (hoe !== 'gepakt') continue;
      const i = s.incidenten[0];
      loop(s, 1500, () => i.status !== 'open');
      expect(i.status).toBe('afgehandeld');
      expect(s.incidenten.some((x) => x.soort === 'arrestant')).toBe(true);
      doe(s, { d: 'sluit', incident: i.id }, R);
      expect(s.cijfers[0].titel).toBe('Achtervolging');
      expect(s.cijfers[0].cijfer).toBeGreaterThan(7.5);
      return;
    }
    throw new Error('Nooit gepakt');
  });
  it('de politiehelikopter volgt de auto, raakt hem niet kwijt en is daarna weer vrij', () => {
    let boven = 0,
      weg = 0;
    for (let z = 1; z <= 30; z++) {
      const s = met('achtervolging');
      s.zaad = z * 104729;
      loop(s, 3);
      const j = s.jachten![0],
        i = s.incidenten[0],
        h = s.eenheden.find((e) => vast(e.id).rol === 'HEP')!;
      doe(s, { d: 'keuze', incident: i.id, eenheid: h.id }, R);
      doe(s, { d: 'alarmeer', incident: i.id }, R);
      let volgt = false;
      loop(s, 4000, () => {
        volgt ||= h.status === 'AV';
        if (h.status === 'AV' && !j.uit) expect(h.ll).toEqual(j.ll);
        return !!j.uit;
      });
      expect(j.uit).toBeDefined();
      if (volgt) boven++;
      if (volgt && j.uit!.hoe === 'weg') weg++;
      loop(s, 5);
      expect(h.status).not.toBe('AV');
    }
    expect(boven).toBeGreaterThan(8);
    expect(weg).toBe(0);
  });
  it('een dienst die al liep, krijgt de nieuwe voertuigen erbij en houdt de rest', () => {
    const s = nieuwSpel({ duur: 3600, drukte: 'rustig' }, 3),
      nieuw = ['ME', 'AT', 'HEP', 'WT', 'RB', 'SB', 'GS'];
    s.eenheden = s.eenheden.filter((e) => !nieuw.includes(vast(e.id).rol));
    const oud = s.eenheden.map((e) => e.id);
    loop(s, 2);
    expect(s.eenheden.slice(0, oud.length).map((e) => e.id)).toEqual(oud);
    expect(s.eenheden.slice(oud.length).map((e) => vast(e.id).rol)).toEqual(nieuw);
  });
  it('staken kan altijd, en iedereen is daarna weer vrij', () => {
    const s = met('achtervolging');
    loop(s, 60);
    const i = s.incidenten[0];
    doe(s, { d: 'staak', incident: i.id }, R);
    expect(i.status).toBe('afgehandeld');
    expect(i.eenheden).toHaveLength(0);
    expect(s.eenheden.every((e) => e.status !== 'AV')).toBe(true);
    doe(s, { d: 'sluit', incident: i.id }, R);
    // Meteen stoppen zonder dat er gevaar was, is geen makkelijk goed cijfer.
    expect(s.cijfers[0].cijfer).toBe(6.5);
    loop(s, 200);
    expect(s.jachten).toHaveLength(0);
  });
  it('stoppen omdat het gevaarlijk is, telt zwaarder dan doorgaan tot een ongeluk', () => {
    const s = met('achtervolging');
    loop(s, 60);
    const i = s.incidenten[0];
    s.weer = { soort: 'glad', tekst: 'Glad', temp: -2, wind: 10, regen: 0 };
    loop(s, 5);
    const vraag = s.porto.find((p) => /Gaan wij door of stoppen wij/.test(p.tekst));
    expect(vraag).toMatchObject({ vraag: true, urgent: true, soort: 'jacht' });
    doe(s, { d: 'staak', incident: i.id }, R);
    expect(vraag!.antwoord).toBeDefined();
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers[0].cijfer).toBe(9);
    expect(s.cijfers[0].goed.join()).toMatch(/de weg is glad/);
    loop(s, 300);
    expect(s.porto.filter((p) => /Gaan wij door/.test(p.tekst))).toHaveLength(1);
  });
  it('op de vraag of ze doorgaan, is doorgaan ook een antwoord', () => {
    const s = met('achtervolging');
    loop(s, 60);
    const i = s.incidenten[0];
    s.weer = { soort: 'glad', tekst: 'Glad', temp: -2, wind: 10, regen: 0 };
    loop(s, 5);
    const vraag = s.porto.find((p) => p.soort === 'jacht')!;
    expect(jaTekst(vraag)).toBe('Ga door');
    doe(s, { d: 'porto', id: vraag.id }, R);
    expect(s.porto.some((p) => /Ga door met de achtervolging/.test(p.tekst))).toBe(true);
    expect(i.status).toBe('open');
  });
  it('wie niets doet, krijgt er geen goed cijfer voor', () => {
    for (let z = 1; z < 60; z++) {
      const { s, hoe } = jacht(z, 0);
      if (hoe !== 'gepakt') continue;
      const i = s.incidenten[0];
      loop(s, 1500, () => i.status !== 'open');
      doe(s, { d: 'sluit', incident: i.id }, R);
      expect(s.cijfers[0].cijfer).toBe(2);
      return;
    }
  });
  it('elke weg is al bekend voordat de auto hem op rijdt, en hij keert niet steeds om', () => {
    // Een weg komt pas zes seconden nadat hij is gevraagd, zoals bij de echte routedienst.
    let nu = 0,
      zonder = 0,
      wegen = 0,
      terug = 0;
    const gevraagd = new Map<string, number>(),
      traag: Routes = (a, b) => {
        const k = `${a}>${b}`,
          t = gevraagd.get(k);
        if (t === undefined) gevraagd.set(k, nu);
        return t !== undefined && nu - t >= 6 ? bouw([plek(a).ll, plek(b).ll], 60, false) : null;
      };
    for (let z = 1; z <= 12; z++) {
      const s = met('achtervolging');
      s.zaad = z * 7919;
      let vorige = '',
        was = '';
      for (let t = 0; t < 900 && !s.jachten?.[0]?.uit; t++) {
        nu++;
        stap(s, 1, traag);
        const j = s.jachten?.[0];
        if (!j || j.uit || j.wacht || j.naar === was) continue;
        if (was) {
          wegen++;
          if (!traag(j.van, j.naar)) zonder++;
          if (j.naar === vorige) terug++;
        }
        vorige = j.van;
        was = j.naar;
      }
    }
    expect(wegen).toBeGreaterThan(20);
    expect(zonder).toBe(0);
    expect(terug).toBe(0);
  });
  it('sluit je het incident terwijl hij nog rijdt, dan is iedereen vrij en zit niemand meer vast', () => {
    const s = met('achtervolging');
    loop(s, 60);
    const i = s.incidenten[0];
    doe(s, { d: 'sluit', incident: i.id }, R);
    loop(s, 120);
    expect(i.status).toBe('gesloten');
    expect(s.eenheden.some((e) => e.status === 'AV' || e.incident === i.id)).toBe(false);
    expect(s.jachten).toHaveLength(0);
    expect(s.cijfers).toHaveLength(1);
    expect(s.cijfers[0].cijfer).toBeLessThan(6);
  });
  it('de auto rijdt over de kaart en blijft een geldige stand', () => {
    const s = met('achtervolging');
    loop(s, 5);
    const a = [...s.jachten![0].ll];
    loop(s, 40);
    if (s.jachten![0]) expect(s.jachten![0].ll).not.toEqual(a);
    expect(betrouwbaar(s)).toBe(true);
  });
});

describe('weer en bijzondere avond', () => {
  const w = (soort: string) => ({ soort, temp: 3, wind: 40, regen: 0, tekst: 'Proef' });
  it('leest het weer van MET Norway', () => {
    const uur = (time: string, t: number, w: number, s: string, mm = 0) => ({
        time,
        data: {
          instant: { details: { air_temperature: t, wind_speed: w } },
          next_1_hours: { summary: { symbol_code: s }, details: { precipitation_amount: mm } },
        },
      }),
      nu = Date.parse('2026-12-25T03:20:00Z'),
      lees = (...l: unknown[]) => leesMet({ properties: { timeseries: l } }, nu);
    expect(
      lees(
        uur('2026-12-25T02:00:00Z', 20, 1, 'clearsky_day'),
        uur('2026-12-25T03:00:00Z', 11.4, 5.1, 'cloudy'),
        uur('2026-12-25T04:00:00Z', 0, 0, 'snow'),
      ),
    ).toEqual({ soort: '', temp: 11, wind: 29, regen: 0, tekst: 'Bewolkt' });
    expect(lees(uur('2026-12-25T03:00:00Z', -1, 3, 'lightsnow', 0.4))).toMatchObject({
      soort: 'glad',
      tekst: 'Sneeuw',
    });
    expect(lees(uur('2026-12-25T03:00:00Z', 9, 14, 'heavyrain', 3))).toMatchObject({ soort: 'storm', regen: 3 });
    expect(lees(uur('2026-12-25T03:00:00Z', 9, 2, 'fog'))!.soort).toBe('mist');
    expect(lees(uur('2026-12-25T03:00:00Z', 5, 2, 'lightsleet', 1))).toMatchObject({
      soort: '',
      tekst: 'Lichte regen',
    });
    for (const fout of [null, {}, { properties: { timeseries: [] } }, { properties: { timeseries: [{}] } }])
      expect(leesMet(fout, nu)).toBeNull();
  });
  it('maakt van metingen het juiste weer', () => {
    const m = { temp: 8, vlaag: 30, regen: 0, sneeuw: 0, code: 3 };
    expect(weerUit(m).soort).toBe('');
    expect(weerUit({ ...m, vlaag: 85 }).soort).toBe('storm');
    expect(weerUit({ ...m, temp: -2, sneeuw: 1, code: 73 })).toMatchObject({ soort: 'glad', tekst: 'Sneeuw' });
    expect(weerUit({ ...m, code: 45 }).soort).toBe('mist');
    expect(weerUit({ ...m, regen: 3, code: 63 }).soort).toBe('regen');
    expect(weerUit({ ...m, temp: 29, code: 0 })).toMatchObject({ soort: 'droog', tekst: 'Helder' });
  });
  it('onzin wordt geweigerd', () => {
    for (const x of [null, 5, {}, w('orkaan'), { ...w('storm'), temp: 900 }, { ...w('storm'), wind: 'x' }])
      expect(keurWeer(x)).toBeNull();
    expect(keurWeer({ ...w('glad'), tekst: '<b>IJzel' })!.tekst).toBe('bIJzel');
  });
  it('gladheid maakt ritten langer en geeft meer ongelukken', () => {
    const s = met('hart'),
      voor = rijMaal(s);
    doe(s, { d: 'weer', w: w('glad') as never }, R);
    expect(rijMaal(s)).toBeGreaterThan(voor * 1.3);
    expect(extraDruk(s, 'am')).toBeGreaterThan(1);
    expect(kanNu(s, melding('glad'))).toBe(true);
    expect(kanNu(s, melding('takken'))).toBe(false);
    doe(s, { d: 'weer', w: null }, R);
    expect(rijMaal(s)).toBe(voor);
  });
  it('vuurwerkmeldingen komen alleen met oud en nieuw', () => {
    const tel = (feest: boolean): number => {
      let n = 0,
        al = 0;
      for (let z = 1; z < 14; z++) {
        const s = nieuwSpel({ duur: 7200, drukte: 'druk', ...(feest ? { feest: 'oudnieuw' } : {}) }, z * 991);
        for (const x of s.rooster) {
          al++;
          if (melding(x.m).feest) n++;
        }
      }
      return n / al;
    };
    expect(tel(false)).toBe(0);
    expect(tel(true)).toBeGreaterThan(0.15);
    const s = met('hart');
    doe(s, { d: 'feest', aan: true }, R);
    expect(s.feest).toBe('oudnieuw');
    doe(s, { d: 'feest', aan: false }, R);
    expect(s.feest).toBeUndefined();
  });
  it('oud en nieuw begint en stopt vanzelf', () => {
    for (const [d, v] of [
      ['2026-12-31T17:59', false],
      ['2026-12-31T18:00', true],
      ['2027-01-01T05:59', true],
      ['2027-01-01T06:00', false],
      ['2026-12-24T23:00', false],
    ] as const)
      expect(isOudNieuw(new Date(d)), d).toBe(v);
  });
});

describe('surveillance', () => {
  it('een politiewagen rijdt rondjes in zijn buurt en blijft inzetbaar', () => {
    const s = met('hart');
    s.rooster = [];
    const e = s.eenheden.find((x) => vast(x.id).rol === 'NH' && x.status === 'VR')!;
    expect(e).toBeDefined();
    const thuis = plek(e.plek).ll,
      plekken = new Set<string>();
    doe(s, { d: 'surveilleer', eenheid: e.id, aan: true }, R);
    for (let t = 0; t < 4000; t++) {
      stap(s, 1, R);
      expect(vrij(e)).toBe(true);
      plekken.add(e.plek);
    }
    expect(plekken.size).toBeGreaterThan(2);
    const m = Math.hypot(e.ll[0] - thuis[0], e.ll[1] - thuis[1]);
    expect(m).toBeLessThan(0.08);
    doe(s, { d: 'surveilleer', eenheid: e.id, aan: false }, R);
    loop(s, 2500, () => !e.rit);
    expect(e.plek).toBe(vast(e.id).thuis);
    doe(s, { d: 'surveilleer', eenheid: s.eenheden.find((x) => vast(x.id).dienst === 'br')!.id, aan: true }, R);
    expect(s.eenheden.filter((x) => x.surv)).toHaveLength(0);
    const porto = s.porto.length;
    doe(s, { d: 'surveilleer', eenheid: 'po', aan: true }, R);
    loop(s, 30);
    expect(s.eenheden.filter((x) => x.surv).length).toBeGreaterThan(3);
    expect(s.porto.length - porto).toBeLessThan(4);
    expect(s.eenheden.filter((x) => x.surv).every((x) => vast(x.id).dienst === 'po')).toBe(true);
  });
});
void nodigNu;
