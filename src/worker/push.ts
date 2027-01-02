/**
 * Berichten op je telefoon (Web Push). Het bericht is versleuteld voor één toestel (RFC 8291), dus de dienst van
 * Google, Apple, Mozilla of Microsoft die het bezorgt, kan het niet lezen. Met een eigen sleutel (VAPID, RFC 8292) toont de server wie hij is.
 */
export interface Abonnement {
  endpoint: string;
  p256dh: string;
  auth: string;
}
export interface Vapid {
  pub: string;
  jwk: JsonWebKey;
}
export interface Bericht {
  titel: string;
  tekst: string;
  /** pad binnen het spel */ naar: string;
  /** een nieuw bericht met hetzelfde merk vervangt het vorige */ tag: string;
}
const te = new TextEncoder(),
  AFZENDER = 'https://meldkamer-sim.planningb.workers.dev';
export const van64 = (s: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
export const naar64 = (b: ArrayBuffer | Uint8Array): string =>
  btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const plak = (...l: Uint8Array[]): Uint8Array<ArrayBuffer> => {
  const u = new Uint8Array(l.reduce((a, x) => a + x.length, 0));
  let n = 0;
  for (const x of l) {
    u.set(x, n);
    n += x.length;
  }
  return u;
};
const CURVE = { name: 'ECDH', namedCurve: 'P-256' } as const;

/** De server belt alleen echte bezorgdiensten. Zo kan niemand hem naar een ander adres sturen. */
const BEZORGER =
  /^(fcm\.googleapis\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*push\.apple\.com|([\w-]+\.)*notify\.windows\.com)$/;
export function keurAbonnement(v: unknown): Abonnement | null {
  const a = v as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null,
    e = a?.endpoint,
    p = a?.keys?.p256dh,
    s = a?.keys?.auth;
  if (
    typeof e !== 'string' ||
    e.length > 1000 ||
    typeof p !== 'string' ||
    typeof s !== 'string' ||
    !/^[\w-]{80,100}=*$/.test(p) ||
    !/^[\w-]{20,30}=*$/.test(s)
  )
    return null;
  try {
    const u = new URL(e);
    if (
      u.protocol !== 'https:' ||
      u.port ||
      u.username ||
      !BEZORGER.test(u.hostname) ||
      van64(p).length !== 65 ||
      van64(s).length !== 16
    )
      return null;
    return { endpoint: u.href, p256dh: p, auth: s };
  } catch {
    return null;
  }
}
export async function nieuweVapid(): Promise<Vapid> {
  const k = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ])) as CryptoKeyPair;
  return {
    pub: naar64((await crypto.subtle.exportKey('raw', k.publicKey)) as ArrayBuffer),
    jwk: (await crypto.subtle.exportKey('jwk', k.privateKey)) as JsonWebKey,
  };
}

const hkdf = async (
  zout: Uint8Array,
  geheim: Uint8Array,
  info: Uint8Array,
  n: number,
): Promise<Uint8Array<ArrayBuffer>> =>
  new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'HKDF', hash: 'SHA-256', salt: zout as Uint8Array<ArrayBuffer>, info: info as Uint8Array<ArrayBuffer> },
      await crypto.subtle.importKey('raw', geheim as Uint8Array<ArrayBuffer>, 'HKDF', false, ['deriveBits']),
      n * 8,
    ),
  );
/** Versleutelt voor één toestel. `vast` is er alleen voor de test met het voorbeeld uit de norm. */
export async function versleutel(
  a: Abonnement,
  tekst: string,
  vast?: { sleutels: CryptoKeyPair; zout: Uint8Array<ArrayBuffer> },
): Promise<Uint8Array<ArrayBuffer>> {
  const ua = van64(a.p256dh),
    mijn = vast?.sleutels ?? ((await crypto.subtle.generateKey(CURVE, true, ['deriveBits'])) as CryptoKeyPair),
    pub = new Uint8Array((await crypto.subtle.exportKey('raw', mijn.publicKey)) as ArrayBuffer),
    zout = vast?.zout ?? crypto.getRandomValues(new Uint8Array(16));
  const samen = new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, CURVE, false, []) } as never,
        mijn.privateKey,
        256,
      ),
    ),
    ikm = await hkdf(van64(a.auth), samen, plak(te.encode('WebPush: info\0'), ua, pub), 32);
  const sleutel = await hkdf(zout, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16),
    nonce = await hkdf(zout, ikm, te.encode('Content-Encoding: nonce\0'), 12),
    dicht = new Uint8Array(
      await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: nonce },
        await crypto.subtle.importKey('raw', sleutel, 'AES-GCM', false, ['encrypt']),
        plak(te.encode(tekst), new Uint8Array([2])),
      ),
    );
  return plak(zout, new Uint8Array([0, 0, 16, 0, pub.length]), pub, dicht);
}
/** Bewijs van afzender, twaalf uur geldig voor deze ene bezorgdienst. */
export async function bewijs(v: Vapid, endpoint: string, nu: number): Promise<string> {
  const deel = (o: unknown): string => naar64(te.encode(JSON.stringify(o))),
    t = `${deel({ typ: 'JWT', alg: 'ES256' })}.${deel({ aud: new URL(endpoint).origin, exp: Math.floor(nu / 1000) + 43_200, sub: AFZENDER })}`,
    k = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return `vapid t=${t}.${naar64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(t)))}, k=${v.pub}`;
}
/** `weg` betekent dat dit toestel geen berichten meer wil; dan kan het abonnement weg. */
export async function bezorg(a: Abonnement, b: Bericht, v: Vapid): Promise<'ok' | 'weg' | 'fout'> {
  try {
    const r = await fetch(a.endpoint, {
      method: 'POST',
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
      headers: {
        authorization: await bewijs(v, a.endpoint, Date.now()),
        'content-encoding': 'aes128gcm',
        'content-type': 'application/octet-stream',
        ttl: '7200',
        // Wat iemand je stuurt, mag een slapende telefoon wakker maken.
        urgency: /^(chat-|vriend)/.test(b.tag) ? 'high' : 'normal',
        topic: b.tag.replace(/[^\w-]/g, '').slice(0, 32),
      },
      body: await versleutel(a, JSON.stringify(b)),
    });
    await r.body?.cancel();
    if (r.ok) return 'ok';
    if (r.status === 404 || r.status === 410) return 'weg';
    console.warn('Bezorgen', new URL(a.endpoint).hostname, r.status);
    return 'fout';
  } catch (e) {
    console.warn('Bezorgen', String(e));
    return 'fout';
  }
}
