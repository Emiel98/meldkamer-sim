import * as T from 'three';
import { muurtekening, type Muursoort } from './gevel';
import { fotostof } from './grond';
import { DICHT, VER, type DronePlek } from '../../spel/rd';
import { dobbel, doek, spikkel, Wereld } from './wereld';

/* De echte plek: de luchtfoto als grond en als dak, en gebouwen met hun echte vorm en hoogte.
   Een luchtfoto is schuin genomen, dus een dak staat op de foto een stuk naast het gebouw. Daarom meten we per groep gebouwen
   hoe ver de foto leunt. Dan past het dak op het gebouw, en halen we het verschoven dak van de grond af. */
export type Deel = DronePlek['huizen'][number];
export type Punt = [x: number, z: number];
const PX = 1600,
  M = DICHT / PX,
  R = DICHT / 2,
  H = PX / 2,
  MH = DICHT / H;
interface Groep {
  delen: Deel[];
  opp: number;
  mx: number;
  mz: number;
  k: Punt;
  hoog: number;
}

export const binnen = (p: number[], x: number, z: number): boolean => {
  let q = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
    if (p[i + 1] > z !== p[j + 1] > z && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) q = !q;
  return q;
};
export const omvang = (p: number[]): number => {
  let a = 0;
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length;
    a += p[i] * p[j + 1] - p[j] * p[i + 1];
  }
  return a / 2;
};
export const midden = (p: number[]): Punt => {
  let x = 0,
    z = 0;
  for (let i = 0; i < p.length; i += 2) {
    x += p[i];
    z += p[i + 1];
  }
  return [(x * 2) / p.length, (z * 2) / p.length];
};
/** Hoogte van een dakvlak op een plek, uit drie hoeken die niet op één lijn liggen. */
export function vlakHoogte(d: Deel, x: number, z: number): number {
  const { p, h } = d;
  let a = 0,
    j = 1,
    k = 2;
  for (let q = 1; q < h.length; q++)
    for (let w = q + 1; w < h.length; w++) {
      const o = (p[q * 2] - p[0]) * (p[w * 2 + 1] - p[1]) - (p[w * 2] - p[0]) * (p[q * 2 + 1] - p[1]);
      if (Math.abs(o) > Math.abs(a)) {
        a = o;
        j = q;
        k = w;
      }
    }
  if (!a) return h[0];
  const dx = x - p[0],
    dz = z - p[1],
    s = (dx * (p[k * 2 + 1] - p[1]) - dz * (p[k * 2] - p[0])) / a,
    t = (dz * (p[j * 2] - p[0]) - dx * (p[j * 2 + 1] - p[1])) / a;
  return Math.max(1, h[0] + s * (h[j] - h[0]) + t * (h[k] - h[0]));
}

/** Gebouwen die aan elkaar vast zitten, horen bij één groep. */
function groepen(huizen: Deel[]): Groep[] {
  const pand = new Map<number, Deel[]>();
  for (const d of huizen) pand.set(d.g, [...(pand.get(d.g) ?? []), d]);
  const l = [...pand.values()].map((delen) => {
      let a = 1e9,
        b = 1e9,
        c = -1e9,
        e = -1e9;
      for (const { p } of delen)
        for (let i = 0; i < p.length; i += 2) {
          a = Math.min(a, p[i]);
          c = Math.max(c, p[i]);
          b = Math.min(b, p[i + 1]);
          e = Math.max(e, p[i + 1]);
        }
      return { delen, a, b, c, e };
    }),
    ouder = l.map((_, i) => i),
    top = (i: number): number => (ouder[i] === i ? i : (ouder[i] = top(ouder[i])));
  const raakt = (x: Deel[], y: Deel[]): boolean =>
    x.some((d) => {
      for (let i = 0; i < d.p.length; i += 2)
        for (const q of y)
          for (let j = 0; j < q.p.length; j += 2) {
            const k = (j + 2) % q.p.length,
              dx = q.p[k] - q.p[j],
              dz = q.p[k + 1] - q.p[j + 1],
              n = dx * dx + dz * dz || 1,
              t = Math.max(0, Math.min(1, ((d.p[i] - q.p[j]) * dx + (d.p[i + 1] - q.p[j + 1]) * dz) / n));
            if (Math.hypot(d.p[i] - q.p[j] - t * dx, d.p[i + 1] - q.p[j + 1] - t * dz) < 0.4) return true;
          }
      return false;
    });
  for (let i = 0; i < l.length; i++)
    for (let j = 0; j < i; j++) {
      const x = l[i],
        y = l[j];
      if (
        top(i) !== top(j) &&
        x.a < y.c + 0.4 &&
        y.a < x.c + 0.4 &&
        x.b < y.e + 0.4 &&
        y.b < x.e + 0.4 &&
        (raakt(x.delen, y.delen) || raakt(y.delen, x.delen))
      )
        ouder[top(i)] = top(j);
    }
  const uit = new Map<number, Deel[]>();
  l.forEach((x, i) => {
    const t = top(i);
    uit.set(t, [...(uit.get(t) ?? []), ...x.delen]);
  });
  return [...uit.values()].map((delen) => {
    let opp = 0,
      mx = 0,
      mz = 0,
      hoog = 0;
    for (const d of delen) {
      const a = Math.abs(omvang(d.p)),
        [x, z] = midden(d.p);
      opp += a;
      mx += x * a;
      mz += z * a;
      hoog = Math.max(hoog, ...d.h);
    }
    return { delen, opp, mx: mx / (opp || 1), mz: mz / (opp || 1), k: [0, 0] as Punt, hoog };
  });
}

/** Meet hoeveel meter een dak per meter hoogte op de foto verschoven is: daar vallen de dakranden samen met de randen op de foto. */
function meet(g: Groep[], grijs: Float32Array): void {
  type Rand = [x: number, z: number, nx: number, nz: number, h: number];
  const randen = (d: Deel[]): Rand[] =>
    d.flatMap(({ p, h }) => {
      const o: Rand[] = [];
      for (let i = 0; i < h.length; i++) {
        const j = (i + 1) % h.length,
          dx = p[j * 2] - p[i * 2],
          dz = p[j * 2 + 1] - p[i * 2 + 1],
          l = Math.hypot(dx, dz);
        if (l < 2 || h[i] + h[j] < 6) continue;
        for (let t = 0.25; t < l; t += 0.5) {
          const q = t / l;
          o.push([p[i * 2] + dx * q, p[i * 2 + 1] + dz * q, -dz / l, dx / l, h[i] + (h[j] - h[i]) * q]);
        }
      }
      return o;
    });
  const dun = (l: Rand[], n: number): Rand[] => {
      const s = Math.max(1, Math.floor(l.length / n));
      return s < 2 ? l : l.filter((_, i) => i % s === 0);
    },
    score = (l: Rand[], kx: number, kz: number): number => {
      let s = 0,
        n = 0;
      for (const [x, z, nx, nz, h] of l) {
        const a = ((x + kx * h + R) / MH) | 0,
          b = ((z + kz * h + R) / MH) | 0;
        if (a < 2 || b < 2 || a > H - 3 || b > H - 3) continue;
        const i = b * H + a;
        s += Math.abs((grijs[i + 1] - grijs[i - 1]) * nx + (grijs[i + H] - grijs[i - H]) * nz);
        n++;
      }
      return n > 12 ? s / n : 0;
    };
  const zoek = (l: Rand[], mx: number, mz: number, ver: number, stap: number): [number, number, number] => {
    let best: [number, number, number] = [score(l, mx, mz), mx, mz];
    for (let x = mx - ver; x <= mx + ver + 1e-6; x += stap)
      for (let z = mz - ver; z <= mz + ver + 1e-6; z += stap) {
        const s = score(l, x, z);
        if (s > best[0]) best = [s, x, z];
      }
    return best;
  };
  const alle = dun(randen(g.flatMap((x) => x.delen)), 3200);
  if (alle.length < 40) return;
  const grof = zoek(alle, 0, 0, 0.42, 0.06),
    heel = zoek(alle, grof[1], grof[2], 0.06, 0.02),
    groot = g
      .filter((x) => x.opp > 80 && x.hoog > 3.5)
      .map((x) => {
        const l = dun(randen(x.delen), 420),
          b = zoek(l, heel[1], heel[2], 0.14, 0.02),
          was = score(l, heel[1], heel[2]);
        x.k = b[0] > was * 1.12 ? [b[1], b[2]] : [heel[1], heel[2]];
        return x;
      });
  for (const x of g)
    if (!groot.includes(x)) {
      let s = 0.02,
        a = heel[1] * s,
        b = heel[2] * s;
      for (const y of groot) {
        const w = 1 / (Math.hypot(x.mx - y.mx, x.mz - y.mz) + 3) ** 3;
        s += w;
        a += y.k[0] * w;
        b += y.k[1] * w;
      }
      x.k = [a / s, b / s];
    }
}
/** Kleurt een veelhoek in zonder zachte randen. */
function vul(v: Uint16Array, p: number[], ox: number, oz: number, n: number, overal: boolean): void {
  const l = p.length;
  let y0 = 1e9,
    y1 = -1e9;
  for (let i = 1; i < l; i += 2) {
    const y = (p[i] + oz + R) / M;
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  y0 = Math.max(0, Math.floor(y0));
  y1 = Math.min(PX - 1, Math.ceil(y1));
  const s: number[] = [];
  for (let y = y0; y <= y1; y++) {
    s.length = 0;
    const c = y + 0.5;
    for (let i = 0, j = l - 2; i < l; j = i, i += 2) {
      const a = (p[i + 1] + oz + R) / M,
        b = (p[j + 1] + oz + R) / M;
      if (a > c !== b > c) s.push((p[i] + ox + R) / M + ((c - a) / (b - a)) * ((p[j] - p[i]) / M));
    }
    s.sort((a, b) => a - b);
    for (let i = 0; i + 1 < s.length; i += 2)
      for (let x = Math.max(0, Math.round(s[i])), e = Math.min(PX - 1, Math.round(s[i + 1])); x <= e; x++) {
        const q = y * PX + x;
        if (overal || !v[q]) v[q] = n;
      }
  }
}
const even = (): Promise<void> => new Promise((k) => setTimeout(k));
/** Haalt schaduwen iets op en maakt de foto wat frisser. */
function kleur(d: Uint8ClampedArray, op: number): void {
  const n = new Float32Array(766),
    z = new Float32Array(766);
  for (let i = 0; i < 766; i++) {
    const l = Math.max(0, i / 765 - 0.035) * 1.1;
    n[i] = Math.min(1, l ** op * (1 - 0.12 * (1 - l))) * 255;
    z[i] = 1.2 * Math.min(1, Math.max(0.45, l * 3.2));
  }
  for (let i = 0; i < d.length; i += 4) {
    const s = d[i] + d[i + 1] + d[i + 2],
      g = s / 3 || 1,
      a = n[s],
      m = (a / g) * z[s];
    d[i] = a + (d[i] * 1.02 - g) * m;
    d[i + 1] = a + (d[i + 1] * 0.985 - g) * m;
    d[i + 2] = a + (d[i + 2] * 0.99 - g) * m;
  }
}
/** Tekent de grond opnieuw zonder scheve daken. Op die plek komt een spiegeling van de grond ernaast. */
function schoon(d: Uint8ClampedArray, g: Groep[]): void {
  const bron = new Uint32Array(d.buffer.slice(0)),
    uit = new Uint32Array(d.buffer),
    v = new Uint16Array(PX * PX);
  g.forEach((x, i) => {
    const [kx, kz] = x.k;
    for (const { p, h } of x.delen) {
      const hoog = Math.max(...h) + 0.8,
        n = Math.max(1, Math.ceil((Math.hypot(kx, kz) * hoog) / 0.45));
      for (let t = 1; t <= n; t++) vul(v, p, (kx * hoog * t) / n, (kz * hoog * t) / n, i + 1, false);
    }
  });
  for (const x of g) for (const { p } of x.delen) vul(v, p, 0, 0, 65535, true);
  const weg = g.map(({ k: [a, b] }) => {
    const l = Math.hypot(a, b);
    return l < 0.02 ? [0, 1] : [a / l, b / l];
  });
  for (let y = 0, i = 0; y < PX; y++)
    for (let x = 0; x < PX; x++, i++) {
      const n = v[i];
      if (!n || n === 65535) continue;
      const [a, b] = weg[n - 1];
      for (let t = 1; t < 420; t += t < 12 ? 1 : 2) {
        const px = Math.round(x + a * t),
          py = Math.round(y + b * t);
        if (px < 0 || py < 0 || px >= PX || py >= PX) break;
        const q = py * PX + px;
        if (v[q]) continue;
        const sx = Math.round(x + a * 2 * t),
          sy = Math.round(y + b * 2 * t),
          s = sx >= 0 && sy >= 0 && sx < PX && sy < PX ? sy * PX + sx : q;
        uit[i] = bron[v[s] ? q : s];
        break;
      }
    }
}

export interface Foto {
  grond: T.Texture;
  dak: T.Texture;
  ver: T.Texture;
}
export interface Plek {
  data: DronePlek;
  delen: Deel[];
  /** hoe ver de foto leunt, per gebouwdeel */ leun: Map<Deel, Punt>;
  foto: Foto;
}
const haal = async (u: string): Promise<ImageBitmap> => {
  const r = await fetch(u, { signal: AbortSignal.timeout(30_000) });
  if (!r.ok)
    throw new Error(
      ((await r.json().catch(() => null)) as { fout?: string } | null)?.fout ?? 'De luchtfoto kwam niet binnen.',
    );
  return createImageBitmap(await r.blob());
};
/** Haalt alles op voor deze plek en maakt het klaar. `stap` gaat van 0 naar 1. */
export async function laadPlek(adres: (wat: string) => string, bij: Deel[], stap: (x: number) => void): Promise<Plek> {
  let n = 0;
  const tel = <X>(p: Promise<X>): Promise<X> =>
      p.then((x) => {
        stap(0.1 + ++n * 0.18);
        return x;
      }),
    [data, dicht, ver] = await Promise.all([
      tel(
        fetch(adres('plek'), { signal: AbortSignal.timeout(30_000) }).then(async (r) => {
          const d = (await r.json()) as DronePlek & { fout?: string };
          if (!r.ok || !Array.isArray(d.huizen)) throw new Error(d.fout ?? 'De plek kwam niet binnen.');
          return d;
        }),
      ),
      tel(haal(adres('dicht'))),
      tel(haal(adres('ver'))),
    ]);
  const delen = [...data.huizen, ...(data.huizen.length ? [] : bij)],
    c = (w: number, b: ImageBitmap): [HTMLCanvasElement, CanvasRenderingContext2D] => {
      const k = document.createElement('canvas');
      k.width = k.height = w;
      const g = k.getContext('2d', { willReadFrequently: true })!;
      g.drawImage(b, 0, 0, w, w);
      return [k, g];
    };
  await even();
  const [, kg] = c(H, dicht),
    kd = kg.getImageData(0, 0, H, H).data,
    ruw = new Float32Array(H * H),
    grijs = new Float32Array(H * H);
  for (let i = 0; i < ruw.length; i++) ruw[i] = kd[i * 4] * 0.3 + kd[i * 4 + 1] * 0.59 + kd[i * 4 + 2] * 0.11;
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < H - 1; x++) {
      const i = y * H + x;
      grijs[i] = (ruw[i] * 2 + ruw[i - 1] + ruw[i + 1] + ruw[i - H] + ruw[i + H]) / 6;
    }
  const g = groepen(delen);
  meet(g, grijs);
  await even();
  stap(0.72);
  const [ga, gg] = c(PX, dicht),
    [da, dg] = c(PX, dicht),
    [va, vg] = c(1024, ver),
    beeld = gg.getImageData(0, 0, PX, PX);
  schoon(beeld.data, g);
  kleur(beeld.data, 0.78);
  gg.putImageData(beeld, 0, 0);
  await even();
  stap(0.84);
  for (const [q, w, op] of [
    [dg, PX, 0.55],
    [vg, 1024, 0.78],
  ] as const) {
    const b = q.getImageData(0, 0, w, w);
    kleur(b.data, op);
    q.putImageData(b, 0, 0);
    await even();
  }
  dicht.close();
  ver.close();
  stap(0.92);
  const tex = (k: HTMLCanvasElement): T.Texture => {
      const t = new T.CanvasTexture(k);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    },
    leun = new Map<Deel, Punt>();
  for (const x of g) for (const d of x.delen) leun.set(d, x.k);
  return { data, delen, leun, foto: { grond: tex(ga), dak: tex(da), ver: tex(va) } };
}

/** Alles wat niet beweegt: grond, gebouwen, licht en straatnamen. Het pand `eigen` krijgt een getekend dak, want wat daar gebeurt is verzonnen. */
export interface Straat extends Wereld {
  muren: T.Mesh[];
  /** kan de camera deze plek zien, of staat er een gebouw voor? */ zie: (cam: T.Vector3, p: T.Vector3) => boolean;
  /** legt een plaatje op het dak van het eigen pand, rond een punt */ opDak: (
    m: T.MeshStandardMaterial,
    x: number,
    z: number,
    maat: number,
  ) => T.Mesh;
}
export function bouwStraat(p: Plek, nacht: boolean, eigen: number): Straat {
  const w = new Wereld(nacht) as Straat,
    s = w.scene,
    lucht = nacht ? '#04070b' : '#8d9aa6',
    gv = muurtekening();
  s.background = new T.Color(lucht);
  s.fog = nacht ? new T.Fog(lucht, 80, 230) : new T.Fog(lucht, 130, 330);
  s.add(new T.HemisphereLight(nacht ? '#6d8fbb' : '#dfe8f2', nacht ? '#171c1d' : '#8b867c', nacht ? 1.15 : 1.75));
  const zon = new T.DirectionalLight(nacht ? '#8fb0dd' : '#fff0dc', nacht ? 0.4 : 3);
  zon.position.set(25, 42, 54);
  zon.castShadow = true;
  zon.shadow.mapSize.set(2048, 2048);
  Object.assign(zon.shadow.camera, { left: -66, right: 66, top: 66, bottom: -66, near: 1, far: 190 });
  zon.shadow.bias = -0.0006;
  zon.shadow.normalBias = 0.04;
  s.add(zon, zon.target);
  const vlak = (m: number, map: T.Texture, y: number): void => {
    const g = new T.Mesh(new T.PlaneGeometry(m, m), fotostof(map, m, false));
    g.rotation.x = -Math.PI / 2;
    g.position.y = y;
    g.receiveShadow = true;
    w.zet(g, w.warmeGrond(map, nacht ? 0.19 : 0.24, nacht ? 0.18 : 0.42));
  };
  vlak(DICHT, p.foto.grond, 0);
  vlak(VER, p.foto.ver, -0.35);
  interface Bak {
    p: number[];
    n: number[];
    u: number[];
    c: number[];
    q?: number[];
  }
  const bak = (): Bak => ({ p: [], n: [], u: [], c: [], q: [] }),
    daken = [bak(), bak(), bak()],
    eigenDak = { plat: bak(), schuin: bak() },
    muur: Record<Muursoort, Bak> = { huis: bak(), kaal: bak(), flat: bak() },
    tint = ['#c2a08f', '#b39482', '#d3c6b2', '#a98f80', '#c7ae99'].map((k) => new T.Color(k)),
    wit = new T.Color('#ffffff'),
    pand = new Map<number, Deel[]>();
  for (const d of p.delen) pand.set(d.g, [...(pand.get(d.g) ?? []), d]);
  const opp = new Map([...pand].map(([g, l]) => [g, l.reduce((a, d) => a + Math.abs(omvang(d.p)), 0)])),
    buren = p.delen.map((d) => {
      let a = 1e9,
        b = 1e9,
        c = -1e9,
        e = -1e9;
      for (let i = 0; i < d.p.length; i += 2) {
        a = Math.min(a, d.p[i]);
        c = Math.max(c, d.p[i]);
        b = Math.min(b, d.p[i + 1]);
        e = Math.max(e, d.p[i + 1]);
      }
      return { d, a, b, c, e };
    });
  for (const d of p.delen) {
    const n = d.h.length,
      pt = (i: number): [number, number, number] => [d.p[(i % n) * 2], d.p[(i % n) * 2 + 1], d.h[i % n]],
      kant = omvang(d.p) > 0 ? 1 : -1,
      hoog = Math.max(...d.h),
      laag = Math.min(...d.h),
      isFlat = hoog > 10.6 && (opp.get(d.g) ?? 0) > 260,
      mij = d.g === eigen,
      o = !mij ? daken[d.g % 3] : hoog - laag > 0.6 ? eigenDak.schuin : eigenDak.plat,
      k = p.leun.get(d) ?? [0, 0];
    // Pannen lopen met het dak mee: `v` gaat langs de helling omhoog.
    const [hx, hz] = ((): Punt => {
        const a = vlakHoogte(d, 0, 0),
          x = vlakHoogte(d, 1, 0) - a,
          z = vlakHoogte(d, 0, 1) - a,
          l = Math.hypot(x, z);
        return l > 0.05 ? [x / l, z / l] : [0, 1];
      })(),
      v2 = Array.from({ length: n }, (_, i) => new T.Vector2(d.p[i * 2], d.p[i * 2 + 1]));
    const gx = vlakHoogte(d, 1, 0) - vlakHoogte(d, 0, 0),
      gz = vlakHoogte(d, 0, 1) - vlakHoogte(d, 0, 0),
      helling = Math.hypot(gx, gz),
      steil = Math.max(0, Math.min(1, (helling - 0.16) / 0.12)),
      nl = Math.hypot(gx * 0.55, 1, gz * 0.55),
      stand = [(-gx * 0.55) / nl, 1 / nl, (-gz * 0.55) / nl] as const;
    for (const [f0, f1, f2] of T.ShapeUtils.triangulateShape(v2, []))
      for (const i of (v2[f1].x - v2[f0].x) * (v2[f2].y - v2[f0].y) - (v2[f2].x - v2[f0].x) * (v2[f1].y - v2[f0].y) > 0
        ? [f0, f2, f1]
        : [f0, f1, f2]) {
        const [x, z, h] = pt(i);
        o.p.push(x, h, z);
        o.n.push(...stand);
        o.q!.push(steil, x * hz - z * hx, x * hx + z * hz);
        if (mij) o.u.push((x * hz - z * hx) / 4, (x * hx + z * hz) / 4);
        else o.u.push((x + R + k[0] * h) / DICHT, 1 - (z + R + k[1] * h) / DICHT);
      }
    for (let i = 0; i < n; i++) {
      const a = pt(i),
        b = pt(i + 1),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.15) continue;
      const nx = ((b[1] - a[1]) / l) * kant,
        nz = (-(b[0] - a[0]) / l) * kant,
        mx = (a[0] + b[0]) / 2 + nx * 0.35,
        mz = (a[1] + b[1]) / 2 + nz * 0.35,
        mh = (a[2] + b[2]) / 2;
      let onder = 0;
      for (const q of buren)
        if (q.d !== d && mx > q.a && mx < q.c && mz > q.b && mz < q.e && binnen(q.d.p, mx, mz))
          onder = Math.max(onder, vlakHoogte(q.d, mx, mz));
      if (onder > mh - 0.12) continue;
      const soort: Muursoort = isFlat
          ? 'flat'
          : l > 2.3 && mh > 2.5 && hoog > 3.6 && Math.abs(a[2] - b[2]) < 0.5 && !onder
            ? 'huis'
            : 'kaal',
        m = muur[soort],
        c = isFlat ? wit : tint[d.g % 5],
        q = gv[soort],
        rond = soort === 'kaal' ? l / q.cel : Math.max(1, Math.round(l / q.cel)),
        ver = (d.g * 3 + i) % q.nb,
        voet = Math.max(0, onder - 0.6);
      for (const [e, y, t] of [
        [a, voet, 0],
        [b, voet, 1],
        [b, b[2], 1],
        [a, voet, 0],
        [b, b[2], 1],
        [a, a[2], 0],
      ] as const) {
        m.p.push(e[0], y, e[1]);
        m.n.push(nx, 0, nz);
        m.u.push((ver + t * rond) / q.nb, y / q.hoog / q.nh);
        m.c.push(c.r, c.g, c.b);
      }
    }
  }
  const geo = (b: Bak): T.BufferGeometry => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
      if (b.c.length) g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
      if (b.q?.length) g.setAttribute('pan', new T.Float32BufferAttribute(b.q, 3));
      return g;
    },
    glim = nacht ? '#0d141c' : '#1b1713';
  w.muren = [];
  const zet = (m: T.Mesh, h: number | T.Material): void => {
    m.receiveShadow = true;
    w.zet(m, h);
    w.muren.push(m);
  };
  // Een dak staat voor het licht half zo schuin als in het echt: een deel van het licht zit al in de foto.
  daken.forEach((b, i) => {
    if (b.p.length)
      zet(
        new T.Mesh(geo(b), fotostof(p.foto.dak, DICHT, true, { side: T.DoubleSide, emissive: glim })),
        Object.assign(w.warmeGrond(p.foto.dak, (nacht ? 0.2 : 0.25) + i * 0.03, nacht ? 0.16 : 0.34), {
          side: T.DoubleSide,
        }),
      );
  });
  for (const [k, b] of Object.entries(muur) as [Muursoort, Bak][])
    if (b.p.length)
      zet(
        new T.Mesh(
          geo(b),
          new T.MeshStandardMaterial({
            map: gv[k].kl,
            vertexColors: true,
            roughness: 0.95,
            side: T.DoubleSide,
            emissiveMap: gv[k].licht,
            emissive: '#ffffff',
            emissiveIntensity: nacht ? 1.1 : 0.3,
          }),
        ),
        w.warmeMuur(gv[k].licht, k === 'flat' ? 0.31 : 0.28),
      );
  const r = dobbel(3),
    bitumen = doek(
      512,
      512,
      (g) => {
        g.fillStyle = '#7f8489';
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 30; i++) {
          const x = r() * 512,
            y = r() * 512,
            q = 20 + r() * 60,
            v = g.createRadialGradient(x, y, 0, x, y, q);
          v.addColorStop(0, ['#6a7074', '#8f9396', '#717c70'][i % 3] + '70');
          v.addColorStop(1, '#7f848900');
          g.fillStyle = v;
          g.fillRect(0, 0, 512, 512);
        }
        g.fillStyle = '#5f656a';
        g.fillRect(0, 0, 3, 512);
        g.fillRect(256, 0, 3, 512);
        spikkel(g, 512, 512, r, 5000, 0.3, ['#5c6165', '#a4a8ab']);
      },
      0.5,
      0.5,
    ),
    kl = eigen % 2 ? ['#7c3f2b', '#8a4a34', '#6f3726'] : ['#4a4c50', '#54575b', '#404246'],
    pannen = doek(512, 512, (g) => {
      g.fillStyle = kl[0];
      g.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          g.fillStyle = kl[Math.floor(r() * 3)];
          g.fillRect(x * 32, y * 32, 30, 30);
          g.fillStyle = '#0005';
          g.fillRect(x * 32, y * 32 + 25, 32, 7);
          g.fillStyle = '#fff1';
          g.fillRect(x * 32 + 6, y * 32, 5, 25);
        }
    });
  const mijn: Bak = {
    p: [...eigenDak.plat.p, ...eigenDak.schuin.p],
    n: [...eigenDak.plat.n, ...eigenDak.schuin.n],
    u: [],
    c: [],
  };
  if (eigenDak.plat.p.length)
    zet(
      new T.Mesh(geo(eigenDak.plat), new T.MeshStandardMaterial({ map: bitumen, roughness: 1, side: T.DoubleSide })),
      0.23,
    );
  if (eigenDak.schuin.p.length)
    zet(
      new T.Mesh(geo(eigenDak.schuin), new T.MeshStandardMaterial({ map: pannen, roughness: 0.9, side: T.DoubleSide })),
      0.23,
    );
  w.opDak = (mat, x, z, maat) => {
    const u: number[] = [],
      q: number[] = [];
    for (let i = 0; i < mijn.p.length; i += 3) {
      u.push((mijn.p[i] - x) / maat + 0.5, 0.5 - (mijn.p[i + 2] - z) / maat);
      q.push(mijn.p[i], mijn.p[i + 1] + 0.06, mijn.p[i + 2]);
    }
    const m = w.overdag(new T.Mesh(geo({ p: q, n: mijn.n, u, c: [] }), mat));
    s.add(m);
    return m;
  };
  const straal = new T.Raycaster(),
    van = new T.Vector3(),
    naar = new T.Vector3();
  w.zie = (cam, q) => {
    van.copy(cam);
    naar.copy(q).sub(van);
    const l = naar.length();
    straal.set(van, naar.normalize());
    straal.far = l - 1.1;
    return !straal.intersectObjects(w.muren, false).length;
  };
  s.updateMatrixWorld(true);
  return w;
}
