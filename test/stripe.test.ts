import { describe, expect, it, vi } from 'vitest';
import { bestelbaar, lever, schrijf, STANDAARDMUNTEN, type Beurs, type Bestelling } from '../src/spel/munten';
import { isBetaalpagina, kijkBetaling, maakBetaling, stripeSleutel, type Betaling } from '../src/worker/stripe';

const T = 1_800_000_000_000,
  DAG = 86400_000,
  SLEUTEL = 'rk_test_' + 'x'.repeat(24),
  B: Bestelling = { id: 'pakket1', naam: '550 credits', cent: 999, munten: 550 },
  X: Betaling = { ref: 'bestelling-1', sid: 'cs_test_1', url: 'https://checkout.stripe.com/c/1', b: B, t: T },
  leeg: Beurs = { saldo: 0, log: [] };
const geeft = (body: object, status = 200) =>
  vi.fn(async (_u: RequestInfo | URL, _o?: RequestInit) => new Response(JSON.stringify(body), { status }));
const BETAALD = {
  status: 'complete',
  payment_status: 'paid',
  livemode: false,
  client_reference_id: X.ref,
  amount_total: 999,
  currency: 'eur',
};

describe('De koppeling met Stripe', () => {
  it('werkt alleen op de testsite en alleen met een testsleutel', () => {
    expect(stripeSleutel({ OMGEVING: 'test', STRIPE_TEST: ` ${SLEUTEL}\n` })).toBe(SLEUTEL);
    expect(stripeSleutel({ STRIPE_TEST: SLEUTEL })).toBeNull();
    expect(stripeSleutel({ OMGEVING: 'test' })).toBeNull();
    for (const s of ['sk', 'rk'])
      expect(stripeSleutel({ OMGEVING: 'test', STRIPE_TEST: SLEUTEL.replace('rk_test', `${s}_live`) })).toBeNull();
  });
  it('stuurt alleen wat er is besteld en een nummer, met de prijs van de server', async () => {
    const haal = geeft({ id: 'cs_test_1', url: X.url, livemode: false });
    expect(await maakBetaling(SLEUTEL, B, X.ref, 'https://spel.test', T, haal)).toEqual({
      sid: 'cs_test_1',
      url: X.url,
    });
    const o = haal.mock.calls[0][1]!,
      d = Object.fromEntries(new URLSearchParams(o.body as string));
    expect(new Headers(o.headers).get('idempotency-key')).toBe(X.ref);
    expect(d).toEqual({
      mode: 'payment',
      locale: 'nl',
      client_reference_id: X.ref,
      'adaptive_pricing[enabled]': 'false',
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': 'eur',
      'line_items[0][price_data][unit_amount]': '999',
      'line_items[0][price_data][product_data][name]': '550 credits',
      success_url: 'https://spel.test/?betaald=ja',
      cancel_url: 'https://spel.test/?betaald=nee',
      expires_at: String(T / 1000 + 35 * 60),
    });
  });
  it('weigert een vreemd antwoord, een echte betaling en een fout', async () => {
    for (const h of [
      geeft({ id: 'cs_1', url: X.url, livemode: true }),
      geeft({ id: 'cs_1', url: 'https://ergens.anders/', livemode: false }),
      geeft({ error: {} }, 401),
    ])
      await expect(maakBetaling(SLEUTEL, B, X.ref, 'https://spel.test', T, h)).rejects.toThrow();
    expect(isBetaalpagina('https://checkout.stripe.com.nep.nl/')).toBe(false);
  });
  it('telt alleen een betaling die helemaal klopt', async () => {
    const stand = (x: object, status = 200) => kijkBetaling(SLEUTEL, X, geeft({ ...BETAALD, ...x }, status));
    expect(await stand({})).toBe('betaald');
    for (const fout of [
      { status: 'open' },
      { payment_status: 'unpaid' },
      { payment_status: 'no_payment_required' },
      { livemode: true },
      { client_reference_id: 'een-ander-1' },
      { amount_total: 1 },
      { currency: 'usd' },
    ])
      expect(await stand(fout)).toBe('open');
    expect(await stand({ status: 'expired', payment_status: 'unpaid' })).toBe('weg');
    expect(await stand({}, 404)).toBe('weg');
    await expect(stand({}, 500)).rejects.toThrow();
  });
  it('levert een betaling precies één keer', () => {
    const a = lever({ beurs: leeg }, B, T, X.ref);
    if ('fout' in a) throw new Error(a.fout);
    expect(a.beurs.saldo).toBe(550);
    expect(a.beurs.log[0].wat).toContain('Proefbetaling van');
    expect(lever({ beurs: a.beurs }, B, T, X.ref)).toMatchObject({ beurs: { saldo: 550 } });
    const P: Bestelling = { id: 'premium', naam: '30 dagen premium', cent: 199, dagen: 30 };
    expect(lever({ beurs: leeg }, P, T, 'bestelling-2')).toMatchObject({ premium: { tot: T + 30 * DAG } });
    // Kreeg iemand intussen premium zonder einddatum, dan houdt hij dat.
    const voorgoed = { sinds: 1, tot: 0 };
    expect(lever({ beurs: leeg, premium: voorgoed }, P, T, 'bestelling-3')).toMatchObject({ premium: voorgoed });
    expect(schrijf(leeg, 1, 'x', T, X.ref)).not.toHaveProperty('fout');
  });
  it('laat alleen bestellen wat te koop is', () => {
    const r = { ...STANDAARDMUNTEN, aan: true };
    expect(bestelbaar(STANDAARDMUNTEN, 'pakket1', 999, undefined, true, T)).toHaveProperty('fout');
    expect(bestelbaar(r, 'pakket1', 1, undefined, true, T)).toHaveProperty('fout');
    expect(bestelbaar(r, 'premium', 199, { sinds: 1, tot: 0 }, true, T)).toHaveProperty('fout');
    expect(bestelbaar(r, 'pakket1', 999, undefined, true, T)).toMatchObject({ id: 'pakket1', cent: 999 });
  });
});
