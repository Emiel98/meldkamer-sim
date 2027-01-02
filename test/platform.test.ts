import { afterEach, describe, expect, it } from 'vitest';
import {
  bemanning,
  doeKorps,
  kanHang,
  reisMin,
  schoolVoor,
  werkBij,
  type Korps,
  type KorpsActie,
} from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import type { PlusRegels } from '../src/spel/plus';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';

const T = Date.UTC(2026, 11, 1, 12);
const zet = (plus: Partial<PlusRegels>): void => zetRegels({ ...STANDAARDREGELS, plus });
afterEach(() => zetRegels(null));
const uit = (k: Korps | null, a: KorpsActie, nu = T) => doeKorps(k, a, NL, nu, 5),
  doe = (k: Korps | null, a: KorpsActie, nu = T): Korps => {
    const u = uit(k, a, nu);
    if ('fout' in u) throw new Error(u.fout);
    return u.k!;
  },
  fout = (k: Korps, a: KorpsActie): string => {
    const u = uit(k, a);
    return 'fout' in u ? u.fout : '';
  };
const bureaus = NL.post.filter((x) => x.soort === 'po' && NL.mk[0].regios.includes(x.regio));
function korps(): Korps {
  const p = NL.plaats.find((x) => NL.mk[0].regios.includes(x.regio))!,
    een = (d: string) => NL.post.find((x) => x.soort === d && NL.mk[0].regios.includes(x.regio))!.id;
  const k = doe(null, { d: 'begin', mk: 0, plaats: p.nr, posten: [een('po'), een('br'), een('am')] });
  return doe({ ...doe(k, { d: 'snel' }), geld: 1_000_000 }, { d: 'post', id: bureaus[5].id });
}

describe('helikopterplatform', () => {
  it('is nodig om een politiehelikopter te kopen of te verplaatsen', () => {
    let k = korps();
    const [een, twee] = [bureaus[0].id, bureaus[5].id],
      koop: KorpsActie = { d: 'wagen', rol: 'HEP', post: een };
    expect(fout(k, koop)).toContain('helikopterplatform');
    const geld = k.geld;
    k = doe(k, { d: 'platform', id: een });
    expect(k.geld).toBe(geld - 25_000);
    expect(fout(k, { d: 'platform', id: een })).toContain('al een');
    expect(fout(k, { d: 'platform', id: k.posten.find((x) => NL.opPost.get(x)!.soort === 'am')! })).toContain(
      'politiebureau of kazerne',
    );
    // Een kazerne kan er een krijgen voor de blushelikopter.
    const br = k.posten.find((x) => NL.opPost.get(x)!.soort === 'br')!;
    expect(fout(k, { d: 'platform', id: br })).toBe('');
    zet({ BLAan: 0 });
    expect(fout(k, { d: 'platform', id: br })).toContain('Kies een');
    zet({});
    k = doe(k, koop);
    const w = k.wagens.find((x) => x.rol === 'HEP')!;
    expect(fout(k, { d: 'zet', wat: 'wagen', id: w.id, post: twee })).toContain('helikopterplatform');
    // Wie er al een had zonder platform, houdt hem.
    const { platform: _, ...oud } = k;
    expect(werkBij(oud, T + 1000).wagens.some((x) => x.rol === 'HEP')).toBe(true);
    zet({ platformAan: 0 });
    expect(fout(korps(), koop)).toBe('');
  });
});

describe('naar een andere post', () => {
  it('duurt zo lang als de rit, en daarna is het voertuig weer inzetbaar', () => {
    const k = korps(),
      w = k.wagens.find((x) => bemanning(k).get(x.id)!.mist === '' && x.post === bureaus[0].id)!,
      ploeg = bemanning(k)
        .get(w.id)!
        .mensen.map((m) => m.id),
      u = doe(k, { d: 'zet', wat: 'wagen', id: w.id, post: bureaus[5].id }),
      nu = u.wagens.find((x) => x.id === w.id)!;
    expect(nu.reis!.klaar - T).toBe(reisMin(w, bureaus[0].ll, bureaus[5].ll) * 60_000);
    expect(bemanning(u).get(w.id)!.mist).toContain('Rijdt naar');
    expect(fout(u, { d: 'zet', wat: 'wagen', id: w.id, post: bureaus[0].id })).toContain('onderweg');
    const na = werkBij(u, nu.reis!.klaar);
    expect(
      bemanning(na)
        .get(w.id)!
        .mensen.map((m) => m.id)
        .sort(),
    ).toEqual(ploeg.sort());
    zet({ verhuisAan: 0 });
    expect(
      doe(k, { d: 'zet', wat: 'wagen', id: w.id, post: bureaus[5].id }).wagens.find((x) => x.id === w.id)!.reis,
    ).toBeUndefined();
  });
  it('gaat sneller door de lucht, en nooit langer dan het beheer wil', () => {
    const [a, b] = [NL.post[0].ll, NL.post[NL.post.length - 1].ll];
    zet({ verhuisMax: 1440 });
    expect(reisMin({ rol: 'HEP' }, a, b)).toBeLessThan(reisMin({ rol: 'NH' }, a, b));
    zet({ verhuisMax: 5 });
    expect(reisMin({ rol: 'NH' }, a, b)).toBeLessThanOrEqual(5);
  });
});

describe('opleidingscentrum kiezen', () => {
  it('koop je waar je wilt, en anders wordt het de dichtstbijzijnde', () => {
    const k = korps(),
      dicht = schoolVoor(k, NL, 'po'),
      ver = NL.school.find((s) => s.d === 'po' && s !== dicht)!;
    expect(schoolVoor(doe(k, { d: 'school', dienst: 'po', plek: ver.naam }), NL, 'po')).toBe(ver);
    expect(schoolVoor(doe(k, { d: 'school', dienst: 'po' }), NL, 'po')).toBe(dicht);
    expect(fout(k, { d: 'school', dienst: 'br', plek: ver.naam })).toContain('van deze dienst');
  });
});

it('de marechaussee heeft geen paardentrailer', () => {
  expect(kanHang({ rol: 'NH' }, 'PA')).toBe(true);
  expect(kanHang({ rol: 'NH', type: 'KS' }, 'PA')).toBe(false);
});
