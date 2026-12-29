// @vitest-environment happy-dom
import { render } from 'lit-html';
import { afterEach, describe, expect, it } from 'vitest';
import { STANDAARDMUNTEN } from '../src/spel/munten';
import { STANDAARDREGELS, zetRegels } from '../src/spel/regels';
import { nieuws, nieuwvenster } from '../src/ui/opschaal';

const metCredits = (aan: boolean): string => {
  zetRegels({ ...STANDAARDREGELS, munten: { ...STANDAARDMUNTEN, aan } });
  const d = document.createElement('div');
  render(
    nieuwvenster(() => {}),
    d,
  );
  return d.textContent!;
};
afterEach(() => zetRegels(null));
describe('nieuws voor spelers', () => {
  it('gaat nooit over het beheer', () => {
    for (const aan of [true, false]) expect(metCredits(aan)).not.toMatch(/beheer/i);
  });
  it('noemt credits alleen als je ze kunt gebruiken', () => {
    expect(metCredits(true)).toContain('Credits verdienen en gebruiken');
    expect(nieuws()[0][0]).toBe('Credits verdienen en gebruiken');
    expect(metCredits(false)).not.toMatch(/credits/i);
  });
});
