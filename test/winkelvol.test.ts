// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { openSpel, SCHERMEN, sluitSpel } from './hulp-scherm';

vi.setConfig({ testTimeout: 30_000 });
afterEach(() => {
  sluitSpel();
  vi.unstubAllGlobals();
});
it('zegt bij een voertuig dat niet gratis is waarom het niet te koop is als het korps vol zit', async () => {
  const v = await openSpel(SCHERMEN[0], 1, 'begin'),
    { korpsNu, zetKorps } = await import('../src/ui/korps'),
    k = korpsNu()!,
    kaart = (naam: string) =>
      [...document.querySelectorAll<HTMLElement>('.winkel article')].find(
        (x) => x.querySelector('h3')?.textContent === naam,
      )!;
  k.geld = 9_000_000;
  k.gratis.w = 2;
  const w = k.wagens.find((x) => x.rol === 'NH')!;
  k.wagens.push(...Array.from({ length: 60 }, (_, i) => ({ ...w, id: `PO 01-${i + 10}` })));
  zetKorps(k);
  await v.teken();
  await v.klik(document.querySelectorAll<HTMLElement>('.korps [role=tab]')[2], 'Voertuigen');
  await v.klik(v.metTekst('Kies nog 2 gratis'), 'de winkel');
  const at = kaart('Arrestatieteam');
  expect(at.querySelector<HTMLButtonElement>('.koopknoppen button')!.disabled).toBe(true);
  expect(at.textContent).toContain('Je korps heeft nu plek voor');
  expect(kaart('Noodhulp').textContent).not.toContain('nu plek voor');
});
