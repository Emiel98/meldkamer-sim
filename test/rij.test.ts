import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** De openbare routedienst weigert als er te veel tegelijk komt. */
let inRij: typeof import('../src/worker/rij').inRij, eenKeer: typeof import('../src/worker/rij').eenKeer;
beforeEach(async () => {
  vi.resetModules();
  vi.useFakeTimers();
  ({ inRij, eenKeer } = await import('../src/worker/rij'));
});
afterEach(() => vi.useRealTimers());

describe('de rij voor routes', () => {
  it('stelt vragen na elkaar, met tijd ertussen', async () => {
    const op: number[] = [],
      t0 = Date.now();
    const l = [1, 2, 3, 4].map(() =>
      inRij(async () => {
        op.push(Date.now() - t0);
        return new Response('ok');
      }),
    );
    await vi.advanceTimersByTimeAsync(5000);
    await Promise.all(l);
    expect(op).toEqual([0, 250, 500, 750]);
  });
  it('probeert het opnieuw als de dienst te druk is, en geeft het na drie keer op', async () => {
    let n = 0;
    const goed = inRij(async () => new Response('', { status: ++n < 3 ? 429 : 200 }));
    await vi.advanceTimersByTimeAsync(10_000);
    expect((await goed)?.status).toBe(200);
    expect(n).toBe(3);
    n = 0;
    const mis = inRij(async () => (n++, new Response('', { status: 429 })));
    await vi.advanceTimersByTimeAsync(20_000);
    expect(await mis).toBeNull();
    expect(n).toBe(3);
  });
  it('laat niemand langer dan twaalf tellen wachten', async () => {
    const l = Array.from({ length: 80 }, () => inRij(async () => new Response('ok')));
    await vi.advanceTimersByTimeAsync(13_000);
    const uit = await Promise.all(l);
    expect(uit.filter(Boolean)).toHaveLength(49);
  });
  it('vraagt een minuut niets als de dienst eruit ligt', async () => {
    let n = 0;
    const vraag = () => inRij(async () => (n++, new Response('', { status: 521 })));
    const l = [vraag(), vraag(), vraag(), vraag()];
    await vi.advanceTimersByTimeAsync(3000);
    await Promise.all(l);
    expect(n).toBe(2);
    expect(await vraag()).toBeNull();
    expect(n).toBe(2);
    await vi.advanceTimersByTimeAsync(60_000);
    const weer = inRij(async () => new Response('ok'));
    await vi.advanceTimersByTimeAsync(1000);
    expect((await weer)?.status).toBe(200);
  });
  it('haalt dezelfde route maar één keer op', async () => {
    const kast = new Map<string, string>();
    let n = 0;
    const vraag = (): Promise<string> =>
      eenKeer(
        'a>b',
        () => kast.get('a>b'),
        async () => {
          n++;
          await new Promise((r) => setTimeout(r, 900));
          kast.set('a>b', 'route');
          return 'route';
        },
      );
    const l = [vraag(), vraag(), vraag(), vraag(), vraag()];
    await vi.advanceTimersByTimeAsync(3000);
    expect(await Promise.all(l)).toEqual(Array(5).fill('route'));
    expect(n).toBe(1);
  });
});
