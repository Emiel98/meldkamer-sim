import { expect, it } from 'vitest';
import { doe, nieuwSpel, stap } from '../src/spel/sim';
import { schat, type Routes } from '../src/spel/route';
import { Ontvanger, Zender } from '../src/spel/sync';
const R: Routes = (a, b) => schat(a, b);
it('de ander krijgt precies dezelfde stand, met weinig gegevens', () => {
  const s = nieuwSpel({ duur: 3600, drukte: 'druk' }, 77), z = new Zender(), o = new Ontvanger(); let klein = 0, n = 0;
  for (let t = 0; t < 2500; t++) { stap(s, 1, R); const b = s.gesprekken.find((g) => g.status === 'belt'); if (t % 9 === 0 && b) doe(s, { d: 'neemop', id: b.id }, R); if (t % 31 === 0) doe(s, { d: 'ophangen' }, R); const p = z.maak(s); if (!p) continue; const j = JSON.stringify(p); if (t) { klein += j.length; n++; } const uit = o.neem(JSON.parse(j)); if (t % 200 === 0) expect(uit).toEqual(JSON.parse(JSON.stringify(s))); }
  expect(klein / n).toBeLessThan(6000);
});
it('zonder begin wacht de ontvanger op een volle stand', () => { const s = nieuwSpel({ duur: 600, drukte: 'rustig' }, 1), z = new Zender(), o = new Ontvanger(); z.maak(s); stap(s, 1, R); expect(o.neem(z.maak(s)!)).toBeNull(); z.leeg(); expect(o.neem(z.maak(s)!)?.tijd).toBe(1); });
