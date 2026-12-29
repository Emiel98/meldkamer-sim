import { afterEach, describe, expect, it, vi } from 'vitest';
import { bekendeRoutes, routes, routesVoorLijst } from '../src/ui/net';

afterEach(() => vi.unstubAllGlobals());
describe('routes voor een lijst met voertuigen', () => {
  it('vraagt alleen routes voor de vijf die het dichtst bij staan', () => {
    const haal = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal('fetch', haal);
    const l = Array.from({ length: 60 }, (_, i) => 60 - i),
      weg = routesVoorLijst(l, (x) => x);
    expect(l.filter((x) => weg(x) === routes)).toEqual([5, 4, 3, 2, 1]);
    for (const x of l) weg(x)(`post${x}`, 'plek');
    expect(haal).toHaveBeenCalledTimes(5);
    expect(bekendeRoutes('post1', 'plek')).toBeNull();
    expect(haal).toHaveBeenCalledTimes(5);
  });
});
