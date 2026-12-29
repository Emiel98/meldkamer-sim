import { afterEach, describe, expect, it } from 'vitest';
import { afstandM } from '../src/spel/gebied';
import { gebruik, STANDAARD, type Kamer } from '../src/spel/kamer';
import { KAZERNES, KMARPLEKKEN } from '../src/spel/kmar';
import { KMKAMER } from '../src/spel/kmproef';
import { kmPlekken, type Korps } from '../src/spel/korps';
import { isKm, melding, MELDINGEN, SOORTEN, soortHier, VERS, waarVan, type SoortId } from '../src/spel/meldingen';
import { NL } from '../src/spel/nederland';
import { STANDAARDPLUS, type PlusRegels } from '../src/spel/plus';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { schat } from '../src/spel/route';
import { nieuwSpel, past, stap, type Spel } from '../src/spel/sim';
import { isKmar } from '../src/spel/uitvoering';

const KM = MELDINGEN.filter(isKm),
  zet = (plus: Partial<PlusRegels>): void => zetRegels({ ...STANDAARDREGELS, plus }),
  zonderAuto: Kamer = { ...KMKAMER, eenheden: KMKAMER.eenheden.filter((e) => !isKmar(e)) },
  zonderKazerne: Kamer = { ...KMKAMER, plekken: KMKAMER.plekken.map((p) => ({ ...p, kmar: undefined })) };
afterEach(() => {
  zetRegels(null);
  gebruik();
});
/** Alles wat er in een drukke dienst binnenkomt, zonder dat iemand iets doet. */
const dienst = (kamer: Kamer | undefined, zaad = 5): string[] => {
  const s: Spel = nieuwSpel({ duur: 7200, drukte: 'druk', opties: { weer: false }, ...(kamer ? { kamer } : {}) }, zaad);
  for (let t = 0; t < 5000; t++) stap(s, 1, (a, b) => schat(a, b));
  return Object.values(s.zaken).map((z) => z.m);
};

describe('meldingen voor de marechaussee', () => {
  it('zijn er tweehonderd, verdeeld over waar de marechaussee werkt', () => {
    expect(KM).toHaveLength(200);
    const per: Record<string, number> = {};
    for (const m of KM) {
      const g = m.terrein ?? (m.soort[0] === 'kmpapier' ? 'papier' : 'bijstand');
      per[g] = (per[g] ?? 0) + 1;
    }
    expect(per).toEqual({
      luchthaven: 45,
      grens: 35,
      defensie: 30,
      haven: 12,
      trein: 13,
      papier: 15,
      bewaking: 25,
      bijstand: 25,
    });
    expect(new Set(KM.map((m) => m.opening)).size).toBe(200);
  });
  it('kunnen allemaal erger worden, en dan is er ook iets anders nodig dan de marechaussee', () => {
    for (const m of KM) {
      expect(m.erger?.length, m.id).toBeGreaterThan(0);
      for (const e of m.erger!)
        expect(
          e.nodig.some((x) => !x.rol.includes('KM')),
          m.id,
        ).toBe(true);
    }
  });
  it('komen alleen bij wie een kazerne én een eigen voertuig heeft', () => {
    gebruik(KMKAMER);
    for (const m of KM) expect(past(m), m.id).toBe(true);
    for (const kamer of [STANDAARD, zonderAuto, zonderKazerne]) {
      gebruik(kamer);
      for (const m of KM) expect(past(m), m.id).toBe(false);
    }
    // De soorten staan ook alleen bij een kazerne op het scherm.
    const soorten = (Object.keys(SOORTEN) as SoortId[]).filter((k) => k.startsWith('km'));
    expect(soorten).toHaveLength(10);
    expect(soorten.some(soortHier)).toBe(false);
    gebruik(KMKAMER);
    expect(soorten.every(soortHier)).toBe(true);
  });
  it('gebeuren op de goede plek, en anders niet', () => {
    gebruik(KMKAMER);
    for (const m of KM.filter((x) => x.terrein))
      for (let w = VERS; w < VERS + 30; w += 7)
        expect(KMKAMER.plekken.find((p) => p.id === waarVan(m, w).plek)?.aard, m.id).toBe(m.terrein);
    gebruik({ ...KMKAMER, plekken: KMKAMER.plekken.filter((p) => p.aard !== 'luchthaven') });
    expect(past(melding('kmkofferhal'))).toBe(false);
    expect(past(melding('kmkoelwagen'))).toBe(true);
  });
  it('komen zo vaak als het beheer wil', () => {
    const deel = (l: string[]): number => l.filter((x) => isKm(melding(x))).length / l.length,
      alle = (): string[] => [1, 2, 3].flatMap((z) => dienst(KMKAMER, z));
    zet({ kmKans: 0 });
    expect(deel(alle())).toBe(0);
    zet({ kmKans: 100, kmMeld: 0 });
    expect(deel(alle())).toBe(0);
    zet({ kmKans: 100 });
    const veel = deel(alle());
    zetRegels(null);
    const gewoon = deel(alle());
    expect(gewoon).toBeGreaterThan(0);
    expect(veel).toBeGreaterThan(gewoon);
  }, 60_000);
  it('veranderen niets voor wie geen kazerne heeft', () => {
    zet({ kmMeld: 0 });
    const was = dienst(undefined);
    zet({ kmKans: 100 });
    expect(dienst(undefined)).toEqual(was);
    expect(was.length).toBeGreaterThan(5);
  });
});

describe('plekken voor de marechaussee', () => {
  const korps = (posten: string[]): Korps => ({ posten, mk: 1 }) as unknown as Korps;
  it('elke kazerne heeft er genoeg, binnen de afstand van het beheer', () => {
    const ver = STANDAARDPLUS.kmVer,
      hooguit = STANDAARDPLUS.kmPlekken;
    let samen = 0;
    for (const k of KAZERNES) {
      const l = kmPlekken(korps([k.id]), NL);
      expect(l.length, k.naam).toBeGreaterThan(0);
      samen += l.length;
      for (const p of l) expect(afstandM(p.ll, k.ll) / 1000, `${k.naam} ${p.straat}`).toBeLessThanOrEqual(ver);
      for (const a of new Set(l.map((p) => p.aard)))
        expect(l.filter((p) => p.aard === a).length).toBeLessThanOrEqual(hooguit);
      // Het nummer hoort bij de plek, dus de lijst mag alleen achteraan groeien.
      for (const p of l) expect(KMARPLEKKEN[Number(p.id.slice(4))].naam).toBe(p.straat);
    }
    expect(samen / KAZERNES.length).toBeGreaterThan(4);
  });
  it('zonder kazerne zijn er geen, en het beheer stelt de afstand in', () => {
    expect(kmPlekken(korps([]), NL)).toEqual([]);
    const k = korps(['km-schiphol']),
      gewoon = kmPlekken(k, NL).length;
    zet({ kmVer: 5 });
    expect(kmPlekken(k, NL).length).toBeLessThan(gewoon);
  });
});
