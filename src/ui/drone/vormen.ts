import * as T from 'three';

/* Voertuigen als echte 3D-vormen, gemaakt met scripts/wagens. De vorm bestaat uit delen met elk een stof; elk punt weet hoeveel lucht het ziet, dus hoeken en de onderkant worden vanzelf donker. */
export type Stof =
  | 'lak'
  | 'glas'
  | 'zwart'
  | 'chroom'
  | 'lens'
  | 'koplamp'
  | 'achterlicht'
  | 'binnen'
  | 'blauw'
  | 'rubber'
  | 'alu'
  | 'plaat'
  | 'oranje'
  | 'rolluik'
  | 'velg'
  | 'dagrij'
  | 'lak2'
  | 'oranje2';
export interface Vormkop {
  n: number;
  i: number;
  groep: [Stof, number, number][];
  l: number;
  b: number;
  h: number;
  /** per as: plaats, hoogte en halve breedte */ as: [number, number, number][];
  band: [number, number];
  velg: string;
  voor: number;
  achter: number;
  plaat: [number, number][];
  oog: [number, number, number];
  dak: [number, number][];
}
export interface Autovorm {
  kop: Vormkop;
  delen: [Stof, T.BufferGeometry][];
}
export function leesVorm(b: ArrayBuffer): Autovorm {
  const l = new Uint32Array(b, 0, 1)[0],
    kop = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))) as Vormkop;
  let o = 4 + l;
  const n = kop.n;
  const u = new Uint8Array(b),
    stap = (lagen: number, aantal: number, uit: (nr: number, v: number) => void): void => {
      const m = n * aantal;
      for (let c = 0; c < aantal; c++) {
        let som = 0;
        for (let k = 0; k < n; k++) {
          const q = c * n + k;
          let d = 0;
          for (let h = lagen - 1; h >= 0; h--) d = d * 256 + u[o + h * m + q];
          som += d & 1 ? -(d + 1) / 2 : d / 2;
          uit(k * aantal + c, som);
        }
      }
      o += m * lagen;
    };
  const p = new Float32Array(n * 3),
    i = new Uint32Array(kop.i),
    no = new Int8Array(n * 3),
    a = new Uint8Array(n);
  stap(3, 3, (k, v) => {
    p[k] = v / 2000;
  });
  let hoog = 0;
  for (let k = 0; k < kop.i; k++) {
    const v = hoog - (u[o + k] + u[o + kop.i + k] * 256 + u[o + 2 * kop.i + k] * 65536);
    i[k] = v;
    if (v === hoog) hoog++;
  }
  o += kop.i * 3;
  stap(2, 3, (k, v) => {
    no[k] = v;
  });
  stap(2, 1, (k, v) => {
    a[k] = v;
  });
  const pos = new T.BufferAttribute(p, 3),
    nor = new T.BufferAttribute(no, 3, true),
    ao = new T.BufferAttribute(a, 1, true);
  return {
    kop,
    delen: kop.groep.map(([st, van, aantal]) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', pos);
      g.setAttribute('normal', nor);
      g.setAttribute('ao', ao);
      g.setIndex(new T.BufferAttribute(i.slice(van, van + aantal), 1));
      g.boundingSphere = new T.Sphere(new T.Vector3(0, kop.h / 2, (kop.voor + kop.achter) / 2), kop.l * 0.75);
      g.boundingBox = new T.Box3(new T.Vector3(-kop.b / 2, 0, kop.achter), new T.Vector3(kop.b / 2, kop.h, kop.voor));
      return [st, g];
    }),
  };
}
/** Haalt een vorm op en pakt hem uit. */
export async function haalVorm(url: string): Promise<Autovorm> {
  const r = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!r.ok || !r.body) throw new Error(`vorm ${r.status}`);
  const b = await r.arrayBuffer(),
    k = new Uint8Array(b, 0, 2);
  return leesVorm(
    k[0] === 0x1f && k[1] === 0x8b
      ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      : b,
  );
}
/** Schaduw uit de vorm zelf, en voor de lak een tekening die van opzij, voor en achter op de wagen valt. */
export function metSchaduw<M extends T.MeshStandardMaterial>(
  m: M,
  tekening?: { kaart: T.Texture; /** z0, lengte, hoogte, halve breedte */ maat: T.Vector4; gloei: { value: number } },
): M {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float ao; varying float vAo; varying vec3 vPlek; varying vec3 vKant;',
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo = ao; vPlek = position; vKant = normal;');
    let f = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying float vAo; varying vec3 vPlek; varying vec3 vKant;${tekening ? ' uniform sampler2D kaart; uniform vec4 maat; uniform float gloei; vec3 striping = vec3(0.0);' : ''}`,
      )
      .replace(
        '#include <aomap_fragment>',
        '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= vAo; reflectedLight.indirectSpecular *= vAo * vAo; reflectedLight.directDiffuse *= mix(0.45, 1.0, vAo); reflectedLight.directSpecular *= vAo;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect *= vAo * vAo;\n#endif',
      );
    if (tekening) {
      // Kaart: boven links en rechts, onder voor, achter en het dak.
      f = f
        .replace(
          '#include <map_fragment>',
          `vec3 kt = normalize(vKant); vec2 zij = vec2((vPlek.z - maat.x) / maat.y, vPlek.y / maat.z), kop = vec2(vPlek.x / maat.w * 0.5 + 0.5, vPlek.y / maat.z), dk = vec2(vPlek.x / maat.w * 0.5 + 0.5, (vPlek.z - maat.x) / maat.y);
        vec2 u; if (abs(kt.x) > 0.46) u = vec2(kt.x > 0.0 ? 1.0 - zij.x : zij.x, clamp(zij.y, 0.0, 1.0) * 0.25 + (kt.x > 0.0 ? 0.75 : 0.5)); else if (kt.y > 0.82) u = vec2(0.66 + dk.x * 0.33, dk.y * 0.5); else u = vec2((kt.z > 0.0 ? kop.x : 1.0 - kop.x) * 0.32 + (kt.z > 0.0 ? 0.0 : 0.33), clamp(kop.y, 0.0, 1.0) * 0.5);
        vec3 px = dFdx(vPlek), py = dFdy(vPlek); vec2 gx, gy; if (abs(kt.x) > 0.46) { vec2 q = vec2(1.0 / maat.y, 0.25 / maat.z); gx = px.zy * q; gy = py.zy * q; } else if (kt.y > 0.82) { vec2 q = vec2(0.165 / maat.w, 0.5 / maat.y); gx = px.xz * q; gy = py.xz * q; } else { vec2 q = vec2(0.16 / maat.w, 0.5 / maat.z); gx = px.xy * q; gy = py.xy * q; }
        vec4 kl = textureGrad(kaart, u, gx, gy); diffuseColor.rgb = kl.rgb; striping = kl.rgb;`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance += striping * gloei;',
        );
      Object.assign(s.uniforms, {
        kaart: { value: tekening.kaart },
        maat: { value: tekening.maat },
        gloei: tekening.gloei,
      });
    }
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => (tekening ? 'wagenlak' : 'wagendeel');
  return m;
}
