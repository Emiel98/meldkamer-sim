import { afterEach, describe, expect, it } from 'vitest';
import { gebruikEigen, keurEigen, maakMelding, metLopend, type EigenMelding } from '../src/spel/eigen';
import {
  eventBekend,
  eventTekst,
  eventWeer,
  keurEvent,
  keurEventNu,
  voorDienst,
  type Evenement,
} from '../src/spel/event';
import { GEWOON, salaris } from '../src/spel/korps';
import { gebruik } from '../src/spel/kamer';
import { melding, MELDINGEN, VASTE } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { proefMelding } from '../src/spel/proef';
import { doeRegels, openbaar, STANDAARDREGELS, zetRegels, type RegelActie, type Regels } from '../src/spel/regels';
import { schat, type Routes } from '../src/spel/route';
import { doe, nieuwSpel, stap, zaakVan } from '../src/spel/sim';
import { betrouwbaar } from '../src/spel/sync';
import { overzicht } from '../src/spel/voorwaarden';

const T = Date.UTC(2026, 11, 27, 12),
  UUR = 3600_000,
  R: Routes = (a, b) => schat(a, b),
  id = 'eigen-abc123';
const goed = (x: unknown): EigenMelding => {
  const e = keurEigen(x);
  if ('fout' in e) throw new Error(e.fout);
  return e;
};
const zet = (r: Regels, a: RegelActie, nu = T, nr = 'nr1'): Regels => {
    const u = doeRegels(r, a, NL, GEWOON, nu, nr);
    if ('fout' in u) throw new Error(u.fout);
    return u.r;
  },
  fout = (r: Regels, a: RegelActie, nu = T): string => {
    const u = doeRegels(r, a, NL, GEWOON, nu, 'x');
    return 'fout' in u ? u.fout : '';
  };
const nieuw = (x: Partial<EigenMelding> = {}): EigenMelding => ({
  id,
  van: 'woningbrand',
  titel: 'Brand in een kapsalon',
  opening: 'De kapsalon staat in brand!',
  antw: {
    gebeurd: 'Een föhn vloog in brand, en nu staat alles in de fik.',
    binnen: 'Nee, iedereen is buiten.',
    gas: '',
  },
  nodig: [
    ['TS', 1],
    ['NH', 1],
    ['AMB', 1],
  ],
  later: null,
  pat: [{ wat: 'Rook ingeademd', afd: 'SEH', kleur: 2, mee: true }],
  loon: 5000,
  ...x,
});
afterEach(() => {
  gebruikEigen(undefined);
  zetRegels(null);
  gebruik();
});

describe('eigen meldingen', () => {
  it('een nieuwe melding neemt over wat je niet invult, en loopt goed af', () => {
    const e = goed(nieuw()),
      m = maakMelding(e);
    expect(m).toMatchObject({ id, van: 'woningbrand', opening: 'De kapsalon staat in brand!', prio: 1, loon: 5000 });
    expect(m.antw.gas).toBeUndefined();
    expect(m.antw.adres).toContain('{adres}');
    expect(m.later).toBeUndefined();
    expect(m.dubbel).toBeUndefined();
    expect(m.nodig).toEqual([
      { rol: ['TS'], n: 1 },
      { rol: ['NH', 'VK'], n: 1 },
      { rol: ['AMB'], n: 1 },
    ]);
    const p = proefMelding(e);
    expect(p, JSON.stringify(p)).toMatchObject({ cijfer: expect.any(Number) });
    expect((p as { cijfer: number }).cijfer).toBeGreaterThanOrEqual(7.5);
    expect(MELDINGEN).toHaveLength(VASTE.length);
  });
  // In vier delen, zodat elk deel ruim binnen de tijd blijft.
  it.each([0, 1, 2, 3])(
    'elke gewone melding is ook als kopie te spelen, deel %i',
    (deel) => {
      const l = VASTE.filter(
        (m) => !m.rit && !m.geen && !m.cel && !m.buiten && !m.lijn && !m.feest && !m.jacht && !m.lastig,
      );
      for (const v of l.filter((_, n) => n % 4 === deel)) {
        const p = proefMelding(goed({ id, van: v.id, titel: `Kopie van ${v.id}` }));
        expect('fout' in p ? p.fout : p.cijfer, `${v.id} ${JSON.stringify(p)}`).toBeGreaterThanOrEqual(7.5);
      }
    },
    150_000,
  );
  it('aanpassen verandert alleen wat anders is, en uitzetten houdt hem uit het rooster', () => {
    const e = goed({
      id: 'hart',
      van: 'hart',
      opening: 'Mijn vrouw heeft pijn op de borst, kom snel!',
      prio: melding('hart').prio,
      loon: 9000,
    });
    expect(e).toEqual({ id: 'hart', van: 'hart', opening: 'Mijn vrouw heeft pijn op de borst, kom snel!', loon: 9000 });
    gebruikEigen([e]);
    expect(melding('hart').opening).toBe(e.opening);
    expect(melding('hart').antw).toEqual(VASTE.find((m) => m.id === 'hart')!.antw);
    expect(salaris('hart', 7.5)).toBe(9000);
    expect(overzicht().find((m) => m.id === 'hart')!.vol).toBe(9000);
    const uit = goed({ id: 'hart', van: 'hart', uit: true });
    const s = nieuwSpel({ duur: 7200, drukte: 'druk', eigen: [uit] }, 4);
    for (let t = 0; t < 7000; t++) stap(s, 1, R);
    expect(Object.values(s.zaken).some((z) => z.m === 'hart')).toBe(false);
    expect(Object.keys(s.zaken).length).toBeGreaterThan(10);
  });
  it('komt vanzelf in een dienst, en die blijft heel als het beheer hem weghaalt', () => {
    const s = nieuwSpel({ duur: 1e8, drukte: 'normaal', eigen: [goed(nieuw())] }, 3);
    s.rooster = [{ t: 1, m: id, w: 60 }];
    s.gepland = 1e9;
    stap(s, 2, R);
    const z = Object.values(s.zaken)[0];
    expect(z.m).toBe(id);
    doe(s, { d: 'eigen', l: [] }, R);
    expect(s.eigen).toHaveLength(1);
    expect(zaakVan(s, z.id).m.opening).toBe('De kapsalon staat in brand!');
    z.klaar = true;
    for (const q of Object.values(s.zaken)) q.klaar = true;
    s.rooster = [];
    doe(s, { d: 'eigen', l: [] }, R);
    expect(s.eigen).toBeUndefined();
  });
  it('een dienst na verversen of van een ander toestel klopt nog', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal', eigen: [goed(nieuw())] }, 3),
      k = JSON.parse(JSON.stringify(s));
    expect(betrouwbaar(k)).toBe(true);
    k.eigen[0].opening = 'x';
    expect(betrouwbaar({ ...k, eigen: [{ ...k.eigen[0] }] })).toBe(false);
    expect(betrouwbaar({ ...k, eigen: 'nee' })).toBe(false);
  });
  it('metLopend houdt de oude tekst van wat nog loopt', () => {
    const oud = [goed(nieuw())],
      l = [goed(nieuw({ opening: 'Nu heel anders, echt waar!' }))];
    expect(metLopend(oud, l, new Set([id]))).toEqual(oud);
    expect(metLopend(oud, l, new Set())).toEqual(l);
  });
  it.each([
    [{ van: 'x' }, 'van welke'],
    [{ id: 'fout' }, 'nummer'],
    [{ van: 'ontslag' }, 'geen nieuwe'],
    [{ titel: '' }, 'naam'],
    [{ antw: { adres: 'Hier' } }, '{adres}'],
    [{ antw: { gebeurd: '' } }, 'gebeurd'],
    [{ opening: 'Hallo {geheim} daar' }, 'haken'],
    [{ nodig: [] }, 'voertuig'],
    [{ nodig: [['XX', 1]] }, 'voertuig'],
    [{ nodig: [['TS', 9]] }, 'voertuig'],
    [{ prio: 4 }, 'prioriteit'],
    [{ binnen: 5 }, 'streeftijd'],
    [{ loon: -1 }, 'salaris'],
    [{ soort: 'pech' }, 'soort'],
    [{ nodig: [['TS', 1]] }, 'ambulance'],
    [{ pat: [{ wat: 'Pijn', afd: 'ZZ', kleur: 1 }] }, 'afdeling'],
  ] as [Record<string, unknown>, string][])('weigert %j', (x, t) => {
    const e = keurEigen({ ...nieuw(), ...x });
    expect('fout' in e ? e.fout : '').toContain(t);
  });
  it('in de regels: maken, aanpassen, teruggaan en weghalen', () => {
    let r = zet(STANDAARDREGELS, { d: 'melding', melding: nieuw() });
    expect(r.eigen).toHaveLength(1);
    expect(r.v).toBe(1);
    expect(fout(r, { d: 'melding', melding: nieuw() })).toContain('niets veranderd');
    r = zet(r, { d: 'melding', melding: { id: 'hart', van: 'hart', uit: true } });
    expect(r.eigen).toHaveLength(2);
    r = zet(r, { d: 'melding', melding: { id: 'hart', van: 'hart' } });
    expect(r.eigen).toHaveLength(1);
    const g = zet(r, { d: 'actie', actie: { soort: 'ramp', naam: 'Kapsalon', van: T, tot: T + UUR, x: 200, m: id } });
    expect(g.acties).toHaveLength(1);
    const w = zet(g, { d: 'meldingweg', id });
    expect(w.eigen).toBeUndefined();
    expect(w.acties).toHaveLength(0);
    expect(fout(w, { d: 'meldingweg', id })).toBeTruthy();
    expect(fout(w, { d: 'melding', melding: null })).toBeTruthy();
    expect(openbaar(r, T).eigen).toHaveLength(1);
  });
});
describe('evenementen', () => {
  const ev = (x: Partial<Evenement> = {}): Record<string, unknown> => ({
    naam: 'Stormavond',
    tekst: 'Er komt storm aan.',
    van: T + 24 * UUR,
    tot: T + 28 * UUR,
    weer: 'storm',
    druk: 200,
    loon: 150,
    vooraf: 12,
    push: true,
    ...x,
  });
  it('wordt gepland, vooraf bekend en betaalt extra', () => {
    const r = zet(STANDAARDREGELS, { d: 'event', event: ev() }),
      e = r.events![0];
    expect(e).toMatchObject({ naam: 'Stormavond', id: 'nr1' });
    expect(openbaar(r, T).events).toHaveLength(0);
    expect(eventBekend(e, T + 11 * UUR)).toBe(false);
    expect(openbaar(r, T + 13 * UUR).events).toHaveLength(1);
    expect(openbaar(r, T + 29 * UUR).events).toHaveLength(0);
    expect(eventTekst(e)).toBe('Storm, 2 keer zoveel meldingen, 150% salaris');
    zetRegels(r);
    const gewoon = salaris('hart', 7.5, T);
    expect(salaris('hart', 7.5, T + 25 * UUR)).toBe(gewoon * 1.5);
    expect(fout(r, { d: 'event', event: ev({ van: T + 26 * UUR, tot: T + 30 * UUR }) })).toContain('al een evenement');
    expect(zet(r, { d: 'eventweg', id: 'nr1' }).events).toHaveLength(0);
  });
  it.each([
    [{ naam: 'x' }],
    [{ tot: T }],
    [{ van: T, tot: T + 9 * 86400_000 }],
    [{ druk: 900 }],
    [{ loon: 50 }],
    [{ weer: 'orkaan' as never }],
    [{ weer: '' as const, druk: 100, loon: 100 }],
    [{ dienst: 'xx' as never }],
    [{ vooraf: 999 }],
  ])('weigert %j', (x) => {
    expect(keurEvent(ev(x), 'a', T)).toHaveProperty('fout');
  });
  it('maakt de dienst drukker en zet het weer, ook als de speler het weer uitzette', () => {
    gebruik();
    const s = nieuwSpel({ duur: 1e8, drukte: 'normaal', opties: { weer: false } }, 6),
      e = keurEvent(ev(), 'a', T) as Evenement,
      n = s.rooster.length;
    doe(s, { d: 'event', e: voorDienst(e) }, R);
    expect(s.event?.naam).toBe('Stormavond');
    expect(s.rooster.length).toBeGreaterThan(n * 1.3);
    doe(s, { d: 'weer', w: eventWeer('storm', 5.9) }, R);
    expect(s.weer?.soort).toBe('storm');
    expect(betrouwbaar(JSON.parse(JSON.stringify(s)))).toBe(true);
    doe(s, { d: 'event', e: null }, R);
    expect(s.event).toBeUndefined();
    doe(s, { d: 'weer', w: null }, R);
    expect(s.weer).toBeUndefined();
    for (const w of ['storm', 'regen', 'mist', 'glad', 'droog'] as const) {
      doe(s, { d: 'event', e: { ...voorDienst(e), weer: w } }, R);
      doe(s, { d: 'weer', w: eventWeer(w) }, R);
      expect(s.weer?.soort).toBe(w);
    }
    expect(keurEventNu({ id: 'a', naam: '<b>', druk: 200, weer: '' })).toMatchObject({ naam: 'b' });
    expect(keurEventNu({ id: 'a', naam: 'x', druk: 9999, weer: '' })).toBeNull();
  });
});
