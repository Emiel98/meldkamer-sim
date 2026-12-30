import { type Soortig, type Uitvoering } from '../../spel/uitvoering';
import * as T from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Rol } from '../../spel/eenheden';
import { autoKlaar, bouwAuto, laadAutos, mag } from './autos';

/* Voertuigen, getekend in code. De zijkant is één tekening met ramen, deuren en striping, op een carrosserie met een echt profiel.
   De striping is van onszelf; er staan geen logo's op. Een voertuig kijkt naar +z en staat met zijn wielen op nul. */
type G = CanvasRenderingContext2D;
type P = [z: number, y: number];
export type Model =
  | 'auto'
  | 'bestel'
  | 'politie'
  | 'bus'
  | 'ambulance'
  | 'suv'
  | 'motor'
  | 'spuit'
  | 'ladder'
  | 'kraan'
  | 'heli'
  | 'vracht'
  | 'stadsbus';
export interface Wagen {
  g: T.Group;
  /** draaien mee met de snelheid */ wielen: T.Object3D[];
  /** voorwielen sturen */ stuur: T.Object3D[];
  zwaai: T.MeshStandardMaterial[];
  /** plaatsen van de zwaailampen, voor de gloed */ lampen: T.Vector3[];
  l: number;
  b: number;
  h: number;
  /** ogen van de bestuurder */ oog: T.Vector3;
  rotor?: T.Object3D[];
}
const TINT = {
  rood: '#b5121b',
  geel: '#f0c010',
  wit: '#eef0f1',
  blauw: '#16459c',
  oranje: '#e2531a',
  groen: '#6f7f45',
};

/** Tijdens het tekenen: hier komt bij wat glimt (glas) en wat licht geeft (lampen). */
let glans: G | null = null,
  gloei: G | null = null;
interface Tekening {
  map: T.CanvasTexture;
  orm: T.CanvasTexture;
  licht?: T.CanvasTexture;
}
/** Aanzicht als plaatje, van `x0` naar rechts en vanaf de grond. `teken` werkt in meters. */
function aanzicht(x0: number, l: number, h: number, kl: string, teken: (g: G) => void, lampen = false): Tekening {
  const m = 512 / Math.max(1.6, h),
    W = Math.min(2048, Math.round(l * m)),
    doekje = (schaal: number, vul: string): [HTMLCanvasElement, G] => {
      const c = document.createElement('canvas');
      c.width = Math.round(W * schaal);
      c.height = Math.round(512 * schaal);
      const g = c.getContext('2d')!;
      g.scale(c.width / l, -c.height / h);
      g.translate(-x0, -h);
      g.fillStyle = vul;
      g.fillRect(x0, 0, l, h);
      return [c, g];
    };
  const [c, g] = doekje(1, kl),
    [o, og] = doekje(0.5, '#004c1e'),
    li = lampen ? doekje(0.5, '#000') : null;
  glans = og;
  gloei = li?.[1] ?? null;
  teken(g);
  glans = gloei = null;
  const tex = (q: HTMLCanvasElement, srgb: boolean): T.CanvasTexture => {
    const x = new T.CanvasTexture(q);
    if (srgb) x.colorSpace = T.SRGBColorSpace;
    x.anisotropy = 8;
    return x;
  };
  return { map: tex(c, true), orm: tex(o, false), licht: li ? tex(li[0], true) : undefined };
}
const pad = (g: G, p: P[]): void => {
  g.beginPath();
  p.forEach(([z, y], i) => (i ? g.lineTo(z, y) : g.moveTo(z, y)));
  g.closePath();
};
/** Een lamp: zichtbaar overdag, en hij geeft licht. */
const lamp = (g: G, p: P[], kl: string, licht: string): void => {
  g.fillStyle = kl;
  pad(g, p);
  g.fill();
  if (glans) {
    glans.fillStyle = '#001a28';
    pad(glans, p);
    glans.fill();
  }
  if (gloei) {
    gloei.fillStyle = licht;
    pad(gloei, p);
    gloei.fill();
  }
};
const vorm = (g: G, p: P[], kl: string | CanvasGradient): void => {
  g.fillStyle = kl;
  g.beginPath();
  p.forEach(([z, y], i) => (i ? g.lineTo(z, y) : g.moveTo(z, y)));
  g.closePath();
  g.fill();
};
const vak = (g: G, z: number, y: number, b: number, h: number, kl: string): void => {
  g.fillStyle = kl;
  g.fillRect(z, y, b, h);
};
const naad = (g: G, p: P[], d = 0.018, kl = '#0006'): void => {
  g.strokeStyle = kl;
  g.lineWidth = d;
  g.beginPath();
  p.forEach(([z, y], i) => (i ? g.lineTo(z, y) : g.moveTo(z, y)));
  g.stroke();
};
const glas = (g: G, p: P[]): void => {
  vorm(g, p, '#0b0f13');
  const ys = p.map((q) => q[1]),
    a = Math.min(...ys),
    b = Math.max(...ys),
    v = g.createLinearGradient(0, a, 0, b);
  v.addColorStop(0, '#1a2229');
  v.addColorStop(0.55, '#36434e');
  v.addColorStop(1, '#6d7f8c');
  g.save();
  g.beginPath();
  p.forEach(([z, y], i) => (i ? g.lineTo(z, y) : g.moveTo(z, y)));
  g.clip();
  g.fillStyle = v;
  g.fillRect(-9, a, 18, b - a);
  g.restore();
  naad(g, [...p, p[0]], 0.03, '#0a0c0e');
  if (glans) {
    glans.fillStyle = '#000d66';
    pad(glans, p);
    glans.fill();
  }
};
const tekst = (g: G, t: string, z: number, y: number, h: number, kl: string, spiegel = false): void => {
  g.save();
  g.translate(z, y);
  g.scale(spiegel ? -1 : 1, -1);
  g.font = `700 100px "IBM Plex Sans", sans-serif`;
  g.scale(h / 72, h / 72);
  g.fillStyle = kl;
  g.textAlign = 'center';
  g.fillText(t, 0, 0);
  g.restore();
};
/** Schuine strepen in twee kleuren, van onszelf. */
const strepen = (g: G, z0: number, z1: number, y: number, h: number, a: string, b: string, stap = 0.42): void => {
  g.save();
  g.beginPath();
  g.rect(z0, y, z1 - z0, h);
  g.clip();
  let n = 0;
  for (let z = z0 - h; z < z1 + h; z += stap) {
    vorm(
      g,
      [
        [z, y],
        [z + stap * 0.62, y],
        [z + stap * 0.62 + h * 0.9, y + h],
        [z + h * 0.9, y + h],
      ],
      n++ % 2 ? b : a,
    );
  }
  g.restore();
};
const kast = (g: G, z: number, r: number): void => {
  g.fillStyle = '#08090b';
  g.beginPath();
  g.arc(z, r * 0.98, r * 1.22, 0, 7);
  g.fill();
};

/** Hoeken van een profiel afronden. */
const rond = (p: P[]): P[] => {
  let l = p;
  for (let k = 0; k < 2; k++)
    l = l.flatMap(([z, y], i): P[] => {
      const [a, b] = l[(i + 1) % l.length],
        t = Math.min(k ? 0.24 : 0.2, (k ? 0.05 : 0.13) / (Math.hypot(a - z, b - y) || 1));
      return [
        [z + (a - z) * t, y + (b - y) * t],
        [a + (z - a) * t, b + (y - b) * t],
      ];
    });
  return l;
};
/** Carrosserie uit een profiel. `gordel` is waar de ramen beginnen; daarboven loopt hij naar binnen. */
function romp(
  p: P[],
  b: number,
  o: {
    gordel: number;
    top: number;
    in?: number;
    neus?: number;
    bol?: number;
    /** hoeveel dak en motorkap in het midden hoger zijn */ kroon?: number;
    /** hoeveel de voor- en achterkant bol staan */ boog?: number;
  },
): T.BufferGeometry {
  const s = new T.Shape();
  rond(p).forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
  s.closePath();
  const bol = o.bol ?? 0.07,
    zs = p.map((q) => q[0]),
    z0 = Math.min(...zs),
    z1 = Math.max(...zs),
    l = z1 - z0;
  const e = new T.ExtrudeGeometry(s, {
    depth: b - bol * 2,
    bevelEnabled: true,
    bevelThickness: bol,
    bevelSize: bol,
    bevelOffset: -bol,
    bevelSegments: 3,
    steps: 10,
  });
  e.translate(0, 0, -(b / 2 - bol));
  const q = e.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i < q.count; i++) {
    const z = q.getX(i),
      y = q.getY(i);
    let x = q.getZ(i);
    const k = Math.max(0, Math.min(1, (y - o.gordel) / (o.top - o.gordel))),
      v = Math.max(0, (Math.abs((z - (z0 + z1) / 2) / (l / 2)) - 0.72) / 0.28);
    x *= 1 - (o.in ?? 0.16) * k - (o.neus ?? 0.1) * v * v;
    const t = Math.min(1, Math.abs(x) / (b / 2)),
      kant = Math.max(0, (y - o.gordel * 0.62) / (o.top - o.gordel * 0.62));
    q.setXYZ(
      i,
      x,
      y + (o.kroon ?? 0.035) * (1 - t * t) * Math.min(1, kant * 2.2),
      z - (z - (z0 + z1) / 2) * (o.boog ?? 0.045) * t * t * v,
    );
  }
  // Diepte en lengte zijn omgewisseld, dus elke driehoek moet andersom om naar buiten te kijken.
  for (let i = 0; i < q.count; i += 3) {
    const [bx, by, bz, cx, cy, cz] = [
      q.getX(i + 1),
      q.getY(i + 1),
      q.getZ(i + 1),
      q.getX(i + 2),
      q.getY(i + 2),
      q.getZ(i + 2),
    ];
    q.setXYZ(i + 1, cx, cy, cz);
    q.setXYZ(i + 2, bx, by, bz);
  }
  const u = e.getAttribute('uv') as T.BufferAttribute;
  for (let i = 0; i < u.count; i++) u.setXY(i, (q.getZ(i) - z0) / l, q.getY(i) / o.top);
  const g = toCreasedNormals(e, 0.7);
  g.computeBoundingSphere();
  return g;
}
/** Een glasplaat tussen vier hoeken, met de buitenkant naar buiten. */
const plaat = (a: T.Vector3, b: T.Vector3, c: T.Vector3, d: T.Vector3): T.BufferGeometry => {
  const g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [a, b, c, a, c, d].flatMap((v) => v.toArray()),
      3,
    ),
  );
  g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
  g.computeVertexNormals();
  return g;
};
const ruitstof = (): T.MeshStandardMaterial =>
  new T.MeshStandardMaterial({
    color: '#1b242c',
    roughness: 0.06,
    metalness: 0.35,
    side: T.DoubleSide,
    envMapIntensity: 1.6,
  });

let bandG: T.BufferGeometry | null = null,
  velgG: T.BufferGeometry | null = null;
const band = new T.MeshStandardMaterial({ color: '#101113', roughness: 0.95 });
function wiel(w: Wagen, x: number, z: number, r: number, d: number, velg: string, stuurt = false): void {
  if (!bandG) {
    bandG = new T.LatheGeometry(
      [
        [0.62, -0.5],
        [0.94, -0.5],
        [1, -0.34],
        [1, 0.34],
        [0.94, 0.5],
        [0.62, 0.5],
      ].map(([a, b]) => new T.Vector2(a, b)),
      26,
    );
    bandG.rotateZ(Math.PI / 2);
    const l: T.BufferGeometry[] = [new T.CylinderGeometry(0.64, 0.64, 0.7, 20).toNonIndexed()],
      n = new T.CylinderGeometry(0.16, 0.2, 0.86, 10).toNonIndexed();
    l.push(n);
    for (let i = 0; i < 5; i++) {
      const s = new T.BoxGeometry(0.15, 0.82, 0.58).toNonIndexed();
      s.translate(0, 0, 0.36);
      s.rotateY((i / 5) * Math.PI * 2);
      l.push(s);
    }
    velgG = mergeGeometries(l);
    velgG!.rotateZ(Math.PI / 2);
  }
  const as = new T.Group(),
    rol = new T.Group(),
    a = new T.Mesh(bandG, band),
    b = new T.Mesh(velgG!, new T.MeshStandardMaterial({ color: velg, roughness: 0.4, metalness: 0.6 }));
  a.scale.set(d, r, r);
  b.scale.set(d, r, r);
  a.castShadow = true;
  rol.add(a, b);
  as.add(rol);
  as.position.set(x, r, z);
  w.g.add(as);
  w.wielen.push(rol);
  rol.userData.r = r;
  if (stuurt) w.stuur.push(as);
}
const doos = (
  w: Wagen,
  b: number,
  h: number,
  l: number,
  x: number,
  y: number,
  z: number,
  m: T.Material | string,
): T.Mesh => {
  const q = new T.Mesh(
    new T.BoxGeometry(b, h, l),
    typeof m === 'string' ? new T.MeshStandardMaterial({ color: m, roughness: 0.55 }) : m,
  );
  q.position.set(x, y, z);
  q.castShadow = true;
  w.g.add(q);
  return q;
};
/** Verlichting voor en achter: koplampen, achterlichten, nummerplaten. */
function lichten(
  w: Wagen,
  o: { voor: number; achter: number; y: number; ya?: number; b: number; breed?: number; hoog?: number },
): void {
  if (!o.breed) {
    doos(w, o.b * 0.46, 0.13, 0.05, 0, o.y - 0.02, o.voor - 0.01, '#14171a');
    doos(w, o.b * 0.9, 0.12, 0.08, 0, o.y - 0.4, o.voor - 0.06, '#1b1f23');
    doos(w, o.b * 0.9, 0.12, 0.08, 0, o.y - 0.4, o.achter + 0.07, '#1b1f23');
  }
  const wit = new T.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#fff4dd',
      emissiveIntensity: 1.7,
      roughness: 0.2,
    }),
    rood = new T.MeshStandardMaterial({
      color: '#a31018',
      emissive: '#ff1a1a',
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
    geel = new T.MeshStandardMaterial({ color: '#f3c300', roughness: 0.6 }),
    br = o.breed ?? 0.34,
    ho = o.hoog ?? 0.15;
  for (const s of [-1, 1]) {
    doos(w, br, ho, 0.06, s * (o.b / 2 - br / 2 - 0.1), o.y, o.voor, wit);
    doos(w, br * 0.7, ho * 1.4, 0.05, s * (o.b / 2 - br * 0.35 - 0.08), o.ya ?? o.y + 0.12, o.achter, rood);
  }
  doos(w, 0.52, 0.11, 0.03, 0, o.y - 0.24, o.voor + 0.02, geel);
  doos(w, 0.52, 0.11, 0.03, 0, (o.ya ?? o.y) - 0.3, o.achter - 0.02, geel);
}
const blauwStof = (w: Wagen): T.MeshStandardMaterial => {
  const m = new T.MeshStandardMaterial({
    color: '#1546c8',
    emissive: '#2f6bff',
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.88,
    roughness: 0.15,
  });
  w.zwaai.push(m);
  return m;
};
/** Lichtbalk met links en rechts een eigen ritme. */
function balk(w: Wagen, b: number, y: number, z: number): void {
  doos(w, b, 0.05, 0.3, 0, y, z, '#23272b');
  for (const s of [-1, 1]) {
    doos(w, b * 0.42, 0.13, 0.26, s * b * 0.27, y + 0.08, z, blauwStof(w));
    w.lampen.push(new T.Vector3(s * b * 0.28, y + 0.1, z));
  }
  doos(w, b * 0.1, 0.1, 0.24, 0, y + 0.07, z, '#d9dde0');
}
const flitsers = (w: Wagen, b: number, y: number, z: number): void => {
  for (const s of [-1, 1]) doos(w, 0.14, 0.06, 0.05, s * b, y, z, blauwStof(w));
};
const leeg = (l: number, b: number, h: number, oog: [number, number, number]): Wagen => ({
  g: new T.Group(),
  wielen: [],
  stuur: [],
  zwaai: [],
  lampen: [],
  l,
  b,
  h,
  oog: new T.Vector3(...oog),
});

interface Lijf {
  p: P[];
  b: number;
  top: number;
  gordel: number;
  kl: string;
  teken: (g: G, achterstevoren: boolean) => void;
  in?: number;
  neus?: number;
  bol?: number;
  kroon?: number;
  boog?: number;
  /** zoals je ertegenaan kijkt: nul is het midden */ voor?: (g: G) => void;
  achter?: (g: G) => void;
}
function lijf(w: Wagen, o: Lijf): T.Mesh {
  const zs = o.p.map((q) => q[0]),
    z0 = Math.min(...zs),
    l = Math.max(...zs) - z0,
    geo = romp(o.p, o.b, {
      gordel: o.gordel,
      top: o.top,
      in: o.in,
      neus: o.neus,
      bol: o.bol,
      kroon: o.kroon,
      boog: o.boog,
    }),
    maak = (sp: boolean): Tekening => aanzicht(z0, l, o.top, o.kl, (g) => o.teken(g, sp)),
    H = o.top + 0.06;
  // Links en rechts hebben elk een eigen tekening, zodat tekst aan beide kanten goed staat.
  const pos = geo.getAttribute('position') as T.BufferAttribute,
    nor = geo.getAttribute('normal') as T.BufferAttribute,
    uv = geo.getAttribute('uv') as T.BufferAttribute,
    deel: number[][] = [[], [], [], [], []];
  for (let i = 0; i < pos.count; i += 3) {
    const n = (nor.getX(i) + nor.getX(i + 1) + nor.getX(i + 2)) / 3,
      d = (nor.getZ(i) + nor.getZ(i + 1) + nor.getZ(i + 2)) / 3,
      k = n > 0.72 ? 0 : n < -0.72 ? 1 : o.voor && d > 0.3 ? 3 : o.achter && d < -0.3 ? 4 : 2;
    deel[k].push(i, i + 1, i + 2);
    if (k > 2)
      for (const q of [i, i + 1, i + 2]) uv.setXY(q, 0.5 + ((k === 3 ? 1 : -1) * pos.getX(q)) / o.b, pos.getY(q) / H);
  }
  const q = new T.BufferGeometry(),
    idx = deel.flat();
  q.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      idx.flatMap((i) => [pos.getX(i), pos.getY(i), pos.getZ(i)]),
      3,
    ),
  );
  q.setAttribute(
    'normal',
    new T.Float32BufferAttribute(
      idx.flatMap((i) => [nor.getX(i), nor.getY(i), nor.getZ(i)]),
      3,
    ),
  );
  q.setAttribute(
    'uv',
    new T.Float32BufferAttribute(
      idx.flatMap((i) => [uv.getX(i), uv.getY(i)]),
      2,
    ),
  );
  let b = 0;
  deel.forEach((d, i) => {
    q.addGroup(b, d.length, i);
    b += d.length;
  });
  const stof = (x: Tekening): T.MeshStandardMaterial =>
      new T.MeshStandardMaterial({
        map: x.map,
        roughnessMap: x.orm,
        metalnessMap: x.orm,
        roughness: 1,
        metalness: 1,
        envMapIntensity: 1.15,
        ...(x.licht ? { emissiveMap: x.licht, emissive: '#ffffff', emissiveIntensity: 1.5 } : {}),
      }),
    eind = (f?: (g: G) => void): T.Material => (f ? stof(aanzicht(-o.b / 2, o.b, H, o.kl, f, true)) : kaal),
    kaal = new T.MeshStandardMaterial({ color: o.kl, roughness: 0.3, metalness: 0.12, envMapIntensity: 1.15 });
  const m = new T.Mesh(q, [stof(maak(true)), stof(maak(false)), kaal, eind(o.voor), eind(o.achter)]);
  m.castShadow = m.receiveShadow = true;
  w.g.add(m);
  return m;
}
/** Voor- en achterruit, van dak naar motorkap. */
function ruiten(w: Wagen, b: number, voor: [P, P], achter?: [P, P], smal = 0.8): void {
  const m = ruitstof(),
    v = (x: number, [z, y]: P): T.Vector3 => new T.Vector3(x, y, z),
    o = b / 2 - 0.12,
    t = o * smal;
  for (const [l, d] of [[voor, 1], ...(achter ? [[achter, -1] as const] : [])] as const) {
    const [on, bo] = l as [P, P],
      k = 0.02 * d;
    const g = new T.Mesh(
      plaat(
        v(-o * d, [on[0] + k, on[1]]),
        v(o * d, [on[0] + k, on[1]]),
        v(t * d, [bo[0] + k, bo[1] + 0.02]),
        v(-t * d, [bo[0] + k, bo[1] + 0.02]),
      ),
      m,
    );
    w.g.add(g);
  }
}
const spiegels = (w: Wagen, b: number, y: number, z: number, h = 0.16): void => {
  for (const s of [-1, 1]) doos(w, 0.2, h, 0.09, s * (b / 2 + 0.08), y, z, '#15181b');
};

const AUTO: P[] = [
  [-2.2, 0.34],
  [-2.24, 0.62],
  [-2.16, 0.92],
  [-1.98, 1],
  [-1.42, 1.38],
  [-1, 1.47],
  [0.05, 1.47],
  [0.45, 1.41],
  [1.2, 0.98],
  [1.98, 0.84],
  [2.2, 0.66],
  [2.22, 0.36],
  [2.05, 0.2],
  [-2.06, 0.2],
];
const WAGON: P[] = [
  [-2.42, 0.34],
  [-2.46, 0.7],
  [-2.42, 1.02],
  [-2.12, 1.55],
  [-1.9, 1.62],
  [0.1, 1.64],
  [0.5, 1.57],
  [1.42, 1.06],
  [2.24, 0.9],
  [2.44, 0.7],
  [2.46, 0.38],
  [2.28, 0.2],
  [-2.28, 0.2],
];
const SUV: P[] = [
  [-2.32, 0.42],
  [-2.36, 0.8],
  [-2.3, 1.12],
  [-2.06, 1.68],
  [-1.84, 1.76],
  [0.15, 1.78],
  [0.55, 1.7],
  [1.32, 1.18],
  [2.14, 1.04],
  [2.34, 0.82],
  [2.36, 0.46],
  [2.18, 0.26],
  [-2.18, 0.26],
];
const BUS: P[] = [
  [-2.62, 0.42],
  [-2.66, 1.1],
  [-2.58, 1.88],
  [-2.42, 1.98],
  [0.9, 1.98],
  [1.28, 1.9],
  [1.98, 1.18],
  [2.5, 1.02],
  [2.64, 0.78],
  [2.64, 0.42],
  [2.5, 0.24],
  [-2.5, 0.24],
];
const ZIEKEN: P[] = [
  [-3.02, 0.42],
  [-3.06, 1.2],
  [-3, 2.42],
  [-2.84, 2.56],
  [0.9, 2.58],
  [1.3, 2.42],
  [1.78, 1.72],
  [2.12, 1.2],
  [2.78, 1.02],
  [3, 0.78],
  [3.02, 0.44],
  [2.86, 0.26],
  [-2.88, 0.26],
];
/* ---------- Voor- en achterkant, zoals je ertegenaan kijkt ---------- */
interface Kop {
  b: number;
  /** hoogte van de lampen */ y: number;
  /** ruit: onder, boven, halve breedte onder en boven */ ruit?: [number, number, number, number];
  streep?: [string, string];
  tekst?: string;
  inkt?: string;
  dicht?: boolean;
  hoog?: number;
}
const beide = (f: (s: 1 | -1) => void): void => {
    f(1);
    f(-1);
  },
  sp = (s: number, p: P[]): P[] => p.map(([x, y]) => [x * s, y]);
const kenteken = (g: G, y: number): void => {
  vak(g, -0.27, y - 0.06, 0.54, 0.12, '#17191b');
  vak(g, -0.26, y - 0.052, 0.52, 0.104, '#f2c200');
  vak(g, -0.26, y - 0.052, 0.045, 0.104, '#1d3f94');
  tekst(g, 'MK-01-NL', 0.02, y - 0.032, 0.066, '#16181a');
};
function achterop(g: G, o: Kop): void {
  const h = o.b / 2,
    y = o.y;
  if (o.streep) {
    strepen(g, -h, 0, y - 0.24, 0.72, o.streep[0], o.streep[1], 0.24);
    g.save();
    g.scale(-1, 1);
    strepen(g, -h, 0, y - 0.24, 0.72, o.streep[0], o.streep[1], 0.24);
    g.restore();
    vak(g, -0.42, y - 0.25, 0.84, 0.36, o.inkt === TINT.wit ? TINT.rood : TINT.wit);
  }
  if (o.ruit)
    glas(g, [
      [-o.ruit[2], o.ruit[0]],
      [o.ruit[2], o.ruit[0]],
      [o.ruit[3], o.ruit[1]],
      [-o.ruit[3], o.ruit[1]],
    ]);
  if (o.dicht) {
    naad(
      g,
      [
        [0, 0.5],
        [0, 9],
      ],
      0.02,
    );
    beide((s) => vak(g, s * 0.12 - 0.02, y + 0.1, 0.04, 0.26, '#2a2e31'));
  }
  naad(
    g,
    [
      [-h + 0.12, y - 0.3],
      [h - 0.12, y - 0.3],
    ],
    0.015,
  );
  beide((s) => {
    naad(
      g,
      sp(s, [
        [h - 0.16, y - 0.28],
        [h - 0.1, y + 0.14],
      ]),
      0.014,
    );
    const d = o.hoog ?? 0.17;
    lamp(
      g,
      sp(
        s,
        o.dicht
          ? [
              [h, y - 0.02],
              [h - 0.17, y - 0.02],
              [h - 0.17, y + d * 1.9],
              [h, y + d * 1.9],
            ]
          : [
              [h, y - 0.05],
              [h - 0.42, y - 0.02],
              [h - 0.36, y + d * 0.45],
              [h - 0.16, y + d * 0.6],
              [h - 0.13, y + d],
              [h, y + d],
            ],
      ),
      '#7d0d14',
      '#ff1414',
    );
    lamp(
      g,
      sp(
        s,
        o.dicht
          ? [
              [h - 0.01, y - 0.01],
              [h - 0.16, y - 0.01],
              [h - 0.16, y + 0.09],
              [h - 0.01, y + 0.09],
            ]
          : [
              [h - 0.2, y],
              [h - 0.38, y + 0.005],
              [h - 0.35, y + 0.05],
              [h - 0.2, y + 0.06],
            ],
      ),
      '#d9d4d0',
      '#332c28',
    );
  });
  vak(g, -h, 0, o.b, y - 0.4, '#1a1d20');
  naad(
    g,
    [
      [-h, y - 0.4],
      [h, y - 0.4],
    ],
    0.02,
    '#0009',
  );
  beide((s) => {
    lamp(
      g,
      sp(s, [
        [h - 0.08, y - 0.5],
        [h - 0.34, y - 0.5],
        [h - 0.34, y - 0.46],
        [h - 0.08, y - 0.46],
      ]),
      '#8a1016',
      '#300',
    );
  });
  kenteken(g, y - 0.16);
  if (!o.dicht) vak(g, 0.42, 0.22, 0.14, 0.05, '#8d9398');
  if (o.tekst) tekst(g, o.tekst, 0, y - 0.04, o.dicht ? 0.17 : 0.13, o.inkt ?? TINT.blauw);
}
function voorop(g: G, o: Kop): void {
  const h = o.b / 2,
    y = o.y;
  if (o.ruit) {
    glas(g, [
      [-o.ruit[2], o.ruit[0]],
      [o.ruit[2], o.ruit[0]],
      [o.ruit[3], o.ruit[1]],
      [-o.ruit[3], o.ruit[1]],
    ]);
    naad(
      g,
      [
        [-o.ruit[2] * 0.9, o.ruit[0] + 0.02],
        [-0.02, o.ruit[0] + 0.09],
      ],
      0.02,
      '#050607',
    );
    naad(
      g,
      [
        [0.04, o.ruit[0] + 0.02],
        [o.ruit[2] * 0.84, o.ruit[0] + 0.1],
      ],
      0.02,
      '#050607',
    );
  }
  if (o.streep) {
    vak(g, -h, y - 0.16, o.b, 0.05, o.streep[0]);
  }
  naad(
    g,
    [
      [-h + 0.1, y + 0.14],
      [h - 0.1, y + 0.14],
    ],
    0.016,
  );
  vorm(
    g,
    [
      [-0.5, y + 0.07],
      [0.5, y + 0.07],
      [0.44, y - 0.12],
      [-0.44, y - 0.12],
    ],
    '#0e1113',
  );
  for (let q = -0.1; q < 0.06; q += 0.035)
    naad(
      g,
      [
        [-0.47, y + q],
        [0.47, y + q],
      ],
      0.008,
      '#4d555b',
    );
  g.fillStyle = '#c9ced2';
  g.beginPath();
  g.arc(0, y - 0.02, 0.045, 0, 7);
  g.fill();
  beide((s) => {
    vorm(
      g,
      sp(s, [
        [h, y + 0.13],
        [h - 0.44, y + 0.07],
        [h - 0.42, y - 0.08],
        [h, y - 0.05],
      ]),
      '#20262b',
    );
    lamp(
      g,
      sp(s, [
        [h - 0.03, y + 0.1],
        [h - 0.2, y + 0.07],
        [h - 0.2, y - 0.03],
        [h - 0.03, y - 0.02],
      ]),
      '#f4f7fa',
      '#fff1d6',
    );
    lamp(
      g,
      sp(s, [
        [h - 0.23, y + 0.06],
        [h - 0.41, y + 0.04],
        [h - 0.4, y - 0.04],
        [h - 0.23, y - 0.035],
      ]),
      '#dfe6ec',
      '#fff1d6',
    );
    vorm(
      g,
      sp(s, [
        [h - 0.06, y - 0.34],
        [h - 0.34, y - 0.32],
        [h - 0.34, y - 0.2],
        [h - 0.06, y - 0.2],
      ]),
      '#14171a',
    );
    lamp(
      g,
      sp(s, [
        [h - 0.12, y - 0.3],
        [h - 0.24, y - 0.3],
        [h - 0.24, y - 0.24],
        [h - 0.12, y - 0.24],
      ]),
      '#e9edf0',
      '#665f50',
    );
  });
  vorm(
    g,
    [
      [-0.52, y - 0.2],
      [0.52, y - 0.2],
      [0.44, y - 0.36],
      [-0.44, y - 0.36],
    ],
    '#121517',
  );
  vak(g, -h, 0, o.b, Math.max(0.1, y - 0.42), '#1a1d20');
  kenteken(g, y - 0.19);
  if (o.tekst) tekst(g, o.tekst, 0, y + 0.19, 0.12, o.inkt ?? TINT.blauw);
}
const autoramen = (g: G, p: P[][], naden: P[][], knop: P[]): void => {
  p.forEach((q) => glas(g, q));
  naden.forEach((q) => naad(g, q));
  knop.forEach(([z, y]) => vak(g, z, y, 0.17, 0.035, '#0009'));
};
const deurAuto = (g: G): void =>
  autoramen(
    g,
    [
      [
        [-1.38, 1.02],
        [-1.12, 1.33],
        [-0.62, 1.38],
        [-0.6, 1.02],
      ],
      [
        [-0.5, 1.02],
        [-0.52, 1.38],
        [0.02, 1.38],
        [0.84, 1.02],
      ],
    ],
    [
      [
        [-0.55, 1.42],
        [-0.55, 0.3],
      ],
      [
        [-1.28, 1],
        [-1.02, 0.62],
        [-0.98, 0.3],
      ],
      [
        [0.86, 1],
        [0.78, 0.3],
      ],
      [
        [-2.1, 0.5],
        [2.1, 0.5],
      ],
    ],
    [
      [-0.86, 0.9],
      [0.0, 0.9],
    ],
  );
const deurWagon = (g: G): void =>
  autoramen(
    g,
    [
      [
        [-2.16, 1.1],
        [-1.98, 1.46],
        [-1.5, 1.52],
        [-1.5, 1.1],
      ],
      [
        [-1.4, 1.1],
        [-1.4, 1.52],
        [-0.62, 1.54],
        [-0.6, 1.1],
      ],
      [
        [-0.5, 1.1],
        [-0.5, 1.54],
        [0.1, 1.53],
        [1.02, 1.1],
      ],
    ],
    [
      [
        [-0.55, 1.58],
        [-0.55, 0.3],
      ],
      [
        [-1.46, 1.1],
        [-1.2, 0.7],
        [-1.14, 0.3],
      ],
      [
        [1.02, 1.08],
        [0.94, 0.3],
      ],
    ],
    [
      [-1.06, 0.97],
      [0, 0.97],
    ],
  );
const deurSuv = (g: G): void =>
  autoramen(
    g,
    [
      [
        [-2.08, 1.22],
        [-1.92, 1.6],
        [-1.46, 1.66],
        [-1.46, 1.22],
      ],
      [
        [-1.36, 1.22],
        [-1.36, 1.66],
        [-0.58, 1.68],
        [-0.56, 1.22],
      ],
      [
        [-0.46, 1.22],
        [-0.46, 1.68],
        [0.14, 1.67],
        [0.98, 1.22],
      ],
    ],
    [
      [
        [-0.51, 1.72],
        [-0.51, 0.36],
      ],
      [
        [-1.42, 1.22],
        [-1.16, 0.8],
        [-1.1, 0.36],
      ],
      [
        [0.98, 1.2],
        [0.9, 0.36],
      ],
    ],
    [
      [-1.02, 1.08],
      [0.04, 1.08],
    ],
  );

/** Alleen de vorm en de kleur van een gewone auto, om er veel tegelijk van te tekenen. */
const KLEUREN = ['#2a2e33', '#8d949a', '#d7dadc', '#3b4f6b', '#7a1f22', '#4d5a4d', '#b9b2a4', '#1d2a3f', '#5f6368'];
export function maakWagen(
  m: Model,
  o: { nr?: string; kleur?: string; /** van ver gezien: weinig driehoeken */ ver?: boolean } = {},
): Wagen {
  if (autoKlaar(m, o.ver)) return bouwAuto(m, o);
  const nr = o.nr ?? '';
  if (m === 'auto' || m === 'bestel') {
    const kl = o.kleur ?? KLEUREN[1];
    if (m === 'bestel') {
      const w = leeg(5.3, 1.95, 2, [0.4, 1.5, 1]);
      lijf(w, {
        p: BUS,
        b: 1.95,
        top: 2,
        gordel: 1.2,
        kl,
        in: 0.1,
        voor: (g) => voorop(g, { b: 1.85, y: 0.8, ruit: [1.22, 1.86, 0.84, 0.76] }),
        achter: (g) => achterop(g, { b: 1.9, y: 0.9, dicht: true }),
        teken: (g) => {
          for (const z of [-1.7, 1.72]) kast(g, z, 0.34);
          glas(g, [
            [0.62, 1.22],
            [0.62, 1.78],
            [1.16, 1.78],
            [1.8, 1.22],
          ]);
          naad(g, [
            [0.55, 1.9],
            [0.55, 0.36],
          ]);
          naad(g, [
            [-1, 1.9],
            [-1, 0.36],
          ]);
          naad(
            g,
            [
              [-2.5, 0.72],
              [2.5, 0.72],
            ],
            0.03,
          );
        },
      });
      for (const s of [-1, 1]) for (const z of [-1.7, 1.72]) wiel(w, s * 0.84, z, 0.34, 0.24, '#9aa0a5', z > 0);
      spiegels(w, 1.9, 1.24, 1.62, 0.24);
      return w;
    }
    const w = leeg(4.45, 1.8, 1.48, [0.36, 1.12, 0]);
    lijf(w, {
      p: AUTO,
      b: 1.8,
      top: 1.48,
      gordel: 0.98,
      kl,
      in: 0.24,
      voor: (g) => voorop(g, { b: 1.72, y: 0.66, ruit: [1.01, 1.4, 0.72, 0.6] }),
      achter: (g) => achterop(g, { b: 1.72, y: 0.76, ruit: [1.02, 1.36, 0.68, 0.58] }),
      teken: (g) => {
        for (const z of [-1.36, 1.38]) kast(g, z, 0.32);
        deurAuto(g);
      },
    });
    for (const s of [-1, 1]) for (const z of [-1.36, 1.38]) wiel(w, s * 0.79, z, 0.32, 0.21, '#aeb4b9', z > 0);
    spiegels(w, 1.78, 1, 0.92);
    return w;
  }
  if (m === 'politie') {
    const w = leeg(4.92, 1.88, 1.66, [0.38, 1.24, 0.05]);
    lijf(w, {
      p: WAGON,
      b: 1.88,
      top: 1.66,
      gordel: 1.06,
      kl: TINT.wit,
      in: 0.22,
      voor: (g) => voorop(g, { b: 1.8, y: 0.74, ruit: [1.09, 1.56, 0.76, 0.64], streep: [TINT.blauw, TINT.oranje] }),
      achter: (g) =>
        achterop(g, {
          b: 1.82,
          y: 0.88,
          ruit: [1.13, 1.52, 0.72, 0.62],
          streep: [TINT.blauw, TINT.oranje],
          tekst: 'POLITIE',
        }),
      teken: (g, sp) => {
        strepen(g, -2.5, 2.5, 0.56, 0.32, TINT.blauw, TINT.oranje, 0.5);
        vak(g, -2.5, 0.52, 5, 0.04, TINT.blauw);
        vak(g, -2.5, 0.88, 5, 0.03, TINT.blauw);
        for (const z of [-1.52, 1.52]) kast(g, z, 0.34);
        deurWagon(g);
        vak(g, -0.95, 0.6, 1.6, 0.24, TINT.wit);
        tekst(g, 'POLITIE', -0.15, 0.64, 0.17, TINT.blauw, sp);
        tekst(g, nr, -1.92, 0.93, 0.1, '#1b2a44', sp);
      },
    });
    for (const s of [-1, 1]) for (const z of [-1.52, 1.52]) wiel(w, s * 0.83, z, 0.34, 0.23, '#b9bec3', z > 0);
    spiegels(w, 1.86, 1.1, 1.08);
    balk(w, 1.24, 1.67, -0.35);
    flitsers(w, 0.42, 0.6, 2.48);
    const k = doos(
      w,
      1.2,
      0.01,
      0.62,
      0,
      1.655,
      -1.2,
      new T.MeshStandardMaterial({ map: dakletters(nr, TINT.wit, '#1b2a44'), roughness: 0.5 }),
    );
    k.castShadow = false;
    return w;
  }
  if (m === 'suv') {
    const kl = o.kleur ?? TINT.geel,
      rood = kl === TINT.rood,
      w = leeg(4.72, 1.92, 1.8, [0.38, 1.36, 0.1]);
    lijf(w, {
      p: SUV,
      b: 1.92,
      top: 1.8,
      gordel: 1.18,
      kl,
      in: 0.2,
      voor: (g) => voorop(g, { b: 1.84, y: 0.88, ruit: [1.22, 1.7, 0.78, 0.67] }),
      achter: (g) =>
        achterop(g, {
          b: 1.86,
          y: 1,
          ruit: [1.24, 1.66, 0.74, 0.64],
          streep: rood ? [TINT.wit, TINT.rood] : [TINT.blauw, TINT.oranje],
          tekst: rood ? 'BRANDWEER' : 'AMBULANCE',
          inkt: rood ? TINT.wit : TINT.blauw,
        }),
      teken: (g, sp) => {
        strepen(g, -2.4, 2.4, 0.64, 0.3, rood ? TINT.wit : TINT.blauw, rood ? '#d9dde0' : TINT.oranje, 0.5);
        for (const z of [-1.44, 1.46]) kast(g, z, 0.38);
        deurSuv(g);
        vak(g, -1, 0.67, 1.7, 0.24, kl);
        tekst(g, rood ? 'BRANDWEER' : 'AMBULANCE', -0.15, 0.72, 0.16, rood ? TINT.wit : TINT.blauw, sp);
      },
    });
    for (const s of [-1, 1]) for (const z of [-1.44, 1.46]) wiel(w, s * 0.85, z, 0.38, 0.25, '#b9bec3', z > 0);
    spiegels(w, 1.9, 1.24, 1);
    balk(w, 1.24, 1.81, -0.3);
    flitsers(w, 0.42, 0.7, 2.38);
    return w;
  }
  if (m === 'ambulance' || m === 'bus') {
    const am = m === 'ambulance',
      kl = o.kleur ?? (am ? TINT.geel : TINT.wit),
      w = leeg(6.08, 2.06, 2.6, [0.42, 1.66, 1.2]);
    lijf(w, {
      p: ZIEKEN,
      b: 2.06,
      top: 2.6,
      gordel: 1.3,
      kl,
      in: 0.07,
      neus: 0.12,
      kroon: 0.05,
      boog: 0.02,
      voor: (g) => voorop(g, { b: 1.94, y: 0.86, ruit: [1.3, 2.34, 0.9, 0.82], streep: [TINT.blauw, TINT.oranje] }),
      achter: (g) =>
        achterop(g, {
          b: 1.98,
          y: 1.1,
          dicht: true,
          hoog: 0.2,
          streep: [TINT.blauw, TINT.oranje],
          ruit: [1.72, 2.24, 0.74, 0.7],
          tekst: am ? 'AMBULANCE' : 'POLITIE',
        }),
      teken: (g, sp) => {
        if (am) {
          strepen(g, -3.1, 3.1, 0.92, 0.3, TINT.blauw, TINT.oranje, 0.56);
          vak(g, -3.1, 0.86, 6.2, 0.05, TINT.blauw);
          vak(g, -3.1, 1.23, 6.2, 0.035, TINT.oranje);
          vak(g, -3.1, 2.3, 4.2, 0.08, TINT.blauw);
        } else {
          strepen(g, -3.1, 3.1, 0.8, 0.34, TINT.blauw, TINT.oranje, 0.56);
        }
        for (const z of [-1.86, 1.92]) kast(g, z, 0.38);
        glas(g, [
          [0.66, 1.36],
          [0.66, 2.02],
          [1.26, 2.02],
          [1.86, 1.36],
        ]);
        glas(
          g,
          am
            ? [
                [-1.1, 1.52],
                [-1.1, 2.06],
                [-0.2, 2.06],
                [-0.2, 1.52],
              ]
            : [
                [-2.5, 1.4],
                [-2.5, 2.04],
                [0.4, 2.04],
                [0.4, 1.4],
              ],
        );
        naad(g, [
          [0.58, 2.4],
          [0.58, 0.4],
        ]);
        naad(g, [
          [-1.3, 2.4],
          [-1.3, 0.4],
        ]);
        naad(
          g,
          [
            [-1.3, 1.3],
            [0.58, 1.3],
          ],
          0.012,
        );
        vak(g, 0.36, 1.16, 0.16, 0.05, '#0008');
        if (am) tekst(g, 'AMBULANCE', -1.05, 2.13, 0.15, TINT.blauw, sp);
        else {
          vak(g, -1.62, 0.8, 1.24, 0.34, kl);
          tekst(g, 'POLITIE', -1, 0.89, 0.22, TINT.blauw, sp);
        }
        tekst(g, nr, -2.4, 1.42, 0.14, '#1b2a44', sp);
      },
    });
    for (const s of [-1, 1]) for (const z of [-1.86, 1.92]) wiel(w, s * 0.88, z, 0.38, 0.26, '#a4aab0', z > 0);
    spiegels(w, 2.04, 1.5, 1.72, 0.3);
    balk(w, 1.6, 2.6, 0.7);
    balk(w, 1.5, 2.6, -2.7);
    flitsers(w, 0.46, 0.72, 3.05);
    if (am) {
      doos(w, 0.7, 0.22, 0.9, 0, 2.66, -1, '#e7e9ea');
    }
    return w;
  }
  if (m === 'motor') {
    const w = leeg(2.2, 0.8, 1.5, [0, 1.6, -0.1]),
      los = !!o.kleur,
      kl = o.kleur ?? TINT.geel,
      p: P[] = [
        [-1, 0.62],
        [-1.02, 0.86],
        [-0.3, 0.86],
        [0.1, 1.02],
        [0.55, 1.05],
        [0.86, 0.78],
        [0.5, 0.4],
        [-0.3, 0.34],
      ];
    lijf(w, {
      p,
      b: 0.42,
      top: 1.06,
      gordel: 0.8,
      kl,
      in: 0.3,
      bol: 0.08,
      teken: (g) => {
        if (!los) strepen(g, -1.1, 1, 0.5, 0.18, TINT.blauw, TINT.oranje, 0.3);
        vak(g, -1.05, 0.82, 0.9, 0.1, '#15181b');
      },
    });
    for (const z of [-0.78, 0.82]) wiel(w, 0, z, 0.33, 0.17, '#33383d', z > 0);
    if (!los) for (const s of [-1, 1]) doos(w, 0.24, 0.36, 0.5, s * 0.34, 0.78, -0.72, kl);
    doos(w, 0.7, 0.05, 0.06, 0, 1.12, 0.42, '#15181b');
    const r = new T.Mesh(
      plaat(
        new T.Vector3(-0.24, 1.02, 0.74),
        new T.Vector3(0.24, 1.02, 0.74),
        new T.Vector3(0.18, 1.38, 0.5),
        new T.Vector3(-0.18, 1.38, 0.5),
      ),
      ruitstof(),
    );
    w.g.add(r);
    doos(
      w,
      0.26,
      0.14,
      0.06,
      0,
      0.86,
      0.86,
      new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff4dd', emissiveIntensity: 2 }),
    );
    if (los) return w;
    doos(w, 0.05, 0.4, 0.05, 0, 1.1, -0.98, '#23272b');
    doos(w, 0.14, 0.14, 0.14, 0, 1.36, -0.98, blauwStof(w));
    w.lampen.push(new T.Vector3(0, 1.36, -0.98));
    flitsers(w, 0.2, 0.96, 0.86);
    const j = '#e8d21a',
      jas = doos(w, 0.46, 0.6, 0.28, 0, 1.24, -0.18, j);
    jas.rotation.x = 0.18;
    const hoofd = new T.Mesh(
      new T.SphereGeometry(0.16, 16, 12),
      new T.MeshStandardMaterial({ color: '#f2f3f4', roughness: 0.25 }),
    );
    hoofd.position.set(0, 1.68, -0.08);
    hoofd.castShadow = true;
    w.g.add(hoofd);
    doos(w, 0.22, 0.09, 0.06, 0, 1.69, 0.06, '#0d1216');
    for (const s of [-1, 1]) {
      const a = doos(w, 0.12, 0.12, 0.6, s * 0.27, 1.26, 0.1, j);
      a.rotation.x = 0.32;
      const b = doos(w, 0.15, 0.15, 0.56, s * 0.24, 0.82, 0.02, '#1b2330');
      b.rotation.x = 0.35;
      const c = doos(w, 0.13, 0.5, 0.14, s * 0.25, 0.5, 0.18, '#14181c');
      c.rotation.x = -0.3;
    }
    return w;
  }
  if (m === 'stadsbus') {
    const w = leeg(11.6, 2.5, 3.05, [0.7, 1.9, 5]),
      kl = o.kleur ?? '#3a7d44',
      p: P[] = [
        [-5.7, 0.34],
        [-5.78, 1.2],
        [-5.7, 2.9],
        [-5.5, 3.02],
        [5.5, 3.02],
        [5.72, 2.8],
        [5.8, 1.1],
        [5.76, 0.34],
      ];
    lijf(w, {
      p,
      b: 2.5,
      top: 3.05,
      gordel: 1.2,
      kl,
      in: 0.02,
      neus: 0.03,
      bol: 0.12,
      voor: (g) => {
        glas(g, [
          [-1.1, 1.1],
          [1.1, 1.1],
          [1.08, 2.5],
          [-1.08, 2.5],
        ]);
        vak(g, -0.9, 2.56, 1.8, 0.3, '#0b0e10');
        for (const s of [-1, 1])
          lamp(
            g,
            sp(s, [
              [1.1, 0.72],
              [0.75, 0.72],
              [0.75, 0.88],
              [1.1, 0.88],
            ]),
            '#f4f7fa',
            '#fff1d6',
          );
        kenteken(g, 0.6);
      },
      achter: (g) => {
        glas(g, [
          [-0.9, 1.7],
          [0.9, 1.7],
          [0.9, 2.5],
          [-0.9, 2.5],
        ]);
        vak(g, -0.8, 0.7, 1.6, 0.7, '#0003');
        for (const s of [-1, 1])
          lamp(
            g,
            sp(s, [
              [1.15, 0.8],
              [1, 0.8],
              [1, 1.4],
              [1.15, 1.4],
            ]),
            '#7d0d14',
            '#ff1414',
          );
        kenteken(g, 0.58);
      },
      teken: (g) => {
        vak(g, -6, 1.05, 12, 0.12, '#f2f4f3');
        for (const z of [-3.1, 3.2]) kast(g, z, 0.5);
        for (let i = 0; i < 7; i++)
          glas(g, [
            [-5.4 + i * 1.5, 1.36],
            [-4.02 + i * 1.5, 1.36],
            [-4.02 + i * 1.5, 2.56],
            [-5.4 + i * 1.5, 2.56],
          ]);
        for (const z of [-0.9, 4.2]) {
          glas(g, [
            [z, 0.5],
            [z + 1.1, 0.5],
            [z + 1.1, 2.56],
            [z, 2.56],
          ]);
          naad(
            g,
            [
              [z + 0.55, 0.45],
              [z + 0.55, 2.56],
            ],
            0.05,
            '#0a0c0e',
          );
        }
      },
    });
    for (const s of [-1, 1]) for (const z of [-3.1, 3.2]) wiel(w, s * 1.06, z, 0.5, 0.3, '#9aa0a5', z > 0);
    spiegels(w, 2.5, 2.3, 5.75, 0.4);
    return w;
  }
  if (m === 'heli') {
    const w = leeg(12, 11, 3.6, [0.4, 1.9, 3]),
      kl = TINT.geel,
      stof = new T.MeshStandardMaterial({ color: kl, roughness: 0.3 }),
      a = new T.Mesh(new T.SphereGeometry(1, 28, 18), stof);
    a.scale.set(0.95, 1.05, 2.7);
    a.position.set(0, 1.75, 1);
    a.castShadow = true;
    w.g.add(a);
    const kap = new T.Mesh(new T.SphereGeometry(1.01, 28, 14, 0, Math.PI * 2, 0.62, 1.2), ruitstof());
    kap.rotation.x = Math.PI / 2;
    kap.scale.set(0.985, 2.79, 1.085);
    kap.position.copy(a.position);
    w.g.add(kap);
    const s = new T.Mesh(new T.CylinderGeometry(0.12, 0.42, 5.2, 14), stof);
    s.rotation.x = -Math.PI / 2;
    s.position.set(0, 2.15, -3.9);
    s.castShadow = true;
    w.g.add(s);
    doos(w, 0.1, 1.5, 0.8, 0, 2.9, -6.3, kl);
    doos(w, 2, 0.06, 0.45, 0, 2.2, -5.6, '#c9301c');
    doos(w, 0.5, 0.5, 1.9, 0, 2.85, 0.5, '#c9301c');
    doos(w, 1.92, 0.2, 2.4, 0, 1.4, 0.3, TINT.blauw);
    for (const q of [-1, 1]) {
      doos(w, 0.09, 0.09, 3.6, q * 1.1, 0.1, 0.8, '#3a4046');
      for (const z of [-0.4, 1.9]) doos(w, 0.07, 0.75, 0.07, q * 0.95, 0.45, z, '#3a4046');
    }
    const r = new T.Group();
    for (let i = 0; i < 4; i++) {
      const b = new T.Mesh(
        new T.BoxGeometry(0.28, 0.04, 5.2),
        new T.MeshStandardMaterial({ color: '#23272b', transparent: true, opacity: 0.75 }),
      );
      b.position.z = 2.6;
      const h = new T.Group();
      h.rotation.y = (i * Math.PI) / 2;
      h.add(b);
      r.add(h);
    }
    r.position.set(0, 3.3, 0.6);
    w.g.add(r);
    const st = new T.Group();
    for (let i = 0; i < 2; i++) {
      const b = new T.Mesh(new T.BoxGeometry(0.03, 1.7, 0.14), new T.MeshStandardMaterial({ color: '#23272b' }));
      b.rotation.x = (i * Math.PI) / 2;
      st.add(b);
    }
    st.position.set(0.16, 2.95, -6.4);
    w.g.add(st);
    w.rotor = [r, st];
    doos(w, 0.16, 0.12, 0.16, 0, 0.72, 0.5, blauwStof(w));
    w.lampen.push(new T.Vector3(0, 0.7, 0.5));
    return w;
  }
  /* Vrachtwagens van de brandweer, en gewone vrachtwagens. */
  const brand = m !== 'vracht',
    kl = o.kleur ?? (brand ? TINT.rood : '#e6e8ea'),
    w = leeg(m === 'ladder' ? 9.4 : 8.2, 2.5, 3.2, [0.6, 2.1, 3]),
    dub = m === 'spuit',
    zc = dub ? 1.2 : 2.15,
    v: P[] = [
      [zc, 0.62],
      [zc, 2.96],
      [zc + 0.12, 3.06],
      [3.7, 3.06],
      [3.92, 2.92],
      [4.06, 1.72],
      [4.12, 1.02],
      [4.1, 0.62],
    ];
  lijf(w, {
    p: v,
    b: 2.5,
    top: 3.08,
    gordel: 1.7,
    kl,
    in: 0.04,
    neus: 0.02,
    bol: 0.1,
    teken: (g, sp) => {
      if (brand) {
        vak(g, 0, 1.16, 5, 0.34, TINT.wit);
        strepen(g, 0, 5, 1.2, 0.26, TINT.wit, TINT.rood, 0.5);
      }
      kast(g, 3.1, 0.52);
      glas(g, [
        [2.9, 1.82],
        [2.9, 2.68],
        [3.68, 2.68],
        [3.9, 1.82],
      ]);
      if (dub)
        glas(g, [
          [1.5, 1.82],
          [1.5, 2.68],
          [2.6, 2.68],
          [2.6, 1.82],
        ]);
      naad(
        g,
        [
          [2.74, 2.9],
          [2.74, 0.8],
        ],
        0.03,
      );
      naad(
        g,
        [
          [3.96, 1.74],
          [2.74, 1.74],
        ],
        0.012,
      );
      if (dub)
        naad(
          g,
          [
            [1.4, 2.9],
            [1.4, 0.8],
          ],
          0.03,
        );
      vak(g, 2.84, 1.6, 0.2, 0.05, '#0009');
      if (dub && nr) tekst(g, nr, 2.05, 2.74, 0.16, TINT.wit, sp);
    },
  });
  ruiten(
    w,
    2.42,
    [
      [4.08, 1.74],
      [3.95, 2.82],
    ],
    undefined,
    0.98,
  );
  doos(w, 2.3, 0.34, 0.1, 0, 0.62, 4.12, '#23272b');
  doos(w, 1.5, 0.3, 0.06, 0, 1.2, 4.14, '#1a1d20');
  lichten(w, { voor: 4.17, achter: -4.1, y: 0.8, ya: 0.92, b: 2.4, breed: 0.42, hoog: 0.2 });
  spiegels(w, 2.5, 2.3, 3.96, 0.5);
  const lang = m === 'ladder' ? 4.6 : 4.1,
    bo = zc - 0.08,
    hb = m === 'ladder' ? 1.5 : 3,
    p2: P[] = [
      [-lang, 0.62],
      [-lang, hb],
      [bo, hb],
      [bo, 0.62],
    ];
  lijf(w, {
    p: p2,
    b: 2.5,
    top: hb + 0.02,
    gordel: hb,
    kl,
    in: 0,
    neus: 0,
    bol: 0.05,
    teken: (g, sp) => {
      kast(g, -2.2, 0.52);
      if (!brand) {
        naad(
          g,
          [
            [-lang, 0.9],
            [bo, 0.9],
          ],
          0.05,
        );
        return;
      }
      vak(g, -5, 1.16, 9, 0.34, TINT.wit);
      strepen(g, -5, bo, 1.2, 0.26, TINT.wit, TINT.rood, 0.5);
      if (hb > 2) {
        const n = m === 'spuit' ? 3 : 4,
          br = (bo + lang - 0.4) / n;
        for (let i = 0; i < n; i++) {
          const z = -lang + 0.2 + i * br + 0.05;
          vak(g, z, 1.58, br - 0.1, 0.94, '#b9bfc4');
          for (let y = 1.62; y < 2.5; y += 0.075)
            naad(
              g,
              [
                [z, y],
                [z + br - 0.1, y],
              ],
              0.012,
              '#0004',
            );
          vak(g, z + br / 2 - 0.2, 1.6, 0.3, 0.05, '#3a4046');
        }
        tekst(g, 'BRANDWEER', (bo - lang) / 2, 2.62, 0.24, TINT.wit, sp);
      } else tekst(g, 'BRANDWEER', (bo - lang) / 2 + 0.6, 0.86, 0.24, TINT.wit, sp);
    },
  });
  for (const s of [-1, 1]) {
    wiel(w, s * 1.08, 3.1, 0.52, 0.32, '#c9ced2', true);
    wiel(w, s * 1.04, -2.2, 0.52, 0.44, '#c9ced2');
    if (m === 'ladder') wiel(w, s * 1.04, -3.4, 0.52, 0.44, '#c9ced2');
  }
  if (!brand) return w;
  balk(w, 1.9, 3.1, 3.3);
  flitsers(w, 0.6, 1.1, 4.17);
  if (m === 'spuit' || m === 'kraan') {
    for (const s of [-1, 1]) {
      doos(w, 0.07, 0.1, 4.6, s * 0.3 + 0.5, 3.2, -1.4, '#c4cacf');
    }
    for (let i = 0; i < 12; i++) doos(w, 0.56, 0.05, 0.05, 0.5, 3.2, -3.5 + i * 0.38, '#c4cacf');
    doos(w, 0.7, 0.24, 1.6, -0.75, 3.14, -0.6, '#d9dde0');
    for (const s of [-1, 1]) {
      doos(w, 0.2, 0.16, 0.2, s * 1.05, 3.1, -3.9, blauwStof(w));
      w.lampen.push(new T.Vector3(s * 1.05, 3.1, -3.9));
    }
    doos(w, 2.1, 1.7, 0.03, 0, 1.75, -4.13, new T.MeshStandardMaterial({ map: achterkant(kl), roughness: 0.5 }));
  }
  if (m === 'kraan') {
    doos(w, 0.5, 0.5, 0.5, 0, 3.25, 1.2, '#e8a814');
    const k = doos(w, 0.3, 0.3, 3.4, 0, 3.5, -0.6, '#e8a814');
    k.rotation.x = 0.05;
  }
  if (m === 'ladder') {
    doos(w, 1.6, 0.7, 1.6, 0, 1.85, -3.2, '#8f979e');
    for (let q = 0; q < 3; q++)
      for (const s of [-1, 1]) {
        const a = doos(w, 0.07, 0.3, 7.6, s * (0.62 - q * 0.1), 2.5 + q * 0.2, 0, '#d9dde0');
        a.rotation.x = -0.1;
      }
    for (let i = 0; i < 18; i++) doos(w, 1.2, 0.05, 0.05, 0, 2.2 + 0.1 + i * 0.042, -3.5 + i * 0.42, '#d9dde0');
    for (const s of [-1, 1]) doos(w, 0.05, 0.62, 0.8, s * 0.72, 3.42, 4.3, '#c4cacf');
    for (const z of [3.9, 4.7]) doos(w, 1.48, 0.62, 0.05, 0, 3.42, z, '#c4cacf');
    doos(w, 1.44, 0.06, 0.8, 0, 3.12, 4.3, '#6f777e');
    w.l = 9.6;
  }
  return w;
}
function dakletters(t: string, kl: string, inkt: string): T.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = kl;
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = inkt;
  g.font = '700 58px "IBM Plex Sans", sans-serif';
  g.textAlign = 'center';
  g.fillText(t, 128, 84);
  const x = new T.CanvasTexture(c);
  x.colorSpace = T.SRGBColorSpace;
  return x;
}
/** Opvallende strepen op de achterkant. */
function achterkant(kl: string): T.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = kl;
  g.fillRect(0, 0, 256, 256);
  for (const s of [-1, 1])
    for (let y = -256; y < 512; y += 56) {
      g.fillStyle = kl === TINT.rood ? '#f0e24a' : '#e2531a';
      g.beginPath();
      const m = 128,
        e = s < 0 ? 0 : 256;
      g.moveTo(m, y);
      g.lineTo(e, y + 128);
      g.lineTo(e, y + 156);
      g.lineTo(m, y + 28);
      g.fill();
    }
  g.strokeStyle = '#0008';
  g.lineWidth = 3;
  g.strokeRect(6, 6, 244, 244);
  g.beginPath();
  g.moveTo(128, 0);
  g.lineTo(128, 256);
  g.stroke();
  const x = new T.CanvasTexture(c);
  x.colorSpace = T.SRGBColorSpace;
  return x;
}

/** Een uitvoering die er anders uitziet dan zijn soort. */
const EIGENMODEL: Partial<Record<Uitvoering, [Model, string?]>> = {
  HT: ['kraan'],
  AL: ['ladder'],
  AG: ['suv', TINT.rood],
  OW: ['kraan'],
  HA: ['kraan'],
  BC: ['kraan'],
  HO: ['suv', TINT.rood],
  DB: ['bus', TINT.rood],
  DI: ['auto', TINT.rood],
  VL: ['auto', TINT.rood],
  OL: ['suv', TINT.geel],
  OB: ['bus', TINT.rood],
  MO: ['motor', TINT.wit],
  WA: ['auto', TINT.wit],
  PB: ['bus'],
  OA: ['auto', '#3d4650'],
  SV: ['suv', TINT.wit],
  AB: ['bus'],
  AE: ['bus'],
  BB: ['bus'],
  BT: ['bus'],
  TW: ['suv', TINT.wit],
  MC: ['bus'],
  AC: ['suv', '#43525e'],
  AM: ['bus', '#2b343c'],
  AO: ['auto', '#8d99a3'],
  VA: ['bus'],
  MA: ['suv', TINT.geel],
  RA: ['suv', TINT.geel],
  GG: ['ambulance'],
  NT: ['bus', TINT.wit],
  LN: ['suv', TINT.rood],
  HC: ['bus', TINT.rood],
  BL: ['heli', '#5b6b4a'],
  UB: ['bus', TINT.rood],
  UM: ['motor', TINT.rood],
  UQ: ['suv', TINT.rood],
  UH: ['bus', TINT.rood],
  WI: ['suv', TINT.geel],
  WM: ['motor', TINT.geel],
  WS: ['bus', TINT.geel],
  BV: ['bus', TINT.geel],
  BZ: ['bus', TINT.geel],
  RG: ['suv', TINT.oranje],
  KV: ['suv', TINT.oranje],
  RQ: ['motor', TINT.oranje],
  RS: ['bus', TINT.oranje],
  RZ: ['bus', TINT.oranje],
  KW: ['bus', TINT.blauw],
  SR: ['heli', TINT.wit],
  EA: ['suv', TINT.groen],
  EB: ['bus', TINT.groen],
  EV: ['bus', TINT.groen],
  EH: ['suv', TINT.groen],
  TV: ['bus', TINT.groen],
  ER: ['bus', TINT.groen],
  EW: ['bus', TINT.groen],
  VZ: ['bus', TINT.rood],
  BK: ['kraan'],
  LV: ['bus', TINT.rood],
  KS: ['auto', TINT.blauw],
};
export const modelVan = (v: Soortig): [Model, string?] =>
  (typeof v !== 'string' && v.type && EIGENMODEL[v.type]) ||
  (
    {
      NH: ['politie'],
      VK: ['politie'],
      HG: ['bus'],
      OVDP: ['politie'],
      TS: ['spuit'],
      HW: ['ladder'],
      HV: ['kraan'],
      WO: ['kraan'],
      OVD: ['suv', TINT.rood],
      AMB: ['ambulance'],
      RR: ['motor'],
      ZA: ['ambulance', TINT.wit],
      MMT: ['heli'],
      OVDG: ['suv', TINT.geel],
      ME: ['bus'],
      AT: ['suv', TINT.wit],
      HEP: ['heli', TINT.wit],
      WT: ['spuit'],
      RB: ['kraan'],
      SB: ['spuit'],
      GS: ['bus', TINT.rood],
    } as Record<Rol, [Model, string?]>
  )[typeof v === 'string' ? v : v.rol] || ['politie'];
export const dienstwagen = (v: Soortig, nr: string): Wagen => {
  const [m, kleur] = modelVan(v);
  return maakWagen(m, { nr: nr.replace(/^[A-Z]+\s*/, ''), kleur });
};
export const gewoneKleur = (n: number): string => KLEUREN[Math.abs(n) % KLEUREN.length];
/** Laat de zwaailampen flitsen; zonder prio 1 blijven ze uit. */
export function flits(w: Wagen, t: number, aan: boolean): number {
  let top = 0;
  w.zwaai.forEach((m, i) => {
    const f = (t * 2.1 + (i % 2) * 0.5) % 1,
      // Twee goed zichtbare pulsen per zijde, met de andere zijde ertussen.
      p = aan ? (f < 0.18 || (f > 0.28 && f < 0.48) ? 1 : 0.06) : 0;
    m.emissiveIntensity = p * 8;
    top = Math.max(top, p);
  });
  return top;
}
export function rol(w: Wagen, meters: number, stuur = 0): void {
  for (const q of w.wielen) q.rotation.x += meters / (q.userData.r as number);
  for (const q of w.stuur) q.rotation.y = stuur;
  if (w.rotor) {
    w.rotor[0].rotation.y += 0.62;
    w.rotor[1].rotation.x += 0.8;
  }
}
/** Alle delen die niet bewegen worden één geheel per materiaal, zodat er veel auto's tegelijk kunnen rijden. */
export function plat(w: Wagen): { geo: T.BufferGeometry; mat: T.Material }[] {
  const per = new Map<string, { mat: T.Material; l: T.BufferGeometry[] }>();
  w.g.updateMatrixWorld(true);
  const inv = w.g.matrixWorld.clone().invert();
  w.g.traverse((x) => {
    const m = x as T.Mesh;
    if (!m.isMesh) return;
    const mats = [m.material].flat(),
      g0 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(),
      mx = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld),
      groepen =
        g0.groups.length && mats.length > 1
          ? g0.groups
          : [{ start: 0, count: g0.getAttribute('position').count, materialIndex: 0 }];
    for (const q of groepen) {
      const g = new T.BufferGeometry();
      const van = q.start,
        tot = Math.min(g0.getAttribute('position').count, q.start + q.count);
      for (const [k, n, leeg] of [
        ['position', 3, 0],
        ['normal', 3, 0],
        ['uv', 2, 0],
        ['ao', 1, 1],
      ] as const) {
        const a = g0.getAttribute(k) as T.BufferAttribute | undefined,
          d = new Float32Array((tot - van) * n).fill(leeg);
        if (a) for (let i = van; i < tot; i++) for (let c = 0; c < n; c++) d[(i - van) * n + c] = a.getComponent(i, c);
        g.setAttribute(k, new T.BufferAttribute(d, n));
      }
      g.applyMatrix4(mx);
      const mat = mats[q.materialIndex ?? 0] as T.MeshStandardMaterial,
        key = mat.map
          ? mat.uuid
          : `${mat.color.getHexString()}${mat.emissive.getHexString()}${mat.roughness}${mat.metalness}`,
        b = per.get(key) ?? { mat, l: [] };
      b.l.push(g);
      per.set(key, b);
    }
  });
  return [...per.values()].map(({ mat, l }) => ({ geo: mergeGeometries(l)!, mat }));
}

/** Lucht die in lak en ruiten spiegelt. */
export function spiegeling(gl: T.WebGLRenderer, nacht: boolean): T.Texture {
  const s = new T.Scene(),
    c = document.createElement('canvas');
  c.width = 8;
  c.height = 128;
  const g = c.getContext('2d')!,
    v = g.createLinearGradient(0, 0, 0, 128);
  for (const [p, k] of nacht
    ? [
        [0, '#121d31'],
        [0.4, '#33476a'],
        [0.47, '#8a7452'],
        [0.5, '#c79a5c'],
        [0.54, '#2a2723'],
        [1, '#141618'],
      ]
    : [
        [0, '#6f93b8'],
        [0.44, '#d9e4ec'],
        [0.5, '#f4f1ea'],
        [0.53, '#6d6f6e'],
        [1, '#4b4d4c'],
      ])
    v.addColorStop(p as number, k as string);
  g.fillStyle = v;
  g.fillRect(0, 0, 8, 128);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  const b = new T.Mesh(new T.SphereGeometry(50, 24, 24), new T.MeshBasicMaterial({ map: t, side: T.BackSide }));
  s.add(b);
  if (nacht)
    for (let i = 0; i < 14; i++) {
      const h = (i / 14) * Math.PI * 2,
        q = new T.Mesh(
          new T.SphereGeometry(1.3, 8, 6),
          new T.MeshBasicMaterial({ color: new T.Color('#ffd9a0').multiplyScalar(9) }),
        );
      q.position.set(Math.cos(h) * 30, 9 + (i % 3) * 3, Math.sin(h) * 30);
      s.add(q);
    }
  const p = new T.PMREMGenerator(gl),
    r = p.fromScene(s, 0.02).texture;
  p.dispose();
  t.dispose();
  b.geometry.dispose();
  return r;
}
/** Mag dit voertuig nu in beeld, of wordt het nog opgehaald? */
export const dienstMag = (v: Soortig): boolean => mag(modelVan(v)[0]);
export const laadDienst = (rollen: Soortig[]): Promise<void> =>
  laadAutos([...rollen.map((r) => modelVan(r)[0]), 'auto', 'bestel']);
