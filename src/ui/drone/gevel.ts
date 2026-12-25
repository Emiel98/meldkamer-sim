import type * as T from 'three';
import { dobbel, doek, spikkel } from './wereld';

/* Gevels met echte maten: bakstenen van 21 bij 6 cm, deuren, kozijnen, gordijnen en lucht in het glas. Eén keer getekend. */
type G = CanvasRenderingContext2D;
type R = () => number;
export interface Gevel {
  kl: T.CanvasTexture;
  licht: T.CanvasTexture;
  /** meters per vak, en hoeveel vakken er naast en boven elkaar staan */ cel: number;
  hoog: number;
  nb: number;
  nh: number;
}
export type Muursoort = 'huis' | 'kaal' | 'flat';
const steen = (g: G, r: R, w: number, h: number): void => {
  g.fillStyle = '#a79f96';
  g.fillRect(0, 0, w, h);
  for (let b = 0; b * 5 < h; b++)
    for (let a = -1; a < w / 17; a++) {
      const l = 176 + r() * 38 - (r() < 0.08 ? 34 : 0);
      g.fillStyle = `rgb(${l},${l * 0.94},${l * 0.9})`;
      g.fillRect(a * 17 + (b % 2) * 8.5, b * 5, 16.2, 4.2);
    }
  for (let i = 0; i < w / 40; i++) {
    const x = r() * w,
      y = r() * h,
      s = 30 + r() * 90,
      v = g.createRadialGradient(x, y, 0, x, y, s);
    v.addColorStop(0, r() < 0.5 ? '#0000001c' : '#ffffff16');
    v.addColorStop(1, '#0000');
    g.fillStyle = v;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
};
const KOZIJN = ['#ecebe5', '#ecebe5', '#e6e2d6', '#3f4a50', '#31463c'];
/** Glas met lucht en huizen van de overkant erin, en soms een gordijn. `e` is wat 's avonds licht geeft. */
function glas(g: G, e: G, r: R, x: number, y: number, w: number, h: number, aan: number): void {
  const v = g.createLinearGradient(0, y, 0, y + h);
  v.addColorStop(0, '#8fa3b1');
  v.addColorStop(0.32, '#6d818e');
  v.addColorStop(0.42, '#34414a');
  v.addColorStop(1, '#1a2227');
  g.fillStyle = v;
  g.fillRect(x, y, w, h);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = '#2f3a41';
  for (let a = x - 10; a < x + w; a += 14 + r() * 22) g.fillRect(a, y + h * (0.24 + r() * 0.2), 12 + r() * 24, h);
  g.fillStyle = '#ffffff14';
  g.beginPath();
  g.moveTo(x + w * 0.1, y + h);
  g.lineTo(x + w * 0.5, y);
  g.lineTo(x + w * 0.72, y);
  g.lineTo(x + w * 0.32, y + h);
  g.fill();
  const k = r();
  if (k < 0.45) {
    g.fillStyle = ['#d9d4c8', '#b9b2a4', '#8d8f94', '#c9b9a3'][Math.floor(r() * 4)];
    const b = w * (0.12 + r() * 0.12);
    for (const [a, c] of [
      [x, 1],
      [x + w - b, -1],
    ]) {
      g.globalAlpha = 0.82;
      g.fillRect(a, y, b, h);
      g.globalAlpha = 0.18;
      g.fillStyle = '#000';
      for (let q = 3; q < b; q += 6) g.fillRect(a + (c > 0 ? q : b - q), y, 2, h);
      g.fillStyle = '#cfc9bc';
    }
    g.globalAlpha = 1;
  } else if (k < 0.66) {
    g.fillStyle = '#e8e6df';
    g.globalAlpha = 0.72;
    g.fillRect(x, y, w, h * (0.2 + r() * 0.5));
    g.globalAlpha = 1;
  }
  g.restore();
  if (r() < aan) {
    const q = e.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, '#ffc27a');
    q.addColorStop(1, '#d98a45');
    e.fillStyle = r() < 0.2 ? '#8fb0ff' : q;
    e.fillRect(x, y, w, h);
  }
}
/** Raam in de muur: rollaag erboven, kozijn, schaduw in de dag en een dorpel. */
function raam(
  g: G,
  e: G,
  r: R,
  x: number,
  y: number,
  w: number,
  h: number,
  delen: number,
  kl: string,
  aan: number,
): void {
  g.fillStyle = '#8c8279';
  for (let a = 0; a < w + 12; a += 6) g.fillRect(x - 6 + a, y - 17, 5, 15);
  const k = 5;
  g.fillStyle = kl;
  g.fillRect(x, y, w, h);
  const b = (w - k * (delen + 1)) / delen;
  for (let i = 0; i < delen; i++) {
    const a = x + k + i * (b + k);
    if (i === 0 && h > 90) {
      glas(g, e, r, a, y + k + 26, b, h - k * 2 - 26, aan);
      glas(g, e, r, a, y + k, b, 21, aan);
    } else glas(g, e, r, a, y + k, b, h - k * 2, aan);
  }
  e.fillStyle = '#000';
  for (let i = 1; i < delen; i++) e.fillRect(x + i * (b + k), y, k, h);
  const s = g.createLinearGradient(0, y, 0, y + 12);
  s.addColorStop(0, '#000a');
  s.addColorStop(1, '#0000');
  g.fillStyle = s;
  g.fillRect(x, y, w, 12);
  g.fillStyle = '#0005';
  g.fillRect(x, y, 3, h);
  g.fillStyle = '#c9c4ba';
  g.fillRect(x - 5, y + h, w + 10, 6);
  g.fillStyle = '#0006';
  g.fillRect(x - 5, y + h + 6, w + 10, 3);
}
function deur(g: G, e: G, r: R, x: number, y: number, w: number, h: number, kl: string): void {
  g.fillStyle = kl;
  g.fillRect(x - 5, y - 5, w + 10, h + 5);
  const d = ['#2f4a3c', '#3b4a5c', '#6b2f2a', '#8a6a48', '#d8d5cc', '#2b2e31'][Math.floor(r() * 6)];
  g.fillStyle = d;
  g.fillRect(x, y + 34, w, h - 34);
  glas(g, e, r, x, y, w, 29, 0.45);
  g.fillStyle = '#0003';
  for (const q of [0.52, 0.76]) g.fillRect(x + 9, y + h * q, w - 18, h * 0.17);
  glas(g, e, r, x + 12, y + 46, w - 24, h * 0.26, 0.3);
  g.fillStyle = '#d9d7cf';
  g.fillRect(x + 6, y + h * 0.56, 4, 9);
  g.fillRect(x + w * 0.35, y + h * 0.71, w * 0.3, 4);
  g.fillStyle = '#a5a29b';
  g.fillRect(x - 5, y + h, w + 10, 6);
  const s = g.createLinearGradient(0, y, 0, y + 16);
  s.addColorStop(0, '#000b');
  s.addColorStop(1, '#0000');
  g.fillStyle = s;
  g.fillRect(x - 2, y, w + 4, 16);
}
/** De tekening van wat licht geeft is half zo groot. */
const gevel = (
  nb: number,
  nh: number,
  px: number,
  cel: number,
  hoog: number,
  teken: (g: G, e: G, w: number, h: number) => void,
): Gevel => {
  let licht!: T.CanvasTexture;
  const W = nb * px,
    H = nh * px,
    kl = doek(W, H, (g) => {
      licht = doek(W / 2, H / 2, (e) => {
        e.scale(0.5, 0.5);
        e.fillStyle = '#000';
        e.fillRect(0, 0, W, H);
        teken(g, e, W, H);
      });
    });
  kl.anisotropy = 8;
  return { kl, licht, cel, hoog, nb, nh };
};
const maak = (): Record<Muursoort, Gevel> => {
  const r = dobbel(7),
    P = 256;
  return {
    /* Rijen lopen van boven naar onder: de onderste rij is de begane grond. */
    huis: gevel(8, 4, P, 3.1, 2.88, (g, e, w, h) => {
      steen(g, r, w, h);
      for (let x = 0; x < 8; x++) {
        const kl = KOZIJN[(x >> 1) % KOZIJN.length],
          X = x * P;
        for (let y = 0; y < 3; y++) {
          const Y = y * P,
            k = (x + (y > 1 ? 0 : 3)) % 4;
          if (k === 0) raam(g, e, r, X + 48, Y + 62, 160, 122, 2, kl, 0.3);
          else if (k === 1) {
            raam(g, e, r, X + 30, Y + 58, 76, 128, 1, kl, 0.3);
            raam(g, e, r, X + 150, Y + 58, 76, 128, 1, kl, 0.3);
          } else if (k === 2) raam(g, e, r, X + 34, Y + 66, 188, 112, 3, kl, 0.3);
          else raam(g, e, r, X + 78, Y + 60, 100, 130, 1, kl, 0.3);
        }
        const Y = 3 * P;
        g.fillStyle = '#5d5a57';
        g.fillRect(X, Y + P - 20, P, 20);
        g.fillStyle = '#0003';
        g.fillRect(X, Y + P - 21, P, 2);
        if (x % 2 === 0) {
          deur(g, e, r, X + 26, Y + 62, 78, 188, kl);
          raam(g, e, r, X + 144, Y + 76, 84, 114, 1, kl, 0.4);
        } else if (x === 5) {
          g.fillStyle = '#e4e1d8';
          g.fillRect(X + 22, Y + 62, 212, 194);
          g.fillStyle = '#7d8a90';
          g.fillRect(X + 28, Y + 68, 200, 188);
          g.fillStyle = '#0003';
          for (let q = 78; q < 250; q += 20) g.fillRect(X + 28, Y + q, 200, 3);
        } else raam(g, e, r, X + 24, Y + 66, 208, 134, 2, kl, 0.5);
        g.fillStyle = '#8f9498';
        if (x % 3 === 1) {
          g.fillRect(X + 6, 0, 8, h - 8);
          g.fillStyle = '#0004';
          g.fillRect(X + 12, 0, 3, h - 8);
        }
      }
    }),
    kaal: gevel(2, 2, P, 3, 3, (g, _, w, h) => steen(g, r, w, h)),
    flat: gevel(4, 4, P, 5.4, 2.88, (g, e, w, h) => {
      g.fillStyle = '#c4beb3';
      g.fillRect(0, 0, w, h);
      spikkel(g, w, h, r, 9000, 0.14, ['#a49c90', '#dcd6cb', '#928b80']);
      for (let y = 0; y < 4; y++) {
        const Y = y * P;
        g.fillStyle = '#dedacf';
        g.fillRect(0, Y, w, 18);
        g.fillStyle = '#0005';
        g.fillRect(0, Y + 18, w, 5);
        for (let x = 0; x < 4; x++) {
          const X = x * P;
          if (y === 3 && x === 1) {
            g.fillStyle = '#4a4f53';
            g.fillRect(X + 40, Y + 50, 176, 206);
            glas(g, e, r, X + 48, Y + 58, 78, 192, 0.9);
            glas(g, e, r, X + 131, Y + 58, 78, 192, 0.9);
            continue;
          }
          raam(g, e, r, X + 22, Y + 60, 118, 116, 2, '#ebe9e2', 0.4);
          raam(g, e, r, X + 168, Y + 48, 62, 196, 1, '#ebe9e2', 0.3);
          g.fillStyle = ['#8f5a42', '#6e7a80', '#8f5a42', '#a88a5c'][x];
          g.fillRect(X + 20, Y + 188, 122, 50);
          g.fillStyle = '#0002';
          g.fillRect(X + 20, Y + 188, 122, 4);
          if (x % 2) {
            g.fillStyle = '#4e565bcc';
            for (let q = X + 150; q < X + 250; q += 7) g.fillRect(q, Y + 158, 2, 90);
            g.fillRect(X + 148, Y + 154, 104, 6);
          }
        }
      }
    }),
  };
};
let gevels: Record<Muursoort, Gevel> | null = null;
/** De tekeningen voor de muren, één keer gemaakt. */
export const muurtekening = (): Record<Muursoort, Gevel> => (gevels ??= maak());
