import type { LL } from './gebied';

/** Van lengte en breedte naar het Rijksdriehoeksstelsel, in meters. Op een halve meter goed, en dat is genoeg voor de drone. */
export function naarRD([lon, lat]: LL): [x: number, y: number] {
  const f = 0.36 * (lat - 52.1551744),
    l = 0.36 * (lon - 5.38720621),
    som = (k: [number, number, number][]): number => k.reduce((a, [p, q, c]) => a + c * f ** p * l ** q, 0);
  return [
    155000 +
      som([
        [0, 1, 190094.945],
        [1, 1, -11832.228],
        [2, 1, -114.221],
        [0, 3, -32.391],
        [1, 0, -0.705],
        [3, 1, -2.34],
        [1, 3, -0.608],
        [0, 2, -0.008],
        [2, 3, 0.148],
      ]),
    463000 +
      som([
        [1, 0, 309056.544],
        [0, 2, 3638.893],
        [2, 0, 73.077],
        [1, 2, -157.984],
        [3, 0, 59.788],
        [0, 1, 0.433],
        [2, 2, -6.439],
        [1, 1, -0.032],
        [0, 4, 0.092],
        [1, 4, -0.054],
      ]),
  ];
}
/** Alles rond één plek, in meters vanaf het midden: x naar het oosten, z naar het zuiden. */
export interface DronePlek {
  v: 1;
  /** gebouwdelen: omtrek als x, z, x, z; hoogte per hoek; bij welk pand het hoort */ huizen: {
    p: number[];
    h: number[];
    g: number;
  }[];
  /** wegen: naam, soort (`a` snelweg, `r` rijbaan, `p` pad) en de lijn */ /** omtrek van sloten, grachten en plassen: daar staat niemand */ water: number[][];
  wegen: { n: string; s: 'a' | 'r' | 'p'; p: number[] }[];
  /** bomen die er echt staan: x, z, x, z */ bomen?: number[];
  /** hoogtes gemeten, geschat, of geen gebouwen gevonden */ bron: 'gemeten' | 'geschat' | '';
}
/** Zijde van de scherpe foto en van de foto daaromheen, in meters. */
export const DICHT = 160,
  VER = 520;
