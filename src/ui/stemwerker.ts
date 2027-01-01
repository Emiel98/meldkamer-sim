/**
 * Maakt spraak op het toestel van de speler, los van het scherm. Het model is Supertonic 3 (Open RAIL-M), zie `public/stem/LICENTIE.txt`.
 * Er gaat geen tekst naar buiten: alles gebeurt in deze browser.
 */
interface Tensor {
  data: Float32Array;
  dims: readonly number[];
  dispose?(): void;
}
interface Sessie {
  run(i: Record<string, Tensor>): Promise<Record<string, Tensor>>;
  outputNames: readonly string[];
}
interface Ort {
  env: { logLevel?: string; wasm: { numThreads: number; wasmPaths: string } };
  InferenceSession: { create(b: Uint8Array, o: unknown): Promise<Sessie> };
  Tensor: new (t: string, d: unknown, s: number[]) => Tensor;
}
export type NaarStem =
  | { t: 'laad'; /** zit al in de app */ bij?: boolean }
  | { t: 'zeg'; id: string; stukken: string[]; a: number; b: number; f: number; tempo: number }
  | { t: 'stop'; id: string }
  | { t: 'eerst'; id: string };
export type VanStem =
  | { t: 'voortgang'; x: number; van: number }
  | { t: 'klaar'; snel: number; gpu: boolean }
  | { t: 'fout'; tekst: string }
  | { t: 'geluid'; id: string; n: number; van: number; w: Float32Array }
  | { t: 'mis'; id: string };
/** Grootte, controlegetal en aantal stukken van elk bestand. */
const DEEL: Record<string, [number, string, number]> = {
  duur: [1188017, '2fbf0171d31aff94b6fd0883f9afff77d4193200974560b255405ab55524f513', 1],
  tekst: [9701410, '25f5925fb4f68f7967afa6bd3569e025dc25bf9dfb6a2c8c4d6bc0b23ddc1dc5', 1],
  klank: [65681744, '0bafdf43021777390d2d1878fa146bb6b811ea06739cf6f9e8c2410c42c078f7', 4],
  golf: [25789474, 'a7d4e95f730bcaee162412686367a01bed08b2c1d52bc098ae86cfa8c779d59f', 2],
};
/** Welk nummer elk teken heeft in het model: eerste teken, eerste nummer, aantal. */
const TEKENS = [
    [32, 2, 3],
    [36, 5, 28],
    [65, 33, 26],
    [94, 59, 1],
    [97, 60, 27],
    [125, 87, 2],
    [176, 106, 2],
    [215, 113, 2],
    [768, 145, 5],
    [774, 150, 7],
    [787, 157, 2],
    [803, 160, 1],
    [806, 161, 3],
  ],
  HZ = 44100,
  KAST = 'meldkamer-stem-v1',
  TOTAAL = 102877765;
const w = self as unknown as {
  postMessage(d: VanStem, t?: Transferable[]): void;
  onmessage: ((e: MessageEvent<NaarStem>) => void) | null;
  crossOriginIsolated?: boolean;
};
let ort: Ort,
  S: Record<string, Sessie> | null = null,
  stijl: Float32Array,
  stappen = 8,
  laden: Promise<void> | null = null,
  bezig = false,
  alBij = false,
  huidig = '';
const rij: Extract<NaarStem, { t: 'zeg' }>[] = [];

/** Haalt een bestand op, of leest het uit de bewaarplek van de browser. */
async function haal(pad: string, meld: (n: number) => void): Promise<Uint8Array> {
  const kast = alBij ? null : await caches.open(KAST).catch(() => null),
    al = await kast?.match(pad);
  if (al) {
    const b = new Uint8Array(await al.arrayBuffer());
    meld(b.length);
    return b;
  }
  const r = await fetch(pad);
  if (!r.ok || !r.body) throw new Error(`Bestand ${r.status}`);
  const delen: Uint8Array[] = [],
    l = r.body.getReader();
  let n = 0;
  for (;;) {
    const { done, value } = await l.read();
    if (done) break;
    delen.push(value);
    n += value.length;
    meld(value.length);
  }
  const b = new Uint8Array(n);
  let o = 0;
  for (const d of delen) {
    b.set(d, o);
    o += d.length;
  }
  await kast?.put(pad, new Response(b, { headers: { 'content-type': 'application/octet-stream' } })).catch(() => {
    /* geen ruimte: volgende keer opnieuw ophalen */
  });
  return b;
}
type Gpu = {
  gpu?: {
    requestAdapter(
      o?: unknown,
    ): Promise<{ info?: { isFallbackAdapter?: boolean }; isFallbackAdapter?: boolean } | null>;
  };
};
async function kanGpu(): Promise<boolean> {
  if (!('Suspending' in WebAssembly)) return false;
  const a = await (navigator as unknown as Gpu).gpu
    ?.requestAdapter({ powerPreference: 'high-performance' })
    .catch(() => null);
  return !!a && !(a.isFallbackAdapter ?? a.info?.isFallbackAdapter);
}
async function klaarzetten(b: Record<string, Uint8Array>, op: 'webgpu' | 'wasm'): Promise<void> {
  const mod = `/stem/v1/ort/ort.${op === 'webgpu' ? 'jspi' : 'wasm'}.min.mjs`;
  ort = (await import(/* @vite-ignore */ mod)) as Ort;
  ort.env.logLevel = 'error';
  ort.env.wasm.wasmPaths = '/stem/v1/ort/';
  ort.env.wasm.numThreads = w.crossOriginIsolated
    ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1))
    : 1;
  const s: Record<string, Sessie> = {};
  for (const k of Object.keys(DEEL))
    s[k] = await ort.InferenceSession.create(b[k], {
      executionProviders: op === 'webgpu' && (k === 'klank' || k === 'golf') ? ['webgpu', 'wasm'] : ['wasm'],
      graphOptimizationLevel: 'all',
    });
  S = s;
}
/** Rekentijd per seconde spraak. Komt er stilte of onzin uit, dan is dat een fout. */
async function meet(): Promise<number> {
  stappen = 4;
  await maak('Goedemiddag.', 0, 0, 0, 1);
  let v = 9;
  for (let i = 0; i < 2; i++) {
    const t = performance.now(),
      g = await maak('Dit is een korte proef van de stem, om te meten hoe snel het gaat.', 0, 0, 0, 1);
    v = Math.min(v, ((performance.now() - t) / 1000 / (g.length / HZ)) * 1.4);
    let e = 0;
    for (const x of g) e += x * x;
    e = Math.sqrt(e / g.length);
    if (!(e > 0.01 && e < 0.5) || g.length < HZ * 2) throw new Error('Geluid klopt niet');
  }
  return v;
}
async function laad(): Promise<void> {
  let x = 0,
    op = 0;
  const meld = (n: number): void => {
    x += n;
    if (x - op > 1e6 || x >= TOTAAL) {
      op = x;
      w.postMessage({ t: 'voortgang', x, van: TOTAAL });
    }
  };
  const st = await haal('/stem/v1/stemmen.bin', meld);
  stijl = new Float32Array(st.buffer, st.byteOffset, st.length / 4);
  const bestand: Record<string, Uint8Array> = {};
  for (const [k, [n, som, aantal]] of Object.entries(DEEL)) {
    const b = new Uint8Array(n);
    let o = 0;
    for (let i = 0; i < aantal; i++) {
      const d = await haal(`/stem/v1/${k}.${i}.bin`, meld);
      if (o + d.length > n) throw new Error('Bestand klopt niet');
      b.set(d, o);
      o += d.length;
    }
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))]
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('');
    if (h !== som) {
      await caches.delete(KAST);
      throw new Error('Bestand klopt niet');
    }
    bestand[k] = b;
  }
  // Op een videokaart gaat het veel sneller, maar niet elke kaart rekent goed. Klopt het geluid niet of is hij traag, dan doet de processor het.
  let v = 9,
    gpu = false;
  if (await kanGpu())
    try {
      await klaarzetten(bestand, 'webgpu');
      v = await meet();
      gpu = v < 0.7;
    } catch (x) {
      console.warn('Videokaart doet niet mee', x);
    }
  if (!gpu) {
    await klaarzetten(bestand, 'wasm');
    v = await meet();
  }
  stappen = v < 0.3 ? 8 : v < 0.6 ? 6 : v < 1.2 ? 5 : 4;
  w.postMessage({ t: 'klaar', snel: Math.round(v * 100) / 100, gpu });
}
const nummers = (t: string): number[] => {
  const uit: number[] = [];
  for (const c of t
    .normalize('NFKD')
    .replace(/[‘’´`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—‑]/g, '-')
    .replace(/…/g, '...')) {
    const p = c.codePointAt(0)!,
      r = TEKENS.find(([v, , n]) => p >= v && p < v + n);
    if (r) uit.push(r[1] + p - r[0]);
  }
  return uit;
};
const meng = (a: number, b: number, f: number, van: number, n: number): Float32Array => {
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = stijl[van + a * n + i] * (1 - f) + stijl[van + b * n + i] * f;
  return x;
};
async function maak(tekst: string, a: number, b: number, f: number, tempo: number): Promise<Float32Array> {
  const T = ort.Tensor,
    t = nummers(`<nl>${/[.!?,]$/.test(tekst) ? tekst : `${tekst}.`}</nl>`),
    n = t.length,
    ids = new T('int64', BigInt64Array.from(t, BigInt), [1, n]),
    masker = new T('float32', new Float32Array(n).fill(1), [1, 1, n]),
    ttl = new T('float32', meng(a, b, f, 0, 12800), [1, 50, 256]),
    dp = new T('float32', meng(a, b, f, 128000, 128), [1, 8, 16]),
    m = S!,
    een = async (s: Sessie, i: Record<string, Tensor>): Promise<Tensor> => (await s.run(i))[s.outputNames[0]];
  const duur = (await een(m.duur, { text_ids: ids, style_dp: dp, text_mask: masker })).data[0] / tempo,
    tekstvorm = await een(m.tekst, { text_ids: ids, style_ttl: ttl, text_mask: masker }),
    lengte = Math.max(1, Math.floor(duur * HZ)),
    L = Math.ceil(lengte / 3072),
    ruis = new Float32Array(144 * L);
  for (let i = 0; i < ruis.length; i++)
    ruis[i] = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const lm = new T('float32', new Float32Array(L).fill(1), [1, 1, L]);
  let x: Tensor = new T('float32', ruis, [1, 144, L]);
  for (let i = 0; i < stappen; i++)
    x = await een(m.klank, {
      noisy_latent: x,
      text_emb: tekstvorm,
      style_ttl: ttl,
      latent_mask: lm,
      text_mask: masker,
      current_step: new T('float32', new Float32Array([i]), [1]),
      total_step: new T('float32', new Float32Array([stappen]), [1]),
    });
  // Stilte voor en na de zin eraf, zodat een antwoord meteen begint.
  const g = (await een(m.golf, { latent: x })).data.subarray(0, lengte);
  let v = 0,
    e = g.length;
  while (v < e && Math.abs(g[v]) < 0.012) v++;
  while (e > v && Math.abs(g[e - 1]) < 0.008) e--;
  return g.slice(Math.max(0, v - 900), Math.min(g.length, e + 2600));
}
async function werk(): Promise<void> {
  if (bezig || !S) return;
  bezig = true;
  for (let q = rij.shift(); q; q = rij.shift()) {
    const { id, stukken } = q;
    let n = 0;
    huidig = id;
    try {
      for (; n < stukken.length; n++) {
        const g = await maak(stukken[n], q.a, q.b, q.f, q.tempo);
        if (gestopt.delete(id)) break;
        w.postMessage({ t: 'geluid', id, n, van: stukken.length, w: g }, [g.buffer]);
      }
    } catch (x) {
      console.warn('Zin lukte niet', x);
      w.postMessage({ t: 'mis', id });
    }
  }
  bezig = false;
}
const gestopt = new Set<string>();
w.onmessage = (e) => {
  const d = e.data;
  if (d.t === 'laad') {
    alBij = !!d.bij;
    laden ??= laad()
      .then(werk)
      .catch((x: unknown) => {
        laden = null;
        w.postMessage({ t: 'fout', tekst: x instanceof Error ? x.message : String(x) });
      });
  }
  if (d.t === 'zeg') {
    rij.push(d);
    void werk();
  }
  if (d.t === 'stop') {
    const i = rij.findIndex((q) => q.id === d.id);
    if (i >= 0) rij.splice(i, 1);
    else if (bezig && huidig === d.id) gestopt.add(d.id);
  }
  // Wat je nu wilt horen, gaat voor op wat vast wordt klaargezet.
  if (d.t === 'eerst') {
    const i = rij.findIndex((q) => q.id === d.id);
    if (i > 0) rij.unshift(...rij.splice(i, 1));
  }
};
