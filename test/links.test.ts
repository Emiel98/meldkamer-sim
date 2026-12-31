import { describe, expect, it } from 'vitest';
import { GEWOON } from '../src/spel/korps';
import { isDiscord, keurLinks, keurUrl, MAXLINKS } from '../src/spel/links';
import { NL } from '../src/spel/nederland';
import { doeRegels, STANDAARDREGELS } from '../src/spel/regels';

const doe = (links: unknown) => doeRegels(STANDAARDREGELS, { d: 'links', links }, NL, GEWOON, 0, 'x');
describe('links van het beheer', () => {
  it('neemt een adres zonder https aan en maakt er een veilig adres van', () => {
    expect(keurUrl('discord.gg/abc')).toBe('https://discord.gg/abc');
    expect(isDiscord('https://discord.gg/abc')).toBe(true);
    expect(isDiscord('https://nepdiscord.gg.example.nl/')).toBe(false);
  });
  it.each([
    'javascript:alert(1)',
    'http://discord.gg/a',
    'https://a:b@discord.gg',
    'data:text/html,x',
    'https://x',
    '',
  ])('weigert %s', (url) => expect(keurLinks([{ naam: 'Discord', url }])).toHaveProperty('fout'));
  it('bewaart, wijzigt en haalt weg', () => {
    const u = doe([{ naam: ' Onze <Discord> ', url: 'https://discord.gg/abc' }]);
    expect(u).toMatchObject({ r: { links: [{ naam: 'Onze Discord', url: 'https://discord.gg/abc' }] } });
    expect(doe([])).toHaveProperty('fout');
    expect(doe(Array(MAXLINKS + 1).fill({ naam: 'ab', url: 'a.nl' }))).toHaveProperty('fout');
    expect('r' in u && doeRegels(u.r, { d: 'links', links: [] }, NL, GEWOON, 0, 'x')).toMatchObject({
      r: { links: [] },
    });
  });
});
