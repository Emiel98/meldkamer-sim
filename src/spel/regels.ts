import type { Bouwdeel } from './bouw';
import { keurLinks, type Link } from './links';
import { EIGENEN } from './diensten';
import type { Vak } from './vak';
import {
  avonden,
  keurKeus,
  keusTekst,
  type Avond,
  type AvondId,
  type Avondzet,
  isVast,
  keurAvond,
  MAXAVONDEIGEN,
  soortTekst,
} from './avond';
import { ROL, type Dienst, type Rol } from './eenheden';
import { afstandM } from './gebied';
import type { Spec } from './korps';
import { gebruikEigen, isNieuw, keurEigen, MAXEIGEN, MAXTEKENS, vasteMelding, type EigenMelding } from './eigen';
import { eventBekend, eventLoopt, keurEvent, type Evenement } from './event';
import { gebiedVerschil, keurGebied, MKNAAM, STANDAARDGEBIED, type GebiedRegels } from './gebieden';
import { keurGroei, STANDAARDGROEI, TREDENAAM, type GroeiRegels } from './groei';
import { MELDINGEN, soort } from './meldingen';
import {
  dagTekst,
  keurEigenSeizoen,
  keurZet,
  MAXSEIZOENEIGEN,
  schuift,
  SEIZOEN,
  STANDAARDSEIZOEN,
  type EigenSeizoen,
  type SeizoenId,
  type Seizoenzet,
} from './seizoen';
import { UITVOERING, UITVOERINGEN, type Uitvoering } from './uitvoering';
import {
  ARTIKELEN,
  artikelTekst,
  heleMunten,
  keurMunten,
  munten,
  MUNTSLEUTELS,
  muntTekst,
  MUNTVELDEN,
  naarWaarde,
  prijsTekst,
  type Bewaardemunten,
} from './munten';
import { zetGewoon } from './instellingen';
import {
  isFotoId,
  isNaamsleutel,
  keurNamen,
  naamVan,
  pasNamen,
  VASTENAAM,
  type Naamsleutel,
  type Namen,
} from './namen';
import { keurOpdracht, MAXWEEKEIGEN, opdrachtTekst, STANDAARDWEEK, type Opdracht, type WeekRegels } from './opdrachten';
import { keurPlus, plusFout, plusVerschil, STANDAARDPLUS, type PlusRegels } from './plus';
import { PREMIUMDEEL, PREMIUMDELEN, TEMPI, volledig, type Premiumdeel, type PremiumRegels } from './premium';
import type { Nederland, Post, Postsoort } from './nederland';
import { keurRealisme, realismeVerschil, STANDAARDREALISME, type RealismeRegels } from './realisme';

/** Gewone prijs van een eigen opleidingscentrum, en van elk leslokaal erbij. */
export const SCHOOLPRIJS = 75_000,
  LOKAALPRIJS = 25_000;
/** Alles wat de beheerder zelf kan instellen: prijzen, salaris, acties, posten en een mededeling. */
export type Actiesoort = 'salaris' | 'opleiding' | 'korting' | 'ramp' | 'cadeau';
/** `x` hangt van de soort af: procenten salaris, procenten van de lestijd, procenten korting, procenten salaris voor de ramp, of euro's. */
export interface Actie {
  id: string;
  soort: Actiesoort;
  naam: string;
  van: number;
  tot: number;
  x: number;
  /** melding die bij een ramp hoort */ m?: string;
}
export interface Mededeling {
  id: string;
  tekst: string;
  tot: number;
}
/** Waar de drone bij helpt. */
export type DroneSoort = 'brand' | 'buiten' | 'zoek' | 'weg';
export const DRONESOORT: Record<DroneSoort, string> = {
  brand: 'Brand in een gebouw',
  buiten: 'Brand buiten',
  zoek: 'Zoeken naar iemand',
  weg: 'Ongeluk op de weg',
};
export const DRONESOORTEN = Object.keys(DRONESOORT) as DroneSoort[];
export interface DroneRegels {
  /** de drone vliegt */ aan: boolean;
  /** hoeveel procent langer eenheden bezig zijn als niemand meekijkt */ procent: Record<DroneSoort, number>;
  /** seconden zonder actie voordat zij het zelf oppakken */ minuut: number;
  /** seconden na aankomst dat een eigen drone er is, en die van de regio */ eigen: number;
  regio: number;
  prijs: number;
}
/** Meldingen die uit de hand kunnen lopen. */
export interface ErgerRegels {
  aan: boolean;
  /** kans in procenten dat het erger wordt, ook als er op tijd hulp is */ kans: number;
  /** na zoveel procent van de streeftijd is de hulp te laat, en wordt het zeker erger */ laat: number;
}
export const STANDAARDERGER: ErgerRegels = { aan: true, kans: 40, laat: 130 };
/** Waarmee een nieuwe speler begint, en wat hij dan al mag. */
export interface BeginRegels {
  /** gratis te kiezen voertuigen, mensen per dienst en extra posten */ wagens: number;
  mensen: Record<Dienst, number>;
  posten: number;
  /** krijgt meteen een eigen drone */ drone: boolean;
  /** na hoeveel betaalde meldingen je een voertuig mag nemen; ontbreekt het, dan meteen */ vanaf: Partial<
    Record<Rol, number>
  >;
  /** bericht dat klaarstaat */ welkom: string;
  /** welke voertuigen een speler gratis mag kiezen; ontbreekt er een, dan zie `standaardGratis()` */ gratis?: Partial<
    Record<Wagensoortnaam, boolean>
  >;
}
/** Een voertuig, of een andere uitvoering ervan. */
export type Wagensoortnaam = Rol | Uitvoering;
export const WAGENSOORTEN: Wagensoortnaam[] = [
  ...(Object.keys(ROL) as Rol[]),
  ...UITVOERINGEN.filter((u) => !UITVOERING[u].bak),
];
/** Te groot of te bijzonder om mee te beginnen. */
const NIETGRATIS = new Set<Wagensoortnaam>([
  'HEP',
  'MMT',
  'MA',
  'AT',
  'MC',
  'AC',
  'AM',
  'AO',
  'VA',
  'KA',
  'CT',
  'CK',
  'CX',
  'NB',
  'NK',
  'NX',
  'RX',
  'TX',
  'HT',
  'OR',
  'SH',
  'IC',
  'GB',
  'GG',
  'NT',
  'CO',
  'AD',
  'DB',
  'DI',
  'VL',
  'OL',
  'HA',
  'LN',
  'HC',
  'NV',
  'BL',
  'TH',
  'UT',
  'UV',
  'UB',
  'UM',
  'UQ',
  'UH',
  'WI',
  'WM',
  'WS',
  'BV',
  'BZ',
  'RG',
  'KV',
  'RQ',
  'RS',
  'RZ',
  'KW',
  'SR',
  'EA',
  'EB',
  'EV',
  'EH',
  'TV',
  'ER',
  'EW',
  'VZ',
  'BK',
  'LV',
]);
export const standaardGratis = (w: Wagensoortnaam): boolean => !NIETGRATIS.has(w);
/** Mag een speler dit voertuig kiezen als er nog gratis voertuigen te goed zijn? */
export const magGratis = (rol: Rol, type?: Uitvoering): boolean =>
  beginRegels().gratis?.[type ?? rol] ?? standaardGratis(type ?? rol);
export const STANDAARDBEGIN: BeginRegels = {
  wagens: 10,
  mensen: { po: 6, br: 6, am: 6 },
  posten: 0,
  drone: false,
  vanaf: {},
  welkom: '',
};
export interface Regels {
  v: number;
  wagen: Partial<Record<Rol, number>>;
  post: Partial<Record<Postsoort, number>>;
  les: Partial<Record<Spec, number>>;
  /** de prijzen van opleidingscentrum en leslokaal zijn nagelopen, zie `nieuwePrijzen()` */ prijzen?: 1;
  lokaalPrijs?: number;
  lokaalCapaciteit?: number;
  schoolMaximum?: number;
  /** aankoopprijs eigen opleidingscentrum per dienst */ schoolPrijs?: Partial<Record<Dienst, number>>;
  /** verversing specialistisch personeel in minuten */ sollicitatieMinuten?: number;
  /** individuele opleidingsduur in minuten */ lesMinuten?: Partial<Record<Spec, number>>;
  /** aannemen zonder specialisatie */ mens: number;
  start: number;
  /** procenten van het gewone salaris */ loon: number;
  /** procenten van de gewone lestijd */ lestijd: number;
  acties: Actie[];
  bij: Post[];
  weg: string[];
  bericht: Mededeling | null;
  /** links naar buiten op het beginscherm, zoals een Discord */ links?: Link[];
  /** ontbreekt bij regels van voor dit onderdeel */ erger?: ErgerRegels;
  /** hoe echt bellers en eenheden doen en hoe zwaar elk deel van het cijfer telt; ontbreekt het, dan geldt de standaard */ realisme?: RealismeRegels;
  /** ontbreekt bij regels van voor de drone */ drone?: DroneRegels;
  /** hoeveel procent salaris je misloopt als je prioriteit er één of twee naast zit */ mis?: [number, number];
  /** euro per eenheid die er meer was dan nodig; ontbreekt het, dan geldt de standaard */ teveel?: Record<
    Dienst,
    number
  >;
  /** zoveel procent van het salaris blijft altijd over na de aftrek voor te veel eenheden */ blijft?: number;
  /** ontbreekt bij regels van voor dit onderdeel */ begin?: BeginRegels;
  /** meldingen die het beheer maakte of veranderde */ eigen?: EigenMelding[];
  /** geplande avonden */ events?: Evenement[];
  /** ontbreekt zolang het nooit is ingesteld: dan heeft iedereen alles */ premium?: PremiumRegels;
  /** munten en wat ze waard zijn; ontbreekt het, dan staan ze uit */ munten?: Bewaardemunten;
  /** weekopdrachten; ontbreekt het, dan geldt de standaard */ week?: WeekRegels;
  /** wat het beheer aan een vaste seizoensactie veranderde */ seizoen?: Partial<Record<SeizoenId, Seizoenzet>>;
  /** seizoensacties die het beheer maakte */ seizoeneigen?: EigenSeizoen[];
  /** wat het beheer aan een vaste soort avond veranderde */ avond?: Partial<Record<AvondId, Avondzet>>;
  /** soorten avonden die het beheer maakte */ avondeigen?: Avond[];
  /** soorten avond die nu voor iedereen gelden; leeg of afwezig is standaard */ avondkeus?: string[];
  /** hoe snel een korps groeit; ontbreekt het, dan geldt de standaard */ groei?: GroeiRegels;
  /** wat afwijkt bij de extra onderdelen; ontbreekt iets, dan geldt de gewone waarde */ plus?: Partial<PlusRegels>;
  /** hoe voertuigen en aanhangers heten, alleen wat afwijkt */ namen?: Namen;
  /** eigen plaatjes van voertuigen, elk met het nummer waaronder de server het bewaart */ fotos?: Partial<
    Record<Naamsleutel, string>
  >;
  /** de foto die er het laatst stond; zo is hij na terugzetten nooit weg */ fotosOud?: Partial<
    Record<Naamsleutel, string>
  >;
  /** een meldkamer erbij kopen; ontbreekt het, dan geldt de standaard */ gebied?: GebiedRegels;
}
export const STANDAARDMIS: [number, number] = [25, 50];
/** Wat een eenheid kost die er meer was dan nodig. */
export const STANDAARDTEVEEL: Record<Dienst, number> = { po: 150, br: 300, am: 250 };
export const STANDAARDDRONE: DroneRegels = {
  aan: true,
  procent: { brand: 25, buiten: 25, zoek: 25, weg: 25 },
  minuut: 60,
  eigen: 15,
  regio: 75,
  prijs: 15000,
};
export const STANDAARDREGELS: Regels = {
  v: 0,
  wagen: {},
  post: {},
  les: {},
  mens: 1000,
  start: 5000,
  loon: 100,
  lestijd: 100,
  acties: [],
  bij: [],
  weg: [],
  bericht: null,
  drone: STANDAARDDRONE,
  erger: STANDAARDERGER,
  mis: STANDAARDMIS,
  teveel: STANDAARDTEVEEL,
  begin: STANDAARDBEGIN,
};
export const ACTIE: Record<Actiesoort, { naam: string; eenheid: string; min: number; max: number; begin: number }> = {
  salaris: { naam: 'Meer salaris', eenheid: '% van het gewone salaris', min: 110, max: 500, begin: 200 },
  opleiding: { naam: 'Snellere opleiding', eenheid: '% van de gewone tijd', min: 5, max: 95, begin: 50 },
  korting: { naam: 'Korting op alles', eenheid: '% korting', min: 5, max: 45, begin: 20 },
  ramp: { naam: 'Grote melding voor iedereen', eenheid: '% salaris voor deze melding', min: 100, max: 500, begin: 200 },
  cadeau: { naam: 'Geld voor iedereen', eenheid: 'euro per korps', min: 100, max: 1_000_000, begin: 5000 },
};
let nu_ = STANDAARDREGELS;
/** De regels gelden voor de aanroepen die hierna meteen volgen. Zet er op de server nooit een `await` tussen. */
export const zetRegels = (r: Regels | null | undefined): void => {
    nu_ = r ?? STANDAARDREGELS;
    pasNamen(nu_.namen);
  },
  regels = (): Regels => nu_,
  droneRegels = (): DroneRegels => nu_.drone ?? STANDAARDDRONE,
  ergerRegels = (): ErgerRegels => nu_.erger ?? STANDAARDERGER,
  realismeRegels = (): RealismeRegels => nu_.realisme ?? STANDAARDREALISME,
  plus = (): PlusRegels => (nu_.plus ? { ...STANDAARDPLUS, ...nu_.plus } : STANDAARDPLUS),
  /** Hoe lang werk aan een melding duurt met de instellingen van het beheer: eerst het percentage, dan de bovengrens. */ hooguit =
    (sec: number): number => {
      // Ontbreekt in regels van voor deze instelling.
      const { duur: max, werk = 100 } = realismeRegels() as Partial<RealismeRegels>,
        tijd = (sec * werk) / 100;
      return max ? Math.min(tijd, max * 60) : tijd;
    },
  beginRegels = (): BeginRegels => nu_.begin ?? STANDAARDBEGIN;
/** Procenten salaris die een verkeerde prioriteit kost. Nul als hij klopt of niet meetelt. */
export const prioKost = (goed: number, koos: number | undefined): number => {
  const n = koos ? Math.abs(goed - koos) : 0;
  return n ? (nu_.mis ?? STANDAARDMIS)[Math.min(2, n) - 1] : 0;
};
export const STANDAARDBLIJFT = 10;
/** Welk deel van het salaris altijd blijft, van 0 tot 1. */
export const blijftOver = (): number => (nu_.blijft ?? STANDAARDBLIJFT) / 100;
/** Wat te veel gestuurde eenheden kosten, per dienst geteld: politie, brandweer, ambulance. */
export const teveelKost = (n: readonly number[] | undefined): number => {
  const k = nu_.teveel ?? STANDAARDTEVEEL;
  return n ? k.po * (n[0] ?? 0) + k.br * (n[1] ?? 0) + k.am * (n[2] ?? 0) : 0;
};
export const loopt = (a: Actie, nu: number): boolean => a.van <= nu && a.tot > nu;
export const actief = (soort: Actiesoort, nu: number): Actie[] =>
  nu_.acties.filter((a) => a.soort === soort && loopt(a, nu));
/** Wat spelers mogen weten: geen acties die pas later beginnen. */
/** Vroeger bewaarde het beheer bij elke prijs ook de prijs van opleidingscentrum en leslokaal, ook als niemand die had veranderd. Staat daar nog precies de oude gewone prijs, dan geldt de nieuwe. Een andere prijs blijft staan. */
export function nieuwePrijzen(r: Regels): Regels {
  if (r.prijzen) return r;
  const { lokaalPrijs, schoolPrijs, ...rest } = r;
  return {
    ...rest,
    prijzen: 1,
    ...(lokaalPrijs === undefined || lokaalPrijs === 100_000 ? {} : { lokaalPrijs }),
    ...(schoolPrijs
      ? { schoolPrijs: Object.fromEntries(Object.entries(schoolPrijs).filter(([, b]) => b !== 500_000)) }
      : {}),
  };
}
/** Of de politiehelikopter bij premium hoort, stond eerst bij de losse onderdelen. Wat daar was gekozen, blijft gelden. */
export function heliBijPremium(r: Regels): Regels {
  const { heliPremium, ...plus } = (r.plus ?? {}) as Record<string, number>;
  if (heliPremium === undefined) return r;
  const p = volledig(r.premium);
  return { ...r, plus, premium: { ...p, deel: { ...p.deel, heli: r.premium?.deel.heli ?? heliPremium === 1 } } };
}
export const openbaar = (r: Regels, nu: number): Regels => ({
  ...r,
  acties: r.acties.filter((a) => a.van < nu + 10 * 60_000 && a.tot > nu - 3 * 3600_000),
  bericht: r.bericht && r.bericht.tot > nu ? r.bericht : null,
  ...(r.events ? { events: r.events.filter((e) => eventBekend(e, nu)) } : {}),
});
export const eventsNu = (nu: number): Evenement[] => (nu_.events ?? []).filter((e) => eventLoopt(e, nu));
/** Nederland met de posten die de beheerder toevoegde, zonder wat hij verborg. Wie een verborgen post al had, houdt hem. */
export function metPosten(nl: Nederland, r: Regels): Nederland {
  if (!r.bij.length && !r.weg.length) return nl;
  const alle = [...nl.post, ...r.bij],
    weg = new Set(r.weg);
  return { ...nl, post: alle.filter((p) => !weg.has(p.id)), opPost: new Map(alle.map((p) => [p.id, p])) };
}

export const gebiedRegels = (): GebiedRegels => nu_.gebied ?? STANDAARDGEBIED;
export const groeiRegels = (): GroeiRegels => nu_.groei ?? STANDAARDGROEI;
/** Met hoeveel procent de weekbeloning per trede stijgt, hoort bij de groei en reist hier mee. */
export const weekRegels = (): WeekRegels => {
  const g = groeiRegels();
  return { ...(nu_.week ?? STANDAARDWEEK), stijgt: g.aan ? g.week : 0 };
};
export type RegelActie =
  | { d: 'week'; aan?: unknown; vanzelf?: unknown; maal?: unknown }
  | { d: 'groei'; groei: unknown }
  | { d: 'gebied'; gebied: unknown }
  | { d: 'weekeigen'; opdracht: Partial<Opdracht> }
  | { d: 'weekweg'; id: string }
  | { d: 'munten'; munten: unknown }
  | { d: 'seizoen'; id: string; zet: unknown }
  | /** met `id` past het een eigen actie aan */ { d: 'seizoenbij'; seizoen: unknown; id?: string }
  | { d: 'seizoenweg'; id: string }
  | /** met `id` past het een avond aan, zonder komt er een bij */ { d: 'avond'; avond: unknown; id?: string }
  | { d: 'avondweg'; id: string }
  | /** welke avonden er nu gelden, voor iedereen */ { d: 'avondkeus'; ids: unknown }
  | {
      d: 'prijzen';
      wagen?: unknown;
      post?: unknown;
      les?: unknown;
      mens?: unknown;
      start?: unknown;
      loon?: unknown;
      lestijd?: unknown;
      lesMinuten?: unknown;
      sollicitatieMinuten?: unknown;
      teveel?: unknown;
      blijft?: unknown;
      schoolPrijs?: unknown;
      lokaalPrijs?: unknown;
      lokaalCapaciteit?: unknown;
      schoolMaximum?: unknown;
      mis1?: unknown;
      mis2?: unknown;
    }
  | { d: 'actie'; actie: Partial<Actie> }
  | { d: 'actieweg'; id: string }
  | { d: 'post'; soort: Postsoort; naam: string; straat: string; ll: [number, number] }
  | { d: 'verberg'; id: string; weg: boolean }
  | { d: 'bericht'; tekst: string; uren: number }
  | { d: 'links'; links: unknown }
  | {
      d: 'drone';
      aan?: unknown;
      procent?: unknown;
      minuut?: unknown;
      eigen?: unknown;
      regio?: unknown;
      prijs?: unknown;
    }
  | { d: 'realisme'; realisme: unknown }
  | {
      d: 'plus';
      plus: unknown;
      namen?: unknown;
      /** prijzen van voertuigen, dezelfde als bij Prijzen */ wagen?: unknown;
    }
  /** een eigen plaatje bij een voertuig; leeg is terug naar de tekening */
  | { d: 'foto'; w: unknown; foto: unknown }
  /** één instelling terug naar gewoon, of `alles` */
  | { d: 'gewoon'; id: string }
  | { d: 'erger'; aan?: unknown; kans?: unknown; laat?: unknown }
  | { d: 'melding'; melding: unknown }
  | { d: 'meldingweg'; id: string }
  | { d: 'event'; event: unknown }
  | { d: 'eventweg'; id: string }
  | { d: 'premium'; aan?: unknown; deel?: unknown; max?: unknown }
  | {
      d: 'begin';
      start?: unknown;
      wagens?: unknown;
      mensen?: unknown;
      posten?: unknown;
      drone?: unknown;
      vanaf?: unknown;
      gratis?: unknown;
      welkom?: unknown;
    };
const ROLLEN = Object.keys(ROL) as Rol[],
  POSTEN: Postsoort[] = ['po', 'br', 'am', 'he', ...EIGENEN],
  heel = (v: unknown, min: number, max: number): number | null => {
    const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
    return Number.isFinite(n) && n >= min && n <= max ? Math.round(n) : null;
  };
const net = (v: unknown, max: number): string =>
  typeof v === 'string'
    ? v
        .normalize('NFC')
        .replace(/[\p{Cc}\p{Cf}<>]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max)
    : '';
/** Alleen bedragen die afwijken van de gewone prijs worden bewaard. */
const lijst = <T extends string>(
  ruw: unknown,
  namen: readonly T[],
  gewoon: Record<T, number>,
): Partial<Record<T, number>> | null => {
  const uit: Partial<Record<T, number>> = {};
  for (const [k, v] of Object.entries((ruw ?? {}) as Record<string, unknown>)) {
    if (!namen.includes(k as T)) continue;
    const n = heel(v, 0, 1_000_000);
    if (n === null) return null;
    if (n !== gewoon[k as T]) uit[k as T] = n;
  }
  return uit;
};
export interface Gewoon {
  wagen: Record<Rol, number>;
  post: Record<Postsoort, number>;
  les: Record<Spec, number>;
  /** hoe posten en opleidingen heten */ naam: { post: Record<Postsoort, string>; les: Record<Spec, string> };
}
const euro = (n: number): string => `€ ${n.toLocaleString('nl-NL')}`;
/** Haalt een wijziging een foto weg, dan onthoudt dit welke het was. */
export function bewaarFotos(oud: Regels, r: Regels): Regels {
  const uit = { ...oud.fotosOud };
  for (const [k, id] of Object.entries(oud.fotos ?? {}) as [Naamsleutel, string][])
    if (r.fotos?.[k] !== id) uit[k] = id;
  for (const k of Object.keys(uit) as Naamsleutel[]) if (r.fotos?.[k] === uit[k]) delete uit[k];
  const { fotosOud: _, ...rest } = r;
  return Object.keys(uit).length ? { ...rest, fotosOud: uit } : rest;
}
/** Voert één wijziging van de beheerder uit. `wat` komt in het logboek. */
export function doeRegels(
  ...[oud, ...rest]: Parameters<typeof voerUit>
): { r: Regels; wat: string } | { fout: string } {
  const u = voerUit(oud, ...rest);
  return 'fout' in u ? u : { ...u, r: bewaarFotos(oud, u.r) };
}
function voerUit(
  oud: Regels,
  a: RegelActie,
  nl: Nederland,
  gewoon: Gewoon,
  nu: number,
  id: string,
): { r: Regels; wat: string } | { fout: string } {
  const r: Regels = { ...structuredClone(oud), v: oud.v + 1 };
  r.acties = r.acties.filter((x) => x.tot > nu - 90 * 86400_000);
  gebruikEigen(oud.eigen);
  pasNamen(oud.namen);
  switch (a?.d) {
    case 'prijzen': {
      const w = lijst(a.wagen, ROLLEN, gewoon.wagen),
        p = lijst(a.post, POSTEN, gewoon.post),
        l = lijst(a.les, Object.keys(gewoon.les) as Spec[], gewoon.les),
        m = heel(a.mens, 0, 100_000),
        s = heel(a.start ?? oud.start, 0, 10_000_000),
        loon = heel(a.loon, 10, 1000),
        t = heel(a.lestijd, 1, 500),
        was = oud.mis ?? STANDAARDMIS,
        mis = [heel(a.mis1 ?? was[0], 0, 100), heel(a.mis2 ?? was[1], 0, 100)];
      if (!w || !p || !l || m === null || s === null) return { fout: 'Vul overal een heel bedrag in, vanaf 0 euro.' };
      if (loon === null || t === null)
        return { fout: 'Salaris mag 10 tot 1000 procent zijn, de lestijd 1 tot 500 procent.' };
      if (mis[0] === null || mis[1] === null) return { fout: 'Een verkeerde prioriteit mag 0 tot 100 procent kosten.' };
      const eerst = oud.teveel ?? STANDAARDTEVEEL,
        nieuw = (a.teveel ?? {}) as Record<string, unknown>,
        teveel = {} as Record<Dienst, number>;
      for (const d of ['po', 'br', 'am'] as Dienst[]) {
        const b = heel(nieuw[d] ?? eerst[d], 0, 100_000);
        if (b === null) return { fout: 'Een eenheid te veel mag 0 tot 100.000 euro kosten.' };
        teveel[d] = b;
      }
      const blijft = heel(a.blijft ?? oud.blijft ?? STANDAARDBLIJFT, 0, 100);
      if (blijft === null) return { fout: 'Wat overblijft van het salaris mag 0 tot 100 procent zijn.' };
      const sollicitatieMinuten = heel(a.sollicitatieMinuten ?? oud.sollicitatieMinuten ?? 180, 1, 1440);
      if (sollicitatieMinuten === null) return { fout: 'Verversing personeel: 1 tot 1440 minuten.' };
      const lokaalPrijs = heel(a.lokaalPrijs ?? oud.lokaalPrijs ?? LOKAALPRIJS, 0, 10000000);
      const lokaalCapaciteit = heel(a.lokaalCapaciteit ?? oud.lokaalCapaciteit ?? 5, 1, 100);
      const schoolMaximum = heel(a.schoolMaximum ?? oud.schoolMaximum ?? 5, 1, 100);
      if (lokaalPrijs === null || lokaalCapaciteit === null || schoolMaximum === null)
        return { fout: 'Ongeldige instellingen leslokalen.' };
      const schoolPrijs = { ...oud.schoolPrijs };
      for (const d of ['po', 'br', 'am'] as Dienst[]) {
        const v = (a.schoolPrijs as Record<string, unknown> | null)?.[d];
        if (v === undefined) continue;
        const prijs = heel(v, 0, 10000000);
        if (prijs === null) return { fout: 'Schoolprijs: 0 tot 10000000 euro.' };
        // Alleen wat afwijkt wordt bewaard, zodat een nieuwe gewone prijs ook hier gaat gelden.
        if (prijs === SCHOOLPRIJS) delete schoolPrijs[d];
        else schoolPrijs[d] = prijs;
      }
      const schoolGewijzigd = (['po', 'br', 'am'] as Dienst[]).some(
        (d) => (schoolPrijs[d] ?? SCHOOLPRIJS) !== (oud.schoolPrijs?.[d] ?? SCHOOLPRIJS),
      );
      const lesMinuten = { ...oud.lesMinuten };
      if (a.lesMinuten !== undefined) {
        for (const k of Object.keys(gewoon.les) as Spec[]) {
          const v = (a.lesMinuten as Record<string, unknown> | null)?.[k];
          if (v === undefined) continue;
          const min = heel(v, 0, 10080);
          if (min === null) return { fout: 'Opleidingsduur: 0 (standaard) of 1 tot 10080 minuten.' };
          if (min === 0) delete lesMinuten[k];
          else lesMinuten[k] = min;
        }
      }
      const duurGewijzigd = (Object.keys(gewoon.les) as Spec[]).some((k) => lesMinuten[k] !== oud.lesMinuten?.[k]);
      const n = [
          ...ROLLEN.map((k) => (oud.wagen[k] ?? -1) !== (w[k] ?? -1)),
          ...POSTEN.map((k) => (oud.post[k] ?? -1) !== (p[k] ?? -1)),
          ...(Object.keys(gewoon.les) as Spec[]).map((k) => (oud.les[k] ?? -1) !== (l[k] ?? -1)),
          oud.mens !== m,
          oud.start !== s,
        ].filter(Boolean).length,
        wat = [
          sollicitatieMinuten !== (oud.sollicitatieMinuten ?? 180)
            ? `Personeelsaanbod elke ${sollicitatieMinuten} minuten`
            : '',
          lokaalPrijs !== (oud.lokaalPrijs ?? LOKAALPRIJS) ||
          lokaalCapaciteit !== (oud.lokaalCapaciteit ?? 5) ||
          schoolMaximum !== (oud.schoolMaximum ?? 5)
            ? 'Leslokalen gewijzigd'
            : '',
          schoolGewijzigd ? 'Aankoopprijzen opleidingscentra gewijzigd' : '',
          duurGewijzigd ? 'Individuele opleidingsduur gewijzigd' : '',
          n ? `${n} ${n === 1 ? 'prijs' : 'prijzen'} gewijzigd` : '',
          loon !== oud.loon ? `salaris op ${loon}%` : '',
          t !== oud.lestijd ? `lestijd op ${t}%` : '',
          mis[0] !== was[0] || mis[1] !== was[1] ? `verkeerde prioriteit kost ${mis[0]}% of ${mis[1]}%` : '',
          blijft !== (oud.blijft ?? STANDAARDBLIJFT) ? `na de aftrek blijft minstens ${blijft}% salaris over` : '',
          (['po', 'br', 'am'] as Dienst[]).some((d) => teveel[d] !== eerst[d])
            ? `een eenheid te veel kost ${teveel.po}, ${teveel.br} en ${teveel.am} euro (politie, brandweer, ambulance)`
            : '',
        ].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      Object.assign(r, {
        wagen: w,
        post: p,
        les: l,
        mens: m,
        start: s,
        loon,
        lestijd: t,
        lesMinuten,
        sollicitatieMinuten,
        schoolPrijs,
        lokaalPrijs: lokaalPrijs === LOKAALPRIJS ? undefined : lokaalPrijs,
        lokaalCapaciteit,
        schoolMaximum,
        mis,
        teveel,
        blijft,
      });
      return { r, wat: wat.join(', ').replace(/^./, (c) => c.toUpperCase()) };
    }
    case 'actie': {
      const x = a.actie ?? {},
        so = Object.hasOwn(ACTIE, String(x.soort)) ? (x.soort as Actiesoort) : null;
      if (!so) return { fout: 'Kies wat voor actie het is.' };
      const e = ACTIE[so],
        n = heel(x.x, e.min, e.max),
        van = heel(x.van, nu - 86400_000, nu + 400 * 86400_000),
        tot = heel(x.tot, nu + 60_000, nu + 400 * 86400_000),
        naam = net(x.naam, 60) || e.naam;
      if (n === null)
        return { fout: `Kies een getal van ${e.min.toLocaleString('nl-NL')} tot ${e.max.toLocaleString('nl-NL')}.` };
      if (van === null || tot === null || tot <= van)
        return { fout: 'Het einde moet na het begin liggen, en nog niet voorbij zijn.' };
      if (so === 'ramp' && !MELDINGEN.some((m) => m.id === x.m && !m.rit && !m.geen))
        return { fout: 'Kies welke melding iedereen krijgt.' };
      if (r.acties.filter((y) => y.tot > nu).length >= 20)
        return { fout: 'Er staan al twintig acties klaar. Haal er eerst een weg.' };
      r.acties.push({ id, soort: so, naam, van, tot, x: n, ...(so === 'ramp' ? { m: x.m } : {}) });
      r.acties.sort((p, q) => p.van - q.van);
      return { r, wat: `Actie klaargezet: ${naam}` };
    }
    case 'actieweg': {
      const x = r.acties.find((y) => y.id === a.id);
      if (!x) return { fout: 'Deze actie bestaat niet meer.' };
      r.acties = r.acties.filter((y) => y !== x);
      return { r, wat: `Actie gestopt: ${x.naam}` };
    }
    case 'post': {
      const naam = net(a.naam, 60),
        straat = net(a.straat, 40),
        [lo, la] = Array.isArray(a.ll) ? a.ll.map(Number) : [];
      if (!POSTEN.includes(a.soort)) return { fout: 'Kies wat voor post het is.' };
      if (naam.length < 3) return { fout: 'Geef de post een naam.' };
      if (!(lo > 3.2 && lo < 7.3 && la > 50.7 && la < 53.7)) return { fout: 'Tik op de kaart waar de post staat.' };
      const pl = nl.plaats.reduce((x, y) => (afstandM(y.ll, [lo, la]) < afstandM(x.ll, [lo, la]) ? y : x));
      if (afstandM(pl.ll, [lo, la]) > 15_000) return { fout: 'Hier ligt geen Nederlandse plaats in de buurt.' };
      if (r.bij.length >= 500) return { fout: 'Er zijn al vijfhonderd posten toegevoegd.' };
      r.bij.push({
        id: `e${id}`,
        soort: a.soort,
        naam,
        straat,
        plaats: pl.naam,
        ll: [Math.round(lo * 1e4) / 1e4, Math.round(la * 1e4) / 1e4],
        regio: pl.regio,
      });
      return { r, wat: `Post toegevoegd: ${naam}, ${pl.naam}` };
    }
    case 'verberg': {
      const p = [...nl.post, ...r.bij].find((x) => x.id === a.id);
      if (!p) return { fout: 'Deze post bestaat niet.' };
      r.weg = r.weg.filter((x) => x !== p.id);
      if (a.weg) r.weg.push(p.id);
      return { r, wat: `Post ${a.weg ? 'verborgen' : 'weer zichtbaar'}: ${p.naam}, ${p.plaats}` };
    }
    case 'links': {
      const l = keurLinks(a.links);
      if ('fout' in l) return l;
      if (JSON.stringify(l) === JSON.stringify(oud.links ?? [])) return { fout: 'Er is niets veranderd.' };
      r.links = l;
      return { r, wat: l.length ? `Links: ${l.map((x) => `${x.naam} (${x.url})`).join(', ')}` : 'Links weggehaald' };
    }
    case 'bericht': {
      const t = net(a.tekst, 300),
        u = heel(a.uren, 1, 24 * 60);
      if (!t) {
        if (!r.bericht) return { fout: 'Typ eerst een bericht.' };
        r.bericht = null;
        return { r, wat: 'Mededeling weggehaald' };
      }
      if (u === null) return { fout: 'Kies hoe lang het bericht blijft staan.' };
      r.bericht = { id, tekst: t, tot: nu + u * 3600_000 };
      return { r, wat: `Mededeling: ${t}` };
    }
    case 'erger': {
      const o = oud.erger ?? STANDAARDERGER,
        k = heel(a.kans, 0, 100),
        laat = heel(a.laat, 100, 400);
      if (k === null) return { fout: 'De kans mag 0 tot 100 procent zijn.' };
      if (laat === null) return { fout: 'Te laat mag 0 tot 300 procent boven de streeftijd zijn.' };
      const n: ErgerRegels = { aan: a.aan !== false, kans: k, laat },
        wat = [
          n.aan !== o.aan ? (n.aan ? 'aan' : 'uit') : '',
          k !== o.kans ? `kans ${k}%` : '',
          laat !== o.laat ? `te laat vanaf ${laat - 100}% boven de streeftijd` : '',
        ].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      r.erger = n;
      return { r, wat: `Erger worden: ${wat.join(', ')}` };
    }
    case 'realisme': {
      const n = keurRealisme(a.realisme);
      if ('fout' in n) return n;
      const wat = realismeVerschil({ ...STANDAARDREALISME, ...oud.realisme }, n);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      r.realisme = n;
      return { r, wat: `Realisme: ${wat.join(', ')}` };
    }
    case 'plus': {
      const n = keurPlus(a.plus);
      if ('fout' in n) return n as { fout: string };
      const nieuw = { ...oud.plus, ...n };
      // Wat weer gewoon is, hoeft niet bewaard te blijven.
      for (const k of Object.keys((a.plus ?? {}) as object)) if (!(k in n)) delete nieuw[k as keyof PlusRegels];
      const mis = plusFout(nieuw);
      if (mis) return { fout: mis };
      const namen = keurNamen(oud.namen ?? {}, a.namen ?? {});
      if ('fout' in namen) return namen;
      const duur = a.wagen === undefined ? {} : lijst(a.wagen, ROLLEN, gewoon.wagen);
      if (!duur) return { fout: 'Een voertuig mag € 0 tot € 1.000.000 kosten.' };
      const wagen = { ...oud.wagen };
      for (const k of ROLLEN)
        if (Object.hasOwn((a.wagen ?? {}) as object, k)) {
          if (duur[k] === undefined) delete wagen[k];
          else wagen[k] = duur[k];
        }
      const wat = [
        ...ROLLEN.flatMap((k) =>
          wagen[k] === oud.wagen[k] ? [] : [`${ROL[k]}: prijs ${euro(wagen[k] ?? gewoon.wagen[k])}`],
        ),
        ...(Object.keys(VASTENAAM) as Naamsleutel[]).flatMap((k) => {
          const t = namen.namen[k] ?? VASTENAAM[k];
          return t === naamVan(k) ? [] : [`${naamVan(k)} heet nu ${t}`];
        }),
        ...plusVerschil(oud.plus ?? {}, nieuw),
      ];
      if (Object.keys(namen.namen).length) r.namen = namen.namen;
      else delete r.namen;
      r.wagen = wagen;
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      if (Object.keys(nieuw).length) r.plus = nieuw;
      else delete r.plus;
      return { r, wat: `Extra: ${wat.join(', ')}` };
    }
    case 'foto': {
      if (!isNaamsleutel(a.w) || (a.foto !== '' && !isFotoId(a.foto))) return { fout: 'Dit plaatje klopt niet.' };
      if ((oud.fotos?.[a.w] ?? '') === a.foto) return { fout: 'Er is niets veranderd.' };
      const fotos = { ...oud.fotos };
      if (a.foto) fotos[a.w] = a.foto;
      else delete fotos[a.w];
      if (Object.keys(fotos).length) r.fotos = fotos;
      else delete r.fotos;
      return { r, wat: `${naamVan(a.w)}: ${a.foto ? 'eigen foto' : 'terug naar de tekening'}` };
    }
    case 'gewoon':
      return zetGewoon(r, String(a.id ?? ''), gewoon);
    case 'drone': {
      const o = oud.drone ?? STANDAARDDRONE,
        p = (a.procent ?? {}) as Record<string, unknown>,
        procent = {} as Record<DroneSoort, number>;
      for (const k of DRONESOORTEN) {
        const n = heel(p[k], 0, 300);
        if (n === null) return { fout: 'Een percentage mag 0 tot 300 zijn.' };
        procent[k] = n;
      }
      const minuut = heel(a.minuut, 15, 900),
        eigen = heel(a.eigen, 0, 900),
        regio = heel(a.regio, 0, 900),
        prijs = heel(a.prijs, 0, 1_000_000);
      if (minuut === null) return { fout: 'De tijd om te reageren mag 15 tot 900 seconden zijn.' };
      if (eigen === null || regio === null)
        return { fout: 'De drone mag 0 tot 900 seconden na de eerste eenheid komen.' };
      if (prijs === null) return { fout: 'Vul een hele prijs in, vanaf 0 euro.' };
      const n: DroneRegels = { aan: a.aan !== false, procent, minuut, eigen, regio, prijs },
        wat = [
          n.aan !== o.aan ? `drone ${n.aan ? 'aan' : 'uit'}` : '',
          ...DRONESOORTEN.map((k) =>
            procent[k] !== o.procent[k] ? `${DRONESOORT[k].toLowerCase()} op ${procent[k]}%` : '',
          ),
          minuut !== o.minuut ? `reageren binnen ${minuut} seconden` : '',
          eigen !== o.eigen ? `eigen drone na ${eigen} seconden` : '',
          regio !== o.regio ? `drone van de regio na ${regio} seconden` : '',
          prijs !== o.prijs ? `prijs ${euro(prijs)}` : '',
        ].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      r.drone = n;
      return { r, wat: `Drone: ${wat.join(', ')}` };
    }
    case 'melding': {
      const e = keurEigen(a.melding);
      if ('fout' in e) return e;
      const l = r.eigen ?? [],
        al = l.findIndex((x) => x.id === e.id),
        leeg = !isNieuw(e) && Object.keys(e).length === 2,
        naam = e.titel ?? (vasteMelding(e.van) ? soort(vasteMelding(e.van)!.soort[0]).naam : e.van);
      if (leeg) {
        if (al < 0) return { fout: 'Er is niets veranderd.' };
        l.splice(al, 1);
      } else if (al >= 0) {
        if (JSON.stringify(l[al]) === JSON.stringify(e)) return { fout: 'Er is niets veranderd.' };
        l[al] = e;
      } else {
        if (l.length >= MAXEIGEN) return { fout: `Er zijn al ${MAXEIGEN} eigen of aangepaste meldingen.` };
        l.push(e);
      }
      if (JSON.stringify(l).length > MAXTEKENS) return { fout: 'Alle eigen meldingen samen zijn te groot.' };
      if (l.length) r.eigen = l;
      else delete r.eigen;
      return {
        r,
        wat: `${leeg ? 'Melding weer gewoon' : al >= 0 || !isNieuw(e) ? 'Melding aangepast' : 'Nieuwe melding'}: ${naam}`,
      };
    }
    case 'meldingweg': {
      const l = r.eigen ?? [],
        x = l.find((e) => e.id === a.id);
      if (!x) return { fout: 'Deze melding is al weg.' };
      r.eigen = l.filter((e) => e !== x);
      if (!r.eigen.length) delete r.eigen;
      r.acties = r.acties.filter((q) => q.m !== x.id || !isNieuw(x));
      return {
        r,
        wat: `${isNieuw(x) ? 'Melding verwijderd' : 'Melding weer gewoon'}: ${x.titel ?? soort(vasteMelding(x.van)!.soort[0]).naam}`,
      };
    }
    case 'event': {
      const e = keurEvent(a.event, id, nu);
      if ('fout' in e) return e;
      const l = (r.events ?? []).filter((x) => x.tot > nu - 60 * 86400_000);
      if (l.filter((x) => x.tot > nu).length >= 12) return { fout: 'Er staan al twaalf evenementen klaar.' };
      if (l.some((x) => x.tot > e.van && x.van < e.tot))
        return { fout: 'Er is dan al een evenement. Kies een andere tijd.' };
      r.events = [...l, e].sort((p, q) => p.van - q.van);
      return { r, wat: `Evenement gepland: ${e.naam}` };
    }
    case 'eventweg': {
      const x = (r.events ?? []).find((y) => y.id === a.id);
      if (!x) return { fout: 'Dit evenement bestaat niet meer.' };
      r.events = r.events!.filter((y) => y !== x);
      return { r, wat: `Evenement ${x.van > nu ? 'geschrapt' : 'gestopt'}: ${x.naam}` };
    }
    case 'groei': {
      const o = oud.groei ?? STANDAARDGROEI,
        g = keurGroei(a.groei);
      if ('fout' in g) return g;
      const n = g.treden.filter((t, i) => JSON.stringify(t) !== JSON.stringify(o.treden[i])).length,
        wat = [
          g.aan !== o.aan ? (g.aan ? 'aan' : 'uit') : '',
          g.post !== o.post ? `post ${g.post}% duurder per stuk` : '',
          g.wagen !== o.wagen ? `voertuig ${g.wagen}% duurder per stuk` : '',
          g.mens !== o.mens ? `persoon ${g.mens}% duurder per stuk` : '',
          g.cadeau !== o.cadeau ? `${g.cadeau} gratis bij een nieuwe trede` : '',
          g.week !== o.week ? `weekbeloning ${g.week}% hoger per trede` : '',
          n === 1
            ? `trede ${TREDENAAM[g.treden.findIndex((t, i) => JSON.stringify(t) !== JSON.stringify(o.treden[i]))]} gewijzigd`
            : n
              ? `${n} treden gewijzigd`
              : '',
        ].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      r.groei = g;
      return { r, wat: `Groei: ${wat.join(', ')}` };
    }
    case 'gebied': {
      const g = keurGebied(a.gebied);
      if ('fout' in g) return g;
      const wat = gebiedVerschil(oud.gebied ?? STANDAARDGEBIED, g, (i) => MKNAAM[i]);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      r.gebied = g;
      return { r, wat: `Meldkamers kopen: ${wat.join(', ')}` };
    }
    case 'week': {
      const o = oud.week ?? STANDAARDWEEK,
        vanzelf = heel(a.vanzelf ?? o.vanzelf, 0, 6),
        maal = heel(a.maal ?? o.maal, 10, 1000);
      if (vanzelf === null) return { fout: 'Het spel kan 0 tot 6 opdrachten per week kiezen.' };
      if (maal === null) return { fout: 'De beloning mag 10 tot 1000 procent zijn.' };
      const n: WeekRegels = { ...o, aan: (a.aan ?? o.aan) === true, vanzelf, maal },
        wat = [
          n.aan !== o.aan ? (n.aan ? 'aan' : 'uit') : '',
          vanzelf !== o.vanzelf ? `${vanzelf} per week van het spel` : '',
          maal !== o.maal ? `beloning op ${maal}%` : '',
        ].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      r.week = n;
      return { r, wat: `Weekopdrachten: ${wat.join(', ')}` };
    }
    case 'weekeigen': {
      const o = oud.week ?? STANDAARDWEEK,
        e = keurOpdracht(a.opdracht, id);
      if ('fout' in e) return e;
      if (o.eigen.length >= MAXWEEKEIGEN)
        return { fout: `Er zijn al ${MAXWEEKEIGEN} eigen opdrachten. Haal er eerst een weg.` };
      if (o.eigen.some((x) => x.tel === e.tel && x.n === e.n && x.min === e.min))
        return { fout: 'Deze opdracht staat er al.' };
      r.week = { ...o, eigen: [...o.eigen, e] };
      return { r, wat: `Weekopdracht erbij: ${opdrachtTekst(e)}, ${euro(e.geld)}` };
    }
    case 'weekweg': {
      const o = oud.week ?? STANDAARDWEEK,
        e = o.eigen.find((x) => x.id === a.id);
      if (!e) return { fout: 'Deze opdracht is al weg.' };
      r.week = { ...o, eigen: o.eigen.filter((x) => x !== e) };
      return { r, wat: `Weekopdracht weg: ${opdrachtTekst(e)}` };
    }
    case 'seizoen': {
      if (!Object.hasOwn(SEIZOEN, a.id)) return { fout: 'Deze seizoensactie is er niet.' };
      const s = a.id as SeizoenId,
        o = { ...STANDAARDSEIZOEN[s], ...oud.seizoen?.[s] },
        z = keurZet(a.zet, schuift(s));
      if ('fout' in z) return z;
      const wat = [
        z.aan !== o.aan ? (z.aan ? 'aan' : 'uit') : '',
        z.van !== o.van || z.tot !== o.tot
          ? z.van
            ? `${dagTekst(z.van)} tot en met ${dagTekst(z.tot)}`
            : dagTekst('')
          : '',
        z.doel !== o.doel ? `doel ${z.doel}` : '',
        z.geld !== o.geld ? euro(z.geld) : '',
        z.munt !== o.munt ? munten(z.munt ?? 0) : '',
        z.prem !== o.prem ? `${z.prem} dagen premium` : '',
      ].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      r.seizoen = { ...oud.seizoen, [s]: z };
      return { r, wat: `Seizoensactie ${SEIZOEN[s].naam}: ${wat.join(', ')}` };
    }
    case 'seizoenbij': {
      const l = oud.seizoeneigen ?? [],
        was = l.find((x) => x.id === a.id),
        e = keurEigenSeizoen(a.seizoen, id);
      if ('fout' in e) return e;
      if (a.id !== undefined) {
        if (!was) return { fout: 'Deze seizoensactie is al weg.' };
        r.seizoeneigen = l.map((x) => (x === was ? { ...e, id: was.id } : x));
        return { r, wat: `Seizoensactie aangepast: ${e.naam}` };
      }
      if (l.length >= MAXSEIZOENEIGEN)
        return { fout: `Er zijn al ${MAXSEIZOENEIGEN} eigen seizoensacties. Haal er eerst een weg.` };
      r.seizoeneigen = [...l, e];
      return { r, wat: `Seizoensactie erbij: ${e.naam}, ${dagTekst(e.van)} tot en met ${dagTekst(e.tot)}` };
    }
    case 'seizoenweg': {
      const e = oud.seizoeneigen?.find((x) => x.id === a.id);
      if (!e) return { fout: 'Deze seizoensactie is al weg.' };
      r.seizoeneigen = oud.seizoeneigen!.filter((x) => x !== e);
      return { r, wat: `Seizoensactie weg: ${e.naam}` };
    }
    case 'avond': {
      const al = avonden(oud),
        was = al.find((x) => x.id === a.id),
        n = keurAvond(a.avond, a.id === 'oudnieuw');
      if ('fout' in n) return n;
      if (a.id !== undefined && !was) return { fout: 'Deze avond is al weg.' };
      if (al.some((x) => x !== was && x.naam.toLowerCase() === n.naam.toLowerCase()))
        return { fout: 'Er is al een avond met deze naam.' };
      const l = oud.avondeigen ?? [];
      if (!was) {
        if (l.length >= MAXAVONDEIGEN)
          return { fout: `Er zijn al ${MAXAVONDEIGEN} eigen avonden. Haal er eerst een weg.` };
        r.avondeigen = [...l, { id: `a${id}`.slice(0, 24), ...n }];
        return { r, wat: `Soort avond erbij: ${n.naam}, ${n.extra}% extra, ${soortTekst(n.soorten)}` };
      }
      const wat = [
        n.aan !== was.aan ? (n.aan ? 'aan' : 'uit') : '',
        n.naam !== was.naam ? `heet nu ${n.naam}` : '',
        n.extra !== was.extra ? `${n.extra}% extra` : '',
        [...n.soorten].sort().join() !== [...was.soorten].sort().join() ? soortTekst(n.soorten) || 'geen soorten' : '',
      ].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      if (isVast(was.id)) r.avond = { ...oud.avond, [was.id]: n };
      else r.avondeigen = l.map((x) => (x.id === was.id ? { id: x.id, ...n } : x));
      return { r, wat: `Soort avond ${was.naam}: ${wat.join(', ')}` };
    }
    case 'avondweg': {
      const e = oud.avondeigen?.find((x) => x.id === a.id);
      if (!e) return { fout: 'Deze avond is al weg.' };
      r.avondeigen = oud.avondeigen!.filter((x) => x !== e);
      if (oud.avondkeus) r.avondkeus = oud.avondkeus.filter((x) => x !== a.id);
      return { r, wat: `Soort avond weg: ${e.naam}` };
    }
    case 'avondkeus': {
      const l = keurKeus(oud, a.ids);
      if ('fout' in l) return l;
      if (l.join() === (oud.avondkeus ?? []).join()) return { fout: 'Er is niets veranderd.' };
      r.avondkeus = l;
      return { r, wat: `Avond voor iedereen: ${keusTekst(oud, l)}` };
    }
    case 'premium': {
      const o = volledig(oud.premium),
        w = (a.deel ?? {}) as Record<string, unknown>,
        deel = Object.fromEntries(
          PREMIUMDELEN.map((k) => [k, k === 'heli' && w.heli === undefined ? o.deel.heli : w[k] === true]),
        ) as Record<Premiumdeel, boolean>,
        max = TEMPI.includes(a.max as number) ? (a.max as number) : null;
      if (max === null) return { fout: 'Kies de hoogste snelheid zonder premium.' };
      const n: PremiumRegels = { aan: a.aan === true, deel, max };
      if (n.aan && !PREMIUMDELEN.some((k) => deel[k])) return { fout: 'Kies eerst wat er bij premium hoort.' };
      const wat = [
        n.aan !== o.aan ? (n.aan ? 'verschil staat aan' : 'verschil staat uit, iedereen heeft alles') : '',
        ...PREMIUMDELEN.map((k) =>
          deel[k] !== o.deel[k]
            ? `${PREMIUMDEEL[k].naam.toLowerCase()} ${deel[k] ? 'alleen voor premium' : 'voor iedereen'}`
            : '',
        ),
        max !== o.max ? `zonder premium tot ${max}x` : '',
      ].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      r.premium = n;
      return { r, wat: `Premium: ${wat.join(', ')}` };
    }
    case 'munten': {
      const o = heleMunten(oud.munten),
        n = keurMunten(a.munten);
      if ('fout' in n) return n;
      const wat = [
        n.aan !== o.aan ? (n.aan ? 'aan' : 'uit') : '',
        n.kopen !== o.kopen ? `kopen voor echt geld ${n.kopen ? 'aan' : 'uit'}` : '',
        ...ARTIKELEN.map((k) => {
          const x = n.artikel[k];
          return JSON.stringify(x) === JSON.stringify(o.artikel[k])
            ? ''
            : `${artikelTekst(k, x.n)} ${x.aan ? (naarWaarde(k) ? 'te koop' : `voor ${munten(x.prijs)}`) : 'niet te koop'}`;
        }),
        ...n.pakket.map((p, i) =>
          JSON.stringify(p) === JSON.stringify(o.pakket[i])
            ? ''
            : `pakket ${i + 1}: ${munten(p.munten)} voor ${prijsTekst(p.cent)}`,
        ),
        ...MUNTSLEUTELS.map((k) =>
          n.veld[k] === o.veld[k] ? '' : `${MUNTVELDEN[k].naam.toLowerCase()} ${muntTekst(k, n.veld[k])}`,
        ),
      ].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      r.munten = n;
      return { r, wat: `Credits: ${wat.join(', ')}` };
    }
    case 'begin': {
      const o = oud.begin ?? STANDAARDBEGIN,
        me = (a.mensen ?? {}) as Record<string, unknown>,
        start = heel(a.start, 0, 10_000_000),
        wagens = heel(a.wagens, 0, 100),
        posten = heel(a.posten, 0, 50),
        po = heel(me.po, 0, 80),
        br = heel(me.br, 0, 80),
        am = heel(me.am, 0, 80),
        welkom = net(a.welkom, 300),
        vanaf: Partial<Record<Rol, number>> = {};
      if (start === null) return { fout: 'Vul een heel bedrag in, vanaf 0 euro.' };
      if (wagens === null) return { fout: 'Gratis voertuigen mogen 0 tot 100 zijn.' };
      if (posten === null) return { fout: 'Extra posten mogen 0 tot 50 zijn.' };
      if (po === null || br === null || am === null) return { fout: 'Gratis mensen mogen 0 tot 80 per dienst zijn.' };
      for (const [k, v] of Object.entries((a.vanaf ?? {}) as Record<string, unknown>)) {
        if (!ROLLEN.includes(k as Rol)) continue;
        const n = heel(v, 0, 10_000);
        if (n === null) return { fout: 'Een voertuig mag na 0 tot 10.000 meldingen vrijkomen.' };
        if (n) vanaf[k as Rol] = n;
      }
      const keus = a.gratis && typeof a.gratis === 'object' ? (a.gratis as Record<string, unknown>) : undefined,
        gratis: NonNullable<BeginRegels['gratis']> = keus
          ? Object.fromEntries(
              WAGENSOORTEN.flatMap((w) =>
                typeof keus[w] === 'boolean' && keus[w] !== standaardGratis(w) ? [[w, keus[w]]] : [],
              ),
            )
          : (o.gratis ?? {}),
        vrij = (x: BeginRegels['gratis'], w: Wagensoortnaam): boolean => x?.[w] ?? standaardGratis(w);
      if (wagens && ['NH', 'TS', 'AMB'].every((k) => !vrij(gratis, k as Rol)))
        return { fout: 'Laat noodhulp, tankautospuit of ambulance gratis kiezen, anders kan niemand beginnen.' };
      if (['NH', 'TS', 'AMB'].every((k) => vanaf[k as Rol]))
        return { fout: 'Laat noodhulp, tankautospuit of ambulance meteen vrij, anders kan niemand beginnen.' };
      const n: BeginRegels = {
          wagens,
          mensen: { po, br, am },
          posten,
          drone: a.drone === true,
          vanaf,
          welkom,
          ...(Object.keys(gratis).length ? { gratis } : {}),
        },
        wat = [
          start !== oud.start ? `geld op ${euro(start)}` : '',
          wagens !== o.wagens ? `${wagens} ${wagens === 1 ? 'gratis voertuig' : 'gratis voertuigen'}` : '',
          po !== o.mensen.po || br !== o.mensen.br || am !== o.mensen.am ? `gratis mensen ${po}, ${br} en ${am}` : '',
          posten !== o.posten ? `${posten} extra ${posten === 1 ? 'post' : 'posten'}` : '',
          n.drone !== o.drone ? `eigen drone ${n.drone ? 'erbij' : 'niet erbij'}` : '',
          ROLLEN.some((k) => (vanaf[k] ?? 0) !== (o.vanaf[k] ?? 0)) ? 'voertuigen die later vrijkomen' : '',
          WAGENSOORTEN.some((w) => vrij(gratis, w) !== vrij(o.gratis, w)) ? 'welke voertuigen gratis mogen' : '',
          welkom !== o.welkom ? 'welkomstbericht' : '',
        ].filter(Boolean);
      if (!wat.length) return { fout: 'Er is niets veranderd.' };
      Object.assign(r, { start, begin: n });
      return { r, wat: `Begin van spelers: ${wat.join(', ')}` };
    }
    default:
      return { fout: 'Onbekende opdracht.' };
  }
}
export const bedrag = euro;

/* ---------- Het korps van een speler aanpassen ---------- */
export type BeheerActie =
  | { d: 'geld'; b: number; reden: string }
  | { d: 'wagen'; rol: Rol; type?: Uitvoering; post: string }
  | { d: 'wagenweg'; id: string }
  | { d: 'mens'; dienst: Dienst; spec?: Spec; post: string }
  | { d: 'mensweg'; id: string }
  | { d: 'post'; id: string }
  | { d: 'postweg'; id: string }
  | /** waar een post zich op toelegt, zonder dat de speler betaalt */ { d: 'vak'; id: string; vak: Vak | null }
  | /** geeft een meldkamer erbij, zonder dat de speler betaalt */ { d: 'gebied'; mk: number }
  | /** de speler kiest er zelf een, gratis */ { d: 'mkgratis'; aan: boolean }
  | /** deze speler mag alles samen in één dienst doen */ { d: 'mksamen'; aan: boolean }
  | { d: 'lesklaar' }
  | /** zoveel trappen van een onderdeel op een post */ { d: 'bouw'; id: string; deel: Bouwdeel; n: number }
  | /** een samenwerking met een ziekenhuis */ { d: 'partner'; id: string; aan: boolean }
  | /** wat er nu wordt gebouwd, is klaar */ { d: 'bouwklaar' }
  | { d: 'opnieuw' };
export interface Logregel {
  t: number;
  wat: string;
  toestel: string;
  /** welke beheerder het deed */ wie?: string;
}
