import type { Stuk } from '../spel/opname';

/**
 * Haalt opgenomen zinnen op. Een pak begint met de lengte van de lijst (4 bytes), dan de lijst als JSON
 * (zin, begin, lengte) en daarna alle mp3's achter elkaar. Het staat op onze eigen site; er gaat niets naar buiten.
 */
interface Pakket {
  lijst: Record<string, [number, number]>;
  data: ArrayBuffer;
}
const HZ = 44100,
  MEEST = 24;
const pakken = new Map<string, Promise<Pakket | null>>();

export function leesPak(b: ArrayBuffer): Pakket | null {
  if (b.byteLength < 4) return null;
  const n = new DataView(b).getUint32(0, true);
  if (n + 4 > b.byteLength) return null;
  try {
    return { lijst: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), data: b.slice(4 + n) };
  } catch {
    return null;
  }
}
async function haal(id: string): Promise<Pakket | null> {
  const r = await fetch(`/opname/${encodeURIComponent(id)}.bin`);
  return r.ok ? leesPak(await r.arrayBuffer()) : null;
}
/** Een pak dat er niet is, vragen we niet nog eens. Lag het aan de verbinding, dan wel. */
export function pakket(id: string): Promise<Pakket | null> {
  let p = pakken.get(id);
  if (!p) {
    p = haal(id).catch(() => {
      pakken.delete(id);
      return null;
    });
    pakken.set(id, p);
    if (pakken.size > MEEST) pakken.delete(pakken.keys().next().value!);
  }
  return p;
}
/** Het geluid van deze stukken, of `null` als er één niet is opgenomen. Dan spreekt de gewone stem de hele zin. */
export async function geluidVan(stukken: Stuk[]): Promise<Float32Array[] | null> {
  const ruw: ArrayBuffer[] = [];
  for (const x of stukken) {
    const p = await pakket(x.pak),
      plek = p?.lijst[x.tekst];
    if (!p || !plek) return null;
    ruw.push(p.data.slice(plek[0], plek[0] + plek[1]));
  }
  try {
    const ctx = new OfflineAudioContext(1, 1, HZ);
    return await Promise.all(ruw.map(async (b) => (await ctx.decodeAudioData(b)).getChannelData(0)));
  } catch {
    return null;
  }
}
