/** Beveiliging die elk antwoord meekrijgt. Bestanden die Cloudflare zelf levert, krijgen dezelfde koppen uit `public/_headers`; een test houdt ze gelijk. */
const BELEID = [
  "default-src 'none'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "worker-src 'self'",
  "style-src 'self'",
  "style-src-attr 'unsafe-inline'",
  "img-src 'self' data: blob: https://service.pdok.nl",
  "font-src 'self' data:",
  "connect-src 'self' wss://meldkamer-sim.planningb.workers.dev https://api.pdok.nl",
  "media-src 'self' data: blob:",
  "manifest-src 'self'",
  "form-action 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ');
export const KOPPEN: Record<string, string> = {
  'Content-Security-Policy': BELEID,
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'credentialless',
  'Permissions-Policy': 'camera=(), geolocation=(), payment=(), usb=(), microphone=(self), window-management=(self)',
};
/** Een live verbinding blijft zoals hij is. */
export function metKoppen(r: Response): Response {
  if (r.status === 101) return r;
  const n = new Response(r.body, r);
  for (const [k, v] of Object.entries(KOPPEN)) n.headers.set(k, v);
  return n;
}

/** Een bezoeker met IPv6 heeft een heel blok adressen. Die tellen samen als één, anders is elke grens te omzeilen. */
export function bezoeker(ip: string | null): string {
  if (!ip) return 'onbekend';
  if (!ip.includes(':')) return ip;
  const [a, b] = ip.toLowerCase().split('::'),
    l = a ? a.split(':') : [],
    r = b ? b.split(':') : [];
  if (b !== undefined) while (l.length + r.length < 8) l.push('0');
  return [...l, ...r]
    .slice(0, 4)
    .map((x) => x.replace(/^0+(?=.)/, '') || '0')
    .join(':');
}
export const toestelVan = (req: Request): string => {
  const u = req.headers.get('user-agent') ?? '';
  return /iPhone/.test(u)
    ? 'iPhone'
    : /iPad/.test(u)
      ? 'iPad'
      : /Android/.test(u)
        ? 'Android'
        : /Windows/.test(u)
          ? 'Windows'
          : /Mac OS/.test(u)
            ? 'Mac'
            : /Linux/.test(u)
              ? 'Linux'
              : 'Onbekend toestel';
};

/** Verbreekt een live verbinding die veel meer berichten stuurt dan het spel ooit doet. */
export class Rem {
  private t = new WeakMap<WebSocket, { tot: number; n: number }>();
  constructor(private max: number) {}
  teVeel(ws: WebSocket): boolean {
    const nu = Date.now(),
      x = this.t.get(ws);
    if (!x || x.tot < nu) {
      this.t.set(ws, { tot: nu + 10_000, n: 1 });
      return false;
    }
    if (++x.n <= this.max) return false;
    try {
      ws.close(3008, 'Te veel berichten');
    } catch {
      /* al weg */
    }
    return true;
  }
}

/* ---------- Codes uit een app op je telefoon (TOTP, RFC 6238) ---------- */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function nieuwGeheim(): string {
  let uit = '',
    bits = 0,
    v = 0;
  for (const b of crypto.getRandomValues(new Uint8Array(20))) {
    v = (v << 8) | b;
    bits += 8;
    while (bits >= 5) {
      uit += ABC[(v >> (bits -= 5)) & 31];
      v &= (1 << bits) - 1;
    }
  }
  return uit;
}
function bytes(geheim: string): Uint8Array<ArrayBuffer> {
  const uit: number[] = [];
  let bits = 0,
    v = 0;
  for (const c of geheim) {
    v = (v << 5) | ABC.indexOf(c);
    bits += 5;
    if (bits >= 8) {
      uit.push((v >> (bits -= 8)) & 255);
      v &= (1 << bits) - 1;
    }
  }
  return new Uint8Array(uit);
}
export async function codeVoor(geheim: string, stap: number): Promise<string> {
  const k = await crypto.subtle.importKey('raw', bytes(geheim), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']),
    d = new DataView(new ArrayBuffer(8));
  d.setUint32(0, Math.floor(stap / 2 ** 32));
  d.setUint32(4, stap >>> 0);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', k, d.buffer)),
    o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, '0');
}
/** Geeft de tijdstap waar de code bij hoort, of `null`. Een klok mag een halve minuut afwijken. Elke code werkt één keer: een stap die al gebruikt is, telt niet meer. */
export async function klopteCode(geheim: string, code: unknown, nu: number, laatst: number): Promise<number | null> {
  const c = typeof code === 'string' ? code.replace(/\s/g, '') : '';
  if (!/^\d{6}$/.test(c)) return null;
  const s = Math.floor(nu / 30_000);
  let goed: number | null = null;
  for (const x of [s - 1, s, s + 1]) {
    const v = await codeVoor(geheim, x);
    let anders = 0;
    for (let i = 0; i < 6; i++) anders |= v.charCodeAt(i) ^ c.charCodeAt(i);
    if (!anders && x > laatst) goed = x;
  }
  return goed;
}
