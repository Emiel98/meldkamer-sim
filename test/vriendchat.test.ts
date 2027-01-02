import { describe, expect, it } from 'vitest';
import { chatbericht } from '../src/spel/bericht';
import { keurVriendActie } from '../src/spel/vrienden';
import { MAXPRAAT, MAXPRAATREGEL, praatErbij, praatPad, telNieuw, type Praatregel } from '../src/spel/vriendchat';

describe('berichten tussen vrienden', () => {
  it('keurt wat iemand stuurt', () => {
    expect(keurVriendActie({ d: 'zeg', s: 'bas', tekst: '  hoi\n\ndaar ', x: 1 })).toEqual({
      d: 'zeg',
      s: 'bas',
      tekst: 'hoi daar',
    });
    for (const tekst of ['', '   ', 5, null, undefined, {}])
      expect(keurVriendActie({ d: 'zeg', s: 'bas', tekst })).toBeNull();
    expect(keurVriendActie({ d: 'zeg', s: '../x', tekst: 'hoi' })).toBeNull();
    expect(keurVriendActie({ d: 'lees', s: 'bas' })).toEqual({ d: 'lees', s: 'bas' });
    const lang = keurVriendActie({ d: 'zeg', s: 'bas', tekst: 'x'.repeat(5000) });
    expect(lang?.d === 'zeg' && lang.tekst.length).toBe(MAXPRAATREGEL);
  });
  it('bewaart alleen de nieuwste berichten', () => {
    let l: Praatregel[] = [];
    for (let i = 0; i < MAXPRAAT + 5; i++) l = praatErbij(l, { t: i, x: `${i}` });
    expect(l).toHaveLength(MAXPRAAT);
    expect(l[0].x).toBe('5');
    expect(l.at(-1)?.x).toBe(`${MAXPRAAT + 4}`);
  });
  it('telt per vriend wat nog niet is gelezen', () => {
    const a = telNieuw(telNieuw({}, 'bas', 1), 'eva', 2);
    expect(a).toEqual({ bas: 1, eva: 2 });
    expect(telNieuw(a, 'bas', 0)).toEqual({ eva: 2 });
    expect(telNieuw({}, 'bas', 999)).toEqual({ bas: MAXPRAAT });
  });
  it('een bericht op de telefoon opent het goede gesprek', () => {
    const b = chatbericht('Zoë', 'hoi', praatPad('zoë'), 'v-zoë'),
      q = new URL(b.naar, 'https://spel.nl').searchParams;
    expect([q.get('open'), q.get('s')]).toEqual(['vriend', 'zoë']);
  });
});
