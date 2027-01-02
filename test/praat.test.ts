import { bekendeInfo } from '../src/spel/sim/gehoord';
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { gewoonweg, pastBij, verbeter, vragenUit, zegtEenheid, NIETS } from '../src/spel/praat';
import { MELDINGEN } from '../src/spel/meldingen';
import { nieuwSpel, doe, gesprekNu, stap } from '../src/spel/sim';
import { spontaneBeller } from '../src/spel/sim/gesprek';
import { VRAGEN } from '../src/spel/vragen';
import { samen } from '../src/ui/opname';

const R = () => null;
describe('eigen vragen begrijpen', () => {
  it.each([
    ['Mevrouw, zijn er nog mensen binnen?', 'binnen'],
    ['Is iedereen eruit?', 'binnen'],
    ['zitten er nog kinderen in het huis', 'binnen'],
    ['Wat is het adres?', 'adres'],
    ['Waar bent u?', 'adres'],
    ['waar moet de ambulance naartoe', 'waarheen'],
    ['In welke straat is dat en welk huisnummer?', 'adres'],
    ['welke stad is dat', 'plaats'],
    ['Waar bent u zelf nu?', 'waarmee'],
    ['Ademt hij nog?', 'ademt'],
    ['Leeft ze nog?', 'ademt'],
    ['is hij bij bewustzijn', 'aanspreekbaar'],
    ['Kunt u met haar praten?', 'aanspreekbaar'],
    ['Zijn er gewonden?', 'aantal'],
    ['Hoeveel slachtoffers zijn er', 'aantal'],
    ['Hoe oud is hij', 'leeftijd'],
    ['Bloedt hij erg?', 'letsel'],
    ['Heeft hij pijn', 'letsel'],
    ['gebruikt hij medicijnen', 'klachten'],
    ['Heeft hij een mes?', 'wapens'],
    ['Is de man gewapend', 'wapens'],
    ['Hoe ziet hij eruit?', 'signalement'],
    ['Wat draagt hij voor kleren', 'signalement'],
    ['Hoe zagen ze eruit?', 'signalement'],
    ['Kan het verkeer erlangs?', 'rijbaan'],
    ['Weet u het kenteken', 'voertuig'],
    ['Welke kant ging hij op?', 'vlucht'],
    ['Is de dader er nog', 'dader'],
    ['Bent u veilig?', 'veilig'],
    ['Wat is er aan de hand?', 'gebeurd'],
    ['Vertel eens wat er is', 'gebeurd'],
    ['Goedemiddag, wat kan ik voor u doen? Wat is het probleem?', 'gebeurd'],
    ['Hoe heet u?', 'naam'],
    ['Met wie spreek ik', 'naam'],
    ['Kan ik u terugbellen', 'tel'],
    ['Zit er iemand klem', 'bekneld'],
    ['Is de weg nog vrij', 'rijbaan'],
    ['Ziet u een groen bordje?', 'paal'],
    ['Ruikt u gas?', 'gas'],
    ['Welke kleur is de rook', 'rook'],
    ['Ziet u vlammen', 'vuur'],
    ['De politie komt eraan', 'onderweg'],
    ['Ik stuur een ambulance naar u toe', 'onderweg'],
    ['Rustig maar', 'rustig'],
    ['Blijf hangen hoor', 'blijf'],
    ['Een momentje', 'blijf'],
    ['Ga niet terug naar binnen!', 'nietterug'],
    ['Ga nu naar buiten', 'buiten'],
    ['Start met reanimeren', 'reanimeer'],
    ['Laat hem liggen', 'nietbewegen'],
    ['Druk hard op de wond', 'druk'],
    ['Blijf uit de buurt', 'afstand'],
    ['Doe de voordeur open', 'opvang'],
    ['Bel 0900 8844', 'verwijs'],
    ['Bel uw huisarts', 'huisarts'],
    ['Moet hij liggend vervoerd worden', 'liggend'],
    ['Heeft hij zuurstof nodig', 'zuurstof'],
    ['Hoe laat moet hij opgehaald worden', 'hoelaat'],
    ['Gaat er iemand mee', 'begeleid'],
  ])('%s', (t, id) => {
    expect(vragenUit(t)).toContain(id);
  });
  it('elke vaste zin wordt herkend als je hem overtypt', () => {
    for (const v of VRAGEN) expect(vragenUit(v.zin), v.zin).toContain(v.id);
  });
  it.each([
    ['Hoe lang is hij al weg?', 'gebeurd'],
    ['De brandweer komt eraan', 'onderweg'],
    ['Er is een ambulance onderweg', 'onderweg'],
    ['Probeer rustig te ademen', 'rustig'],
    ['Raak hem niet aan', 'afstand'],
    ['Wordt hij agressief?', 'wapens'],
    ['Ligt er iemand onder?', 'bekneld'],
  ])('%s, zoals een speler het typt', (t, id) => {
    expect(vragenUit(t)).toContain(id);
  });
  it('meer vragen in één zin, en tikfouten', () => {
    expect(vragenUit('Is hij aanspreekbaar en ademt hij?')).toEqual(['aanspreekbaar', 'ademt']);
    expect(vragenUit('Hoeveel gewonden zijn er en bent u nu veilig?')).toEqual(['aantal', 'veilig']);
    expect(vragenUit('Hoe zagen ze eruit en hadden ze wapens?')).toEqual(['signalement', 'wapens']);
    expect(vragenUit('Hallo, wat is er gebeurd? En op welk adres?')).toEqual(['gebeurd', 'adres']);
    expect(vragenUit('Wat is het adres? Hoe heet u? Is het veilig? Ziet u rook?')).toHaveLength(3);
    expect(vragenUit('aanspreekbar?')).toEqual(['aanspreekbaar']);
    expect(vragenUit('Wat is het adres? aanspreekbar?')).toEqual(['adres', 'aanspreekbaar']);
    expect(vragenUit('zijn er slachtoffres')).toContain('aantal');
    expect(verbeter('wat is de vluchtrichting')).toBe('wat is de vluchtrichting');
    expect(vragenUit('Lust u bloemkool')).toEqual([]);
    expect(vragenUit('bent u bekneld?', (v) => v === 'letsel')).toEqual(['letsel']);
  });
  it('gewone zinnen', () => {
    for (const [t, v] of [
      ['Goedemorgen', 'groet'],
      ['Dank u wel', 'dank'],
      ['Wat zegt u?', 'herhaal'],
      ['Kunt u dat herhalen', 'herhaal'],
      ['U mag ophangen', 'dag'],
      ['idioot', 'grof'],
      ['Oké', 'ja'],
      ['Mijn fiets is blauw', undefined],
    ] as const)
      expect(gewoonweg(t), t).toBe(v);
  });
  it('past bij wat iemand weet', () => {
    expect(
      pastBij('En de hond dan?', [
        ['a', 'Een man met een pet'],
        ['b', 'De hond loopt los'],
      ]),
    ).toBe('b');
    expect(pastBij('is dat zo', [['a', 'Dat is zo']])).toBeUndefined();
  });
  it('geruststellende reacties gelden niet als feitelijke informatie bij herhalen', () => {
    expect(NIETS.has('Ik probeer rustig te blijven. Ik luister naar u.')).toBe(true);
    expect(NIETS.has('Ik luister nog steeds. Wat wilt u weten?')).toBe(true);
    expect(NIETS.has('Begrepen. Ik luister naar u.')).toBe(true);
    expect(NIETS.has('Het adres is Kerkstraat 12.')).toBe(false);
  });
  it('portofoon bevestigt algemene berichten zonder inzet te verzinnen', () => {
    expect(zegtEenheid('Ter informatie', [], 0)).toBe('Begrepen, meldkamer.');
    expect(zegtEenheid('Ter informatie', [], 0.5)).toBe('Ontvangen, meldkamer.');
  });
  it('een eenheid zegt altijd iets', () => {
    expect(zegtEenheid('Zie je de hond nog?', ['De hond loopt los.'], 0)).toBe('De hond loopt los.');
    expect(zegtEenheid('Kunnen jullie fluiten?', [], 0)).toMatch(/niet/);
    expect(zegtEenheid('Goed gedaan mannen', [], 0.99)).toBe('Doen wij het voor.');
  });
});
describe('zonder AI', () => {
  it('elke beller geeft op een getypte vraag hetzelfde als op de knop, en blijft nooit stil', () => {
    for (const m of MELDINGEN.filter((x) => x.opening && x.lijn !== 'oms').slice(0, 60)) {
      const s = nieuwSpel({ duur: 7200, drukte: 'normaal', begin: 13 * 3600 }, 7);
      s.rooster = [{ t: 1, m: m.id, w: 0 }];
      s.gepland = 1e9;
      for (let i = 0; i < 4; i++) stap(s, 1, R);
      const g0 = s.gesprekken[0];
      if (!g0) continue;
      doe(s, { d: 'neemop', id: g0.id }, R);
      const g = gesprekNu(s)!;
      const zeg = (tekst: string): string => {
        doe(s, { d: 'zeg', tekst }, R);
        expect(g.bezig).toBe(true);
        for (let i = 0; i < 3; i++) stap(s, 1, R);
        expect(g.bezig, m.id).toBe(false);
        const r = g.regels.at(-1)!;
        expect(r.w).toBe('b');
        return r.t;
      };
      const a = zeg('Op welk adres is dat?');
      doe(s, { d: 'vraag', id: 'adres' }, R);
      if (m.antw.adres) expect(g.regels.at(-1)!.t).toBe(a);
      expect(g.gevraagd).toContain('adres');
      const vorig = zeg('Kunt u dat nog een keer zeggen?');
      expect(vorig.length).toBeGreaterThan(2);
      expect(zeg('Lust u bloemkool?').length).toBeGreaterThan(4);
      if (m.antw.adres) expect(zeg('Kunt u dat herhalen?')).toBe(vorig);
      expect(g.gevraagd.filter((v) => v !== 'adres')).toEqual([]);
    }
  });
  it('typt iemand door terwijl de beller nog antwoordt, dan gaat er niets verloren', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', begin: 13 * 3600 }, 7);
    s.rooster = [{ t: 1, m: 'container', w: 0 }];
    s.gepland = 1e9;
    for (let i = 0; i < 4; i++) stap(s, 1, R);
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    const g = gesprekNu(s)!;
    doe(s, { d: 'zeg', tekst: 'Op welk adres is dat?' }, R);
    doe(s, { d: 'zeg', tekst: 'En wat is uw naam?' }, R);
    for (let i = 0; i < 4; i++) stap(s, 1, R);
    expect(g.gevraagd).toEqual(expect.arrayContaining(['adres', 'naam']));
  });
  it('de server heeft niets dat geld kan kosten', () => {
    const w = readFileSync('wrangler.jsonc', 'utf8'),
      i = readFileSync('src/worker/index.ts', 'utf8');
    expect(w).not.toMatch(
      /"ai"|"r2_buckets"|"queues"|"browser"|"vectorize"|"images"|"containers"|"send_email"|"hyperdrive"/,
    );
    expect(i).not.toMatch(/env\.AI|elevenlabs|@cf\//);
  });
  it('het inlogscherm haalt het spel niet mee', () => {
    const gezien = new Set<string>(),
      loop = (f: string): void => {
        if (gezien.has(f)) return;
        gezien.add(f);
        for (const m of readFileSync(f, 'utf8').matchAll(/^(?:import|export)(?! type)[^;]*? from '(\.[^']+)';/gm))
          loop(new URL(`${m[1]}.ts`, `file:///${f}`).pathname.slice(1));
      };
    loop('src/ui/deur.ts');
    expect([...gezien].sort()).toEqual([
      'src/spel/links.ts',
      'src/spel/wachtwoord.ts',
      'src/ui/basis.ts',
      'src/ui/deur.ts',
      'src/ui/icons.ts',
      'src/ui/inloggen.ts',
      'src/ui/links.ts',
      'src/ui/versie.ts',
    ]);
  });
  it('wat Android dubbel hoort, komt er één keer in', () => {
    expect(samen(['wat', 'wat is', 'wat is het adres'])).toBe('wat is het adres');
    expect(samen(['wat is het adres ', ' en hoe heet u'])).toBe('wat is het adres en hoe heet u');
    expect(samen(['', ' '])).toBe('');
  });
});

describe('P7.1 spontane communicatie', () => {
  it('een ongeruste melder vraagt maximaal eenmaal spontaan naar hulp', () => {
    const m = MELDINGEN.find((x) => x.gemoed === 'bang' && !x.geen && !x.lastig && !x.lijn)!;
    expect(m).toBeDefined();
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', begin: 13 * 3600 }, 7);
    s.rooster = [{ t: 1, m: m.id, w: 0 }];
    s.gepland = 1e9;
    for (let i = 0; i < 4; i++) stap(s, 1, R);
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    const g = gesprekNu(s)!;
    const hulp = () =>
      g.regels.filter(
        (r) =>
          r.w === 'b' &&
          ['Weet u al wanneer er hulp komt?', 'Kunt u al iemand sturen?', 'Is er al hulp onderweg?'].includes(r.t),
      );
    expect(hulp()).toHaveLength(0);
    for (let i = 0; i < 110; i++) stap(s, 1, R);
    expect(hulp()).toHaveLength(1);
    expect(g.gevraagd).not.toContain('tel');
    expect(g.gevraagd).not.toContain('adres');
  });
});

it('P7.1: verbroken verbinding plant precies één nieuwe oproep', () => {
  const m = MELDINGEN.find((x) => x.gemoed === 'gehaast' && !x.geen && !x.lastig && !x.lijn)!;
  expect(m).toBeDefined();
  const s = nieuwSpel({ duur: 7200, drukte: 'normaal', begin: 13 * 3600 }, 7);
  s.rooster = [{ t: 1, m: m.id, w: 0 }];
  s.gepland = 1e9;
  for (let i = 0; i < 4; i++) stap(s, 1, R);
  doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
  const g = gesprekNu(s)!;
  g.id = 'g1';
  s.tijd = g.opgenomen! + 150;
  spontaneBeller(s, g);
  expect(g.status).toBe('klaar');
  expect(s.zaken[g.zaak].terugOp).toBe(s.tijd + 20);
  for (let i = 0; i < 21; i++) stap(s, 1, R);
  expect(s.gesprekken.filter((q) => q.zaak === g.zaak && q.soort === 'terug')).toHaveLength(1);
});

it('P7.1: aanvullende informatie wordt eenmaal spontaan gegeven', () => {
  const m = MELDINGEN.find(
    (x) => !x.geen && !x.lastig && !x.lijn && ['veilig', 'wapens', 'letsel', 'aantal'].some((v) => x.antw[v]),
  )!;
  expect(m).toBeDefined();
  const s = nieuwSpel({ duur: 7200, drukte: 'normaal', begin: 13 * 3600 }, 7);
  s.rooster = [{ t: 1, m: m.id, w: 0 }];
  s.gepland = 1e9;
  for (let i = 0; i < 4; i++) stap(s, 1, R);
  doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
  const g = gesprekNu(s)!;
  g.regels = [];
  g.gevraagd = [];
  s.tijd = g.opgenomen! + 90;
  spontaneBeller(s, g);
  spontaneBeller(s, g);
  expect(g.regels.filter((r) => r.w === 'b' && r.t.startsWith('O ja, nog iets: '))).toHaveLength(1);
  expect(g.gevraagd).not.toContain('adres');
  expect(g.gevraagd).not.toContain('tel');
});

describe('P7.2 concrete informatieherkenning', () => {
  it('herkent uitgesproken scenario-informatie, niet tekst van de centralist', () => {
    const m =
      MELDINGEN.find((x) => !x.geen && !x.lastig && !x.lijn && /^\\d+ gewonden/i.test(x.antw.aantal ?? '')) ??
      MELDINGEN.find(
        (x) => !x.geen && !x.lastig && !x.lijn && /^(een|twee|drie|vier) gewonden/i.test(x.antw.aantal ?? ''),
      );
    // Gebruik een concrete synthetische variant zonder de originele scenario's blijvend te wijzigen.
    const bron = m ?? MELDINGEN.find((x) => !x.geen && !x.lastig && !x.lijn)!;
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', begin: 13 * 3600 }, 7);
    s.rooster = [{ t: 1, m: bron.id, w: 0 }];
    s.gepland = 1e9;
    for (let i = 0; i < 4; i++) stap(s, 1, R);
    doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R);
    const g = gesprekNu(s)!;
    const oud = bron.antw.aantal;
    try {
      bron.antw.aantal = 'Twee gewonden';
      g.gevraagd = [];
      g.regels = [{ id: 1, w: 'j', t: 'Twee gewonden' }];
      expect(bekendeInfo(s, g).has('aantal')).toBe(false);
      g.regels = [{ id: 2, w: 'b', t: 'Twee gewonden' }];
      expect(bekendeInfo(s, g).has('aantal')).toBe(true);
      expect(bekendeInfo(s, g).has('tel')).toBe(false);
    } finally {
      if (oud === undefined) delete bron.antw.aantal;
      else bron.antw.aantal = oud;
    }
  });
});
