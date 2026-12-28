import * as T from 'three';
import { VAK, VAKX, VAKY, type WegVak } from '../../spel/rd';
import { muurtekening, type Muursoort } from './gevel';
import { bijBaan, wegsoort, type Baan, type Nul, type Punt3 } from './lijn';
import { binnen, midden, omvang, vlakHoogte, type Deel } from './plek';
import { gewoneKleur, maakWagen, plat, type Wagen } from './wagens';
import { dobbel, doek, spikkel } from './wereld';

/* Wat er langs de baan staat: grond, gebouwen, bomen, lantaarns en ander verkeer. */
export * from './lijn';
/* ---------- Tekeningen ---------- */
const asfalt = (g: CanvasRenderingContext2D, w: number, h: number, kl: string): void => {
  g.fillStyle = kl;
  g.fillRect(0, 0, w, h);
  const r = dobbel(9);
  spikkel(g, w, h, r, 26000, 0.26, ['#37363a', '#7d7a75', '#55534f', '#93908a']);
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = '#2b2e3130';
    g.lineWidth = 1 + r();
    g.beginPath();
    let x = r() * w,
      y = 0;
    g.moveTo(x, y);
    while (y < h) {
      x += (r() - 0.5) * 26;
      y += 20 + r() * 40;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  for (const x of [0.2, 0.38, 0.62, 0.8]) {
    const v = g.createLinearGradient((x - 0.06) * w, 0, (x + 0.06) * w, 0);
    v.addColorStop(0, '#0000');
    v.addColorStop(0.5, '#1115');
    v.addColorStop(1, '#0000');
    g.fillStyle = v;
    g.fillRect((x - 0.06) * w, 0, w * 0.12, h);
  }
};
let wegen: T.MeshStandardMaterial[] | null = null;
/** 0 is een straat, 1 een buitenweg, 2 een snelweg, 3 een stedelijke doorgaande weg, 4 een 30-zone. */
export const wegstof = (): T.MeshStandardMaterial[] =>
  (wegen ??= [0, 1, 2, 3, 4].map(
    (k) =>
      new T.MeshStandardMaterial({
        map: doek(256, 512, (g, w, h) => {
          // Een rustige woonstraat: warme klinkers, geen midden- of rijstrookmarkering.
          if (k === 4) {
            const r = dobbel(41);
            g.fillStyle = '#75685e';
            g.fillRect(0, 0, w, h);
            for (let y = -8; y < h; y += 8)
              for (let x = -16; x < w; x += 16) {
                const a = 103 + Math.floor(r() * 29);
                g.fillStyle = `rgb(${a + 18},${a - 3},${a - 13})`;
                g.fillRect(x + ((y / 8) % 2) * 8, y, 15, 7);
              }
            return;
          }
          asfalt(g, w, h, ['#66645f', '#5c5a57', '#565553', '#5c5a57'][k]);
          g.fillStyle = '#e9ebea';
          if (k === 0 || k === 3) {
            if (k) {
              g.fillStyle = '#dcdedc';
              for (const y of [30, 286]) g.fillRect(w / 2 - 3, y, 6, 128);
            }
            g.fillStyle = '#8a8d8c';
            for (const x of [0, w - 12]) {
              g.fillRect(x, 0, 12, h);
              g.fillStyle = '#6a6e70';
              for (let y = 0; y < h; y += 42) g.fillRect(x, y, 12, 2);
              g.fillStyle = '#8a8d8c';
            }
          } else {
            for (const x of [7, w - 13]) g.fillRect(x, 0, 6, h);
            for (const y of k === 1 ? [0, 256] : [0]) g.fillRect(w / 2 - 3, y + 40, 6, k === 1 ? 128 : 130);
          }
        }),
        roughness: 0.92,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
  ));
let stoepM: T.MeshStandardMaterial | null = null;
/** Stoep aan beide kanten, met een band langs de weg. Het midden valt onder de weg. */
export const stoepstof = (): T.MeshStandardMaterial =>
  (stoepM ??= new T.MeshStandardMaterial({
    map: doek(512, 512, (g, w, h) => {
      const r = dobbel(4);
      g.fillStyle = '#8a8680';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 13)
        for (let x = 0; x < w; x += 15) {
          const l = 150 + r() * 26;
          g.fillStyle = `rgb(${l},${l * 0.975},${l * 0.94})`;
          g.fillRect(x + ((y / 13) % 2) * 7, y, 14, 12);
        }
    }),
    roughness: 0.96,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }));
/** Een strook weg langs punten. */
export function strook(
  p: Punt3[],
  breed: (i: number) => number,
  y: number,
  mat: T.Material | T.Material[],
  materiaal?: (i: number) => number,
): T.Mesh {
  const a: number[] = [],
    u: number[] = [],
    ix: number[] = [];
  let s = 0;
  p.forEach((q, i) => {
    if (i) s += Math.hypot(q.x - p[i - 1].x, q.z - p[i - 1].z);
    const b = breed(i) / 2;
    a.push(q.x + q.dz * b, y, q.z - q.dx * b, q.x - q.dz * b, y, q.z + q.dx * b);
    u.push(0, s / 12, 1, s / 12);
    if (i) {
      const k = i * 2;
      ix.push(k - 2, k - 1, k, k - 1, k + 1, k);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setAttribute(
    'normal',
    new T.Float32BufferAttribute(
      p.flatMap(() => [0, 1, 0, 0, 1, 0]),
      3,
    ),
  );
  g.setIndex(ix);
  // Eén groep per aaneengesloten wegtype, ook als het type midden in een gestreamd vak verandert.
  if (materiaal && p.length > 1) {
    let van = 0,
      soort = materiaal(1);
    for (let i = 2; i < p.length; i++) {
      const k = materiaal(i);
      if (k !== soort) {
        g.addGroup(van, (i - 1) * 6 - van, soort);
        van = (i - 1) * 6;
        soort = k;
      }
    }
    g.addGroup(van, ix.length - van, soort);
  }
  const m = new T.Mesh(g, mat);
  m.receiveShadow = true;
  return m;
}
const boomplaat = (zaad: number): T.CanvasTexture => {
  const t = doek(256, 256, (g) => {
    const r = dobbel(zaad),
      tak = (x: number, y: number, h: number, l: number, d: number): void => {
        const a = x + Math.cos(h) * l,
          b = y - Math.sin(h) * l;
        g.strokeStyle = d > 3 ? '#4c4037' : '#5f5247';
        g.lineWidth = d;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(a, b);
        g.stroke();
        if (d < 0.7) return;
        const n = d > 5 ? 4 : 3;
        for (let i = 0; i < n; i++)
          tak(
            x + (a - x) * (0.55 + r() * 0.45),
            y + (b - y) * (0.55 + r() * 0.45),
            h + (r() - 0.5) * 1.5,
            l * (0.62 + r() * 0.2),
            d * 0.62,
          );
      };
    g.lineCap = 'round';
    tak(128, 256, Math.PI / 2, 74, 9);
    tak(128, 200, Math.PI / 2 + 0.1, 60, 6);
  });
  t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
  return t;
};

/* ---------- Eén vak ---------- */
interface Bak {
  p: number[];
  n: number[];
  u: number[];
  c: number[];
}
const bak = (): Bak => ({ p: [], n: [], u: [], c: [] });
const geo = (b: Bak): T.BufferGeometry => {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
  if (b.c.length) g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
  return g;
};
interface Stof {
  muur: Record<Muursoort, T.Material>;
  dak: T.Material;
  boom: { g: T.BufferGeometry; m: T.Material }[];
  paal: { g: T.BufferGeometry; m: T.Material };
  schijn: { g: T.BufferGeometry; m: T.Material };
  bol: T.Material;
  stil: { geo: T.BufferGeometry; mat: T.Material }[][];
}
let stof: { nacht: boolean; s: Stof } | null = null;
const TINT = ['#c2a08f', '#b39482', '#d3c6b2', '#a98f80', '#c7ae99', '#9c8273'].map((k) => new T.Color(k));
/** Alles wat elk vak deelt, één keer gemaakt. */
export function vakstof(nacht: boolean): Stof {
  if (stof?.nacht === nacht) return stof.s;
  const gv = muurtekening(),
    muur = {} as Stof['muur'];
  for (const k of ['huis', 'kaal', 'flat'] as const)
    muur[k] = new T.MeshStandardMaterial({
      map: gv[k].kl,
      vertexColors: true,
      roughness: 0.95,
      side: T.DoubleSide,
      emissiveMap: gv[k].licht,
      emissive: '#ffffff',
      emissiveIntensity: nacht ? 1.15 : 0.03,
      envMapIntensity: 0.4,
    });
  const r = dobbel(21),
    pannen = doek(256, 256, (g) => {
      g.fillStyle = '#c9c9c9';
      g.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++) {
          const l = 195 + r() * 50;
          g.fillStyle = `rgb(${l},${l},${l})`;
          g.fillRect(x * 32, y * 32, 30, 30);
          g.fillStyle = '#0004';
          g.fillRect(x * 32, y * 32 + 25, 32, 7);
        }
    }),
    kruis = (b: number, h: number): T.BufferGeometry => {
      const p: number[] = [],
        u: number[] = [],
        n: number[] = [];
      for (const [x, z] of [
        [1, 0],
        [0, 1],
      ])
        for (const [a, y] of [
          [-1, 0],
          [1, 0],
          [1, 1],
          [-1, 0],
          [1, 1],
          [-1, 1],
        ]) {
          p.push(a * x * b * 0.5, y * h, a * z * b * 0.5);
          u.push((a + 1) / 2, y);
          n.push(0, 1, 0);
        }
      return geo({ p, u, n, c: [] });
    };
  const gloed = doek(128, 128, (g) => {
    const v = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    v.addColorStop(0, '#fff');
    v.addColorStop(0.4, '#777');
    v.addColorStop(1, '#000');
    g.fillStyle = v;
    g.fillRect(0, 0, 128, 128);
  });
  gloed.wrapS = gloed.wrapT = T.ClampToEdgeWrapping;
  const plaat = new T.PlaneGeometry(1, 1);
  plaat.rotateX(-Math.PI / 2);
  const paal = new T.CylinderGeometry(0.06, 0.1, 5.4, 6);
  paal.translate(0, 2.7, 0);
  const s: Stof = {
    muur,
    dak: new T.MeshStandardMaterial({
      map: pannen,
      vertexColors: true,
      roughness: 0.95,
      side: T.DoubleSide,
      envMapIntensity: 0.35,
    }),
    boom: [3, 8, 14].map((z) => ({
      g: kruis(8.5, 9.5),
      m: new T.MeshStandardMaterial({
        map: boomplaat(z),
        alphaTest: 0.35,
        side: T.DoubleSide,
        roughness: 1,
        envMapIntensity: 0.3,
      }),
    })),
    paal: { g: paal, m: new T.MeshStandardMaterial({ color: '#4a5259', roughness: 0.8 }) },
    schijn: {
      g: plaat,
      m: new T.MeshBasicMaterial({
        map: gloed,
        color: '#ffb765',
        transparent: true,
        opacity: 0.32,
        blending: T.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      }),
    },
    bol: new T.PointsMaterial({
      map: gloed,
      color: '#ffd9a0',
      size: 2.6,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    }),
    stil: [0, 2, 3, 4].map((k) =>
      plat(maakWagen(k === 3 ? 'bestel' : 'auto', { kleur: k === 3 ? '#d7dadc' : gewoneKleur(k), ver: true })),
    ),
  };
  stof = { nacht, s };
  return s;
}
/** Haalt de luchtfoto van een vak op als één plaatje. `fijn` is twee keer zo scherp. */
async function luchtfoto(kx: number, ky: number, fijn: boolean): Promise<HTMLCanvasElement> {
  const n = fijn ? 4 : 2,
    z = fijn ? 14 : 13,
    px = 256,
    c = document.createElement('canvas');
  c.width = c.height = n * px;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = '#5b6052';
  g.fillRect(0, 0, c.width, c.height);
  g.filter = 'brightness(1.12) sepia(0.1) saturate(1.1)';
  let mis = 0;
  await Promise.all(
    Array.from(
      { length: n * n },
      (_, i) =>
        new Promise<void>((klaar) => {
          const q = new Image(),
            x = i % n,
            y = (i - x) / n;
          q.crossOrigin = 'anonymous';
          q.onload = () => {
            g.drawImage(q, x * px, y * px);
            klaar();
          };
          q.onerror = () => {
            mis++;
            klaar();
          };
          q.src = `https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0/Actueel_orthoHR/EPSG:28992/${z}/${kx * n + x}/${ky * n + y}.jpeg`;
        }),
    ),
  );
  if (mis > n * n * 0.6) console.warn('Luchtfoto', mis);
  return c;
}
export interface Vakje {
  g: T.Group;
  weg: () => void;
  huizen: number;
  /** staat hier een gebouw? */ bezet: (x: number, z: number) => boolean;
}
export async function laadVak(
  kx: number,
  ky: number,
  nul: Nul,
  nacht: boolean,
  o: {
    fijn: boolean;
    /** hier niets neerzetten: zo ver van de eigen baan */ vanBaan: (x: number, z: number) => number;
  },
): Promise<Vakje> {
  const [foto, data] = await Promise.all([
    luchtfoto(kx, ky, o.fijn),
    fetch(`/api/vak?x=${kx}&y=${ky}`, { signal: AbortSignal.timeout(25_000) })
      .then(async (r) => (r.ok ? ((await r.json()) as WegVak) : null))
      .catch(() => null),
  ]);
  const s = vakstof(nacht),
    g = new T.Group(),
    ox = VAKX + kx * VAK - nul[0],
    oz = nul[1] - (VAKY - ky * VAK);
  g.position.set(ox, 0, oz);
  const eigen: { dispose: () => void }[] = [],
    r = dobbel(kx * 7919 + ky);
  const t = new T.CanvasTexture(foto);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const gp = new T.PlaneGeometry(VAK, VAK);
  gp.rotateX(-Math.PI / 2);
  gp.translate(VAK / 2, 0, VAK / 2);
  const gm = new T.MeshStandardMaterial({ map: t, color: '#c9c6c0', roughness: 1, envMapIntensity: 0.3 }),
    grond = new T.Mesh(gp, gm);
  grond.receiveShadow = true;
  g.add(grond);
  eigen.push(t, gp, gm);
  let kl: Uint8ClampedArray | null = null;
  try {
    const k = document.createElement('canvas');
    k.width = k.height = 64;
    const q = k.getContext('2d', { willReadFrequently: true })!;
    q.drawImage(foto, 0, 0, 64, 64);
    kl = q.getImageData(0, 0, 64, 64).data;
  } catch {
    /* zonder kleur uit de foto kan het ook */
  }
  const huizen = data?.huizen ?? [],
    dakkleur = (x: number, z: number, gr: number): T.Color => {
      const c = new T.Color();
      if (!kl) return c.set(['#6b5047', '#4f5358', '#7a4a3a'][gr % 3]);
      const i =
        (Math.min(63, Math.max(0, Math.floor((z / VAK) * 64))) * 64 +
          Math.min(63, Math.max(0, Math.floor((x / VAK) * 64)))) *
        4;
      c.setRGB(kl[i] / 255, kl[i + 1] / 255, kl[i + 2] / 255, T.SRGBColorSpace);
      const h = { h: 0, s: 0, l: 0 };
      c.getHSL(h);
      return c.setHSL(h.s < 0.09 ? 0.07 : h.h, Math.min(0.42, h.s * 1.3), Math.min(0.42, Math.max(0.13, h.l * 1.15)));
    };

  /* Gebouwen */
  const dak = bak(),
    muur: Record<Muursoort, Bak> = { huis: bak(), kaal: bak(), flat: bak() },
    gv = muurtekening(),
    opp = new Map<number, number>(),
    cel = new Map<number, { d: Deel; a: number; b: number; c: number; e: number }[]>(),
    wit = new T.Color('#fff'),
    CEL = 14,
    sl = (x: number, z: number): number => Math.floor(x / CEL) * 1000 + Math.floor(z / CEL);
  for (const d of huizen) {
    opp.set(d.g, (opp.get(d.g) ?? 0) + Math.abs(omvang(d.p)));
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
    const q = { d, a, b, c, e };
    for (let x = Math.floor(a / CEL); x <= Math.floor(c / CEL); x++)
      for (let z = Math.floor(b / CEL); z <= Math.floor(e / CEL); z++) {
        const k = x * 1000 + z,
          l = cel.get(k);
        if (l) l.push(q);
        else cel.set(k, [q]);
      }
  }
  const bezet = (x: number, z: number, m = 0): boolean =>
    (cel.get(sl(x, z)) ?? []).some(
      (q) => x > q.a - m && x < q.c + m && z > q.b - m && z < q.e + m && (m > 0 || binnen(q.d.p, x, z)),
    );
  for (const d of huizen) {
    const n = d.h.length,
      kant = omvang(d.p) > 0 ? 1 : -1,
      hoog = Math.max(...d.h),
      isFlat = hoog > 10.6 && (opp.get(d.g) ?? 0) > 260,
      [mx0, mz0] = midden(d.p),
      kleur = dakkleur(mx0, mz0, d.g),
      a0 = vlakHoogte(d, 0, 0),
      gx = vlakHoogte(d, 1, 0) - a0,
      gz = vlakHoogte(d, 0, 1) - a0,
      gl = Math.hypot(gx, gz),
      [hx, hz] = gl > 0.05 ? [gx / gl, gz / gl] : [0, 1],
      nl = Math.hypot(gx, 1, gz),
      v2 = Array.from({ length: n }, (_, i) => new T.Vector2(d.p[i * 2], d.p[i * 2 + 1]));
    for (const f of T.ShapeUtils.triangulateShape(v2, []))
      for (const i of f) {
        const x = d.p[i * 2],
          z = d.p[i * 2 + 1];
        dak.p.push(x, d.h[i], z);
        dak.n.push(-gx / nl, 1 / nl, -gz / nl);
        dak.u.push((x * hz - z * hx) / 2.4, (x * hx + z * hz) / 2.4);
        dak.c.push(kleur.r, kleur.g, kleur.b);
      }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        ax = d.p[i * 2],
        az = d.p[i * 2 + 1],
        bx = d.p[j * 2],
        bz = d.p[j * 2 + 1],
        l = Math.hypot(bx - ax, bz - az);
      if (l < 0.15) continue;
      const nx = ((bz - az) / l) * kant,
        nz = (-(bx - ax) / l) * kant,
        mx = (ax + bx) / 2 + nx * 0.35,
        mz = (az + bz) / 2 + nz * 0.35,
        mh = (d.h[i] + d.h[j]) / 2;
      let onder = 0;
      for (const q of cel.get(sl(mx, mz)) ?? [])
        if (q.d !== d && mx > q.a && mx < q.c && mz > q.b && mz < q.e && binnen(q.d.p, mx, mz))
          onder = Math.max(onder, vlakHoogte(q.d, mx, mz));
      if (onder > mh - 0.12) continue;
      const k: Muursoort = isFlat
          ? 'flat'
          : l > 2.3 && mh > 2.5 && hoog > 3.6 && Math.abs(d.h[i] - d.h[j]) < 0.5 && !onder
            ? 'huis'
            : 'kaal',
        m = muur[k],
        c = isFlat ? wit : TINT[d.g % TINT.length],
        q = gv[k],
        rond = k === 'kaal' ? l / q.cel : Math.max(1, Math.round(l / q.cel)),
        ver = (d.g * 3 + i) % q.nb,
        voet = Math.max(0, onder - 0.6);
      for (const [x, z, y, u] of [
        [ax, az, voet, 0],
        [bx, bz, voet, 1],
        [bx, bz, d.h[j], 1],
        [ax, az, voet, 0],
        [bx, bz, d.h[j], 1],
        [ax, az, d.h[i], 0],
      ]) {
        m.p.push(x, y, z);
        m.n.push(nx, 0, nz);
        m.u.push((ver + u * rond) / q.nb, y / q.hoog / q.nh);
        m.c.push(c.r, c.g, c.b);
      }
    }
  }
  const zet = (b: Bak, m: T.Material): void => {
    if (!b.p.length) return;
    const q = geo(b),
      x = new T.Mesh(q, m);
    x.castShadow = x.receiveShadow = true;
    g.add(x);
    eigen.push(q);
  };
  zet(dak, s.dak);
  for (const k of ['huis', 'kaal', 'flat'] as const) zet(muur[k], s.muur[k]);

  /* Wegen, bomen, lantaarns en geparkeerde auto's */
  const kom = huizen.length > 25,
    bomen: T.Matrix4[][] = s.boom.map(() => []),
    palen: T.Matrix4[] = [],
    auto: T.Matrix4[][] = s.stil.map(() => []),
    h = new T.Object3D(),
    erin = (x: number, z: number): boolean => x >= 0 && x < VAK && z >= 0 && z < VAK,
    lijnen = (data?.wegen ?? []).filter((q) => q.s !== 'p'),
    afWeg = (x: number, z: number, niet?: unknown): number => {
      let af = 99;
      for (const w of lijnen)
        if (w !== niet)
          for (let i = 0; i + 3 < w.p.length; i += 2) {
            const dx = w.p[i + 2] - w.p[i],
              dz = w.p[i + 3] - w.p[i + 1],
              q = Math.max(0, Math.min(1, ((x - w.p[i]) * dx + (z - w.p[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
            af = Math.min(af, Math.hypot(x - w.p[i] - q * dx, z - w.p[i + 1] - q * dz));
          }
      return af;
    };
  for (const w of data?.wegen ?? []) {
    const b = w.s === 'a' ? 10.5 : w.s === 'r' ? (kom ? 5.2 : 5.8) : 2,
      p: Punt3[] = [];
    let over = 0;
    for (let i = 0; i + 3 < w.p.length; i += 2) {
      const dx = w.p[i + 2] - w.p[i],
        dz = w.p[i + 3] - w.p[i + 1],
        L = Math.hypot(dx, dz);
      if (L < 0.2) continue;
      const e = { dx: dx / L, dz: dz / L, v: 0 };
      if (
        erin((w.p[i] + w.p[i + 2]) / 2, (w.p[i + 1] + w.p[i + 3]) / 2) &&
        o.vanBaan((w.p[i] + w.p[i + 2]) / 2 + ox, (w.p[i + 1] + w.p[i + 3]) / 2 + oz) > (w.s === 'a' ? 4.5 : 3.4)
      ) {
        p.push({ x: w.p[i], z: w.p[i + 1], ...e }, { x: w.p[i + 2], z: w.p[i + 3], ...e });
      } else if (p.length) {
        const m = strook(p, () => b, 0.02, wegstof()[w.s === 'a' ? 2 : 0]);
        g.add(m);
        eigen.push(m.geometry);
        p.length = 0;
      }
      if (w.s !== 'p')
        for (let m = 6 - over; m < L; m += 6) {
          over = L - m;
          const x = w.p[i] + e.dx * m,
            z = w.p[i + 1] + e.dz * m,
            n = Math.round((x + ox) * 0.7 + (z + oz) * 0.3);
          if (m < 0 || !erin(x, z)) continue;
          const kantje = (q: number): [number, number] => [x - e.dz * q, z + e.dx * q],
            vrij = ([a, c]: [number, number], ruim: number, van: number): boolean =>
              erin(a, c) && !bezet(a, c, 0.6) && afWeg(a, c, w) > ruim && o.vanBaan(a + ox, c + oz) > van;
          for (const q of [-1, 1]) {
            const k = r();
            if (!data?.bomen && k < (kom ? 0.1 : 0.3)) {
              const t_ = kantje(q * (b / 2 + (kom ? 2 : 3.4)));
              if (vrij(t_, 4.5, 6)) {
                h.position.set(t_[0], 0, t_[1]);
                h.rotation.set(0, r() * 3, 0);
                h.scale.setScalar(0.7 + r() * 0.6);
                h.updateMatrix();
                bomen[Math.floor(r() * bomen.length)].push(h.matrix.clone());
              }
            } else if (kom && k > 0.8 && w.s === 'r') {
              const t_ = kantje(q * (b / 2 + 0.9));
              if (vrij(t_, 4, 4.4)) {
                h.position.set(t_[0], 0.02, t_[1]);
                h.rotation.set(0, Math.atan2(e.dx, e.dz) + (q > 0 ? 0 : Math.PI), 0);
                h.scale.setScalar(1);
                h.updateMatrix();
                auto[Math.floor(r() * auto.length)].push(h.matrix.clone());
              }
            }
          }
          if (kom && n % 5 === 0) {
            const t_ = kantje((n % 2 ? 1 : -1) * (b / 2 + 0.7));
            if (vrij(t_, 3.2, 3.6)) {
              h.position.set(t_[0], 0, t_[1]);
              h.rotation.set(0, 0, 0);
              h.scale.setScalar(1);
              h.updateMatrix();
              palen.push(h.matrix.clone());
            }
          }
        }
    }
    if (p.length) {
      const m = strook(p, () => b, 0.02, wegstof()[w.s === 'a' ? 2 : 0]);
      g.add(m);
      eigen.push(m.geometry);
    }
  }
  for (let i = 0; i + 1 < (data?.bomen?.length ?? 0); i += 2) {
    const [x, z] = [data!.bomen![i], data!.bomen![i + 1]];
    if (!erin(x, z) || bezet(x, z, 0.4) || o.vanBaan(x + ox, z + oz) < 3.4) continue;
    h.position.set(x, 0, z);
    h.rotation.set(0, r() * 3, 0);
    h.scale.setScalar(0.7 + r() * 0.6);
    h.updateMatrix();
    bomen[Math.floor(r() * bomen.length)].push(h.matrix.clone());
  }
  const veel = (q: T.BufferGeometry, m: T.Material, l: T.Matrix4[], schaduw = true): void => {
    if (!l.length) return;
    const x = new T.InstancedMesh(q, m, l.length);
    l.forEach((e, i) => x.setMatrixAt(i, e));
    x.castShadow = schaduw;
    g.add(x);
    eigen.push(x);
  };
  bomen.forEach((l, i) => veel(s.boom[i].g, s.boom[i].m, l));
  veel(s.paal.g, s.paal.m, palen);
  auto.forEach((l, i) => {
    for (const q of s.stil[i]) veel(q.geo, q.mat, l);
  });
  if (nacht && palen.length) {
    const l = palen.map((m) => {
      const q = new T.Matrix4().makeScale(17, 1, 17);
      q.setPosition(m.elements[12], 0.06, m.elements[14]);
      return q;
    });
    veel(s.schijn.g, s.schijn.m, l, false);
    const q = new T.BufferGeometry();
    q.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        palen.flatMap((m) => [m.elements[12], 5.4, m.elements[14]]),
        3,
      ),
    );
    g.add(new T.Points(q, s.bol));
    eigen.push(q);
  }
  return {
    g,
    huizen: huizen.length,
    bezet: (x, z) => bezet(x - ox, z - oz, 0.5),
    weg: () => {
      g.removeFromParent();
      for (const q of eigen) q.dispose();
    },
  };
}

/* ---------- Ander verkeer ---------- */
interface Verkeer {
  g: T.Group;
  s: number;
  v: number;
  kant: 1 | -1;
  af: number;
  l: number;
}
/** Auto's op de baan zelf. Voor een prio 1 gaan ze opzij. */
export function verkeer(
  ouder: T.Object3D,
  aantal: number,
  zaad: number,
): (b: Baan, s: number, eigen: number, prio: number, dt: number) => void {
  const r = dobbel(zaad),
    modellen = [
      ...[0, 1, 2, 4, 5].map((k) => plat(maakWagen('auto', { kleur: gewoneKleur(k) }))),
      plat(maakWagen('bestel', { kleur: '#d7dadc' })),
    ],
    l: Verkeer[] = [];
  for (let i = 0; i < aantal; i++) {
    const g = new T.Group();
    for (const q of modellen[Math.floor(r() * modellen.length)]) {
      const m = new T.Mesh(q.geo, q.mat);
      m.castShadow = true;
      g.add(m);
    }
    g.visible = false;
    ouder.add(g);
    l.push({ g, s: NaN, v: 0, kant: i % 5 < 2 ? 1 : -1, af: 0, l: 5 });
  }
  return (b, s, eigen, prio, dt) => {
    for (const q of l) {
      if (Number.isNaN(q.s) || q.s < s - 90 || q.s > s + 620) {
        const eerst = Number.isNaN(q.s);
        q.s = s + (eerst ? 45 + r() * 520 : 380 + r() * 220);
        q.af = 0;
        q.v = bijBaan(b, q.s).v * 0.8;
        if (l.some((x) => x !== q && x.kant === q.kant && Math.abs(x.s - q.s) < 14)) {
          q.s = NaN;
          q.g.visible = false;
          continue;
        }
      }
      const p = bijBaan(b, q.s),
        w = wegsoort(p.v),
        gat = q.s - s,
        opzij = prio === 1 && gat > -14 && gat < 95;
      if (q.s > b.lang - 45 || q.s < 0 || (q.kant < 0 && w.soort === 2) || b.nep) {
        q.g.visible = false;
        q.s += (q.kant * p.v + (q.kant < 0 ? -4 : 0)) * dt;
        continue;
      }
      const voor = l.find((x) => x !== q && x.kant === q.kant && (x.s - q.s) * q.kant > 0 && (x.s - q.s) * q.kant < 11),
        wil = opzij
          ? Math.min(p.v * 0.45, q.kant > 0 ? 2.5 : 2, voor?.v ?? Infinity)
          : voor
            ? Math.min(voor.v, p.v * 0.9)
            : q.kant > 0 && gat > 0 && gat < 34
              ? Math.max(p.v * 0.9, eigen)
              : p.v * 0.92;
      q.v += (wil - q.v) * Math.min(1, dt * 1.4);
      q.s += q.v * q.kant * dt;
      q.af += ((opzij ? (w.soort === 2 ? 1.5 : w.soort === 0 ? 1.05 : 1.35) : 0) - q.af) * Math.min(1, dt * 2.7);
      const baan = q.kant > 0 ? w.rij + q.af : w.tegen - q.af,
        h = Math.atan2(p.dx, p.dz) + (q.kant > 0 ? 0 : Math.PI);
      q.g.visible = true;
      q.g.position.set(p.x - p.dz * baan, 0.04, p.z + p.dx * baan);
      q.g.rotation.y = h;
    }
  };
}
export type { Wagen };
