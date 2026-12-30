/** Teams: een vaste groep met een eigen chat, een weekdoel en elke dag een grote inzet. De server bewaart en rekent; hier staat alleen hoe. */
import { dienstAan } from './dienstaan';
import type { SpelerInfo } from './account';
import { DIENSTEN, type Dienst } from './eenheden';
import { dagVan, dezeWeek, hash, weekVan } from './korps';
import type { PlusRegels as Plus } from './plus';
import { netjes } from './probleem';
import type { Waar } from './vrienden';

export type Aantal = Record<Dienst, number>;
export interface Teamlid {
  /** sleutel van het account */ s: string;
  naam: string;
  sinds: number;
  /** wat hij die week al had toen hij erbij kwam; dat telt niet voor het team */ vanaf: { w: number; n: number };
}
export interface Teamregel {
  id: string;
  t: number;
  s: string;
  naam: string;
  tekst: string;
}
export interface Daginzet {
  dag: string;
  /** plaats in `GROOT` */ g: number;
  /** voor zoveel spelers gemaakt */ leden: number;
  nodig: Aantal;
  /** wat ieder stuurde */ gaf: Record<string, Aantal>;
  klaar?: number;
}
export interface Team {
  id: string;
  naam: string;
  /** om erbij te komen */ code: string;
  /** iedereen mag erbij, zonder code */ open: boolean;
  baas: string;
  gemaakt: number;
  leden: Teamlid[];
  chat: Teamregel[];
  /** mogen er niet meer bij */ weg: string[];
  /** wat vertrokken leden deze week deden */ over?: { w: number; n: number };
  dag?: Daginzet;
}
/** Wat een speler al kreeg of stuurde. Zo telt wisselen van team niet dubbel. */
export interface Teamkeer {
  /** week waarin hij de beloning kreeg */ week?: number;
  dag?: string;
  /** team waar hij die dag voertuigen naartoe stuurde */ team?: string;
}
export const MAXCHAT = 80,
  MAXREGEL = 300,
  MAXTEAMS = 500;

/** De grote inzetten, met hoe zwaar elke dienst weegt. Elke dag één, voor elk team dezelfde. */
export const GROOT: { naam: string; tekst: string; w: Aantal }[] = [
  {
    naam: 'Brand in een meubelfabriek',
    tekst: 'Drie hallen staan in brand en de rook trekt over de wijk.',
    w: { po: 2, br: 5, am: 2 },
  },
  {
    naam: 'Trein ontspoord',
    tekst: 'Twee wagons liggen op hun kant. Er zitten nog reizigers in.',
    w: { po: 2, br: 3, am: 5 },
  },
  {
    naam: 'Rellen in het centrum',
    tekst: 'Honderden mensen gooien met stenen. Winkels gaan dicht.',
    w: { po: 6, br: 1, am: 2 },
  },
  {
    naam: 'Dijk op doorbreken',
    tekst: 'Het water staat tot de rand. Drie dorpen moeten leeg.',
    w: { po: 4, br: 4, am: 2 },
  },
  {
    naam: 'Kettingbotsing in de mist',
    tekst: 'Veertig auto’s op de snelweg, en er komen er nog bij.',
    w: { po: 3, br: 3, am: 4 },
  },
  {
    naam: 'Tribune ingestort',
    tekst: 'Tijdens een concert zakte een tribune in. Er zijn veel gewonden.',
    w: { po: 3, br: 2, am: 5 },
  },
  {
    naam: 'Natuurbrand bij een camping',
    tekst: 'De wind draait en het vuur komt op de tenten af.',
    w: { po: 3, br: 6, am: 1 },
  },
  {
    naam: 'Gijzeling in een warenhuis',
    tekst: 'Er zijn nog tientallen klanten binnen.',
    w: { po: 6, br: 1, am: 3 },
  },
  {
    naam: 'Gifwolk uit een loods',
    tekst: 'Niemand weet nog wat er lekt. De hele wijk moet binnen blijven.',
    w: { po: 3, br: 5, am: 2 },
  },
];
const LEEG = (): Aantal => ({ po: 0, br: 0, am: 0 });
export const som = (a: Aantal): number => DIENSTEN.reduce((n, d) => n + a[d], 0);
export { dagVan };

/* ---------- Het weekdoel ---------- */
type Kent = (s: string) => SpelerInfo | undefined;
/** Wat dit lid deze week voor het team deed. */
export function bijdrage(l: Teamlid, a: SpelerInfo | undefined, nu: number): number {
  const n = a?.korps ? dezeWeek(a.korps, nu).n : 0;
  return Math.max(0, n - (l.vanaf.w === weekVan(nu) ? l.vanaf.n : 0));
}
export const weekdoel = (t: Team, p: Plus): number => p.teamDoel * t.leden.length;
export const weekstand = (t: Team, kent: Kent, nu: number): number =>
  t.leden.reduce((n, l) => n + bijdrage(l, kent(l.s), nu), t.over?.w === weekVan(nu) ? t.over.n : 0);
/** Wie nu de beloning van deze week krijgt. */
export function krijgenWeek(
  t: Team,
  kent: Kent,
  keer: (s: string) => Teamkeer | undefined,
  p: Plus,
  nu: number,
): string[] {
  if (!p.teamAan || t.leden.length < 2 || weekstand(t, kent, nu) < weekdoel(t, p)) return [];
  return t.leden
    .filter((l) => bijdrage(l, kent(l.s), nu) >= p.teamMin && keer(l.s)?.week !== weekVan(nu))
    .map((l) => l.s);
}

/* ---------- De grote inzet van vandaag ---------- */
export const heeft = (a: SpelerInfo | undefined): Aantal => {
  const n = { ...LEEG(), ...a?.korps?.soort };
  for (const d of DIENSTEN) if (!dienstAan(d)) n[d] = 0;
  return n;
};
/** Zoveel mag één speler hooguit sturen. Zo kan niemand het alleen. */
export const hooguit = (totaal: number, p: Plus): number =>
  Math.max(1, Math.min(totaal - 1, Math.floor((totaal * p.inzetDeel) / 100)));
/** Kunnen deze korpsen dit samen aan, als niemand meer stuurt dan mag? */
export function haalbaar(nodig: Aantal, korpsen: Aantal[], max: number): boolean {
  // Elk stuk werk zoekt een korps. Zit dat vol, dan schuift een ander stuk op.
  const plek: { d: Dienst; k: number }[] = [],
    vrij = (k: number): boolean => plek.filter((x) => x.k === k).length < max,
    over = (k: number, d: Dienst): boolean => plek.filter((x) => x.k === k && x.d === d).length < korpsen[k][d];
  const zet = (d: Dienst, al: Set<number>): boolean => {
    for (let k = 0; k < korpsen.length; k++) {
      if (al.has(k) || !over(k, d)) continue;
      al.add(k);
      if (vrij(k)) {
        plek.push({ d, k });
        return true;
      }
      for (const x of plek.filter((q) => q.k === k)) {
        const i = plek.indexOf(x);
        plek.splice(i, 1);
        if (zet(x.d, al)) {
          plek.push({ d, k });
          return true;
        }
        plek.splice(i, 0, x);
      }
    }
    return false;
  };
  return DIENSTEN.every((d) => Array.from({ length: nodig[d] }).every(() => zet(d, new Set())));
}
/** Verdeelt een aantal voertuigen over de diensten. Wat het team van een dienst niet heeft, komt van een andere. */
export function verdeel(totaal: number, w: Aantal, team: Aantal): Aantal {
  const uit = LEEG();
  for (let i = 0; i < totaal; i++) {
    const kan = DIENSTEN.filter((d) => uit[d] < team[d]);
    if (!kan.length) break;
    uit[kan.reduce((a, b) => ((uit[b] + 1) / w[b] < (uit[a] + 1) / w[a] ? b : a))]++;
  }
  return uit;
}
/** De inzet van vandaag, op maat van het team. `null` als het team te klein is. */
export function maakDag(t: Team, kent: Kent, p: Plus, nu: number): Daginzet | null {
  const dag = dagVan(nu);
  if (t.dag?.dag === dag && (t.dag.leden === t.leden.length || Object.keys(t.dag.gaf).length)) return t.dag;
  if (!p.inzetAan || t.leden.length < 2) return null;
  const korpsen = t.leden.map((l) => heeft(kent(l.s))),
    team = korpsen.reduce((a, k) => ({ po: a.po + k.po, br: a.br + k.br, am: a.am + k.am }), LEEG()),
    g = Math.floor(hash(Number(dag.replaceAll('-', '')))() * GROOT.length);
  for (let n = Math.min(p.inzetPer * t.leden.length, som(team)); n >= 2; n--) {
    // Heeft maar één speler een dienst, dan kan het team daar hooguit zijn deel van vragen.
    const max = hooguit(n, p),
      kan = korpsen.reduce(
        (a, k) => ({ po: a.po + Math.min(max, k.po), br: a.br + Math.min(max, k.br), am: a.am + Math.min(max, k.am) }),
        LEEG(),
      ),
      nodig = verdeel(n, GROOT[g].w, kan);
    if (som(nodig) === n && haalbaar(nodig, korpsen, max)) return { dag, g, leden: t.leden.length, nodig, gaf: {} };
  }
  // Een heel ongelijk team: van twee spelers elk één voertuig, zodat er altijd iets samen te doen is.
  const een = korpsen.flatMap((k) => {
    const l = DIENSTEN.filter((d) => k[d]).sort((a, b) => GROOT[g].w[b] - GROOT[g].w[a]);
    return l.length ? [{ d: l[0], n: l.length }] : [];
  });
  if (een.length >= 2) {
    const nodig = LEEG();
    for (const x of een.sort((a, b) => a.n - b.n).slice(0, 2)) nodig[x.d]++;
    return { dag, g, leden: t.leden.length, nodig, gaf: {} };
  }
  return null;
}
export const gestuurd = (d: Daginzet): Aantal =>
  Object.values(d.gaf).reduce((a, k) => ({ po: a.po + k.po, br: a.br + k.br, am: a.am + k.am }), LEEG());
/** Hoeveel deze speler per dienst nog kan sturen, en hoeveel samen. */
export function kanSturen(d: Daginzet, s: string, bezit: Aantal, p: Plus): Aantal & { samen: number } {
  const al = d.gaf[s] ?? LEEG(),
    er = gestuurd(d),
    per = Object.fromEntries(
      DIENSTEN.map((x) => [x, Math.max(0, Math.min(d.nodig[x] - er[x], bezit[x] - al[x]))]),
    ) as Aantal;
  return { ...per, samen: d.klaar ? 0 : Math.max(0, Math.min(som(per), hooguit(som(d.nodig), p) - som(al))) };
}

/* ---------- Wat een speler doet ---------- */
export type TeamActie =
  | { d: 'maak'; naam: string }
  | { d: 'code'; code: string }
  | { d: 'erbij'; id: string }
  | { d: 'uit' }
  | { d: 'naam'; naam: string }
  | { d: 'open'; aan: boolean }
  | { d: 'nieuwecode' }
  | { d: 'lidweg'; s: string }
  | { d: 'baas'; s: string }
  | { d: 'zeg'; tekst: string }
  | { d: 'regelweg'; id: string }
  | { d: 'stuur'; po: number; br: number; am: number };
export const teamnaam = (v: unknown): string | null => {
  const n = netjes(v, 40).replace(/\s+/g, ' ');
  return /^[\p{L}\p{N}][\p{L}\p{N} .'&-]{1,22}[\p{L}\p{N}.]$/u.test(n) ? n : null;
};
export const isTeamcode = (v: unknown): v is string => typeof v === 'string' && /^[A-HJ-NP-Z2-9]{6}$/.test(v);
export function keurTeamActie(x: unknown): TeamActie | { fout: string } | null {
  const a = x as Record<string, unknown> | null;
  if (!a || typeof a !== 'object') return null;
  const s = typeof a.s === 'string' && a.s.length <= 20 ? a.s : '',
    id = typeof a.id === 'string' && /^[\w-]{4,20}$/.test(a.id) ? a.id : '';
  switch (a.d) {
    case 'maak':
    case 'naam': {
      const naam = teamnaam(a.naam);
      return naam ? { d: a.d, naam } : { fout: 'Een teamnaam heeft 3 tot 24 letters of cijfers.' };
    }
    case 'code': {
      const code = String(a.code ?? '')
        .toUpperCase()
        .replace(/[\s-]/g, '');
      return isTeamcode(code) ? { d: 'code', code } : { fout: 'Een teamcode heeft 6 tekens.' };
    }
    case 'erbij':
    case 'regelweg':
      return id ? { d: a.d, id } : null;
    case 'uit':
    case 'nieuwecode':
      return { d: a.d };
    case 'open':
      return { d: 'open', aan: a.aan === true };
    case 'lidweg':
    case 'baas':
      return s ? { d: a.d, s } : null;
    case 'zeg': {
      const tekst = netjes(a.tekst, MAXREGEL).replace(/\n+/g, ' ');
      return tekst ? { d: 'zeg', tekst } : null;
    }
    case 'stuur': {
      const n = (v: unknown): number => Math.max(0, Math.min(200, Math.floor(Number(v)) || 0)),
        q = { po: n(a.po), br: n(a.br), am: n(a.am) };
      return som(q) ? { d: 'stuur', ...q } : { fout: 'Kies eerst hoeveel voertuigen je stuurt.' };
    }
    default:
      return null;
  }
}
/** Waarom iemand er niet bij kan, of niets. */
export function magErbij(t: Team, s: string, p: Plus): string {
  if (t.weg.includes(s)) return 'Dit team wil je er niet bij hebben.';
  if (t.leden.length >= p.teamMax) return 'Dit team zit vol.';
  return '';
}
export const nieuwLid = (a: SpelerInfo, nu: number): Teamlid => ({
  s: a.sleutel,
  naam: a.naam,
  sinds: nu,
  vanaf: { w: weekVan(nu), n: a.korps ? dezeWeek(a.korps, nu).n : 0 },
});
/** Haalt iemand uit het team. Wat hij deze week deed blijft staan. Is er niemand over, dan bestaat het team niet meer. */
export function zonderLid(t: Team, s: string, kent: Kent, nu: number): Team | null {
  const l = t.leden.find((x) => x.s === s);
  if (!l) return t;
  const leden = t.leden.filter((x) => x !== l),
    w = weekVan(nu),
    n = (t.over?.w === w ? t.over.n : 0) + bijdrage(l, kent(s), nu);
  return leden.length
    ? { ...t, leden, baas: t.baas === s ? leden[0].s : t.baas, ...(n ? { over: { w, n } } : {}) }
    : null;
}
/** Wie zijn account verwijdert, laat geen berichten achter. */
export const zonderSpoor = (t: Team, s: string): Team => {
  const gaf = t.dag?.gaf[s];
  if (!t.dag || !gaf) return { ...t, chat: t.chat.filter((r) => r.s !== s), weg: t.weg.filter((x) => x !== s) };
  const { [s]: _, ...rest } = t.dag.gaf,
    oud = rest['-'] ?? LEEG();
  return {
    ...t,
    chat: t.chat.filter((r) => r.s !== s),
    weg: t.weg.filter((x) => x !== s),
    dag: { ...t.dag, gaf: { ...rest, '-': { po: oud.po + gaf.po, br: oud.br + gaf.br, am: oud.am + gaf.am } } },
  };
};

/* ---------- Wat het scherm krijgt ---------- */
export interface Teamrang {
  id: string;
  naam: string;
  leden: number;
  n: number;
}
export interface Teambeeld {
  nu: number;
  aan: boolean;
  /** staat er niet als je in geen team zit */ team?: {
    id: string;
    naam: string;
    code: string;
    open: boolean;
    baas: string;
    leden: { s: string; naam: string; n: number; waar: Waar }[];
    chat: Teamregel[];
    week: { n: number; doel: number; min: number; geld: number; kreeg: boolean };
    dag?: {
      g: number;
      nodig: Aantal;
      er: Aantal;
      ik: Aantal;
      kan: Aantal & { samen: number };
      klaar: boolean;
      geld: number;
      elders: boolean;
    };
  };
  /** teams waar iedereen bij mag */ open: Teamrang[];
  rang: Teamrang[];
  /** jouw plaats, of 0 */ plaats: number;
}
/** Teams op volgorde van meldingen deze week. Wie geblokkeerd is of wordt nagekeken, telt niet mee. */
export function teamrang(l: Team[], kent: Kent, nu: number): Teamrang[] {
  const eerlijk: Kent = (s) => {
    const a = kent(s);
    return a && !a.dicht && !a.verdacht?.length ? a : undefined;
  };
  return l
    .map((t) => ({ id: t.id, naam: t.naam, leden: t.leden.length, n: weekstand(t, eerlijk, nu) }))
    .sort((a, b) => b.n - a.n || a.naam.localeCompare(b.naam, 'nl'));
}
/** Wat het beheer van een team ziet. */
export type Teaminfo = Team & { n: number; doel: number };
export const DIENSTNAAM: Record<Dienst, string> = { po: 'politie', br: 'brandweer', am: 'ambulance' };
