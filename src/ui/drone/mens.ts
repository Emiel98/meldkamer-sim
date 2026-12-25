import * as T from 'three';
import { dobbel, doek } from './wereld';
import manVorm from './vorm/man.bin?url';
import vrouwVorm from './vorm/vrouw.bin?url';

/* Mensen: een echt lichaam met kleding eromheen, gemaakt met scripts/mens. De kleding schilderen we zelf, zonder logo's.
   Een mens kijkt naar +z en staat op nul. Alle botten staan in rust recht, dus een houding is per bot een richting. */
type Vak = 'jas' | 'broek' | 'hoofd' | 'haar' | 'schoen' | 'huid';
export type Pak = 'brandweer' | 'politie' | 'ambulance' | 'burger';
export type Houding = 'staan' | 'lopen' | 'slang' | 'hurk' | 'zit' | 'lig' | 'wijs' | 'armenover';
interface Kop {
  n: number;
  i: number;
  bot: string[];
  ouder: number[];
  plek: [number, number, number][];
  vak: Record<Vak, { m: [number, number, number, number]; p: [number, number, number, number] }>;
  deel: Vak[];
  oog: [number, number, number];
  hoog: number;
}
interface Vorm {
  kop: Kop;
  geo: T.BufferGeometry;
}
let vormen: [Vorm, Vorm] | null = null,
  bezig: Promise<void> | null = null;
function lees(b: ArrayBuffer): Vorm {
  const l = new Uint32Array(b, 0, 1)[0],
    kop = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))) as Kop;
  let o = 4 + l;
  const pak = <A>(maak: (o: number) => A, bytes: number): A => {
      const a = maak(o);
      o += bytes + (-bytes & 3);
      return a;
    },
    n = kop.n;
  const p = pak((q) => new Int16Array(b, q, n * 3), n * 6),
    u = pak((q) => new Uint16Array(b, q, n * 2), n * 4),
    i = pak((q) => new Uint16Array(b, q, kop.i), kop.i * 2),
    no = pak((q) => new Int8Array(b, q, n * 3), n * 3),
    s = pak((q) => new Uint8Array(b, q, n * 4), n * 4),
    w = pak((q) => new Uint8Array(b, q, n * 4), n * 4),
    d = pak((q) => new Uint8Array(b, q, n), n);
  const g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from(p, (x) => x / 10000),
      3,
    ),
  );
  g.setAttribute('uv', new T.BufferAttribute(u, 2, true));
  g.setAttribute(
    'normal',
    new T.Float32BufferAttribute(
      Array.from(no, (x) => x / 127),
      3,
    ),
  );
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(Array.from(s), 4));
  g.setAttribute('skinWeight', new T.BufferAttribute(w, 4, true));
  g.setAttribute(
    'warmer',
    new T.Float32BufferAttribute(
      Array.from(d, (x) => (['hoofd', 'huid'].includes(kop.deel[x]) ? 0.2 : 0)),
      1,
    ),
  );
  g.setIndex(new T.BufferAttribute(i, 1));
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.4);
  g.boundingBox = new T.Box3(new T.Vector3(-0.8, -0.1, -0.5), new T.Vector3(0.8, 2, 0.5));
  return { kop, geo: g };
}
/** Haalt de vormen op. Lukt dat niet, dan tekent `Wereld.mens` een eenvoudige pop. */
export const laadMensen = (): Promise<void> =>
  (bezig ??= Promise.all(
    [manVorm, vrouwVorm].map(async (n) => {
      const r = await fetch(n, { signal: AbortSignal.timeout(20_000) });
      if (!r.ok) throw new Error(`mens ${r.status}`);
      return lees(await r.arrayBuffer());
    }),
  )
    .then((l) => {
      vormen = l as [Vorm, Vorm];
    })
    .catch((e: unknown) => {
      console.warn('Mensen', e);
      bezig = null;
    }));
export const mensenKlaar = (): boolean => !!vormen;

/* ---------- Kleding ---------- */
const BLOND = ['#2a1f18', '#4a3526', '#7a5a38', '#b08d55', '#1a1614', '#8b8680', '#5d3a22'],
  HUID = ['#d9ab8c', '#cc9875', '#b67f5c', '#8f5f41', '#5f3f2d', '#dfb597'],
  JAS = ['#3d4a5c', '#5a4636', '#6a2f38', '#4a5a45', '#8a8f94', '#24272c', '#8b6b3f', '#2f5564', '#b7a88f', '#a03c2c'],
  BROEK = ['#2f3d57', '#3b3e44', '#232830', '#5b5346', '#44536b'];
const kaarten = new Map<string, T.CanvasTexture>();
function kleed(vr: Vorm, pak: Pak, n: number): T.CanvasTexture {
  const vrouw = vr === vormen![1],
    sleutel = `${vrouw}${pak}${n}`,
    had = kaarten.get(sleutel);
  if (had) return had;
  const r = dobbel(n * 31 + pak.length + (vrouw ? 7 : 0)),
    kies = (l: string[]): string => l[Math.floor(r() * l.length)],
    k = vr.kop,
    bot = (b: string): [number, number] => {
      const q = k.plek[k.bot.indexOf(b)];
      return [q[0], q[1]];
    };
  const kaart = doek(1024, 1024, (g) => {
    g.fillStyle = '#777';
    g.fillRect(0, 0, 1024, 1024);
    const huid = HUID[Math.floor(r() * r() * HUID.length)],
      haar = kies(BLOND),
      jas = { brandweer: '#22262d', politie: '#1a2436', ambulance: '#d9cf1f', burger: kies(JAS) }[pak],
      broek = { brandweer: '#22262d', politie: '#171d29', ambulance: '#1d2b47', burger: kies(BROEK) }[pak],
      refl = '#d5dadd',
      geel = '#d8e63a';
    /** Tekent op een vak, in meters, voor en achter. */
    const op = (v: Vak, f: (kant: 1 | -1, b: [number, number, number, number]) => void): void => {
        const { m, p } = k.vak[v];
        for (const kant of [1, -1] as const) {
          g.save();
          g.beginPath();
          g.rect(p[0] + (kant < 0 ? p[2] : 0), p[1], p[2], p[3]);
          g.clip();
          g.translate(p[0] + (kant < 0 ? p[2] : 0), p[1] + p[3]);
          g.scale(p[2] / m[2], -p[3] / m[3]);
          g.translate(-m[0], -m[1]);
          f(kant, m);
          g.restore();
        }
      },
      vul = (kl: string, m: number[]): void => {
        g.fillStyle = kl;
        g.fillRect(m[0], m[1], m[2], m[3]);
      };
    /** Plooien: zachte lichte en donkere vegen. */
    const plooi = (x: number, y: number, bx: number, by: number, nr: number, hoek: number, sterk = 0.2): void => {
      for (let i = 0; i < nr; i++) {
        const a = x + (r() - 0.5) * bx,
          b = y + (r() - 0.5) * by,
          l = 0.03 + r() * 0.09,
          h = hoek + (r() - 0.5) * 0.9,
          w = 0.006 + r() * 0.012;
        for (const [kl, d] of [
          ['0,0,0', 0],
          ['255,255,255', 0.011],
        ] as const) {
          g.strokeStyle = `rgba(${kl},${sterk * (d ? 0.45 : 1) * (0.4 + r() * 0.6)})`;
          g.lineWidth = w;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(a - Math.cos(h) * l, b - Math.sin(h) * l + d);
          g.quadraticCurveTo(a, b + d + (r() - 0.5) * 0.03, a + Math.cos(h) * l, b + Math.sin(h) * l + d);
          g.stroke();
        }
      }
    };
    const band = (kl: string, a: [number, number], b: [number, number], t: number, br: number, lang = 0.24): void => {
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          L = Math.hypot(dx, dy),
          x = a[0] + dx * t,
          y = a[1] + dy * t;
        g.strokeStyle = kl;
        g.lineCap = 'butt';
        g.lineWidth = br;
        g.beginPath();
        g.moveTo(x - (dy / L) * lang * 0.5, y + (dx / L) * lang * 0.5);
        g.lineTo(x + (dy / L) * lang * 0.5, y - (dx / L) * lang * 0.5);
        g.stroke();
      },
      reflex = (f: (kl: string, br: number) => void): void => {
        f(geel, 0.062);
        f(refl, 0.03);
      };
    const zeg = (t: string, x: number, y: number, h: number, kl: string): void => {
      g.save();
      g.translate(x, y);
      g.scale(h / 72, -h / 72);
      g.font = '700 100px "IBM Plex Sans", sans-serif';
      g.textAlign = 'center';
      g.fillStyle = kl;
      g.fillText(t, 0, 0);
      g.restore();
    };
    op('jas', (kant, m) => {
      vul(jas, m);
      const arm = (z: 'L' | 'R', f: (a: [number, number], b: [number, number], c: [number, number]) => void): void => {
        const s = (q: [number, number]): [number, number] => [q[0] * kant, q[1]];
        f(s(bot('arm' + z)), s(bot('onderarm' + z)), s(bot('hand' + z)));
      };
      for (const z of ['L', 'R'] as const)
        arm(z, (a, b, c) => {
          const h = Math.atan2(b[1] - a[1], b[0] - a[0]) + 1.4;
          plooi(b[0], b[1], 0.12, 0.12, 14, h, 0.3);
          plooi((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.16, 0.16, 9, h, 0.2);
          plooi((c[0] + b[0]) / 2, (c[1] + b[1]) / 2, 0.16, 0.16, 9, h, 0.2);
          if (pak === 'brandweer' || pak === 'ambulance') {
            reflex((kl, br) => band(kl, b, c, 0.62, br));
            reflex((kl, br) => band(kl, a, b, 0.62, br));
          } else if (pak === 'politie') band(geel, a, b, 0.55, 0.022);
          band('#0004', b, c, 0.95, 0.012);
        });
      plooi(0, 1.0, 0.36, 0.16, 26, 0.1, 0.24);
      plooi(0, 1.28, 0.36, 0.2, 14, 1.3, 0.16);
      if (pak !== 'burger') {
        const y = [1.18, 0.93];
        for (const q of pak === 'politie' ? [1.2] : y)
          for (const [kl, br] of pak === 'politie'
            ? ([
                [geel, 0.05],
                [refl, 0.024],
              ] as const)
            : ([
                [geel, 0.075],
                [refl, 0.036],
              ] as const)) {
            g.fillStyle = kl;
            g.fillRect(-0.24, q - br / 2, 0.48, br);
          }
        if (pak === 'politie') {
          g.fillStyle = '#0d1320';
          g.fillRect(-0.165, 0.98, 0.33, 0.19);
          g.fillRect(-0.165, 1.23, 0.33, 0.2);
          g.fillStyle = '#080b12';
          for (const x of [-0.13, -0.03, 0.07]) if (kant > 0) g.fillRect(x, 1.0, 0.07, 0.1);
        }
      }
      if (kant > 0) {
        g.fillStyle = '#0007';
        g.fillRect(-0.004, 0.7, 0.008, 0.9);
        g.fillStyle = '#fff2';
        g.fillRect(0.005, 0.7, 0.003, 0.9);
        g.strokeStyle = '#0005';
        g.lineWidth = 0.006;
        for (const s of [-1, 1]) {
          g.strokeRect(s * 0.12 - 0.055, pak === 'burger' ? 0.96 : 1.02, 0.11, 0.1);
          if (pak !== 'burger') g.strokeRect(s * 0.095 - 0.045, 1.28, 0.09, 0.08);
        }
        if (pak === 'burger' && r() < 0.5) {
          g.fillStyle = kies(['#7b2f2a', '#c9b48c', '#3b4a57', '#777']);
          g.beginPath();
          g.moveTo(-0.075, 1.6);
          g.lineTo(0.075, 1.6);
          g.lineTo(0.03, 1.36);
          g.lineTo(-0.03, 1.36);
          g.fill();
        }
      } else if (pak === 'politie' || pak === 'ambulance')
        zeg(
          pak === 'politie' ? 'POLITIE' : 'AMBULANCE',
          0,
          pak === 'politie' ? 1.29 : 1.3,
          pak === 'politie' ? 0.056 : 0.036,
          pak === 'ambulance' ? '#1b2f63' : '#eef2f4',
        );
      const v = g.createLinearGradient(0, 0.8, 0, 1.5);
      v.addColorStop(0, '#0004');
      v.addColorStop(0.25, '#0000');
      g.fillStyle = v;
      g.fillRect(...m);
    });
    op('broek', (kant, m) => {
      vul(broek, m);
      const v = g.createLinearGradient(-0.03, 0, 0.03, 0);
      v.addColorStop(0, '#0000');
      v.addColorStop(0.5, '#0006');
      v.addColorStop(1, '#0000');
      g.fillStyle = v;
      g.fillRect(-0.03, 0.4, 0.06, 0.5);
      for (const z of ['L', 'R']) {
        const [x, y] = bot('scheen' + z),
          [vx] = bot('voet' + z);
        plooi(x * kant, y, 0.14, 0.16, 16, 0.2, 0.26);
        plooi(vx * kant, 0.16, 0.14, 0.14, 18, 0.1, 0.3);
        plooi(x * kant, 0.72, 0.14, 0.24, 10, 1.2, 0.16);
        if (pak === 'brandweer' || pak === 'ambulance')
          for (const [kl, br] of [
            [geel, 0.075],
            [refl, 0.036],
          ] as const) {
            g.fillStyle = kl;
            g.fillRect(vx * kant - 0.13, 0.32 - br / 2, 0.26, br);
          }
        g.fillStyle = '#0003';
        g.fillRect(x * kant * 1.5 - 0.003, 0.1, 0.006, 0.9);
      }
      plooi(0, 0.86, 0.24, 0.08, 12, 0.4, 0.24);
      if (pak === 'politie') {
        g.fillStyle = '#0a0c10';
        g.fillRect(-0.3, 0.96, 0.6, 0.06);
      }
    });
    op('schoen', (_, m) => {
      vul(pak === 'burger' ? kies(['#1b1a19', '#4b3525', '#d9d7d2', '#2b2f36', '#5a5f66']) : '#131416', m);
      g.fillStyle = '#0a0a0b';
      g.fillRect(m[0], m[1], m[2], 0.035);
      g.fillStyle = '#ffffff18';
      g.fillRect(m[0], 0.035, m[2], 0.005);
    });
    op('huid', (_, m) => vul(pak === 'brandweer' ? '#26282b' : pak === 'ambulance' ? '#3f6fa8' : huid, m));
    op('haar', (_, m) => {
      vul(haar, m);
      for (let i = 0; i < 700; i++) {
        const x = m[0] + r() * m[2],
          y = m[1] + r() * m[3];
        g.strokeStyle = r() < 0.5 ? '#0000002e' : '#ffffff1c';
        g.lineWidth = 0.002 + r() * 0.003;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (r() - 0.5) * 0.02, y - 0.03 - r() * 0.04);
        g.stroke();
      }
    });
    op('hoofd', (kant, m) => {
      vul(huid, m);
      const [oy, ox] = k.oog,
        vlek = (x: number, y: number, a: number, b: number, kl: string): void => {
          g.save();
          g.translate(x, y);
          g.scale(a, b);
          const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
          q.addColorStop(0, kl);
          q.addColorStop(1, '#0000');
          g.fillStyle = q;
          g.beginPath();
          g.arc(0, 0, 1, 0, 7);
          g.fill();
          g.restore();
        };
      vlek(0, oy - 0.17, 0.1, 0.055, '#0006');
      if (kant > 0) {
        for (const s of [-1, 1]) {
          vlek(s * 0.045, oy - 0.045, 0.028, 0.024, '#b8483c33');
          vlek(s * ox, oy + 0.004, 0.026, 0.017, '#2a140c66');
          g.fillStyle = '#ece8e4';
          g.beginPath();
          g.ellipse(s * ox, oy, 0.0135, 0.0062, 0, 0, 7);
          g.fill();
          g.fillStyle = ['#3b5a73', '#4a3424', '#2d2119', '#56704f'][Math.floor(n % 4)];
          g.beginPath();
          g.arc(s * ox, oy, 0.0057, 0, 7);
          g.fill();
          g.fillStyle = '#000';
          g.beginPath();
          g.arc(s * ox, oy, 0.0026, 0, 7);
          g.fill();
          g.strokeStyle = '#1c100a';
          g.lineWidth = 0.0024;
          g.beginPath();
          g.ellipse(s * ox, oy - 0.001, 0.0145, 0.0078, 0, 0.3, 2.84);
          g.stroke();
          g.strokeStyle = haar;
          g.lineWidth = vrouw ? 0.0042 : 0.0066;
          g.beginPath();
          g.moveTo(s * (ox - 0.017), oy + 0.018);
          g.quadraticCurveTo(s * ox, oy + 0.026, s * (ox + 0.019), oy + 0.016);
          g.stroke();
        }
        vlek(0, oy - 0.046, 0.014, 0.01, '#5a241888');
        g.fillStyle = vrouw ? '#a8453f' : '#9a5a4b';
        g.beginPath();
        g.ellipse(0, oy - 0.071, 0.024, vrouw ? 0.0078 : 0.006, 0, 0, 7);
        g.fill();
        g.fillStyle = '#3a1512';
        g.fillRect(-0.022, oy - 0.072, 0.044, 0.0016);
        if (!vrouw && n % 3 === 0)
          for (const [x, y, a, b] of [
            [0, oy - 0.09, 0.06, 0.036],
            [-0.05, oy - 0.07, 0.022, 0.045],
            [0.05, oy - 0.07, 0.022, 0.045],
          ])
            vlek(x, y, a, b, `${haar}b0`);
      }
    });
  });
  kaart.wrapS = kaart.wrapT = T.ClampToEdgeWrapping;
  kaart.anisotropy = 8;
  kaarten.set(sleutel, kaart);
  return kaart;
}

/* ---------- Houdingen ---------- */
const V = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z),
  Q = new T.Quaternion(),
  Q2 = new T.Quaternion(),
  A = new T.Vector3();
export interface Figuur {
  g: T.Group;
  huid: T.SkinnedMesh;
  extra: T.Mesh[];
  /** zet de houding; `t` is de tijd en `f` de stand van de pas */ zet: (
    h: Houding,
    t: number,
    f?: number,
    hard?: number,
  ) => void;
  hoog: number;
}
/** Eén mens. `n` kiest gezicht, haar en kleding. */
export function maakFiguur(o: {
  pak: Pak;
  n: number;
  vrouw?: boolean;
  kind?: boolean;
  helm?: boolean;
  fles?: boolean;
}): Figuur | null {
  if (!vormen) return null;
  const v = vormen[o.vrouw ? 1 : 0],
    k = v.kop,
    g = new T.Group(),
    kaart = kleed(v, o.pak, o.n),
    stof = new T.MeshStandardMaterial({ map: kaart, roughness: 0.86, metalness: 0, envMapIntensity: 0.5 }),
    huid = new T.SkinnedMesh(v.geo, stof),
    wp = k.plek.map((p) => V(...p)),
    botten = k.bot.map((n, i) => {
      const b = new T.Bone();
      b.name = n;
      b.position.copy(wp[i]);
      if (k.ouder[i] >= 0) b.position.sub(wp[k.ouder[i]]);
      return b;
    });
  botten.forEach((b, i) => {
    if (k.ouder[i] >= 0) botten[k.ouder[i]].add(b);
  });
  huid.add(botten[0]);
  huid.updateMatrixWorld(true);
  huid.bind(new T.Skeleton(botten));
  huid.castShadow = huid.receiveShadow = true;
  huid.frustumCulled = true;
  g.add(huid);
  const nr = Object.fromEntries(k.bot.map((b, i) => [b, i])) as Record<string, number>,
    rust = (a: string, b: string): T.Vector3 => wp[nr[b]].clone().sub(wp[nr[a]]).normalize(),
    R: Record<string, T.Vector3> = {},
    wereld = botten.map(() => new T.Quaternion()),
    L: Record<string, number> = {};
  for (const z of ['L', 'R']) {
    R['arm' + z] = rust('arm' + z, 'onderarm' + z);
    R['onderarm' + z] = rust('onderarm' + z, 'hand' + z);
    R['been' + z] = rust('been' + z, 'scheen' + z);
    R['scheen' + z] = rust('scheen' + z, 'voet' + z);
    L.been = wp[nr['been' + z]].distanceTo(wp[nr['scheen' + z]]);
    L.scheen = wp[nr['scheen' + z]].distanceTo(wp[nr['voet' + z]]);
  }
  if (o.kind) {
    g.scale.setScalar(0.66);
    botten[nr.hoofd].scale.setScalar(1.22);
  }
  const extra: T.Mesh[] = [],
    erbij = (geo: T.BufferGeometry, m: T.Material, bot: string, x: number, y: number, z: number): T.Mesh => {
      const q = new T.Mesh(geo, m),
        p = wp[nr[bot]];
      q.position.set(x - p.x, y - p.y, z - p.z);
      q.castShadow = true;
      botten[nr[bot]].add(q);
      extra.push(q);
      return q;
    },
    [oy, , oz] = k.oog;
  if (o.helm) {
    const kl = o.pak === 'politie' ? '#141b2a' : o.pak === 'brandweer' ? '#e4d22c' : '#eef0f1',
      m = new T.MeshStandardMaterial({ color: kl, roughness: 0.32, envMapIntensity: 1.1 }),
      z = oz - 0.095;
    if (o.pak === 'politie') {
      erbij(
        new T.SphereGeometry(1, 22, 10, 0, Math.PI * 2, 0, 1.5).scale(0.104, 0.102, 0.128),
        m,
        'hoofd',
        0,
        oy + 0.052,
        z,
      );
      erbij(
        new T.CylinderGeometry(0.086, 0.086, 0.008, 20, 1, false, -1.2, 2.4).scale(1, 1, 1.25),
        m,
        'hoofd',
        0,
        oy + 0.056,
        oz - 0.012,
      );
    } else {
      erbij(
        new T.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, 1.72).scale(0.122, 0.132, 0.15),
        m,
        'hoofd',
        0,
        oy + 0.025,
        z,
      );
      erbij(
        new T.TorusGeometry(1, 0.05, 8, 30).rotateX(Math.PI / 2).scale(0.124, 0.12, 0.153),
        new T.MeshStandardMaterial({ color: '#1c1f22', roughness: 0.6 }),
        'hoofd',
        0,
        oy + 0.008,
        z,
      );
      erbij(
        new T.SphereGeometry(1, 20, 8, 0.35, Math.PI - 0.7, 0.95, 0.5).scale(0.128, 0.138, 0.157),
        new T.MeshStandardMaterial({
          color: '#2a2417',
          metalness: 0.75,
          roughness: 0.12,
          side: T.DoubleSide,
          envMapIntensity: 1.6,
        }),
        'hoofd',
        0,
        oy + 0.025,
        z,
      );
      erbij(
        new T.BoxGeometry(0.022, 0.03, 0.2),
        new T.MeshStandardMaterial({ color: '#c9301c', roughness: 0.5 }),
        'hoofd',
        0,
        oy + 0.152,
        z,
      );
    }
  }
  if (o.fles) {
    erbij(
      new T.CapsuleGeometry(0.072, 0.36, 6, 16),
      new T.MeshStandardMaterial({ color: '#d8c51f', roughness: 0.4 }),
      'borst',
      0,
      1.2,
      -0.235,
    );
    erbij(
      new T.BoxGeometry(0.24, 0.42, 0.04),
      new T.MeshStandardMaterial({ color: '#15171a', roughness: 0.8 }),
      'borst',
      0,
      1.21,
      -0.165,
    );
  }
  /** Zet een bot in de richting van `d`; `om` draait hem met zijn ouder mee. */
  const recht = (b: string, q: T.Quaternion): void => {
      const i = nr[b],
        p = k.ouder[i];
      wereld[i].copy(q);
      botten[i].quaternion.copy(p < 0 ? Q2.identity() : Q2.copy(wereld[p]).invert()).multiply(q);
    },
    mee = (b: string): void => {
      const i = nr[b],
        p = k.ouder[i];
      botten[i].quaternion.identity();
      if (p >= 0) wereld[i].copy(wereld[p]);
    },
    wijs = (b: string, d: T.Vector3): void => {
      recht(b, Q.setFromUnitVectors(R[b], A.copy(d).normalize()));
    },
    draai = (b: string, x: number, y: number, z: number): void => {
      const i = nr[b],
        p = k.ouder[i];
      botten[i].rotation.set(x, y, z);
      wereld[i].copy(p < 0 ? Q2.identity() : wereld[p]).multiply(botten[i].quaternion);
    };
  const been = (z: string, s: number, dij: number, knie: number, uit = 0.05): number => {
    const a = V(s * uit, -Math.cos(dij), Math.sin(dij)),
      b = V(s * uit * 0.4, -Math.cos(dij - knie), Math.sin(dij - knie));
    wijs('been' + z, a);
    wijs('scheen' + z, b);
    draai('voet' + z, 0, 0, 0);
    recht('voet' + z, Q.setFromEuler(new T.Euler(Math.max(0, knie - dij) * 0.35, s * 0.12, 0)));
    return L.been * Math.cos(dij) + L.scheen * Math.cos(dij - knie);
  };
  const arm = (z: string, s: number, bo: number, el: number, uit: number, binnen = 0): void => {
      wijs('arm' + z, V(s * uit, -Math.cos(bo), Math.sin(bo)));
      wijs('onderarm' + z, V(s * (uit * 0.6 - binnen), -Math.cos(bo + el), Math.sin(bo + el)));
      mee('hand' + z);
    },
    vol = L.been + L.scheen,
    zak = (d: number): void => {
      botten[0].position.y = wp[0].y - (vol - d);
    };
  const zet = (h: Houding, t: number, f = 0, hard = 0): void => {
    const adem = Math.sin(t * 1.5 + o.n) * 0.012,
      wieg = Math.sin(t * 0.43 + o.n * 2) * 0.03;
    botten[0].position.copy(wp[0]);
    if (h === 'lopen') {
      const a = 0.4 + hard * 0.22,
        s = Math.sin(f),
        c = Math.cos(f);
      draai('heup', 0.03 + hard * 0.1, s * 0.09, 0);
      draai('rug', 0.02, -s * 0.09, 0);
      draai('borst', 0.02 + hard * 0.06, -s * 0.1, 0);
      draai('nek', -0.03 - hard * 0.08, s * 0.06, 0);
      draai('hoofd', -hard * 0.06, s * 0.03, 0);
      const l = been('L', 1, s * a, 0.1 + Math.max(0, c) * (0.75 + hard * 0.55)),
        r = been('R', -1, -s * a, 0.1 + Math.max(0, -c) * (0.75 + hard * 0.55));
      zak(Math.max(l, r));
      arm('L', 1, -s * (0.36 + hard * 0.25), 0.28 + hard * 0.95, 0.14, 0.12);
      arm('R', -1, s * (0.36 + hard * 0.25), 0.28 + hard * 0.95, 0.14, 0.12);
      return;
    }
    if (h === 'hurk') {
      draai('heup', 0.32, 0, 0);
      draai('rug', 0.16, 0, 0);
      draai('borst', 0.12 + adem, 0, 0);
      draai('nek', 0.12, 0, 0);
      draai('hoofd', 0.1, wieg * 3, 0);
      const l = been('L', 1, 1.42, 1.5, 0.16);
      been('R', -1, 0.12, 1.62, 0.12);
      zak(l);
      arm('L', 1, 0.95 + adem * 3, 0.5, 0.1, 0.2);
      arm('R', -1, 0.9 - adem * 3, 0.6, 0.1, 0.2);
      return;
    }
    if (h === 'zit') {
      draai('heup', -0.14, 0, 0);
      draai('rug', 0.16, 0, 0);
      draai('borst', 0.16 + adem, 0, 0);
      draai('nek', 0.24, 0, 0);
      draai('hoofd', 0.2, wieg * 3, 0);
      been('L', 1, 2.3, 1.9, 0.12);
      been('R', -1, 2.1, 1.4, 0.16);
      botten[0].position.y = 0.17;
      arm('L', 1, 0.95, 0.55, 0.12, 0.5);
      arm('R', -1, 0.95, 0.5, 0.12, 0.5);
      return;
    }
    if (h === 'lig') {
      draai('heup', 0.12, 0, 0);
      draai('rug', 0.1, 0, 0);
      draai('borst', 0.1 + adem, 0, 0);
      draai('nek', 0.12, 0, 0);
      draai('hoofd', 0.1, 0, 0.1);
      been('L', 1, 0.75, 1.05, 0.03);
      been('R', -1, 0.12, 0.3, 0.02);
      arm('L', 1, 1.1, 0.9, -0.05, 0.1);
      arm('R', -1, 1.5, 0.3, 0.05, 0);
      return;
    }
    draai('heup', 0, wieg, wieg * 0.6);
    draai('rug', 0.01, 0, -wieg * 0.6);
    draai('borst', adem, 0, 0);
    draai('nek', 0.04, 0, 0);
    draai('hoofd', 0.02, Math.sin(t * 0.31 + o.n * 5) * 0.4, 0);
    const st = h === 'slang' ? 0.3 : 0.04,
      l = been('L', 1, st + wieg, st * 1.4 + 0.05, 0.09),
      r = been('R', -1, -st + wieg, 0.06 + st * 0.4, 0.09);
    zak(Math.max(l, r));
    if (h === 'slang') {
      draai('borst', 0.12, -0.25, 0);
      arm('L', 1, 1.05 + adem, 0.55, 0.05, 0.35);
      arm('R', -1, 0.35 + adem, 1.25, 0.2, 0.3);
    } else if (h === 'wijs') {
      arm('L', 1, 0.05, 0.25, 0.14);
      arm('R', -1, 1.35 + adem * 2, 0.1, 0.18);
    } else if (h === 'armenover') {
      arm('L', 1, 0.42, 1.3, 0.12, 1.1);
      arm('R', -1, 0.36, 1.2, 0.12, 1.1);
    } else {
      arm('L', 1, 0.06 + adem, 0.24, 0.13);
      arm('R', -1, 0.04 - adem, 0.3, 0.13);
    }
  };
  zet('staan', 0);
  return { g, huid, extra, zet, hoog: k.hoog };
}
