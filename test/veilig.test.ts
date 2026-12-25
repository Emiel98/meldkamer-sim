import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { teMakkelijk } from '../src/spel/wachtwoord';
import { Beheerders } from '../src/worker/beheerders';
import { bezoeker, codeVoor, klopteCode, KOPPEN, metKoppen, nieuwGeheim } from '../src/worker/veilig';

/** Opslag zoals Cloudflare hem geeft, maar dan in het geheugen. */
function opslag() {
  const m = new Map<string, unknown>();
  return {
    m,
    get: async (k: string) => structuredClone(m.get(k)),
    put: async (k: string | Record<string, unknown>, v?: unknown) => {
      if (typeof k === 'string') m.set(k, structuredClone(v));
      else for (const [a, b] of Object.entries(k)) m.set(a, structuredClone(b));
    },
    delete: async (k: string | string[]) => {
      for (const x of [k].flat()) m.delete(x);
    },
    list: async (o: { prefix: string }) =>
      new Map([...m].filter(([k]) => k.startsWith(o.prefix)).sort(([a], [b]) => a.localeCompare(b))),
  };
}
const SLEUTEL = 'a'.repeat(43),
  FOUT = 'b'.repeat(43),
  WEB = 'https://spel.test';
async function beheer() {
  const st = opslag(),
    log: string[] = [],
    kv = new Map<string, string>(),
    b = new Beheerders(
      st as never,
      {
        get: async (k: string) => kv.get(k) ?? null,
        put: async (k: string, v: string) => {
          kv.set(k, v);
        },
        delete: async (k: string) => {
          kv.delete(k);
        },
      } as never,
      () => {},
      async (_w: string, wat: string) => {
        log.push(wat);
      },
    );
  const zout = 'zout',
    hash = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${zout}:${SLEUTEL}`))).toString(
      'base64url',
    );
  await st.put('beheerder:baas', {
    sleutel: 'baas',
    naam: 'Baas',
    hoofd: true,
    rechten: [],
    zout,
    hash,
    herstel: '',
    gemaakt: 1,
    gezien: 1,
    dicht: false,
  });
  const vraag = async (pad: string, d: unknown, ip = '1.2.3.4', koek = '') => {
    const r = (await b.api(
      new Request(`${WEB}/api/beheer/${pad}`, {
        method: 'POST',
        body: JSON.stringify(d),
        headers: { origin: WEB, 'cf-connecting-ip': ip, ...(koek ? { cookie: koek } : {}) },
      }),
      pad,
    ))!;
    return {
      status: r.status,
      d: (await r.json()) as Record<string, string>,
      koek: (r.headers.get('set-cookie') ?? '').split(';')[0],
    };
  };
  const wie = (koek: string) => b.wie(new Request(`${WEB}/api/beheer/ik`, { headers: { cookie: koek } }));
  return { st, log, vraag, b, wie };
}
afterEach(() => {
  vi.useRealTimers();
});

describe('veilig', () => {
  it('elke pagina krijgt dezelfde koppen, en nergens mag vreemde code draaien', () => {
    const b = readFileSync('public/_headers', 'utf8')
      .split('\n/assets/*')[0]
      .split('\n')
      .slice(1)
      .map((r) => r.trim());
    expect(b).toEqual(Object.entries(KOPPEN).map(([k, v]) => `${k}: ${v}`));
    const csp = KOPPEN['Content-Security-Policy'];
    expect(csp).toContain("script-src 'self' 'wasm-unsafe-eval';");
    expect(csp.replace("'wasm-unsafe-eval'", '')).not.toMatch(/unsafe-eval|script-src[^;]*unsafe|\*/);
    for (const k of ["default-src 'none'", "frame-ancestors 'none'", "base-uri 'none'"]) expect(csp).toContain(k);
    const r = metKoppen(new Response('x', { status: 404 }));
    expect(r.status).toBe(404);
    expect(r.headers.get('x-frame-options')).toBe('DENY');
  });
  it('de startpagina heeft geen code in de pagina zelf', () => {
    for (const f of ['privacy.html', 'spelregels.html'])
      expect(readFileSync(f, 'utf8')).not.toMatch(/<script|<style| style=|onclick/);
    for (const m of `${readFileSync('index.html', 'utf8')}${readFileSync('paneel.html', 'utf8')}`.matchAll(
      /<script([^>]*)>([^<]*)/g,
    )) {
      expect(m[1]).toContain('src=');
      expect(m[2].trim()).toBe('');
    }
  });
  it('adressen uit hetzelfde blok tellen als één bezoeker', () => {
    expect(bezoeker('2001:db8:1:2:3:4:5:6')).toBe(bezoeker('2001:0db8:0001:0002:ffff::1'));
    expect(bezoeker('2001:db8:1:2::1')).toBe('2001:db8:1:2');
    expect(bezoeker('2001:db8:1:3::1')).not.toBe(bezoeker('2001:db8:1:2::1'));
    expect(bezoeker('::1')).toBe('0:0:0:0');
    expect(bezoeker('10.0.0.1')).toBe('10.0.0.1');
    expect(bezoeker(null)).toBe('onbekend');
  });
  it('codes uit een app kloppen met de norm (RFC 6238)', async () => {
    const g = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
    for (const [t, c] of [
      [59, '287082'],
      [1111111109, '081804'],
      [1111111111, '050471'],
      [1234567890, '005924'],
      [2000000000, '279037'],
      [20000000000, '353130'],
    ] as const)
      expect(await codeVoor(g, Math.floor(t / 30))).toBe(c);
    expect(nieuwGeheim()).toMatch(/^[A-Z2-7]{32}$/);
    expect(nieuwGeheim()).not.toBe(nieuwGeheim());
  });
  it('een code werkt één keer en niet te laat', async () => {
    const g = nieuwGeheim(),
      nu = 1_800_000_000_000,
      s = nu / 30_000,
      c = await codeVoor(g, s);
    expect(await klopteCode(g, `${c.slice(0, 3)} ${c.slice(3)}`, nu, 0)).toBe(s);
    expect(await klopteCode(g, c, nu, s)).toBeNull();
    expect(await klopteCode(g, await codeVoor(g, s - 1), nu, 0)).toBe(s - 1);
    expect(await klopteCode(g, await codeVoor(g, s - 3), nu, 0)).toBeNull();
    for (const x of ['', '12345', 'abcdef', null, 123456, `${c}0`]) expect(await klopteCode(g, x, nu, 0)).toBeNull();
  });
  it('wachtwoorden die in elke lijst staan, mogen niet', () => {
    for (const w of [
      'Welkom2026!',
      'Wachtwoord123',
      'qwertyuiop',
      'P@ssw0rd2024',
      '1234567890',
      'aaaaaaaaaaaa',
      'Emiel12345',
      'meldkamer112!',
      'Politie2026',
      'W3lk0m01!!',
    ])
      expect(teMakkelijk(w, 'Emiel'), w).toBe(true);
    for (const w of ['paard-lamp-wolk', 'Fiets7Kaas!boom', 'x9$Kq2mLp0', 'regenlaarzen op zolder'])
      expect(teMakkelijk(w, 'Emiel'), w).toBe(false);
  });
});

describe('inloggen in het beheer', () => {
  it('na acht keer mis is het op slot, ook met het goede wachtwoord en na een herstart', async () => {
    const x = await beheer();
    for (let i = 0; i < 8; i++) expect((await x.vraag('in', { naam: 'Baas', sleutel: FOUT })).status).toBe(401);
    expect((await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL })).status).toBe(429);
    expect(x.log.some((l) => l.includes('op slot'))).toBe(true);
    expect([...x.st.m.keys()].some((k) => k.startsWith('poging:naam:baas'))).toBe(true);
    expect((await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL }, '9.9.9.9')).status).toBe(200);
  });
  it('raden vanaf veel adressen stopt ook', async () => {
    const x = await beheer();
    let mis = 0;
    for (let i = 0; i < 60; i++)
      if ((await x.vraag('in', { naam: 'Baas', sleutel: FOUT }, `10.0.0.${i}`)).status === 401) mis++;
    expect(mis).toBe(40);
  });
  it('een onbekende naam geeft hetzelfde antwoord als een fout wachtwoord', async () => {
    const x = await beheer(),
      a = await x.vraag('in', { naam: 'Baas', sleutel: FOUT }),
      b = await x.vraag('in', { naam: 'Niemand', sleutel: FOUT });
    expect(a).toEqual(b);
  });
  it('met de tweede stap is een wachtwoord alleen niet genoeg', async () => {
    vi.useFakeTimers({ now: 1_800_000_000_000, toFake: ['Date'] });
    const x = await beheer(),
      { koek } = await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL });
    expect(koek).not.toBe('');
    expect((await x.vraag('tweede', { doe: 'begin', sleutel: FOUT }, undefined, koek)).status).toBe(400);
    expect((await x.vraag('tweede', { doe: 'begin', sleutel: SLEUTEL })).status).toBe(401);
    const { geheim } = (await x.vraag('tweede', { doe: 'begin', sleutel: SLEUTEL }, undefined, koek)).d,
      code = (n = 0) => codeVoor(geheim, Math.floor(Date.now() / 30_000) + n);
    // Zolang de app niet bewezen werkt, verandert er niets.
    expect((await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL })).koek).not.toBe('');
    expect((await x.vraag('tweede', { doe: 'aan', code: '000000' }, undefined, koek)).status).toBe(400);
    expect((await x.vraag('tweede', { doe: 'aan', code: await code() }, undefined, koek)).status).toBe(200);
    const half = await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL });
    expect(half.d).toEqual({ tweede: true });
    expect(half.koek).toBe('');
    expect((await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL, tweede: await code() })).status).toBe(401);
    vi.setSystemTime(Date.now() + 60_000);
    expect((await x.vraag('in', { naam: 'Baas', sleutel: FOUT, tweede: await code() })).status).toBe(401);
    const goed = await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL, tweede: await code() });
    expect(goed.status).toBe(200);
    expect(goed.koek).not.toBe('');
    vi.setSystemTime(Date.now() + 60_000);
    for (let i = 0; i < 10; i++)
      expect((await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL, tweede: '000000' }, `7.7.7.${i}`)).status).toBe(
        401,
      );
    expect((await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL, tweede: await code() }, '7.7.8.1')).status).toBe(429);
    expect(x.log.filter((l) => l.startsWith('Goed wachtwoord'))).toHaveLength(11);
  });
  it('meekijken kan pas met de pin van die speler, en je typt hem één keer', async () => {
    const x = await beheer(),
      ik = (await x.wie((await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL })).koek))!,
      bas = { pin: '482913', nr: 'a1' },
      noor = { pin: '550127', nr: 'b1' };
    expect(await x.b.kentPin(ik, 'bas', bas.nr)).toBe(false);
    expect(await x.b.pinKlopt('550127', ik, 'bas', bas)).toBe('fout');
    expect(await x.b.kentPin(ik, 'bas', bas.nr)).toBe(false);
    expect(await x.b.pinKlopt('482 913', ik, 'bas', bas)).toBe('ok');
    expect(await x.b.kentPin(ik, 'bas', bas.nr)).toBe(true);
    expect(await x.b.kentPin(ik, 'noor', noor.nr)).toBe(false);
    expect(await x.b.kentPin({ ...ik, sleutel: 'ander' }, 'bas', bas.nr)).toBe(false);
    // Maakt de speler een nieuwe pin, dan geldt de oude niet meer.
    expect(await x.b.kentPin(ik, 'bas', 'a2')).toBe(false);
    for (const v of [undefined, null, '', 482913, {}, '4829130000']) {
      x.st.m.delete('pinmis:baas');
      expect(await x.b.pinKlopt(v, ik, 'bas', { ...bas, nr: 'a2' })).toBe('fout');
    }
  });
  it('een service-pin is niet te raden', async () => {
    const x = await beheer(),
      ik = (await x.wie((await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL })).koek))!,
      bas = { pin: '482913', nr: 'a1' },
      u: string[] = [];
    for (let i = 0; i < 7; i++) u.push(await x.b.pinKlopt(String(100000 + i), ik, 'bas', bas));
    expect(u).toEqual(['fout', 'fout', 'fout', 'fout', 'druk', 'druk', 'druk']);
    expect(await x.b.pinKlopt('482913', ik, 'bas', bas)).toBe('druk');
    expect(x.log.some((l) => l.includes('service-pin'))).toBe(true);
  });
  it('een login van het beheer verloopt na een maand', async () => {
    vi.useFakeTimers({ now: 1_800_000_000_000, toFake: ['Date'] });
    const x = await beheer(),
      { koek } = await x.vraag('in', { naam: 'Baas', sleutel: SLEUTEL });
    expect((await x.vraag('tweede', { doe: 'x' }, undefined, koek)).status).toBe(400);
    vi.setSystemTime(Date.now() + 31 * 86400_000);
    expect((await x.vraag('tweede', { doe: 'x' }, undefined, koek)).status).toBe(401);
  });
});
