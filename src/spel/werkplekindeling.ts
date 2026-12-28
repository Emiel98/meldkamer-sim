/** De wand is een rooster van 12 bij 12 vakken; panelen mogen elkaar niet overlappen. Een paneel dat er niet in staat, is verborgen. */
export type Vak = { x: number; y: number; w: number; h: number };
export const PANELEN = ['m-lijst', 'm-kaart', 'm-bord', 'm-aanname', 'm-incident', 'm-inzet'] as const;
export type Indeling = Record<string, Vak>;
export const standaardIndeling = (): Indeling =>
  Object.fromEntries(PANELEN.map((k, i) => [k, { x: (i % 3) * 4, y: i < 3 ? 0 : 5, w: 4, h: i < 3 ? 5 : 7 }]));
const botst = (a: Vak, b: Vak): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export function geldigeIndeling(v: unknown): v is Indeling {
  if (!v || typeof v !== 'object') return false;
  const l = v as Indeling,
    er = PANELEN.filter((k) => k in l);
  return (
    !!er.length &&
    er.every((k, i) => {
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
        !er.slice(i + 1).some((j) => l[j] && botst(a, l[j]))
      );
    })
  );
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
  // Ligt daar al een paneel, dan ruilen ze van plek en maat. Zo past het altijd.
  if (!maat) {
    const mx = b.x + b.w / 2,
      my = b.y + b.h / 2,
      ander = PANELEN.find((j) => {
        const q = l[j];
        return !!q && j !== k && mx >= q.x && mx < q.x + q.w && my >= q.y && my < q.y + q.h;
      });
    if (ander) return { ...l, [k]: { ...l[ander] }, [ander]: { ...a } };
  }
  return l;
}

type As = 'x' | 'y';
const MAATVAN = { x: 'w', y: 'h' } as const;
/** Raken twee vakken elkaar langs deze as, dus liggen ze naast (x) of onder (y) elkaar? */
const naast = (a: Vak, b: Vak, as: As): boolean => {
  const q = as === 'x' ? 'y' : 'x',
    m = MAATVAN[q];
  return a[q] < b[q] + b[m] && a[q] + a[m] > b[q];
};
/** Verschuift de scheiding rechts van of onder een paneel. De buren aan de overkant geven ruimte of krijgen die. */
export function schuifRand(l: Indeling, k: string, as: As, d: number): Indeling {
  const a = l[k],
    m = MAATVAN[as];
  if (!a || !d) return l;
  const rand = a[as] + a[m],
    ids = PANELEN.filter((j) => l[j]);
  if (rand >= 12 && d > 0) return l;
  // Alles wat aan dezelfde doorlopende scheiding ligt, beweegt mee.
  const voor = new Set<string>([k]),
    na = new Set<string>();
  for (let groeit = true; groeit;) {
    groeit = false;
    for (const j of ids) {
      const v = l[j];
      if (v[as] === rand && !na.has(j) && [...voor].some((i) => naast(l[i], v, as))) {
        na.add(j);
        groeit = true;
      }
      if (v[as] + v[m] === rand && !voor.has(j) && [...na].some((i) => naast(l[i], v, as))) {
        voor.add(j);
        groeit = true;
      }
    }
  }
  const min = Math.max(...[...voor].map((j) => 2 - l[j][m])),
    max = Math.min(12 - rand, ...[...na].map((j) => l[j][m] - 2));
  for (let n = Math.max(min, Math.min(max, d)); n; n -= Math.sign(n)) {
    const uit = { ...l };
    for (const j of voor) uit[j] = { ...l[j], [m]: l[j][m] + n };
    for (const j of na) uit[j] = { ...l[j], [as]: l[j][as] + n, [m]: l[j][m] - n };
    if (geldigeIndeling(uit)) return uit;
  }
  return l;
}

/** Haalt een paneel weg. Buren die precies langs een hele kant liggen, nemen de plek in. */
export function verberg(l: Indeling, k: string): Indeling {
  const a = l[k];
  if (!a || PANELEN.filter((j) => l[j]).length < 2) return l;
  const uit = { ...l };
  delete uit[k];
  for (const as of ['x', 'y'] as const) {
    const m = MAATVAN[as],
      q = as === 'x' ? 'y' : 'x',
      n = MAATVAN[q],
      binnen = (v: Vak): boolean => v[q] >= a[q] && v[q] + v[n] <= a[q] + a[n];
    for (const eerst of [true, false]) {
      const buren = PANELEN.filter(
        (j) => uit[j] && binnen(uit[j]) && (eerst ? uit[j][as] + uit[j][m] === a[as] : uit[j][as] === a[as] + a[m]),
      );
      if (buren.reduce((s, j) => s + uit[j][n], 0) !== a[n]) continue;
      for (const j of buren) uit[j] = { ...uit[j], [as]: eerst ? uit[j][as] : a[as], [m]: uit[j][m] + a[m] };
      return uit;
    }
  }
  return uit;
}
/** Zet een paneel terug: op een lege plek, of anders in de helft van het grootste paneel. */
export function toon(l: Indeling, k: string): Indeling {
  if (l[k] || !(PANELEN as readonly string[]).includes(k)) return l;
  let best: Vak | null = null;
  for (let y = 0; y <= 10; y++)
    for (let x = 0; x <= 10; x++)
      for (let w = 2; x + w <= 12; w++)
        for (let h = 2; y + h <= 12; h++) {
          const v = { x, y, w, h };
          if (PANELEN.some((j) => l[j] && botst(v, l[j]))) break;
          if (!best || w * h > best.w * best.h) best = v;
        }
  if (best) return { ...l, [k]: best };
  const groot = PANELEN.filter((j) => l[j] && Math.max(l[j].w, l[j].h) >= 4).sort(
    (a, b) => l[b].w * l[b].h - l[a].w * l[a].h,
  )[0];
  if (!groot) return standaardIndeling();
  const g = l[groot],
    as: As = g.w >= g.h ? 'x' : 'y',
    m = MAATVAN[as],
    half = Math.floor(g[m] / 2);
  return { ...l, [groot]: { ...g, [m]: half }, [k]: { ...g, [as]: g[as] + half, [m]: g[m] - half } };
}

/** Elke rol en elke schermmaat houdt een eigen indeling. */
export const schermmaat = (breed: number): 'smal' | 'gewoon' | 'breed' =>
  breed < 1500 ? 'smal' : breed < 2300 ? 'gewoon' : 'breed';
