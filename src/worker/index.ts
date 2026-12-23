/**
 * Server van Meldkamer. Levert het spel, rekent routes uit tussen vaste plaatsen en laat een AI de beller spelen.
 * Alles wat geld of AI-tegoed kost, heeft een grens per dag en per bezoeker.
 */
import { DurableObject } from 'cloudflare:workers';
import { kentPlek, plek } from '../spel/gebied';
import type { RouteData } from '../spel/route';
import { leesAntwoord, leesVraag, opdracht } from './bel';
import { stemVan, TOONTEKEN, zin } from './wie';
import { melding } from '../spel/meldingen';
import { Zaal } from './zaal';

export { Zaal };

interface Env { ASSETS: Fetcher; OPSLAG: KVNamespace; AI: Ai; TELLER: DurableObjectNamespace<Teller>; ZAAL: DurableObjectNamespace<Zaal>; /** 'aan' als er tegoed is voor de betaalde stem */ STEM: string }
type Soort = 'bel' | 'hoor' | 'stem' | 'route';
/** Grenzen per dag voor alle spelers samen, en per bezoeker per minuut. Stem telt in letters. */
const GRENS: Record<Soort, { dag: number; minuut: number }> = { bel: { dag: 450, minuut: 20 }, hoor: { dag: 500, minuut: 20 }, stem: { dag: 20000, minuut: 3000 }, route: { dag: 1500, minuut: 90 } };

export class Teller extends DurableObject<Env> {
  private minuten = new Map<string, { m: number; n: number }>();
  /** Boekt verbruik en zegt of het nog mag. */
  async neem(soort: Soort, wie: string, n: number): Promise<boolean> {
    const nu = Date.now(), m = Math.floor(nu / 60000), k = `${soort}:${wie}`, x = this.minuten.get(k); if (this.minuten.size > 2000) this.minuten.clear();
    const inMinuut = (x?.m === m ? x.n : 0) + n; if (inMinuut > GRENS[soort].minuut) return false;
    const dag = `${soort}:${new Date(nu).toISOString().slice(0, 10)}`, totaal = ((await this.ctx.storage.get<number>(dag)) ?? 0) + n; if (totaal > GRENS[soort].dag) return false;
    this.minuten.set(k, { m, n: inMinuut }); await this.ctx.storage.put(dag, totaal); if (totaal === n) for (const oud of (await this.ctx.storage.list<number>({ prefix: `${soort}:` })).keys()) if (oud !== dag) await this.ctx.storage.delete(oud);
    return true;
  }
}

const json = (d: unknown, status = 200, extra: Record<string, string> = {}): Response => Response.json(d, { status, headers: { 'x-content-type-options': 'nosniff', 'cache-control': 'no-store', ...extra } });
const DRUK = 'Het is nu te druk. Gebruik de vaste vragen, die werken altijd.';

async function route(env: Env, mag: () => Promise<boolean>, van: string, naar: string): Promise<Response> {
  const sleutel = `route1:${van}:${naar}`, kop = { 'cache-control': 'public, max-age=604800' }, klaar = await env.OPSLAG.get(sleutel);
  if (klaar) return new Response(klaar, { headers: { 'content-type': 'application/json', ...kop } });
  if (!(await mag())) return json({ fout: DRUK }, 429);
  const a = plek(van).ll, b = plek(naar).ll;
  const r = await fetch('https://valhalla1.openstreetmap.de/route', { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': 'Meldkamer-sim/0.1 (+https://github.com/Emiel98/meldkamer-sim)' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ locations: [a, b].map(([lon, lat]) => ({ lon, lat, radius: 120, minimum_reachability: 50 })), costing: 'auto', units: 'kilometers', directions_type: 'none' }) });
  if (!r.ok) throw new Error(`Routedienst ${r.status}`);
  const { trip } = await r.json<{ trip: { legs: { shape: string; summary: { length: number; time: number } }[] } }>(), leg = trip.legs[0], d: RouteData = { lijn: leg.shape, sec: Math.round(leg.summary.time), m: Math.round(leg.summary.length * 1000) }, tekst = JSON.stringify(d);
  await env.OPSLAG.put(sleutel, tekst, { expirationTtl: 90 * 86400 }); return new Response(tekst, { headers: { 'content-type': 'application/json', ...kop } });
}

async function bel(req: Request, env: Env, mag: () => Promise<boolean>): Promise<Response> {
  const q = leesVraag(await req.json().catch(() => null)); if (!q) return json({ fout: 'Onbekend gesprek' }, 400);
  if (!(await mag())) return json({ fout: DRUK }, 429);
  const messages = opdracht(q);
  for (const model of ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct'] as const) {
    try {
      const a = leesAntwoord(await env.AI.run(model as Parameters<Ai['run']>[0], { messages, max_tokens: 200, temperature: 0.6 } as never), q.tekst);
      if (a) { const sleutel = `ai.${crypto.randomUUID()}`; if (env.STEM === 'aan') await env.OPSLAG.put(`zin:${sleutel}`, JSON.stringify({ tekst: a.tekst, m: q.m, w: q.w, dubbel: q.dubbel }), { expirationTtl: 900 }); return json({ ...a, stem: sleutel }); }
    } catch (e) { console.warn('Beller', model, String(e)); }
  }
  return json({ fout: 'De beller is even niet te verstaan.' }, 502);
}

async function hoor(req: Request, env: Env, mag: () => Promise<boolean>): Promise<Response> {
  if (Number(req.headers.get('content-length') ?? 0) > 1_500_000) return json({ fout: 'Dat was te lang. Praat hooguit twintig seconden.' }, 413);
  const b = new Uint8Array(await req.arrayBuffer()); if (b.length < 800) return json({ tekst: '' }); if (b.length > 1_500_000) return json({ fout: 'Dat was te lang. Praat hooguit twintig seconden.' }, 413);
  if (!(await mag())) return json({ fout: DRUK }, 429);
  let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  const r = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: btoa(s), language: 'nl', vad_filter: true, initial_prompt: 'Een centralist van de 112-meldkamer praat met een beller.' }) as { text?: string };
  return json({ tekst: (r.text ?? '').trim().slice(0, 300) });
}

/** Spreekt alleen zinnen uit die de server zelf kent. Vaste zinnen worden bewaard en kosten dus één keer geld. */
async function stem(env: Env, mag: (n: number) => Promise<boolean>, sleutel: string): Promise<Response> {
  if (env.STEM !== 'aan') return json({ fout: 'De stem staat uit' }, 503);
  if (!/^[\w.-]{3,80}$/.test(sleutel)) return json({ fout: 'Onbekende zin' }, 400);
  const kop = { 'content-type': 'audio/mpeg', 'cache-control': 'public, max-age=2592000' }, vast = !sleutel.startsWith('ai.'), bewaard = await env.OPSLAG.get(`stem1:${sleutel}`, 'arrayBuffer'); if (bewaard) return new Response(bewaard, { headers: kop });
  const los = vast ? null : await env.OPSLAG.get<{ tekst: string; m: string; w: number; dubbel: boolean }>(`zin:${sleutel}`, 'json'), z = vast ? zin(sleutel) : los && { ...los, m: melding(los.m) }; if (!z) return json({ fout: 'Onbekende zin' }, 404);
  const text = TOONTEKEN[z.m.gemoed] + z.tekst; if (!(await mag(text.length))) return json({ fout: DRUK }, 429);
  const r = await env.AI.run('elevenlabs/eleven-v3' as Parameters<Ai['run']>[0], { text, voice_id: stemVan(z.m, z.w, z.dubbel), language_code: 'nl', output_format: 'mp3_44100_64' } as never, { gateway: { id: 'default' } }) as { audio?: string; result?: { audio?: string } }, adres = r.audio ?? r.result?.audio;
  if (!adres) throw new Error('Geen geluid ontvangen'); const a = await fetch(adres); if (!a.ok) throw new Error(`Geluid ${a.status}`); const buf = await a.arrayBuffer();
  await env.OPSLAG.put(`stem1:${sleutel}`, buf, vast ? undefined : { expirationTtl: 900 }); return new Response(buf, { headers: kop });
}

export default {
  async fetch(req, env): Promise<Response> {
    const url = new URL(req.url); 
    // Een ontbrekend bestand is echt een 404. Zou hier de startpagina komen, dan blijft een browser op een kapot script hangen.
    if (!url.pathname.startsWith('/api/')) return /^\/beheer\/?$/.test(url.pathname) ? env.ASSETS.fetch(new Request(new URL('/', url), req)) : url.pathname.includes('.') ? new Response('Niet gevonden', { status: 404, headers: { 'cache-control': 'no-store' } }) : Response.redirect(`${url.origin}/`, 302);
    const wie = req.headers.get('cf-connecting-ip') ?? 'onbekend', mag = (soort: Soort) => (n = 1) => env.TELLER.get(env.TELLER.idFromName('alles')).neem(soort, wie, n);
    try {
      if (url.pathname === '/api/live' || url.pathname.startsWith('/api/beheer/')) return await env.ZAAL.get(env.ZAAL.idFromName('zaal')).fetch(req);
      if (url.pathname === '/api/status' && req.method === 'GET') return json({ stem: env.STEM === 'aan' });
      if (url.pathname === '/api/route' && req.method === 'GET') { const van = url.searchParams.get('van'), naar = url.searchParams.get('naar'); return kentPlek(van) && kentPlek(naar) && van !== naar ? await route(env, mag('route'), van, naar) : json({ fout: 'Onbekende route' }, 400); }
      if (url.pathname === '/api/stem' && req.method === 'GET') return await stem(env, mag('stem'), url.searchParams.get('zin') ?? '');
      if (req.method === 'POST') { const o = req.headers.get('origin'); if (o && o !== url.origin) return json({ fout: 'Niet toegestaan' }, 403); if (url.pathname === '/api/bel') return await bel(req, env, mag('bel')); if (url.pathname === '/api/hoor') return await hoor(req, env, mag('hoor')); }
      return json({ fout: 'Niet gevonden' }, 404);
    } catch (e) { console.error(url.pathname, String(e)); return json({ fout: 'Dit lukt nu even niet.' }, 502); }
  },
} satisfies ExportedHandler<Env>;
