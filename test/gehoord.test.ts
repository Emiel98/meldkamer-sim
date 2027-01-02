import { describe, expect, it } from 'vitest';
import { bekendeInfo } from '../src/spel/sim/gehoord';
import { beoordeel } from '../src/spel/sim/cijfer';
import { adresKeuzes, antwoordOp } from '../src/spel/sim/gesprek';
import { VERS } from '../src/spel/meldingen';
import { doe, nieuwSpel, stap, zaakVan } from '../src/spel/sim';

const R = () => null;
function melding() {
  const s = nieuwSpel({ duur: 7200, drukte: 'rustig' }, 7);
  s.rooster = [{ t: 1, m: 'matrixbord', w: VERS + 1 }];
  s.gepland = 1e9;
  for (let i = 0; i < 4; i++) stap(s, 1, R);
  const g = s.gesprekken[0];
  doe(s, { d: 'neemop', id: g.id }, R);
  return { s, g, w: zaakVan(s, g.zaak).w };
}
describe('informatie die de melder al gegeven heeft', () => {
  it('de adresvraag geeft ook de hectometerpaal, zonder extra vraag of straf', () => {
    const { s, g, w } = melding();
    expect(w.nr).toMatch(/\d+[,.]\d+/);
    expect(bekendeInfo(s, g).has('paal')).toBe(false);
    doe(s, { d: 'vraag', id: 'adres' }, R);
    expect(g.gevraagd).not.toContain('paal');
    expect(bekendeInfo(s, g).has('paal')).toBe(true);
    expect(adresKeuzes(s, g).some((k) => k.plek === w.plek && k.nr === w.nr)).toBe(true);
    expect(antwoordOp(s, g, 'paal').tekst).toContain(w.nr);
    const oud = structuredClone(s);
    const gg = oud.gesprekken[0];
    gg.regels = gg.regels.filter((r) => r.w !== 'b' || !r.t.includes(w.nr!));
    expect(bekendeInfo(oud, gg).has('paal')).toBe(false);
    beoordeel(s, g.zaak);
    beoordeel(oud, gg.zaak);
    expect(s.cijfers[0].beter.join(' ')).not.toContain('hectometerpaal');
    expect(s.cijfers[0].beter.join(' ')).toContain('rijbaan vrij');
    expect(oud.cijfers[0].beter.join(' ')).toContain('hectometerpaal');
  });
  it('alleen de melder kan spontaan informatie geven, niet de eigen tekst van de speler', () => {
    const { s, g, w } = melding();
    g.regels.push({ id: 7000, w: 'j', t: `Hectometerpaal ${w.nr}?` });
    expect(bekendeInfo(s, g).has('paal')).toBe(false);
    g.regels.push({ id: 7001, w: 'b', t: `Ja, hectometerpaal ${w.nr}.` });
    expect(bekendeInfo(s, g).has('paal')).toBe(true);
  });
});
