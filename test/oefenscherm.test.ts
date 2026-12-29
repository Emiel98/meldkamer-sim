// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { openSpel, SCHERMEN, sluitSpel } from './hulp-scherm';

vi.setConfig({ testTimeout: 30_000 });
afterEach(() => {
  sluitSpel();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it('een voertuig dat oefent, gaat in de lopende dienst buiten dienst en komt daarna terug', async () => {
  const v = await openSpel(SCHERMEN[0]),
    { korpsNu, zetKorps } = await import('../src/ui/korps'),
    s = v.spel(),
    k = korpsNu()!,
    w = k.wagens.find((x) => s.eenheden.some((e) => e.id === x.id && e.status !== 'BD'))!,
    e = s.eenheden.find((x) => x.id === w.id)!,
    /** het spel kijkt elke tien seconden naar het korps */ later = async (ms: number) => {
      const nu = Date.now() + ms,
        p = performance.now() + ms;
      vi.spyOn(Date, 'now').mockReturnValue(nu);
      vi.spyOn(performance, 'now').mockReturnValue(p);
      await new Promise((r) => setTimeout(r, 1200));
      await v.teken();
    };
  expect(s.loon).toBeTruthy();
  k.kamer = s.kamer!.id;
  zetKorps(k);
  k.wagens.find((x) => x.id === w.id)!.oefen = { klaar: Date.now() + 60_000, wie: [], xp: 10 };
  await later(11_000);
  expect(e).toMatchObject({ oefent: true, status: 'BD' });
  await later(70_000);
  expect(e.oefent).toBeUndefined();
  expect(e.status).not.toBe('BD');
});
