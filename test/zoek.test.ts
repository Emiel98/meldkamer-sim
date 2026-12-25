import { describe, expect, it } from 'vitest';
import { SOORTEN, type SoortId } from '../src/spel/meldingen';
import { fouten, zoekSoort } from '../src/spel/zoek';
describe('een soort zoeken door te typen', () => {
  it('zonder tekst of met onzin komt er niets, en nooit de hele lijst', () => { expect(zoekSoort('')).toEqual([]); expect(zoekSoort('  ')).toEqual([]); expect(zoekSoort('xyzq')).toEqual([]); for (const l of 'abcdefghijklmnopqrstuvwxyz') expect(zoekSoort(l).length).toBeLessThanOrEqual(6); });
  it('elke soort vind je met zijn eigen naam, bovenaan', () => { for (const [k, x] of Object.entries(SOORTEN)) expect(zoekSoort(x.naam)[0], x.naam).toBe(k as SoortId); });
  it('elke soort vind je ook met een tikfout in het langste woord', () => { for (const [k, x] of Object.entries(SOORTEN)) { const w = x.naam.split(/[ ,]+/).sort((a, b) => b.length - a.length)[0]; if (w.length < 6) continue; const m = Math.floor(w.length / 2); for (const t of [w.slice(0, m) + w[m + 1] + w[m] + w.slice(m + 2), w.slice(0, m) + w.slice(m + 1), w.slice(0, m) + 'x' + w.slice(m + 1)]) expect(zoekSoort(x.naam.replace(w, t)), `${x.naam}: ${t}`).toContain(k); } });
  it.each([['brnad', 'brandwoning'], ['inbark', 'inbraak'], ['renaimatie', 'reanimatie'], ['schorsteen', 'schoorsteen'], ['spokrijder', 'spook'], ['winkeldeif', 'diefstal'], ['bevaling', 'bevalling'], ['huislijk geweld', 'huiselijk']])('%s begrijpt hij toch', (t, k) => { expect(zoekSoort(t)[0]).toBe(k); });
  it.each([['hartaanval', 'hart'], ['mes', 'steek'], ['ongeluk', 'verkeer'], ['auto in brand', 'brandauto'], ['kind kwijt', 'kindkwijt'], ['koe', 'dierlos'], ['mountainbiker', 'bosongeval'], ['stroomstoring', 'stroom']])('%s staat niet in de naam, maar hij snapt het', (t, k) => { expect(zoekSoort(t)).toContain(k); });
  it('telt tikfouten goed', () => { expect(fouten('brnad', 'brand', 2)).toBe(1); expect(fouten('inbrk', 'inbraak', 2)).toBe(1); expect(fouten('water', 'water', 1)).toBe(0); expect(fouten('kat', 'hond', 1)).toBe(2); expect(fouten('kat', 'katten', 1, true)).toBe(2); });
});
