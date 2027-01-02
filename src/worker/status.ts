import { NL } from '../spel/nederland';
import { VERBRUIK, type Controle, type Verbruik } from '../spel/status';
import { adresbestand } from './straten';
import { proefStripe, stripeSleutel, type StripeEnv } from './stripe';

/** Kijkt of alles van buiten antwoordt. Elke controle vraagt zo weinig mogelijk op, en één die hangt houdt de rest niet tegen. */
export interface StatusEnv extends StripeEnv {
  ASSETS: Fetcher;
  OPSLAG: KVNamespace;
  PDOK?: string;
  TOP10?: string;
  DRONE?: string;
}
/** Het weer van MET Norway. Gratis, ook voor een spel waar geld in omgaat, met vermelding (CC BY 4.0). */
export const WEERDIENST = 'https://api.met.no/weatherapi/locationforecast/2.0/compact';
const KOP = { 'user-agent': 'Meldkamer-sim/0.5 (+https://github.com/Emiel98/meldkamer-sim)' },
  TEGEL = 'EPSG:3857/12/2115/1351';
async function kijk(
  id: string,
  naam: string,
  gevolg: string,
  f: () => Promise<Response>,
  goed?: (r: Response) => Promise<boolean>,
): Promise<Controle> {
  const t = Date.now();
  try {
    const r = await f(),
      ok = r.ok && (goed ? await goed(r) : true);
    if (!goed) await r.body?.cancel();
    return {
      id,
      naam,
      ok,
      ms: Date.now() - t,
      gevolg,
      ...(ok ? {} : { fout: r.ok ? 'Onverwacht antwoord' : `Foutcode ${r.status}` }),
    };
  } catch (e) {
    return {
      id,
      naam,
      ok: false,
      ms: Date.now() - t,
      gevolg,
      fout: /abort|timeout/i.test(String(e)) ? 'Geen antwoord binnen 8 seconden' : 'Niet bereikbaar',
    };
  }
}
const haal = (u: string, x: RequestInit = {}): Promise<Response> =>
  fetch(u, { ...x, headers: { ...KOP, ...x.headers }, signal: AbortSignal.timeout(8000) });
export function controleer(env: StatusEnv): Promise<Controle[]> {
  const elst = NL.plaats.find((p) => p.naam === 'Elst') ?? NL.plaats[0];
  const sleutel = stripeSleutel(env);
  return Promise.all([
    ...(sleutel
      ? [kijk('stripe', 'Betalen bij Stripe', 'Spelers kunnen geen proefbetaling doen.', () => proefStripe(sleutel))]
      : []),
    kijk('kaart', 'Kaart', 'De kaart blijft leeg. De rest van het spel werkt.', () =>
      haal(`https://service.pdok.nl/brt/achtergrondkaart/wmts/v2_0/pastel/${TEGEL}.png`),
    ),
    kijk('foto', 'Luchtfoto', 'De luchtfoto en de grond onder de drone ontbreken.', () =>
      haal(`https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0/Actueel_orthoHR/${TEGEL}.jpeg`),
    ),
    kijk(
      'route',
      'Routes',
      'Voertuigen rijden in een rechte lijn, met een geschatte tijd.',
      () =>
        haal('https://valhalla1.openstreetmap.de/route', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            locations: [
              { lon: 5.8463, lat: 51.9187 },
              { lon: 5.8604, lat: 51.9116 },
            ],
            costing: 'auto',
          }),
        }),
      async (r) => !!((await r.json()) as { trip?: unknown }).trip,
    ),
    kijk(
      'weer',
      'Weer',
      'Het laatste bekende weer blijft gelden.',
      () => haal(`${WEERDIENST}?lat=52&lon=5.75`),
      async (r) => !!((await r.json()) as { properties?: unknown }).properties,
    ),
    kijk(
      'adres',
      'Straten en huisnummers',
      'Een nieuwe dienst krijgt minder echte adressen.',
      () => env.ASSETS.fetch(new Request(`https://meldkamer${adresbestand(elst)}`)),
      async (r) => (await r.text()).length > 100,
    ),
    kijk('zoek', 'Adressen zoeken', 'Spelers vinden geen straten die nog niet in hun dienst zitten.', () =>
      haal(`${env.PDOK ?? 'https://api.pdok.nl/bzk/locatieserver/search/v3_1'}/free?q=elst&rows=1`),
    ),
    kijk('buiten', 'Water, bos en campings', 'Plaatsen die nog niet zijn opgehaald, wachten.', () =>
      haal(
        `${env.TOP10 ?? 'https://api.pdok.nl/kadaster/brt-top10nl/ogc/v1/collections'}/waterdeel_vlak/items?f=json&limit=1&bbox=5.84,51.91,5.86,51.92`,
      ),
    ),
    kijk('gebouw', 'Gebouwen in 3D', 'De drone toont eenvoudige gebouwen.', () =>
      haal(
        `${env.DRONE ? `${env.DRONE}/gebouw` : 'https://data.3dbag.nl/api/BAG3D/wfs'}?service=WFS&version=2.0.0&request=GetCapabilities`,
      ),
    ),
    kijk('opslag', 'Opslag van de server', 'Beelden en teksten worden steeds opnieuw opgehaald.', async () => {
      await env.OPSLAG.get('status-proef');
      return new Response('ok');
    }),
  ]);
}
export const verbruikVan = (tel: Record<string, number>, max: Record<string, number>): Verbruik[] =>
  Object.entries(VERBRUIK)
    .map(([k, naam]) => ({ naam, n: tel[k] ?? 0, max: max[k] ?? 0 }))
    .filter((x) => x.max);
