/** Haalt lichte achtergrond weg vanaf de randen. Wit op het voertuig zelf blijft staan, want daar kom je van buiten niet bij. */
export function zonderWit(p: Uint8ClampedArray, b: number, h: number): void {
  const licht = (i: number): boolean => {
      const [r, g, bl, a] = [p[i * 4], p[i * 4 + 1], p[i * 4 + 2], p[i * 4 + 3]];
      return a < 20 || (Math.min(r, g, bl) >= 232 && Math.max(r, g, bl) - Math.min(r, g, bl) <= 14);
    },
    gezien = new Uint8Array(b * h),
    rij: number[] = [],
    kijk = (i: number): void => {
      if (gezien[i] || !licht(i)) return;
      gezien[i] = 1;
      rij.push(i);
    };
  for (let x = 0; x < b; x++) {
    kijk(x);
    kijk((h - 1) * b + x);
  }
  for (let y = 0; y < h; y++) {
    kijk(y * b);
    kijk(y * b + b - 1);
  }
  while (rij.length) {
    const i = rij.pop()!,
      x = i % b;
    p[i * 4 + 3] = 0;
    if (x) kijk(i - 1);
    if (x < b - 1) kijk(i + 1);
    if (i >= b) kijk(i - b);
    if (i < b * (h - 1)) kijk(i + b);
  }
  // De rand eromheen is een mengsel met wit. Hoe lichter, hoe doorzichtiger.
  for (let i = 0; i < b * h; i++) {
    if (gezien[i]) continue;
    const x = i % b;
    if ((x && gezien[i - 1]) || (x < b - 1 && gezien[i + 1]) || gezien[i - b] || gezien[i + b])
      p[i * 4 + 3] = Math.min(p[i * 4 + 3], 255 - Math.min(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]));
  }
}
