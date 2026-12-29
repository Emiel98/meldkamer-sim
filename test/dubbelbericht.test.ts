import { expect, it } from 'vitest';
import { MELDINGEN } from '../src/spel/meldingen';
import { schat } from '../src/spel/route';
import { goedeSpeler } from './hulp-spel';

/** Wie zich net ter plaatse meldde, hoeft niet meteen te zeggen dat iedereen er is. */
it('laat een eenheid niet kort na elkaar twee keer melden dat hij er is', () => {
  let gezegd = 0;
  for (const m of MELDINGEN.filter((x, n) => n % 17 === 0 && !x.jacht && !x.cel && !x.rit)) {
    const { s, i } = goedeSpeler(m.id, (a, b) => schat(a, b));
    for (const p of s.porto.filter((x) => /benodigde (eenheden|hulpdiensten) zijn ter plaatse/.test(x.tekst))) {
      gezegd++;
      expect(i.ingezet.length, m.id).toBeGreaterThan(1);
      expect(p.t - i.terplaatse[p.eenheid], m.id).toBeGreaterThanOrEqual(85);
    }
  }
  // Komt de rest later, dan is het bericht wel nuttig.
  expect(gezegd).toBeGreaterThan(0);
}, 120_000);
