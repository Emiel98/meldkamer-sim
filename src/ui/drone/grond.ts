import * as T from 'three';
import { dobbel, doek } from './wereld';

/* De luchtfoto is tien centimeter per punt. Van dichtbij wordt dat vaag. Daarom krijgt hij hier een scherpere rand en een fijne
   structuur: korrel op steen, halmen op gras en pannen op een schuin dak. Van ver zie je gewoon de foto. */
let fijn: T.CanvasTexture | null = null;
/** Rood is korrel, groen is gras, blauw is dakpannen. Alles is rond de helft, dus gemiddeld blijft de foto even licht. */
const structuur = (): T.CanvasTexture => {
  if (fijn) return fijn;
  const N = 512,
    r = dobbel(31),
    g0 = new Float32Array(N * N),
    g1 = new Float32Array(N * N),
    ruis = (v: Float32Array, cel: number, sterk: number): void => {
      const n = N / cel,
        k = Array.from({ length: n * n }, () => r() - 0.5);
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const fx = x / cel,
            fy = y / cel,
            a = Math.floor(fx),
            b = Math.floor(fy),
            u = fx - a,
            w = fy - b,
            q = (i: number, j: number): number => k[((b + j) % n) * n + ((a + i) % n)];
          v[y * N + x] += ((q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - w) + (q(0, 1) * (1 - u) + q(1, 1) * u) * w) * sterk;
        }
    };
  ruis(g0, 1, 0.55);
  ruis(g0, 2, 0.4);
  ruis(g0, 16, 0.18);
  ruis(g0, 64, 0.16);
  ruis(g1, 2, 0.5);
  ruis(g1, 8, 0.34);
  ruis(g1, 32, 0.24);
  for (let i = 0; i < 5200; i++) {
    let x = r() * N,
      y = r() * N;
    const h = r() * 6.28,
      l = 5 + r() * 9,
      kl = (r() - 0.42) * 0.5;
    for (let t = 0; t < l; t++) {
      g1[(Math.floor(y) & (N - 1)) * N + (Math.floor(x) & (N - 1))] += kl;
      x += Math.cos(h);
      y += Math.sin(h);
    }
  }
  fijn = doek(N, N, (g) => {
    const b = g.createImageData(N, N);
    for (let i = 0; i < N * N; i++) {
      const x = i % N,
        y = (i - x) / N,
        px = x % 32,
        py = y % 42,
        rij = Math.floor(y / 42),
        pan =
          py > 36
            ? 0.18
            : 0.5 +
              Math.sin((px / 32) * Math.PI * 2) * 0.17 +
              ((Math.floor(x / 32) * 7 + rij * 13) % 5) * 0.03 -
              0.03 +
              (py < 4 ? 0.1 : 0);
      b.data[i * 4] = 128 + g0[i] * 190;
      b.data[i * 4 + 1] = 128 + g1[i] * 170;
      b.data[i * 4 + 2] = pan * 255;
      b.data[i * 4 + 3] = 255;
    }
    g.putImageData(b, 0, 0);
  });
  fijn.colorSpace = T.NoColorSpace;
  fijn.anisotropy = 8;
  return fijn;
};
/** Materiaal voor grond of dak. `maat` is hoeveel meter de foto breed is. Een dak heeft per punt `pan`: hoe schuin het is en waar de pannen liggen. */
export function fotostof(
  foto: T.Texture,
  maat: number,
  dak: boolean,
  o: T.MeshStandardMaterialParameters = {},
): T.MeshStandardMaterial {
  const m = new T.MeshStandardMaterial({ map: foto, roughness: 1, ...o }),
    f = { value: structuur() };
  m.onBeforeCompile = (s) => {
    s.uniforms.fijn = f;
    s.uniforms.maat = { value: maat };
    if (dak)
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 pan;varying vec3 vPan;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvPan=pan;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nuniform sampler2D fijn;uniform float maat;${dak ? 'varying vec3 vPan;' : ''}`,
      )
      .replace(
        '#include <map_fragment>',
        `vec3 f0=texture2D(map,vMapUv).rgb,zacht=texture2D(map,vMapUv,2.6).rgb,k=clamp(f0+(f0-zacht)*.55,f0*.45,f0*1.7+.02);
      float groen=smoothstep(.0,.035,k.g-max(k.r,k.b)*.99);vec2 q=vMapUv*maat;vec3 d=texture2D(fijn,q/2.6).rgb,e=texture2D(fijn,q/9.).rgb;
      ${dak ? 'float p=texture2D(fijn,vPan.yz/4.).b;k*=mix(.8+.4*mix(d.r,e.r,.4),.62+.8*p,vPan.x);' : 'k*=mix(.74+.52*mix(d.r,e.r,.35),.42+1.16*mix(d.g,e.g,.4),groen);'}
      diffuseColor.rgb*=k;`,
      );
  };
  m.customProgramCacheKey = () => `foto${dak}`;
  return m;
}
