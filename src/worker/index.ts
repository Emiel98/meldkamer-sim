/**
 * Server van Meldkamer. Levert het spel en rekent routes uit tussen vaste plaatsen.
 * Hier staat niets in dat geld kan kosten: geen AI en geen betaalde dienst. Alles wat een gratis dienst van een ander belast, heeft een grens per dag en per bezoeker.
 */
import { eenKeer, inRij, ligtEruit } from './rij';
import { STANDAARDPLUS } from '../spel/plus';
import { beheerderVan } from './beheerders';
import { vlak } from '../spel/zoek';
import { keurFout } from '../spel/fouten';
import { DurableObject } from 'cloudflare:workers';
import { isNr, PLEKKEN, puntPlek, type Plek } from '../spel/gebied';
import type { Kamer } from '../spel/kamer';
import { leesLimieten, type RouteData } from '../spel/route';
import { Sessie } from './sessie';
import { kanMeer, ontleed, plaatsenBij, plekVan, type Regelstraat, zoekRegels } from '../spel/straatzoek';
import { adresbestand, adressenVoor, zoekNummers } from './straten';
import { buitenVoor, isVol, LEEG, vulVerder, type Vulstand } from './buiten';
import type { Straat } from '../spel/korps';
import { NL, type Plaats } from '../spel/nederland';
import { Zaal } from './zaal';
import { accountApi, paneelApi, haalRegels, magPremium, Speler, spelerVan } from './account';
import { WEERDIENST } from './status';
import { bezoeker, metKoppen } from './veilig';
import { naamSleutel } from '../spel/account';
import { keurWeer, leesMet, type Weer } from '../spel/bijzonder';
import { haalFoto, haalPlek, plekSleutel } from './drone';
import { isFotoId } from '../spel/namen';
import { keurProbleem } from '../spel/probleem';
import { openbaar, type Regels } from '../spel/regels';

export { Sessie, Speler, Zaal };

interface Env {
  ASSETS: Fetcher;
  OPSLAG: KVNamespace;
  TELLER: DurableObjectNamespace<Teller>;
  ZAAL: DurableObjectNamespace<Zaal>;
  SESSIE: DurableObjectNamespace<Sessie>;
  SPELER: DurableObjectNamespace<Speler>;
  PDOK?: string;
  TOP10?: string;
  DRONE?: string;
  ROUTES?: string;
  /** snelle grens op alle aanvragen van één bezoeker */ RATE?: RateLimit;
}
type Soort =
  | 'probleem'
  | 'fout'
  | 'drone'
  | 'weer'
  | 'route'
  | 'samen'
  | 'kamer'
  | 'nieuw'
  | 'inlog'
  | 'straten'
  | 'straat'
  | 'vriend'
  | 'team'
  | 'paneel';
/** Grenzen per dag voor alle spelers samen, en per speler of bezoeker per dag en per minuut. Zo kan één iemand niet alles opmaken. */
const GRENS: Record<Soort, { dag: number; eigen: number; minuut: number }> = {
  probleem: { dag: 400, eigen: 15, minuut: 3 },
  fout: { dag: 1000, eigen: 20, minuut: 5 },
  /** eigen plek en twee foto's: drie per incident */ drone: { dag: 6000, eigen: 600, minuut: 24 },
  weer: { dag: 3000, eigen: 3000, minuut: 60 },
  route: { dag: 3000, eigen: 1500, minuut: 120 },
  samen: { dag: 4000, eigen: 500, minuut: 20 },
  kamer: { dag: 200, eigen: 60, minuut: 10 },
  nieuw: { dag: 300, eigen: 10, minuut: 3 },
  inlog: { dag: 20000, eigen: 300, minuut: 10 },
  straten: { dag: 4000, eigen: 1500, minuut: 60 },
  straat: { dag: 15000, eigen: 1500, minuut: 60 },
  vriend: { dag: 6000, eigen: 200, minuut: 20 },
  team: { dag: 8000, eigen: 400, minuut: 20 },
  /** een telefoon koppelen; telt per bezoeker, want die is niet ingelogd */ paneel: {
    dag: 1500,
    eigen: 60,
    minuut: 8,
  },
};

const BEWAARD = 180 * 86400_000;
export class Teller extends DurableObject<Env> {
  private lucht = new Map<string, { op: number; w: Promise<Weer | null> }>();
  /** Het weer in een vak van een kwart graad. Eén antwoord geldt een kwartier voor iedereen in dat vak. Bij een storing blijft het vorige gelden. */
  async weer(x: number, y: number): Promise<Weer | null> {
    const k = `${x}:${y}`,
      oud = this.lucht.get(k);
    if (oud && Date.now() - oud.op < 900_000) return oud.w;
    const nieuw = (async (): Promise<Weer | null> => {
      if (!(await this.neem('weer', 'alles', 1))) return oud ? oud.w : null;
      try {
        const r = await fetch(`${WEERDIENST}?lat=${y}&lon=${x}`, {
          headers: { 'user-agent': 'Meldkamer-sim/0.6 (+https://github.com/Emiel98/meldkamer-sim)' },
          signal: AbortSignal.timeout(8000),
        });
        if (!r.ok) throw new Error(`Weer ${r.status}`);
        const w = keurWeer(leesMet(await r.json(), Date.now()));
        if (!w) throw new Error('Weer onleesbaar');
        // Zij vragen om niets opnieuw op te halen voordat het verloopt.
        const tot = Date.parse(r.headers.get('expires') ?? '');
        if (tot - Date.now() > 900_000)
          this.lucht.set(k, { op: Math.min(tot, Date.now() + 3600_000) - 900_000, w: Promise.resolve(w) });
        return w;
      } catch (e) {
        console.warn('Weer', String(e));
        const w = oud ? await oud.w : null;
        this.lucht.set(k, { op: Date.now() - 780_000, w: Promise.resolve(w) });
        return w;
      }
    })();
    if (this.lucht.size > 300) this.lucht.clear();
    this.lucht.set(k, { op: Date.now(), w: nieuw });
    return nieuw;
  }
  /** Gebouwen en wegen onder de drone. Eén keer opgehaald, daarna een half jaar bewaard. Dit draait in een eigen `Teller`, want het uitlezen kost rekentijd. */
  private plekken = new Map<string, Promise<string>>();
  async dronePlek(lon: number, lat: number): Promise<string> {
    const ll: [number, number] = [lon, lat],
      k = plekSleutel(ll),
      bezig = this.plekken.get(k);
    if (bezig) return bezig;
    const nieuw = (async (): Promise<string> => {
      const al = await this.env.OPSLAG.get(k);
      if (al) return al;
      const { plek, heel } = await haalPlek(this.env, ll),
        t = JSON.stringify(plek);
      if (plek.huizen.length || plek.wegen.length)
        await this.env.OPSLAG.put(k, t, { expirationTtl: heel ? 180 * 86400 : 3600 }).catch((e: unknown) =>
          console.warn('Drone bewaren', String(e)),
        );
      return t;
    })();
    this.plekken.set(k, nieuw);
    void nieuw.catch(() => {}).finally(() => this.plekken.delete(k));
    return nieuw;
  }
  /** Echte adressen voor een dienst. Hier en niet in de aanvraag zelf, want de bestanden van grote steden zijn groot. */
  async adressen(l: Plaats[], zaad: number): Promise<Straat[]> {
    return adressenVoor(
      async (pad) => {
        const r = await this.env.ASSETS.fetch(new Request(`https://meldkamer${pad}`));
        return r.ok ? r.text() : null;
      },
      l,
      zaad,
    );
  }
  /** Zoekt een straat in alle adressen van deze plaatsen. Met `precies` is de tekst al de hele naam van de straat. */
  async zoekStraat(l: Plaats[], tekst: string, precies: boolean): Promise<Regelstraat[]> {
    const { straat, in: waar } = precies ? { straat: vlak(tekst), in: l } : ontleed(tekst, l),
      bestanden = await Promise.all(
        waar.slice(0, 40).map(async (p) => {
          const r = await this.env.ASSETS.fetch(new Request(`https://meldkamer${adresbestand(p)}`));
          return { p, tekst: r.ok ? await r.text() : '' };
        }),
      );
    return zoekRegels(bestanden, straat, precies ? 200 : 7);
  }
  /** Water, bos en recreatie voor een dienst. In een eigen `Teller`, want de kaartgegevens zijn groot. */
  async buiten(l: Plaats[], zaad: number): Promise<Straat[]> {
    await this.vul();
    return buitenVoor(this.env, this.ctx.storage, l, zaad);
  }
  /** Haalt vooraf alle plaatsen van Nederland op, een paar per keer, en gaat vanzelf door tot alles er is. */
  async vul(): Promise<{ klaar: number; mist: number; totaal: number; per: Vulstand['per'] }> {
    const v = (await this.ctx.storage.get<Vulstand>('vulstand3')) ?? LEEG;
    if (!isVol(v, NL.plaats) && (await this.ctx.storage.getAlarm()) === null)
      await this.ctx.storage.setAlarm(Date.now() + 1000);
    return { klaar: v.klaar, mist: v.mist.length, totaal: NL.plaats.length, per: v.per };
  }
  async alarm(): Promise<void> {
    const { stand, wacht } = await vulVerder(
      this.env,
      this.ctx.storage,
      NL.plaats,
      (await this.ctx.storage.get<Vulstand>('vulstand3')) ?? LEEG,
    );
    await this.ctx.storage.put('vulstand3', stand);
    if (wacht) await this.ctx.storage.setAlarm(Date.now() + wacht * 1000);
  }
  /** Bekende routes, een half jaar bewaard. In deze opslag mag veel meer worden geschreven dan in `OPSLAG`, en een route gaat dus nooit verloren. */
  private tafel = false;
  private routes(): SqlStorage {
    const q = this.ctx.storage.sql;
    if (!this.tafel) {
      q.exec(
        'CREATE TABLE IF NOT EXISTS route (k TEXT PRIMARY KEY, op INTEGER NOT NULL, t TEXT NOT NULL) WITHOUT ROWID',
      );
      this.tafel = true;
    }
    return q;
  }
  routeKlaar(l: string[]): { k: string; t: string } | null {
    for (const k of l) {
      const [r] = this.routes().exec<{ op: number; t: string }>('SELECT op, t FROM route WHERE k = ?', k).toArray();
      if (r && Date.now() - r.op < BEWAARD) return { k, t: r.t };
    }
    return null;
  }
  bewaarRoute(k: string, t: string): void {
    if (t.length > 200_000) return;
    const q = this.routes();
    q.exec('INSERT OR REPLACE INTO route (k, op, t) VALUES (?, ?, ?)', k, Date.now(), t);
    if (Math.random() < 0.002) q.exec('DELETE FROM route WHERE op < ?', Date.now() - BEWAARD);
  }
  private minuten = new Map<string, { m: number; n: number }>();
  private vandaag = { dag: '', per: new Map<string, number>() };
  /** Wat er vandaag is gebruikt, voor de systeemstatus. */
  async verbruik(): Promise<{ tel: Record<string, number>; max: Record<string, number> }> {
    const dag = new Date().toISOString().slice(0, 10),
      k = Object.keys(GRENS),
      m = await this.ctx.storage.get<number>(k.map((x) => `${x}:${dag}`));
    return {
      tel: Object.fromEntries(k.map((x) => [x, m.get(`${x}:${dag}`) ?? 0])),
      max: Object.fromEntries(k.map((x) => [x, GRENS[x as Soort].dag])),
    };
  }
  /** Boekt verbruik en zegt of het nog mag. */
  async neem(soort: Soort, wie: string, n: number): Promise<boolean> {
    const nu = Date.now(),
      m = Math.floor(nu / 60000),
      k = `${soort}:${wie}`,
      x = this.minuten.get(k);
    if (this.minuten.size > 2000) for (const [q, v] of this.minuten) if (v.m !== m) this.minuten.delete(q);
    const d = new Date(nu).toISOString().slice(0, 10);
    if (this.vandaag.dag !== d) this.vandaag = { dag: d, per: new Map() };
    const eigen = (this.vandaag.per.get(k) ?? 0) + n;
    if (eigen > GRENS[soort].eigen) return false;
    const inMinuut = (x?.m === m ? x.n : 0) + n;
    if (inMinuut > GRENS[soort].minuut) return false;
    const dag = `${soort}:${d}`,
      totaal = ((await this.ctx.storage.get<number>(dag)) ?? 0) + n;
    if (totaal > GRENS[soort].dag) return false;
    this.minuten.set(k, { m, n: inMinuut });
    this.vandaag.per.set(k, eigen);
    await this.ctx.storage.put(dag, totaal);
    if (totaal === n)
      for (const oud of (await this.ctx.storage.list<number>({ prefix: `${soort}:` })).keys())
        if (oud !== dag) await this.ctx.storage.delete(oud);
    return true;
  }
}

const json = (d: unknown, status = 200, extra: Record<string, string> = {}): Response =>
  Response.json(d, { status, headers: { 'x-content-type-options': 'nosniff', 'cache-control': 'no-store', ...extra } });
let vulling: { op: number; t: string } | null = null;
const leesJson = (t: string): unknown => {
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
};
const DRUK = 'Het is nu te druk. Probeer het over een minuut nog eens.';

/** Plaatsen waar routes tussen mogen: die van het spel zelf, of die van een bewaarde meldkamer. */
const kamers = new Map<string, { k: Kamer; op: number }>();
async function haalKamer(env: Env, id: string, vers = 60_000): Promise<Kamer | null> {
  const x = kamers.get(id);
  if (x && Date.now() - x.op < vers) return x.k;
  const k = (await zaal(env).kamer(id)) as Kamer | null;
  if (k) {
    if (kamers.size > 40) kamers.clear();
    kamers.set(id, { k, op: Date.now() });
  }
  return k;
}
const zaal = (env: Env) => env.ZAAL.get(env.ZAAL.idFromName('zaal'));
const punt = (p: Plek): string => p.ll.map((x) => x.toFixed(5)).join();

const ROUTEDIENST = 'https://valhalla1.openstreetmap.de';
/** De maximumsnelheid en de verkeerslichten langs een route die al bekend is. */
async function limieten(env: Env, lijn: string): Promise<{ l: [number, number][]; r?: number[] } | null> {
  const x = await inRij(() =>
    fetch(`${env.ROUTES ?? ROUTEDIENST}/trace_attributes`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': 'Meldkamer-sim/0.1 (+https://github.com/Emiel98/meldkamer-sim)',
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        encoded_polyline: lijn,
        costing: 'auto',
        shape_match: 'edge_walk',
        filters: {
          attributes: ['edge.speed_limit', 'edge.speed', 'edge.end_shape_index', 'edge.traffic_signal'],
          action: 'include',
        },
      }),
    }),
  );
  return x?.ok ? leesLimieten(await x.json().catch(() => null)) : null;
}
/** De laatste routes blijven even in het geheugen, dan hoeft de opslag niet open. */
const vlug = new Map<string, string>();
const routekast = (env: Env, k: string): DurableObjectStub<Teller> => {
  let h = 0;
  for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
  return env.TELLER.get(env.TELLER.idFromName(`route${h % 8}`));
};
const onthoud = (k: string, t: string): void => {
  if (vlug.size > 400) vlug.clear();
  vlug.set(k, t);
};
/** Zoekt een route op: eerst met de limieten erbij, dan een zonder. `naam` bepaalt in welke kast hij ligt. */
async function bekendeRoute(env: Env, naam: string, l: string[]): Promise<{ k: string; t: string } | null> {
  const v = vlug.get(l[0]);
  if (v) return { k: l[0], t: v };
  const kast = routekast(env, naam);
  let r: { k: string; t: string } | null = await kast.routeKlaar(l).catch(() => null);
  // Van voor de verhuizing: staat hij nog in de oude opslag, neem hem dan mee.
  if (!r && Date.now() < Date.UTC(2027, 3, 1)) {
    const oud = await Promise.all(l.map((k) => env.OPSLAG.get(k).catch(() => null))),
      n = oud.findIndex(Boolean);
    if (n >= 0) {
      const x = { k: l[n], t: oud[n]! };
      r = x;
      await kast.bewaarRoute(x.k, x.t).catch(() => {});
    }
  }
  if (r?.k === l[0]) onthoud(r.k, r.t);
  return r;
}
async function route(
  env: Env,
  mag: (() => Promise<boolean>) | null,
  van: Plek,
  naar: Plek,
  eigen: boolean,
): Promise<Response> {
  const oud = eigen ? `route2:${punt(van)}:${punt(naar)}` : `route1:${van.id}:${naar.id}`,
    vorig = oud.replace(/^route(\d)/, 'route$1s'),
    sleutel = oud.replace(/^route(\d)/, 'route$1l'),
    kop = { 'cache-control': 'public, max-age=604800' },
    al = await bekendeRoute(env, oud, [sleutel, vorig, oud]);
  if (al?.k === sleutel) return new Response(al.t, { headers: { 'content-type': 'application/json', ...kop } });
  // Een route van voor de limieten: alleen de limieten erbij halen. Lukt dat niet, dan is de oude route beter dan geen route.
  const vroeger = al?.t,
    nogEven = (t: string): Response =>
      new Response(t, { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=3600' } });
  if (!mag) return vroeger ? nogEven(vroeger) : json({ fout: 'Log eerst in.' }, 401);
  if (ligtEruit()) return vroeger ? nogEven(vroeger) : json({ fout: 'De routedienst doet het even niet.' }, 503);
  if (!(await mag())) return vroeger ? nogEven(vroeger) : json({ fout: DRUK }, 429);
  const berg = async (k: string, t: string): Promise<void> => {
    if (k === sleutel) onthoud(k, t);
    await routekast(env, oud)
      .bewaarRoute(k, t)
      .catch((e: unknown) => console.warn('Route bewaren', String(e)));
  };
  const bewaar = async (d: RouteData): Promise<Response> => {
    const x = await limieten(env, d.lijn),
      tekst = JSON.stringify({ ...d, ...x });
    if (!x) {
      await berg(vorig, tekst);
      return nogEven(tekst);
    }
    await berg(sleutel, tekst);
    return new Response(tekst, { headers: { 'content-type': 'application/json', ...kop } });
  };
  const klaar = (): Response | undefined => {
    const v = vlug.get(sleutel);
    return v ? new Response(v, { headers: { 'content-type': 'application/json', ...kop } }) : undefined;
  };
  return eenKeer(sleutel, klaar, () => haalRoute(env, van, naar, vroeger, bewaar, nogEven));
}
async function haalRoute(
  env: Env,
  van: Plek,
  naar: Plek,
  vroeger: string | undefined,
  bewaar: (d: RouteData) => Promise<Response>,
  nogEven: (t: string) => Response,
): Promise<Response> {
  if (vroeger) {
    const d = JSON.parse(vroeger) as RouteData;
    if (d.s) return bewaar(d);
  }
  const a = van.ll,
    b = naar.ll;
  const r = await inRij(() =>
    fetch(`${env.ROUTES ?? ROUTEDIENST}/route`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': 'Meldkamer-sim/0.1 (+https://github.com/Emiel98/meldkamer-sim)',
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        locations: [a, b].map(([lon, lat]) => ({ lon, lat, radius: 120, minimum_reachability: 50 })),
        costing: 'auto',
        units: 'kilometers',
        directions_type: 'maneuvers',
      }),
    }),
  );
  if (!r?.ok) {
    if (vroeger) return nogEven(vroeger);
    throw new Error(`Routedienst ${r?.status ?? 'reageert niet'}`);
  }
  const { trip } = await r.json<{
      trip: {
        legs: {
          shape: string;
          summary: { length: number; time: number };
          maneuvers?: { time: number; end_shape_index: number }[];
        }[];
      };
    }>(),
    leg = trip.legs[0],
    d: RouteData = {
      lijn: leg.shape,
      sec: Math.round(leg.summary.time),
      m: Math.round(leg.summary.length * 1000),
      ...(leg.maneuvers?.length
        ? { s: leg.maneuvers.map((q): [number, number] => [q.end_shape_index, Math.round(q.time * 10) / 10]) }
        : {}),
    };
  return bewaar(d);
}

type Wagenfoto = { b: Uint8Array; soort: string };
const fotos = new Map<string, Wagenfoto>();
async function wagenfoto(env: Env, id: string): Promise<Wagenfoto | null> {
  const al = fotos.get(id);
  if (al) return al;
  const f = (await env.ZAAL.get(env.ZAAL.idFromName('zaal')).wagenfoto(id)) as Wagenfoto | null;
  if (f) {
    if (fotos.size > 80) fotos.clear();
    fotos.set(id, f);
  }
  return f;
}

/** Dit mag een beheerder ook, zonder zelf speler te zijn: wie meekijkt, tekent routes en meldt fouten. */
const OOKBEHEER = /^\/api\/(route|fout)$/;
const MET_LOGIN = /^\/api\/(probleem|fout|straten|drone|weer|ranglijst|live|sessies?|kamers?|kamer\/weg)$/;
/** Geeft door wie dit is. Een naam die de browser zelf meestuurt, telt niet. */
const alsSpeler = (req: Request, adres: string, naam: string): Request => {
  const r = new Request(adres, req);
  r.headers.set('x-speler', encodeURIComponent(naam));
  return r;
};
async function antwoord(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  // Een ontbrekend bestand is echt een 404. Zou hier de startpagina komen, dan blijft een browser op een kapot script hangen.
  if (!url.pathname.startsWith('/api/'))
    return /^\/(beheer|meldkamers)\/?$/.test(url.pathname)
      ? env.ASSETS.fetch(new Request(new URL('/', url), req))
      : url.pathname.includes('.')
        ? new Response('Niet gevonden', { status: 404, headers: { 'cache-control': 'no-store' } })
        : Response.redirect(`${url.origin}/`, 302);
  const ip = bezoeker(req.headers.get('cf-connecting-ip'));
  if (env.RATE && !(await env.RATE.limit({ key: ip })).success)
    return json({ fout: 'Dat gaat te snel. Wacht een minuut.' }, 429, { 'retry-after': '60' });
  // Alles wat een andere dienst belast of met anderen verbindt, is alleen voor wie is ingelogd. Een route die al bekend is, mag iedereen zien. Een nieuwe haalt ook het beheer op, dat meekijkt met een speler.
  const pad = url.pathname,
    ik =
      MET_LOGIN.test(pad) || pad === '/api/route'
        ? ((await spelerVan(req, env)) ??
          (OOKBEHEER.test(pad) ? await beheerderVan(req, env.ZAAL.get(env.ZAAL.idFromName('zaal'))) : null))
        : null;
  if (!ik && MET_LOGIN.test(pad)) return json({ fout: 'Log eerst in.' }, 401);
  const wie = ik ?? ip,
    mag =
      (soort: Soort) =>
      (n = 1) =>
        env.TELLER.get(env.TELLER.idFromName('alles')).neem(soort, wie, n);
  try {
    if (pad === '/api/live') return await env.ZAAL.get(env.ZAAL.idFromName('zaal')).fetch(alsSpeler(req, req.url, ik!));
    if (pad.startsWith('/api/beheer/')) return await env.ZAAL.get(env.ZAAL.idFromName('zaal')).fetch(req);
    if (pad === '/api/paneel' || pad.startsWith('/api/paneel/')) return await paneelApi(req, env, url, mag('paneel'));
    if (url.pathname === '/api/account' || url.pathname.startsWith('/api/account/'))
      return await accountApi(req, env, url, mag, {
        adressen: async (l, zaad) =>
          (await env.TELLER.get(env.TELLER.idFromName('buiten')).adressen(l, zaad)) as unknown as Straat[],
        buiten: async (l, zaad) =>
          (await mag('straten')())
            ? ((await env.TELLER.get(env.TELLER.idFromName('buiten')).buiten(l, zaad)) as unknown as Straat[])
            : [],
      });
    if (pad.startsWith('/api/wagenfoto/') && req.method === 'GET') {
      const id = pad.slice(15),
        f = isFotoId(id) ? await wagenfoto(env, id) : null;
      // Een nummer hoort bij precies één foto, dus een browser hoeft hem maar één keer te halen.
      return f
        ? new Response(f.b as BufferSource, {
            headers: { 'content-type': f.soort, 'cache-control': 'public, max-age=31536000, immutable' },
          })
        : json({ fout: 'Niet gevonden' }, 404);
    }
    // Het inlogscherm staat open voor iedereen en krijgt daarom alleen de links, niet alle regels.
    if (pad === '/api/links' && req.method === 'GET')
      return json({ links: (JSON.parse(await haalRegels(env)) as Regels).links ?? [] });
    if (url.pathname === '/api/regels' && req.method === 'GET')
      return json({ regels: openbaar(JSON.parse(await haalRegels(env)) as Regels, Date.now()) });
    if (pad === '/api/straten') {
      const post = req.method === 'POST',
        d = post
          ? (leesJson((await req.text()).slice(0, 1000)) as {
              kamer?: unknown;
              straat?: unknown;
              plaats?: unknown;
              nr?: unknown;
            } | null)
          : { kamer: url.searchParams.get('kamer'), straat: url.searchParams.get('q'), plaats: '', nr: '' };
      if (post && req.headers.get('origin') !== url.origin) return json({ fout: 'Niet toegestaan' }, 403);
      const id = typeof d?.kamer === 'string' && kanMeer(d.kamer) ? d.kamer : null;
      if (!id || typeof d?.straat !== 'string' || typeof d.plaats !== 'string')
        return json({ fout: 'Onleesbaar' }, 400);
      if (!(await mag('straat')())) return json({ fout: DRUK }, 429);
      const kamer = await haalKamer(env, id);
      if (!kamer) return json({ fout: 'Deze dienst bestaat niet meer.' }, 404);
      const l = (await env.TELLER.get(env.TELLER.idFromName('buiten')).zoekStraat(
        plaatsenBij(kamer, NL.plaats),
        d.straat.slice(0, 90),
        post,
      )) as unknown as Regelstraat[];
      if (!post) return json({ lijst: l.map(({ straat, plaats }) => ({ straat, plaats })) });
      const x = l.find((q) => q.straat === d.straat && q.plaats === d.plaats),
        p = x && plekVan(x, isNr(d.nr) ? d.nr : undefined);
      if (!p) return json({ fout: 'Deze straat is er niet.' }, 404);
      if (!(await zaal(env).voegPlek(id, p)))
        return json({ fout: 'Er kunnen geen straten meer bij in deze dienst.' }, 409);
      kamers.delete(id);
      return json({ plek: p });
    }
    if (pad === '/api/weer' && req.method === 'GET') {
      const x = Number(url.searchParams.get('x')),
        y = Number(url.searchParams.get('y'));
      if (!(x >= 3 && x <= 7.5 && y >= 50.5 && y <= 54) || (x * 4) % 1 || (y * 4) % 1)
        return json({ fout: 'Buiten Nederland' }, 400);
      return json({ weer: await env.TELLER.get(env.TELLER.idFromName('alles')).weer(x, y) });
    }
    if (pad === '/api/probleem' && req.method === 'GET') return json({ lijst: await zaal(env).mijnProblemen(ik!) });
    if (pad === '/api/ranglijst' && req.method === 'GET') return json(await zaal(env).ranglijst(naamSleutel(ik!)));
    // Hoe ver de lijst met water, bos, sportterreinen en campings van heel Nederland is. Alleen aantallen en een paar namen van de kaart.
    if (pad === '/api/buiten' && req.method === 'GET') {
      if (!vulling || Date.now() - vulling.op > 20_000)
        vulling = { op: Date.now(), t: JSON.stringify(await env.TELLER.get(env.TELLER.idFromName('buiten')).vul()) };
      return new Response(vulling.t, {
        headers: {
          'content-type': 'application/json',
          'x-content-type-options': 'nosniff',
          'cache-control': 'no-store',
        },
      });
    }
    if (url.pathname === '/api/route' && req.method === 'GET') {
      const van = url.searchParams.get('van'),
        naar = url.searchParams.get('naar'),
        kid = url.searchParams.get('kamer'),
        goed = !!kid && /^[\w-]{4,40}$/.test(kid),
        zoek = async (vers?: number) => {
          const l = kid ? ((goed ? (await haalKamer(env, kid, vers))?.plekken : null) ?? []) : PLEKKEN;
          return [
            l.find((p) => p.id === van) ?? puntPlek(van ?? ''),
            l.find((p) => p.id === naar) ?? puntPlek(naar ?? ''),
          ] as const;
        };
      let [a, b] = await zoek();
      if (goed && (!a || !b)) [a, b] = await zoek(4000);
      return a && b && a !== b
        ? await route(env, ik ? mag('route') : null, a, b, !!kid)
        : json({ fout: 'Onbekende route' }, 400);
    }
    if (pad === '/api/drone' && req.method === 'GET') {
      const kid = url.searchParams.get('kamer'),
        id = url.searchParams.get('plek'),
        wat = url.searchParams.get('wat'),
        goed = !!kid && /^[\w-]{4,40}$/.test(kid),
        zoek = async (vers?: number) =>
          (kid ? ((goed ? (await haalKamer(env, kid, vers))?.plekken : null) ?? []) : PLEKKEN).find((p) => p.id === id),
        p = (await zoek()) ?? (goed ? await zoek(4000) : undefined);
      if (!p || !['plek', 'dicht', 'ver'].includes(wat ?? '')) return json({ fout: 'Onbekende plek' }, 400);
      // Drone en politiehelikopter gebruiken hetzelfde beeld. Eén van de twee mogen is genoeg.
      const p_ = { ...STANDAARDPLUS, ...(JSON.parse(await haalRegels(env)) as Regels).plus };
      if (!(await magPremium(env, ik!, 'drone')) && !(p_.heliAan && (await magPremium(env, ik!, 'heli'))))
        return json({ fout: 'De drone hoort bij premium.' }, 403);
      if (!(await mag('drone')())) return json({ fout: 'De drone kan nu even niet vliegen.' }, 429);
      if (wat !== 'plek') return await haalFoto(env, p.ll, wat as 'dicht' | 'ver');
      return new Response(
        await env.TELLER.get(env.TELLER.idFromName(`drone${Math.abs(Math.round(p.ll[0] * 1e4)) % 8}`)).dronePlek(
          p.ll[0],
          p.ll[1],
        ),
        {
          headers: {
            'content-type': 'application/json',
            'x-content-type-options': 'nosniff',
            'cache-control': 'private, max-age=86400',
          },
        },
      );
    }
    if (url.pathname === '/api/sessies' && req.method === 'GET') return json({ sessies: await zaal(env).sessies() });
    if (url.pathname === '/api/sessie') {
      const code = (url.searchParams.get('code') ?? '').toUpperCase(),
        o = req.headers.get('origin');
      if (!/^[A-HJ-NP-Z2-9]{5}$/.test(code)) return json({ fout: 'Deze code klopt niet.' }, 400);
      if (o !== url.origin) return json({ fout: 'Niet toegestaan' }, 403);
      if (!(await mag('samen')())) return json({ fout: 'Te veel pogingen. Wacht een minuut.' }, 429);
      return await env.SESSIE.get(env.SESSIE.idFromName(code)).fetch(
        alsSpeler(req, `${url.origin}/api/sessie?code=${code}`, ik!),
      );
    }
    if (url.pathname === '/api/kamers' && req.method === 'GET') return json({ kamers: await zaal(env).lijstKamers() });
    if (url.pathname === '/api/kamer' && req.method === 'GET') {
      const id = url.searchParams.get('id') ?? '',
        x = /^[\w-]{4,40}$/.test(id) ? await zaal(env).kamer(id, url.searchParams.has('speel')) : null;
      if (!x) return json({ fout: 'Deze meldkamer bestaat niet meer.' }, 404);
      // Straten zonder echt huisnummer krijgen er een, één keer per meldkamer.
      if (
        url.searchParams.has('speel') &&
        x.plekken.some((p) => p.soort === 'adres' && !p.nrs?.length && !/^[AN]\d/.test(p.straat)) &&
        (await mag('straten')())
      ) {
        const l = await zoekNummers(env, x.plekken as Plek[]),
          erbij = Object.fromEntries(l.filter((p, i) => p !== x.plekken[i]).map((p) => [p.id, p.nrs!]));
        if (Object.keys(erbij).length) {
          await zaal(env).zetNummers(id, erbij);
          return json({ kamer: { ...x, plekken: l } });
        }
      }
      return json({ kamer: x });
    }
    if (req.method === 'POST') {
      const o = req.headers.get('origin');
      if (o !== url.origin) return json({ fout: 'Niet toegestaan' }, 403);
      if (pad === '/api/ranglijst') {
        const d = (await req.json().catch(() => null)) as { stil?: unknown } | null;
        await zaal(env).zetStil(naamSleutel(ik!), d?.stil === true);
        return json(await zaal(env).ranglijst(naamSleutel(ik!)));
      }
      if (pad === '/api/fout') {
        const t = await req.text(),
          x = t.length < 2000 ? keurFout(leesJson(t)) : null;
        // Een vol logboek is geen probleem voor de speler, dus die hoort daar niets van.
        if (x && (await mag('fout')())) await zaal(env).meldFout(x.tekst, x.versie);
        return json({ ok: true });
      }
      if (pad === '/api/probleem') {
        const t = await req.text();
        if (t.length > 30_000) return json({ fout: 'Dit is te veel tekst.' }, 413);
        let d: unknown;
        try {
          d = JSON.parse(t);
        } catch {
          return json({ fout: 'Onleesbaar' }, 400);
        }
        const p = keurProbleem(d);
        if ('fout' in p) return json(p, 400);
        if (!(await mag('probleem')())) return json({ fout: 'Je hebt al veel gemeld. Probeer het later weer.' }, 429);
        await zaal(env).meldProbleem(ik!, JSON.stringify(p));
        return json({ lijst: await zaal(env).mijnProblemen(ik!) });
      }
      if (url.pathname === '/api/kamer' || url.pathname === '/api/kamer/weg') {
        if (Number(req.headers.get('content-length') ?? 0) > 120_000)
          return json({ fout: 'Deze meldkamer is te groot.' }, 413);
        if (!(await mag('kamer')())) return json({ fout: 'Je bewaart te snel. Wacht een minuut.' }, 429);
        const t = await req.text();
        if (t.length > 120_000) return json({ fout: 'Deze meldkamer is te groot.' }, 413);
        const d = leesJson(t) as {
          kamer?: unknown;
          id?: string;
          sleutel?: string;
          maker?: string;
          openbaar?: boolean;
        } | null;
        if (!d || typeof d !== 'object') return json({ fout: 'Onleesbaar' }, 400);
        if (url.pathname.endsWith('/weg'))
          return (await zaal(env).wisKamer(String(d.id), String(d.sleutel)))
            ? json({ ok: true })
            : json({ fout: 'Dit is niet jouw meldkamer.' }, 403);
        const u = await zaal(env).bewaarKamer(d.kamer, String(d.sleutel), String(d.maker ?? ''), !!d.openbaar);
        if ('id' in u) kamers.delete(u.id);
        return json(u, 'fout' in u ? 400 : 200);
      }
    }
    return json({ fout: 'Niet gevonden' }, 404);
  } catch (e) {
    console.error(url.pathname, String(e));
    return json({ fout: 'Dit lukt nu even niet.' }, 502);
  }
}

export default {
  fetch: async (req, env): Promise<Response> => metKoppen(await antwoord(req, env)),
} satisfies ExportedHandler<Env>;
