import { describe, expect, it } from 'vitest';
import { beheerderVan } from '../src/worker/beheerders';

const vraag = (t?: string): Request => {
  const r = new Request('https://x.nl/api/route');
  return new Proxy(r, {
    get: (o, k) =>
      k === 'headers'
        ? { get: (n: string) => (n === 'cookie' && t ? `a=b; __Host-meldkamer=${t}` : null) }
        : Reflect.get(o, k, o),
  });
};
const zaal = (d: unknown): { n: number; fetch: (r: Request) => Promise<Response> } => {
  const z = {
    n: 0,
    fetch: async (): Promise<Response> => {
      z.n++;
      return Response.json(d);
    },
  };
  return z;
};

describe('een route voor wie meekijkt', () => {
  it('kan alleen met een geldige sessie van een beheerder', async () => {
    const uit = zaal({ in: false });
    expect(await beheerderVan(vraag(), uit)).toBeNull();
    expect(await beheerderVan(vraag('kort'), uit)).toBeNull();
    expect(uit.n).toBe(0);
    expect(await beheerderVan(vraag('a'.repeat(43)), uit)).toBeNull();
    expect(uit.n).toBe(1);
    const goed = zaal({ in: true, naam: 'Proef' });
    expect(await beheerderVan(vraag('b'.repeat(43)), goed)).toBe('beheer Proef');
    expect(await beheerderVan(vraag('b'.repeat(43)), goed)).toBe('beheer Proef');
    expect(goed.n).toBe(1);
  });
});
