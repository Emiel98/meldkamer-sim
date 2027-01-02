import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type Fout, keurFout, keurVersie, telFout, verseFouten } from '../src/spel/fouten';

const DAG = 86400_000;
describe('fouten op het scherm', () => {
  it('haalt weg wat van een speler kan zijn', () => {
    const f = keurFout({
      tekst: 'Kan "Jan uit Elst" niet lezen op https://x.nl/a?b=c 0612345678 a@b.nl',
      versie: 'aB-1',
    });
    expect(f).toEqual({ tekst: 'Kan (tekst) niet lezen op (adres) (getal) (adres)', versie: 'aB-1' });
  });
  it('weigert rommel en houdt het kort', () => {
    for (const x of [null, 3, {}, { tekst: 4 }, { tekst: ' ' }]) expect(keurFout(x)).toBeNull();
    expect(keurFout({ tekst: 'x '.repeat(900), versie: '<b>' })).toMatchObject({ versie: 'onbekend' });
    expect(keurFout({ tekst: 'x '.repeat(900) })!.tekst.length).toBeLessThanOrEqual(200);
  });
  it('telt dezelfde fout op, de laatste bovenaan, en bewaart er niet te veel', () => {
    let l: Fout[] = [];
    for (let i = 0; i < 80; i++) l = telFout(l, { tekst: `Fout ${i}`, versie: 'a' }, i);
    l = telFout(l, { tekst: 'Fout 40', versie: 'b' }, 100);
    expect(l).toHaveLength(60);
    expect(l[0]).toEqual({ tekst: 'Fout 40', versie: 'b', n: 2, eerst: 40, laatst: 100 });
  });
  it('na dertig dagen is een fout weg', () => {
    const l = telFout([], { tekst: 'Oud', versie: 'a' }, 0);
    expect(verseFouten(l, 29 * DAG)).toHaveLength(1);
    expect(verseFouten(l, 31 * DAG)).toHaveLength(0);
  });
  it('alleen staging heet de testomgeving', () => {
    const w = JSON.parse(readFileSync('wrangler.jsonc', 'utf8')) as {
      vars?: object;
      env: { staging: { vars: { OMGEVING: string } } };
    };
    expect(w.vars).toBeUndefined();
    expect(w.env.staging.vars.OMGEVING).toBe('test');
    expect(keurVersie({ commit: 'abc1234', tak: 'staging', op: 1 })).toBeTruthy();
    expect(keurVersie('<html>')).toBeNull();
  });
});
