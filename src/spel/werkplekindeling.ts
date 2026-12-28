/** De wand is een rooster van 12 bij 12 vakken; panelen mogen elkaar niet overlappen. */
export type Vak = { x: number; y: number; w: number; h: number };
export const PANELEN = ['m-lijst', 'm-kaart', 'm-bord', 'm-aanname', 'm-incident', 'm-inzet'] as const;
export type Indeling = Record<string, Vak>;
export const standaardIndeling = (): Indeling =>
  Object.fromEntries(PANELEN.map((k, i) => [k, { x: (i % 3) * 4, y: i < 3 ? 0 : 5, w: 4, h: i < 3 ? 5 : 7 }]));
const botst = (a: Vak, b: Vak): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export function geldigeIndeling(v: unknown): v is Indeling {
  if (!v || typeof v !== 'object') return false;
  const l = v as Indeling;
  return PANELEN.every((k, i) => {
    const a = l[k];
    return (
      !!a &&
      [a.x, a.y, a.w, a.h].every(Number.isInteger) &&
      a.x >= 0 &&
      a.y >= 0 &&
      a.w >= 2 &&
      a.h >= 2 &&
      a.x + a.w <= 12 &&
      a.y + a.h <= 12 &&
      !PANELEN.slice(i + 1).some((j) => l[j] && botst(a, l[j]))
    );
  });
}
export function verplaats(l: Indeling, k: string, dx: number, dy: number, maat: boolean): Indeling {
  const a = l[k];
  if (!a) return l;
  const klem = (n: number, min: number, max: number): number => Math.max(min, Math.min(max, n));
  const b = maat
    ? { ...a, w: klem(a.w + dx, 2, 12 - a.x), h: klem(a.h + dy, 2, 12 - a.y) }
    : { ...a, x: klem(a.x + dx, 0, 12 - a.w), y: klem(a.y + dy, 0, 12 - a.h) };
  const n = { ...l, [k]: b };
  if (geldigeIndeling(n)) return n;
  // Bij slepen naar een even groot bezet vak ruilen de panelen.
  if (!maat) {
    const ander = PANELEN.find((j) => j !== k && l[j].w === a.w && l[j].h === a.h && botst(b, l[j]));
    if (ander) {
      const ruil = { ...l, [k]: { ...l[ander] }, [ander]: { ...a } };
      if (geldigeIndeling(ruil)) return ruil;
    }
  }
  return l;
}
