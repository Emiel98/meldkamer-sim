import { bouw, decodeer, type Route, type RouteData, type Routes } from '../spel/route';

/** Routes over echte wegen, van de server. Zolang een route er nog niet is, rekent het spel met een schatting. */
const klaar = new Map<string, Route>(),
  bezig = new Set<string>(),
  mislukt = new Map<string, number>();
/** Tot dan vragen we niets: de routedienst ligt eruit of heeft het te druk. */
let rustTot = 0;
let bijNieuw: () => void = () => {},
  kamer = '';
/** Een eigen meldkamer heeft eigen plaatsen, dus ook eigen routes. */
export const routesVoor = (id: string): void => {
  if (id !== kamer) {
    kamer = id;
    klaar.clear();
    mislukt.clear();
  }
};
export const opRoute = (f: () => void): void => {
  bijNieuw = f;
};
export const routes: Routes = (van, naar) => {
  const k = `${van}>${naar}`,
    r = klaar.get(k);
  if (r) return r;
  if (van === naar || van.startsWith('buur-') || naar.startsWith('buur-')) return null;
  // Niet te veel tegelijk, de routedienst is openbaar.
  if (bezig.size < 6 && Date.now() >= rustTot && !bezig.has(k) && (mislukt.get(k) ?? 0) < Date.now()) {
    bezig.add(k);
    const hier = kamer;
    fetch(
      `/api/route?van=${encodeURIComponent(van)}&naar=${encodeURIComponent(naar)}&v=2${kamer ? `&kamer=${encodeURIComponent(kamer)}` : ''}`,
    )
      .then(async (x) => {
        if (x.status === 429 || x.status === 503) rustTot = Date.now() + 60000;
        if (!x.ok) throw new Error(String(x.status));
        const d = (await x.json()) as RouteData;
        if (hier !== kamer) return;
        klaar.set(k, bouw(decodeer(d.lijn), d.sec, false, d.s, d.l, d.r));
        bijNieuw();
      })
      .catch(() => {
        mislukt.set(k, Date.now() + 60000);
      })
      .finally(() => bezig.delete(k));
  }
  return null;
};

/** Alleen routes die er al zijn, zonder ze op te vragen. */
export const bekendeRoutes: Routes = (van, naar) => klaar.get(`${van}>${naar}`) ?? null;
/** Voor zoveel voertuigen in een lijst vragen we een echte route. Voor wie verder weg staat, is de schatting goed genoeg. */
const DICHTBIJ = 5;
/** Vraagt alleen routes voor wie het dichtst bij staat. `grof` is de geschatte tijd van een voertuig. */
export function routesVoorLijst<T>(l: T[], grof: (x: T) => number): (x: T) => Routes {
  const eerst = new Set([...l].sort((a, b) => grof(a) - grof(b)).slice(0, DICHTBIJ));
  return (x) => (eerst.has(x) ? routes : bekendeRoutes);
}

/** Vraagt de server iets en geeft een nette fout terug als het misgaat. */
export async function vraagServer<T>(pad: string, body?: unknown): Promise<T> {
  const r = await fetch(
      pad,
      body === undefined
        ? {}
        : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) },
    ).catch(() => null),
    d = (await r?.json().catch(() => null)) as (T & { fout?: string }) | null;
  if (!r?.ok || !d) throw new Error(d?.fout ?? 'Dit lukt nu even niet. Probeer het zo nog eens.');
  return d;
}
