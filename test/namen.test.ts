import { afterEach, describe, expect, it } from 'vitest';
import { HANG } from '../src/spel/aanhanger';
import { ROL, ROLVRAAG } from '../src/spel/eenheden';
import { instellingen, wijzigingen } from '../src/spel/instellingen';
import { GEWOON, wagenNaam } from '../src/spel/korps';
import { breekbaar, fotoSoort, isFotoId, keurNamen, klein, NAAMSLEUTELS, naamVan, VASTENAAM } from '../src/spel/namen';
import { NL } from '../src/spel/nederland';
import { PLUSVELDEN } from '../src/spel/plus';
import { doeRegels, STANDAARDREGELS, zetRegels, type RegelActie, type Regels } from '../src/spel/regels';
import { zoekWijzer } from '../src/ui/beheer-wijzer';
import { zonderWit } from '../src/spel/zonderwit';

afterEach(() => zetRegels(null));
const uit = (r: Regels, a: RegelActie) => doeRegels(r, a, NL, GEWOON, 1e12, 'x'),
  doe = (r: Regels, a: RegelActie): Regels => {
    const u = uit(r, a);
    if ('fout' in u) throw new Error(u.fout);
    return u.r;
  },
  fout = (r: Regels, a: RegelActie): string => {
    const u = uit(r, a);
    return 'fout' in u ? u.fout : '';
  },
  naam = (namen: Record<string, unknown>): RegelActie => ({ d: 'plus', plus: {}, namen });
const ID = 'a'.repeat(24);

describe('namen van voertuigen', () => {
  it('geldt overal, en gaat ook weer helemaal terug', () => {
    const r = doe(STANDAARDREGELS, naam({ NH: 'Politieauto', PB: 'Grote SIV', hangDA: 'Pomp' }));
    expect(r.namen).toEqual({ NH: 'Politieauto', PB: 'Grote SIV', hangDA: 'Pomp' });
    zetRegels(r);
    expect(ROL.NH).toBe('Politieauto');
    expect(wagenNaam({ rol: 'NH', type: 'PB' })).toBe('Grote SIV');
    expect(HANG.DA.naam).toBe('Pomp');
    expect(ROLVRAAG.NH).toBe('een politieauto');
    expect(PLUSVELDEN.ploegNH.naam).toMatch(/^Politieauto: /);
    expect(PLUSVELDEN.PBAan.naam).toBe('Grote SIV te koop');
    expect(zoekWijzer('politieauto', () => true)[0].naam).toMatch(/politieauto/i);
    zetRegels(null);
    for (const k of NAAMSLEUTELS) expect(naamVan(k)).toBe(VASTENAAM[k]);
    expect(ROLVRAAG.NH).toBe('politie');
    expect(PLUSVELDEN.ploegNH.naam).toMatch(/^Noodhulp: /);
  });
  it('weigert een naam die niet kan', () => {
    for (const t of ['x', 'a'.repeat(33), '<b>auto</b>', '123', '-auto', 'auto\u202e'])
      expect(fout(STANDAARDREGELS, naam({ NH: t })), t).not.toBe('');
    expect(fout(STANDAARDREGELS, naam({ NH: 'ambulance' }))).toContain('Twee voertuigen');
    expect(fout(STANDAARDREGELS, naam({ XX: 'Auto' }))).not.toBe('');
    expect(fout(STANDAARDREGELS, naam({ NH: 'Noodhulp' }))).toBe('Er is niets veranderd.');
    // Twee namen omwisselen kan wel, als het in één keer gaat.
    expect(keurNamen({}, { NH: 'Verkeer', VK: 'Noodhulp' })).toEqual({ namen: { NH: 'Verkeer', VK: 'Noodhulp' } });
  });
  it('leeg is terug naar de standaard, en staat bij alle instellingen', () => {
    const r = doe(STANDAARDREGELS, naam({ NH: 'Politieauto' }));
    expect(wijzigingen(STANDAARDREGELS, r, GEWOON)).toEqual([
      { naam: 'Naam: Noodhulp', oud: 'Noodhulp', nu: 'Politieauto' },
    ]);
    expect(doe(r, naam({ NH: ' ' })).namen).toBeUndefined();
    expect(
      instellingen(r, GEWOON)
        .filter((x) => x.anders)
        .map((x) => x.id),
    ).toEqual(['namen.NH']);
    expect(doe(r, { d: 'gewoon', id: 'namen.NH' }).namen).toBeUndefined();
    expect(doe(r, { d: 'gewoon', id: 'alles' }).namen).toBeUndefined();
    // De standaardnaam kan bezet zijn door een ander voertuig.
    const wissel = doe(STANDAARDREGELS, naam({ NH: 'Verkeer', VK: 'Noodhulp' }));
    expect(fout(wissel, { d: 'gewoon', id: 'namen.NH' })).toContain('Twee voertuigen');
  });
  it('houdt een afkorting in hoofdletters', () => {
    expect(klein('Snelle SIV')).toBe('snelle SIV');
    expect(klein('Officier van dienst')).toBe('officier van dienst');
  });
});
describe('eigen foto van een voertuig', () => {
  it('bewaart alleen een nummer, en gaat terug naar de tekening', () => {
    const r = doe(STANDAARDREGELS, { d: 'foto', w: 'NH', foto: ID });
    expect(r.fotos).toEqual({ NH: ID });
    expect(doe(r, { d: 'foto', w: 'NH', foto: '' }).fotos).toBeUndefined();
    expect(doe(r, { d: 'gewoon', id: 'fotos.NH' }).fotos).toBeUndefined();
    expect(wijzigingen(r, { ...r, fotos: { NH: 'b'.repeat(24) } }, GEWOON)[0].nu).toBe('andere foto');
    for (const foto of ['../x', 'https://x.nl/a.png', 5, null])
      expect(fout(r, { d: 'foto', w: 'NH', foto })).not.toBe('');
    expect(fout(r, { d: 'foto', w: 'toString', foto: ID })).not.toBe('');
    expect(isFotoId(ID)).toBe(true);
  });
  it('neemt alleen echte foto’s aan, nooit een svg', () => {
    const b = (t: string): Uint8Array => Uint8Array.from(t, (c) => c.charCodeAt(0));
    expect(fotoSoort(b('\x89PNG\r\n\x1a\n...'))).toBe('image/png');
    expect(fotoSoort(b('RIFF1234WEBP'))).toBe('image/webp');
    expect(fotoSoort(b('\xff\xd8\xff\xe0'))).toBe('image/jpeg');
    for (const t of ['<svg xmlns="x">', '<html>', '', 'RIFF1234WAVE']) expect(fotoSoort(b(t))).toBe('');
  });
  it('haalt wit weg vanaf de rand, en laat wit op het voertuig staan', () => {
    // Vijf bij vijf: wit, met een zwarte ring en een wit midden.
    const p = new Uint8ClampedArray(100).fill(255);
    for (const i of [6, 7, 8, 11, 13, 16, 17, 18]) p.set([0, 0, 0], i * 4);
    zonderWit(p, 5, 5);
    expect(p[3]).toBe(0);
    expect(p[6 * 4 + 3]).toBe(255);
    expect(p[12 * 4 + 3]).toBe(255);
  });
});

describe('lange namen', () => {
  it('mogen afbreken voor het laatste deel, en verder verandert er niets', () => {
    expect(breekbaar('Hulpverleningsvoertuig')).toBe('Hulpverlenings\u00advoertuig');
    expect(breekbaar('Adembeschermingsvoertuig')).toBe('Adem\u00adbeschermings\u00advoertuig');
    expect(breekbaar('Waterongevallenvoertuig')).toBe('Waterongevallen\u00advoertuig');
    for (const n of ['Tankautospuit terrein', 'Ambulancebus', 'Zorgambulance', 'Rapid responder (motor)'])
      expect(breekbaar(n)).toBe(n);
  });
});
