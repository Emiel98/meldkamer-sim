import { describe, expect, it } from 'vitest';
import { teMakkelijk, wachtwoordControle, wachtwoordFout } from '../src/spel/wachtwoord';

describe('Live wachtwoordcontrole', () => {
  it('legt lengte, variatie en voorspelbaarheid apart uit', () => {
    expect(wachtwoordControle('kort', 'Speler').lengte).toBe(false);
    expect(wachtwoordControle('aaaaaaaaaaaa', 'Speler').variatie).toBe(false);
    const c = wachtwoordControle('Speler1234562026', 'Speler');
    expect(c).toMatchObject({ lengte: true, variatie: true, bevatNaam: true, onvoorspelbaar: false, geldig: false });
    expect(wachtwoordFout('Speler1234562026', 'Speler')).toContain('spelnaam');
    expect(wachtwoordControle('Violet!Komeet#Nebula', 'Speler').geldig).toBe(true);
    expect(wachtwoordFout('Violet!Komeet#Nebula', 'Speler')).toBe('');
  });
  it('gebruikt dezelfde sterktecontrole als de bestaande wachtwoordbeveiliging', () => {
    for (const ww of ['Speler1234562026', 'aaaaaaaaaaa', 'Violet!Komeet#Nebula', 'Qz7xYp', '1234567890']) {
      for (const over of [5, 7]) {
        const c = wachtwoordControle(ww, 'Speler', 0, over);
        expect(teMakkelijk(ww, 'Speler', over)).toBe(!c.geldig);
      }
    }
  });
});
