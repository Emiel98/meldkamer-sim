import { adressen } from '../src/spel/gebied';
import { zonderInzet } from '../src/spel/sim/hint';
import { describe, expect, it } from 'vitest';
import {
  doe,
  eenheid,
  gesprekNu,
  hierna,
  herkenPorto,
  hint,
  incidentNu,
  klok,
  nieuwSpel,
  nogOpen,
  past,
  portoVoor,
  punten,
  rinkelt,
  ritKeuze,
  stap,
  takenVan,
  vanAnder,
  verteld,
  verwacht,
  wachtOp,
  wachtrij,
  weet,
  wieDoet,
  zaakVan,
  type Spel,
} from '../src/spel/sim';
import { gebruik, STANDAARD } from '../src/spel/kamer';
import { herkenBuiten, herkenGewoon, herkenInfo, INFOS, isAf, OVER, WIL } from '../src/spel/instantie';
import { CATS, catVan, melding, isBijz, isKm, MELDINGEN, soort } from '../src/spel/meldingen';
import { bureaus, gevangenissen, plek, PLEKKEN } from '../src/spel/gebied';
import { EXTERNBIJ, EXTERNEN } from '../src/spel/zorg';
import { salaris } from '../src/spel/korps';
import { STANDAARDERGER, STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { vast } from '../src/spel/eenheden';
import { schat, type Routes } from '../src/spel/route';
import { keurTaken, oudeWerkplek, SNEL, taakTekst, TAKEN, type Taak } from '../src/spel/taken';
import { NL } from '../src/spel/nederland';
import { LEIDERACTIES } from '../src/spel/live';

const R: Routes = () => null,
  loop = (s: Spel, t: number, tot?: () => boolean): void => {
    for (let k = 0; k < t && !tot?.(); k++) stap(s, 1, R);
  };
const alleen = (m: string, w = 0): Spel => {
  const s = nieuwSpel({ duur: 99999, drukte: 'rustig', opties: { spraak: false, pager: false, uitmelden: false } }, 5);
  s.rooster = [{ t: 1, m, w }];
  s.gepland = 1e9;
  return s;
};
/** Neemt op, stelt alle vragen en maakt het incident. */
function maak(id: string, w = 0): { s: Spel; i: NonNullable<ReturnType<typeof incidentNu>> } {
  const s = alleen(id, w),
    m = melding(id);
  loop(s, 4);
  doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
  for (const v of ['adres', 'plaats', ...m.sleutel]) doe(s, { d: 'vraag', id: v }, R);
  const g = gesprekNu(s)!,
    { w: waar } = zaakVan(s, g.zaak);
  doe(
    s,
    {
      d: 'voor',
      veld: {
        plek: waar.plek,
        nr: waar.nr,
        soort: m.soort[0],
        prio: m.prio,
        ...(m.rit ? { rit: ritKeuze(s, g)! } : {}),
      },
    },
    R,
  );
  doe(s, { d: 'maak' }, R);
  return { s, i: incidentNu(s)! };
}
const stuur = (s: Spel, i: string): void => {
  doe(s, { d: 'voorstel', incident: i }, R);
  doe(s, { d: 'alarmeer', incident: i }, R);
  doe(s, { d: 'ophangen' }, R);
};

describe('verdachten vervoeren', () => {
  it('na een aanhouding maakt de eenheid zelf een vervolgmelding en sluit die ook zelf', () => {
    const { s, i } = maak('winkeldief');
    stuur(s, i.id);
    loop(s, 9000, () => i.status === 'afgehandeld');
    const n = s.incidenten.find((x) => s.zaken[x.zaak].vervolg === i.id)!;
    expect(n).toBeDefined();
    expect(n.soort).toBe('arrestant');
    const e = eenheid(s, n.eenheden[0]);
    expect(e.status).toBe('VV');
    expect(plek(e.rit!.naar).politie).toBe(true);
    loop(s, 3);
    expect(s.porto.at(-1)!.tekst).toMatch(/vervolgmelding/);
    expect(incidentNu(s)!.id).toBe(i.id);
    expect(n.kladblok.map((k) => k.tekst).join()).toContain(i.id);
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers).toHaveLength(1);
    loop(s, 9000, () => n.status === 'gesloten');
    expect(n.status).toBe('gesloten');
    expect(s.cijfers).toHaveLength(1);
    expect(['VR', 'TR']).toContain(e.status);
    loop(s, 2000);
    expect(e.status).toBe('VR');
  });
  it('bij twee verdachten rijden er twee eenheden', () => {
    const { s, i } = maak('overval');
    stuur(s, i.id);
    loop(s, 9000, () => {
      for (const p of s.porto)
        if (p.vraag && p.antwoord === undefined) {
          if (p.rol) {
            doe(s, { d: 'voorstel', incident: i.id, rol: p.rol }, R);
            doe(s, { d: 'alarmeer', incident: i.id }, R);
          }
          if (p.extern) {
            doe(s, { d: 'bel', wie: 'forensisch', incident: i.id }, R);
            doe(s, { d: 'geefdoor' }, R);
            doe(s, { d: 'ophangen' }, R);
          }
          doe(s, { d: 'porto', id: p.id }, R);
        }
      return i.status === 'afgehandeld';
    });
    expect(s.incidenten.filter((x) => s.zaken[x.zaak].vervolg).length).toBe(2);
  });
  it('je kunt een ander bureau kiezen terwijl ze rijden', () => {
    const { s, i } = maak('winkeldief');
    stuur(s, i.id);
    loop(s, 9000, () => i.status === 'afgehandeld');
    const n = s.incidenten.find((x) => s.zaken[x.zaak].vervolg)!,
      e = eenheid(s, n.eenheden[0]),
      ander = bureaus().find((b) => b.id !== e.rit!.naar)!;
    doe(s, { d: 'form', incident: n.id, veld: { rit: { naar: ander.id } } }, R);
    expect(e.rit!.naar).toBe(ander.id);
    loop(s, 9000, () => n.status === 'gesloten');
    expect(n.kladblok.at(-1)!.tekst).toContain(ander.naam!);
  });
  it('van het bureau naar de gevangenis: op tijd weg, en klaar na de overdracht', () => {
    const { s, i } = maak('naardecel');
    expect(i.rit!.naar).toBe('pi-arnhem');
    expect(Number(klok(s, i.rit!.op).slice(3, 5)) % 5).toBe(0);
    stuur(s, i.id);
    loop(s, 9000, () => s.eenheden.some((e) => e.status === 'VV'));
    const e = s.eenheden.find((x) => x.status === 'VV')!;
    expect(s.tijd).toBeGreaterThanOrEqual(i.rit!.op! - 60);
    expect(i.status).toBe('open');
    loop(s, 9000, () => e.status === 'OV');
    expect(e.plek).toBe('pi-arnhem');
    loop(s, 900, () => i.status === 'afgehandeld');
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers[0].cijfer).toBeGreaterThan(8);
    expect(salaris('naardecel', s.cijfers[0].cijfer)).toBeGreaterThan(800);
    expect(e.incident).toBeUndefined();
  });
  it('een verkeerde bestemming: de eenheid volgt de papieren', () => {
    const { s, i } = maak('naardecel');
    doe(s, { d: 'form', incident: i.id, veld: { rit: { ...i.rit, naar: 'bureau-nijmegen' } } }, R);
    stuur(s, i.id);
    loop(s, 9000, () => s.eenheden.some((e) => e.status === 'VV'));
    loop(s, 5);
    expect(s.eenheden.find((e) => e.status === 'VV')!.rit!.naar).toBe('pi-arnhem');
    expect(s.porto.some((p) => /papieren/.test(p.tekst))).toBe(true);
  });
  it('niemand sturen levert niets op', () => {
    const { s, i } = maak('handhaver');
    doe(s, { d: 'ophangen' }, R);
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(salaris('handhaver', s.cijfers[0].cijfer)).toBe(0);
  });
  it('zonder gevangenis of tweede bureau komen die aanvragen niet', () => {
    try {
      gebruik({
        ...STANDAARD,
        id: 'proef',
        plekken: PLEKKEN.filter((p) => p.soort !== 'gevangenis' && p.id !== 'bureau-nijmegen'),
      });
      expect(gevangenissen()).toHaveLength(0);
      for (const id of ['naardecel', 'verhoor', 'cellenvol']) expect(past(melding(id)), id).toBe(false);
      expect(past(melding('handhaver'))).toBe(true);
    } finally {
      gebruik();
    }
    // Wat voor de marechaussee en voor bijzondere voertuigen is, staat in kmarmelding.test.ts en instorting.test.ts.
    for (const m of MELDINGEN) expect(past(m), m.id).toBe(!isKm(m) && !isBijz(m));
  });
});

describe('praten met eenheden', () => {
  it('op elk bericht kun je antwoorden, en daarna is het klaar', () => {
    const { s, i } = maak('winkeldief');
    stuur(s, i.id);
    loop(s, 3000, () => s.porto.some((p) => p.van === 'e'));
    const p = s.porto.find((x) => x.van === 'e')!;
    expect(p.vraag).toBe(false);
    expect(p.antwoord).toBeUndefined();
    doe(s, { d: 'porto', id: p.id, zeg: 'hoogte' }, R);
    expect(p.antwoord).toBeDefined();
    expect(s.porto.at(-1)!.tekst).toMatch(/op de hoogte/);
    loop(s, 6);
    expect(s.porto.at(-1)!.tekst).toBe('Doen wij.');
    expect(s.porto.at(-1)!.antwoord).toBeDefined();
  });
  it('eenheden antwoorden op wat er echt speelt', () => {
    const { s, i } = maak('steek');
    stuur(s, i.id);
    const id = i.eenheden.find((x) => vast(x).rol === 'NH')!,
      vraag = (tekst: string): string => {
        const al = s.porto.length;
        doe(s, { d: 'vrijuit', eenheid: id, tekst }, R);
        loop(s, 8);
        // De eenheid kan in die tijd ook zelf iets melden. Alles wat na de vraag kwam, telt.
        return s.porto
          .slice(al)
          .filter((p) => p.van === 'e' && p.eenheid === id)
          .map((p) => p.tekst)
          .join(' ');
      };
    loop(s, 40);
    expect(vraag('Wat zien jullie?')).toMatch(/nog niet/);
    loop(s, 3000, () => eenheid(s, id).status === 'TP');
    loop(s, 5);
    expect(vraag('Zijn er gewonden bij jullie?')).toMatch(/Ja, één/);
    expect(vraag('Is het veilig daar?')).toMatch(/mes/);
    expect(vraag('Wat zien jullie?')).toMatch(/Steekpartij/);
    expect(vraag('Waar zijn jullie?')).toMatch(/ter plaatse/);
  });
  it('op eigen tekst komt altijd vanzelf een antwoord', () => {
    const { s, i } = maak('winkeldief');
    stuur(s, i.id);
    const id = i.eenheden[0];
    doe(s, { d: 'vrijuit', eenheid: id, tekst: 'Neem straks koffie mee' }, R);
    const p = s.porto.at(-1)!;
    expect(p.open).toBe(true);
    loop(s, 8);
    expect(s.porto.at(-1)!.van).toBe('e');
    expect(s.porto.at(-1)!.tekst).toMatch(/rustig|zin in|klaar/);
    doe(s, { d: 'vrijuit', eenheid: id, tekst: 'Ja graag' }, R);
    loop(s, 25);
    expect(s.porto.at(-1)!.van).toBe('e');
    expect(s.porto.some((x) => x.open)).toBe(false);
    expect(weet(s, eenheid(s, id)).join(' ')).toContain('Winkeldief');
  });
  it('info van de melder doorgeven telt mee', () => {
    const { s, i } = maak('winkeldief');
    expect(verteld(s, i).length).toBeGreaterThan(1);
    stuur(s, i.id);
    doe(s, { d: 'opdracht', eenheid: i.eenheden[0], wat: 'info' }, R);
    expect(i.gebrieft).toBe(true);
    expect(s.porto.at(-1)!.tekst).toContain('Mes afgepakt');
  });
  it('herkent vragen aan een eenheid', () => {
    for (const [t, v] of [
      ['Hoe ver zijn jullie?', 'positie'],
      ['Hoe lang nog?', 'duurt'],
      ['Hebben jullie hulp nodig?', 'nodig'],
      ['Hebben jullie de verdachte?', 'verdachte'],
      ['Kijk uit, hij heeft een mes', 'voorzichtig'],
      ['Alles goed daar?', 'sitrep'],
      ['Lekker weer', undefined],
    ] as const)
      expect(herkenPorto(t), t).toBe(v);
  });
});

describe('instanties', () => {
  it('elke instantie heeft minstens één melding, en teksten', () => {
    for (const x of EXTERNEN) {
      expect(
        Object.values(EXTERNBIJ).some((l) => l.includes(x)),
        x,
      ).toBe(true);
      expect(WIL[x].length).toBeGreaterThan(2);
      expect(OVER[x].alvast.length).toBeGreaterThan(10);
    }
    for (const m of MELDINGEN)
      if (m.buiten) {
        expect(EXTERNBIJ[m.id]).toContain(m.buiten);
        expect(soort(m.soort[0]).bel, m.id).toBe(true);
      }
    expect(new Set(MELDINGEN.map(catVan))).toEqual(new Set(CATS));
  });
  it('zij vragen zelf wat ze willen weten, en rijden pas als ze genoeg weten', () => {
    const { s, i } = maak('zwaan');
    doe(s, { d: 'ophangen' }, R);
    expect(hint(s)!.tekst).toMatch(/instantie/);
    doe(s, { d: 'bel', wie: 'dier', incident: i.id }, R);
    const g = gesprekNu(s)!,
      z = s.zaken[i.zaak];
    expect(nogOpen(s, g)).toEqual(['waar', 'wat', 'gevaar']);
    doe(s, { d: 'geefdoor', wat: 'waar' }, R);
    expect(g.regels.at(-1)!.t).toMatch(/aan de hand/);
    expect(z.extern.dier!.gebeld).toBeUndefined();
    doe(s, { d: 'geefdoor', wat: 'wat' }, R);
    expect(g.regels.at(-2)!.t).toContain('Zwaan');
    doe(s, { d: 'vraagbuiten', wat: 'hoelang' }, R);
    expect(g.regels.at(-1)!.t).toMatch(/pas zeggen/);
    doe(s, { d: 'geefdoor', wat: 'gevaar' }, R);
    expect(z.extern.dier!.komt).toBeGreaterThan(s.tijd);
    const was = z.extern.dier!.komt!;
    doe(s, { d: 'vraagbuiten', wat: 'sneller' }, R);
    expect(z.extern.dier!.komt).toBeLessThan(was);
    doe(s, { d: 'ophangen' }, R);
    loop(s, 60, () => i.status === 'afgehandeld');
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers[0].cijfer).toBeGreaterThan(8);
  });
  it('zonder adres of bij de verkeerde dienst komt er niemand, en niemand bellen levert niets op', () => {
    const { s, i } = maak('stroom');
    doe(s, { d: 'ophangen' }, R);
    const plekWas = i.plek;
    i.plek = undefined;
    doe(s, { d: 'bel', wie: 'gemeente', incident: i.id }, R);
    doe(s, { d: 'geefdoor', wat: 'waar' }, R);
    expect(gesprekNu(s)!.regels.at(-1)!.t).toMatch(/adres/);
    i.plek = plekWas;
    doe(s, { d: 'geefdoor' }, R);
    expect(gesprekNu(s)!.regels.at(-1)!.t).toMatch(/niet als iets voor ons/);
    expect(s.zaken[i.zaak].mis).toEqual(['gemeente']);
    doe(s, { d: 'ophangen' }, R);
    doe(s, { d: 'sluit', incident: i.id }, R);
    expect(s.cijfers[0].cijfer).toBeLessThan(3);
    expect(salaris('stroom', s.cijfers[0].cijfer)).toBe(0);
  });
  it('via de chat gaat het ook, terwijl je met een beller praat', () => {
    const { s, i } = maak('pech'),
      g = gesprekNu(s)!;
    doe(
      s,
      { d: 'chat', wie: 'berger', incident: i.id, tekst: `Er staat een auto met pech op de ${plek(i.plek!).straat}` },
      R,
    );
    const c = s.gesprekken.find((x) => x.chat)!;
    expect(gesprekNu(s)).toBe(g);
    expect(s.zaken[i.zaak].extern.berger!.info).toEqual(['waar', 'wat']);
    doe(s, { d: 'chat', wie: 'berger', incident: i.id, wat: 'contact' }, R);
    expect(s.zaken[i.zaak].extern.berger!.komt).toBeDefined();
    expect(s.gesprekken.filter((x) => x.chat)).toHaveLength(1);
    doe(s, { d: 'chat', wie: 'berger', incident: i.id, tekst: 'Wat voor weer is het bij jullie' }, R);
    expect(c.bezig).toBe(true);
    loop(s, 25);
    expect(c.bezig).toBe(false);
    expect(c.regels.at(-1)!.w).toBe('b');
    doe(s, { d: 'ophangen' }, R);
    loop(s, 60, () => i.status === 'afgehandeld');
    expect(i.status).toBe('afgehandeld');
  });
  it('een eenheid die er niets kan doen, gaat weer weg', () => {
    const { s, i } = maak('pech');
    doe(s, { d: 'keuze', incident: i.id, eenheid: 'PO 24-05' }, R);
    doe(s, { d: 'alarmeer', incident: i.id }, R);
    doe(s, { d: 'ophangen' }, R);
    loop(s, 3000, () => s.porto.length > 0);
    expect(s.porto[0].tekst).toMatch(/andere dienst/);
    loop(s, 400);
    expect(eenheid(s, 'PO 24-05').incident).toBeUndefined();
  });
  it('afzeggen: ze vragen niet door, en wie al reed draait om', () => {
    const { s, i } = maak('overlast'),
      zeg = (tekst: string): string => {
        doe(s, { d: 'chat', wie: 'gemeente', incident: i.id, tekst }, R);
        return s.gesprekken.find((x) => x.chat)!.regels.at(-1)!.t;
      };
    doe(s, { d: 'chat', wie: 'gemeente', incident: i.id, vraag: 'hoelang' }, R);
    doe(s, { d: 'chat', wie: 'gemeente', incident: i.id, wat: 'waar' }, R);
    expect(zeg('Jullie hoeven niet te komen.')).toMatch(/sturen wij niemand/);
    expect(zeg('Bedankt')).toBe('Graag gedaan.');
    expect(s.zaken[i.zaak].extern.gemeente).toMatchObject({ af: true, info: [] });
    expect(s.gesprekken.find((x) => x.chat)!.bezig).toBe(false);
    const q = maak('zwaan');
    doe(q.s, { d: 'ophangen' }, R);
    doe(q.s, { d: 'bel', wie: 'dier', incident: q.i.id }, R);
    doe(q.s, { d: 'geefdoor' }, R);
    const e = q.s.zaken[q.i.zaak].extern.dier!;
    expect(e.komt).toBeDefined();
    doe(q.s, { d: 'zeg', tekst: 'Laat maar, het is niet meer nodig' }, R);
    expect(e.komt).toBeUndefined();
    expect(gesprekNu(q.s)!.regels.at(-1)!.t).toMatch(/terug/);
    expect(hint(q.s)!.tekst).toMatch(/ophangen/);
    loop(q.s, 60);
    expect(q.i.status).toBe('open');
    doe(q.s, { d: 'geefdoor' }, R);
    expect(e.komt).toBeDefined();
    expect(e.af).toBeUndefined();
  });
  it('een kort antwoord op hun vraag telt, en de rest wordt genoteerd', () => {
    const { s, i } = maak('zwaan'),
      zeg = (tekst: string) => doe(s, { d: 'chat', wie: 'dier', incident: i.id, tekst }, R);
    doe(s, { d: 'chat', wie: 'dier', incident: i.id, wat: 'waar' }, R);
    const c = s.gesprekken.find((x) => x.chat)!,
      e = s.zaken[i.zaak].extern.dier!;
    zeg('Geen idee');
    expect(c.regels.at(-1)!.t).toMatch(/meer weet/);
    expect(e.info).toEqual(['waar']);
    zeg('Hij kan niet weg');
    expect(c.bezig).toBe(true);
    loop(s, 3);
    expect(c.bezig).toBe(false);
    expect(c.regels.at(-1)!.t).toMatch(/noteer ik\. Wat is er/);
    expect(e.info).toEqual(['waar']);
    zeg('Hij kan niet weg');
    loop(s, 3);
    expect(e.info).toEqual(['waar', 'wat']);
    expect(c.regels.at(-1)!.t).toMatch(/veilig/);
    zeg('Ja hoor');
    expect(e.info).toContain('gevaar');
    expect(e.komt).toBeDefined();
    zeg('Weet u hoe oud hij is?');
    loop(s, 3);
    expect(c.regels.at(-1)!.t).toMatch(/kan ik u niet zeggen/);
    expect(e.komt).toBeDefined();
  });
  it('ook eenheden draaien om als je typt dat het niet hoeft', () => {
    const { s, i } = maak('winkeldief');
    stuur(s, i.id);
    const id = i.eenheden[0];
    loop(s, 60, () => eenheid(s, id).status === 'AR');
    doe(s, { d: 'vrijuit', eenheid: id, tekst: 'Jullie hoeven niet meer te komen' }, R);
    expect(eenheid(s, id).incident).toBeUndefined();
    expect(i.eenheden).toHaveLength(0);
    loop(s, 5);
    expect(s.porto.at(-1)!.tekst).toMatch(/draaien om/);
  });
  it('herkent afzeggen, maar niet te snel', () => {
    for (const t of [
      'Jullie hoeven niet te komen.',
      'Hoeft niet',
      'Laat maar zitten',
      'Het is niet meer nodig',
      'Ga maar terug',
      'Kom maar niet',
      'Ik wil jullie afzeggen',
      'Verkeerd gebeld',
    ])
      expect(isAf(t), t).toBe(true);
    for (const t of [
      'Hoeven jullie niet te komen?',
      'Je hoeft je niet te haasten',
      'U hoeft niets mee te nemen',
      'Er kan niemand bij komen',
      'Komen jullie eraan?',
      'De bestuurder kan niet weg',
      'Er is een meter nodig',
    ])
      expect(isAf(t), t).toBe(false);
    expect(herkenGewoon('Dank je wel')).toBe('dank');
    expect(herkenGewoon('Goed, er ligt een zwaan op het pad')).toBeUndefined();
  });
  it('herkent wat je typt', () => {
    expect(herkenInfo('Het is op de Dorpsstraat', ['Dorpsstraat', 'Elst'], ['zwaan'])).toEqual(['waar']);
    expect(herkenInfo('Er zit een zwaan vast, hij is gevaarlijk', ['Dorpsstraat'], ['zwaan'])).toEqual([
      'wat',
      'gevaar',
    ]);
    expect(herkenBuiten('Hoe laat zijn jullie er?')).toBe('hoelang');
    expect(herkenBuiten('Kan het wat sneller?')).toBe('sneller');
    expect(herkenBuiten('Hallo')).toBeUndefined();
    expect(INFOS).toHaveLength(5);
  });
});

describe('server en gegevens', () => {
  it('gevangenissen liggen in Nederland en elke meldkamer heeft er een in de buurt', () => {
    expect(NL.cel.length).toBeGreaterThan(20);
    expect(new Set(NL.cel.map((c) => c.id)).size).toBe(NL.cel.length);
    for (const c of NL.cel) {
      expect(c.naam).toMatch(/^Gevangenis /);
      expect(NL.regio[String(c.regio)], c.naam).toBeDefined();
    }
  });
});

describe('hierna: een bezige eenheid krijgt alvast zijn volgende melding', () => {
  const twee = (): Spel => {
    const s = nieuwSpel(
      { duur: 99999, drukte: 'rustig', opties: { spraak: false, pager: false, uitmelden: false } },
      5,
    );
    s.rooster = [
      { t: 1, m: 'winkeldief', w: 0 },
      { t: 2, m: 'burenruzie', w: 1 },
    ];
    s.gepland = 1e9;
    loop(s, 3);
    for (const k of ['winkeldief', 'burenruzie']) {
      const z = Object.values(s.zaken).find((x) => x.m === k)!,
        g = s.gesprekken.find((x) => x.zaak === z.id)!,
        { m, w } = zaakVan(s, z.id);
      doe(s, { d: 'neemop', id: g.id }, R);
      doe(s, { d: 'voor', veld: { plek: w.plek, soort: m.soort[0], prio: 2 } }, R);
      doe(s, { d: 'maak' }, R);
      doe(s, { d: 'ophangen' }, R);
    }
    return s;
  };
  it('rijdt vanzelf door zodra hij vrij is, en is eraf te halen', () => {
    const s = twee(),
      [a, b] = s.incidenten,
      e = s.eenheden.find((x) => vast(x.id).rol === 'NH' && ['VR', 'OP'].includes(x.status))!;
    doe(s, { d: 'hierna', incident: b.id, eenheid: e.id }, R);
    expect(e.hierna).toBeUndefined();
    doe(s, { d: 'keuze', incident: a.id, eenheid: e.id }, R);
    doe(s, { d: 'alarmeer', incident: a.id }, R);
    doe(s, { d: 'hierna', incident: a.id, eenheid: e.id }, R);
    expect(hierna(s, e)).toEqual([]);
    doe(s, { d: 'hierna', incident: b.id, eenheid: e.id }, R);
    expect(wachtOp(s, b)).toEqual([e]);
    doe(s, { d: 'hierna', incident: b.id, eenheid: e.id }, R);
    expect(wachtOp(s, b)).toEqual([]);
    doe(s, { d: 'hierna', incident: b.id, eenheid: e.id }, R);
    expect(b.ingezet).toEqual([]);
    expect(punten(s).some((p) => p.id === `le${b.id}`)).toBe(false);
    doe(s, { d: 'terugroep', incident: a.id, eenheid: e.id }, R);
    loop(s, 30, () => e.incident === b.id);
    expect(e.incident).toBe(b.id);
    expect(b.ingezet).toEqual([e.id]);
    expect(e.hierna).toBeUndefined();
  });
  it('de geschatte aankomst klopt met wat er daarna gebeurt', () => {
    // Of een melding erger wordt, mag de schatting niet verklappen. Hier blijft dus alles klein.
    zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, kans: 0 } });
    const W: Routes = (a, b) => schat(a, b);
    for (const [m1, w1, m2, w2, d] of [
      ['burenruzie', 0, 'kat', 1, 'po'],
      ['winkeldief', 1, 'burenruzie', 2, 'po'],
      ['hart', 1, 'valtrap', 2, 'am'],
      ['aanrijding', 0, 'burenruzie', 1, 'po'],
      ['tintelt', 0, 'valtrap', 1, 'am'],
      ['container', 0, 'kat', 1, 'br'],
      ['steek', 1, 'burenruzie', 0, 'po'],
    ] as [string, number, string, number, string][]) {
      const s = nieuwSpel(
        {
          duur: 99999,
          drukte: 'rustig',
          // Een vaste dag, want de dag bepaalt mee wat er onderweg gebeurt. Anders slaagt deze test niet elke dag.
          datum: '2026-12-29',
          begin: 13 * 3600,
          opties: { spraak: false, pager: false, uitmelden: false, zorg: 'auto' },
        },
        5,
      );
      s.rooster = [
        { t: 1, m: m1, w: w1 },
        { t: 2, m: m2, w: w2 },
      ];
      s.gepland = 1e9;
      for (let t = 0; t < 3; t++) stap(s, 1, W);
      for (const k of [m1, m2]) {
        const z = Object.values(s.zaken).find((x) => x.m === k)!,
          { m, w } = zaakVan(s, z.id);
        doe(s, { d: 'neemop', id: s.gesprekken.find((x) => x.zaak === z.id)!.id }, W);
        doe(s, { d: 'voor', veld: { plek: w.plek, soort: m.soort[0], prio: m.prio } }, W);
        doe(s, { d: 'maak' }, W);
        doe(s, { d: 'ophangen' }, W);
      }
      const [a, b] = s.incidenten;
      doe(s, { d: 'voorstel', incident: a.id }, W);
      doe(s, { d: 'alarmeer', incident: a.id }, W);
      const e = s.eenheden.find((x) => x.incident === a.id && vast(x.id).dienst === d)!;
      expect(verwacht(s, e, a)).not.toBeNull();
      doe(s, { d: 'hierna', incident: b.id, eenheid: e.id }, W);
      const v = verwacht(s, e, b, W)!,
        t0 = s.tijd;
      expect(v.aan).toBeGreaterThan(v.vrij);
      for (let t = 0; t < 9000 && !(e.incident === b.id && e.status === 'TP'); t++) {
        stap(s, 1, W);
        for (const p of s.porto)
          if (p.vraag && p.antwoord === undefined) {
            if (p.rol) {
              doe(s, { d: 'voorstel', incident: p.incident!, rol: p.rol }, W);
              doe(s, { d: 'alarmeer', incident: p.incident! }, W);
            }
            doe(s, { d: 'porto', id: p.id }, W);
          }
      }
      expect(e.incident, m1).toBe(b.id);
      expect(
        Math.abs(v.aan / (s.tijd - t0) - 1),
        `${m1}: ${Math.round(v.aan / 60)} geschat, ${Math.round((s.tijd - t0) / 60)} echt`,
      ).toBeLessThan(0.2);
    }
    zetRegels(null);
  });
  it('een melding die intussen dicht is, telt niet meer', () => {
    const s = twee(),
      [a, b] = s.incidenten,
      e = s.eenheden.find((x) => vast(x.id).rol === 'NH' && ['VR', 'OP'].includes(x.status))!;
    doe(s, { d: 'keuze', incident: a.id, eenheid: e.id }, R);
    doe(s, { d: 'alarmeer', incident: a.id }, R);
    doe(s, { d: 'hierna', incident: b.id, eenheid: e.id }, R);
    doe(s, { d: 'sluit', incident: b.id }, R);
    expect(hierna(s, e)).toEqual([]);
    doe(s, { d: 'terugroep', incident: a.id, eenheid: e.id }, R);
    loop(s, 5);
    expect(e.incident).toBeUndefined();
    expect(e.hierna).toBeUndefined();
  });
});
describe('de telefoon', () => {
  it('elke medespeler mag nieuwe meldingen op pauze zetten en weer aan, op de snelheid van daarvoor', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', begin: 13 * 3600, vaart: 4 }, 7),
      R = () => null;
    expect(LEIDERACTIES).not.toContain('stil');
    expect(LEIDERACTIES).toContain('vaart');
    doe(s, { d: 'stil', aan: true }, R, '2');
    expect(s.vaart).toBe(0);
    expect(s.stilDoor).toBe('2');
    expect(s.rooster.length).toBe(0);
    doe(s, { d: 'stil', aan: false }, R, '1');
    expect(s.vaart).toBe(4);
    expect(s.stilDoor).toBeUndefined();
    doe(s, { d: 'stil', aan: false }, R, '2');
    expect(s.vaart).toBe(4);
    doe(s, { d: 'stil', aan: true, duur: 60 }, R, '2');
    for (let t = 0; t < 70; t++) stap(s, 1, R);
    expect(s.vaart).toBe(4);
    expect(s.stilDoor).toBeUndefined();
  });
  it('rinkelt vijf seconden per beller en blijft daarna stil in de wachtrij staan', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', begin: 13 * 3600 }, 7),
      R = () => null;
    s.rooster = [
      { t: 2, m: 'steek', w: 1 },
      { t: 30, m: 'valtrap', w: 1 },
    ];
    s.gepland = 1e9;
    const hoor: number[] = [];
    for (let t = 1; t <= 45; t++) {
      stap(s, 1, R);
      if (rinkelt(s)) hoor.push(t);
    }
    expect(hoor).toEqual([2, 3, 4, 5, 6, 30, 31, 32, 33, 34]);
    expect(wachtrij(s).length).toBe(2);
    doe(s, { d: 'neemop', id: wachtrij(s)[0].id }, R, '2');
    expect(vanAnder(s, '1').length).toBe(1);
    expect(vanAnder(s, '2').length).toBe(0);
  });
});
describe('samen spelen: wie doet wat', () => {
  const verdeel = (s: Spel, a: Taak[], b: Taak[]): void => {
    doe(s, { d: 'werkplek', wie: '1', plek: { naam: 'Emiel', rol: '', taken: a, leider: true } }, R);
    doe(s, { d: 'werkplek', wie: '2', plek: { naam: 'Bas', rol: '', taken: b } }, R);
  };
  it('alleen spelen is alles doen, en wat niemand doet komt bij de leider', () => {
    const s = alleen('steek');
    expect(takenVan(s)).toEqual(TAKEN);
    verdeel(s, ['bel'], ['po']);
    expect(takenVan(s, '1')).toEqual(['bel', 'br', 'am']);
    // Kiest niemand de marechaussee, dan gaat die mee met de politie.
    expect(takenVan(s, '2')).toEqual(['po', 'km']);
    expect(wieDoet(s, 'am')).toEqual(['Emiel']);
    verdeel(s, ['bel'], []);
    expect(takenVan(s, '1')).toEqual(TAKEN);
    expect(takenVan(s, '2')).toEqual([]);
    doe(s, { d: 'werkplek', wie: '2' }, R);
    expect(takenVan(s, '1')).toEqual(TAKEN);
  });
  it('ieder stuurt zijn eigen dienst, zonder de keuze van de ander weg te halen', () => {
    const { s, i } = maak('steek');
    verdeel(s, ['bel', 'br', 'am'], ['po']);
    loop(s, 65);
    expect(punten(s, '2').some((p) => p.incident === i.id)).toBe(true);
    doe(s, { d: 'voorstel', incident: i.id }, R, '2');
    expect(i.keuze.every((x) => vast(x).dienst === 'po')).toBe(true);
    const po = i.keuze.length;
    expect(po).toBe(2);
    doe(s, { d: 'voorstel', incident: i.id }, R, '1');
    expect(i.keuze.length).toBeGreaterThan(po);
    doe(s, { d: 'alarmeer', incident: i.id }, R, '2');
    expect(i.ingezet).toHaveLength(2);
    expect(i.keuze.length).toBeGreaterThan(0);
    expect(i.keuze.every((x) => vast(x).dienst === 'am')).toBe(true);
    expect(
      punten(s, '1')
        .map((p) => p.tekst)
        .join(),
    ).toMatch(/Ambulance nog niet gestuurd/);
    expect(
      punten(s, '2')
        .map((p) => p.tekst)
        .join(),
    ).not.toMatch(/Ambulance/);
    doe(s, { d: 'alarmeer', incident: i.id }, R, '1');
    expect(i.ingezet.some((x) => vast(x).dienst === 'am')).toBe(true);
    expect(punten(s, '1').some((p) => /nog niet gestuurd/.test(p.tekst))).toBe(false);
  });
  it('de telefoon en de porto gaan naar wie ze doet', () => {
    const s = alleen('hart');
    verdeel(s, ['po', 'br', 'am'], ['bel']);
    loop(s, 4);
    expect(hint(s, '2')!.tekst).toMatch(/telefoon gaat/);
    expect(hint(s, '1')).toBeNull();
    const eenheid = s.eenheden.find((e) => vast(e.id).dienst === 'po')!.id;
    expect(portoVoor({ eenheid, rol: ['AMB'] }, ['am'])).toBe(true);
    expect(portoVoor({ eenheid }, ['am'])).toBe(false);
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R, '2');
    doe(s, { d: 'voor', veld: { plek: zaakVan(s, s.gesprekken[0].zaak).w.plek, soort: 'hart', prio: 1 } }, R, '2');
    doe(s, { d: 'maak' }, R, '2');
    const incident = incidentNu(s, '2')!;
    expect(gesprekNu(s, '2')?.incident).toBe(incident.id);
    expect(punten(s, '1').some((p) => p.incident === incident.id && p.tekst.startsWith('Nieuw incident'))).toBe(true);
    expect(punten(s, '2').some((p) => p.incident === incident.id && p.tekst.startsWith('Nieuw incident'))).toBe(false);
    doe(s, { d: 'ophangen' }, R, '2');
    expect(hint(s, '2')!.tekst).toMatch(/collega/);
    doe(s, { d: 'voorstel', incident: incidentNu(s, '2')!.id }, R, '2');
    expect(incidentNu(s, '2')!.keuze).toEqual([]);
  });
  it('van wat nog niemand heeft, staat het dringendste en dan het nieuwste vooraan', () => {
    const s = alleen('hart');
    verdeel(s, ['po', 'br', 'am'], ['bel']);
    const maak = (prio: 1 | 2 | 3): string => {
      loop(s, 5);
      doe(s, { d: 'nieuw', veld: { plek: adressen()[3].id, soort: 'hart', prio } }, R, '2');
      return s.incidenten.at(-1)!.id;
    };
    const oud = maak(2),
      later = maak(2),
      spoed = maak(1);
    expect(zonderInzet(s, '1').map((p) => p.incident)).toEqual([spoed, later, oud]);
    expect(zonderInzet(s, '2')).toEqual([]);
  });
  it('taken in woorden, en rommel van buiten telt niet', () => {
    expect(taakTekst(TAKEN)).toBe('Alles');
    expect(taakTekst([])).toBe('Kijkt mee');
    expect(taakTekst(['bel', 'po', 'am'])).toBe('Aanname, uitgifte politie en ambulance');
    expect(taakTekst(['po', 'br', 'am'], false)).toBe('Alle uitgiftes');
    expect(taakTekst(['bel', 'po', 'br', 'am'], false)).toBe('Alles');
    expect(taakTekst(['po', 'br', 'am'])).toBe('Uitgifte politie, brandweer en ambulance');
    expect(taakTekst(['km'])).toBe('Uitgifte marechaussee');
    expect(taakTekst(['bel'])).toBe('Aanname');
    for (const [n, l] of SNEL) expect(taakTekst(l)).toBe(n);
    expect(keurTaken(['am', 'x', 'bel', 'bel', null])).toEqual(['bel', 'am']);
    expect(keurTaken('bel')).toEqual([]);
    expect(oudeWerkplek('Aanname')).toEqual(['bel']);
    expect(oudeWerkplek('constructor')).toBeNull();
  });
});
