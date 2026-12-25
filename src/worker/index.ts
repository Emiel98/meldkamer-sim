/**
 * Server van Meldkamer. Levert het spel, rekent routes uit tussen vaste plaatsen en laat een AI de beller spelen.
 * Alles wat geld of AI-tegoed kost, heeft een grens per dag en per bezoeker.
 */
import { DurableObject } from 'cloudflare:workers';
import { PLEKKEN, type Plek } from '../spel/gebied';
import { gebruik, type Kamer } from '../spel/kamer';
import { leesLimieten, type RouteData } from '../spel/route';
import { leesAntwoord, leesVraag, opdracht } from './bel';
import { leesPraat, leesPraatAntwoord, praatOpdracht } from './praat';
import { stemVan, TOONTEKEN, zin } from './wie';
import { melding } from '../spel/meldingen';
import { Sessie } from './sessie';
import { adressenVoor, zoekNummers } from './straten';
import { buitenVoor, isVol, LEEG, vulVerder, type Vulstand } from './buiten';
import type { Straat } from '../spel/korps';
import { NL, type Plaats } from '../spel/nederland';
import { Zaal } from './zaal';
import { accountApi, haalRegels, magPremium, metRegels, Speler, spelerVan } from './account';
import { bezoeker, metKoppen } from './veilig';
import { naamSleutel } from '../spel/account';
import { keurWeer, weerUit, type Weer } from '../spel/bijzonder';
import { vakGoed } from '../spel/rd';
import { haalFoto, haalPlek, haalVak, plekSleutel } from './drone';
import { keurProbleem } from '../spel/probleem';
import { openbaar, type Regels } from '../spel/regels';

export { Sessie, Speler, Zaal };

interface Env { ASSETS: Fetcher; OPSLAG: KVNamespace; AI: Ai; TELLER: DurableObjectNamespace<Teller>; ZAAL: DurableObjectNamespace<Zaal>; SESSIE: DurableObjectNamespace<Sessie>; SPELER: DurableObjectNamespace<Speler>; /** 'aan' als er tegoed is voor de betaalde stem */ STEM: string; PDOK?: string; TOP10?: string; DRONE?: string; /** snelle grens op alle aanvragen van één bezoeker */ RATE?: RateLimit }
type Soort = 'probleem' | 'drone' | 'vak' | 'weer' | 'leen' | 'bel' | 'hoor' | 'stem' | 'route' | 'samen' | 'kamer' | 'nieuw' | 'inlog' | 'straten';
/** Grenzen per dag voor alle spelers samen, en per speler of bezoeker per dag en per minuut. Zo kan één iemand niet het tegoed van iedereen opmaken. Stem telt in letters. */
const GRENS: Record<Soort, { dag: number; eigen: number; minuut: number }> = { probleem: { dag: 400, eigen: 15, minuut: 3 }, /** eigen plek en twee foto's: drie per incident */ drone: { dag: 6000, eigen: 600, minuut: 24 }, /** een stukje straat voor wie meerijdt; wat al bekend is, telt niet mee */ vak: { dag: 9000, eigen: 3000, minuut: 90 }, weer: { dag: 3000, eigen: 3000, minuut: 60 }, leen: { dag: 600, eigen: 16, minuut: 5 }, bel: { dag: 450, eigen: 250, minuut: 20 }, hoor: { dag: 500, eigen: 250, minuut: 20 }, stem: { dag: 20000, eigen: 10000, minuut: 3000 }, route: { dag: 3000, eigen: 1500, minuut: 120 }, samen: { dag: 4000, eigen: 500, minuut: 20 }, kamer: { dag: 200, eigen: 60, minuut: 10 }, nieuw: { dag: 300, eigen: 10, minuut: 3 }, inlog: { dag: 20000, eigen: 300, minuut: 10 }, straten: { dag: 4000, eigen: 1500, minuut: 60 } };

export class Teller extends DurableObject<Env> {
  private lucht = new Map<string, { op: number; w: Promise<Weer | null> }>();
  /** Het weer in een vak van een kwart graad. Eén antwoord geldt een kwartier voor iedereen in dat vak. Bij een storing blijft het vorige gelden. */
  async weer(x: number, y: number): Promise<Weer | null> {
    const k = `${x}:${y}`, oud = this.lucht.get(k); if (oud && Date.now() - oud.op < 900_000) return oud.w; const nieuw = (async (): Promise<Weer | null> => {
      if (!(await this.neem('weer', 'alles', 1))) return oud ? oud.w : null;
      try {
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${y}&longitude=${x}&current=temperature_2m,wind_gusts_10m,precipitation,snowfall,weather_code`, { headers: { 'user-agent': 'Meldkamer-sim/0.1 (+https://github.com/Emiel98/meldkamer-sim)' }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(`Weer ${r.status}`);
        const { current: c } = await r.json<{ current: { interval?: number; temperature_2m: number; wind_gusts_10m: number; precipitation: number; snowfall: number; weather_code: number } }>(), maal = 3600 / (c.interval || 900);
        return keurWeer(weerUit({ temp: c.temperature_2m, vlaag: c.wind_gusts_10m, regen: c.precipitation * maal, sneeuw: c.snowfall * maal, code: c.weather_code }));
      } catch (e) { console.warn('Weer', String(e)); const w = oud ? await oud.w : null; this.lucht.set(k, { op: Date.now() - 780_000, w: Promise.resolve(w) }); return w; }
    })(); if (this.lucht.size > 300) this.lucht.clear(); this.lucht.set(k, { op: Date.now(), w: nieuw }); return nieuw;
  }
  /** Gebouwen en wegen onder de drone. Eén keer opgehaald, daarna een half jaar bewaard. Dit draait in een eigen `Teller`, want het uitlezen kost rekentijd. */
  private plekken = new Map<string, Promise<string>>();
  async dronePlek(lon: number, lat: number): Promise<string> {
    const ll: [number, number] = [lon, lat], k = plekSleutel(ll), bezig = this.plekken.get(k); if (bezig) return bezig;
    const nieuw = (async (): Promise<string> => { const al = await this.env.OPSLAG.get(k); if (al) return al; const { plek, heel } = await haalPlek(this.env, ll), t = JSON.stringify(plek); if (plek.huizen.length || plek.wegen.length) await this.env.OPSLAG.put(k, t, { expirationTtl: heel ? 180 * 86400 : 3600 }).catch((e: unknown) => console.warn('Drone bewaren', String(e))); return t; })();
    this.plekken.set(k, nieuw); void nieuw.catch(() => {}).finally(() => this.plekken.delete(k)); return nieuw;
  }
  /** Echte adressen voor een dienst. Hier en niet in de aanvraag zelf, want de bestanden van grote steden zijn groot. */
  async adressen(l: Plaats[], zaad: number): Promise<Straat[]> { return adressenVoor(async (pad) => { const r = await this.env.ASSETS.fetch(new Request(`https://meldkamer${pad}`)); return r.ok ? r.text() : null; }, l, zaad); }
  /** Water, bos en recreatie voor een dienst. In een eigen `Teller`, want de kaartgegevens zijn groot. */
  async buiten(l: Plaats[], zaad: number): Promise<Straat[]> { await this.vul(); return buitenVoor(this.env, this.ctx.storage, l, zaad); }
  /** Haalt vooraf alle plaatsen van Nederland op, een paar per keer, en gaat vanzelf door tot alles er is. */
  async vul(): Promise<{ klaar: number; mist: number; totaal: number; per: Vulstand['per'] }> {
    const v = (await this.ctx.storage.get<Vulstand>('vulstand3')) ?? LEEG; if (!isVol(v, NL.plaats) && (await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + 1000); return { klaar: v.klaar, mist: v.mist.length, totaal: NL.plaats.length, per: v.per };
  }
  async alarm(): Promise<void> { const { stand, wacht } = await vulVerder(this.env, this.ctx.storage, NL.plaats, (await this.ctx.storage.get<Vulstand>('vulstand3')) ?? LEEG); await this.ctx.storage.put('vulstand3', stand); if (wacht) await this.ctx.storage.setAlarm(Date.now() + wacht * 1000); }
  /** Stukjes straat voor wie meerijdt, een kwartaal bewaard in de opslag van deze `Teller`. */
  private vakken = new Map<string, Promise<{ t: string; heel: boolean }>>();
  async vakKlaar(x: number, y: number): Promise<string | null> { const v = await this.ctx.storage.get<{ op: number; t: string }>(`vak2:${x}:${y}`); return v && Date.now() - v.op < 90 * 86400_000 ? v.t : null; }
  async vak(x: number, y: number): Promise<{ t: string; heel: boolean }> {
    const k = `vak2:${x}:${y}`, bezig = this.vakken.get(k); if (bezig) return bezig;
    const nieuw = haalVak(this.env, x, y).then(async ({ vak, heel }) => { const t = JSON.stringify(vak); if (heel && t.length < 1_500_000) await this.ctx.storage.put(k, { op: Date.now(), t }).catch((e: unknown) => console.warn('Vak bewaren', String(e))); return { t, heel }; }); this.vakken.set(k, nieuw); void nieuw.catch(() => {}).finally(() => this.vakken.delete(k)); return nieuw;
  }
  private minuten = new Map<string, { m: number; n: number }>(); private vandaag = { dag: '', per: new Map<string, number>() };
  /** Wat er vandaag is gebruikt, voor de systeemstatus. */
  async verbruik(): Promise<{ tel: Record<string, number>; max: Record<string, number> }> { const dag = new Date().toISOString().slice(0, 10), k = Object.keys(GRENS), m = await this.ctx.storage.get<number>(k.map((x) => `${x}:${dag}`)); return { tel: Object.fromEntries(k.map((x) => [x, m.get(`${x}:${dag}`) ?? 0])), max: Object.fromEntries(k.map((x) => [x, GRENS[x as Soort].dag])) }; }
  /** Boekt verbruik en zegt of het nog mag. */
  async neem(soort: Soort, wie: string, n: number): Promise<boolean> {
    const nu = Date.now(), m = Math.floor(nu / 60000), k = `${soort}:${wie}`, x = this.minuten.get(k); if (this.minuten.size > 2000) for (const [q, v] of this.minuten) if (v.m !== m) this.minuten.delete(q);
    const d = new Date(nu).toISOString().slice(0, 10); if (this.vandaag.dag !== d) this.vandaag = { dag: d, per: new Map() }; const eigen = (this.vandaag.per.get(k) ?? 0) + n; if (eigen > GRENS[soort].eigen) return false;
    const inMinuut = (x?.m === m ? x.n : 0) + n; if (inMinuut > GRENS[soort].minuut) return false;
    const dag = `${soort}:${d}`, totaal = ((await this.ctx.storage.get<number>(dag)) ?? 0) + n; if (totaal > GRENS[soort].dag) return false;
    this.minuten.set(k, { m, n: inMinuut }); this.vandaag.per.set(k, eigen); await this.ctx.storage.put(dag, totaal); if (totaal === n) for (const oud of (await this.ctx.storage.list<number>({ prefix: `${soort}:` })).keys()) if (oud !== dag) await this.ctx.storage.delete(oud);
    return true;
  }
}

const json = (d: unknown, status = 200, extra: Record<string, string> = {}): Response => Response.json(d, { status, headers: { 'x-content-type-options': 'nosniff', 'cache-control': 'no-store', ...extra } });
let vulling: { op: number; t: string } | null = null;
const DRUK = 'Het is nu te druk. Gebruik de vaste vragen, die werken altijd.';

/** Plaatsen waar routes tussen mogen: die van het spel zelf, of die van een bewaarde meldkamer. */
const kamers = new Map<string, { k: Kamer; op: number }>();
async function haalKamer(env: Env, id: string, vers = 60_000): Promise<Kamer | null> { const x = kamers.get(id); if (x && Date.now() - x.op < vers) return x.k; const k = await zaal(env).kamer(id) as Kamer | null; if (k) { if (kamers.size > 40) kamers.clear(); kamers.set(id, { k, op: Date.now() }); } return k; }
const zaal = (env: Env) => env.ZAAL.get(env.ZAAL.idFromName('zaal'));
const punt = (p: Plek): string => p.ll.map((x) => x.toFixed(5)).join();

/** De maximumsnelheid en de verkeerslichten langs een route die al bekend is. */
async function limieten(lijn: string): Promise<{ l: [number, number][]; r?: number[] } | null> {
  const x = await fetch('https://valhalla1.openstreetmap.de/trace_attributes', { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': 'Meldkamer-sim/0.1 (+https://github.com/Emiel98/meldkamer-sim)' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ encoded_polyline: lijn, costing: 'auto', shape_match: 'edge_walk', filters: { attributes: ['edge.speed_limit', 'edge.speed', 'edge.end_shape_index', 'edge.traffic_signal'], action: 'include' } }) }).catch(() => null);
  return x?.ok ? leesLimieten(await x.json().catch(() => null)) : null;
}
async function route(env: Env, mag: (() => Promise<boolean>) | null, van: Plek, naar: Plek, eigen: boolean): Promise<Response> {
  const oud = eigen ? `route2:${punt(van)}:${punt(naar)}` : `route1:${van.id}:${naar.id}`, vorig = oud.replace(/^route(\d)/, 'route$1s'), sleutel = oud.replace(/^route(\d)/, 'route$1l'), kop = { 'cache-control': 'public, max-age=604800' }, klaar = await env.OPSLAG.get(sleutel);
  if (klaar) return new Response(klaar, { headers: { 'content-type': 'application/json', ...kop } });
  // Een route van voor de limieten: alleen de limieten erbij halen. Lukt dat niet, dan is de oude route beter dan geen route.
  const vroeger = await env.OPSLAG.get(vorig) ?? await env.OPSLAG.get(oud), nogEven = (t: string): Response => new Response(t, { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=3600' } });
  if (!mag) return vroeger ? nogEven(vroeger) : json({ fout: 'Log eerst in.' }, 401); if (!(await mag())) return vroeger ? nogEven(vroeger) : json({ fout: DRUK }, 429);
  const bewaar = async (d: RouteData): Promise<Response> => { const x = await limieten(d.lijn), tekst = JSON.stringify({ ...d, ...x }); if (!x) { await env.OPSLAG.put(vorig, tekst, { expirationTtl: 90 * 86400 }); return nogEven(tekst); } await env.OPSLAG.put(sleutel, tekst, { expirationTtl: 90 * 86400 }); return new Response(tekst, { headers: { 'content-type': 'application/json', ...kop } }); };
  if (vroeger) { const d = JSON.parse(vroeger) as RouteData; if (d.s) return bewaar(d); }
  const a = van.ll, b = naar.ll;
  const r = await fetch('https://valhalla1.openstreetmap.de/route', { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': 'Meldkamer-sim/0.1 (+https://github.com/Emiel98/meldkamer-sim)' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ locations: [a, b].map(([lon, lat]) => ({ lon, lat, radius: 120, minimum_reachability: 50 })), costing: 'auto', units: 'kilometers', directions_type: 'maneuvers' }) }).catch(() => null);
  if (!r?.ok) { if (vroeger) return nogEven(vroeger); throw new Error(`Routedienst ${r?.status ?? 'reageert niet'}`); }
  const { trip } = await r.json<{ trip: { legs: { shape: string; summary: { length: number; time: number }; maneuvers?: { time: number; end_shape_index: number }[] }[] } }>(), leg = trip.legs[0], d: RouteData = { lijn: leg.shape, sec: Math.round(leg.summary.time), m: Math.round(leg.summary.length * 1000), ...(leg.maneuvers?.length ? { s: leg.maneuvers.map((q): [number, number] => [q.end_shape_index, Math.round(q.time * 10) / 10]) } : {}) }; return bewaar(d);
}

const MODELLEN = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct'] as const;
async function bel(req: Request, env: Env, mag: () => Promise<boolean>): Promise<Response> {
  const q = leesVraag(await req.json().catch(() => null)); if (!q) return json({ fout: 'Onbekend gesprek' }, 400);
  if (!(await mag())) return json({ fout: DRUK }, 429);
  const k = q.kamer ? await haalKamer(env, q.kamer) : null; if (q.kamer && !k) return json({ fout: 'Onbekend gesprek' }, 400);
  // Alles hieronder tot `gebruik()` loopt in één keer door, dus een ander verzoek ziet deze plaatsen nooit.
  let messages; try { gebruik(k ?? undefined); messages = opdracht(q); } finally { gebruik(); }
  for (const model of MODELLEN) {
    try {
      const a = leesAntwoord(await env.AI.run(model as Parameters<Ai['run']>[0], { messages, max_tokens: 200, temperature: 0.6 } as never), q.tekst);
      if (a) { const sleutel = `ai.${crypto.randomUUID()}`; if (env.STEM === 'aan') await env.OPSLAG.put(`zin:${sleutel}`, JSON.stringify({ tekst: a.tekst, m: q.m, w: q.w, dubbel: q.dubbel }), { expirationTtl: 900 }); return json({ ...a, stem: sleutel }); }
    } catch (e) { console.warn('Beller', model, String(e)); }
  }
  return json({ fout: 'De beller is even niet te verstaan.' }, 502);
}

/** Eenheden en instanties op eigen tekst laten antwoorden. */
async function praat(req: Request, env: Env, mag: () => Promise<boolean>): Promise<Response> {
  const q = leesPraat(await req.json().catch(() => null)); if (!q) return json({ fout: 'Onbekend gesprek' }, 400); if (!(await mag())) return json({ fout: DRUK }, 429); const messages = praatOpdracht(q);
  for (const model of MODELLEN) { try { const a = leesPraatAntwoord(await env.AI.run(model as Parameters<Ai['run']>[0], { messages, max_tokens: 160, temperature: 0.5 } as never)); if (a) return json(a); } catch (e) { console.warn('Praat', model, String(e)); } }
  return json({ fout: 'Er komt nu geen antwoord.' }, 502);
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

const MET_LOGIN = /^\/api\/(probleem|drone|vak|weer|ranglijst|bijstand|live|sessies?|bel|praat|hoor|stem|kamers?|kamer\/weg)$/;
/** Geeft door wie dit is. Een naam die de browser zelf meestuurt, telt niet. */
const alsSpeler = (req: Request, adres: string, naam: string): Request => { const r = new Request(adres, req); r.headers.set('x-speler', encodeURIComponent(naam)); return r; };
async function antwoord(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    // Een ontbrekend bestand is echt een 404. Zou hier de startpagina komen, dan blijft een browser op een kapot script hangen.
    if (!url.pathname.startsWith('/api/')) return /^\/(beheer|meldkamers)\/?$/.test(url.pathname) ? env.ASSETS.fetch(new Request(new URL('/', url), req)) : url.pathname.includes('.') ? new Response('Niet gevonden', { status: 404, headers: { 'cache-control': 'no-store' } }) : Response.redirect(`${url.origin}/`, 302);
    const ip = bezoeker(req.headers.get('cf-connecting-ip')); if (env.RATE && !(await env.RATE.limit({ key: ip })).success) return json({ fout: 'Dat gaat te snel. Wacht een minuut.' }, 429, { 'retry-after': '60' });
    // Alles wat tegoed kost of met anderen verbindt, is alleen voor wie is ingelogd. Een route die al bekend is, mag iedereen zien: het beheer tekent die ook.
    const pad = url.pathname, ik = MET_LOGIN.test(pad) || pad === '/api/route' ? await spelerVan(req, env) : null; if (!ik && MET_LOGIN.test(pad)) return json({ fout: 'Log eerst in.' }, 401);
    const wie = ik ?? ip, mag = (soort: Soort) => (n = 1) => env.TELLER.get(env.TELLER.idFromName('alles')).neem(soort, wie, n);
    try {
      if (pad === '/api/live') return await env.ZAAL.get(env.ZAAL.idFromName('zaal')).fetch(alsSpeler(req, req.url, ik!)); if (pad.startsWith('/api/beheer/')) return await env.ZAAL.get(env.ZAAL.idFromName('zaal')).fetch(req);
      if (url.pathname === '/api/account' || url.pathname.startsWith('/api/account/')) return await accountApi(req, env, url, mag, { adressen: async (l, zaad) => await env.TELLER.get(env.TELLER.idFromName('buiten')).adressen(l, zaad) as unknown as Straat[], buiten: async (l, zaad) => (await mag('straten')()) ? await env.TELLER.get(env.TELLER.idFromName('buiten')).buiten(l, zaad) as unknown as Straat[] : [] });
      if (url.pathname === '/api/regels' && req.method === 'GET') return json({ regels: openbaar(JSON.parse(await haalRegels(env)) as Regels, Date.now()) });
      if (pad === '/api/weer' && req.method === 'GET') { const x = Number(url.searchParams.get('x')), y = Number(url.searchParams.get('y')); if (!(x >= 3 && x <= 7.5 && y >= 50.5 && y <= 54) || x * 4 % 1 || y * 4 % 1) return json({ fout: 'Buiten Nederland' }, 400); return json({ weer: await env.TELLER.get(env.TELLER.idFromName('alles')).weer(x, y) }); }
      if (pad === '/api/probleem' && req.method === 'GET') return json({ lijst: await zaal(env).mijnProblemen(ik!) });
      if (pad === '/api/ranglijst' && req.method === 'GET') return json(await zaal(env).ranglijst(naamSleutel(ik!)));
      // Hoe ver de lijst met water, bos, sportterreinen en campings van heel Nederland is. Alleen aantallen en een paar namen van de kaart.
      if (pad === '/api/buiten' && req.method === 'GET') { if (!vulling || Date.now() - vulling.op > 20_000) vulling = { op: Date.now(), t: JSON.stringify(await env.TELLER.get(env.TELLER.idFromName('buiten')).vul()) }; return new Response(vulling.t, { headers: { 'content-type': 'application/json', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' } }); }
      if (url.pathname === '/api/status' && req.method === 'GET') return json({ stem: env.STEM === 'aan' });
      if (url.pathname === '/api/route' && req.method === 'GET') { const van = url.searchParams.get('van'), naar = url.searchParams.get('naar'), kid = url.searchParams.get('kamer'), goed = !!kid && /^[\w-]{4,40}$/.test(kid), zoek = async (vers?: number) => { const l = kid ? (goed ? (await haalKamer(env, kid, vers))?.plekken : null) ?? [] : PLEKKEN; return [l.find((p) => p.id === van), l.find((p) => p.id === naar)] as const; }; let [a, b] = await zoek(); if (goed && (!a || !b)) [a, b] = await zoek(4000); return a && b && a !== b ? await route(env, ik ? mag('route') : null, a, b, !!kid) : json({ fout: 'Onbekende route' }, 400); }
      if (pad === '/api/vak' && req.method === 'GET') {
        const x = Number(url.searchParams.get('x')), y = Number(url.searchParams.get('y')); if (!vakGoed(x, y)) return json({ fout: 'Onbekend vak' }, 400); if (!(await magPremium(env, ik!, 'rit'))) return json({ fout: 'Meerijden hoort bij premium.' }, 403);
        // Een vak is voor iedereen gelijk. Wat al eens is opgehaald, komt uit de opslag en telt niet mee voor de grens.
        const kast = env.TELLER.get(env.TELLER.idFromName(`vak${(x * 7 + y) % 8}`)), kop = (n: number): Record<string, string> => ({ 'content-type': 'application/json', 'x-content-type-options': 'nosniff', 'cache-control': `private, max-age=${n}` }), al = await kast.vakKlaar(x, y); if (al) return new Response(al, { headers: kop(604800) });
        if (!(await mag('vak')())) return json({ fout: DRUK }, 429); const { t, heel } = await kast.vak(x, y); return new Response(t, { headers: kop(heel ? 604800 : 120) });
      }
      if (pad === '/api/drone' && req.method === 'GET') {
        const kid = url.searchParams.get('kamer'), id = url.searchParams.get('plek'), wat = url.searchParams.get('wat'), goed = !!kid && /^[\w-]{4,40}$/.test(kid), zoek = async (vers?: number) => (kid ? (goed ? (await haalKamer(env, kid, vers))?.plekken : null) ?? [] : PLEKKEN).find((p) => p.id === id), p = (await zoek()) ?? (goed ? await zoek(4000) : undefined);
        if (!p || !['plek', 'dicht', 'ver'].includes(wat ?? '')) return json({ fout: 'Onbekende plek' }, 400); if (!(await magPremium(env, ik!, 'drone'))) return json({ fout: 'De drone hoort bij premium.' }, 403); if (!(await mag('drone')())) return json({ fout: 'De drone kan nu even niet vliegen.' }, 429); if (wat !== 'plek') return await haalFoto(env, p.ll, wat as 'dicht' | 'ver');
        return new Response(await env.TELLER.get(env.TELLER.idFromName(`drone${Math.abs(Math.round(p.ll[0] * 1e4)) % 8}`)).dronePlek(p.ll[0], p.ll[1]), { headers: { 'content-type': 'application/json', 'x-content-type-options': 'nosniff', 'cache-control': 'private, max-age=86400' } });
      }
      if (url.pathname === '/api/sessies' && req.method === 'GET') return json({ sessies: await zaal(env).sessies() });
      if (url.pathname === '/api/sessie') { const code = (url.searchParams.get('code') ?? '').toUpperCase(), o = req.headers.get('origin'); if (!/^[A-HJ-NP-Z2-9]{5}$/.test(code)) return json({ fout: 'Deze code klopt niet.' }, 400); if (o !== url.origin) return json({ fout: 'Niet toegestaan' }, 403); if (!(await mag('samen')())) return json({ fout: 'Te veel pogingen. Wacht een minuut.' }, 429); return await env.SESSIE.get(env.SESSIE.idFromName(code)).fetch(alsSpeler(req, `${url.origin}/api/sessie?code=${code}`, ik!)); }
      if (url.pathname === '/api/kamers' && req.method === 'GET') return json({ kamers: await zaal(env).lijstKamers() });
      if (url.pathname === '/api/kamer' && req.method === 'GET') { const id = url.searchParams.get('id') ?? '', x = /^[\w-]{4,40}$/.test(id) ? await zaal(env).kamer(id, url.searchParams.has('speel')) : null; if (!x) return json({ fout: 'Deze meldkamer bestaat niet meer.' }, 404);
        // Straten zonder echt huisnummer krijgen er een, één keer per meldkamer.
        if (url.searchParams.has('speel') && x.plekken.some((p) => p.soort === 'adres' && !p.nrs?.length && !/^[AN]\d/.test(p.straat)) && await mag('straten')()) { const l = await zoekNummers(env, x.plekken as Plek[]), erbij = Object.fromEntries(l.filter((p, i) => p !== x.plekken[i]).map((p) => [p.id, p.nrs!])); if (Object.keys(erbij).length) { await zaal(env).zetNummers(id, erbij); return json({ kamer: { ...x, plekken: l } }); } }
        return json({ kamer: x }); }
      if (url.pathname === '/api/stem' && req.method === 'GET') return await stem(env, mag('stem'), url.searchParams.get('zin') ?? '');
      if (req.method === 'POST') { const o = req.headers.get('origin'); if (o !== url.origin) return json({ fout: 'Niet toegestaan' }, 403); if (pad === '/api/ranglijst') { const d = await req.json().catch(() => null) as { stil?: unknown } | null; await zaal(env).zetStil(naamSleutel(ik!), d?.stil === true); return json(await zaal(env).ranglijst(naamSleutel(ik!))); }
        if (pad === '/api/probleem') { const t = await req.text(); if (t.length > 30_000) return json({ fout: 'Dit is te veel tekst.' }, 413); let d: unknown; try { d = JSON.parse(t); } catch { return json({ fout: 'Onleesbaar' }, 400); } const p = keurProbleem(d); if ('fout' in p) return json(p, 400); if (!(await mag('probleem')())) return json({ fout: 'Je hebt al veel gemeld. Probeer het later weer.' }, 429); await zaal(env).meldProbleem(ik!, JSON.stringify(p)); return json({ lijst: await zaal(env).mijnProblemen(ik!) }); }
        // Te vaak geleend is geen fout: dan komt de hulp van een regio in plaats van een speler.
        if (pad === '/api/bijstand') return json({ van: (await mag('leen')()) ? await zaal(env).leen(naamSleutel(ik!)) : '' });
        if (/^\/api\/(bel|praat)$/.test(pad)) metRegels(await haalRegels(env)); if (url.pathname === '/api/bel') return await bel(req, env, mag('bel')); if (url.pathname === '/api/praat') return await praat(req, env, mag('bel')); if (url.pathname === '/api/hoor') return await hoor(req, env, mag('hoor'));
        if (url.pathname === '/api/kamer' || url.pathname === '/api/kamer/weg') { if (Number(req.headers.get('content-length') ?? 0) > 120_000) return json({ fout: 'Deze meldkamer is te groot.' }, 413); if (!(await mag('kamer')())) return json({ fout: 'Je bewaart te snel. Wacht een minuut.' }, 429); const t = await req.text(); if (t.length > 120_000) return json({ fout: 'Deze meldkamer is te groot.' }, 413); let d: { kamer?: unknown; id?: string; sleutel?: string; maker?: string; openbaar?: boolean }; try { d = JSON.parse(t) as typeof d; } catch { return json({ fout: 'Onleesbaar' }, 400); }
          if (url.pathname.endsWith('/weg')) return (await zaal(env).wisKamer(String(d.id), String(d.sleutel))) ? json({ ok: true }) : json({ fout: 'Dit is niet jouw meldkamer.' }, 403); const u = await zaal(env).bewaarKamer(d.kamer, String(d.sleutel), String(d.maker ?? ''), !!d.openbaar); if ('id' in u) kamers.delete(u.id); return json(u, 'fout' in u ? 400 : 200); } }
      return json({ fout: 'Niet gevonden' }, 404);
    } catch (e) { console.error(url.pathname, String(e)); return json({ fout: 'Dit lukt nu even niet.' }, 502); }
}

export default { fetch: async (req, env): Promise<Response> => metKoppen(await antwoord(req, env)) } satisfies ExportedHandler<Env>;
