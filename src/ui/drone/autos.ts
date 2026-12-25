import * as T from 'three';
import { haalVorm, metSchaduw, type Autovorm, type Stof } from './vormen';
import type { Model, Wagen } from './wagens';

/* De voertuigen uit scripts/wagens, met lak, glas en striping. De striping is van onszelf, zonder logo's. */
type G = CanvasRenderingContext2D;
const VORMEN = import.meta.glob('./vorm/*.bin', { query: '?url', import: 'default', eager: true }) as Record<
  string,
  string
>;
const klaar = new Map<string, Autovorm>(),
  bezig = new Map<string, Promise<void>>();
const haal = (n: string): Promise<void> => {
  let p = bezig.get(n);
  if (!p)
    bezig.set(
      n,
      (p = haalVorm(VORMEN[`./vorm/${n}.bin`])
        .then(async (v) => {
          if (v.kop.as.length) await haal(`wiel${v.kop.velg}`);
          klaar.set(n, v);
        })
        .catch((e: unknown) => {
          console.warn('Voertuig', n, e);
          bezig.delete(n);
          throw e;
        })),
    );
  return p;
};
/** Welke vorm bij welk voertuig hoort. `laag` is dezelfde wagen met minder driehoeken, voor het andere verkeer. */
const VORM: Partial<Record<Model, string>> = {
    politie: 'mpv',
    bus: 'bus',
    ambulance: 'ambulance',
    suv: 'suv',
    spuit: 'spuit',
    ladder: 'ladder',
    kraan: 'kraan',
    vracht: 'vracht',
    auto: 'hatchlaag',
    bestel: 'bestellaag',
  },
  VER: Partial<Record<Model, string>> = { auto: 'hatchver', bestel: 'bestelver' };
const naam = (m: Model, ver?: boolean): string | undefined => (ver ? VER[m] : undefined) ?? VORM[m];
/** Haalt op wat er straks in beeld komt. Lukt dat niet, dan tekent `maakWagen` de eenvoudige versie. */
export const laadAutos = async (l: Model[]): Promise<void> => {
  await Promise.allSettled([...new Set(l)].flatMap((m) => [VORM[m], VER[m]].flatMap((n) => (n ? [haal(n)] : []))));
};
export const autoKlaar = (m: Model, ver?: boolean): boolean => klaar.has(naam(m, ver) ?? '');
/** Kan dit voertuig nu in beeld? Zo niet, dan wordt het opgehaald. Lukte dat eerder niet, dan komt de eenvoudige versie. */
const mis = new Set<string>();
export const mag = (m: Model): boolean => {
  const n = VORM[m];
  if (!n || klaar.has(n) || mis.has(n)) return true;
  void haal(n).catch(() => {
    mis.add(n);
  });
  return false;
};

const GEEL = '#f2c500',
  ROOD = '#b3101a',
  BLAUW = '#123f9a',
  ORANJE = '#e8501a',
  WIT = '#f0f2f3',
  RETRO = '#e9edee';
interface Kleed {
  kleur: string;
  tweede?: string;
  /** in meters langs de zij, vanaf achter; `s` is -1 als het beeld gespiegeld staat */ zij?: (
    g: G,
    schrijf: Schrijf,
  ) => void;
  voor?: (g: G, schrijf: Schrijf) => void;
  achter?: (g: G, schrijf: Schrijf) => void;
  dak?: (g: G, schrijf: Schrijf) => void;
}
type Schrijf = (t: string, z: number, y: number, h: number, kleur: string, breed?: number) => void;
const vak = (g: G, z: number, y: number, b: number, h: number, kl: string): void => {
  g.fillStyle = kl;
  g.fillRect(z, y, b, h);
};
const schuin = (
  g: G,
  z0: number,
  z1: number,
  y: number,
  h: number,
  a: string,
  b: string,
  stap: number,
  helling = 0.8,
): void => {
  g.save();
  g.beginPath();
  g.rect(z0, y, z1 - z0, h);
  g.clip();
  let n = 0;
  for (let z = z0 - h * 2; z < z1 + h; z += stap) {
    g.fillStyle = n++ % 2 ? b : a;
    g.beginPath();
    g.moveTo(z, y);
    g.lineTo(z + stap, y);
    g.lineTo(z + stap + h * helling, y + h);
    g.lineTo(z + h * helling, y + h);
    g.fill();
  }
  g.restore();
};
/** Visgraat op de achterkant: van het midden schuin omlaag, zodat je ziet waar je langs moet. */
const visgraat = (g: G, b: number, y: number, h: number, a: string, c: string, stap: number): void => {
  for (const s of [-1, 1]) {
    g.save();
    g.scale(s, 1);
    g.beginPath();
    g.rect(0, y, b, h);
    g.clip();
    let n = 0;
    for (let q = y - b * 1.2; q < y + h + b * 1.2; q += stap) {
      g.fillStyle = n++ % 2 ? c : a;
      g.beginPath();
      g.moveTo(0, q + b * 0.8);
      g.lineTo(b, q);
      g.lineTo(b, q + stap);
      g.lineTo(0, q + stap + b * 0.8);
      g.fill();
    }
    g.restore();
  }
};

function kleed(m: Model, nr: string, kleur: string | undefined): Kleed {
  if (m === 'politie' || m === 'bus') {
    const bus = m === 'bus',
      y = bus ? 0.68 : 0.6,
      h = bus ? 0.36 : 0.29,
      z0 = bus ? -2.6 : -2.35,
      l = bus ? 5.3 : 4.75,
      tz = bus ? -0.42 : -0.1;
    return {
      kleur: WIT,
      zij: (g, t) => {
        vak(g, z0, y - 0.035, l, 0.035, BLAUW);
        schuin(g, z0, z0 + l, y, h, BLAUW, ORANJE, 0.3);
        vak(g, z0, y + h, l, 0.03, BLAUW);
        vak(g, tz - (bus ? 0.72 : 0.56), y - 0.005, bus ? 1.44 : 1.12, h + 0.01, WIT);
        t('POLITIE', tz, y + h * 0.18, h * 0.68, BLAUW);
        t(nr, bus ? -2.0 : -1.72, bus ? 1.13 : 0.965, 0.085, '#26344d');
      },
      voor: (_g, t) => {
        t('POLITIE', 0, bus ? 0.98 : 0.83, 0.105, BLAUW);
      },
      achter: (g, t) => {
        if (bus) {
          visgraat(g, 0.84, 0.52, 0.36, BLAUW, ORANJE, 0.16);
          vak(g, -0.5, 0.96, 1, 0.22, WIT);
          t('POLITIE', 0, 1.0, 0.13, BLAUW);
        } else {
          visgraat(g, 0.95, 0.4, 0.2, BLAUW, ORANJE, 0.12);
          t('POLITIE', 0, 0.88, 0.12, BLAUW);
        }
      },
      dak: (_g, t) => {
        t(nr, 0, bus ? -1.55 : -1.35, 0.42, BLAUW);
      },
    };
  }
  if (m === 'ambulance') {
    const kl = kleur ?? GEEL;
    return {
      kleur: kl,
      tweede: kl,
      zij: (g, t) => {
        vak(g, -3.1, 0.86, 6.2, 0.05, BLAUW);
        schuin(g, -3.1, 3.1, 0.93, 0.36, ORANJE, BLAUW, 0.36);
        vak(g, -3.1, 1.31, 6.2, 0.05, BLAUW);
        vak(g, -3.1, 2.46, 4.1, 0.045, BLAUW);
        t('AMBULANCE', -1.92, 1.72, 0.185, BLAUW);
        t(nr, -1.92, 1.48, 0.12, '#22304a');
      },
      achter: (g, t) => {
        visgraat(g, 0.92, 0.56, 0.86, ORANJE, BLAUW, 0.24);
        vak(g, -0.62, 1.44, 1.24, 0.12, kl);
        t('AMBULANCE', 0, 2.33, 0.13, BLAUW);
      },
      dak: (_g, t) => {
        t(nr, 0, -1.95, 0.55, BLAUW);
      },
    };
  }
  if (m === 'suv') {
    const rood = kleur !== GEEL && kleur !== '#f0c010',
      kl = rood ? ROOD : GEEL,
      wat = rood ? 'BRANDWEER' : 'AMBULANCE',
      inkt = rood ? WIT : BLAUW;
    return {
      kleur: kl,
      zij: (g, t) => {
        if (rood) {
          schuin(g, -2.4, 2.4, 0.66, 0.24, RETRO, ROOD, 0.26);
          vak(g, -2.4, 0.63, 4.8, 0.03, RETRO);
          vak(g, -2.4, 0.9, 4.8, 0.03, RETRO);
        } else {
          schuin(g, -2.4, 2.4, 0.66, 0.26, ORANJE, BLAUW, 0.3);
        }
        vak(g, -0.92, 0.625, 1.72, 0.31, kl);
        t(wat, -0.06, 0.69, 0.18, inkt);
        t(nr, -1.78, 1.1, 0.085, inkt);
      },
      voor: (_g, t) => {
        t(wat, 0, 1.0, 0.1, inkt);
      },
      achter: (g, t) => {
        visgraat(g, 0.95, 0.52, 0.22, rood ? '#e6e04a' : ORANJE, rood ? ROOD : BLAUW, 0.13);
        t(wat, 0, 1.01, 0.11, inkt);
      },
      dak: (_g, t) => {
        t(nr, 0, -1.45, 0.42, inkt);
      },
    };
  }
  if (m === 'spuit' || m === 'ladder' || m === 'kraan') {
    const laag = m === 'ladder',
      y = laag ? 1.4 : 1.02;
    return {
      kleur: ROOD,
      tweede: m === 'ladder' ? WIT : ROOD,
      zij: (g, t) => {
        schuin(g, laag ? 0.95 : -9, 9, y, 0.3, RETRO, ROOD, 0.4);
        vak(g, laag ? 0.95 : -9, y - 0.05, 18, 0.05, RETRO);
        vak(g, laag ? 0.95 : -9, y + 0.3, 18, 0.05, RETRO);
        if (laag) {
          t('BRANDWEER', -2.2, 1.24, 0.17, WIT);
          schuin(g, -5.1, 0.9, 0.67, 0.12, RETRO, ROOD, 0.3);
        } else {
          t('BRANDWEER', -1.58, 2.61, 0.26, WIT, 0.16);
        }
        t(nr, 2.55, 2.78, 0.17, WIT);
      },
      voor: (g, t) => {
        t('BRANDWEER', 0, 1.58, 0.1, WIT);
        schuin(g, -1.3, 1.3, 1.0, 0.07, RETRO, ROOD, 0.2);
      },
      achter: (g, t) => {
        visgraat(g, 1.25, 0.66, laag ? 0.84 : 2.4, '#e6e04a', ROOD, laag ? 0.2 : 0.3);
        if (!laag) {
          vak(g, -0.8, 2.76, 1.6, 0.26, ROOD);
          t('BRANDWEER', 0, 2.81, 0.17, WIT);
        }
      },
      dak: (_g, t) => {
        if (!laag) t(nr, 0.1, 2.2, 0.7, WIT);
      },
    };
  }
  return { kleur: kleur ?? '#8d949a', tweede: '#dfe2e4' };
}
/** Alle kanten op één kaart: boven de rechter- en linkerkant, daaronder voor, achter en het dak. */
function kaart(k: Kleed, v: Autovorm): T.CanvasTexture {
  const S = innerWidth < 900 ? 1024 : 2048,
    V = S * 2,
    c = document.createElement('canvas');
  c.width = S;
  c.height = V;
  const g = c.getContext('2d')!,
    { achter, voor, b, h } = v.kop,
    L = voor - achter,
    H = h + 0.1;
  g.fillStyle = k.kleur;
  g.fillRect(0, 0, S, V);
  const deel = (
    x: number,
    y: number,
    br: number,
    ho: number,
    mx: number,
    my: number,
    x0: number,
    spiegel: boolean,
    f?: (g: G, t: Schrijf) => void,
  ): void => {
    if (!f) return;
    g.save();
    g.beginPath();
    g.rect(x, y, br, ho);
    g.clip();
    g.translate(x, y + ho);
    g.scale(br / mx, -ho / my);
    if (spiegel) {
      g.translate(mx, 0);
      g.scale(-1, 1);
    }
    g.translate(-x0, 0);
    f(g, (t, z, yy, hg, kl, ruim = 0.04) => {
      g.save();
      g.translate(z, yy);
      g.scale(((spiegel ? -1 : 1) * hg) / 72, -hg / 72);
      g.font = '700 100px "IBM Plex Sans", "Segoe UI", sans-serif';
      g.letterSpacing = `${ruim * 100}px`;
      g.textAlign = 'center';
      g.fillStyle = kl;
      g.fillText(t, 0, 0);
      g.restore();
    });
    g.restore();
  };
  deel(0, 0, S, V / 4, L, H, achter, true, k.zij);
  deel(0, V / 4, S, V / 4, L, H, achter, false, k.zij);
  deel(0, V / 2, S * 0.32, V / 2, b, H, -b / 2, false, k.voor);
  deel(S * 0.33, V / 2, S * 0.32, V / 2, b, H, -b / 2, true, k.achter && ((q, t) => k.achter!(q, t)));
  if (k.dak) {
    g.save();
    g.beginPath();
    g.rect(S * 0.66, V / 2, S * 0.33, V / 2);
    g.clip();
    g.translate(S * 0.66, V);
    g.scale((S * 0.33) / b, -(V / 2) / L);
    g.translate(b / 2, -achter);
    k.dak(g, (t, x, z, hg, kl) => {
      g.save();
      g.translate(x, z);
      g.scale(-hg / 72, hg / 72);
      g.font = '700 100px "IBM Plex Sans", "Segoe UI", sans-serif';
      g.textAlign = 'center';
      g.fillStyle = kl;
      g.fillText(t, 0, 36);
      g.restore();
    });
    g.restore();
  }
  // Fijn vuil onderaan en langs de drempel: een wagen die rijdt, is nooit smetteloos.
  for (const y of [V / 4, V / 2]) {
    const v2 = g.createLinearGradient(0, y - V * 0.07, 0, y - V * 0.02);
    v2.addColorStop(0, 'rgba(70,62,52,0)');
    v2.addColorStop(1, 'rgba(70,62,52,.3)');
    g.fillStyle = v2;
    g.fillRect(0, y - V * 0.07, S, V * 0.07);
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
  return t;
}
let plaatjes: Map<string, T.CanvasTexture> | null = null;
function plaatje(tekst: string): T.CanvasTexture {
  plaatjes ??= new Map();
  const had = plaatjes.get(tekst);
  if (had) return had;
  const c = document.createElement('canvas');
  c.width = 416;
  c.height = 88;
  const g = c.getContext('2d')!;
  g.fillStyle = '#f2c200';
  g.fillRect(0, 0, 416, 88);
  g.fillStyle = '#1d3f94';
  g.fillRect(0, 0, 38, 88);
  g.fillStyle = '#fff';
  g.font = '700 22px sans-serif';
  g.textAlign = 'center';
  g.fillText('NL', 19, 74);
  g.fillStyle = '#17191b';
  g.font = '700 66px "IBM Plex Sans", sans-serif';
  g.fillText(tekst, 226, 68);
  g.strokeStyle = '#17191b';
  g.lineWidth = 5;
  g.strokeRect(3, 3, 410, 82);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  plaatjes.set(tekst, t);
  return t;
}

const std = (o: T.MeshStandardMaterialParameters): T.MeshStandardMaterial => metSchaduw(new T.MeshStandardMaterial(o));
/** Stoffen die voor elke wagen gelijk zijn. */
const gedeeld = (): Record<Exclude<Stof, 'lak' | 'lak2' | 'blauw'>, T.MeshStandardMaterial> => ({
  glas: std({
    color: '#0b1115',
    roughness: 0.03,
    metalness: 0.1,
    transparent: true,
    opacity: 0.66,
    envMapIntensity: 1.6,
  }),
  zwart: std({ color: '#141618', roughness: 0.6 }),
  chroom: std({ color: '#dfe4e8', roughness: 0.16, metalness: 1 }),
  lens: std({ color: '#ffffff', roughness: 0.02, transparent: true, opacity: 0.14, envMapIntensity: 1.5 }),
  koplamp: std({ color: '#ffffff', emissive: '#fff3dc', emissiveIntensity: 3 }),
  dagrij: std({ color: '#ffffff', emissive: '#f4f8ff', emissiveIntensity: 2 }),
  achterlicht: std({ color: '#7d0c13', roughness: 0.12, emissive: '#ff1818', emissiveIntensity: 0.5 }),
  binnen: std({ color: '#2c3036', roughness: 0.9 }),
  rubber: std({ color: '#141517', roughness: 0.92 }),
  alu: std({ color: '#b9c0c6', roughness: 0.38, metalness: 0.85 }),
  plaat: std({ color: '#f3c300' }),
  oranje: std({ color: '#ff8a1a', roughness: 0.2, emissive: '#ff7a10', emissiveIntensity: 0.4 }),
  oranje2: std({ color: '#e5a312', roughness: 0.42 }),
  rolluik: std({ color: '#c3cad0', roughness: 0.42, metalness: 0.75 }),
  velg: std({ color: '#aab1b7', roughness: 0.32, metalness: 0.9 }),
});
let vast: ReturnType<typeof gedeeld> | null = null;
/** Hoeveel de lak zelf oplicht, zodat je hem in het donker nog ziet. */
export const nachtgloei = { value: 0 };
const kapstof = (): T.MeshStandardMaterial =>
  new T.MeshStandardMaterial({
    color: '#1546c8',
    emissive: '#2f6bff',
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.86,
    roughness: 0.08,
    envMapIntensity: 1.4,
  });

/** Zet een wagen in elkaar. Hij kijkt naar +z en staat met de wielen op nul. */
export function bouwAuto(m: Model, o: { nr?: string; kleur?: string; ver?: boolean }): Wagen {
  const v = klaar.get(naam(m, o.ver)!)!,
    wv = klaar.get(`wiel${v.kop.velg}`)!,
    k = v.kop,
    kl = kleed(m, o.nr ?? '', o.kleur),
    eigen = !!kl.zij;
  vast ??= gedeeld();
  const w: Wagen = {
      g: new T.Group(),
      wielen: [],
      stuur: [],
      zwaai: [],
      lampen: [],
      l: k.l,
      b: k.b,
      h: k.h,
      oog: new T.Vector3(...k.oog),
    },
    lakop = { roughness: 0.34, metalness: 0.02, envMapIntensity: 1.1 };
  const plaatw = eigen ? kaart(kl, v) : null,
    lak = plaatw
      ? metSchaduw(new T.MeshPhysicalMaterial({ ...lakop, clearcoat: 1, clearcoatRoughness: 0.045 }), {
          kaart: plaatw,
          maat: new T.Vector4(k.achter, k.voor - k.achter, k.h + 0.1, k.b / 2),
          gloei: nachtgloei,
        })
      : std({ ...lakop, color: kl.kleur, roughness: 0.22 });
  if (plaatw) lak.addEventListener('dispose', () => plaatw.dispose());
  for (const [st, geo] of v.delen) {
    if (st === 'blauw') {
      blauw(w, geo);
      continue;
    }
    const q = new T.Mesh(
      geo,
      st === 'lak'
        ? lak
        : st === 'lak2'
          ? std({
              ...lakop,
              color: kl.tweede ?? kl.kleur,
              emissive: kl.tweede ?? kl.kleur,
              emissiveIntensity: nachtgloei.value,
            })
          : vast[st],
    );
    q.castShadow = !['glas', 'lens', 'dagrij', 'koplamp', 'binnen'].includes(st);
    q.receiveShadow = st !== 'glas';
    if (st === 'glas') q.renderOrder = 1;
    if (st === 'lens') q.renderOrder = 2;
    w.g.add(q);
  }
  for (const [z, y, x] of k.as)
    for (const s of [1, -1]) {
      const as = new T.Group(),
        draai = new T.Group();
      for (const [st, geo] of wv.delen) {
        const q = new T.Mesh(geo, vast[st as 'rubber']);
        q.castShadow = st === 'rubber';
        if (s < 0) q.rotation.y = Math.PI;
        draai.add(q);
      }
      draai.scale.set(k.band[1], k.band[0], k.band[0]);
      draai.userData.r = k.band[0];
      as.add(draai);
      as.position.set(s * x, y, z);
      w.g.add(as);
      w.wielen.push(draai);
      if (z > 0) w.stuur.push(as);
    }
  const pl = plaatje(eigen ? 'MK-01-NL' : '08-MKS-4');
  k.plaat.forEach(([y, z], i) => {
    const q = new T.Mesh(new T.PlaneGeometry(0.52, 0.11), new T.MeshStandardMaterial({ map: pl, roughness: 0.45 }));
    q.position.set(0, y, z + (i ? -0.012 : 0.012));
    if (i) q.rotation.y = Math.PI;
    w.g.add(q);
  });
  return w;
}
/** Blauwe kappen: links en rechts elk een eigen ritme, en één gloed per lamp op het dak. */
function blauw(w: Wagen, geo: T.BufferGeometry): void {
  const p = geo.getAttribute('position') as T.BufferAttribute,
    idx = geo.index!,
    l: number[][] = [[], []],
    tros: { x: number; y: number; z: number; n: number }[] = [];
  for (let i = 0; i < idx.count; i += 3) {
    const a = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)],
      x = p.getX(a[0]) + p.getX(a[1]) + p.getX(a[2]);
    l[x > 0 ? 0 : 1].push(...a);
    const y = p.getY(a[0]),
      z = p.getZ(a[0]);
    if (y < 1.5) continue;
    const t = tros.find((q) => Math.sign(q.x) === Math.sign(x) && Math.abs(q.z / q.n - z) < 0.6);
    if (t) {
      t.x += x / 3;
      t.y += y;
      t.z += z;
      t.n++;
    } else tros.push({ x: x / 3, y, z, n: 1 });
  }
  for (const d of l) {
    const g = geo.clone();
    g.setIndex(d);
    const s = kapstof();
    w.zwaai.push(s);
    const q = new T.Mesh(g, s);
    q.castShadow = true;
    w.g.add(q);
  }
  w.lampen.push(
    ...tros.sort((a, b) => b.x / b.n - a.x / a.n).map((t) => new T.Vector3(t.x / t.n, t.y / t.n + 0.02, t.z / t.n)),
  );
}
