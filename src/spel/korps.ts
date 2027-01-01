import { isVervoer } from './meer';
import { klein } from './namen';
import {
  isVakles,
  isVoor,
  KMARRANG,
  LESNUMMER,
  OPLEIDING,
  RANG,
  SPECS,
  VAKLES,
  type Spec,
  type Vakles,
} from './opleiding';
import { HANG, isHang, type Hang } from './aanhanger';
import { BEMAND, UITRUK } from './plus';
import { heleMunten, verdient } from './munten';
import { raapOp, telSeizoen, type Periode, type Seizoen, type Seizoenstand } from './seizoen';
import { EIGEN, type Eigen, eigenMens, eigenPost, zetEigen } from './diensten';
import { dienstAan, dienstBij, doetNiet, eigenenAan, type Elke } from './dienstaan';
import {
  type Bak,
  eigenVan,
  isBak,
  isHaakarm,
  isKmar,
  isLos,
  isUitvoering,
  UITVOERING,
  type Uitvoering,
} from './uitvoering';
import { rollenVan } from './meenemen';
import { isVak, VAK, vakLoont, type Vak } from './vak';
import { afstandM, KMAARD, type Aard, type LL, type Plek } from './gebied';
import {
  DIENST,
  heeftDienst,
  keurUren,
  ROL,
  ROLDIENST,
  rechtuit,
  vliegt,
  type Dienst,
  type Rol,
  type Vast,
} from './eenheden';
import {
  BOUWBIJ,
  celBij,
  isBouwdeel,
  kanDeel,
  bouwnut,
  postPlek,
  procentVan,
  trap,
  trapMax,
  trapPrijs,
  trapTijd,
  type Bouwdeel,
  type Bouwnut,
  type Bouwplaats,
  type Bouwstand,
} from './bouw';
import { telMee, type Tellen } from './eretekens';
import { gebiedPrijs, MKNAAM, SAMEN } from './gebieden';
import {
  duurder,
  groeistand,
  MAXPOSTEN,
  MAXWAGENS,
  plekNa,
  TREDENAAM,
  tredeBij,
  tredeVan,
  type Groeistand,
} from './groei';
import { telWeek, type Opdracht, type Weekstand } from './opdrachten';
import { keurInzet, type Belasting, type Kamer } from './kamer';
import { KMARPLEKKEN } from './kmar';
import { KUSTPLEKKEN } from './kust';
import { vindMelding, type Inzet } from './meldingen';
import type { Bedden } from './zorg';
import type { Gevangenis, Nederland, Post, Postsoort, School, Zorgsoort } from './nederland';
import { keurSnel, type Snel } from './nummers';
import { keurRondes, type Ronde } from './ronde';
import {
  plus,
  eventsNu,
  beginRegels,
  magGratis,
  STANDAARDBEGIN,
  prioKost,
  teveelKost,
  blijftOver,
  actief,
  droneRegels,
  gebiedRegels,
  groeiRegels,
  regels,
  weekRegels,
  type BeheerActie,
  type Gewoon,
  LOKAALPRIJS,
  SCHOOLPRIJS,
} from './regels';

/** Je eigen korps: posten, voertuigen, mensen, opleidingen en geld. Alles hier is zuiver rekenwerk; de server voert het uit en bewaart het. */
export {
  isVakles,
  isVoor,
  LESNUMMER,
  OPLEIDING,
  RANG,
  SPECS,
  VAKLES,
  type Opleiding,
  type Spec,
  type Vakles,
} from './opleiding';
/** Prijs en bemanning. `met` is hoeveel daarvan de opleiding `spec` nodig hebben. */
export const WAGEN: Record<Rol, { prijs: number; bemand: number; spec?: Spec; met: number; uitruk: number }> = {
  NH: { prijs: 6000, bemand: BEMAND.NH, met: 0, uitruk: UITRUK.NH },
  VK: { prijs: 8000, bemand: BEMAND.VK, spec: 'verkeer', met: 1, uitruk: UITRUK.VK },
  HG: { prijs: 7000, bemand: BEMAND.HG, spec: 'hond', met: 1, uitruk: UITRUK.HG },
  OVDP: { prijs: 7000, bemand: BEMAND.OVDP, spec: 'ovdp', met: 1, uitruk: UITRUK.OVDP },
  TS: { prijs: 20000, bemand: BEMAND.TS, met: 0, uitruk: UITRUK.TS },
  HW: { prijs: 28000, bemand: BEMAND.HW, spec: 'hoogte', met: 1, uitruk: UITRUK.HW },
  HV: { prijs: 22000, bemand: BEMAND.HV, spec: 'hv', met: 1, uitruk: UITRUK.HV },
  WO: { prijs: 18000, bemand: BEMAND.WO, spec: 'duik', met: 2, uitruk: UITRUK.WO },
  OVD: { prijs: 7000, bemand: BEMAND.OVD, spec: 'ovdb', met: 1, uitruk: UITRUK.OVD },
  AMB: { prijs: 12000, bemand: BEMAND.AMB, met: 0, uitruk: UITRUK.AMB },
  RR: { prijs: 6000, bemand: BEMAND.RR, spec: 'solo', met: 1, uitruk: UITRUK.RR },
  ZA: { prijs: 8000, bemand: BEMAND.ZA, met: 0, uitruk: UITRUK.ZA },
  OVDG: { prijs: 7000, bemand: BEMAND.OVDG, spec: 'ovdg', met: 1, uitruk: UITRUK.OVDG },
  MMT: { prijs: 120000, bemand: BEMAND.MMT, spec: 'mmt', met: 1, uitruk: UITRUK.MMT },
  ME: { prijs: 15000, bemand: BEMAND.ME, spec: 'me', met: 3, uitruk: UITRUK.ME },
  AT: { prijs: 25000, bemand: BEMAND.AT, spec: 'at', met: 3, uitruk: UITRUK.AT },
  HEP: { prijs: 150000, bemand: BEMAND.HEP, spec: 'heli', met: 1, uitruk: UITRUK.HEP },
  WT: { prijs: 20000, bemand: BEMAND.WT, spec: 'pomp', met: 1, uitruk: UITRUK.WT },
  RB: { prijs: 15000, bemand: BEMAND.RB, spec: 'boot', met: 1, uitruk: UITRUK.RB },
  SB: { prijs: 24000, bemand: BEMAND.SB, spec: 'schuim', met: 1, uitruk: UITRUK.SB },
  GS: { prijs: 16000, bemand: BEMAND.GS, spec: 'stof', met: 1, uitruk: UITRUK.GS },
};
/** Uitvoeringen die er later een opleiding bij kregen, en waar het beheer het aantal mensen instelt. */
const LATEREIS: Partial<Record<Uitvoering, { spec: Spec; met: 'icMet' | 'grootMet' }>> = {
  IC: { spec: 'ic', met: 'icMet' },
  GB: { spec: 'groot', met: 'grootMet' },
  GG: { spec: 'groot', met: 'grootMet' },
};
/** Mag je dit voertuig nu kopen? */
export const koopbaar = (rol: Rol, type?: Uitvoering): boolean =>
  dienstAan(dienstBij({ rol, ...(type ? { type } : {}) })) &&
  !!(type ? !UITVOERING[type].bak && plus()[`${type}Aan`] : plus()[`koop${rol}`]);
/** Wat een nieuw voertuig nodig heeft en kost, met alles wat het beheer heeft ingesteld. Voor een voertuig dat er al is: `eisVan()`. */
export function wagenEis(
  rol: Rol,
  type?: Uitvoering,
  hang?: Hang,
  /** van voor de extra opleiding, dus zonder die eis */ oud = false,
): { naam: string; prijs: number; bemand: number; plek: number; met: number; spec?: Spec; uitruk: number } {
  const u = type && UITVOERING[type],
    // Wie alleen helpt, heeft de opleiding van zijn soort niet nodig.
    g = u?.los ? { ...WAGEN[rol], spec: undefined, met: 0, bemand: u.bemand } : WAGEN[rol],
    h = hang && HANG[hang],
    l = !oud && type && plus().zorgLesAan ? LATEREIS[type] : undefined,
    x = l
      ? { ...g, spec: l.spec, met: plus()[l.met], bemand: u!.bemand }
      : u?.spec
        ? { ...g, spec: u.spec, met: u.met ?? 1, bemand: u.bemand }
        : h?.spec && !g.spec
          ? { ...g, spec: h.spec, met: h.met ?? 1 }
          : g,
    p = plus(),
    // Er rijden altijd genoeg mensen mee om met de aanhanger te werken.
    bemand = Math.max(type ? p[`${type}Ploeg`] : p[`ploeg${rol}`], h?.met ?? 1);
  return {
    naam: type ? UITVOERING[type].naam : ROL[rol],
    prijs: type ? p[`${type}Prijs`] : (regels().wagen[rol] ?? x.prijs),
    bemand,
    plek: Math.max(bemand, type ? p[`${type}Plek`] : p[`plek${rol}`]),
    // Wie alleen met opgeleide mensen rijdt, doet dat ook met een andere ploeg.
    met: x.met === x.bemand ? bemand : Math.min(x.met, bemand),
    ...(x.spec ? { spec: x.spec } : {}),
    uitruk: (type ? p[`${type}Uitruk`] : p[`uitruk${rol}`]) + (hang ? p[`${hang}Later`] : 0),
  };
}
/** Wat dit voertuig nodig heeft. */
export const eisVan = (w: Pick<Wagen, 'rol' | 'type' | 'hang' | 'eis'>): ReturnType<typeof wagenEis> =>
  wagenEis(w.rol, w.type, w.hang, !w.eis);
/** Past deze aanhanger achter dit voertuig? Wie al een eigen opleiding vraagt, kan er geen tweede bij hebben. */
export const kanHang = (w: { rol: Rol; type?: Uitvoering }, h: Hang): boolean =>
  HANG[h].voor.includes(w.rol) &&
  !vliegt(w) &&
  // De marechaussee heeft geen paardentrailer.
  !(h === 'PA' && w.type && UITVOERING[w.type].kmar) &&
  !(HANG[h].spec && wagenEis(w.rol, w.type).spec) &&
  !(HANG[h].ook && rollenVan(w).includes(HANG[h].ook)) &&
  !(w.type && UITVOERING[w.type].rijdt === 'motor');
/** De naam van dit voertuig, met zijn uitvoering. */
export const wagenNaam = (w: { rol: Rol; type?: Uitvoering }): string =>
  w.type ? UITVOERING[w.type].naam : ROL[w.rol];
export const POSTSOORT: Record<Postsoort, { naam: string; d: Dienst; prijs: number }> = {
  po: { naam: 'Politiebureau', d: 'po', prijs: 10000 },
  br: { naam: 'Kazerne', d: 'br', prijs: 12000 },
  am: { naam: 'Ambulancepost', d: 'am', prijs: 10000 },
  he: { naam: 'Basis traumahelikopter', d: 'am', prijs: 40000 },
  km: { naam: 'Marechausseekazerne', d: 'po', prijs: 15000 },
  rw: { naam: 'Steunpunt Rijkswaterstaat', d: 'po', prijs: 12000 },
  rd: { naam: 'Reddingsstation', d: 'br', prijs: 14000 },
  df: { naam: 'Kazerne Defensie', d: 'po', prijs: 16000 },
};
/** Wat een nieuwe speler gewoon gratis krijgt. De beheerder kan dat aanpassen: `beginRegels()`. */
export const GRATISWAGENS = STANDAARDBEGIN.wagens,
  GRATISMENSEN = STANDAARDBEGIN.mensen.po;
/** Welke voertuigen op welke post mogen staan. */
export const magOp = (w: { rol: Rol; type?: Uitvoering }, p: Postsoort): boolean =>
  isKmar(w)
    ? p === 'km' || (p === 'po' && !plus().kmAan)
    : eigenVan(w)
      ? p === eigenVan(w)
      : w.rol === 'MMT'
        ? p === 'he'
        : p !== 'he' && ROLDIENST[w.rol] === p;
/** Wie bij een dienst met eigen mensen hoort, werkt alleen op een post van die dienst, en niemand anders werkt daar. */
export const magWerken = (m: Pick<Mens, 'd' | 'km' | 'bij'>, p: Postsoort): boolean =>
  POSTSOORT[p].d === m.d && eigenMens(m) === eigenPost(p);
/** Kan een speler deze soort post nu openen? */
export const postOpen = (p: Postsoort): boolean =>
  dienstAan(postDienst(p)) && (!eigenPost(p) || !!plus()[`${eigenPost(p)!}Aan`]);
export const postDienst = (p: Postsoort): Elke => eigenPost(p) ?? POSTSOORT[p].d;
/** Bij welke dienst iemand hoort. */
export const mensDienst = (m: Pick<Mens, 'd' | 'km' | 'bij'>): Elke => eigenMens(m) ?? m.d;
/** Een opleidingscentrum is er ook voor de diensten met eigen mensen die eronder vallen. */
export const schoolAan = (d: Dienst): boolean => dienstAan(d) || eigenenAan().some((e) => EIGEN[e].d === d);

export interface Mens {
  id: string;
  naam: string;
  d: Dienst;
  /** hoort bij de marechaussee */ km?: true;
  /** hoort bij een andere dienst met eigen mensen, zie `diensten.ts` */ bij?: Exclude<Eigen, 'km'>;
  spec: Spec[];
  post: string;
  /** vaste plek: een voertuig, of `-` voor reserve. Leeg: het spel verdeelt */ wagen?: string;
  /** `extern`: op een landelijke school, dus niet in het eigen centrum */ les?: {
    spec: Spec;
    klaar: number;
    school: string;
    extern?: true;
  };
  /** ervaring: elke melding telt mee met zijn cijfer */ xp?: number;
}
export interface Wagen {
  id: string;
  rol: Rol;
  /** welke uitvoering van zijn soort; ontbreekt het, dan de gewone */ type?: Uitvoering;
  /** aanhanger die erachter hangt, en wat die kostte */ hang?: Hang;
  hangPrijs?: number;
  /** haakarmvoertuig: de andere bakken, die op de post staan; `type` is de bak die erop staat */ bakken?: Bak[];
  /** wat de los gekochte bakken kostten */ bakPrijs?: Partial<Record<Bak, number>>;
  /** als wat het haakarmvoertuig is gekocht; ontbreekt het, dan is dat `type` */ kocht?: Uitvoering;
  post: string;
  /** staat uit dienst */ uit?: boolean;
  /** rijdt alleen van dit uur tot dat uur; ontbreekt het, dan de hele dag */ uren?: [number, number];
  /** kreeg je bij de start */ gratis?: boolean;
  /** Werkelijk betaalde aankoopprijs; ontbreekt bij voertuigen van voor deze registratie. */ aankoop?: number;
  /** slijtage in procent */ slijt?: number;
  /** vraagt de opleiding die er later bij kwam; wat iemand al had, rijdt zonder */ eis?: true;
  /** oefent tot dan, met deze mensen, voor zoveel ervaring */ oefen?: { klaar: number; wie: string[]; xp: number };
  /** rijdt van deze post naar zijn nieuwe post */ reis?: { van: string; start: number; klaar: number };
  /** hoe vaak hij op deze dag oefende */ geoefend?: { dag: string; n: number };
  /** hoe hij heette in de dienst die toen liep, als de speler hem een ander roepnummer gaf */ vorig?: {
    id: string;
    kamer: string;
  };
}
/** Basispersoneel kan altijd worden aangenomen, onafhankelijk van de wisselende sollicitanten. */
export const BASIS_AANNAME = 'basis-aanname';
export interface Sollicitant {
  id: string;
  naam: string;
  spec?: Spec;
}
export interface Boeking {
  t: number;
  wat: string;
  b: number;
}
export interface Korps {
  v: 1;
  mk: number;
  basis: { naam: string; ll: LL };
  geld: number;
  posten: string[];
  /** eigen opleidingscentra per dienst */ scholen?: Partial<Record<Dienst, true | number>>;
  /** welk opleidingscentrum het is, op naam; ontbreekt het, dan het dichtstbijzijnde */ schoolplek?: Partial<
    Record<Dienst, string>
  >;
  /** politiebureaus en kazernes met een helikopterplatform */ platform?: string[];
  /** uitbreidingen per post, zie `bouw.ts` */ bouw?: Record<string, Bouwstand>;
  /** ziekenhuizen waar dit korps mee samenwerkt */ partner?: string[];
  mensen: Mens[];
  wagens: Wagen[];
  gratis: Record<Dienst, number> & {
    w: number;
    /** extra posten */ p?: number;
    /** meldkamers erbij, naar keuze */ mk?: number;
  };
  soll: Record<Dienst, Sollicitant[]>;
  blok: number;
  zaad: number;
  teller: number;
  boek: Boeking[];
  /** Cumulatieve geldstromen sinds invoering; oudere historie kan onvolledig zijn. */
  geldstromen?: { inkomsten: number; uitgaven: number; vanaf: number; volledig: boolean };
  /** inkomsten en uitgaven per week, ontbreekt tot de eerste boeking */ weken?: Geldweek[];
  /** de prijzen waar dit korps mee is afgerekend, zie `rekenAf()` */ prijzen?: number;
  missies: number;
  verdiend: number;
  betaald: { id: string; n: number }[];
  uur: { h: number; n: number };
  kamer: string;
  kamernr: number;
  drukte: 'rustig' | 'normaal' | 'druk';
  /** berichten van de beheerder, tot de speler ze wegklikt */ nieuws?: {
    t: number;
    tekst: string;
    /** komt van een andere speler */ buur?: true;
    /** komt van het spel zelf, zoals een teambeloning */ spel?: true;
  }[];
  /** cadeaus die al zijn uitgedeeld */ gehad?: string[];
  /** onderhoud gaat vanzelf */ auto?: boolean;
  /** wat er deze week is verdiend, voor de ranglijst */ week?: { w: number; b: number; n: number };
  /** eigen drone, werkt zodra er een piloot is */ drone?: true;
  /** eigen snelkiesnummers */ nummers?: Snel[];
  /** eigen inzetvoorstel per soort melding */ inzet?: Inzet;
  /** waar een post zich op toelegt, per post */ vak?: Record<string, Vak>;
  /** eigen surveillanceroutes */ rondes?: Ronde[];
  /** hoe vaak iets gelukt is, voor de eretekens */ tel?: Tellen;
  /** behaalde eretekens, met wanneer */ ere?: Record<string, number>;
  /** wat er bij een seizoensactie is verzameld */ seizoen?: Seizoenstand;
  /** weekopdrachten van deze week */ opdr?: Weekstand;
  /** hoogste trede die dit korps haalde, zie `groei.ts` */ trede?: number;
  /** meldkamers die erbij zijn gekocht, zie `gebieden.ts` */ extra?: Gebied[];
  /** deze speler mag al zijn meldkamers in één dienst doen, ook als dat voor de rest niet mag */ samen?: true;
  /** in welke meldkamer de volgende dienst is; ontbreekt het, dan de eerste. `SAMEN` is overal */ werkt?: number;
}
/** Een meldkamer die een korps erbij kocht. */
export interface Gebied {
  mk: number;
  basis: { naam: string; ll: LL };
  /** zoveel posten kreeg het korps erbij; die maken de volgende niet duurder */ p: number;
  /** gekregen; telt niet mee voor de prijs van de volgende */ gratis?: true;
}
export const vakPrijs = (nu = Date.now()): number => kost(plus().vakPrijs, nu);
/** Waarom deze post nu geen specialisatie kan krijgen, of leeg als het kan. */
export const waaromGeenVak = (k: Korps, p: { id: string; soort: Postsoort }): string =>
  !plus().vakAan
    ? 'Specialisaties staan nu uit.'
    : p.soort === 'he'
      ? 'De helikopter vliegt overal heen. Deze post heeft geen specialisatie nodig.'
      : eigenPost(p.soort)
        ? `Een ${EIGEN[eigenPost(p.soort)!].post} heeft geen specialisatie.`
        : !k.vak?.[p.id] && Object.keys(k.vak ?? {}).length >= plus().vakMax
          ? `Je hebt al ${plus().vakMax} gespecialiseerde posten. Meer kan niet.`
          : '';
function zetVak(k: Korps, id: string, v: Vak | null): void {
  const { [id]: _, ...rest } = k.vak ?? {},
    l = v ? { ...rest, [id]: v } : rest;
  if (Object.keys(l).length) k.vak = l;
  else delete k.vak;
}
export type KorpsActie =
  | { d: 'begin'; mk: number; plaats: number; posten: string[] }
  | { d: 'snel' }
  | { d: 'post'; id: string }
  | { d: 'sluit'; id: string }
  | /** waar een post zich op toelegt; `null` is weer een gewone post */ { d: 'vak'; id: string; vak: Vak | null }
  | { d: 'wagen'; rol: Rol; type?: Uitvoering; post: string }
  | { d: 'verkoop'; id: string }
  | /** koopt een aanhanger, of verkoopt hem met `null` */ { d: 'hang'; id: string; hang: Hang | null }
  | /** hangt de aanhanger achter een ander voertuig */ { d: 'hangnaar'; id: string; naar: string }
  | /** een bak voor een haakarmvoertuig */ { d: 'bak'; id: string; bak: Bak; wat: 'koop' | 'zet' | 'verkoop' }
  | /** zet een losse bak bij een ander haakarmvoertuig */ { d: 'baknaar'; id: string; bak: Bak; naar: string }
  | /** een eigen roepnummer */ { d: 'noem'; id: string; naam: string }
  | { d: 'uit'; id: string; uit: boolean }
  | /** de hele ploeg gaat oefenen */ { d: 'oefen'; id: string }
  | /** diensttijd van een voertuig; `null` is de hele dag */ { d: 'uren'; id: string; uren: [number, number] | null }
  | { d: 'aanname'; dienst: Dienst; id: string; post: string }
  | { d: 'ontsla'; id: string }
  | { d: 'zet'; wat: 'mens' | 'wagen'; id: string; post: string }
  | /** een persoon op een voertuig, op reserve (`-`), of laat het spel kiezen (leeg) */ {
      d: 'plaats';
      id: string;
      wagen: string;
      /** wie er dan afgaat, en in de plek van de ander komt */ voor?: string;
      post?: string;
    }
  | /** `plek` is de naam van de school, anders wordt het de dichtstbijzijnde */ {
      d: 'school';
      dienst: Dienst;
      plek?: string;
    }
  | /** bouwt een helikopterplatform */ { d: 'platform'; id: string }
  | /** begint op een post aan de volgende trap van een onderdeel */ { d: 'bouw'; id: string; deel: Bouwdeel }
  | /** gaat samenwerken met een ziekenhuis */ { d: 'partner'; id: string }
  | { d: 'schooluitbreid'; dienst: Dienst }
  | /** `wagen`: rijdt daarna vast op dit voertuig */ { d: 'les'; ids: string[]; spec: Spec; wagen?: string }
  | { d: 'drukte'; x: Korps['drukte'] }
  | /** voertuigen nakijken in de garage */ { d: 'beurt'; ids: string[] }
  | { d: 'auto'; aan: boolean }
  | /** koop een eigen drone */ { d: 'drone' }
  | /** eigen snelkiesnummers; leeg is de gewone lijst */ { d: 'nummers'; lijst: Snel[] | null }
  | /** eigen inzetvoorstellen; leeg is overal het gewone */ { d: 'inzet'; lijst: Inzet | null }
  | /** eigen surveillanceroutes */ { d: 'rondes'; lijst: Ronde[] }
  | /** koop een meldkamer erbij, met een plaats waar je daar begint */ { d: 'meldkamer'; mk: number; plaats: number }
  | /** waar je volgende dienst is */ { d: 'werkt'; mk: number }
  | /** pakt van de kaart wat er bij een seizoensactie ligt */ { d: 'raap' }
  | { d: 'gelezen' }
  | { d: 'opnieuw' };
type Uit = { k: Korps | null } | { fout: string };

/* ---------- Toeval dat overal hetzelfde uitvalt ---------- */
export const hash = (...l: number[]): (() => number) => {
  let a = 2166136261;
  for (const x of l) {
    a = Math.imul(a ^ (x & 0xffff), 16777619);
    a = Math.imul(a ^ ((x >>> 16) & 0xffff), 16777619);
  }
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const VOOR = [
  'Anouk',
  'Bram',
  'Cem',
  'Daan',
  'Eline',
  'Fatima',
  'Gijs',
  'Hamza',
  'Ilse',
  'Jeroen',
  'Karima',
  'Lars',
  'Mees',
  'Naomi',
  'Omar',
  'Puck',
  'Quinten',
  'Roos',
  'Sem',
  'Tess',
  'Ufuk',
  'Vera',
  'Wout',
  'Xandra',
  'Yara',
  'Zoë',
  'Marit',
  'Thijs',
  'Soraya',
  'Joris',
  'Lieke',
  'Noah',
  'Femke',
  'Sven',
  'Amira',
  'Koen',
];
const ACHTER = [
  'Aarts',
  'Bakker',
  'Çelik',
  'Dekker',
  'Evers',
  'Faber',
  'Geerts',
  'Haddad',
  'Idema',
  'Jacobs',
  'Kok',
  'van Loon',
  'Mulder',
  'Nijhuis',
  'Ouali',
  'Prins',
  'Quist',
  'de Ruiter',
  'Smit',
  'Tromp',
  'van Uden',
  'Visser',
  'Wolters',
  'Yildiz',
  'Zijlstra',
  'de Boer',
  'Peeters',
  'Hoekstra',
  'van Dijk',
  'Santos',
  'Kaya',
  'de Graaf',
];
const SPECVAN: Record<Dienst, Spec[]> = {
  po: ['verkeer', 'verkeer', 'hond', 'ovdp', 'me', 'at', 'heli'],
  br: ['hv', 'hv', 'hoogte', 'duik', 'ovdb', 'pomp', 'boot'],
  am: ['solo', 'solo', 'ovdg', 'mmt'],
};
/** Komt iemand met deze opleiding wel eens solliciteren? De rest leid je zelf op. */
export const solliciteert = (s: Spec): boolean =>
  !OPLEIDING[s].alle && !isVakles(s) && s !== 'ic' && s !== 'groot' && !OPLEIDING[s].zelf;
function sollicitant(d: Dienst, zaad: number, blok: number, nr: number): Sollicitant {
  const r = hash(zaad, blok, nr, d.charCodeAt(0)),
    naam = `${VOOR[Math.floor(r() * VOOR.length)]} ${ACHTER[Math.floor(r() * ACHTER.length)]}`,
    spec = r() < 0.28 ? SPECVAN[d][Math.floor(r() * SPECVAN[d].length)] : undefined;
  return { id: `${blok.toString(36)}${nr.toString(36)}`, naam, ...(spec ? { spec } : {}) };
}
const BLOK = () => (regels().sollicitatieMinuten ?? 180) * 60_000,
  DIENSTEN: Dienst[] = ['po', 'br', 'am'];
/** Gaat omhoog als iets dat een korps al kocht goedkoper wordt. */
const PRIJZEN = 1;
/** Wie een opleidingscentrum of leslokaal voor de oude prijs kocht, krijgt één keer het verschil terug. Een prijs die het beheer zelf koos, is niet veranderd. */
function rekenAf(k: Korps, nu: number): void {
  if (k.prijzen === PRIJZEN) return;
  k.prijzen = PRIJZEN;
  let terug = 0;
  for (const d of DIENSTEN) {
    const n = schoolLokalen(k, d);
    if (!n) continue;
    if (regels().schoolPrijs?.[d] === undefined) terug += 500_000 - SCHOOLPRIJS;
    if (regels().lokaalPrijs === undefined) terug += (n - 1) * (100_000 - LOKAALPRIJS);
  }
  if (!terug) return;
  boekt(k, nu, 'Opleidingscentrum goedkoper, verschil terug', terug);
  k.nieuws = [
    { t: nu, tekst: `Opleidingscentra zijn goedkoper geworden. Je krijgt ${euro(terug)} terug.`, spel: true as const },
    ...(k.nieuws ?? []),
  ].slice(0, 5);
}
/** Werkt bij wat vanzelf gaat: opleidingen die klaar zijn, en elke drie uur nieuwe sollicitanten. Geeft een kopie. */
export function werkBij(k: Korps, nu: number): Korps {
  const u = structuredClone(k);
  for (const m of u.mensen)
    if (m.les && m.les.klaar <= nu) {
      if (!m.spec.includes(m.les.spec)) m.spec.push(m.les.spec);
      delete m.les;
    }
  for (const w of u.wagens) {
    if (w.oefen && w.oefen.klaar <= nu) oefenKlaar(u, w);
    if (w.reis && w.reis.klaar <= nu) delete w.reis;
  }
  for (const [id, b] of Object.entries(u.bouw ?? {})) if (b.bezig && b.bezig.klaar <= nu) bouwKlaar(u, id);
  const blok = Math.floor(nu / BLOK());
  if (u.blok !== blok) {
    u.blok = blok;
    for (const d of DIENSTEN) u.soll[d] = Array.from({ length: 6 }, (_, i) => sollicitant(d, u.zaad, blok, i));
  }
  rekenAf(u, nu);
  return u;
}

/* ---------- Helikopterplatform en verhuizen ---------- */
export const GEENPLATFORM = 'Bouw eerst een helikopterplatform op deze post.';
/** Een politiehelikopter en een blushelikopter vragen een platform; de traumahelikopter heeft een eigen basis. Waar hij al staat, mag hij blijven. */
export const kanLanden = (k: Pick<Korps, 'platform'>, w: { rol: Rol; type?: Uitvoering }, post: string): boolean =>
  !vliegt(w) || w.rol === 'MMT' || !plus().platformAan || !!k.platform?.includes(post);
/** Op deze posten kan een platform komen. */
export const platformOp = (p: Postsoort): boolean =>
  p === 'po' || (p === 'br' && !!plus().BLAan) || (p === 'rd' && !!plus().SRAan);
export const platformPrijs = (nu = Date.now()): number => kost(plus().platformPrijs, nu);
/** Zoveel minuten doet dit voertuig over de weg naar een andere post. Een weg is langer dan een rechte lijn. */
export function reisMin(w: Pick<Wagen, 'rol' | 'type'>, van: LL, naar: LL): number {
  const p = plus(),
    km = afstandM(van, naar) / 1000,
    uur = vliegt(w) ? km / (p.verhuisKm * 3) : (km * 1.3) / p.verhuisKm;
  return Math.min(p.verhuisMax, Math.max(1, Math.ceil(uur * 60)));
}
/* ---------- Posten uitbreiden ---------- */
/** Waar nu wordt gebouwd. */
export const bouwt = (k: Pick<Korps, 'bouw'>): { id: string; b: Bouwplaats }[] =>
  Object.entries(k.bouw ?? {}).flatMap(([id, x]) => (x.bezig ? [{ id, b: x.bezig }] : []));
/** De trap staat er. Vanaf nu telt hij mee. */
export function bouwKlaar(k: Korps, id: string): void {
  const { bezig, ...b } = k.bouw?.[id] ?? {};
  if (bezig) k.bouw = { ...k.bouw, [id]: { ...b, [bezig.deel]: (b[bezig.deel] ?? 0) + 1 } };
}
export const bouwPrijs = (k: Korps, id: string, d: Bouwdeel, nu = Date.now()): number =>
  kost(trapPrijs(d, k.bouw?.[id]?.[d] ?? 0), nu);
/** Waarom deze trap nu niet gebouwd kan worden, of leeg als het kan. Geld telt hier niet mee. */
export function bouwMist(k: Korps, p: Pick<Post, 'id' | 'soort'>, d: Bouwdeel): string {
  const n = k.bouw?.[p.id]?.[d] ?? 0,
    { bouwTegelijk: max } = plus();
  return !plus().bouwAan
    ? 'Posten uitbreiden kan nu niet.'
    : !kanDeel(p.soort, d)
      ? 'Dit hoort niet bij deze post.'
      : n >= trapMax(d)
        ? 'Dit is al helemaal uitgebreid.'
        : k.bouw?.[p.id]?.bezig
          ? 'Op deze post wordt al gebouwd.'
          : bouwt(k).length >= max
            ? max === 1
              ? 'Je bouwt al op een andere post.'
              : `Je bouwt al op ${max} posten. Wacht tot er een klaar is.`
            : '';
}
/** Hoeveel voertuigen er op een post staan en passen. */
export const postRuimte = (k: Korps, p: Pick<Post, 'id' | 'soort'>): { n: number; max: number } => ({
  n: k.wagens.filter((w) => w.post === p.id).length,
  max: postPlek(k, p.id, p.soort),
});
/** Waarom er geen voertuig meer bij past, of leeg als het past. */
export function postVol(k: Korps, p: Pick<Post, 'id' | 'soort'>): string {
  const { n, max } = postRuimte(k, p);
  return n < max ? '' : `Deze post is vol: er passen ${max} voertuigen. Breid hem uit of kies een andere post.`;
}
/** Een post die dicht gaat, neemt zijn uitbreidingen mee. */
function vergeetPost(k: Korps, id: string): void {
  if (k.platform) k.platform = k.platform.filter((x) => x !== id);
  if (k.bouw?.[id]) {
    const { [id]: _, ...rest } = k.bouw;
    if (Object.keys(rest).length) k.bouw = rest;
    else delete k.bouw;
  }
  zetVak(k, id, null);
}
/* ---------- Oefenen ---------- */
/** De datum in Nederland, bijvoorbeeld `2026-12-01`. */
export const dagVan = (nu: number): string =>
  new Date(nu).toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
/** Wanneer er een opleiding, oefening of uitbreiding klaar is. */
export const klaarTijden = (k: Pick<Korps, 'mensen' | 'wagens' | 'bouw'> | undefined): number[] =>
  k
    ? [
        ...k.mensen.flatMap((m) => (m.les ? [m.les.klaar] : [])),
        ...k.wagens.flatMap((w) => (w.oefen ? [w.oefen.klaar] : [])),
        ...bouwt(k).map((x) => x.b.klaar),
      ]
    : [];
/** Wie er nu oefent, met het voertuig waarop. */
export const oefenaars = (k: Pick<Korps, 'wagens'>): Map<string, Wagen> =>
  new Map(k.wagens.flatMap((w) => (w.oefen?.wie ?? []).map((id) => [id, w] as const)));
/** De oefening is klaar: iedereen die meedeed, krijgt ervaring. */
export function oefenKlaar(k: Korps, w: Wagen): void {
  for (const id of w.oefen?.wie ?? []) {
    const m = k.mensen.find((x) => x.id === id);
    if (m) m.xp = Math.min(9999, veiligeXp(m) + w.oefen!.xp);
  }
  delete w.oefen;
}
export const oefenPrijs = (nu = Date.now()): number => kost(plus().oefenPrijs, nu);
/** Waarom dit voertuig nu niet kan oefenen, of leeg als het kan. Of hij op een melding rijdt, weet alleen de dienst. */
export function oefenMist(k: Korps, w: Wagen, nu: number, b = bemanning(k)): string {
  const p = plus();
  return !p.oefenAan
    ? 'Oefenen kan nu niet.'
    : w.oefen
      ? `${w.id} oefent al.`
      : w.uit
        ? `${w.id} is uit dienst.`
        : w.reis
          ? `${w.id} is nog onderweg.`
          : b.get(w.id)?.mist !== ''
            ? `${w.id} heeft nog niet genoeg mensen.`
            : w.geoefend?.dag === dagVan(nu) && w.geoefend.n >= p.oefenDag
              ? p.oefenDag === 1
                ? 'Vandaag al geoefend. Morgen kan het weer.'
                : `Vandaag al ${w.geoefend.n} keer geoefend. Morgen kan het weer.`
              : '';
}

/* ---------- Bemanning ---------- */
export interface Bezet {
  mensen: Mens[];
  /** leeg als het voertuig kan rijden */ mist: string;
  /** wie er al wel zit als er nog iemand mist */ deel?: Mens[];
}
/** Iedereen die nu bij dit voertuig hoort, ook als de bemanning nog niet compleet is. */
export const zitOp = (k: Korps, w: Wagen, b = bemanning(k)): Mens[] => {
  const q = b.get(w.id);
  return w.uit ? k.mensen.filter((m) => m.wagen === w.id) : q?.mensen.length ? q.mensen : (q?.deel ?? []);
};
/** Een vakopleiding maakt iemand niet schaars voor een ander voertuig. */
const telSpec = (m: Mens): number => m.spec.filter((s) => !isVakles(s)).length;
const volgorde = ({ rol, type, hang, eis }: Wagen): number => {
  // Wie alleen helpt, krijgt pas mensen als de rest rijdt.
  if (type && UITVOERING[type].los) return 4;
  if ((hang && HANG[hang].spec) || (eis && type && plus().zorgLesAan && LATEREIS[type])) return 2;
  const eigen = type && UITVOERING[type].spec;
  if (eigen) return UITVOERING[type].met === UITVOERING[type].bemand ? 0 : 2;
  return WAGEN[rol].bemand === WAGEN[rol].met ? 0 : !WAGEN[rol].spec && rol !== 'ZA' ? 1 : rol === 'ZA' ? 3 : 2;
};
/** Op een haakarmvoertuig rijden het liefst mensen mee die ook met de andere bakken kunnen werken. */
const nutVan = (w: Wagen): ((m: Mens) => number) | undefined => {
  if (!w.bakken?.length) return undefined;
  const l = new Set(w.bakken.flatMap((b) => wagenEis(UITVOERING[b].rol, b).spec ?? []));
  return (m) => m.spec.filter((s) => l.has(s)).length;
};
/** Verdeelt de mensen per post over de voertuigen. Wie een vaste plek heeft, houdt die. Wie iets bijzonders kan, gaat eerst op zijn eigen voertuig. Wat in `eerst` staat, rijdt al en houdt zijn mensen. */
export function bemanning(k: Korps, eerst?: Set<string>): Map<string, Bezet> {
  const uit = new Map<string, Bezet>(),
    oefent = oefenaars(k);
  for (const post of k.posten) {
    const hier = k.mensen.filter((m) => m.post === post && !m.les && !oefent.has(m.id)),
      staat = new Set(k.wagens.filter((w) => w.post === post).map((w) => w.id)),
      vrij = new Set(hier.filter((m) => m.wagen !== '-' && !(m.wagen && staat.has(m.wagen)))),
      pak = (n: number, mag: (m: Mens) => boolean, nut?: (m: Mens) => number): Mens[] =>
        [...vrij]
          .filter(mag)
          .sort((a, b) => (nut ? nut(b) - nut(a) : 0) || telSpec(a) - telSpec(b))
          .slice(0, n),
      klaar: Wagen[] = [];
    for (const w of k.wagens
      .filter((x) => x.post === post)
      .sort(
        (a, b) => Number(eerst?.has(b.id) ?? false) - Number(eerst?.has(a.id) ?? false) || volgorde(a) - volgorde(b),
      )) {
      if (w.uit) {
        uit.set(w.id, { mensen: [], mist: 'Uit dienst' });
        continue;
      }
      if (doetNiet(dienstBij(w))) {
        uit.set(w.id, { mensen: [], mist: 'Deze dienst doet nu niet mee' });
        continue;
      }
      if (w.oefen) {
        uit.set(w.id, { mensen: [], deel: k.mensen.filter((m) => oefent.get(m.id) === w), mist: 'Oefent nog' });
        continue;
      }
      const x = eisVan(w),
        vast = hier.filter((m) => m.wagen === w.id && m.d === ROLDIENST[w.rol]),
        kan = (m: Mens) => m.spec.includes(x.spec!),
        sv = x.spec ? vast.filter(kan).slice(0, x.met) : [],
        sp = [...sv, ...(x.spec ? pak(x.met - sv.length, (m) => m.d === ROLDIENST[w.rol] && kan(m)) : [])],
        rv = vast.filter((m) => !sp.includes(m)).slice(0, x.bemand - x.met),
        rest = [
          ...rv,
          ...pak(x.bemand - x.met - rv.length, (m) => m.d === ROLDIENST[w.rol] && !sp.includes(m), nutVan(w)),
        ],
        deel = [...sv, ...vast.filter((m) => !sv.includes(m))].slice(0, x.plek);
      if (sp.length < x.met) {
        const n = x.met - sp.length;
        uit.set(w.id, {
          mensen: [],
          deel,
          mist: `Nog ${n} ${n === 1 ? 'persoon' : 'mensen'} met de opleiding ${klein(OPLEIDING[x.spec!].naam)} nodig`,
        });
        continue;
      }
      if (rest.length < x.bemand - x.met) {
        const n = x.bemand - x.met - rest.length;
        uit.set(w.id, { mensen: [], deel, mist: `Nog ${n} ${n === 1 ? 'persoon' : 'mensen'} nodig` });
        continue;
      }
      const l = [...sp, ...rest];
      for (const m of l) vrij.delete(m);
      uit.set(w.id, { mensen: l, mist: '' });
      klaar.push(w);
    }
    // Pas als elk voertuig zijn minimum heeft, vult wie over is de lege plekken. Een vaste plek gaat voor.
    for (const eigen of [true, false])
      for (const w of klaar) {
        const l = uit.get(w.id)!.mensen,
          d = ROLDIENST[w.rol];
        const nut = nutVan(w);
        for (const m of eigen
          ? hier.filter((x) => x.wagen === w.id && !l.includes(x))
          : [...vrij].sort((a, b) => (nut ? nut(b) - nut(a) : 0))) {
          if (l.length >= eisVan(w).plek) break;
          if (m.d !== d) continue;
          l.push(m);
          vrij.delete(m);
        }
      }
  }
  // Wie nog naar zijn nieuwe post rijdt, houdt zijn ploeg, maar kan nog niet op pad.
  for (const w of k.wagens) {
    const b = w.reis && uit.get(w.id);
    if (b && !b.mist) uit.set(w.id, { mensen: [], deel: b.mensen, mist: 'Rijdt naar de nieuwe post' });
  }
  return uit;
}
export const inzetbaar = (k: Korps): Wagen[] => {
  const b = bemanning(k);
  return k.wagens.filter((w) => b.get(w.id)?.mist === '');
};

/* ---------- Prijzen ---------- */
const UUR = 3600;
/** De prijzen zoals ze zijn als de beheerder niets heeft aangepast. */
export const GEWOON: Gewoon = {
  wagen: Object.fromEntries(Object.entries(WAGEN).map(([k, x]) => [k, x.prijs])) as Gewoon['wagen'],
  post: Object.fromEntries(Object.entries(POSTSOORT).map(([k, x]) => [k, x.prijs])) as Gewoon['post'],
  les: Object.fromEntries(Object.entries(OPLEIDING).map(([k, x]) => [k, x.prijs])) as Gewoon['les'],
  naam: {
    post: Object.fromEntries(Object.entries(POSTSOORT).map(([k, x]) => [k, x.naam])) as Gewoon['naam']['post'],
    les: Object.fromEntries(Object.entries(OPLEIDING).map(([k, x]) => [k, klein(x.naam)])) as Gewoon['naam']['les'],
  },
};
/** Korting van een lopende actie. De hoogste telt, ze worden niet opgeteld. */
const kost = (b: number, nu: number): number => {
  const k = Math.max(0, ...actief('korting', nu).map((a) => a.x));
  return k ? Math.round((b * (100 - k)) / 1000) * 10 : b;
};
const les_ = (s: Spec): number => regels().les[s] ?? OPLEIDING[s].prijs;
/** Hoe groot dit korps mag zijn. Staat groeien uit in het beheer, dan is er alleen de vaste grens. */
export function groei(k: Korps): Groeistand | null {
  if (!groeiRegels().aan) return null;
  const g = groeistand(groeiRegels(), k),
    posten = extraPlek(k, 'post'),
    wagens = extraPlek(k, 'wagen'),
    ruim = <T extends { posten: number; wagens: number }>(x: T): T => ({
      ...x,
      posten: Math.min(MAXPOSTEN, x.posten + posten),
      wagens: Math.min(MAXWAGENS, x.wagens + wagens),
    });
  return { ...ruim(g), ...(g.hierna ? { hierna: ruim(g.hierna) } : {}) };
}
/** Hoeveel posten of voertuigen er boven op de trede mogen, door meldkamers die erbij kwamen. */
export const extraPlek = (k: Korps, wat: 'post' | 'wagen'): number =>
  (k.extra?.length ?? 0) * gebiedRegels()[wat === 'post' ? 'plekposten' : 'plekwagens'];
/** Alleen posten worden duurder naarmate een korps er meer koopt. */
const postMetGroei = (b: number, k: Korps | undefined): number =>
  k && groeiRegels().aan
    ? duurder(
        b,
        k.posten.length - 3 - beginRegels().posten - (k.extra ?? []).reduce((a, x) => a + x.p, 0),
        groeiRegels().post,
      )
    : b;
export const wagenPrijs = (k: Korps, rol: Rol, nu = Date.now(), type?: Uitvoering): number =>
    k.gratis.w > 0 && magGratis(rol, type) ? 0 : kost(wagenEis(rol, type).prijs, nu),
  /** Een basis voor de helikopter en een post van een dienst met eigen mensen horen nooit bij de gratis posten. */ gratisPost =
    (s: Postsoort): boolean => s !== 'he' && !eigenPost(s),
  postPrijs = (s: Postsoort, nu = Date.now(), k?: Korps): number =>
    k?.gratis.p && gratisPost(s) ? 0 : kost(postMetGroei(regels().post[s] ?? POSTSOORT[s].prijs, k), nu),
  /** `extern` is op een landelijke school: duurder en langer. */
  lesPrijs = (s: Spec, nu = Date.now(), extern = false): number =>
    les_(s) === 0 ? 0 : Math.max(1, Math.round((kost(les_(s), nu) * (extern ? plus().externPrijs : 100)) / 100));
/** Een eigen drone vliegt als er iemand is met de opleiding dronepiloot, die niet op school zit. */
export const dronePrijs = (nu = Date.now()): number => kost(droneRegels().prijs, nu),
  dronePiloot = (k: Korps): Mens | undefined => k.mensen.find((m) => m.spec.includes('drone') && !m.les),
  droneKlaar = (k: Korps): boolean => !!k.drone && !!dronePiloot(k);
export const lesDuur = (s: Spec, nu = Date.now(), extern = false): number =>
  Math.max(
    60,
    Math.round(
      ((regels().lesMinuten?.[s] ? regels().lesMinuten![s]! * 60 : OPLEIDING[s].duur) *
        regels().lestijd *
        Math.min(100, ...actief('opleiding', nu).map((a) => a.x)) *
        (extern ? plus().externTijd / 100 : 1)) /
        10_000,
    ),
  );
/** Hoe lang een opleiding gewoon duurt, zonder tijdelijke acties. In minuten. */
export const lesMinuten = (s: Spec): number => regels().lesMinuten?.[s] || OPLEIDING[s].duur / 60;
export const mensPrijs = (k: Korps, d: Dienst, s: Sollicitant, nu = Date.now()): number =>
  k.gratis[d] > 0 ? 0 : kost(regels().mens + (s.spec ? Math.round(les_(s.spec) * 1.3) : 0), nu);
/** Waarom er nu geen post of voertuig bij kan, of leeg als het mag. Wat gratis is, mag altijd; `betaald` is iets waar geen gratis keuze voor geldt. */
export function vol(k: Korps, wat: 'post' | 'wagen', betaald = false): string {
  const post = wat === 'post',
    n = post ? k.posten.length : k.wagens.length,
    top = post ? MAXPOSTEN : MAXWAGENS,
    naam = post ? 'posten' : 'voertuigen',
    g = groei(k);
  if (n >= top) return `Meer dan ${top} ${naam} kan niet.`;
  if (!g || (!betaald && (post ? k.gratis.p : k.gratis.w))) return '';
  const mag = post ? g.posten : g.wagens;
  if (n < mag) return '';
  const nog = plekNa(groeiRegels(), post ? 'posten' : 'wagens', n + 1 - extraPlek(k, wat)) - k.missies;
  return Number.isFinite(nog)
    ? `Je korps heeft nu plek voor ${mag} ${naam}. Na nog ${nog} betaalde ${nog === 1 ? 'melding' : 'meldingen'} mag er een bij.`
    : `Meer dan ${mag} ${naam} kan niet.`;
}
/** Zet een korps op de trede die bij zijn meldingen hoort. Een nieuwe trede geeft een cadeau en een bericht. */
function groeit(k: Korps, was: number, nu: number): void {
  const g = groeiRegels();
  if (!g.aan) return;
  // Korpsen van voor de treden krijgen hun plek zonder bericht, naar wat ze al deden.
  const van = k.trede ?? tredeBij(g, was),
    nr = tredeVan(g, { ...k, trede: van });
  k.trede = nr;
  if (nr <= van) return;
  const t = groei(k)!,
    n = g.cadeau * (nr - van);
  k.gratis.w += n;
  k.nieuws = [
    {
      t: nu,
      tekst: `Je korps groeit: ${TREDENAAM[nr - 1].toLowerCase()}. Je mag nu ${t.posten} posten en ${t.wagens} voertuigen hebben.${n ? ` Je krijgt ${n === 1 ? 'een voertuig' : `${n} voertuigen`} naar keuze gratis.` : ''}`,
    },
    ...(k.nieuws ?? []),
  ].slice(0, 5);
}
/** Hoeveel betaalde meldingen er nog nodig zijn voor dit voertuig. Nul is vrij. Bij een dienst met eigen mensen telt alleen de prijs. */
export const nogTot = (k: Korps, rol: Rol, type?: Uitvoering): number =>
  type && UITVOERING[type].bij ? 0 : Math.max(0, (beginRegels().vanaf[rol] ?? 0) - k.missies);
/** Wat een aanhanger nu kost. */
export const hangPrijs = (h: Hang, nu: number): number => kost(plus()[`${h}Kost`], nu);
/** Wat een aanhanger bij verkoop oplevert: nooit meer dan je ervoor gaf. */
export const hangInruil = (w: Wagen): number =>
  w.hang ? Math.round((Math.min(w.hangPrijs ?? 0, plus()[`${w.hang}Kost`]) * plus().inruil) / 100) : 0;
/** Alle bakken van dit haakarmvoertuig. Wat erop staat, is de eerste. */
export const bakkenVan = (w: Pick<Wagen, 'type' | 'bakken'>): Bak[] => [
  ...(isBak(w.type) ? [w.type] : []),
  ...(w.bakken ?? []),
];
/** Wat een losse bak nu kost. */
export const bakPrijs = (b: Bak, nu: number): number => kost(bakWaarde(b), nu);
const bakWaarde = (b: Bak): number => (b === 'WB' || b === 'SH' ? plus()[`${b}Bak`] : plus()[`${b}Prijs`]);
/** Wat een losse bak bij verkoop oplevert. Een bak die bij het voertuig hoorde, verkoop je niet los. */
export const bakInruil = (w: Wagen, b: Bak): number =>
  Math.round((Math.min(w.bakPrijs?.[b] ?? 0, bakWaarde(b)) * plus().inruil) / 100);
/** Hoorde deze bak bij het voertuig toen je het kocht? */
export const vasteBak = (w: Wagen, b: Bak): boolean => (w.kocht ?? w.type) === b;
/** Zet een bak op het voertuig, of `HA` voor geen bak. De vorige gaat naar de post. */
function zetBak(w: Wagen, b: Bak | 'HA'): void {
  const rest = bakkenVan(w).filter((x) => x !== b);
  w.kocht ??= w.type;
  w.type = b;
  w.rol = UITVOERING[b].rol;
  if (rest.length) w.bakken = rest;
  else delete w.bakken;
}
/** Haalt een bak weg bij dit voertuig. Stond hij erop, dan komt er een andere op. */
function bakWeg(w: Wagen, b: Bak): void {
  if (w.type === b) zetBak(w, w.bakken?.[0] ?? 'HA');
  w.bakken = w.bakken?.filter((x) => x !== b);
  if (!w.bakken?.length) delete w.bakken;
  if (w.bakPrijs) delete w.bakPrijs[b];
}
/** Kan deze ploeg met deze bak op pad? Leeg als het kan. */
export function bakMist(w: Wagen, b: Bak, ploeg: Mens[]): string {
  const x = wagenEis(UITVOERING[b].rol, b, w.hang);
  if (w.hang && !kanHang({ rol: UITVOERING[b].rol, type: b }, w.hang)) return 'Past niet samen met de aanhanger';
  if (x.spec && ploeg.filter((m) => m.spec.includes(x.spec!)).length < x.met)
    return `Nog ${x.met === 1 ? 'één persoon' : `${x.met} mensen`} met de opleiding ${klein(OPLEIDING[x.spec].naam)} nodig`;
  return ploeg.length < x.bemand ? `Vraagt ${x.bemand} mensen` : '';
}
/** Wat dit voertuig zelf nieuw kost, zonder losse bakken. */
const nieuwprijs = (w: Wagen): number => (w.kocht ? wagenEis(UITVOERING[w.kocht].rol, w.kocht).prijs : eisVan(w).prijs);
/** Wat deze voertuigen kostten voor ze duurder werden. Zonder bekende aankoopprijs telt dit bij verkoop. */
const VROEGER: Partial<Record<Rol | Uitvoering, number>> = { HEP: 60000, MMT: 60000, CT: 60000 };
export const inruil = (w: Wagen): number =>
  w.gratis
    ? 0
    : Math.round((Math.min(w.aankoop ?? VROEGER[w.type ?? w.rol] ?? Infinity, nieuwprijs(w)) * plus().inruil) / 100);
/** Het dichtstbijzijnde opleidingscentrum voor deze dienst. */
export const schoolLokalen = (k: Korps, d: Dienst): number => Number(k.scholen?.[d] ?? 0);
export const lokaalPrijs = (): number => regels().lokaalPrijs ?? LOKAALPRIJS;
export const lokaalCapaciteit = (): number => regels().lokaalCapaciteit ?? 5;
export const schoolMaximum = (): number => regels().schoolMaximum ?? 5;
/** Hoeveel mensen er nu leren: in het eigen centrum, of op een landelijke school. */
export const schoolBezet = (k: Korps, d: Dienst, extern = false): number =>
  k.mensen.filter((m) => m.d === d && m.les && !!m.les.extern === extern).length;
export interface Lesplek {
  /** op een landelijke school, want er is geen eigen centrum */ extern: boolean;
  plekken: number;
  vrij: number;
}
/** Waar deze dienst nu kan leren, of niets als dat nergens kan. */
export function lesplek(k: Korps, d: Dienst): Lesplek | null {
  const n = schoolLokalen(k, d),
    extern = !n;
  if (extern && !plus().externAan) return null;
  const plekken = extern ? plus().externPlek : n * lokaalCapaciteit();
  return { extern, plekken, vrij: Math.max(0, plekken - schoolBezet(k, d, extern)) };
}
/** Is deze opleiding nu te volgen? Het beheer kan nieuwe opleidingen uitzetten. */
export const lesOpen = (s: Spec): boolean =>
  isVakles(s) ? !!plus().vaklesAan : s === 'ic' || s === 'groot' ? !!plus().zorgLesAan : true;
/** De opleidingen die iemand van deze dienst nu kan volgen. */
/** De marechaussee heeft geen paarden en geen helikopter, dus ook geen ruiters en vliegers. Andere diensten met eigen mensen leren alleen hun eigen vak, en wat voor iedereen is. */
export const pastBij = (s: Spec, e?: Eigen): boolean => {
  const { bij, alle } = OPLEIDING[s];
  if (bij) return bij === e;
  return !e || (e === 'km' ? s !== 'paard' && s !== 'heli' : !!alle);
};
export const lessenVoor = (d: Dienst, e?: Eigen): Spec[] =>
  SPECS.filter((s) => isVoor(s, d) && lesOpen(s) && pastBij(s, e));
/** Waarom iemand deze opleiding nog niet kan volgen, of leeg als het mag. */
export function lesMist(m: Pick<Mens, 'd' | 'spec' | 'xp' | 'km' | 'bij'>, s: Spec): string {
  const l = lesEis(s),
    mist = [
      l.les && !m.spec.includes(l.les) ? `de opleiding ${klein(OPLEIDING[l.les].naam)}` : '',
      rang(m) < l.rang ? `de rang ${rangHeet(m, l.rang).toLowerCase()}` : '',
    ].filter(Boolean);
  return mist.length ? `Eerst ${mist.join(' en ')}` : '';
}
/** Wat deze opleiding vraagt. Staan leerlijnen uit, dan niets. */
export function lesEis(s: Spec): { les?: Spec; rang: number } {
  const p = plus();
  if (!p.leerAan) return { rang: 0 };
  const les = LESNUMMER[p[`eisLes${s}`] - 1];
  return { ...(les ? { les } : {}), rang: p[`eisRang${s}`] };
}
/** Waar iemand nu op rijdt, en welke voertuigen niet meer kunnen rijden als die persoon gaat leren. */
export function zonder(k: Korps, m: Mens, voor = bemanning(k)): { op?: Wagen; mist: Wagen[] } {
  const na = bemanning({ ...k, mensen: k.mensen.filter((x) => x !== m) }),
    op = k.wagens.find((w) => voor.get(w.id)?.mensen.includes(m));
  return {
    ...(op ? { op } : {}),
    mist: op ? k.wagens.filter((w) => voor.get(w.id)?.mist === '' && na.get(w.id)?.mist !== '') : [],
  };
}
/** De opleiding die dit voertuig nog mist, of niets als het aan iets anders ligt. */
export function mistLes(w: Wagen, b: Bezet | undefined): Spec | undefined {
  const x = eisVan(w);
  return !w.uit && b?.mist.includes('opleiding') ? x.spec : undefined;
}
export const schoolPrijs = (d: Dienst): number => regels().schoolPrijs?.[d] ?? SCHOOLPRIJS;
export const schoolVoor = (k: Korps, nl: Nederland, d: Dienst): School =>
  (k.scholen?.[d] && nl.school.find((s) => s.d === d && s.naam === k.schoolplek?.[d])) ||
  nl.school
    .filter((s) => s.d === d)
    .reduce((a, b) => (afstandM(k.basis.ll, a.ll) <= afstandM(k.basis.ll, b.ll) ? a : b));
/** Bij ritten, andere instanties en meldingen zonder spoed telt je prioriteit niet mee. */
export const metPrio = (m: { geen?: unknown; buiten?: unknown; rit?: unknown; jacht?: unknown }): boolean =>
  !m.geen && !m.buiten && !m.rit && !m.jacht;
/** Salaris voor één melding. Onder een 3 krijg je niets, een 7,5 levert het volle bedrag op en een 10 anderhalf keer zoveel. */
export function salaris(melding: string, cijfer: number, nu = Date.now(), prio?: number): number {
  const m = melding === 'vervolg' || melding === 'zelf' ? undefined : vindMelding(melding);
  if (!m || !(cijfer >= 3 && cijfer <= 10)) return 0;
  const p = plus(),
    basis =
      (melding === 'gepland' ? p.planLoon : m.loon) ??
      (isVervoer(melding)
        ? melding === 'overbreng'
          ? p.loonBus
          : p.loonRev
        : m.geen
          ? p.loonGeen
          : m.buiten
            ? p.loonBuiten
            : m.cel
              ? p.loonCel
              : p[`loon${m.prio}` as const] +
                p.loonExtra * Math.max(0, [...m.nodig, ...(m.later?.nodig ?? [])].reduce((a, x) => a + x.n, 0) - 1) +
                p.loonErger * (m.erger?.length ?? 0));
  const extra = Math.max(
    100,
    ...actief('salaris', nu).map((a) => a.x),
    ...eventsNu(nu).map((e) => e.loon),
    ...regels()
      .acties.filter((a) => a.soort === 'ramp' && a.m === melding && a.van <= nu && a.tot > nu - 2 * UUR * 1000)
      .map((a) => a.x),
  );
  return (
    Math.round(
      (basis *
        (0.1 + (cijfer - 3) * 0.2) *
        (regels().loon / 100) *
        (extra / 100) *
        (1 - (metPrio(m) ? prioKost(m.prio, prio) : 0) / 100)) /
        10,
    ) * 10
  );
}
/** Wat er van het salaris afgaat voor eenheden die er meer waren dan nodig. */
export const afTeveel = (bruto: number, over?: readonly number[]): number =>
  Math.min(teveelKost(over), Math.floor((bruto * (1 - blijftOver())) / 10) * 10);
export const euro = (n: number): string => `€ ${Math.round(n).toLocaleString('nl-NL')}`;

/* ---------- Ervaring en onderhoud ---------- */
/** Punten waarmee iemand een rang krijgt, van laag naar hoog. In te stellen bij Opleiding. */
export const rangXp = (): number[] => {
  const p = plus();
  return [0, p.rang1, p.rang2, p.rang3, p.rang4];
};
const veiligeXp = (m: Pick<Mens, 'xp'>): number => (Number.isFinite(m.xp) ? Math.max(0, Math.min(9999, m.xp!)) : 0);
export const rang = (m: Pick<Mens, 'xp'>): number => rangXp().findLastIndex((x) => veiligeXp(m) >= x);
/** Alle rangen van iemand, met de punten vanaf waar hij die heeft. De marechaussee heeft tussenstappen. */
const rangen = (m: Pick<Mens, 'd' | 'km' | 'bij'>): [naam: string, vanaf: number][] => {
  const xp = rangXp();
  if (!m.km) return (m.bij ? EIGEN[m.bij].rangen : RANG[m.d]).map((n, i) => [n, xp[i]]);
  const half = (i: number): number => Math.ceil((xp[i] + xp[i + 1]) / 2),
    vanaf = [xp[0], half(0), xp[1], half(1), xp[2], half(2), xp[3], xp[4]];
  return KMARRANG.map((n, i) => [n, vanaf[i]]);
};
/** Hoe rang 0 tot en met 4 heet bij deze persoon. */
export const rangHeet = (m: Pick<Mens, 'd' | 'km' | 'bij'>, r: number): string =>
  m.km ? KMARRANG[[0, 2, 4, 6, 7][r]] : m.bij ? EIGEN[m.bij].rangen[r] : RANG[m.d][r];
export const rangNaam = (m: Mens): string => rangen(m).findLast(([, v]) => veiligeXp(m) >= v)![0];
/** De eerstvolgende rang, of leeg als iemand de hoogste heeft. */
export const volgendeRang = (m: Mens): string => rangen(m).find(([, v]) => v > veiligeXp(m))?.[0] ?? '';
/** Ervaring tot de volgende rang, van 0 tot 1. Bij de hoogste rang altijd 1. */
export const naarRang = (m: Mens): number => {
  const xp = veiligeXp(m),
    l = rangen(m).map(([, v]) => v),
    van = l.findLast((v) => xp >= v)!,
    tot = l.find((v) => v > xp);
  return tot === undefined ? 1 : (xp - van) / (tot - van);
};
/** Zo snel vertrekt dit voertuig: per rang iets sneller, en trager als het onderhoud nodig heeft. */
export const uitrukVan = (w: Wagen, ploeg: Mens[]): number =>
  Math.max(
    5,
    Math.round(
      eisVan(w).uitruk *
        (1 - (plus().rangSnel / 100) * (ploeg.length ? ploeg.reduce((a, m) => a + rang(m), 0) / ploeg.length : 0)) *
        ((w.slijt ?? 0) >= plus().beurtNa ? 1 + plus().beurtTraag / 100 : 1),
    ),
  );
/** Kans dat het voertuig onderweg stilvalt. Alleen als je het onderhoud lang laat liggen. */
export const pechKans = (w: Wagen): number => {
  const p = plus(),
    s = w.slijt ?? 0;
  return (s >= 100 ? p.pechVol : s >= p.pechNa ? p.pechKans : 0) / 100;
};
export const beurtPrijs = (w: Wagen, k: Pick<Korps, 'bouw'>, nu = Date.now()): number =>
  (w.slijt ?? 0) > 0
    ? Math.max(
        50,
        kost(
          Math.round(
            (nieuwprijs(w) *
              (plus().beurtPrijs / 100) *
              w.slijt! *
              (1 - procentVan('beurt', trap(k, w.post, 'beurt')) / 100)) /
              1000,
          ) * 10,
          nu,
        ),
      )
    : 0;
export const moetNaGarage = (k: Korps): Wagen[] => k.wagens.filter((w) => (w.slijt ?? 0) >= plus().beurtNa);
export const weekVan = (nu: number): number => Math.floor((nu / 86_400_000 + 3) / 7);
/** Wat er deze week is verdiend. Elke maandag begint de telling opnieuw. */
export const dezeWeek = (k: Pick<Korps, 'week'>, nu: number): { b: number; n: number } =>
  k.week?.w === weekVan(nu) ? { b: k.week.b, n: k.week.n } : { b: 0, n: 0 };
/** De voertuigen uit deze lijst die echt van dit korps zijn. Speel je mee met een ander, dan rijden zijn voertuigen, ook als ze hetzelfde roepnummer hebben. Geleende voertuigen horen bij niemand. */
export function vanMij(
  k: Pick<Korps, 'kamer'> | null | undefined,
  kamer: Pick<Kamer, 'id' | 'eenheden'> | undefined,
  ids: string[],
): string[] {
  const huis = (id: string): string => id.replace(/_\d+$/, '');
  if (!k?.kamer || !kamer || huis(k.kamer) !== huis(kamer.id)) return [];
  const leen = new Set(kamer.eenheden.filter((v) => v.leen).map((v) => v.id));
  return ids.filter((id) => !leen.has(id));
}
/** De mensen en voertuigen die een melding deden, worden ervaren en slijten. */
function gebruikt(k: Korps, ids: string[], c: number, bez: Map<string, Bezet>): void {
  for (const id of new Set(ids.slice(0, 16))) {
    const w = inRit(k, id);
    if (!w) continue;
    w.slijt = Math.min(100, (w.slijt ?? 0) + plus().slijt);
    // Een ploeg die net is gaan oefenen, deed deze melding nog wel.
    for (const m of (w.oefen || w.reis ? bez.get(w.id)?.deel : bez.get(w.id)?.mensen) ?? []) {
      const p = k.mensen.find((x) => x.id === m.id);
      if (p) p.xp = Math.min(9999, veiligeXp(p) + Math.max(1, Math.round(c)));
    }
  }
}
function naarGarage(k: Korps, l: Wagen[], nu: number): number {
  let som = 0,
    n = 0;
  for (const w of l) {
    const b = beurtPrijs(w, k, nu);
    if (!b || k.geld - som < b) continue;
    som += b;
    n++;
    delete w.slijt;
  }
  if (som) boekt(k, nu, `Onderhoud, ${n} ${n === 1 ? 'voertuig' : 'voertuigen'}`, -som, 'onderhoud');
  return n;
}

/* ---------- Kiezen en kopen ---------- */
/** Waar geld vandaan komt en waar het heen gaat, voor het overzicht. */
export const GELDSOORT = {
  salaris: 'Salaris',
  beloning: 'Beloningen',
  verkoop: 'Verkocht',
  credits: 'Met credits',
  wagens: 'Voertuigen',
  posten: 'Posten en meldkamers',
  mensen: 'Mensen aannemen',
  opleiding: 'Opleiding',
  onderhoud: 'Onderhoud',
  overig: 'Overig',
} as const;
export type Geldsoort = keyof typeof GELDSOORT;
/** Inkomsten en uitgaven van één week, per soort. */
export interface Geldweek {
  w: number;
  in: Partial<Record<Geldsoort, number>>;
  uit: Partial<Record<Geldsoort, number>>;
}
/** Zoveel weken staan er in het overzicht. */
export const GELDWEKEN = 8;
function telSoort(k: Korps, nu: number, b: number, soort: Geldsoort): void {
  const w = weekVan(nu);
  let q = k.weken?.find((x) => x.w === w);
  if (!q) {
    q = { w, in: {}, uit: {} };
    k.weken = [...(k.weken ?? []), q].slice(-GELDWEKEN);
  }
  const kant = b > 0 ? q.in : q.uit;
  kant[soort] = (kant[soort] ?? 0) + Math.abs(b);
}
export function geldstromen(k: Korps, nu: number): NonNullable<Korps['geldstromen']> {
  return (
    k.geldstromen ?? {
      inkomsten: k.boek.reduce((n, x) => n + Math.max(0, x.b), 0),
      uitgaven: k.boek.reduce((n, x) => n + Math.max(0, -x.b), 0),
      vanaf: k.boek.reduce((t, x) => Math.min(t, x.t), nu),
      volledig: false,
    }
  );
}
function telGeldstroom(k: Korps, nu: number, b: number, soort: Geldsoort): void {
  telSoort(k, nu, b, soort);
  const g = (k.geldstromen ??= geldstromen(k, nu));
  g.inkomsten += Math.max(0, b);
  g.uitgaven += Math.max(0, -b);
}
export const boekt = (k: Korps, nu: number, wat: string, b: number, soort: Geldsoort = 'overig'): void => {
  if (!b) return;
  telGeldstroom(k, nu, b, soort);
  k.geld += b;
  k.boek = [{ t: nu, wat, b }, ...k.boek].slice(0, 60);
};
const VOORVOEGSEL: Partial<Record<Rol, string>> = {
  NH: 'PO',
  VK: 'VK',
  HG: 'HG',
  OVDP: 'OVD-P',
  OVD: 'OVD-B',
  OVDG: 'OVD-G',
};
/** Met een cijfer erin, zoals op de porto. */
const ROEPNUMMER = /^(?=.*\d)[A-Za-z0-9][A-Za-z0-9 -]{0,12}[A-Za-z0-9]$/;
/** Onder welk nummer dit voertuig rijdt in de dienst die nu loopt. */
export const rijdtAls = (k: Pick<Korps, 'kamer'>, w: Wagen): string =>
  w.vorig && w.vorig.kamer === k.kamer ? w.vorig.id : w.id;
/** Het voertuig met dit nummer in de dienst die nu loopt. */
const inRit = (k: Korps, id: string): Wagen | undefined => k.wagens.find((w) => rijdtAls(k, w) === id);
function nieuweWagen(k: Korps, rol: Rol, p: Post, gratis: boolean, type?: Uitvoering): Wagen {
  const v = `${type ? UITVOERING[type].kort : (VOORVOEGSEL[rol] ?? rol)} ${String(p.regio).padStart(2, '0')}-`;
  let n = 1;
  const bezet = new Set(k.wagens.flatMap((w) => [w.id.toUpperCase(), rijdtAls(k, w).toUpperCase()]));
  while (bezet.has(v + String(n).padStart(2, '0'))) n++;
  const w: Wagen = {
    id: v + String(n).padStart(2, '0'),
    rol,
    ...(type ? { type } : {}),
    post: p.id,
    ...(type && LATEREIS[type] && plus().zorgLesAan ? { eis: true as const } : {}),
    ...(gratis ? { gratis } : {}),
  };
  k.wagens.push(w);
  return w;
}
export const nieuweNaam = (k: Korps, d: Dienst): string => sollicitant(d, k.zaad, k.blok, 6 + k.teller + 1).naam;
export function neemAan(k: Korps, d: Dienst, s: Sollicitant, post: string, e?: Eigen): void {
  k.mensen.push({
    id: `m${++k.teller}`,
    naam: s.naam,
    d,
    ...zetEigen(e),
    spec: s.spec ? [s.spec] : [],
    post,
  });
  k.soll[d] = k.soll[d].map((x) => (x.id === s.id ? sollicitant(d, k.zaad, k.blok, 6 + ++k.teller) : x));
}

/** Een voertuig rijdt met zijn ploeg naar een andere post. */
function verhuis(nl: Nederland, w: Wagen, p: Post, mee: Mens[], nu: number): void {
  const oud = nl.opPost.get(w.post);
  if (plus().verhuisAan && oud) w.reis = { van: w.post, start: nu, klaar: nu + reisMin(w, oud.ll, p.ll) * 60_000 };
  w.post = p.id;
  for (const m of mee) {
    m.post = p.id;
    m.wagen = w.id;
    delete m.km;
    delete m.bij;
    Object.assign(m, zetEigen(eigenPost(p.soort)));
  }
}
/** Voertuigen van de marechaussee stonden vroeger op een politiebureau. Ze gaan met hun ploeg naar de eerste kazerne in dat gebied. */
function naarKazerne(k: Korps, nl: Nederland, p: Post, nu: number): void {
  if (p.soort !== 'km') return;
  const regios = nl.mk.find((m) => m.regios.includes(p.regio))?.regios ?? [],
    bez = bemanning(k),
    bezet = new Set([...bez.values()].flatMap((b) => [...b.mensen, ...(b.deel ?? [])]).map((m) => m.id));
  for (const w of k.wagens) {
    const oud = nl.opPost.get(w.post);
    if (!isKmar(w) || oud?.soort !== 'po' || !regios.includes(oud.regio) || w.oefen || w.reis) continue;
    const ploeg = zitOp(k, w, bez),
      mee = ploeg.filter(kanBijKmar);
    // Ruiters en vliegers blijven op het bureau. Een vrije collega gaat in hun plaats mee.
    for (const m of ploeg.filter((x) => !mee.includes(x))) {
      delete m.wagen;
      const v = k.mensen.find(
        (x) =>
          x.post === w.post &&
          x.d === m.d &&
          !x.les &&
          !x.wagen &&
          !bezet.has(x.id) &&
          !mee.includes(x) &&
          kanBijKmar(x),
      );
      if (v) mee.push(v);
    }
    verhuis(nl, w, p, mee, nu);
  }
}
const kanBijKmar = (m: Mens): boolean => m.spec.every((s) => pastBij(s, 'km'));
/** Kwam er toch een ruiter of vlieger mee naar een kazerne, dan gaat die terug naar een politiebureau. Leeg als alles klopt. */
export function ruitersTerug(oud: Korps, nl: Nederland): Korps | null {
  const mis = (k: Korps): Mens[] => k.mensen.filter((m) => m.km && !kanBijKmar(m));
  if (!mis(oud).length) return null;
  const k = structuredClone(oud),
    oefent = oefenaars(k),
    bureaus = k.posten.map((id) => nl.opPost.get(id)).filter((p) => p?.soort === 'po'),
    weg = mis(k).filter((m) => !oefent.has(m.id));
  if (!bureaus.length || !weg.length) return null;
  for (const m of weg) {
    const hier = nl.opPost.get(m.post)?.regio;
    m.post = (bureaus.find((p) => p!.regio === hier) ?? bureaus[0])!.id;
    delete m.km;
    delete m.wagen;
  }
  return k;
}
/** Wat een seizoensactie nu oplevert. Credits en premium tellen alleen als je ze kunt gebruiken. */
export const seizoenLoon = (s: Seizoen): { geld?: number; munt?: number; prem?: number } => ({
  ...(s.geld ? { geld: s.geld } : {}),
  ...(s.munt && verdient(heleMunten(regels().munten)) ? { munt: s.munt } : {}),
  ...(s.prem && regels().premium?.aan ? { prem: s.prem } : {}),
});
/** De beloning voor seizoensacties die net klaar zijn. Credits en premium onthoudt het ereteken; de server schrijft ze bij. */
function beloon(k: Korps, l: Periode[], nu: number): void {
  for (const { s, sleutel } of l) {
    if (s.geld) {
      boekt(k, nu, `${s.naam}: alle ${s.ding} gevonden`, s.geld, 'beloning');
      k.verdiend += s.geld;
    }
    Object.assign(k.seizoen!.ere[sleutel], seizoenLoon(s));
  }
}

/** `ruim`: de grens van de trede telt niet, want er is met credits betaald. De vaste grens telt altijd. */
export function doeKorps(oud: Korps | null, a: KorpsActie, nl: Nederland, nu: number, zaad = 1, ruim = false): Uit {
  const f = (fout: string): Uit => ({ fout });
  if (a.d === 'begin') {
    if (oud) return f('Je hebt al een korps.');
    const mk = Number.isInteger(a.mk) ? nl.mk[a.mk] : undefined,
      pl = Number.isInteger(a.plaats) ? nl.plaats[a.plaats] : undefined;
    if (!mk || !pl) return f('Kies een meldkamer en een plaats.');
    if (!mk.regios.includes(pl.regio)) return f(`${pl.naam} hoort niet bij meldkamer ${mk.naam}.`);
    const p = (Array.isArray(a.posten) ? a.posten : []).map((id) => nl.opPost.get(id));
    if (
      p.length !== 3 ||
      p.some((x) => !x || !nl.post.includes(x) || !mk.regios.includes(x.regio)) ||
      !['po', 'br', 'am'].every((s) => p.some((x) => x!.soort === s))
    )
      return f('Kies één politiebureau, één kazerne en één ambulancepost in het gebied van je meldkamer.');
    const bg = beginRegels(),
      k: Korps = {
        v: 1,
        mk: a.mk,
        basis: { naam: pl.naam, ll: pl.ll },
        geld: regels().start,
        posten: p.map((x) => x!.id),
        mensen: [],
        wagens: [],
        gratis: { w: bg.wagens, ...bg.mensen, ...(bg.posten ? { p: bg.posten } : {}) },
        soll: { po: [], br: [], am: [] },
        blok: 0,
        zaad: zaad >>> 0,
        teller: 0,
        boek: [],
        geldstromen: { inkomsten: 0, uitgaven: 0, vanaf: nu, volledig: true },
        prijzen: PRIJZEN,
        missies: 0,
        verdiend: 0,
        betaald: [],
        uur: { h: 0, n: 0 },
        kamer: '',
        kamernr: 0,
        drukte: 'rustig',
        ...(bg.drone ? { drone: true as const } : {}),
        ...(bg.welkom ? { nieuws: [{ t: nu, tekst: bg.welkom }] } : {}),
      };
    return { k: werkBij(k, nu) };
  }
  if (!oud) return f('Kies eerst een meldkamer en een basis.');
  if (a.d === 'opnieuw') return { k: null };
  const k = werkBij(oud, nu),
    post = (id: string): Post | undefined => (k.posten.includes(id) ? nl.opPost.get(id) : undefined),
    oefent = (id: string): string => {
      const w = oefenaars(k).get(id);
      return w ? `${k.mensen.find((m) => m.id === id)?.naam ?? 'Deze persoon'} oefent nog met ${w.id}.` : '';
    },
    arm = (b: number): Uit => f(`Daar heb je ${euro(b)} voor nodig. Je hebt ${euro(k.geld)}.`);
  switch (a.d) {
    case 'gelezen':
      delete k.nieuws;
      return { k };
    case 'snel': {
      // vult de gratis plekken met een begin dat meteen rijdt
      const op = (s: Postsoort) => k.posten.map((x) => nl.opPost.get(x)!).find((x) => x.soort === s),
        erbij = (rol: Rol, s: Postsoort, n: number): void => {
          const p = op(s);
          if (
            p &&
            !nogTot(k, rol) &&
            koopbaar(rol) &&
            magGratis(rol) &&
            k.gratis.w > 0 &&
            k.wagens.filter((w) => w.rol === rol).length < n
          ) {
            nieuweWagen(k, rol, p, true);
            k.gratis.w--;
          }
        };
      for (const s of ['po', 'am', 'br'] as const) {
        const p = op(s);
        if (!p || !dienstAan(s)) continue;
        while (k.gratis[s] > 0 && k.mensen.length < 300) {
          const kandidaat = k.soll[s].find((x) => x.spec) ??
            k.soll[s][0] ?? {
              id: BASIS_AANNAME,
              naam: sollicitant(s, k.zaad, k.blok, 6 + k.teller + 1).naam,
            };
          neemAan(k, s, kandidaat, p.id);
          k.gratis[s]--;
        }
      }
      // Om de beurt, zodat elke dienst iets heeft als er weinig gratis is.
      const kan = (x: Spec) => k.mensen.some((m) => m.d === 'br' && m.spec.includes(x));
      erbij('NH', 'po', 1);
      erbij('AMB', 'am', 1);
      erbij('TS', 'br', 1);
      erbij('NH', 'po', 2);
      erbij('AMB', 'am', 2);
      erbij(kan('hv') ? 'HV' : kan('hoogte') ? 'HW' : kan('ovdb') ? 'OVD' : 'HV', 'br', 1);
      erbij('NH', 'po', 3);
      erbij('AMB', 'am', 3);
      return { k };
    }
    case 'post': {
      const p = nl.opPost.get(a.id);
      if (!p || !(p.soort === 'he' || gebiedenVan(k, nl).includes(p.regio)))
        return f('Deze post ligt buiten het gebied van je meldkamer.');
      if (k.posten.includes(a.id)) return f('Deze post is al van jou.');
      if (!nl.post.includes(p)) return f('Deze post is er niet meer.');
      if (doetNiet(postDienst(p.soort))) return f(doetNiet(postDienst(p.soort)));
      if (!postOpen(p.soort)) return f(`Een ${EIGEN[eigenPost(p.soort)!].post} openen kan nu niet.`);
      if (vol(k, 'post') && !(ruim && k.posten.length < MAXPOSTEN)) return f(vol(k, 'post'));
      const b = postPrijs(p.soort, nu, k);
      if (k.geld < b) return arm(b);
      if (!b && k.gratis.p && gratisPost(p.soort)) {
        if (!--k.gratis.p) delete k.gratis.p;
      } else boekt(k, nu, p.naam, -b, 'posten');
      k.posten.push(p.id);
      naarKazerne(k, nl, p, nu);
      return { k };
    }
    case 'meldkamer': {
      const nee = waaromNiet(k, a.mk);
      if (nee) return f(nee);
      const pl = Number.isInteger(a.plaats) ? nl.plaats[a.plaats] : undefined,
        b = mkPrijs(k, a.mk, nu),
        g = gebiedRegels();
      if (!pl || !nl.mk[a.mk].regios.includes(pl.regio)) return f('Kies een plaats in het gebied van die meldkamer.');
      const gratis = !!k.gratis.mk;
      if (k.geld < b) return arm(b);
      if (gratis) {
        if (!--k.gratis.mk!) delete k.gratis.mk;
      } else boekt(k, nu, `Meldkamer ${nl.mk[a.mk].naam}`, -b, 'posten');
      voegMkToe(k, nl, a.mk, pl, gratis);
      if (g.wagens) k.gratis.w += g.wagens;
      for (const d of DIENSTEN) k.gratis[d] += g.mensen[d];
      return { k };
    }
    case 'werkt': {
      if (!plekkenVoorDienst(k).includes(a.mk)) return f('Hier kun je geen dienst doen.');
      if (a.mk === k.mk) delete k.werkt;
      else k.werkt = a.mk;
      return { k };
    }
    case 'sluit': {
      const p = post(a.id);
      if (!p) return f('Deze post is niet van jou.');
      if (k.wagens.some((w) => w.post === p.id) || k.mensen.some((m) => m.post === p.id))
        return f('Verplaats eerst de voertuigen en mensen van deze post.');
      if (k.posten.length <= 1) return f('Je hebt minstens één post nodig.');
      k.posten = k.posten.filter((x) => x !== p.id);
      vergeetPost(k, p.id);
      return { k };
    }
    case 'vak': {
      const p = post(a.id);
      if (!p) return f('Deze post is niet van jou.');
      if (a.vak === null) {
        zetVak(k, p.id, null);
        return { k };
      }
      if (!isVak(a.vak)) return f('Kies een specialisatie.');
      const nee = waaromGeenVak(k, p);
      if (nee) return f(nee);
      if (k.vak?.[p.id] === a.vak) return f('Deze post heeft die specialisatie al.');
      const b = vakPrijs(nu);
      if (k.geld < b) return arm(b);
      if (b) boekt(k, nu, `${VAK[a.vak].naam}, ${p.naam}`, -b, 'posten');
      zetVak(k, p.id, a.vak);
      return { k };
    }
    case 'wagen': {
      const p = post(a.post);
      if (!p || !Object.hasOwn(WAGEN, a.rol)) return f('Kies eerst een post.');
      if (a.type !== undefined && (!isUitvoering(a.type) || UITVOERING[a.type].rol !== a.rol))
        return f('Deze uitvoering bestaat niet.');
      if (doetNiet(dienstBij(a))) return f(doetNiet(dienstBij(a)));
      if (!koopbaar(a.rol, a.type)) return f(`${wagenNaam(a)} is nu niet te koop.`);
      if (!magOp(a, p.soort))
        return f(
          isKmar(a)
            ? 'Een voertuig van de marechaussee staat op een marechausseekazerne. Open er eerst één.'
            : eigenVan(a)
              ? `Dit voertuig staat op een ${EIGEN[eigenVan(a)!].post}. Open er eerst één.`
              : `${wagenNaam(a)} kan niet op deze post staan.`,
        );
      if (!kanLanden(k, a, p.id)) return f(GEENPLATFORM);
      if (nogTot(k, a.rol, a.type))
        return f(`${wagenNaam(a)} komt vrij na nog ${nogTot(k, a.rol, a.type)} betaalde meldingen.`);
      const b = wagenPrijs(k, a.rol, nu, a.type),
        nee = vol(k, 'wagen', !magGratis(a.rol, a.type));
      if (nee && !(ruim && k.wagens.length < MAXWAGENS)) return f(nee);
      if (k.geld < b) return arm(b);
      if (postVol(k, p)) return f(postVol(k, p));
      const w = nieuweWagen(k, a.rol, p, !b, a.type);
      w.aankoop = b;
      if (b) boekt(k, nu, `${wagenNaam(w)} ${w.id}`, -b, 'wagens');
      else if (k.gratis.w > 0 && magGratis(a.rol, a.type)) k.gratis.w--;
      return { k };
    }
    case 'verkoop': {
      const w = k.wagens.find((x) => x.id === a.id);
      if (!w) return f('Dit voertuig is niet van jou.');
      if (w.oefen) return f(`${w.id} oefent nog.`);
      k.wagens = k.wagens.filter((x) => x !== w);
      for (const m of k.mensen) if (m.wagen === w.id) delete m.wagen;
      boekt(
        k,
        nu,
        `Verkocht: ${w.id}`,
        inruil(w) + hangInruil(w) + bakkenVan(w).reduce((a, b) => a + bakInruil(w, b), 0),
        'verkoop',
      );
      return { k };
    }
    case 'noem': {
      const w = k.wagens.find((x) => x.id === a.id),
        naam = typeof a.naam === 'string' ? a.naam.trim().replace(/\s+/g, ' ') : '';
      if (!w) return f('Dit voertuig is niet van jou.');
      if (!plus().naamAan) return f('Een eigen roepnummer kiezen kan nu niet.');
      if (!ROEPNUMMER.test(naam))
        return f('Kies 2 tot 14 letters, cijfers, spaties of streepjes, met minstens één cijfer.');
      if (naam === w.id) return f('Zo heet dit voertuig al.');
      const zelfde = (x: string): boolean => x.toLowerCase() === naam.toLowerCase();
      if (k.wagens.some((x) => x !== w && (zelfde(x.id) || zelfde(rijdtAls(k, x)))))
        return f(`${naam} is al van een ander voertuig.`);
      const was = rijdtAls(k, w);
      for (const m of k.mensen) if (m.wagen === w.id) m.wagen = naam;
      w.id = naam;
      // De dienst die nu loopt, kent hem nog onder zijn oude nummer.
      if (was === naam || !k.kamer) delete w.vorig;
      else w.vorig = { id: was, kamer: k.kamer };
      return { k };
    }
    case 'hang': {
      const w = k.wagens.find((x) => x.id === a.id);
      if (!w) return f('Dit voertuig is niet van jou.');
      if (a.hang === null) {
        if (!w.hang) return f('Achter dit voertuig hangt niets.');
        boekt(k, nu, `Verkocht: ${HANG[w.hang].naam}`, hangInruil(w), 'verkoop');
        delete w.hang;
        delete w.hangPrijs;
        return { k };
      }
      if (!isHang(a.hang)) return f('Deze aanhanger bestaat niet.');
      if (w.hang) return f(`Achter ${w.id} hangt al iets. Verkoop of verplaats dat eerst.`);
      if (!plus()[`${a.hang}Koop`]) return f(`${HANG[a.hang].naam} is nu niet te koop.`);
      if (!kanHang(w, a.hang)) return f('Deze aanhanger past niet achter dit voertuig.');
      const b = hangPrijs(a.hang, nu);
      if (k.geld < b) return arm(b);
      w.hang = a.hang;
      w.hangPrijs = b;
      boekt(k, nu, `${HANG[a.hang].naam} voor ${w.id}`, -b, 'wagens');
      return { k };
    }
    case 'hangnaar': {
      const w = k.wagens.find((x) => x.id === a.id),
        q = k.wagens.find((x) => x.id === a.naar);
      if (!w?.hang || !q || q === w) return f('Kies een ander voertuig.');
      if (q.hang) return f(`Achter ${q.id} hangt al iets.`);
      if (q.post !== w.post) return f('Het andere voertuig staat op een andere post.');
      if (!kanHang(q, w.hang)) return f('Deze aanhanger past niet achter dat voertuig.');
      q.hang = w.hang;
      if (w.hangPrijs !== undefined) q.hangPrijs = w.hangPrijs;
      delete w.hang;
      delete w.hangPrijs;
      return { k };
    }
    case 'bak': {
      const w = k.wagens.find((x) => x.id === a.id);
      if (!w) return f('Dit voertuig is niet van jou.');
      if (!isHaakarm(w)) return f('Op dit voertuig past geen losse bak.');
      if (!isBak(a.bak)) return f('Deze bak bestaat niet.');
      const naam = UITVOERING[a.bak].naam,
        heeft = bakkenVan(w).includes(a.bak);
      if (a.wat === 'koop') {
        if (heeft) return f(`${w.id} heeft deze bak al.`);
        if (!plus()[`${a.bak}Aan`]) return f(`${naam} is nu niet te koop.`);
        const wacht = nogTot(k, UITVOERING[a.bak].rol);
        if (wacht) return f(`${naam} komt vrij na nog ${wacht} betaalde meldingen.`);
        const b = bakPrijs(a.bak, nu);
        if (k.geld < b) return arm(b);
        w.bakken = [...(w.bakken ?? []), a.bak];
        w.bakPrijs = { ...w.bakPrijs, [a.bak]: b };
        boekt(k, nu, `${naam} voor ${w.id}`, -b, 'wagens');
        // Op een lege wagen gaat de eerste bak er meteen op.
        if (w.type === 'HA' && !w.oefen && !(w.hang && !kanHang({ rol: UITVOERING[a.bak].rol, type: a.bak }, w.hang)))
          zetBak(w, a.bak);
        return { k };
      }
      if (!heeft) return f(`${w.id} heeft deze bak niet.`);
      if (w.oefen) return f(`${w.id} oefent nog.`);
      if (a.wat === 'zet') {
        if (w.type === a.bak) return f('Deze bak staat er al op.');
        if (w.hang && !kanHang({ rol: UITVOERING[a.bak].rol, type: a.bak }, w.hang))
          return f('Deze bak past niet samen met de aanhanger.');
        zetBak(w, a.bak);
        return { k };
      }
      if (a.wat !== 'verkoop') return f('Dit kan niet.');
      if (vasteBak(w, a.bak)) return f('Deze bak hoort bij het voertuig.');
      boekt(k, nu, `Verkocht: ${naam}`, bakInruil(w, a.bak), 'verkoop');
      bakWeg(w, a.bak);
      return { k };
    }
    case 'baknaar': {
      const w = k.wagens.find((x) => x.id === a.id),
        q = k.wagens.find((x) => x.id === a.naar);
      if (!w || !isBak(a.bak) || !bakkenVan(w).includes(a.bak)) return f('Dit voertuig heeft deze bak niet.');
      if (!q || q === w || !isHaakarm(q)) return f('Kies een ander haakarmvoertuig.');
      if (q.post !== w.post) return f('Het andere voertuig staat op een andere post.');
      if (bakkenVan(q).includes(a.bak)) return f(`${q.id} heeft deze bak al.`);
      if (vasteBak(w, a.bak)) return f('Deze bak hoort bij het voertuig.');
      if (w.oefen) return f(`${w.id} oefent nog.`);
      q.bakken = [...(q.bakken ?? []), a.bak];
      if (w.bakPrijs?.[a.bak] !== undefined) q.bakPrijs = { ...q.bakPrijs, [a.bak]: w.bakPrijs[a.bak] };
      bakWeg(w, a.bak);
      return { k };
    }
    case 'uit': {
      const w = k.wagens.find((x) => x.id === a.id);
      if (!w) return f('Dit voertuig is niet van jou.');
      if (w.oefen) return f(`${w.id} oefent nog.`);
      if (a.uit) w.uit = true;
      else delete w.uit;
      return { k };
    }
    case 'oefen': {
      const w = k.wagens.find((x) => x.id === a.id);
      if (!w) return f('Dit voertuig is niet van jou.');
      const bez = bemanning(k),
        nee = oefenMist(k, w, nu, bez),
        b = oefenPrijs(nu),
        dag = dagVan(nu);
      if (nee) return f(nee);
      if (k.geld < b) return arm(b);
      w.oefen = {
        klaar: nu + plus().oefenMin * 60_000,
        wie: bez.get(w.id)!.mensen.map((m) => m.id),
        xp: plus().oefenXp,
      };
      w.geoefend = { dag, n: (w.geoefend?.dag === dag ? w.geoefend.n : 0) + 1 };
      boekt(k, nu, `Oefening ${w.id}`, -b, 'opleiding');
      return { k };
    }
    case 'uren': {
      const w = k.wagens.find((x) => x.id === a.id);
      if (!w) return f('Dit voertuig is niet van jou.');
      if (a.uren === null) {
        delete w.uren;
        return { k };
      }
      const u = keurUren(a.uren);
      if (!u) return f('Kies een begin en een einde die niet gelijk zijn.');
      if (!k.wagens.some((x) => x !== w && !x.uren && !x.uit))
        return f('Laat minstens één voertuig de hele dag rijden. Anders is er soms niemand in dienst.');
      w.uren = u;
      return { k };
    }
    case 'aanname': {
      const p = post(a.post),
        s = DIENSTEN.includes(a.dienst)
          ? a.id === BASIS_AANNAME
            ? (k.soll[a.dienst].find((x) => !x.spec) ?? {
                id: BASIS_AANNAME,
                naam: nieuweNaam(k, a.dienst),
              })
            : k.soll[a.dienst].find((x) => x.id === a.id)
          : undefined;
      if (!s) return f('Deze sollicitant is er niet meer.');
      if (!p || POSTSOORT[p.soort].d !== a.dienst)
        return f(`Kies een post van de dienst ${DIENST[a.dienst].toLowerCase()}.`);
      if (doetNiet(postDienst(p.soort))) return f(doetNiet(postDienst(p.soort)));
      if (s.spec && !pastBij(s.spec, eigenPost(p.soort)))
        return f(`Deze sollicitant kan niet op ${p.soort === 'km' ? 'een kazerne' : 'deze post'} werken.`);
      if (k.mensen.length >= 300) return f('Meer dan 300 mensen kan niet.');
      const b = mensPrijs(k, a.dienst, s, nu);
      if (k.geld < b) return arm(b);
      neemAan(k, a.dienst, s, p.id, eigenPost(p.soort));
      if (b) boekt(k, nu, `Aangenomen: ${s.naam}`, -b, 'mensen');
      else if (k.gratis[a.dienst] > 0) k.gratis[a.dienst]--;
      return { k };
    }
    case 'ontsla': {
      if (!k.mensen.some((m) => m.id === a.id)) return f('Deze persoon werkt hier niet meer.');
      if (oefent(a.id)) return f(oefent(a.id));
      k.mensen = k.mensen.filter((m) => m.id !== a.id);
      return { k };
    }
    case 'zet': {
      const p = post(a.post);
      if (!p) return f('Kies een post die van jou is.');
      if (a.wat === 'wagen') {
        const w = k.wagens.find((x) => x.id === a.id);
        if (!w || !magOp(w, p.soort)) return f('Dit voertuig kan niet op die post staan.');
        if (w.post === p.id) return { k };
        if (w.oefen) return f(`${w.id} oefent nog.`);
        if (w.reis) return f(`${w.id} is nog onderweg.`);
        if (postVol(k, p)) return f(postVol(k, p));
        if (!kanLanden(k, w, p.id)) return f(GEENPLATFORM);
        verhuis(nl, w, p, zitOp(k, w), nu);
      } else {
        const m = k.mensen.find((x) => x.id === a.id);
        if (!m || !magWerken(m, p.soort)) return f('Deze persoon hoort bij een andere dienst.');
        if (oefent(m.id)) return f(oefent(m.id));
        if (m.post !== p.id) {
          m.post = p.id;
          if (m.wagen !== '-') delete m.wagen;
        }
      }
      return { k };
    }
    case 'plaats': {
      const m = k.mensen.find((x) => x.id === a.id);
      if (!m) return f('Deze persoon werkt hier niet meer.');
      if (oefent(m.id)) return f(oefent(m.id));
      if (!a.wagen || a.wagen === '-') {
        if (a.post) {
          const p = post(a.post);
          if (!p || !magWerken(m, p.soort)) return f('Deze persoon hoort bij een andere dienst.');
          m.post = p.id;
        }
        if (a.wagen) m.wagen = '-';
        else delete m.wagen;
        return { k };
      }
      const w = k.wagens.find((x) => x.id === a.wagen);
      if (!w) return f('Dit voertuig is niet van jou.');
      if (ROLDIENST[w.rol] !== m.d || !magWerken(m, nl.opPost.get(w.post)?.soort ?? 'po'))
        return f('Deze persoon hoort bij een andere dienst.');
      if (m.les) return f(`${m.naam} is nog op opleiding.`);
      if (w.oefen) return f(`${w.id} oefent nog.`);
      const b = bemanning(k),
        nu = zitOp(k, w, b),
        ander = nu.filter((x) => x !== m),
        weg = a.voor ? ander.find((x) => x.id === a.voor) : undefined,
        was = k.wagens.find((x) => x !== w && zitOp(k, x, b).includes(m));
      if (a.voor && !weg) return f('De gekozen medewerker zit niet meer op dit voertuig.');
      if (ander.length - (weg ? 1 : 0) >= eisVan(w).plek) return f('Dit voertuig zit vol. Kies met wie je wisselt.');
      for (const x of ander) if (x !== weg) x.wagen = w.id;
      if (weg) {
        weg.post = m.post;
        if (was) weg.wagen = was.id;
        else delete weg.wagen;
      }
      m.post = w.post;
      m.wagen = w.id;
      return { k };
    }
    case 'platform': {
      const p = post(a.id);
      if (!p || !platformOp(p.soort)) return f('Kies een politiebureau of kazerne van jezelf, of een reddingsstation.');
      if (!plus().platformAan) return f('Een platform is nu niet nodig.');
      if (k.platform?.includes(p.id)) return f('Deze post heeft al een helikopterplatform.');
      const b = platformPrijs(nu);
      if (k.geld < b) return arm(b);
      k.platform = [...(k.platform ?? []), p.id];
      boekt(k, nu, `Helikopterplatform ${p.plaats}`, -b, 'posten');
      return { k };
    }
    case 'bouw': {
      const p = post(a.id);
      if (!p || !isBouwdeel(a.deel)) return f('Kies een post van jezelf.');
      const nee = bouwMist(k, p, a.deel);
      if (nee) return f(nee);
      const b = bouwPrijs(k, p.id, a.deel, nu),
        al = k.bouw?.[p.id];
      if (k.geld < b) return arm(b);
      k.bouw = {
        ...k.bouw,
        [p.id]: {
          ...al,
          bezig: { deel: a.deel, start: nu, klaar: nu + trapTijd(a.deel, al?.[a.deel] ?? 0) * 60_000 },
        },
      };
      if (b) boekt(k, nu, `${BOUWBIJ[p.soort][a.deel]!} erbij, ${p.naam}`, -b, 'posten');
      return { k };
    }
    case 'partner': {
      const z = nl.zorg.find((x) => x.id === a.id),
        b = plus().partnerPrijs,
        nee = partnerMist(k, nl, a.id);
      if (!z || nee) return f(nee || 'Kies een ziekenhuis.');
      if (k.geld < b) return arm(b);
      k.partner = [...(k.partner ?? []), z.id];
      boekt(k, nu, `Samenwerking met ${z.naam}`, -b, 'posten');
      return { k };
    }
    case 'school': {
      if (!(['po', 'br', 'am'] as Dienst[]).includes(a.dienst)) return f('Kies een geldige hulpdienst.');
      if (!schoolAan(a.dienst)) return f(doetNiet(a.dienst));
      if (k.scholen?.[a.dienst]) return f('Je hebt al een opleidingscentrum voor deze dienst.');
      const plek = a.plek === undefined ? undefined : nl.school.find((s) => s.d === a.dienst && s.naam === a.plek);
      if (a.plek !== undefined && !plek) return f('Kies een opleidingscentrum van deze dienst.');
      const b = schoolPrijs(a.dienst);
      if (k.geld < b) return arm(b);
      k.scholen = { ...k.scholen, [a.dienst]: true };
      if (plek) k.schoolplek = { ...k.schoolplek, [a.dienst]: plek.naam };
      boekt(k, nu, 'Opleidingscentrum ' + DIENST[a.dienst], -b, 'opleiding');
      return { k };
    }
    case 'schooluitbreid': {
      if (!(['po', 'br', 'am'] as Dienst[]).includes(a.dienst)) return f('Kies een geldige hulpdienst.');
      const n = schoolLokalen(k, a.dienst);
      if (!schoolAan(a.dienst)) return f(doetNiet(a.dienst));
      if (!n || n >= schoolMaximum()) return f('Geen uitbreiding mogelijk.');
      const b = lokaalPrijs();
      if (k.geld < b) return arm(b);
      k.scholen = { ...k.scholen, [a.dienst]: n + 1 };
      boekt(k, nu, 'Extra leslokaal ' + DIENST[a.dienst], -b, 'opleiding');
      return { k };
    }
    case 'les': {
      const o = Object.hasOwn(OPLEIDING, a.spec) ? OPLEIDING[a.spec] : null,
        l = [...new Set(Array.isArray(a.ids) ? a.ids : [])].map((id) => k.mensen.find((m) => m.id === id));
      if (!o || !l.length) return f('Kies wie er naar de opleiding gaat.');
      if (!lesOpen(a.spec)) return f('Deze opleiding is er nu niet.');
      const uit = l.find((m) => m && doetNiet(mensDienst(m)));
      if (uit) return f(doetNiet(mensDienst(uit)));
      const d = l[0]?.d ?? o.d;
      if (
        l.some(
          (m) =>
            !m || m.d !== d || !isVoor(a.spec, d) || !pastBij(a.spec, eigenMens(m)) || m.les || m.spec.includes(a.spec),
        )
      )
        return f('Niet iedereen kan deze opleiding nu volgen.');
      const nog = l.find((m) => lesMist(m!, a.spec));
      if (nog) return f(`${nog.naam} kan dit nog niet volgen. ${lesMist(nog, a.spec)}.`);
      const bezig = l.find((m) => oefent(m!.id));
      if (bezig) return f(oefent(bezig.id));
      const waar = lesplek(k, d);
      if (!waar) return f('Koop eerst een eigen opleidingscentrum voor deze dienst.');
      if (l.length > waar.vrij)
        return f(
          waar.extern
            ? `Extern ${waar.plekken === 1 ? 'kan 1 persoon' : `kunnen ${waar.plekken} mensen`} tegelijk leren. Er ${waar.vrij > 1 ? `zijn nog ${waar.vrij} plekken` : `is ${waar.vrij ? 'nog 1' : 'nu geen'} plek`} vrij.`
            : 'Niet genoeg vrije opleidingsplaatsen.',
        );
      const w = a.wagen === undefined ? undefined : k.wagens.find((x) => x.id === a.wagen);
      if (
        a.wagen !== undefined &&
        (!w || ROLDIENST[w.rol] !== d || l.some((m) => !magWerken(m!, nl.opPost.get(w.post)?.soort ?? 'po')))
      )
        return f('Dit voertuig is niet van jou.');
      const b = lesPrijs(a.spec, nu, waar.extern) * l.length;
      if (k.geld < b) return arm(b);
      for (const m of l) {
        m!.les = {
          spec: a.spec,
          klaar: nu + lesDuur(a.spec, nu, waar.extern) * 1000,
          school: waar.extern ? schoolVoor(k, nl, d).naam : 'Eigen opleidingscentrum ' + DIENST[d],
          ...(waar.extern ? { extern: true } : {}),
        };
        if (w) Object.assign(m!, { post: w.post, wagen: w.id });
      }
      boekt(k, nu, `Opleiding ${klein(o.naam)}, ${l.length} ${l.length === 1 ? 'persoon' : 'mensen'}`, -b, 'opleiding');
      return { k };
    }
    case 'beurt': {
      const ids = new Set(Array.isArray(a.ids) ? a.ids : []),
        l = k.wagens.filter((w) => ids.has(w.id) && w.slijt);
      if (!l.length) return f('Deze voertuigen hebben nog geen onderhoud nodig.');
      const b = l.reduce((som, w) => som + beurtPrijs(w, k, nu), 0);
      if (k.geld < b) return arm(b);
      naarGarage(
        k,
        l.sort((x, y) => (y.slijt ?? 0) - (x.slijt ?? 0)),
        nu,
      );
      return { k };
    }
    case 'raap': {
      const klaar = raapOp(k, regels(), nu);
      if (!klaar) return { fout: 'Er ligt nu niets op de kaart.' };
      beloon(k, klaar, nu);
      return { k };
    }
    case 'auto':
      if (a.aan) {
        k.auto = true;
        naarGarage(k, moetNaGarage(k), nu);
      } else delete k.auto;
      return { k };
    case 'inzet': {
      const l = keurInzet(a.lijst);
      if (Object.keys(l).length) k.inzet = l;
      else delete k.inzet;
      return { k };
    }
    case 'rondes': {
      const l = keurRondes(a.lijst);
      if ('fout' in l) return f(l.fout);
      if (l.length) k.rondes = l;
      else delete k.rondes;
      return { k };
    }
    case 'nummers': {
      if (a.lijst === null) {
        delete k.nummers;
        return { k };
      }
      const r = keurSnel(a.lijst);
      if ('fout' in r) return f(r.fout);
      k.nummers = r.lijst;
      return { k };
    }
    case 'drone': {
      if (k.drone) return f('Je hebt al een eigen drone.');
      if (!droneRegels().aan) return f('Drones vliegen nu niet.');
      const b = dronePrijs(nu);
      if (k.geld < b) return arm(b);
      k.drone = true;
      if (b) boekt(k, nu, 'Eigen drone', -b, 'wagens');
      return { k };
    }
    case 'drukte':
      if (['rustig', 'normaal', 'druk'].includes(a.x)) k.drukte = a.x;
      return { k };
    default:
      return f('Onbekende opdracht.');
  }
}

/** Betaalt cijfers uit. Elke melding telt één keer, ook als hetzelfde bericht vaker komt. `vanzelf` is of het onderhoud vanzelf mag gaan.
 * `grens` komt uit de controle van de server: tot welke melding van deze dienst hij betaalt, en hoeveel in een uur. */
/** Wat een gespecialiseerde post extra oplevert aan deze melding. */
export function vakBij(k: Korps, m: string, e: string[] | undefined, vol: number): number {
  if (!k.vak || !e?.length) return 0;
  const x = vindMelding(m);
  return e.some((id) => vakLoont(k.vak![inRit(k, id)?.post ?? ''], x)) ? Math.round((vol * plus().vakLoon) / 100) : 0;
}
export function betaal(
  oud: Korps,
  dienst: string,
  van: number,
  items: {
    m: string;
    c: number;
    /** voertuigen die erheen gingen */ e?: string[];
    /** gekozen prioriteit */ p?: number;
    /** eenheden meer dan nodig: politie, brandweer, ambulance */ o?: number[];
  }[],
  nu: number,
  vanzelf = true,
  grens: { tot: number; uur: number; /** eerdere meldingen horen niet bij deze speler */ vanaf?: number } = {
    tot: Infinity,
    uur: 400,
  },
): { k: Korps; erbij: number; n: number; per: number[] } {
  const k = werkBij(oud, nu);
  let b = k.betaald.find((x) => x.id === dienst);
  if (!b) {
    b = { id: dienst, n: grens.vanaf ?? 0 };
    k.betaald = [...k.betaald, b].slice(-8);
  }
  const h = Math.floor(nu / 3_600_000);
  if (k.uur.h !== h) k.uur = { h, n: 0 };
  let erbij = 0,
    aantal = 0;
  const voor = k.missies,
    gehaald: Opdracht[] = [],
    seizoen: Periode[] = [],
    per: number[] = [],
    bez = bemanning(k);
  for (const [i, x] of items.slice(0, 200).entries()) {
    if (van + i !== b.n || b.n >= grens.tot || k.uur.n >= grens.uur) continue;
    b.n++;
    k.uur.n++;
    const vol = salaris(x.m, x.c, nu, x.p),
      s = vol && vol - afTeveel(vol, x.o) + vakBij(k, x.m, x.e, vol);
    per[i] = s;
    if (s) {
      erbij += s;
      aantal++;
      // Vervoer dat je zelf regelt, betaalt wel maar telt niet als melding.
      if (isVervoer(x.m)) {
        if (x.e?.length) gebruikt(k, x.e, x.c, bez);
        continue;
      }
      k.missies++;
      telMee((k.tel ??= {}), (k.ere ??= {}), x, k.missies, nu);
      gehaald.push(...telWeek(k, x, weekRegels(), weekVan(nu), nu));
      seizoen.push(...telSeizoen(k, x.c, regels(), nu));
      if (x.e?.length) gebruikt(k, x.e, x.c, bez);
    }
  }
  if (aantal) groeit(k, voor, nu);
  for (const o of gehaald) {
    boekt(k, nu, 'Weekopdracht gehaald', o.geld, 'beloning');
    k.verdiend += o.geld;
  }
  beloon(k, seizoen, nu);
  if (erbij) {
    const v = dezeWeek(k, nu);
    k.week = { w: weekVan(nu), b: v.b + erbij, n: v.n + aantal };
    k.verdiend += erbij;
    const top = k.boek[0];
    if (top?.wat.startsWith('Salaris') && nu - top.t < 20 * 60_000) {
      telGeldstroom(k, nu, erbij, 'salaris');
      k.geld += erbij;
      k.boek = [
        { t: nu, wat: `Salaris, ${Number(top.wat.match(/\d+/)?.[0] ?? 0) + aantal} meldingen`, b: top.b + erbij },
        ...k.boek.slice(1),
      ];
    } else boekt(k, nu, `Salaris, ${aantal} ${aantal === 1 ? 'melding' : 'meldingen'}`, erbij, 'salaris');
    if (k.auto && vanzelf) naarGarage(k, moetNaGarage(k), nu);
  }
  return { k, erbij, n: b.n, per: Array.from(per, (x) => x ?? -1) };
}

/** Deelt lopende cadeaus uit, elk één keer per korps. Geeft `null` als er niets te halen valt. */
export function cadeaus(oud: Korps, nu: number): Korps | null {
  const l = actief('cadeau', nu).filter((a) => !oud.gehad?.includes(a.id));
  if (!l.length) return null;
  const k = structuredClone(oud);
  for (const a of l) {
    boekt(k, nu, a.naam, a.x, 'beloning');
    k.gehad = [...(k.gehad ?? []), a.id].slice(-40);
    k.nieuws = [{ t: nu, tekst: `${a.naam}: je kreeg ${euro(a.x)}.` }, ...(k.nieuws ?? [])].slice(0, 5);
  }
  return k;
}
/** Kort overzicht voor het beheer. */
/** Eretekens die er tussen twee standen van een korps bij kwamen. */
export const nieuweEre = (was: Korps | null | undefined, nu: Korps): string[] =>
  was ? Object.keys(nu.ere ?? {}).filter((id) => !(id in (was.ere ?? {}))) : [];
/** Seizoensacties die er tussen twee standen van een korps zijn gehaald. */
export const nieuwSeizoen = (was: Korps | null | undefined, nu: Korps): string[] =>
  was ? Object.keys(nu.seizoen?.ere ?? {}).filter((id) => !(id in (was.seizoen?.ere ?? {}))) : [];
/** Weekopdrachten die er tussen twee standen van een korps bij kwamen. */
export const nieuweOpdr = (was: Korps | null | undefined, nu: Korps): string[] =>
  was ? Object.keys(nu.opdr?.klaar ?? {}).filter((id) => !(was.opdr?.w === nu.opdr!.w && id in was.opdr.klaar)) : [];
/** De trede die er tussen twee standen van een korps bij kwam, of 0. */
export const nieuweTrede = (was: Korps | null | undefined, nu: Korps): number =>
  was?.trede && (nu.trede ?? 0) > was.trede ? nu.trede! : 0;
export interface Korpskort {
  mk: number;
  basis: string;
  ll: LL;
  geld: number;
  verdiend: number;
  posten: number;
  wagens: number;
  mensen: number;
  missies: number;
  week?: Korps['week'];
  /** voertuigen per dienst */ soort?: Record<Dienst, number>;
}
export const kortKorps = (k: Korps): Korpskort => ({
  ...(k.week ? { week: k.week } : {}),
  mk: k.mk,
  basis: k.basis.naam,
  ll: k.basis.ll,
  geld: k.geld,
  verdiend: k.verdiend,
  posten: k.posten.length,
  wagens: k.wagens.length,
  mensen: k.mensen.length,
  missies: k.missies,
  soort: k.wagens.reduce(
    (a, w) => {
      a[ROLDIENST[w.rol]]++;
      return a;
    },
    { po: 0, br: 0, am: 0 },
  ),
});
/** Geld van het spel zelf, met een bericht erbij. */
export function krijgt(k: Korps, nu: number, wat: string, b: number, tekst: string): Korps {
  const n = structuredClone(k);
  n.nieuws = [{ t: nu, tekst, spel: true as const }, ...(n.nieuws ?? [])].slice(0, 5);
  boekt(n, nu, wat, b, 'beloning');
  return n;
}
/** Wat de beheerder aan een korps verandert. De speler krijgt er bericht van. */
export function doeBeheer(
  oud: Korps,
  a: BeheerActie,
  nl: Nederland,
  nu: number,
): { k: Korps | null; wat: string } | { fout: string } {
  const k = werkBij(oud, nu),
    f = (fout: string) => ({ fout }),
    mijn = (id: string): Post | undefined => (k.posten.includes(id) ? nl.opPost.get(id) : undefined),
    nieuws = (tekst: string): void => {
      k.nieuws = [{ t: nu, tekst }, ...(k.nieuws ?? [])].slice(0, 5);
    };
  switch (a?.d) {
    case 'geld': {
      const b = Math.round(Number(a.b)),
        reden = String(a.reden ?? '')
          .replace(/[<>\p{Cc}]/gu, '')
          .trim()
          .slice(0, 80);
      if (!b || Math.abs(b) > 10_000_000) return f('Vul een bedrag in, met een min ervoor om geld af te nemen.');
      const echt = Math.max(-k.geld, b);
      if (!echt) return f('Deze speler heeft geen geld meer.');
      boekt(k, nu, reden || 'Van de beheerder', echt);
      nieuws(
        `${echt > 0 ? `Je kreeg ${euro(echt)} van de beheerder.` : `De beheerder nam ${euro(-echt)} terug.`}${reden ? ` ${reden}` : ''}`,
      );
      return {
        k,
        wat: `${echt > 0 ? 'Geld gegeven' : 'Geld afgenomen'}: ${euro(Math.abs(echt))}${reden ? `, ${reden}` : ''}`,
      };
    }
    case 'wagen': {
      const p = mijn(a.post);
      if (!p || !Object.hasOwn(WAGEN, a.rol) || !magOp(a, p.soort))
        return f('Dit voertuig kan niet op die post staan.');
      if (a.type !== undefined && (!isUitvoering(a.type) || UITVOERING[a.type].rol !== a.rol))
        return f('Deze uitvoering bestaat niet.');
      if (k.wagens.length >= 120) return f('Deze speler heeft al 120 voertuigen.');
      const w = nieuweWagen(k, a.rol, p, true, a.type);
      nieuws(`Je kreeg een voertuig van de beheerder: ${w.id}, ${klein(wagenNaam(w))}.`);
      return { k, wat: `Voertuig gegeven: ${w.id}` };
    }
    case 'wagenweg': {
      const w = k.wagens.find((x) => x.id === a.id);
      if (!w) return f('Dit voertuig is er niet meer.');
      k.wagens = k.wagens.filter((x) => x !== w);
      nieuws(`De beheerder haalde ${w.id} weg.`);
      return { k, wat: `Voertuig weggehaald: ${w.id}` };
    }
    case 'mens': {
      const p = mijn(a.post),
        s = a.spec && Object.hasOwn(OPLEIDING, a.spec) ? a.spec : undefined;
      if (!p || POSTSOORT[p.soort].d !== a.dienst || (s && (!isVoor(s, a.dienst) || !pastBij(s, eigenPost(p.soort)))))
        return f('Deze persoon past niet bij die post.');
      if (k.mensen.length >= 300) return f('Deze speler heeft al 300 mensen.');
      const n = ++k.teller,
        naam = sollicitant(a.dienst, k.zaad ^ 7, k.blok, 900 + n).naam;
      k.mensen.push({
        id: `m${n}`,
        naam,
        d: a.dienst,
        ...zetEigen(eigenPost(p.soort)),
        spec: s ? [s] : [],
        post: p.id,
      });
      nieuws(`${naam} werkt nu voor je, gestuurd door de beheerder.`);
      return { k, wat: `Persoon gegeven: ${naam}${s ? `, ${OPLEIDING[s].titel.toLowerCase()}` : ''}` };
    }
    case 'mensweg': {
      const m = k.mensen.find((x) => x.id === a.id);
      if (!m) return f('Deze persoon is er niet meer.');
      k.mensen = k.mensen.filter((x) => x !== m);
      nieuws(`${m.naam} werkt niet meer voor je, door de beheerder.`);
      return { k, wat: `Persoon weggehaald: ${m.naam}` };
    }
    case 'post': {
      const p = nl.opPost.get(a.id);
      if (!p || k.posten.includes(p.id)) return f('Kies een post die deze speler nog niet heeft.');
      if (!(p.soort === 'he' || gebiedenVan(k, nl).includes(p.regio)))
        return f('Deze post ligt buiten het gebied van deze speler.');
      if (k.posten.length >= 60) return f('Deze speler heeft al zestig posten.');
      k.posten.push(p.id);
      naarKazerne(k, nl, p, nu);
      nieuws(`Je kreeg een post van de beheerder: ${p.naam}.`);
      return { k, wat: `Post gegeven: ${p.naam}` };
    }
    case 'gebied': {
      if (!nl.mk[a.mk]) return f('Kies een meldkamer.');
      if (meldkamersVan(k).includes(a.mk)) return f('Deze speler heeft die meldkamer al.');
      voegMkToe(k, nl, a.mk, grootste(nl, a.mk), true);
      nieuws(`Je kreeg een meldkamer van de beheerder: ${nl.mk[a.mk].naam}.`);
      return { k, wat: `Meldkamer gegeven: ${nl.mk[a.mk].naam}` };
    }
    case 'mkgratis': {
      if (a.aan) {
        if (meldkamersVan(k).length + (k.gratis.mk ?? 0) >= nl.mk.length)
          return f('Deze speler heeft dan al alle meldkamers.');
        k.gratis.mk = (k.gratis.mk ?? 0) + 1;
        nieuws('Je mag er gratis een meldkamer bij kiezen. Dat doe je op de kaart.');
        return { k, wat: 'Gratis meldkamer naar keuze gegeven' };
      }
      if (!k.gratis.mk) return f('Deze speler heeft geen gratis meldkamer meer staan.');
      delete k.gratis.mk;
      return { k, wat: 'Gratis meldkamer naar keuze teruggenomen' };
    }
    case 'mksamen': {
      if (!!k.samen === !!a.aan) return f('Dat staat al zo.');
      if (a.aan) {
        k.samen = true;
        nieuws('Je mag nu al je meldkamers samen in één dienst spelen. Dat kies je bij Begin je dienst.');
      } else delete k.samen;
      return { k, wat: `Alle meldkamers samen in één dienst: ${a.aan ? 'mag' : 'mag niet meer'}` };
    }
    case 'vak': {
      const p = nl.opPost.get(a.id);
      if (!p || !k.posten.includes(p.id) || !gratisPost(p.soort)) return f('Kies een post van deze speler.');
      if (a.vak !== null && !isVak(a.vak)) return f('Kies een specialisatie.');
      zetVak(k, p.id, a.vak);
      const wat = a.vak ? VAK[a.vak].naam.toLowerCase() : 'gewone post';
      nieuws(`De beheerder maakte van ${p.naam} een ${wat}.`);
      return { k, wat: `${p.naam} is nu een ${wat}` };
    }
    case 'postweg': {
      const p = mijn(a.id);
      if (!p) return f('Deze speler heeft die post niet.');
      if (k.posten.length <= 1) return f('Een korps houdt minstens één post.');
      if (k.wagens.some((w) => w.post === p.id) || k.mensen.some((m) => m.post === p.id))
        return f('Haal eerst de voertuigen en mensen van deze post weg.');
      k.posten = k.posten.filter((x) => x !== p.id);
      vergeetPost(k, p.id);
      nieuws(`De beheerder sloot ${p.naam}.`);
      return { k, wat: `Post weggehaald: ${p.naam}` };
    }
    case 'bouw': {
      const p = mijn(a.id),
        n = Number(a.n);
      if (!p || !isBouwdeel(a.deel) || !BOUWBIJ[p.soort][a.deel]) return f('Kies een post van deze speler.');
      if (!Number.isInteger(n) || n < 0 || n > trapMax(a.deel))
        return f(`Kies 0 tot ${trapMax(a.deel)} uitbreidingen.`);
      const { bezig, ...al } = k.bouw?.[p.id] ?? {},
        naam = BOUWBIJ[p.soort][a.deel]!;
      if ((al[a.deel] ?? 0) === n) return f('Dat staat al zo.');
      // Wat de beheerder zelf neerzet, hoeft de speler niet meer af te bouwen.
      k.bouw = { ...k.bouw, [p.id]: { ...al, ...(bezig && bezig.deel !== a.deel ? { bezig } : {}), [a.deel]: n } };
      nieuws(`De beheerder veranderde ${p.naam}: ${klein(naam)} staat nu op ${n} van ${trapMax(a.deel)}.`);
      return { k, wat: `${p.naam}: ${klein(naam)} op ${n}` };
    }
    case 'partner': {
      const z = nl.zorg.find((x) => x.id === a.id),
        al = !!k.partner?.includes(a.id);
      if (!z || !isSpoed(z.soort)) return f('Kies een ziekenhuis.');
      if (al === a.aan) return f('Dat staat al zo.');
      k.partner = a.aan ? [...(k.partner ?? []), z.id] : k.partner!.filter((x) => x !== z.id);
      if (!k.partner.length) delete k.partner;
      nieuws(
        a.aan
          ? `De beheerder regelde een samenwerking met ${z.naam}.`
          : `De beheerder beëindigde je samenwerking met ${z.naam}.`,
      );
      return { k, wat: `Samenwerking met ${z.naam} ${a.aan ? 'gegeven' : 'weggehaald'}` };
    }
    case 'bouwklaar': {
      const l = bouwt(k);
      if (!l.length) return f('Er wordt nu niets gebouwd.');
      for (const x of l) bouwKlaar(k, x.id);
      nieuws(l.length === 1 ? 'De beheerder rondde je uitbreiding af.' : 'De beheerder rondde al je uitbreidingen af.');
      return { k, wat: `Uitbreidingen afgerond: ${l.length}` };
    }
    case 'lesklaar': {
      const l = k.mensen.filter((m) => m.les);
      if (!l.length) return f('Er is niemand op opleiding.');
      for (const m of l) m.les!.klaar = nu;
      const u = werkBij(k, nu);
      u.nieuws = [
        { t: nu, tekst: `De beheerder heeft ${l.length === 1 ? 'de opleiding' : 'alle opleidingen'} afgerond.` },
        ...(k.nieuws ?? []),
      ].slice(0, 5);
      return { k: u, wat: `Opleidingen afgerond: ${l.length}` };
    }
    case 'opnieuw':
      return { k: null, wat: 'Korps gewist, de speler begint opnieuw' };
    default:
      return f('Onbekende opdracht.');
  }
}

/* ---------- Van korps naar meldkamer ---------- */
export interface Straat {
  straat: string;
  plaats: string;
  ll: LL;
  /** echt huisnummer op deze plek */ nr?: string;
  /** water, natuur, sport of camping in plaats van een straat */ aard?: Aard;
}
const BED: Partial<Record<Zorgsoort, Bedden[string]>> = {
  zu: { SEH: 14, TRAUMA: 3, HART: 3, STROKE: 2, IC: 4, KIND: 4, VERLOS: 2, AFD: 22 },
  zs: { SEH: 10, HART: 1, STROKE: 1, IC: 2, KIND: 2, VERLOS: 2, AFD: 16 },
  zp: { AFD: 12 },
  rv: { AFD: 14 },
};
const DRUK = { rustig: 0.7, normaal: 1, druk: 1.5 },
  VORM = {
    am: [0.7, 1, 1.1, 1.2],
    po: [0.9, 0.7, 1, 1.4],
    br: [0.7, 0.9, 1.1, 1.3],
    vervoer: [0.1, 1.5, 1.5, 0.9],
    oms: [0.6, 1.2, 1.2, 1],
    overig: [0.5, 1, 1.2, 1.3],
    arrest: [0.2, 1.4, 1.4, 1],
    instantie: [0.4, 1.2, 1.4, 1],
  };
/** Welk deel van een blok van zes uur dit voertuig rijdt. */
const deelVanBlok = (w: { uren?: [number, number] }, uur: number): number =>
  w.uren ? [0, 1, 2, 3, 4, 5].filter((n) => heeftDienst(w, uur + n)).length / 6 : 1;
/** Zoveel meldingen per uur als je voertuigen aankunnen. Een groter korps krijgt het dus vanzelf drukker. */
export function drukteVoor(
  l: { rol: Rol; type?: Uitvoering; uren?: [number, number] }[],
  x: Korps['drukte'],
): Belasting {
  const f = DRUK[x],
    per = [0, 6, 12, 18].map((uur) => perBlok(l, uur));
  return (Object.keys(per[0]) as (keyof (typeof per)[0])[]).flatMap((cat) =>
    [0, 6, 12, 18].map((uur, i) => ({
      cat,
      uur,
      aantal: per[i][cat] ? Math.max(1, Math.round(per[i][cat] * f * VORM[cat][i] * 6)) : 0,
    })),
  );
}
function perBlok(l: { rol: Rol; type?: Uitvoering; uren?: [number, number] }[], uur: number) {
  const som = (q: typeof l): number => q.reduce((a, w) => a + deelVanBlok(w, uur), 0),
    n = (...r: Rol[]): number => som(l.filter((w) => r.includes(w.rol) && !isLos(w)));
  return {
    am: n('AMB', 'RR') * 1.15,
    po: n('NH', 'VK', 'HG') * 1.1,
    br: n('TS') * 1.1,
    vervoer: n('ZA') * 1.5 + n('AMB') * 0.25,
    oms: n('TS') * 0.35,
    overig: 0.6 + som(l) * 0.05,
    arrest: n('NH', 'VK') * 0.35,
    instantie: 0.7 + som(l) * 0.05,
  };
}
const dichtst = <T extends { ll: LL }>(l: T[], ll: LL, n: number): T[] =>
  l
    .map((x) => ({ x, d: afstandM(x.ll, ll) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((q) => q.x);

/* ---------- Meldkamers erbij ---------- */
/** De meldkamers van een korps, de eerste voorop. */
export const meldkamersVan = (k: Korps): number[] => [k.mk, ...(k.extra ?? []).map((x) => x.mk)];
/** Alle veiligheidsregio's waar dit korps posten mag hebben. */
export const gebiedenVan = (k: Korps, nl: Nederland): number[] => meldkamersVan(k).flatMap((i) => nl.mk[i].regios);
const basesVan = (k: Korps): Korps['basis'][] => [k.basis, ...(k.extra ?? []).map((x) => x.basis)];
/** Het beheer kan dit voor iedereen openzetten, of voor één speler. */
export const magSamen = (k: Korps): boolean => gebiedRegels().samen || !!k.samen;
/** Hoeveel meldkamers een korps zelf kocht. Wat het kreeg, maakt de volgende niet duurder. */
const gekochtMk = (k: Korps): number => (k.extra ?? []).filter((x) => !x.gratis).length;
/** Waar een speler zijn dienst kan doen. Alles samen kan alleen als het beheer dat goedvindt. */
export const plekkenVoorDienst = (k: Korps): number[] =>
  k.extra?.length ? [...meldkamersVan(k), ...(magSamen(k) ? [SAMEN] : [])] : [k.mk];
/** Waar de volgende dienst is. */
export const werktIn = (k: Korps): number =>
  k.werkt !== undefined && plekkenVoorDienst(k).includes(k.werkt) ? k.werkt : k.mk;
/** De prijs van deze meldkamer, voor wie er al een paar bijkocht. */
export const mkPrijs = (k: Korps, mk: number, nu = Date.now()): number => {
  return k.gratis.mk ? 0 : kost(gebiedPrijs(gebiedRegels(), mk, gekochtMk(k)), nu);
};
/** Waarom een korps deze meldkamer niet kan kopen, los van het geld. Leeg als het mag. */
export function waaromNiet(k: Korps, mk: number): string {
  const g = gebiedRegels(),
    al = gekochtMk(k),
    nog = g.na - k.missies;
  if (!MKNAAM[mk]) return 'Kies een meldkamer.';
  if (meldkamersVan(k).includes(mk)) return 'Deze meldkamer is al van jou.';
  if (g.dicht.includes(mk)) return 'Deze meldkamer is niet te koop.';
  // Een gratis keuze van het beheer mag altijd, ook als kopen uit staat of te vroeg is.
  if (k.gratis.mk) return '';
  if (!g.aan) return 'Een meldkamer erbij kopen kan nu niet.';
  if (al >= g.max) return `Je mag hooguit ${g.max} ${g.max === 1 ? 'meldkamer' : 'meldkamers'} erbij kopen.`;
  if (nog > 0) return `Dit kan na nog ${nog} betaalde ${nog === 1 ? 'melding' : 'meldingen'}.`;
  return '';
}
const grootste = (nl: Nederland, mk: number): Nederland['plaats'][number] =>
  nl.plaats.filter((p) => nl.mk[mk].regios.includes(p.regio)).reduce((a, b) => (b.inwoners > a.inwoners ? b : a));
/** Zet een meldkamer bij het korps, met de posten die er gratis bij horen: de dichtstbijzijnde. */
function voegMkToe(k: Korps, nl: Nederland, mk: number, pl: Nederland['plaats'][number], gratis: boolean): void {
  const g = gebiedRegels(),
    nieuw = DIENSTEN.flatMap((d) =>
      dichtst(
        nl.post.filter((p) => p.soort === d && nl.mk[mk].regios.includes(p.regio) && !k.posten.includes(p.id)),
        pl.ll,
        g.posten[d],
      ),
    ).slice(0, Math.max(0, MAXPOSTEN - k.posten.length));
  k.posten.push(...nieuw.map((p) => p.id));
  k.extra = [
    ...(k.extra ?? []),
    { mk, basis: { naam: pl.naam, ll: pl.ll }, p: nieuw.length, ...(gratis ? { gratis: true as const } : {}) },
  ];
}
/** Alles samen, zonder gebieden waar niets klaarstaat. Anders komen daar meldingen waar niemand op tijd bij kan zijn. */
function bemandeGebieden(k: Korps, nl: Nederland): Korps {
  const klaar = new Set(inzetbaar(k).map((w) => w.post)),
    regioVan = (id: string): number => nl.opPost.get(id)!.regio,
    vast = k.posten.filter((id) => klaar.has(id) && nl.opPost.get(id)!.soort !== 'he'),
    alle: Gebied[] = [{ mk: k.mk, basis: k.basis, p: 0 }, ...(k.extra ?? [])],
    over = alle.filter((x) => vast.some((id) => nl.mk[x.mk].regios.includes(regioVan(id))));
  if (!over.length || over.length === alle.length) return k;
  const regios = over.flatMap((x) => nl.mk[x.mk].regios),
    posten = k.posten.filter((id) => nl.opPost.get(id)!.soort === 'he' || regios.includes(regioVan(id))),
    op = new Set(posten);
  return {
    ...k,
    mk: over[0].mk,
    basis: over[0].basis,
    extra: over.slice(1),
    posten,
    wagens: k.wagens.filter((w) => op.has(w.post)),
    mensen: k.mensen.filter((m) => op.has(m.post)),
  };
}
/**
 * Het deel van een korps dat in deze meldkamer werkt: zijn posten, voertuigen en mensen daar.
 * Een helikopter doet overal mee. Zonder extra meldkamer is dat het hele korps.
 */
export function korpsIn(k: Korps, nl: Nederland, mk = k.mk): Korps {
  if (!k.extra?.length) return k;
  if (mk === SAMEN) return bemandeGebieden(k, nl);
  const hier = k.extra.find((x) => x.mk === mk),
    basis = hier?.basis ?? k.basis,
    nr = hier ? mk : k.mk,
    regios = nl.mk[nr].regios,
    posten = k.posten.filter((id) => {
      const p = nl.opPost.get(id)!;
      return p.soort === 'he' || regios.includes(p.regio);
    }),
    op = new Set(posten);
  const deel: Korps = {
    ...k,
    mk: nr,
    basis,
    posten,
    wagens: k.wagens.filter((w) => op.has(w.post)),
    mensen: k.mensen.filter((m) => op.has(m.post)),
  };
  delete deel.extra;
  return deel;
}
const MAXPLAATSEN = 18;
/** Plaatsen waar je meldingen krijgt: rond elke post, de grootste eerst. Werk je overal tegelijk, dan om de beurt uit elk gebied. */
export function werkgebied(k: Korps, nl: Nederland): Nederland['plaats'] {
  const p = k.posten.map((id) => nl.opPost.get(id)!).filter((x) => gratisPost(x.soort)),
    bases = basesVan(k),
    per = meldkamersVan(k).map((mk) =>
      nl.plaats
        .filter(
          (x) =>
            nl.mk[mk].regios.includes(x.regio) &&
            (bases.some((b) => x.naam === b.naam && afstandM(x.ll, b.ll) < 500) ||
              p.some((q) => afstandM(q.ll, x.ll) < 7500)),
        )
        .sort((a, b) => b.inwoners - a.inwoners)
        .slice(0, MAXPLAATSEN),
    );
  return Array.from({ length: MAXPLAATSEN }, (_, i) => per.flatMap((l) => (l[i] ? [l[i]] : [])))
    .flat()
    .slice(0, MAXPLAATSEN);
}
const plekVanPost = (p: Post, k: Korps): Plek => ({
    id: p.id,
    straat: p.straat || p.plaats,
    plaats: p.plaats,
    ll: p.ll,
    soort: 'post',
    naam: p.naam,
    ...(p.soort === 'po' || p.soort === 'km' ? { politie: true as const } : {}),
    ...(p.soort === 'km' ? { kmar: true as const } : {}),
    ...(celBij(k, p.id) ? { cellen: celBij(k, p.id) } : {}),
  }),
  celPlek = (c: Gevangenis): Plek => ({
    id: c.id,
    straat: c.straat || c.plaats,
    plaats: c.plaats,
    ll: c.ll,
    soort: 'gevangenis',
    naam: c.naam,
  }),
  kanVan = (w: Wagen, ploeg: Mens[]): Vakles[] =>
    VAKLES.filter((s) => !(s === 'rij' && rechtuit(w)) && ploeg.some((m) => m.spec.includes(s))),
  /** De bakken waar deze ploeg tijdens de dienst uit kan kiezen. Leeg als er niets te kiezen is. */
  wisselbaar = (w: Wagen, ploeg: Mens[]): Bak[] => {
    const l = isHaakarm(w) && plus().HAWissel ? bakkenVan(w).filter((b) => b === w.type || !bakMist(w, b, ploeg)) : [];
    return l.some((b) => b !== w.type) ? l : [];
  },
  vastVan = (w: Wagen, nl: Nederland, ploeg: Mens[], vak?: Vak, bouw?: Bouwnut): Vast => ({
    id: w.id,
    rol: w.rol,
    ...(w.type ? { type: w.type } : {}),
    ...(w.hang ? { hang: w.hang } : {}),
    dienst: ROLDIENST[w.rol],
    naam: `${wagenNaam(w)} ${nl.opPost.get(w.post)!.plaats}`,
    thuis: w.post,
    uitruk: uitrukVan(w, ploeg),
    ...(ploeg.length > eisVan(w).bemand ? { extra: ploeg.length - eisVan(w).bemand } : {}),
    ...(kanVan(w, ploeg).length ? { kan: kanVan(w, ploeg) } : {}),
    ...(wisselbaar(w, ploeg).length ? { bakken: wisselbaar(w, ploeg) } : {}),
    ...(pechKans(w) ? { pech: pechKans(w) } : {}),
    ...(w.uren ? { uren: w.uren } : {}),
    ...(vak ? { vak } : {}),
    ...(bouw ? { bouw } : {}),
  });
/** De gevangenissen waar dit korps verdachten heen brengt: de twee dichtst bij de basis, en één bij elke extra basis. */
export const celVoor = (k: Korps, nl: Nederland): Gevangenis[] => [
  ...new Set([...dichtst(nl.cel, k.basis.ll, 2), ...(k.extra ?? []).flatMap((x) => dichtst(nl.cel, x.basis.ll, 1))]),
];
/** Dicht bij een kazerne telt ook een plek in de regio ernaast mee, in kilometers. */
const KMBIJ = 12;
/** Luchthavens, grenzen, havens en andere plekken waar de marechaussee van dit korps werkt. Zonder kazerne zijn er geen. */
/** Oevers en open water bij je eigen reddingsstations, en bij de stations die er het dichtst bij liggen. */
export function kustPlekken(k: Korps, nl: Nederland): Plek[] {
  const mijn = k.posten.map((id) => nl.opPost.get(id)!).filter((p) => p.soort === 'rd');
  if (!mijn.length) return [];
  const { rdVer, rdPlekken } = plus();
  return (['strand', 'zee'] as const).flatMap((a) =>
    KUSTPLEKKEN.filter((p) => p.aard === a)
      .map((p) => ({ p, d: Math.min(...mijn.map((x) => afstandM(x.ll, p.ll) / 1000)) }))
      .filter((x) => x.d <= rdVer)
      .sort((x, y) => x.d - y.d)
      .slice(0, rdPlekken)
      .map(({ p: { regio: _, ...p } }) => p),
  );
}
export function kmPlekken(k: Korps, nl: Nederland): Plek[] {
  const kaz = k.posten.map((id) => nl.opPost.get(id)!).filter((p) => p.soort === 'km');
  if (!kaz.length) return [];
  const { kmVer, kmPlekken: hooguit } = plus(),
    ver = (p: { ll: LL; regio: number }): number =>
      Math.min(
        ...kaz.map((x) => {
          const d = afstandM(x.ll, p.ll) / 1000;
          return d <= KMBIJ || nl.mk.some((m) => m.regios.includes(x.regio) && m.regios.includes(p.regio))
            ? d
            : Infinity;
        }),
      ),
    alle = KMARPLEKKEN.map((p, i) => ({ p, i, d: ver(p) }))
      .filter((x) => x.d <= kmVer)
      .sort((a, b) => a.d - b.d);
  return KMAARD.flatMap((a) =>
    alle
      .filter((x) => x.p.aard === a)
      .slice(0, hooguit)
      .map(({ p, i }): Plek => ({
        id: `kmp-${i}`,
        straat: p.naam,
        plaats: p.plaats,
        ll: p.ll,
        soort: 'adres',
        aard: p.aard,
      })),
  );
}
/** Eigen posten en gevangenissen die nog niet in de lopende meldkamer staan. */
export const nieuwePosten = (k: Korps, nl: Nederland, kamer: Kamer): Plek[] => {
  const mist = (id: string) => !kamer.plekken.some((p) => p.id === id);
  return [
    ...k.posten.filter(mist).map((id) => plekVanPost(nl.opPost.get(id)!, k)),
    ...celVoor(k, nl)
      .filter((c) => mist(c.id))
      .map(celPlek),
    ...kmPlekken(k, nl).filter((p) => mist(p.id)),
    ...kustPlekken(k, nl).filter((p) => mist(p.id)),
  ];
};
/** Voertuigen die er tijdens de dienst bij kwamen en genoeg mensen hebben. Wat al rijdt, houdt zijn bemanning. */
export function nieuweWagens(k: Korps, kamer: Kamer): Wagen[] {
  const rijdt = new Set(kamer.eenheden.map((e) => e.id));
  const nieuw = k.wagens.filter((w) => !rijdt.has(rijdtAls(k, w)));
  if (!nieuw.length) return [];
  const b = bemanning(k, new Set(k.wagens.filter((w) => !nieuw.includes(w)).map((w) => w.id)));
  return nieuw.filter((w) => b.get(w.id)?.mist === '');
}
export const inDienst = (l: Wagen[], nl: Nederland, k: Korps): Vast[] => {
  const b = bemanning(k);
  return l.map((w) => vastVan(w, nl, b.get(w.id)?.mensen ?? [], k.vak?.[w.post], bouwnut(k, w.post)));
};
/** De ziekenhuizen waar dit korps mee werkt: in de buurt van de basis en van elke post, met twee plekken om te herstellen. */
export function zorgVoor(k: Korps, nl: Nederland): Nederland['zorg'] {
  const mid = k.basis.ll,
    grond = k.posten.map((x) => nl.opPost.get(x)!).filter((p) => p.soort !== 'he');
  return [
    ...new Set([
      ...nl.zorg.filter((z) => k.partner?.includes(z.id)),
      ...(k.extra ?? []).flatMap((x) =>
        dichtst(
          nl.zorg.filter((z) => z.soort === 'zs' || z.soort === 'zu'),
          x.basis.ll,
          1,
        ),
      ),
      ...dichtst(
        nl.zorg.filter((z) => z.soort === 'zu'),
        mid,
        1,
      ),
      ...dichtst(
        nl.zorg.filter((z) => z.soort === 'zs' || z.soort === 'zu'),
        mid,
        4,
      ),
      ...grond.flatMap((p) =>
        dichtst(
          nl.zorg.filter((z) => z.soort === 'zs' || z.soort === 'zu'),
          p.ll,
          2,
        ),
      ),
      ...dichtst(
        nl.zorg.filter((z) => z.soort === 'zp'),
        mid,
        2,
      ),
      ...dichtst(
        nl.zorg.filter((z) => z.soort === 'rv'),
        mid,
        2,
      ),
    ]),
  ].slice(0, 16 + (k.extra?.length ?? 0) + (k.partner?.length ?? 0));
}
const isSpoed = (x: Zorgsoort): boolean => x === 'zs' || x === 'zu';
/** Waarom samenwerken met dit ziekenhuis niet kan, of een lege tekst. Het geld telt hier niet mee. */
export function partnerMist(k: Korps, nl: Nederland, id: string): string {
  const z = nl.zorg.find((x) => x.id === id);
  if (!z || !isSpoed(z.soort)) return 'Samenwerken kan alleen met een ziekenhuis met spoedeisende hulp.';
  if (!plus().partnerAan) return 'Samenwerken met een ziekenhuis kan nu niet.';
  if (k.partner?.includes(id)) return 'Je werkt al samen met dit ziekenhuis.';
  return zorgVoor(k, nl).includes(z) ? '' : 'Dit ziekenhuis ligt te ver weg. Jouw ambulances komen er niet.';
}
/** `mk` is de meldkamer van deze dienst, als het korps er meer heeft. `k` is dan al het deel dat daar werkt, zie `korpsIn()`. */
export function kamerVan(
  k: Korps,
  nl: Nederland,
  straten: Straat[],
  id: string,
  mk?: number,
): Kamer | { fout: string } {
  const rijdt = inzetbaar(k);
  if (!rijdt.length) return { fout: 'Geen enkel voertuig heeft genoeg mensen. Neem eerst personeel aan.' };
  if (straten.filter((s) => !s.aard).length < 8)
    return { fout: 'De straten in je gebied konden niet worden opgehaald. Probeer het zo nog eens.' };
  const posten = k.posten.map((x) => nl.opPost.get(x)!),
    grond = posten.filter((p) => p.soort !== 'he'),
    mid = k.basis.ll,
    zorg = zorgVoor(k, nl);
  const wegen = nl.weg.filter((w) => grond.some((p) => afstandM(p.ll, w.ll) < 9000)).slice(0, 14),
    plekken: Plek[] = [
      ...posten.map((p) => plekVanPost(p, k)),
      ...celVoor(k, nl).map(celPlek),
      ...zorg.map((z): Plek => ({
        id: z.id,
        straat: z.straat || z.plaats,
        plaats: z.plaats,
        ll: z.ll,
        soort: 'ziekenhuis',
        naam: z.naam,
        ...(k.partner?.includes(z.id) ? { partner: true as const } : {}),
      })),
      ...wegen.map((w, i): Plek => ({ id: `snel-${i}`, straat: w.weg, plaats: w.plaats, ll: w.ll, soort: 'adres' })),
      ...straten.map((s, i): Plek => ({
        id: `s${i}`,
        straat: s.straat,
        plaats: s.plaats,
        ll: s.ll,
        soort: 'adres',
        ...(s.aard ? { aard: s.aard } : s.nr ? { nrs: [s.nr] } : {}),
      })),
      ...kmPlekken(k, nl),
      ...kustPlekken(k, nl),
    ];
  const eenheden = inDienst(rijdt, nl, k),
    bedden: Bedden = {};
  for (const z of zorg)
    bedden[z.id] = Object.fromEntries(
      Object.entries(BED[z.soort] ?? { AFD: 10 }).map(([a, n]) => [
        a,
        Math.max(1, Math.round((n * plus().bedden) / 100)),
      ]),
    );
  return {
    id,
    naam: `Korps ${k.basis.naam}`,
    uitleg: '',
    midden: mid,
    plekken,
    eenheden,
    inzet: k.inzet ?? {},
    bedden,
    belasting: drukteVoor(rijdt, 'normaal'),
    opties: {},
    ...(droneKlaar(k) ? { drone: true as const } : {}),
    ...(k.nummers ? { snel: k.nummers } : {}),
    ...(k.rondes ? { rondes: k.rondes } : {}),
    ...(mk === undefined ? {} : { mk }),
  };
}
