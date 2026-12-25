import type { LL } from '../spel/gebied';
import { DICHT, naarRD, VAK, VAKX, VAKY, VER, type DronePlek, type WegVak } from '../spel/rd';

/** De echte plek onder de drone, voor elke straat in Nederland: gebouwen uit 3DBAG (TU Delft en 3DGI) of anders uit de BAG, wegen uit het NWB, water uit de BGT en de luchtfoto van Beeldmateriaal Nederland, via PDOK. */
export interface DroneEnv {
  OPSLAG: KVNamespace;
  /** ander adres, alleen om te testen */ DRONE?: string;
}
const BRON = {
  gebouw: 'https://data.3dbag.nl/api/BAG3D/wfs',
  pand: 'https://service.pdok.nl/lv/bag/wfs/v2_0',
  weg: 'https://service.pdok.nl/rws/nwbwegen/wfs/v1_0',
  water: 'https://api.pdok.nl/lv/bgt/ogc/v1/collections/waterdeel/items',
  boom: 'https://api.pdok.nl/lv/bgt/ogc/v1/collections/vegetatieobject_punt/items',
  foto: 'https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0',
};
const vraag = (env: DroneEnv, b: keyof typeof BRON, q: Record<string, string>, ms = 14_000): Promise<Response> =>
  fetch(`${env.DRONE ? `${env.DRONE}/${b}` : BRON[b]}?${new URLSearchParams(q)}`, {
    signal: AbortSignal.timeout(ms),
    headers: { 'user-agent': 'Meldkamer-sim/0.4 (+https://github.com/Emiel98/meldkamer-sim)' },
  });
interface Vorm {
  geometry: { type: string; coordinates: unknown } | null;
  properties: Record<string, unknown>;
}
const getal = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : NaN),
  dm = (v: number): number => Math.round(v * 10) / 10;
/** Omtrek zonder dubbele punten, rond het midden. */
function ring(ruw: unknown, x0: number, y0: number): number[] {
  const uit: number[] = [];
  if (!Array.isArray(ruw)) return uit;
  for (const q of ruw as unknown[][]) {
    const x = dm(getal(q?.[0]) - x0),
      z = dm(y0 - getal(q?.[1])),
      n = uit.length;
    if (Number.isNaN(x) || Number.isNaN(z)) return [];
    if (n < 2 || Math.abs(uit[n - 2] - x) + Math.abs(uit[n - 1] - z) > 0.15) uit.push(x, z);
  }
  if (uit.length > 4 && Math.abs(uit[0] - uit[uit.length - 2]) + Math.abs(uit[1] - uit[uit.length - 1]) <= 0.15)
    uit.splice(-2);
  return uit;
}
const buiten = (g: Vorm['geometry']): unknown[] =>
  !g
    ? []
    : g.type === 'Polygon'
      ? [(g.coordinates as unknown[])[0]]
      : g.type === 'MultiPolygon'
        ? (g.coordinates as unknown[][]).map((x) => x[0])
        : [];
/** Dakvlakken met hun helling. `azimut` is de kant waar het vlak op afloopt. */
export function uitBag3d(l: Vorm[], x0: number, y0: number): DronePlek['huizen'] {
  const nr = new Map<string, number>(),
    uit: DronePlek['huizen'] = [];
  for (const f of l)
    for (const r of buiten(f.geometry)) {
      const q = f.properties,
        p = ring(r, x0, y0),
        hoog = getal(q.b3_h_max),
        laag = getal(q.b3_h_min),
        voet = getal(q.b3_h_maaiveld),
        id = String(q.identificatie ?? '');
      if (p.length < 6 || Number.isNaN(hoog + laag + voet)) continue;
      if (!nr.has(id)) nr.set(id, nr.size + 1);
      const a = ((getal(q.b3_azimut) || 0) * Math.PI) / 180,
        t: number[] = [];
      for (let i = 0; i < p.length; i += 2) t.push(p[i] * Math.sin(a) - p[i + 1] * Math.cos(a));
      const min = Math.min(...t),
        max = Math.max(...t),
        vlak = hoog - laag < 0.35 || max - min < 0.3;
      uit.push({
        p,
        h: t.map((x) =>
          dm(
            Math.min(
              90,
              Math.max(2, (vlak ? (hoog + laag) / 2 : hoog - ((x - min) / (max - min)) * (hoog - laag)) - voet),
            ),
          ),
        ),
        g: nr.get(id)!,
      });
    }
  return uit;
}
/** Alleen omtrekken. De hoogte is een schatting: een schuurtje is laag, een groot pand wat hoger. */
export const uitBag = (l: Vorm[], x0: number, y0: number): DronePlek['huizen'] =>
  l.flatMap((f, i) =>
    buiten(f.geometry).flatMap((r) => {
      const p = ring(r, x0, y0);
      if (p.length < 6) return [];
      let a = 0;
      for (let k = 0; k < p.length; k += 2) {
        const m = (k + 2) % p.length;
        a += p[k] * p[m + 1] - p[m] * p[k + 1];
      }
      a = Math.abs(a) / 2;
      const h = a < 30 ? 2.7 : a < 400 ? 7 : 8.5;
      return [{ p, h: Array.from({ length: p.length / 2 }, () => h), g: i + 1 }];
    }),
  );
const PAD = new Set(['FP', 'VP', 'VZ', 'BU', 'OVB', 'VWG', 'BVP']);
export function uitNwb(l: Vorm[], x0: number, y0: number): DronePlek['wegen'] {
  return l.flatMap((f) => {
    const q = f.properties,
      g = f.geometry;
    if (!g) return [];
    const n = String(q.sttNaam ?? '')
        .replace(/[\p{Cc}<>]/gu, '')
        .slice(0, 60),
      s = q.wegbehsrt === 'R' ? ('a' as const) : PAD.has(String(q.bstCode)) ? ('p' as const) : ('r' as const);
    return (
      g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? (g.coordinates as unknown[]) : []
    ).flatMap((r) => {
      const p = ring(r, x0, y0);
      return p.length >= 4 ? [{ n, s, p }] : [];
    });
  });
}
/** Water met hooguit één punt per meter; bochten zijn in de BGT heel fijn getekend. */
export const uitBgt = (l: Vorm[], x0: number, y0: number): number[][] =>
  l.flatMap((f) =>
    buiten(f.geometry).flatMap((r) => {
      const p = ring(r, x0, y0),
        u: number[] = [];
      for (let i = 0; i < p.length; i += 2) {
        const n = u.length;
        if (!n || Math.hypot(u[n - 2] - p[i], u[n - 1] - p[i + 1]) > 1) u.push(p[i], p[i + 1]);
      }
      return u.length >= 6 ? [u] : [];
    }),
  );
/** Bomen uit de BGT. Niet elke gemeente houdt ze bij. */
export const uitBomen = (l: Vorm[], x0: number, y0: number): number[] =>
  l.flatMap((f) => {
    if (f.geometry?.type !== 'Point' || f.properties.plus_type !== 'boom') return [];
    const q = f.geometry.coordinates as unknown[],
      x = dm(getal(q?.[0]) - x0),
      z = dm(y0 - getal(q?.[1]));
    return Number.isNaN(x + z) ? [] : [x, z];
  });
const haalBomen = async (env: DroneEnv, x0: number, y0: number, box: number[]): Promise<number[]> => {
  const rd = 'http://www.opengis.net/def/crs/EPSG/0/28992',
    a = await vraag(
      env,
      'boom',
      {
        f: 'json',
        limit: '300',
        crs: rd,
        'bbox-crs': rd,
        datetime: `${new Date().toISOString().slice(0, 10)}T00:00:00Z`,
        bbox: box.map((v) => v.toFixed(1)).join(),
      },
      8000,
    );
  return uitBomen(await vormen(a), x0, y0);
};
const vormen = async (r: Response): Promise<Vorm[]> => {
  if (!r.ok) throw new Error(`${r.status}`);
  const l = (await r.json<{ features?: Vorm[] }>()).features;
  if (!Array.isArray(l)) throw new Error('geen vormen');
  return l;
};
/** Haalt gebouwen en wegen op. Lukt iets niet, dan komt het beeld er met wat er wel is. */
export async function haalPlek(env: DroneEnv, ll: LL): Promise<{ plek: DronePlek; heel: boolean }> {
  const [x0, y0] = naarRD(ll),
    vak = (r: number): string =>
      [x0 - r, y0 - r, x0 + r, y0 + r].map((v) => v.toFixed(1)).join() + ',urn:ogc:def:crs:EPSG::28992',
    wfs = {
      service: 'WFS',
      version: '2.0.0',
      request: 'GetFeature',
      outputFormat: 'application/json',
      srsName: 'EPSG:28992',
    },
    r = DICHT / 2 - 2;
  const gebouwen = async (): Promise<Pick<DronePlek, 'huizen' | 'bron'>> => {
    try {
      return {
        huizen: uitBag3d(
          await vormen(
            await vraag(env, 'gebouw', {
              ...wfs,
              typeNames: 'BAG3D:lod22',
              count: '1100',
              propertyName: 'geom,b3_azimut,b3_h_min,b3_h_max,b3_h_maaiveld,identificatie',
              bbox: vak(r),
            }),
          ),
          x0,
          y0,
        ),
        bron: 'gemeten',
      };
    } catch (e) {
      console.warn('Drone 3DBAG', String(e));
    }
    return {
      huizen: uitBag(
        await vormen(await vraag(env, 'pand', { ...wfs, typeNames: 'bag:pand', count: '500', bbox: vak(r) })),
        x0,
        y0,
      ),
      bron: 'geschat',
    };
  };
  const rd = 'http://www.opengis.net/def/crs/EPSG/0/28992',
    nat = async (): Promise<number[][]> => {
      const a = await vraag(
          env,
          'water',
          {
            f: 'json',
            limit: '80',
            crs: rd,
            'bbox-crs': rd,
            datetime: `${new Date().toISOString().slice(0, 10)}T00:00:00Z`,
            bbox: [x0 - r, y0 - r, x0 + r, y0 + r].map((v) => v.toFixed(1)).join(),
          },
          9000,
        ),
        t = await a.text();
      if (!a.ok || t.length > 6e6) throw new Error(`${a.status}, ${t.length} tekens`);
      return uitBgt((JSON.parse(t) as { features?: Vorm[] }).features ?? [], x0, y0);
    };
  const [g, w, n, b] = await Promise.allSettled([
    gebouwen(),
    vraag(env, 'weg', { ...wfs, typeNames: 'wegvakken', count: '300', bbox: vak(DICHT * 0.8) }).then(vormen),
    nat(),
    haalBomen(env, x0, y0, [x0 - r, y0 - r, x0 + r, y0 + r]),
  ]);
  if (g.status === 'rejected') console.warn('Drone gebouwen', String(g.reason));
  if (w.status === 'rejected') console.warn('Drone wegen', String(w.reason));
  if (n.status === 'rejected') console.warn('Drone water', String(n.reason));
  if (b.status === 'rejected') console.warn('Drone bomen', String(b.reason));
  return {
    plek: {
      v: 1,
      water: n.status === 'fulfilled' ? n.value : [],
      huizen: g.status === 'fulfilled' ? g.value.huizen : [],
      bron: g.status === 'fulfilled' ? g.value.bron : '',
      wegen: w.status === 'fulfilled' ? uitNwb(w.value, x0, y0) : [],
      ...(b.status === 'fulfilled' && b.value.length ? { bomen: b.value } : {}),
    },
    heel:
      g.status === 'fulfilled' &&
      g.value.bron === 'gemeten' &&
      w.status === 'fulfilled' &&
      n.status === 'fulfilled' &&
      b.status === 'fulfilled',
  };
}
export const plekSleutel = (ll: LL): string => `drone2:${ll.map((x) => x.toFixed(5)).join(':')}`;
/** De luchtfoto. `dicht` is scherp, `ver` is alles daaromheen. */
export async function haalFoto(env: DroneEnv, ll: LL, soort: 'dicht' | 'ver'): Promise<Response> {
  const [x0, y0] = naarRD(ll),
    r = (soort === 'ver' ? VER : DICHT) / 2,
    px = soort === 'ver' ? '900' : '1600',
    a = await vraag(env, 'foto', {
      service: 'WMS',
      version: '1.3.0',
      request: 'GetMap',
      layers: 'Actueel_orthoHR',
      styles: '',
      crs: 'EPSG:28992',
      bbox: [x0 - r, y0 - r, x0 + r, y0 + r].map((v) => v.toFixed(2)).join(),
      width: px,
      height: px,
      format: 'image/jpeg',
    });
  if (!a.ok || !/^image\//.test(a.headers.get('content-type') ?? '')) throw new Error(`Luchtfoto ${a.status}`);
  return new Response(a.body, {
    headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=604800' },
  });
}

/** Gebouwen en wegen in één vak langs een route. Een gebouw op de rand hoort bij het vak waar zijn midden ligt. */
export async function haalVak(env: DroneEnv, kx: number, ky: number): Promise<{ vak: WegVak; heel: boolean }> {
  const x0 = VAKX + kx * VAK,
    y0 = VAKY - ky * VAK,
    wfs = {
      service: 'WFS',
      version: '2.0.0',
      request: 'GetFeature',
      outputFormat: 'application/json',
      srsName: 'EPSG:28992',
      bbox: [x0, y0 - VAK, x0 + VAK, y0].map((v) => v.toFixed(1)).join() + ',urn:ogc:def:crs:EPSG::28992',
    };
  const [g, w, b] = await Promise.allSettled([
    vraag(
      env,
      'gebouw',
      {
        ...wfs,
        typeNames: 'BAG3D:lod22',
        count: '2200',
        propertyName: 'geom,b3_azimut,b3_h_min,b3_h_max,b3_h_maaiveld,identificatie',
      },
      12_000,
    ).then(vormen),
    vraag(env, 'weg', { ...wfs, typeNames: 'wegvakken', count: '300' }, 9000).then(vormen),
    haalBomen(env, x0, y0, [x0, y0 - VAK, x0 + VAK, y0]),
  ]);
  if (g.status === 'rejected') console.warn('Vak gebouwen', String(g.reason));
  if (w.status === 'rejected') console.warn('Vak wegen', String(w.reason));
  const erin = (p: number[]): boolean => {
      let x = 0,
        z = 0;
      for (let i = 0; i < p.length; i += 2) {
        x += p[i];
        z += p[i + 1];
      }
      x /= p.length / 2;
      z /= p.length / 2;
      return x >= 0 && x < VAK && z >= 0 && z < VAK;
    },
    dicht = (p: number[]): boolean =>
      p.some((v, i) => i % 2 === 0 && v > -20 && v < VAK + 20 && p[i + 1] > -20 && p[i + 1] < VAK + 20);
  return {
    vak: {
      v: 1,
      huizen: g.status === 'fulfilled' ? uitBag3d(g.value, x0, y0).filter((q) => erin(q.p)) : [],
      wegen: w.status === 'fulfilled' ? uitNwb(w.value, x0, y0).filter((q) => dicht(q.p)) : [],
      ...(b.status === 'fulfilled' && b.value.length ? { bomen: b.value } : {}),
    },
    heel: g.status === 'fulfilled' && w.status === 'fulfilled',
  };
}
