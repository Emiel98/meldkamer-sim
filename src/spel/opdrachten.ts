import { dienstAan } from './dienstaan';
import { ROLDIENST, type Dienst, type Rol } from './eenheden';
import { kenmerken, type Tel } from './eretekens';

/** Weekopdrachten: elke week een paar doelen, met geld als je ze haalt. De server telt mee bij elke betaalde melding; het scherm laat alleen zien wat er staat. */
export type Weeksoort = Exclude<Tel, 'top'>;
export interface Opdracht {
  id: string;
  tel: Weeksoort;
  n: number;
  /** vanaf welk cijfer een melding telt */ min: number;
  geld: number;
}
export interface WeekRegels {
  aan: boolean;
  /** zoveel opdrachten kiest het spel zelf, elke week andere */ vanzelf: number;
  /** procent van de gewone beloning voor die opdrachten */ maal: number;
  /** opdrachten van het beheer zelf, die blijven tot het beheer ze weghaalt */ eigen: Opdracht[];
  /** procent erbij per trede van het korps, voor wat het spel kiest */ stijgt?: number;
}
export const STANDAARDWEEK: WeekRegels = { aan: true, vanzelf: 3, maal: 100, eigen: [] };
export const MAXWEEKEIGEN = 5;
/** Hoe het in een zin heet: één en meer. */
export const WEEKSOORT: Record<Weeksoort, { naam: string; een: string; meer: string }> = {
  alles: { naam: 'Alle meldingen', een: 'melding', meer: 'meldingen' },
  po: { naam: 'Politie', een: 'melding voor de politie', meer: 'meldingen voor de politie' },
  br: { naam: 'Brandweer', een: 'melding voor de brandweer', meer: 'meldingen voor de brandweer' },
  am: { naam: 'Ambulance', een: 'melding voor de ambulance', meer: 'meldingen voor de ambulance' },
  brand: { naam: 'Branden', een: 'brand', meer: 'branden' },
  reanimatie: { naam: 'Reanimaties', een: 'reanimatie', meer: 'reanimaties' },
  bevalling: { naam: 'Bevallingen', een: 'bevalling', meer: 'bevallingen' },
  kwijt: { naam: 'Vermissingen', een: 'vermissing', meer: 'vermissingen' },
  water: { naam: 'Op en in het water', een: 'melding op of in het water', meer: 'meldingen op of in het water' },
  dier: { naam: 'Dieren', een: 'melding over een dier', meer: 'meldingen over dieren' },
  groot: { naam: 'Grote incidenten', een: 'groot incident', meer: 'grote incidenten' },
  jacht: { naam: 'Achtervolgingen', een: 'achtervolging', meer: 'achtervolgingen' },
  nacht: {
    naam: 'In de nacht',
    een: 'melding tussen middernacht en zes uur',
    meer: 'meldingen tussen middernacht en zes uur',
  },
  reeks: { naam: 'Op rij', een: 'melding achter elkaar', meer: 'meldingen achter elkaar' },
};
export const WEEKSOORTEN = Object.keys(WEEKSOORT) as Weeksoort[],
  WEEKCIJFERS = [5.5, 7, 8, 9] as const;
const getal = (c: number): string => c.toLocaleString('nl-NL');
export const opdrachtTekst = (o: Opdracht): string => {
  const w = WEEKSOORT[o.tel];
  return `Rond ${o.n} ${o.n === 1 ? w.een : w.meer} af met een ${getal(o.min)} of hoger`;
};
/** Waar het spel uit kiest. `bij` zijn de diensten die je ervoor nodig hebt. */
const P = (tel: Weeksoort, n: number, min: number, geld: number, bij: Dienst[] = []): Opdracht & { bij: Dienst[] } => ({
  id: `${tel}-${n}-${min * 10}`,
  tel,
  n,
  min,
  geld,
  bij,
});
const BAK = [
  P('alles', 15, 5.5, 3000),
  P('alles', 25, 7, 5000),
  P('alles', 40, 5.5, 7000),
  P('alles', 12, 8, 3600),
  P('alles', 6, 9, 4000),
  P('reeks', 5, 7, 3000),
  P('reeks', 8, 7, 5000),
  P('reeks', 5, 8, 4400),
  P('po', 10, 7, 3000, ['po']),
  P('po', 8, 8, 4000, ['po']),
  P('br', 6, 7, 3600, ['br']),
  P('br', 4, 8, 3600, ['br']),
  P('am', 10, 7, 3000, ['am']),
  P('am', 8, 8, 4000, ['am']),
  P('brand', 3, 7, 3000, ['br']),
  P('brand', 5, 8, 5600, ['br']),
  P('reanimatie', 2, 7, 3600, ['am']),
];
export const VASTEWEEK: readonly Opdracht[] = BAK;
const dienstenVan = (w: { rol: Rol }[]): Set<Dienst> => new Set(w.map((x) => ROLDIENST[x.rol]));
/** De opdrachten die het spel deze week kiest: voor iedereen dezelfde volgorde, zonder wat je korps niet kan en nooit twee van dezelfde soort. */
export function gekozen(week: number, wagens: { rol: Rol }[], aantal: number): string[] {
  const kan = dienstenVan(wagens);
  let z = Math.imul(week + 11, 2654435761) >>> 0 || 1;
  const kans = (): number => {
    z ^= z << 13;
    z >>>= 0;
    z ^= z >>> 17;
    z ^= z << 5;
    z >>>= 0;
    return z / 2 ** 32;
  };
  const l = BAK.map((o) => ({ o, k: kans() }))
      .sort((a, b) => a.k - b.k)
      .map((x) => x.o)
      .filter((o) => o.bij.every((d) => kan.has(d) && dienstAan(d))),
    uit: Opdracht[] = [];
  for (const o of l) if (uit.length < aantal && !uit.some((x) => x.tel === o.tel)) uit.push(o);
  return uit.map((o) => o.id);
}
/** Hoe ver een korps deze week is. */
export interface Weekstand {
  w: number;
  /** wat het spel koos; ligt vast vanaf de eerste betaalde melding */ kies: string[];
  tel: Record<string, number>;
  /** gehaald, met wanneer */ klaar: Record<string, number>;
}
export interface Weekregel {
  o: Opdracht;
  nu: number;
  op?: number;
}
type MetWeek = { wagens: { rol: Rol }[]; opdr?: Weekstand; /** hoe groot het korps is */ trede?: number };
const lopend = (k: MetWeek, r: WeekRegels, week: number): Opdracht[] => {
  if (!r.aan) return [];
  // Bij een groter korps is alles duurder. Zo blijft een opdracht de moeite waard.
  const maal = (r.maal * (100 + (r.stijgt ?? 0) * ((k.trede ?? 1) - 1))) / 100;
  const ids = k.opdr?.w === week && k.opdr.kies.length ? k.opdr.kies : gekozen(week, k.wagens, r.vanzelf);
  return [
    ...r.eigen,
    ...ids.slice(0, r.vanzelf).flatMap((id) => {
      const o = BAK.find((x) => x.id === id);
      return o?.bij.every(dienstAan)
        ? [{ id: o.id, tel: o.tel, n: o.n, min: o.min, geld: Math.round((o.geld * maal) / 1000) * 10 }]
        : [];
    }),
  ];
};
/** De opdrachten van deze week, met hoe ver je bent. */
export const weeklijst = (k: MetWeek, r: WeekRegels, week: number): Weekregel[] => {
  const s = k.opdr?.w === week ? k.opdr : undefined;
  return lopend(k, r, week).map((o) => ({
    o,
    nu: Math.min(o.n, s?.tel[o.id] ?? 0),
    ...(s?.klaar[o.id] !== undefined ? { op: s.klaar[o.id] } : {}),
  }));
};
/** Telt één betaalde melding mee en geeft de opdrachten die daarmee zijn gehaald. */
export function telWeek(k: MetWeek, x: { m: string; c: number }, r: WeekRegels, week: number, nu: number): Opdracht[] {
  if (!r.aan) return [];
  if (k.opdr?.w !== week) k.opdr = { w: week, kies: gekozen(week, k.wagens, r.vanzelf), tel: {}, klaar: {} };
  const s = k.opdr;
  if (s.kies.length < r.vanzelf)
    s.kies = [
      ...s.kies,
      ...gekozen(week, k.wagens, 9).filter(
        (id) => !s.kies.includes(id) && !s.kies.some((q) => q.split('-')[0] === id.split('-')[0]),
      ),
    ].slice(0, r.vanzelf);
  const wat = kenmerken(x.m, nu),
    uit: Opdracht[] = [];
  for (const o of lopend(k, r, week)) {
    if (s.klaar[o.id] !== undefined) continue;
    const goed = x.c >= o.min;
    if (o.tel === 'reeks') s.tel[o.id] = goed ? (s.tel[o.id] ?? 0) + 1 : 0;
    else if (goed && (o.tel === 'alles' || wat.includes(o.tel))) s.tel[o.id] = (s.tel[o.id] ?? 0) + 1;
    if ((s.tel[o.id] ?? 0) >= o.n) {
      s.klaar[o.id] = nu;
      uit.push(o);
    }
  }
  return uit;
}
const heel = (v: unknown, a: number, b: number): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) && n >= a && n <= b ? Math.round(n) : null;
};
/** Keurt een eigen opdracht van het beheer. */
export function keurOpdracht(ruw: unknown, id: string): Opdracht | { fout: string } {
  const o = ruw as Partial<Opdracht> | null,
    n = heel(o?.n, 1, 500),
    geld = heel(o?.geld, 1, 1_000_000),
    min = Number(o?.min);
  if (!o || !Object.hasOwn(WEEKSOORT, String(o.tel))) return { fout: 'Kies waar de opdracht over gaat.' };
  if (n === null) return { fout: 'Het aantal mag 1 tot 500 zijn.' };
  if (!(WEEKCIJFERS as readonly number[]).includes(min)) return { fout: 'Kies vanaf welk cijfer het telt.' };
  if (geld === null) return { fout: 'Vul een beloning in van 1 tot 1.000.000 euro.' };
  return { id: `e${id}`.slice(0, 24), tel: o.tel!, n, min, geld };
}
