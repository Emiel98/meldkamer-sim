import type { SpelerInfo } from './account';
import type { Dienst } from './live';

/** Cijfers over het spel voor het beheer: wie speelt er wanneer, en waar haken spelers af. Er staan alleen aantallen in, geen gesprekken. */
export interface Dagtel {
  dag: string;
  /** spelers van die dag */ wie: string[];
  /** gespeelde minuten per uur van de dag */ uur: number[];
  /** begonnen keren */ begin: number;
  /** leerdienst: afgemaakt, en bij welke stap iemand stopte */ les?: { klaar: number; weg: Record<string, number> };
}
const deel = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Amsterdam',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});
/** Dag en uur volgens de klok in Nederland. */
export function dagUur(t: number): { dag: string; uur: number } {
  const p = Object.fromEntries(deel.formatToParts(t).map((x) => [x.type, x.value]));
  return { dag: `${p.year}-${p.month}-${p.day}`, uur: Number(p.hour) % 24 };
}
export const legeDag = (dag: string): Dagtel => ({ dag, wie: [], uur: Array<number>(24).fill(0), begin: 0 });
export function telMinuten(d: Dagtel, wie: string, uur: number, min: number): Dagtel {
  if (!d.wie.includes(wie) && d.wie.length < 2000) d.wie.push(wie);
  d.uur[uur] = Math.round(((d.uur[uur] ?? 0) + Math.max(0, Math.min(15, min))) * 10) / 10;
  return d;
}
export interface Spelcijfers {
  dagen: { dag: string; spelers: number; min: number }[];
  /** gemiddeld aantal gespeelde minuten per uur van de dag */ uren: number[];
  spelers: number;
  nieuw: number;
  /** gemiddeld aantal minuten per speler per dag */ perSpeler: number;
  /** deel van de spelers dat op meer dan één dag speelde */ terug: number;
  /** alle accounts, hoe ver ze kwamen */ trechter: { naam: string; n: number }[];
  /** wie al twee weken weg is: waar bleef die steken */ weg: { naam: string; n: number }[];
  wegTotaal: number;
  /** soorten meldingen met het laagste gemiddelde cijfer */ laag: { titel: string; gem: number; n: number }[];
  les: { klaar: number; weg: { stap: string; n: number }[] };
  /** eerste dag waarop elke minuut meetelt */ sinds: string;
}
const VER: [string, (a: SpelerInfo) => boolean][] = [
  ['Account gemaakt', () => true],
  ['Korps gekozen', (a) => !!a.korps],
  ['Eerste melding afgerond', (a) => (a.korps?.missies ?? 0) >= 1],
  ['Tien meldingen afgerond', (a) => (a.korps?.missies ?? 0) >= 10],
  ['Vijftig meldingen afgerond', (a) => (a.korps?.missies ?? 0) >= 50],
];
const STEEK: [string, (m: number, k: boolean) => boolean][] = [
  ['Zonder korps', (_, k) => !k],
  ['Korps, maar geen melding', (m, k) => k && m === 0],
  ['Na 1 tot 9 meldingen', (m) => m > 0 && m < 10],
  ['Na 10 tot 49 meldingen', (m) => m >= 10 && m < 50],
  ['Na 50 meldingen of meer', (m) => m >= 50],
];
export function spelcijfers(
  tel: Dagtel[],
  accounts: SpelerInfo[],
  diensten: Dienst[],
  nu: number,
  periode: number,
): Spelcijfers {
  const sinds = tel.map((d) => d.dag).sort()[0] ?? '',
    per = new Map(tel.map((d) => [d.dag, structuredClone(d)])),
    namen = new Map(accounts.map((a) => [a.naam.toLowerCase(), a.sleutel]));
  // Van voor het tellen begon, weten we alleen welke diensten zijn afgerond.
  for (const x of diensten) {
    const { dag, uur } = dagUur(x.op);
    if (sinds && dag >= sinds) continue;
    const d = per.get(dag) ?? legeDag(dag);
    per.set(dag, d);
    const wie = namen.get(x.naam.toLowerCase()) ?? x.naam.toLowerCase();
    let over = Math.min(720, x.duur / 60),
      u = uur;
    d.begin++;
    telMinuten(d, wie, uur, 0);
    while (over > 0) {
      const m = Math.min(60, over);
      d.uur[u] = Math.round((d.uur[u] + m) * 10) / 10;
      over -= m;
      u = (u + 23) % 24;
    }
  }
  const dagen = Array.from({ length: periode }, (_, i) => dagUur(nu - (periode - 1 - i) * 86_400_000).dag),
    l = [...new Set(dagen)].map((dag) => per.get(dag) ?? legeDag(dag)),
    som = (d: Dagtel): number => d.uur.reduce((a, b) => a + b, 0),
    dagenVan = new Map<string, number>();
  for (const d of l) for (const w of d.wie) dagenVan.set(w, (dagenVan.get(w) ?? 0) + 1);
  const spelerdagen = l.reduce((a, d) => a + d.wie.length, 0),
    minuten = l.reduce((a, d) => a + som(d), 0),
    oud = accounts.filter((a) => nu - a.gezien > 14 * 86_400_000),
    titels = new Map<string, { som: number; n: number }>();
  for (const x of diensten)
    if (nu - x.op < periode * 86_400_000)
      for (const c of x.lijst) {
        const t = titels.get(c.titel) ?? { som: 0, n: 0 };
        t.som += c.cijfer;
        t.n++;
        titels.set(c.titel, t);
      }
  const les = l.reduce(
    (a, d) => {
      a.klaar += d.les?.klaar ?? 0;
      for (const [k, n] of Object.entries(d.les?.weg ?? {})) a.weg[k] = (a.weg[k] ?? 0) + n;
      return a;
    },
    { klaar: 0, weg: {} as Record<string, number> },
  );
  return {
    dagen: l.map((d) => ({ dag: d.dag, spelers: d.wie.length, min: Math.round(som(d)) })),
    uren: Array.from(
      { length: 24 },
      (_, u) => Math.round((l.reduce((a, d) => a + (d.uur[u] ?? 0), 0) / Math.max(1, l.length)) * 10) / 10,
    ),
    spelers: dagenVan.size,
    nieuw: accounts.filter((a) => nu - a.gemaakt < periode * 86_400_000).length,
    perSpeler: spelerdagen ? Math.round(minuten / spelerdagen) : 0,
    terug: dagenVan.size ? [...dagenVan.values()].filter((n) => n > 1).length / dagenVan.size : 0,
    trechter: VER.map(([naam, f]) => ({ naam, n: accounts.filter(f).length })),
    weg: STEEK.map(([naam, f]) => ({ naam, n: oud.filter((a) => f(a.korps?.missies ?? 0, !!a.korps)).length })),
    wegTotaal: oud.length,
    laag: [...titels]
      .map(([titel, t]) => ({ titel, gem: Math.round((t.som / t.n) * 10) / 10, n: t.n }))
      .filter((x) => x.n >= 2)
      .sort((a, b) => a.gem - b.gem || b.n - a.n)
      .slice(0, 8),
    les: {
      klaar: les.klaar,
      weg: Object.entries(les.weg)
        .map(([stap, n]) => ({ stap, n }))
        .sort((a, b) => b.n - a.n),
    },
    sinds,
  };
}
