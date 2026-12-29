// Voertuigen, mensen, rook, vuur en het warmtebeeld onder de drone. De echte plek zelf staat in plek.ts.
import { type Soortig } from '../../spel/uitvoering';
import * as T from 'three';
import { maakFiguur, type Houding, type Pak } from './mens';
import { dienstwagen, flits, maakWagen, type Wagen } from './wagens';

type G = CanvasRenderingContext2D;
type Kleur = string;
type Groep = T.Object3D;
/** Iemand die kan lopen: `weg` is waar hij nog heen moet. */
export type Mens = T.Group & {
  userData: {
    weg: [number, number][];
    /** wat hij doet als hij stilstaat */ houding?: Houding;
    /** kijkt hiernaar als hij er is */ kijk?: [number, number];
  };
};
type Stof = ConstructorParameters<typeof T.MeshStandardMaterial>[0];

export function dobbel(zaad: number): () => number {
  let a = zaad >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const doek = (
  w: number,
  h: number,
  f: (g: G, w: number, h: number) => void,
  rx = 1,
  ry = 1,
): T.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d')!, w, h);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
export const spikkel = (g: G, w: number, h: number, r: () => number, n: number, a: number, kl: Kleur[]): void => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = kl[Math.floor(r() * kl.length)];
    g.globalAlpha = a * r();
    const s = 1 + r() * 3;
    g.fillRect(r() * w, r() * h, s, s);
  }
  g.globalAlpha = 1;
};

/** Een wereld houdt per voorwerp bij hoe warm het is. In warmtebeeld krijgt alles één materiaal dat alleen die warmte laat zien. */
export class Wereld {
  scene = new T.Scene();
  stappen: ((dt: number, t: number) => void)[] = [];
  tijd = { value: 0 };
  warm = { value: 0 };
  plek = { value: Array.from({ length: 6 }, () => new T.Vector4(0, -99, 0, 1)) };
  graad = { value: new Array<number>(6).fill(0) };
  private n = 0;
  private nr = 0;
  /** wat lak en ruiten spiegelen */ spiegel: T.Texture | null = null;
  private mat = new Map<string, T.ShaderMaterial>();
  constructor(readonly nacht: boolean) {}
  /** Een hete plek die door dak of muur heen te zien is. */
  heet(x: number, y: number, z: number, straal: number, graad: number): number {
    const i = Math.min(5, this.n++);
    this.plek.value[i].set(x, y, z, straal);
    this.graad.value[i] = graad;
    return i;
  }
  /** `kap` is waar het warmer wordt, van voor naar achter, en hoeveel. */
  warmte(h: number, kap: [number, number] = [0, 0]): T.ShaderMaterial {
    const k = `${h.toFixed(3)}${kap}`;
    let m = this.mat.get(k);
    if (m) return m;
    m = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { h: { value: h }, kap: { value: new T.Vector2(...kap) }, plek: this.plek, graad: this.graad },
      vertexShader:
        'varying vec3 n,w;varying float x;uniform vec2 kap;attribute float warmer;\n#include <skinning_pars_vertex>\nvoid main(){vec3 objectNormal=normal,transformed=position;\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\nx=warmer+kap.y*smoothstep(kap.x,kap.x+.5,position.z);vec4 p=vec4(transformed,1.);vec3 q=objectNormal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;q=mat3(instanceMatrix)*q;\n#endif\np=modelMatrix*p;w=p.xyz;n=normalize(mat3(modelMatrix)*q);gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:
        'varying vec3 n,w;varying float x;uniform float h;uniform vec4 plek[6];uniform float graad[6];float r(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float s(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+1.),f.x),f.y);}void main(){float v=h+x+(n.y-.5)*.05+(s(w.xz*.5)-.5)*.07+(s(w.xz*2.3+w.y)-.5)*.05;for(int i=0;i<6;i++){float d=distance(w,plek[i].xyz)/plek[i].w;v+=graad[i]*exp(-d*d*2.2);}gl_FragColor=vec4(vec3(v),1.);}',
    });
    this.mat.set(k, m);
    return m;
  }
  /** De grond in warmtebeeld: wat in de zon ligt is iets warmer, schaduw en groen zijn kouder. */
  warmeGrond(map: T.Texture, basis: number, sterk: number): T.ShaderMaterial {
    return new T.ShaderMaterial({
      uniforms: { map: { value: map }, plek: this.plek, graad: this.graad, b: { value: basis }, s: { value: sterk } },
      vertexShader:
        'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader:
        'uniform sampler2D map;uniform float b,s;uniform vec4 plek[6];uniform float graad[6];varying vec2 u;varying vec3 w;void main(){vec3 c=pow(texture2D(map,u).rgb,vec3(.4545));float l=dot(c,vec3(.3,.59,.11)),v=b+(l-.42)*s-max(0.,c.g-max(c.r,c.b))*.6;for(int i=0;i<6;i++){float d=distance(w,plek[i].xyz)/plek[i].w;v+=graad[i]*exp(-d*d*2.2);}gl_FragColor=vec4(vec3(clamp(v,.04,1.)),1.);}',
    });
  }
  /** Een gevel in warmtebeeld: door verlichte ramen lekt warmte. */
  warmeMuur(licht: T.Texture, basis: number): T.ShaderMaterial {
    const m = this.warmeGrond(licht, basis, 0);
    m.side = T.DoubleSide;
    m.fragmentShader = m.fragmentShader.replace(/float l=dot[^;]*;/, 'float v=b+c.r*.2;');
    return m;
  }
  zet<M extends T.Mesh>(m: M, warmte: number | T.Material = 0.2, ouder: Groep = this.scene): M {
    m.userData.warmte = warmte;
    m.userData.eigen = m.material;
    ouder.add(m);
    return m;
  }
  doos(
    w: number,
    h: number,
    d: number,
    kl: Kleur,
    x: number,
    y: number,
    z: number,
    warmte = 0.2,
    ouder: Groep = this.scene,
    o: Stof = {},
  ): T.Mesh {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: kl, roughness: 0.85, ...o }));
    m.position.set(x, y + h / 2, z);
    m.castShadow = m.receiveShadow = true;
    return this.zet(m, warmte, ouder);
  }
  vlak(w: number, d: number, mat: T.Material, x: number, y: number, z: number, warmte = 0.2): T.Mesh {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    return this.zet(m, warmte);
  }
  /** Alleen te zien in gewoon beeld, zoals lampen. */
  overdag<O extends T.Object3D>(o: O): O {
    o.userData.alleenGewoon = true;
    return o;
  }
  gloed(
    x: number,
    y: number,
    z: number,
    straal: number,
    kl: Kleur,
    sterk: number,
  ): T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> {
    const m = this.overdag(
      new T.Mesh(
        new T.PlaneGeometry(straal * 2, straal * 2),
        new T.MeshBasicMaterial({
          map: BOL,
          color: kl,
          transparent: true,
          opacity: sterk,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.renderOrder = 2;
    this.scene.add(m);
    return m;
  }
  zetBeeld(warm: boolean): void {
    this.warm.value = warm ? 1 : 0;
    this.scene.traverse((o) => {
      if (o.userData.alleenGewoon) o.visible = !warm;
      if (o.userData.eigen)
        (o as T.Mesh).material = warm
          ? o.userData.warmte.isMaterial
            ? o.userData.warmte
            : this.warmte(o.userData.warmte)
          : o.userData.eigen;
    });
  }
  stap(dt: number): void {
    this.tijd.value += dt;
    for (const f of this.stappen) f(dt, this.tijd.value);
  }

  /** Iemand die loopt of ligt. */
  mens(
    x: number,
    z: number,
    kl: Kleur = '#20262e',
    helm: Kleur = '#e8c21a',
    o: { burger?: boolean; pak?: Pak; houding?: Houding; kind?: boolean; helm?: boolean } = {},
  ): Mens {
    const nr = this.nr++,
      f = maakFiguur({
        pak: o.pak ?? (o.burger ? 'burger' : 'brandweer'),
        n: nr * 7 + Math.abs(Math.round(x * 3 + z)),
        vrouw: nr % 3 === 1,
        kind: o.kind,
        helm: o.helm ?? (!o.burger && o.pak !== 'ambulance'),
        fles: !o.burger && !o.pak,
      });
    if (f) return this.figuur(f, x, z, o.houding);
    const g = new T.Group() as Mens,
      a = new T.Mesh(
        new T.CapsuleGeometry(0.27, 0.95, 4, 10),
        new T.MeshStandardMaterial({ color: kl, roughness: 0.9 }),
      ),
      b = new T.Mesh(
        new T.CylinderGeometry(0.285, 0.285, 0.09, 12),
        new T.MeshStandardMaterial({ color: '#e9f27a', emissive: '#5c6119' }),
      ),
      c = new T.Mesh(new T.SphereGeometry(0.21, 12, 10), new T.MeshStandardMaterial({ color: helm, roughness: 0.5 }));
    a.position.y = 0.78;
    b.position.y = 1.0;
    c.position.y = 1.62;
    for (const m of [a, b, c]) m.castShadow = true;
    this.zet(a, 0.74, g);
    if (!o.burger) this.zet(b, 0.7, g);
    this.zet(c, 0.95, g);
    g.position.set(x, 0, z);
    g.scale.setScalar(1.12);
    g.userData.weg = [];
    this.scene.add(g);
    this.stappen.push((dt, t) => {
      const w = g.userData.weg[0];
      if (!w) return;
      const d = Math.hypot(w[0] - g.position.x, w[1] - g.position.z),
        s = Math.min(d, dt * 2.6);
      if (d < 0.15) {
        g.userData.weg.shift();
        g.position.y = 0;
        return;
      }
      g.position.x += ((w[0] - g.position.x) / d) * s;
      g.position.z += ((w[1] - g.position.z) / d) * s;
      g.position.y = Math.abs(Math.sin(t * 9 + x)) * 0.09;
    });
    return g;
  }
  private figuur(f: NonNullable<ReturnType<typeof maakFiguur>>, x: number, z: number, houding?: Houding): Mens {
    const g = f.g as unknown as Mens,
      warmte = (m: T.Mesh, h: number): void => {
        m.userData.warmte = h;
        m.userData.eigen = m.material;
      };
    warmte(f.huid, 0.68);
    for (const m of f.extra) warmte(m, 0.42);
    g.position.set(x, 0, z);
    g.userData.weg = [];
    g.userData.houding = houding;
    g.rotation.y = (x * 7 + z * 3) % 6;
    this.scene.add(g);
    let pas = x,
      had: Houding | '' = '',
      snel = 0;
    f.zet(houding ?? 'staan', 0);
    this.stappen.push((dt, t) => {
      const w = g.userData.weg[0],
        draai = (dx: number, dz: number): void => {
          let h = Math.atan2(dx, dz) - g.rotation.y;
          h = Math.atan2(Math.sin(h), Math.cos(h));
          g.rotation.y += h * Math.min(1, dt * 7);
        };
      if (w) {
        const dx = w[0] - g.position.x,
          dz = w[1] - g.position.z,
          d = Math.hypot(dx, dz),
          s = Math.min(d, dt * 2.4);
        if (g.rotation.z) g.rotation.z = 0;
        if (d < 0.15) {
          g.userData.weg.shift();
          return;
        }
        snel += (1 - snel) * Math.min(1, dt * 4);
        g.position.x += (dx / d) * s;
        g.position.z += (dz / d) * s;
        g.position.y = 0;
        draai(dx, dz);
        pas += (s / 1.9) * Math.PI * 2;
        f.zet('lopen', t, pas, snel * 0.8);
        had = 'lopen';
        return;
      }
      snel = 0;
      const h = g.userData.houding ?? 'staan';
      if (h !== 'lig' && g.userData.kijk) draai(g.userData.kijk[0] - g.position.x, g.userData.kijk[1] - g.position.z);
      if (STIL && had === h) return;
      had = h;
      f.zet(h, t);
    });
    return g;
  }
  /** Zet een voertuig neer. `kap` is hoe warm de motorkap nog is. */
  private wagen(w: Wagen, x: number, z: number, hoek: number, kap: number): T.Group {
    const v = w.l / 2 - (w.l > 7 ? 1.4 : 1.3);
    w.g.traverse((q) => {
      const m = q as T.Mesh;
      if (!m.isMesh) return;
      m.userData.eigen = m.material;
      const groot = m.geometry.getAttribute('position').count > 900 && m.parent === w.g;
      m.userData.warmte = groot ? this.warmte(0.18, [v, kap]) : m.parent !== w.g ? 0.18 + kap * 0.4 : 0.2;
      for (const k of [m.material].flat() as T.MeshStandardMaterial[]) {
        k.envMap = this.spiegel;
        if (!k.userData.gedimd) {
          k.userData.gedimd = true;
          k.envMapIntensity *= 0.6;
        }
      }
    });
    w.g.position.set(x, 0, z);
    w.g.rotation.y = hoek;
    w.g.userData.wagen = true;
    this.scene.add(w.g);
    return w.g;
  }
  /** Lak en ruiten van alles wat er al staat laten spiegelen. */
  zetSpiegel(t: T.Texture): void {
    this.spiegel = t;
    this.scene.traverse((o) => {
      if (o.userData.wagen)
        o.traverse((q) => {
          for (const k of [(q as T.Mesh).material ?? []].flat() as T.MeshStandardMaterial[])
            if (k.isMeshStandardMaterial) {
              k.envMap = t;
              k.needsUpdate = true;
            }
        });
    });
  }
  /** Een voertuig van een dienst, met zwaailicht. */
  dienst(rol: Soortig, id: string, x: number, z: number, hoek: number): T.Group {
    const w = dienstwagen(rol, id),
      g = this.wagen(w, x, z, hoek, 0.5);
    this.zwaai(
      g,
      w.lampen.map((p) => [p.x, p.y, p.z]),
      x,
      z,
      w.l > 7 ? 11 : 7,
    );
    this.stappen.push((_, t) => {
      flits(w, STIL ? 0.02 : t + x, true);
    });
    return g;
  }
  vracht(
    m: 'vracht' | 'stadsbus' | 'motor',
    x: number,
    y: number,
    z: number,
    hoek: number,
    kl: Kleur,
    om = 0,
  ): T.Group {
    const g = this.wagen(maakWagen(m, { kleur: kl }), x, z, hoek, 0.4);
    g.position.y = y;
    g.rotation.z = om;
    return g;
  }
  auto(x: number, z: number, hoek: number, kl: Kleur, o: { warm?: boolean } = {}): T.Group {
    return this.wagen(maakWagen('auto', { kleur: kl }), x, z, hoek, o.warm ? 0.6 : 0.02);
  }
  /** Blauwe zwaailichten met gloed op de straat. */
  zwaai(g: Groep, l: [number, number, number][], x: number, z: number, r = 7): void {
    const f = l.map(([a, b, c], i) => {
        const m = this.overdag(
          new T.Sprite(
            new T.SpriteMaterial({
              map: BOL,
              color: '#4a8cff',
              blending: T.AdditiveBlending,
              depthWrite: false,
              transparent: true,
            }),
          ),
        );
        m.position.set(a, b, c);
        m.scale.setScalar(2.4);
        m.userData.i = i;
        g.add(m);
        return m;
      }),
      v = this.gloed(x, 0.07, z, r, '#2f6bff', 0.5);
    this.stappen.push((_, t) => {
      let s = 0;
      for (const m of f) {
        const p = STIL ? 0.6 : (t * 1.9 + m.userData.i * 0.5) % 1 < 0.2 ? 1 : 0.06;
        m.material.opacity = p;
        s = Math.max(s, p);
      }
      v.material.opacity = (0.1 + s * 0.42) * (this.nacht ? 0.8 : 0.22);
    });
  }
  /** Rook, vlammen en water zijn wolkjes die de grafische kaart zelf laat bewegen. */
  wolk(
    n: number,
    soort: 'rook' | 'vlam' | 'water',
    u: { van: T.Vector3; naar?: T.Vector3; wind?: T.Vector3; breed?: T.Vector2; boog?: number; aan?: number },
  ): Record<string, T.IUniform> {
    const r = dobbel(n * 7 + soort.length),
      g = new T.BufferGeometry(),
      a = new Float32Array(n * 4);
    for (let i = 0; i < a.length; i++) a[i] = r();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('a', new T.BufferAttribute(a, 4));
    const v = {
      rook: 'float o=fract(a.x+t*.045);vec3 p=van+vec3((a.y-.5)*breed.x,0.,(a.z-.5)*breed.y);p.y+=1.+o*17.;p+=wind*o*30.;p.x+=sin(t*.5+a.w*20.)*1.6*o;p.z+=cos(t*.4+a.y*20.)*1.6*o;float g=2.6+o*9.*(.7+a.w*.6);k=smoothstep(0.,.08,o)*smoothstep(1.,.45,o);c=mix(mix(vec3(.95,.36,.09),vec3(.045,.042,.045),smoothstep(0.,.1,o)),vec3(.27,.27,.285),smoothstep(.1,.8,o));',
      vlam: 'float o=fract(a.x+t*(1.1+a.w*.7));vec3 p=van+vec3((a.y-.5)*breed.x,0.,(a.z-.5)*breed.y);p.y+=o*(2.+a.w*2.6)-abs(p.z-van.z)*.55;p+=wind*o*2.;p.x+=sin(t*7.+a.w*30.)*.25*o;float g=(1.9+a.y)*(1.-o*.75);k=smoothstep(0.,.12,o)*(1.-o);c=mix(vec3(2.1,1.05,.26),vec3(1.5,.24,.03),o);',
      water:
        'float o=fract(a.x+t*.9);vec3 p=mix(van,naar,o);p.y+=boog*4.*o*(1.-o);p+=(a.yzw-.5)*(.15+o*o*2.4);float g=.28+o*1.15;k=(.4+.25*o)*aan*smoothstep(1.,.85,o);c=vec3(.75,.84,.92);',
    }[soort];
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: soort === 'vlam' ? T.AdditiveBlending : T.NormalBlending,
      uniforms: {
        t: this.tijd,
        warm: this.warm,
        kaart: { value: soort === 'rook' ? PLUIM : BOL },
        maat: MAAT,
        van: { value: new T.Vector3() },
        naar: { value: new T.Vector3() },
        wind: { value: new T.Vector3() },
        breed: { value: new T.Vector2(1, 1) },
        boog: { value: 3 },
        aan: { value: 1 },
        ...Object.fromEntries(Object.entries(u).map(([k, w]) => [k, { value: w }])),
      },
      vertexShader: `attribute vec4 a;uniform float t,maat,boog,aan;uniform vec3 van,naar,wind;uniform vec2 breed;varying float k,q;varying vec3 c;void main(){q=a.w*6.28;${v}vec4 z=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*z;gl_PointSize=min(g*maat/-z.z,900.);k*=smoothstep(3.,11.,-z.z);}`,
      fragmentShader: `uniform sampler2D kaart;uniform float warm;varying float k,q;varying vec3 c;void main(){vec2 p=gl_PointCoord-.5;p=mat2(cos(q),-sin(q),sin(q),cos(q))*p;float d=texture2D(kaart,p+.5).${soort === 'rook' ? 'r' : 'r'}*k;${{ rook: 'd*=.62;if(warm>.5){gl_FragColor=vec4(vec3(.34),d*.12);return;}', vlam: 'if(warm>.5){gl_FragColor=vec4(vec3(.9),d);return;}', water: 'if(warm>.5){gl_FragColor=vec4(vec3(.05),d*.8);return;}' }[soort]}gl_FragColor=vec4(c,d);}`,
    });
    const p = new T.Points(g, m);
    p.frustumCulled = false;
    p.renderOrder = soort === 'rook' ? 6 : 5;
    this.scene.add(p);
    return m.uniforms;
  }
}
export const MAAT = { value: 900 },
  STIL = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BOL = doek(128, 128, (g) => {
  const v = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  v.addColorStop(0, '#fff');
  v.addColorStop(0.35, '#8a8a8a');
  v.addColorStop(1, '#000');
  g.fillStyle = v;
  g.fillRect(0, 0, 128, 128);
});
const PLUIM = doek(256, 256, (g) => {
  const r = dobbel(4);
  g.fillStyle = '#000';
  g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) {
    const a = r() * 6.28,
      d = r() * r() * 82,
      x = 128 + Math.cos(a) * d,
      y = 128 + Math.sin(a) * d,
      s = 14 + r() * 30,
      v = g.createRadialGradient(x, y, 0, x, y, s);
    v.addColorStop(0, `rgba(255,255,255,${0.08 + r() * 0.14})`);
    v.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = v;
    g.fillRect(0, 0, 256, 256);
  }
});
for (const t of [BOL, PLUIM]) {
  t.colorSpace = T.NoColorSpace;
  t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
}

/** Loofbomen in de winter. Drie vormen, elk met takken die zich steeds verder splitsen; één meter hoog, zodat elke maat kan. */
const kale = (zaad: number): T.BufferGeometry => {
  const r = dobbel(zaad),
    p: number[] = [],
    n: number[] = [],
    as = new T.Vector3(),
    u = new T.Vector3(),
    v = new T.Vector3(),
    stuk = (a: T.Vector3, b: T.Vector3, ra: number, rb: number, k: number): void => {
      as.copy(b).sub(a).normalize();
      u.set(as.y, as.z, as.x).cross(as).normalize();
      v.copy(as).cross(u);
      for (let i = 0; i < k; i++) {
        const h = (i / k) * 6.2832,
          g = ((i + 1) / k) * 6.2832,
          q = (o: T.Vector3, d: number, w: number): void => {
            const nx = u.x * Math.cos(w) + v.x * Math.sin(w),
              ny = u.y * Math.cos(w) + v.y * Math.sin(w),
              nz = u.z * Math.cos(w) + v.z * Math.sin(w);
            p.push(o.x + nx * d, o.y + ny * d, o.z + nz * d);
            n.push(nx, ny, nz);
          };
        q(a, ra, h);
        q(b, rb, h);
        q(b, rb, g);
        q(a, ra, h);
        q(b, rb, g);
        q(a, ra, g);
      }
    };
  const groei = (a: T.Vector3, d: T.Vector3, l: number, s: number, diep: number): void => {
    const m = a
        .clone()
        .addScaledVector(d, l * 0.55)
        .add(new T.Vector3((r() - 0.5) * l * 0.12, 0, (r() - 0.5) * l * 0.12)),
      e = m
        .clone()
        .addScaledVector(d, l * 0.45)
        .add(new T.Vector3((r() - 0.5) * l * 0.14, l * 0.05, (r() - 0.5) * l * 0.14)),
      k = diep > 3 ? 6 : diep > 1 ? 4 : 3;
    stuk(a, m, s, s * 0.8, k);
    stuk(m, e, s * 0.8, s * 0.56, k);
    if (!diep) return;
    const aantal = diep > 3 ? 5 : 3;
    for (let i = 0; i < aantal; i++) {
      const w = (i / aantal) * 6.28 + r() * 1.4,
        open = diep > 3 ? 0.55 + r() * 0.35 : 0.45 + r() * 0.45,
        zij = new T.Vector3(Math.cos(w), 0, Math.sin(w)),
        nd = d
          .clone()
          .multiplyScalar(Math.cos(open))
          .addScaledVector(zij, Math.sin(open))
          .add(new T.Vector3(0, 0.12, 0))
          .normalize();
      groei(i % 2 && diep < 4 ? m : e, nd, l * (diep > 3 ? 0.62 : 0.6 + r() * 0.16), s * 0.5, diep - 1);
    }
  };
  groei(
    new T.Vector3(0, -0.02, 0),
    new T.Vector3((r() - 0.5) * 0.08, 1, (r() - 0.5) * 0.08).normalize(),
    0.36,
    0.022,
    4,
  );
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  return g;
};
let vormen: T.BufferGeometry[] | null = null;
export function bomen(w: Wereld, r: () => number, l: [number, number, number][]): void {
  vormen ??= [5, 17, 29].map(kale);
  const stof = new T.MeshStandardMaterial({ color: '#6b5b4c', roughness: 1 }),
    o = new T.Object3D();
  vormen.forEach((g, k) => {
    const q = l.filter((_, i) => i % 3 === k);
    if (!q.length) return;
    const m = new T.InstancedMesh(g.clone(), stof, q.length);
    q.forEach(([x, z, h], i) => {
      o.position.set(x, 0, z);
      o.rotation.set(0, r() * 6.28, 0);
      o.scale.set(h * 1.15, h, h * 1.15);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.castShadow = true;
    w.zet(m, 0.2);
  });
}
