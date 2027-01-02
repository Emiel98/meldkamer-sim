import { afterEach, describe, expect, it } from 'vitest';
import { type Nodigrol, vast } from '../src/spel/eenheden';
import { ERGERBIJ } from '../src/spel/erger-lijst';
import { melding, MELDINGEN, SOORTEN } from '../src/spel/meldingen';
import { doeRegels, STANDAARDERGER, STANDAARDREGELS, zetRegels, type ErgerRegels } from '../src/spel/regels';
import { GEWOON } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { schat, type Routes } from '../src/spel/route';
import { doe, nieuwSpel, stap, tekort, zaakVan, type Incident, type Spel } from '../src/spel/sim';
import { samen } from '../src/spel/sim/kiezen';
import { patientenBij } from '../src/spel/zorg';
import { goedeSpeler, type Speler } from './hulp-spel';

const R: Routes = (a, b) => schat(a, b);
const loop = (s: Spel, t: number, tot?: () => boolean): void => {
  for (let k = 0; k < t && !tot?.(); k++) stap(s, 1, R);
};
const zet = (x: Partial<ErgerRegels>): void => zetRegels({ ...STANDAARDREGELS, erger: { ...STANDAARDERGER, ...x } });
afterEach(() => zetRegels(null));
const speel = (id: string, o: Speler = {}): { s: Spel; i: Incident } => goedeSpeler(id, R, o);
const MET = MELDINGEN.filter((m) => m.erger);

describe('een melding die erger wordt', { timeout: 120_000 }, () => {
  it('elke stap past bij wat een meldkamer kan sturen', () => {
    for (const id of Object.keys(ERGERBIJ)) expect(melding(id).erger, id).toBeTruthy();
    expect(MET.length).toBeGreaterThan(15);
    const rollen = new Set<string>(Object.values(SOORTEN).flatMap((x) => x.inzet.map(([r]) => r)));
    for (const m of MET) {
      expect(m.geen ?? m.buiten ?? m.rit ?? m.groot, m.id).toBeUndefined();
      expect(m.erger!.length).toBeLessThan(4);
      for (const e of m.erger!) {
        expect(e.tekst, m.id).toMatch(/[.!]$/);
        expect(e.nodig.length || e.slechter, m.id).toBeTruthy();
        // Het gewone voorstel is niet genoeg, anders merkt een speler er niets van.
        const inzet = SOORTEN[m.soort[0]].inzet.flatMap(([r, n]) => Array<Nodigrol>(n).fill(r));
        if (e.nodig.length) expect(tekort(e.nodig, inzet), `${m.id} voorstel`).not.toEqual([]);
        for (const x of e.nodig) for (const r of x.rol) expect(rollen.has(r), `${m.id} ${r}`).toBe(true);
        if (e.prio) expect(e.prio, m.id).toBeLessThan(m.prio);
        if (e.slechter) expect(m.vervoer, m.id).toBe(true);
      }
    }
  });
  it('politie telt nooit dubbel, ook als een melding er twee keer anders om vraagt', () => {
    const l = samen([
      { rol: ['NH', 'VK'], n: 2 },
      { rol: ['TS'], n: 1 },
      { rol: ['NH'], n: 4 },
    ]);
    expect(l).toEqual([
      { rol: ['NH', 'VK'], n: 4 },
      { rol: ['TS'], n: 1 },
    ]);
  });
  // In vier delen, zodat elk deel ruim binnen de tijd blijft.
  it.each([0, 1, 2, 3])('wordt het altijd erger, dan is elke melding nog goed uit te spelen, deel %i', (deel) => {
    zet({ kans: 100 });
    for (const m of MET.filter((_, n) => n % 4 === deel)) {
      const { s, i } = speel(m.id);
      expect(i.status, m.id).toBe('gesloten');
      expect(s.zaken[i.zaak].erger?.n, m.id).toBeGreaterThan(0);
      expect(s.cijfers[0].cijfer, `${m.id} ${JSON.stringify(s.cijfers[0])}`).toBeGreaterThanOrEqual(7.5);
    }
  });
  it.each([0, 1, 2, 3])('bij kans 0 blijft het klein als er op tijd hulp is, deel %i', (deel) => {
    zet({ kans: 0 });
    for (const m of MET.filter((_, n) => n % 4 === deel)) {
      const { s, i } = speel(m.id);
      expect(s.zaken[i.zaak].erger?.n ?? 0, m.id).toBe(0);
      expect(s.cijfers[0].cijfer, m.id).toBeGreaterThanOrEqual(7.5);
    }
  });
  it('staat het uit, dan gebeurt er niets', () => {
    zet({ aan: false, kans: 100 });
    const { s, i } = speel('container');
    expect(s.zaken[i.zaak].erger).toBeUndefined();
  });
  it('komt er te lang niemand, dan belt dezelfde beller terug en is het erger', () => {
    zet({ kans: 0 });
    const { s, i } = speel('container', { wacht: melding('container').binnen * 1.6 }),
      z = s.zaken[i.zaak],
      g = s.gesprekken.find((x) => x.weer)!;
    expect(z.erger).toMatchObject({ n: 1, laat: true });
    expect(g.regels.find((r) => r.w === 'b')!.t).toMatch(/^Ik belde net ook al! Het vuur is nu ook bij een schuurtje/);
    expect(s.cijfers).toHaveLength(1);
    expect(s.cijfers[0].beter.join()).toMatch(/te laat genoeg hulp/);
    expect(s.cijfers[0].cijfer).toBeLessThan(8);
    expect(z.gemist).toBe(0);
  });
  it('de eenheid vraagt om hulp en om meer haast, en dat telt mee', () => {
    zet({ kans: 100 });
    const { s } = speel('container'),
      p = s.porto.find((x) => x.soort === 'erger')!;
    expect(p.tekst).toMatch(/schuur ernaast\. Graag .*prioriteit 1\.$/);
    expect(p).toMatchObject({ vraag: true, x: 1 });
    expect(s.cijfers[0].beter.join()).not.toMatch(/prioriteit 1/);
    const lui = speel('container', { geenHaast: true });
    expect(lui.s.cijfers[0].beter.join()).toMatch(/Zet het incident dan op prioriteit 1/);
    expect(lui.s.cijfers[0].cijfer).toBeLessThan(s.cijfers[0].cijfer);
  });
  it('komt de eerste te laat, dan is het altijd erger, ook als de beller niet terugbelt', () => {
    zet({ kans: 0 });
    const l = MET.filter((m) => !m.erger![0].beller).filter((_, k) => k % 6 === 0);
    expect(l.length).toBeGreaterThan(20);
    for (const m of l) {
      const { s, i } = speel(m.id, { wacht: m.binnen * 1.6 });
      expect(s.zaken[i.zaak].erger, m.id).toMatchObject({ laat: true });
      expect(s.zaken[i.zaak].erger!.n, m.id).toBeGreaterThan(0);
    }
  });
  it('wie vooraf genoeg stuurt, voorkomt dat het erger wordt', () => {
    zet({ kans: 100 });
    const { s, i } = speel('container', { extra: ['TS'] });
    expect(i.ingezet.filter((x) => vast(x).rol === 'TS').length).toBeGreaterThan(1);
    expect(s.zaken[i.zaak].erger).toMatchObject({ n: 0, voor: true });
    expect(i.overbodig).toBe(0);
    expect(s.cijfers[0].goed.join()).toMatch(/voordat het erger kon worden/);
  });
  it('ook wie niets meer doet, houdt geen incident dat eeuwig openstaat', () => {
    zet({ kans: 100 });
    // Zijn er meer patiënten dan ambulances, dan blijft er terecht iemand wachten.
    const kan = MET.filter(
      (m) =>
        patientenBij(m).filter((p) => p.mee !== false).length <=
        m.nodig.filter((x) => x.rol.includes('AMB')).reduce((a, x) => a + x.n, 0),
    );
    for (const m of kan.filter((_, k) => k % 3 === 0)) {
      const { s, i } = speel(m.id, { stil: true });
      expect(['afgehandeld', 'gesloten'], `${m.id} ${JSON.stringify(s.zaken[i.zaak].erger)}`).toContain(i.status);
    }
  });
  it('een dienst van voor deze regel gaat gewoon door', () => {
    const s = nieuwSpel({ duur: 7200, drukte: 'normaal' }, 3);
    loop(s, 400);
    const oud = JSON.parse(JSON.stringify(s)) as Spel;
    for (const z of Object.values(oud.zaken)) delete z.erger;
    loop(oud, 600);
    expect(oud.tijd).toBeGreaterThan(900);
    expect(zaakVan(oud, Object.keys(oud.zaken)[0]).m).toBeTruthy();
    doe(oud, { d: 'stil', aan: true }, R);
  });
  it('het beheer stelt het in, met grenzen', () => {
    const regel = (x: object) => doeRegels(STANDAARDREGELS, { d: 'erger', ...x }, NL, GEWOON, 0, 'x');
    const r = regel({ aan: true, kans: '60', laat: '150' });
    expect(r).toMatchObject({
      r: { erger: { aan: true, kans: 60, laat: 150 } },
      wat: expect.stringMatching(/kans 60%/),
    });
    expect(regel({ aan: true, kans: 101, laat: 150 })).toHaveProperty('fout');
    expect(regel({ aan: true, kans: 40, laat: 130 })).toHaveProperty('fout');
  });
});
