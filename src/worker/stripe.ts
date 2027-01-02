import type { Bestelling } from '../spel/munten';

/**
 * De koppeling met Stripe. Die werkt alleen op de testsite en alleen met een testsleutel, dus er gaat nooit echt geld om.
 * De speler betaalt op de pagina van Stripe; het spel ziet nooit een rekeningnummer of kaart.
 * Of er is betaald, vragen we altijd zelf na. Wat de browser daarover zegt, telt niet.
 */
export interface StripeEnv {
  /** alleen `test` op de testsite */ OMGEVING?: string;
  /** testsleutel van Stripe; staat als geheim bij Cloudflare en nooit in de code */ STRIPE_TEST?: string;
}
const ADRES = 'https://api.stripe.com/v1/checkout/sessions',
  VERSIE = '2026-12-16.endive',
  /** Zo lang kan iemand betalen. Stripe wil minstens een half uur. */ OPEN = 35 * 60;
/** Wat is besteld maar nog niet geleverd. De prijs en inhoud liggen vast zoals de speler ze zag. */
export interface Betaling {
  ref: string;
  /** nummer bij Stripe */ sid: string;
  url: string;
  b: Bestelling;
  t: number;
}
export type Betaalstand = 'betaald' | 'open' | 'weg';
type Haal = typeof fetch;
/** De testsleutel, of `null` als hier niet mag worden betaald. Een echte sleutel weigeren we altijd. */
export function stripeSleutel(env: StripeEnv): string | null {
  const s = env.STRIPE_TEST?.trim() ?? '';
  return env.OMGEVING === 'test' && /^(sk|rk)_test_\w{8,}$/.test(s) ? s : null;
}
const koppen = (sleutel: string): Record<string, string> => ({
  authorization: `Bearer ${sleutel}`,
  'stripe-version': VERSIE,
});
/** Maakt de betaalpagina. Dezelfde bestelling geeft altijd dezelfde pagina, ook als iemand twee keer tikt. */
export async function maakBetaling(
  sleutel: string,
  b: Bestelling,
  ref: string,
  terug: string,
  nu: number,
  haal: Haal = fetch,
): Promise<{ sid: string; url: string }> {
  const r = await haal(ADRES, {
    method: 'POST',
    headers: {
      ...koppen(sleutel),
      'content-type': 'application/x-www-form-urlencoded',
      'idempotency-key': ref,
    },
    body: new URLSearchParams({
      mode: 'payment',
      locale: 'nl',
      client_reference_id: ref,
      'adaptive_pricing[enabled]': 'false',
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': 'eur',
      'line_items[0][price_data][unit_amount]': String(b.cent),
      'line_items[0][price_data][product_data][name]': b.naam,
      success_url: `${terug}/?betaald=ja`,
      cancel_url: `${terug}/?betaald=nee`,
      expires_at: String(Math.floor(nu / 1000) + OPEN),
    }).toString(),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`Stripe gaf foutcode ${r.status}`);
  const d = (await r.json()) as { id?: unknown; url?: unknown; livemode?: unknown };
  if (d.livemode !== false || typeof d.id !== 'string' || !isBetaalpagina(d.url))
    throw new Error('Stripe gaf een onverwacht antwoord');
  return { sid: d.id, url: d.url };
}
export const isBetaalpagina = (u: unknown): u is string =>
  typeof u === 'string' && u.startsWith('https://checkout.stripe.com/');
/** De korte code van Stripe bij een fout. Daar staat nooit een sleutel of naam in. */
const foutcode = async (r: Response): Promise<string> => {
  const d = (await r.json().catch(() => null)) as { error?: { type?: unknown; code?: unknown } } | null;
  return `${String(d?.error?.type ?? '')} ${String(d?.error?.code ?? '')}`.trim();
};
/** Vraagt bij Stripe na hoe het met een bestelling staat. Klopt er iets niet, dan telt hij niet als betaald. */
export async function kijkBetaling(sleutel: string, x: Betaling, haal: Haal = fetch): Promise<Betaalstand> {
  const r = await haal(`${ADRES}/${encodeURIComponent(x.sid)}`, {
    headers: koppen(sleutel),
    signal: AbortSignal.timeout(10_000),
  });
  if (r.status === 404) return 'weg';
  if (!r.ok) throw new Error(`Stripe gaf foutcode ${r.status} (${await foutcode(r)})`);
  const d = (await r.json()) as Record<string, unknown>;
  if (d.status === 'expired') return 'weg';
  const mis = Object.entries({
    status: d.status === 'complete',
    payment_status: d.payment_status === 'paid',
    livemode: d.livemode === false,
    client_reference_id: d.client_reference_id === x.ref,
    amount_total: d.amount_total === x.b.cent,
    currency: d.currency === 'eur',
  }).flatMap(([k, goed]) => (goed ? [] : [k]));
  if (!mis.length) return 'betaald';
  // Alleen wat niet klopt, zonder gegevens van wie betaalde.
  if (d.status !== 'open') console.warn('betaling klopt niet', mis.map((k) => `${k}=${String(d[k])}`).join(' '));
  return 'open';
}
/** Vraagt zo weinig mogelijk op, alleen om te zien of de sleutel werkt. */
export const proefStripe = (sleutel: string): Promise<Response> =>
  fetch(`${ADRES}?limit=1`, { headers: koppen(sleutel), signal: AbortSignal.timeout(8000) });
