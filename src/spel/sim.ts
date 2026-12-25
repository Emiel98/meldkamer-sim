import {
  adresTekst,
  CATS,
  catVan,
  celKan,
  JA,
  melding,
  MELDINGEN,
  soort,
  vul,
  VERS,
  vindMelding,
  WAREN,
  waarVan,
  wortel,
  WEETNIET,
  type Cat,
  type Inzet,
  type Melding,
  type Nodig,
  type SoortId,
  type Waar,
} from './meldingen';
import {
  DIENST,
  DIENSTEN,
  heeftDienst,
  LEIDING,
  ROLDIENST,
  ROLVRAAG,
  STATUS,
  vast,
  vloot,
  type Dienst,
  type Eenheid,
  type Rol,
  type Spraak,
  type Vast,
} from './eenheden';
import { afstandM, bureaus, plek, plekken, plekNaam, ziekenhuizen, type Plek } from './gebied';
import {
  BUITENVRAAG,
  herkenBuiten,
  herkenGewoon,
  herkenInfo,
  INFO,
  INFOS,
  isAf,
  OVER,
  WIL,
  type Buitenvraag,
  type Info,
} from './instantie';
import { kaal, keurSnel, mobiel, snelVan, STANDAARDSNEL, vastNummer, type Snel } from './nummers';
import { prioKost } from './regels';
import {
  duur as ritDuur,
  omleiden,
  opRit,
  rest as ritRest,
  RIJWIJZE,
  ritSec,
  schatRit,
  VERTREKT,
  wagensoort,
  type Prio,
  type Routes,
} from './route';
import { vraag, VRAGEN } from './vragen';
import { gewoonweg, GEWOONWEG, NIETBEGREPEN, NIETS, pastBij, vragenUit, zegtEenheid } from './praat';
import { gebruikEigen, keurLijst, metLopend, type EigenMelding } from './eigen';
import { keurEventNu, type EventNu } from './event';
import { korter, lesAf, lesTik, nieuweLes, type Les } from './les';
import {
  beginJacht,
  bijstand,
  burgerhulp,
  doelVan,
  doorrijden,
  extraDruk,
  gripOp,
  groei,
  jaagt,
  kanNu,
  keurWeer,
  leenWeg,
  rijMaal,
  schaalNaam,
  schaalOp,
  staak,
  stapJacht,
  stapOmgeving,
  SURVROLLEN,
  surveilleer,
  verzamel,
  waarschuw,
  type Jacht,
  type Weer,
} from './bijzonder';
import { keurGrens, type Grens } from './premium';
import { doeDrone, droneMaal, droneOordeel, droneSchat, stapDrone, type Drone } from './drone';
import {
  antwoordNu,
  antwVan,
  draaitVanzelf,
  feitVan,
  LASTIGKANS,
  straks as straksZegt,
  TWEEDE,
  type Lastigstand,
} from './lastig';
import { keurTaken, TAKEN, type Taak as Werk } from './taken';
import {
  kamerNu,
  drukteNaar,
  gebruik,
  keurInzet,
  OPTIES,
  perUur,
  STANDAARD,
  type Belasting,
  type Kamer,
  type Opties,
} from './kamer';
import { AFD, BEZET, EXTERN, externBij, GEVAREN, patientenBij, type Afd, type ExternId, type Patient } from './zorg';

/** Een echte gebeurtenis in de wereld. De speler ziet hem alleen via bellers en eenheden. */
export interface Zaak {
  id: string;
  m: string;
  w: number;
  begon: number;
  dubbelOp?: number;
  terugOp?: number;
  /** aantal keer opgehangen zonder hulp */ gemist: number;
  laterGemeld?: number;
  klaar?: boolean;
  /** hulp die pas ter plaatse bleek */ extra: Nodig[];
  extern: Partial<
    Record<
      ExternId,
      {
        gevraagd?: number;
        keer: number;
        gebeld?: number;
        komt?: number;
        er?: number;
        op?: boolean;
        /** wat je al hebt doorgegeven */ info?: Info[];
        /** je vroeg al of het sneller kan */ snel?: boolean;
        /** je zei dat ze niet hoeven te komen */ af?: boolean;
      }
    >
  >;
  /** eenheden die hun werk hebben gedaan en weer weg zijn */ geweest: string[];
  /** afgesproken ophaaltijd */ op?: number;
  fout?: string;
  /** gemaakt door een eenheid, als vervolg op dit incident */ vervolg?: string;
  /** eigen plek van een vervolg */ waar?: Waar;
  /** de verdachte die mee moet */ boef?: {
    wie: string;
    eenheid?: string;
    sinds?: number;
    weg?: number;
    over?: number;
  };
  /** instanties die hier niets mee konden */ mis?: ExternId[];
  /** groot incident: hoe groot het nu echt is, en sinds wanneer; en wanneer om NL-Alert of GRIP is gevraagd */ groot?: {
    fase: number;
    op: number;
    alert?: number;
    grip?: number;
  };
  burgernet?: { t: number; op: number; /** er was een signalement */ weet: boolean; uit?: 'tip' | 'niets' };
  aed?: { op: number; er?: boolean };
  /** de drone boven dit incident */ drone?: Drone;
  /** wat een lastige beller al deed */ lastig?: Lastigstand;
  /** hoe een achtervolging afliep */ jacht?: { hoe: 'gepakt' | 'crash' | 'weg' | 'gestaakt'; duur: number; n: number };
}
export interface Regel {
  id: number;
  w: 'j' | 'b' | 's';
  t: string;
}
export type Lijn = '112' | 'zorg' | 'politie' | 'oms' | 'uit';
export interface Gesprek {
  id: string;
  zaak: string;
  lijn: Lijn;
  soort: 'eerste' | 'dubbel' | 'terug' | 'terugbel' | 'extern';
  extern?: ExternId;
  /** eigen naam uit de snelkieslijst */ naam?: string;
  /** getypt in de chat, houdt geen lijn bezet */ chat?: boolean;
  /** wanneer de speler eigen tekst zei; het antwoord komt even later */ vraagOp?: number;
  begon: number;
  status: 'belt' | 'gesprek' | 'wacht' | 'klaar' | 'gemist';
  /** werkplek die het gesprek voert */ door?: string;
  /** sinds wanneer de beller in de wacht staat */ wachtOp?: number;
  opgenomen?: number;
  einde?: number;
  regels: Regel[];
  gevraagd: string[];
  bezig: boolean;
  incident?: string;
  /** wat al is ingevuld voordat er een incident is */ voor: Voor;
}
export interface Rijd {
  op?: number;
  naar?: string;
}
export type Voor = Partial<Pick<Incident, 'soort' | 'prio' | 'plek' | 'nr' | 'rit'>>;
export interface Notitie {
  t: number;
  wie: string;
  tekst: string;
}
export interface Run {
  t: number;
  op: number;
  wie: string;
  hoe: 'auto' | 'hand';
  goed: boolean;
  uit?: 'ok' | 'mis';
}
/** Eén alarmering van één eenheid. */
export interface Taak {
  id: string;
  alarm: number;
  eenheid: string;
  runs: Run[];
  weg?: boolean;
}
export interface Incident {
  id: string;
  zaak: string;
  gemaakt: number;
  door: string;
  soort?: SoortId;
  prio?: 1 | 2 | 3;
  plek?: string;
  nr?: string;
  rit?: Rijd;
  melder: string;
  gevaren: string[];
  kladblok: Notitie[];
  keuze: string[];
  eenheden: string[];
  alarm?: number;
  alarmPrio?: number;
  /** prioriteit toen de eerste eenheid aankwam: daarna telt een wijziging niet meer */ aankomstPrio?: Prio;
  alarmen: { nr: number; t: number; wie: string; eenheden: string[] }[];
  taken: Taak[];
  terplaatse: Record<string, number>;
  compleet?: number;
  klaarOp?: number;
  status: 'open' | 'afgehandeld' | 'gesloten';
  gesloten?: number;
  laatsteVraag?: number;
  /** aantal keer om hulp gevraagd */ keer?: number;
  /** eenheden gaan zonder de rest verder */ zonder?: boolean;
  overbodig: number;
  ingezet: string[];
  /** je gaf door wat de melder vertelde */ gebrieft?: boolean;
  /** gekozen maat: 1 middel, 2 groot, 3 zeer groot */ schaal?: number;
  grip?: number;
  /** wanneer het NL-Alert uitging */ alert?: number;
  /** plek waar brandweer en ambulance wachten tot het veilig is */ ugs?: string;
}
export interface Porto {
  id: string;
  eenheid: string;
  dienst: Dienst;
  van: 'e' | 'm';
  door?: string;
  t: number;
  tekst: string;
  /** wacht op antwoord van de centralist */ vraag: boolean;
  incident?: string;
  antwoord?: number;
  pat?: string;
  soort?: Spraak['soort'];
  x?: number;
  rol?: Rol[];
  extern?: string;
  /** eigen vraag die nog op antwoord wacht */ open?: boolean;
}
export interface Cijfer {
  zaak: string;
  titel: string;
  plaats: string;
  cijfer: number;
  verhaal: string;
  goed: string[];
  beter: string[];
  aanrij?: number;
  /** gekozen prioriteit, als die meetelt voor het salaris */ prio?: Prio;
}
export interface Bed {
  id: string;
  plek: string;
  afd: Afd;
  naam: string;
  van: number;
  tot: number;
  pat?: string;
}
export interface Logregel {
  id: number;
  t: number;
  wie: string;
  tekst: string;
  incident?: string;
  eenheid?: string;
}
export interface Instelling {
  duur: number;
  drukte: 'rustig' | 'normaal' | 'druk';
  /** begintijd in seconden na middernacht */ begin?: number;
  /** jjjj-mm-dd */ datum?: string;
  belasting?: Belasting;
  /** hoe snel meldingen komen: 1, 2, 4 of 8 */ vaart?: number;
  opties?: Partial<Opties>;
  kamer?: Kamer;
  /** bijzondere avond */ feest?: 'oudnieuw';
  /** leerdienst met uitleg */ les?: boolean;
  /** meldingen van het beheer */ eigen?: EigenMelding[];
  /** wat zonder premium niet kan */ grens?: Grens;
  /** er komen ook lastige meldingen */ lastig?: true;
}
export interface Werkplek {
  naam: string;
  rol: string;
  /** wat deze speler doet; leeg is alles */ taken?: Werk[];
  leider?: boolean;
}
export interface Spel {
  versie: 2;
  /** wie de dienst begon heeft het hoogste niveau, dus er komen lastige meldingen */ lastig?: true;
  /** meldingen die het beheer maakte of veranderde, zoals ze in deze dienst gelden */ eigen?: EigenMelding[];
  /** avond die het beheer plande */ event?: EventNu;
  /** wat in deze dienst niet kan, omdat wie hem begon geen premium heeft */ grens?: Grens;
  /** leerdienst: welke stappen klaar zijn */ les?: Les;
  /** bijzondere avond met eigen meldingen */ feest?: 'oudnieuw';
  /** wie dat het laatst aan- of uitzette */ feestDoor?: 'klok' | 'speler';
  /** het echte weer in het gebied */ weer?: Weer;
  jachten?: Jacht[];
  /** nummer van de dienst, voor het salaris */ nr?: string;
  /** deze dienst betaalt salaris */ loon?: boolean;
  /** acties van de beheerder die deze dienst al had */ acties?: string[];
  tijd: number;
  begin: number;
  datum: string;
  inst: Omit<Instelling, 'kamer'>;
  /** hoe snel nieuwe meldingen komen: 0 is geen, 1 gewoon, 8 acht keer zoveel. De klok loopt altijd gelijk met de echte tijd. */ vaart?: number;
  /** meldingen staan stil: vanaf wanneer ze vanzelf weer komen, en hoe snel dan */ stilTot?: number;
  naStil?: number;
  /** wie de pauze aanzette */ stilDoor?: string;
  /** gekozen drukte, leeg als de speler zelf schuift */ druk?: Instelling['drukte'];
  /** momenten waarop het spel dicht was: vanaf dan loopt de klok zoveel seconden voor op de speeltijd */ sprong?: [
    number,
    number,
  ][];
  zaad: number;
  volg: number;
  afgelopen?: boolean;
  kamer?: Kamer;
  opties: Opties;
  belasting: Belasting;
  gepland: number;
  recent: string[];
  zaken: Record<string, Zaak>;
  rooster: { t: number; m: string; w: number }[];
  gesprekken: Gesprek[];
  incidenten: Incident[];
  eenheden: Eenheid[];
  patienten: Patient[];
  bedden: Bed[];
  porto: Porto[];
  straks: Omit<Porto, 'id' | 'dienst'>[];
  kanaal: Record<Dienst, number>;
  cijfers: Cijfer[];
  log: Logregel[];
  actief: Record<string, string | undefined>;
  plekken: Record<string, Werkplek>;
}
/** Vaste vragen en opdrachten over de porto. */
export type Opdracht =
  | 'omkeren'
  | 'zien'
  | 'gewonden'
  | 'nodig'
  | 'duurt'
  | 'veilig'
  | 'verdachte'
  | 'info'
  | 'voorzichtig'
  | 'sitrep'
  | 'positie'
  | 'code'
  | 'arts'
  | 'volgrit'
  | 'post'
  | 'terugzet'
  | 'uit'
  | 'in';
export type Actie =
  | /** een eenheid die nog bezig is, krijgt alvast zijn volgende melding; nog een keer haalt hem eraf */ {
      d: 'hierna';
      incident: string;
      eenheid: string;
    }
  | /** deze voertuigen zijn nagekeken en vallen niet meer stil */ { d: 'heel'; ids: string[] }
  | /** een voertuig krijgt een andere post; staat het stil, dan rijdt het er meteen heen */ {
      d: 'stal';
      id: string;
      post: string;
      naam: string;
    }
  | /** nieuwe meldingen op pauze of weer aan; dat mag iedereen die meespeelt */ {
      d: 'stil';
      aan: boolean;
      duur?: number;
    }
  | /** de dienst gaat door: zoveel seconden erbij, of 0 voor zonder einde */ { d: 'langer'; x: number }
  | { d: 'vaart'; x: number; /** bij 0: na zoveel seconden vanzelf weer meldingen */ duur?: number }
  | /** nieuwe voertuigen en posten tijdens de dienst */ {
      d: 'erbij';
      eenheden: Vast[];
      plekken: Plek[];
      b?: Belasting;
      /** het korps heeft nu een eigen drone */ drone?: true;
    }
  | { d: 'neemop'; id: string }
  | { d: 'ophangen' }
  | { d: 'vraag'; id: string }
  | { d: 'zeg'; tekst: string }
  | { d: 'voor'; veld: Voor }
  | { d: 'maak' }
  | { d: 'koppel'; incident: string }
  | { d: 'kies'; incident: string }
  | { d: 'form'; incident: string; veld: Voor }
  | { d: 'gevaar'; incident: string; wat: string }
  | { d: 'notitie'; incident: string; tekst: string }
  | { d: 'keuze'; incident: string; eenheid: string }
  | { d: 'voorstel'; incident: string; rol?: Rol[] }
  | { d: 'leeg'; incident: string }
  | { d: 'alarmeer'; incident: string }
  | { d: 'opnieuw'; incident: string; eenheid: string }
  | { d: 'terugroep'; incident: string; eenheid: string }
  | { d: 'sluit'; incident: string }
  | { d: 'kom'; eenheid: string }
  | { d: 'porto'; id: string; /** in plaats van Begrepen */ zeg?: 'goed' | 'hoogte' }
  | { d: 'opdracht'; eenheid: string; wat: Opdracht }
  | { d: 'vrijuit'; eenheid: string; tekst: string }
  | { d: 'voorpost'; eenheid: string; plek: string }
  | { d: 'bestemming'; pat: string; plek: string; afd?: Afd; toch?: boolean }
  | { d: 'bedweg'; bed: string }
  | { d: 'bel'; wie: ExternId; incident: string; /** sneltoets, voor de eigen naam */ toets?: number }
  | /** nieuwe snelkieslijst van het korps */ { d: 'snel'; lijst: Snel[] | null }
  | /** nieuwe inzetvoorstellen van het korps */ { d: 'inzet'; lijst: Inzet | null }
  | { d: 'geefdoor'; /** leeg: alles wat zij willen weten */ wat?: Info }
  | { d: 'vraagbuiten'; wat: Buitenvraag }
  | { d: 'chat'; wie: ExternId; incident: string; wat?: Info; vraag?: Buitenvraag; tekst?: string }
  | /** over een incident, of een beller uit de lijst met gesprekken */ {
      d: 'terugbel';
      incident?: string;
      gesprek?: string;
    }
  | { d: 'schaal'; incident: string; x: number }
  | { d: 'grip'; incident: string; x: number }
  | { d: 'waarschuw'; incident: string; soort: 'burgernet' | 'nl' }
  | { d: 'aed'; incident: string }
  | /** meekijken met de drone, rondvliegen, of doorgeven wat je ziet */ {
      d: 'drone';
      incident: string;
      wat: 'kijk' | 'vlieg' | 'meld' | 'stuk';
      x?: string;
    }
  | { d: 'ugs'; incident: string; aan: boolean }
  | { d: 'staak'; incident: string }
  | /** eenheid lenen van een ander korps */ { d: 'bijstand'; incident: string; rol: Rol; van?: string }
  | /** rondjes rijden in de buurt van waar hij nu is; `po` is alle politie */ {
      d: 'surveilleer';
      eenheid: string;
      aan: boolean;
    }
  | { d: 'weer'; w: Weer | null }
  | { d: 'feest'; aan: boolean; /** oudejaarsavond begon of eindigde */ vanzelf?: boolean }
  | { d: 'belasting'; b: Belasting; druk?: Instelling['drukte'] }
  | { d: 'optie'; o: Partial<Opties> }
  | { d: 'werkplek'; wie: string; plek?: Werkplek }
  | { d: 'extra'; m: string; w: number }
  | /** in de leerdienst: deze uitleg is gelezen, of verder zonder uitleg */ { d: 'les'; stap: string }
  | { d: 'lesdoor' }
  | /** nieuwe lijst met meldingen van het beheer */ { d: 'eigen'; l: EigenMelding[] }
  | { d: 'grens'; g: Grens | null }
  | /** lastige meldingen aan of uit */ { d: 'lastig'; aan: boolean }
  | /** een geplande avond begint of stopt */ { d: 'event'; e: EventNu | null }
  | { d: 'stop' };

export const START = 20 * 3600 + 30 * 60;
/** Zoveel keer het gewone aantal meldingen. Overal in het spel dezelfde keuze. */
export const VAART = [1, 2, 4, 8];
/** Een dienst die doorgaat tot de speler hem beëindigt. */
export const EINDELOOS = 1e8;
/** De laatste vier minuten van een dienst komen er geen nieuwe meldingen meer. */
export const looptAf = (s: Spel): boolean => s.tijd >= s.inst.duur - 240;
const twee = (n: number): string => String(n).padStart(2, '0');
/** Speeltijd naar seconden na middernacht van de eerste dag. Was het spel een tijd dicht, dan sloeg de klok die tijd over. */
const opKlok = (s: Spel, t: number): number =>
  s.begin + t + (s.sprong ?? []).reduce((a, [van, erbij]) => a + (t >= van ? erbij : 0), 0);
export const klok = (s: Spel, t = s.tijd, sec = true): string => {
  const x = ((Math.floor(opKlok(s, t)) % 86400) + 86400) % 86400;
  return `${twee(Math.floor(x / 3600))}:${twee(Math.floor(x / 60) % 60)}${sec ? `:${twee(x % 60)}` : ''}`;
};
export const uurNu = (s: Spel, t = s.tijd): number => (((opKlok(s, t) / 3600) % 24) + 24) % 24;
export const dagNu = (s: Spel, t = s.tijd): Date => new Date(Date.parse(`${s.datum}T00:00:00Z`) + opKlok(s, t) * 1000);
/** Zet de klok gelijk met de echte tijd, in seconden na middernacht. Kleine verschillen blijven staan. */
export function zetKlok(s: Spel, echt: number): void {
  const nu = ((opKlok(s, s.tijd) % 86400) + 86400) % 86400,
    d = ((echt - nu + 129600) % 86400) - 43200;
  if (Math.abs(d) >= 3)
    s.sprong = [...(s.sprong ?? []), [s.tijd, d < -3600 ? d + 86400 : d] as [number, number]].slice(-60);
}
const groet = (s: Spel): string => {
  const u = uurNu(s);
  return u < 6 ? 'Goedenacht' : u < 12 ? 'Goedemorgen' : u < 18 ? 'Goedemiddag' : 'Goedenavond';
};
export const kans = (s: Spel): number => {
  s.zaad = (Math.imul(s.zaad, 1103515245) + 12345) & 0x7fffffff;
  return s.zaad / 0x7fffffff;
};
export const tussen = (s: Spel, a: number, b: number): number => a + kans(s) * (b - a);
const id = (s: Spel, v: string): string => `${v}${++s.volg}`;
export const EERST = '1';
const logt = (s: Spel, wie: string, tekst: string, x: { incident?: string; eenheid?: string } = {}): void => {
  s.log.push({ id: ++s.volg, t: s.tijd, wie, tekst, ...x });
  if (s.log.length > 400) s.log.splice(0, s.log.length - 400);
};
/** Kan de speler hier nog op antwoorden? Alleen op het laatste bericht van die eenheid. */
export const magAntwoord = (x: Spel, p: Porto): boolean =>
  p.van === 'e' &&
  !p.vraag &&
  p.antwoord === undefined &&
  x.tijd - p.t < 900 &&
  !x.porto.some((q) => q.eenheid === p.eenheid && q.van === 'e' && q.t > p.t);
export const wieNr = (wie: string): string => wie.padStart(2, '0');

/** Overzichtelijke meldingen om een dienst mee te beginnen, van alle drie de diensten. */
export const BEGIN = ['valtrap', 'winkeldief', 'container', 'kat', 'burenruzie', 'vermist'];
export function nieuwSpel(inst: Instelling, zaad: number): Spel {
  const { kamer, les, eigen, grens: g, ...rest } = inst,
    grens = keurGrens(g),
    k = kamer ?? STANDAARD;
  gebruik(kamer);
  gebruikEigen(les ? undefined : eigen);
  const vandaag = new Date(),
    s: Spel = {
      versie: 2,
      tijd: 0,
      begin: inst.begin ?? START,
      datum: inst.datum ?? `${vandaag.getFullYear()}-${twee(vandaag.getMonth() + 1)}-${twee(vandaag.getDate())}`,
      inst: rest,
      vaart: Math.min(VAART.includes(inst.vaart ?? 1) ? (inst.vaart ?? 1) : 1, grens?.max ?? 8),
      ...(grens ? { grens } : {}),
      ...(inst.lastig && !les ? { lastig: true as const } : {}),
      ...(inst.belasting ? {} : { druk: inst.drukte }),
      zaad: zaad & 0x7fffffff || 1,
      volg: 1000,
      ...(kamer ? { kamer } : {}),
      ...(eigen?.length && !les ? { eigen } : {}),
      ...(inst.feest === 'oudnieuw' ? { feest: inst.feest } : {}),
      opties: { ...OPTIES, ...k.opties, ...inst.opties },
      belasting: inst.belasting ?? (kamer ? kamer.belasting : drukteNaar(inst.drukte)),
      gepland: 0,
      recent: [],
      zaken: {},
      rooster: [],
      gesprekken: [],
      incidenten: [],
      patienten: [],
      bedden: [],
      porto: [],
      straks: [],
      kanaal: { po: 0, br: 0, am: 0 },
      cijfers: [],
      log: [],
      actief: {},
      plekken: { [EERST]: { naam: '', rol: 'Alles' } },
      eenheden: [],
    };
  for (const v of vloot())
    s.eenheden.push({
      id: v.id,
      status: heeftDienst(v, uurNu(s)) ? rust(v) : 'BD',
      ll: plek(v.thuis).ll,
      hoek: 0,
      plek: v.thuis,
    });
  if (s.opties.vol) {
    const deel = uurNu(s) > 7 && uurNu(s) < 20 ? 0.62 : 0.45;
    for (const z of ziekenhuizen())
      for (const [a, n] of Object.entries(k.bedden[z.id] ?? {}) as [Afd, number][])
        for (let j = 0; j < n; j++)
          if (kans(s) < deel)
            s.bedden.push({
              id: id(s, 'b'),
              plek: z.id,
              afd: a,
              naam: 'Eigen patiënt',
              van: 0,
              tot: tussen(s, 900, a === 'AFD' ? 40000 : 11000),
            });
  }
  if (les) {
    s.les = nieuweLes();
    s.vaart = 0;
    Object.assign(s.opties, {
      spraak: true,
      pager: false,
      uitmelden: false,
      meldt: 100,
      weer: false,
      zorg: 'samen',
      rijtijd: 70,
    });
    s.gepland = s.inst.duur;
    return s;
  }
  // De eerste melding is rustig, zodat je kunt wennen.
  const eerst = BEGIN.filter((m) => !melding(m).uit && past(melding(m)));
  if (eerst.length) zetKlaar(s, melding(eerst[Math.floor(kans(s) * eerst.length)]), 6);
  plan(s, 150);
  return s;
}
const rust = (v: Vast): Eenheid['status'] => (v.dienst === 'po' ? 'VR' : 'OP');
/** Alleen wat deze meldkamer kan sturen, telt als nodig. */
export const kanRol = (l: Rol[]): boolean => vloot().some((v) => l.includes(v.rol));
/** Is er in dit gebied een plek voor deze melding? */
export const heeftPlek = (m: Melding): boolean =>
  (m.terrein !== 'snelweg' || plekken().some((p) => /^[AN]\d/.test(p.straat))) &&
  (!m.rit || !!m.cel || ziekenhuizen().length > 1) &&
  celKan(m) &&
  (!m.jacht || kanRol(JAAGT));
/** Een melding komt vanzelf alleen als je de eerste inzet helemaal zelf kunt sturen. Het beheer mag hem ook geven als dat niet kan. */
export const past = (m: Melding): boolean =>
  !tekort(
    m.nodig,
    vloot().map((v) => v.rol),
  ).length && heeftPlek(m);

/** Zoveel meldingen van deze soort komen er nu ongeveer per uur, met de gekozen snelheid erbij. */
export const perUurNu = (s: Spel, cat: Cat): number =>
  looptAf(s)
    ? 0
    : perUur(s.belasting, cat, uurNu(s)) *
      extraDruk(s, cat) *
      (s.vaart ?? 1) *
      ([0, 6].includes(dagNu(s).getUTCDay()) ? s.opties.weekend / 100 : 1);
/** De snelheid die bij een andere verdeling minstens zoveel meldingen geeft als de speler nu had ingesteld. */
export function zelfdeTempo(s: Spel, b: Belasting): number {
  const som = (x: Belasting) => CATS.reduce((n, c) => n + perUur(x, c, uurNu(s)), 0),
    wil = som(s.belasting) * (s.vaart || s.naStil || 1),
    kan = som(b);
  return VAART.find((x) => x * kan >= wil * 0.95) ?? VAART[VAART.length - 1];
}
/** Vult het rooster tot een uur vooruit, volgens de ingestelde drukte. */
function plan(s: Spel, vanaf = s.gepland): void {
  const eind = Math.min(s.inst.duur - 240, s.tijd + 3600),
    weekend = [0, 6].includes(dagNu(s).getUTCDay()) ? s.opties.weekend / 100 : 1;
  if (vanaf >= eind) {
    s.gepland = Math.max(s.gepland, vanaf);
    return;
  }
  for (const cat of CATS) {
    const n =
        perUur(s.belasting, cat, uurNu(s, vanaf)) *
        extraDruk(s, cat, vanaf) *
        weekend *
        (s.vaart ?? 1) *
        ((eind - vanaf) / 3600),
      heel = Math.floor(n) + (kans(s) < n % 1 ? 1 : 0);
    for (let i = 0; i < heel; i++) kies(s, cat, tussen(s, vanaf, eind));
  }
  s.gepland = eind;
  s.rooster.sort((a, b) => a.t - b.t);
}
/** Na een andere drukte of snelheid: wat nog niet belde vervalt, en er komt een nieuw rooster. */
function opnieuwPlannen(s: Spel): void {
  s.rooster = s.rooster.filter((x) => x.t <= s.tijd + 1);
  s.gepland = s.tijd;
  plan(s, s.tijd + 20);
}
function kies(s: Spel, cat: Cat, t: number): void {
  if (cat === 'po' && kans(s) < 0.08 && vloot().filter((v) => JAAGT.includes(v.rol)).length > 2) {
    s.rooster.push({ t, m: 'achtervolging', w: 0 });
    return;
  }
  if (s.lastig && kans(s) < LASTIGKANS) {
    const l = MELDINGEN.filter((m) => m.lastig && !m.uit && catVan(m) === cat && past(m) && !s.recent.includes(m.id));
    if (l.length) {
      zetKlaar(s, l[Math.floor(kans(s) * l.length)], t);
      return;
    }
  }
  // Op een bijzondere avond of bij slecht weer komen de meldingen die daarbij horen het vaakst.
  let pot = MELDINGEN.filter((m) => catVan(m) === cat && past(m) && kanNu(s, m));
  const nu = pot.filter((m) => m.feest),
    weer = pot.filter((m) => m.weer);
  if (nu.length && kans(s) < 0.6) pot = nu;
  else if (weer.length && kans(s) < 0.4) pot = weer;
  if (!pot.length) return;
  const vers = pot.filter((m) => !s.recent.includes(m.id)),
    lijst = vers.length ? vers : pot;
  zetKlaar(s, lijst[Math.floor(kans(s) * lijst.length)], t);
}
const JAAGT: Rol[] = ['NH', 'VK'];
/** Kiest een nummer waarvan het adres deze dienst nog niet is geweest. Is alles geweest, dan het adres dat het langst geleden is. `plaats` houdt hem in dezelfde stad of hetzelfde dorp. */
export function verseWaar(s: Spel, m: Melding, plaats?: string): number {
  const was = new Map(
    [
      ...Object.values(s.zaken).map((z) => z.waar ?? waarVan(melding(z.m), z.w)),
      ...s.rooster.map((x) => waarVan(melding(x.m), x.w)),
    ].map((w, i) => [w.plek, i]),
  );
  let beste = VERS,
    oud = Infinity;
  for (let i = 0; i < 90 && oud >= 0; i++) {
    const w = VERS + Math.floor(kans(s) * (WAREN - VERS)),
      p = waarVan(m, w).plek,
      op = was.get(p) ?? -1;
    if (op < oud && (!plaats || plek(p).plaats === plaats)) {
      beste = w;
      oud = op;
    }
  }
  return beste;
}
function zetKlaar(s: Spel, m: Melding, t: number): void {
  const w = verseWaar(s, m);
  s.rooster.push({ t, m: m.id, w });
  s.recent.push(m.id);
  if (s.recent.length > 14) s.recent.shift();
}

export const zaakVan = (s: Spel, zid: string): { z: Zaak; m: Melding; w: Waar } => {
  const z = s.zaken[zid],
    m = melding(z.m);
  return { z, m, w: z.waar ?? waarVan(m, z.w) };
};
export const gesprekNu = (s: Spel, wie = EERST): Gesprek | undefined =>
  s.gesprekken.find((g) => g.status === 'gesprek' && !g.chat && (g.door ?? EERST) === wie);
export const incidentNu = (s: Spel, wie = EERST): Incident | undefined => {
  const a = s.actief[wie];
  return a ? s.incidenten.find((i) => i.id === a) : undefined;
};
/** Wat deze speler doet. Wat niemand doet, komt bij de leider, zodat er nooit iets blijft liggen. */
export const takenVan = (s: Spel, wie = EERST): Werk[] => {
  const p = s.plekken[wie],
    eigen = p?.taken ?? TAKEN;
  if (!p?.leider || eigen.length === TAKEN.length) return eigen;
  const bezet = new Set(Object.values(s.plekken).flatMap((x) => x.taken ?? TAKEN));
  return TAKEN.filter((t) => eigen.includes(t) || !bezet.has(t));
};
/** De namen van wie dit doet. */
export const wieDoet = (s: Spel, t: Werk): string[] =>
  Object.entries(s.plekken)
    .filter(([k]) => takenVan(s, k).includes(t))
    .map(([, p]) => p.naam || 'Collega');
/** Een vraag om een ander voertuig is ook voor wie dat voertuig stuurt. */
export const portoVoor = (p: Pick<Porto, 'dienst' | 'rol' | 'soort'>, t: Werk[]): boolean =>
  t.includes(p.dienst) || (!!p.rol && t.includes(ROLDIENST[p.rol[0]]));
export const eenheid = (s: Spel, eid: string): Eenheid => s.eenheden.find((e) => e.id === eid)!;
export const beller = (s: Spel, g: Gesprek): { naam: string; stem: 'v' | 'm' } => {
  if (g.extern) return { naam: g.naam ?? EXTERN[g.extern].naam, stem: 'v' };
  const { m, w } = zaakVan(s, g.zaak);
  return g.soort === 'dubbel' && m.dubbel ? m.dubbel : { naam: w.naam, stem: w.stem ?? m.stem };
};
/** Waar de telefoon ongeveer is. */
export const gebied = (s: Spel, g: Gesprek): string => {
  if (g.extern) return g.naam ?? EXTERN[g.extern].naam;
  const { m, w } = zaakVan(s, g.zaak);
  return m.terrein === 'snelweg'
    ? `${w.detail} bij ${plek(w.plek).plaats}`
    : m.lijn === 'oms'
      ? `${w.detail}, ${plek(w.plek).plaats}`
      : plek(w.plek).plaats;
};
/** Het nummer waarmee iemand belt, of dat jij belt. Een instantie en iemand binnen belt vaak met een vaste lijn. */
export function nummerVan(s: Spel, g: Gesprek): string {
  if (g.extern) {
    const l = snelVan(s.kamer);
    return (
      l.find((x) => x.wie === g.extern && x.naam === g.naam) ??
      l.find((x) => x.wie === g.extern) ??
      STANDAARDSNEL.find((x) => x.wie === g.extern)!
    ).nr;
  }
  const { m, w } = zaakVan(s, g.zaak),
    wie = `${g.zaak}${beller(s, g).naam}${w.plek}`,
    p = plek(w.plek);
  return g.lijn === 'zorg' || g.lijn === 'politie' || m.lijn
    ? vastNummer(`${m.lijn}${p.id}`, p.ll)
    : m.terrein === 'snelweg' || p.aard || [...wie].reduce((a, c) => a + c.charCodeAt(0), 0) % 4
      ? mobiel(wie)
      : vastNummer(wie, p.ll);
}
/** Wie hoort er bij een ingetoetst nummer of een sneltoets? */
export function zoekNummer(s: Spel, t: string): { snel?: Snel; gesprek?: Gesprek } | null {
  const k = kaal(t);
  if (!k) return null;
  const l = snelVan(s.kamer),
    kort = k.length <= 2 ? l.find((x) => x.toets === Number(k)) : undefined;
  if (kort) return { snel: kort };
  const vol = l.find((x) => kaal(x.nr) === k);
  if (vol) return { snel: vol };
  const g = s.gesprekken.findLast((x) => !x.extern && kaal(nummerVan(s, x)) === k);
  return g ? { gesprek: g } : null;
}
const RUSTIG = (g: Gesprek): boolean => g.lijn === 'zorg' || g.lijn === 'politie';
/** Zoveel seconden hoor je de telefoon. Daarna blijft de beller stil in de wachtrij staan. */
export const RINKEL = 5;
export const rinkelt = (s: Spel): boolean => s.gesprekken.some((g) => g.status === 'belt' && s.tijd - g.begon < RINKEL);
/** Gesprekken die een ander nu voert. */
export const vanAnder = (s: Spel, wie: string): Gesprek[] =>
  s.gesprekken.filter((g) => g.status === 'gesprek' && !g.chat && (g.door ?? EERST) !== wie);
/** Volgorde waarin je opneemt: 112 en brandmelders eerst, daarna de zorglijn, en dan wie het langst wacht. */
export const wachtrij = (s: Spel): Gesprek[] =>
  s.gesprekken
    .filter((g) => g.status === 'belt')
    .sort((a, b) => Number(RUSTIG(a)) - Number(RUSTIG(b)) || a.begon - b.begon);
export const noteer = (s: Spel, i: Incident, wie: string, tekst: string): void => {
  if (!i.kladblok.some((n) => n.tekst === tekst && wie !== 'SYS' && n.wie === wie))
    i.kladblok.push({ t: s.tijd, wie, tekst });
  logt(s, wie, tekst, { incident: i.id });
};
const zegt = (s: Spel, g: Gesprek, w: Regel['w'], t: string): void => {
  g.regels.push({ id: ++s.volg, w, t });
};

/* ---------- Porto ---------- */
type Zeg = Partial<Pick<Spraak, 'vraag' | 'incident' | 'urgent' | 'pat' | 'soort' | 'x' | 'rol' | 'extern'>> & {
  /** een kort antwoord, waar je niets op hoeft te zeggen */ af?: boolean;
};
/** Een eenheid wil iets melden. Met spraakaanvragen wacht hij tot je hem oproept. */
export function praat(s: Spel, e: Eenheid, tekst: string, x: Zeg = {}): void {
  if (!x.vraag && !x.urgent && s.opties.meldt < 100 && kans(s) * 100 > s.opties.meldt) return;
  if (e.sa?.some((q) => q.tekst === tekst)) return;
  const q: Spraak = { t: s.tijd, urgent: false, vraag: false, ...x, tekst };
  if (s.opties.spraak) {
    (e.sa ??= []).push(q);
    logt(s, e.id, x.urgent ? 'Spraakaanvraag, dringend' : 'Spraakaanvraag', { eenheid: e.id, incident: x.incident });
  } else zend(s, e, q);
}
/** Op een kanaal praat er maar één tegelijk, dus berichten wachten op elkaar. */
export function zend(s: Spel, e: Eenheid, q: Zeg & { tekst: string }, na = 0): void {
  const d = vast(e.id).dienst,
    t = s.opties.spraak || na ? Math.max(s.tijd + na, s.kanaal[d]) : s.tijd;
  s.kanaal[d] = t + 2.5;
  s.straks.push({
    eenheid: e.id,
    van: 'e',
    t,
    tekst: q.tekst,
    vraag: !!q.vraag,
    incident: q.incident ?? e.incident,
    pat: q.pat,
    soort: q.soort,
    ...(q.x ? { x: q.x } : {}),
    rol: q.rol,
    extern: q.extern,
    ...(q.af ? { antwoord: t } : {}),
  });
}
export const roep = (s: Spel, e: Eenheid, wie: string, tekst: string): void => {
  s.porto.push({
    id: id(s, 'p'),
    eenheid: e.id,
    dienst: vast(e.id).dienst,
    van: 'm',
    door: wie,
    t: s.tijd,
    tekst,
    vraag: false,
    incident: e.incident,
  });
  logt(s, wieNr(wie), `${e.id}: ${tekst}`, { eenheid: e.id, incident: e.incident });
};
function bezorg(s: Spel): void {
  const klaar = s.straks.filter((p) => p.t <= s.tijd);
  if (!klaar.length) return;
  s.straks = s.straks.filter((p) => p.t > s.tijd);
  for (const p of klaar) {
    s.porto.push({ ...p, id: id(s, 'p'), dienst: vast(p.eenheid).dienst });
    const i = s.incidenten.find((x) => x.id === p.incident);
    if (i) noteer(s, i, p.eenheid, p.tekst);
    else logt(s, p.eenheid, p.tekst, { eenheid: p.eenheid });
  }
  if (s.porto.length > 90) s.porto.splice(0, s.porto.length - 90);
}

/* ---------- Eenheden kiezen ---------- */
export const vrij = (e: Eenheid): boolean => ['VR', 'OP', 'TR', 'SB'].includes(e.status);
const mag = (s: Spel, e: Eenheid): boolean =>
  vrij(e) ||
  (s.opties.azMee && e.status === 'AZ') ||
  (s.opties.buitenMee && e.status === 'BD' && !vast(e.id).weg && !e.stuk);
/** Geschatte tijd tot aankomst, inclusief uitrukken. Met een echte route als die er is, en bij de gekozen prioriteit. */
export function schatting(e: Eenheid, naar: string, r?: Routes, prio: Prio = 1, rijtijd = 100): number {
  const v = vast(e.id),
    op = (e.status === 'OP' || e.status === 'BD' ? v.uitruk : 10) * VERTREKT[prio],
    ll = plek(naar).ll;
  if (v.rol === 'MMT') return op + afstandM(e.ll, ll) / 61;
  const rt = r && !e.rit && e.plek !== naar ? r(e.plek, naar) : null;
  const w = { prio, soort: wagensoort(v.rol) };
  return op + (rt ? ritSec(rt, w) : schatRit(e.ll, ll, w)) * (rijtijd / 100);
}
export interface Keus {
  rol: Rol;
  eenheid?: string;
  tijd?: number;
  uitruk?: number;
  echt?: boolean;
  anders: { id: string; tijd: number }[];
}
/** Heb je een soort voertuig niet, of is er geen vrij, dan doet een ander het ook. */
const VERVANGT: Partial<Record<Rol, Rol>> = { ZA: 'AMB', RR: 'AMB', VK: 'NH', HG: 'NH' };
/** Het voorstel, met uitleg per regel: wie, hoe snel, en wie de volgende keuze was. */
export function uitleg(s: Spel, i: Incident, r?: Routes, rollen?: Rol[]): Keus[] {
  if ((!i.soort && !rollen) || !i.plek) return [];
  const uit: Keus[] = [],
    waar = i.plek,
    op = new Set<string>(),
    pr = i.prio ?? 2;
  const lijst: [Rol, number][] = rollen ? [[rollen[0], 1]] : soort(i.soort!).inzet;
  for (const [eigen, n] of lijst) {
    const kan = (x: Rol): boolean => s.eenheden.some((e) => vast(e.id).rol === x && mag(s, e) && !op.has(e.id)),
      ander = VERVANGT[eigen],
      rol = !rollen && ander && !kan(eigen) && kan(ander) ? ander : eigen;
    if (!rollen && !kanRol([rol])) continue;
    const over = rollen ? 1 : n - i.eenheden.filter((x) => vast(x).rol === rol).length;
    const goed = (x: Vast) => (rollen ? rollen.includes(x.rol) : x.rol === rol),
      kand = s.eenheden
        .filter((x) => mag(s, x) && goed(vast(x.id)) && !op.has(x.id))
        .map((x) => ({ x, grof: schatting(x, waar, undefined, pr, rijMaal(s) * 100) }))
        .sort((a, b) => a.grof - b.grof)
        .slice(0, 6)
        .map(({ x }) => ({
          id: x.id,
          tijd: schatting(x, waar, r, pr, rijMaal(s) * 100),
          echt: !!r && !x.rit && !!r(x.plek, waar),
          uitruk: (x.status === 'OP' || x.status === 'BD' ? vast(x.id).uitruk : 10) * VERTREKT[pr],
        }))
        .sort((a, b) => a.tijd - b.tijd);
    for (let k = 0; k < over; k++) {
      const c = kand[k];
      if (c) op.add(c.id);
      uit.push({
        rol,
        eenheid: c?.id,
        tijd: c?.tijd,
        uitruk: c?.uitruk,
        echt: c?.echt,
        anders: kand.slice(over, over + 3).map(({ id: q, tijd }) => ({ id: q, tijd })),
      });
    }
  }
  return uit;
}
export const voorstel = (s: Spel, i: Incident, r?: Routes, rollen?: Rol[]): string[] =>
  uitleg(s, i, r, rollen).flatMap((x) => (x.eenheid ? [x.eenheid] : []));

/** Hoeveel van wat nodig is, er nog niet is. */
export function tekort(nodig: Nodig[], rollen: Rol[]): Nodig[] {
  const over = [...rollen],
    uit: Nodig[] = [];
  for (const x of [...nodig].sort((a, b) => a.rol.length - b.rol.length)) {
    let k = x.n;
    for (const rol of x.rol)
      while (k > 0) {
        const j = over.indexOf(rol);
        if (j < 0) break;
        over.splice(j, 1);
        k--;
      }
    if (k > 0) uit.push({ rol: x.rol, n: k });
  }
  return uit;
}
/** Meer van hetzelfde telt niet dubbel: het hoogste aantal per soort telt. */
const samen = (l: Nodig[]): Nodig[] => {
  const m = new Map<string, Nodig>();
  for (const x of l) {
    const k = [...x.rol].sort().join(),
      o = m.get(k);
    if (!o || o.n < x.n) m.set(k, x);
  }
  return [...m.values()].flatMap((x) => {
    const n = Math.min(x.n, vloot().filter((v) => x.rol.includes(v.rol)).length);
    return n ? [n === x.n ? x : { ...x, n }] : [];
  });
};
export const nodigNu = (z: Zaak): Nodig[] => {
  const m = melding(z.m);
  return samen([...m.nodig, ...(z.laterGemeld !== undefined && m.later ? m.later.nodig : []), ...z.extra]);
};
const goedePlek = (i: Incident, w: Waar): boolean => i.plek === w.plek;

/* ---------- Rijden ---------- */
export function vertrek(s: Spel, r: Routes, e: Eenheid, naar: string, prio: Prio): void {
  const heli = vast(e.id).rol === 'MMT',
    delen = heli
      ? [{ van: e.plek, naar, a: 0, b: 1, los: e.ll }]
      : e.rit
        ? omleiden(r, e.rit, s.tijd, naar)
        : [{ van: e.plek, naar, a: 0, b: 1 }];
  const soort = wagensoort(vast(e.id).rol);
  e.rit = {
    delen,
    naar,
    begon: s.tijd,
    duur: ritDuur(r, delen, heli ? 1 : rijMaal(s), { prio, soort }),
    prio,
    ...(soort === 'licht' ? {} : { soort }),
  };
  e.tot = undefined;
  e.geweest = true;
}
/** Is de echte route intussen bekend, of is het weer omgeslagen? Dan klopt de rijtijd van bij het vertrek niet meer, en zou de eenheid veel te hard of te zacht gaan. */
function herijk(s: Spel, r: Routes, e: Eenheid): void {
  const rit = e.rit!,
    nu = ritDuur(r, rit.delen, vast(e.id).rol === 'MMT' ? 1 : rijMaal(s), rit);
  if (!rit.duur || !nu || Math.abs(nu / rit.duur - 1) < 0.02) return;
  const f = Math.min(1, Math.max(0, (s.tijd - rit.begon) / rit.duur));
  if (f >= 1) return;
  rit.duur = nu;
  rit.begon = s.tijd - f * nu;
}
/** Andere prioriteit tijdens de rit: de eenheid blijft waar hij is en rijdt vanaf hier sneller of langzamer. */
function anderePrio(s: Spel, r: Routes, e: Eenheid, prio: Prio): boolean {
  const rit = e.rit;
  if (!rit || rit.prio === prio || vast(e.id).rol === 'MMT') return false;
  rit.delen = ritRest(r, rit, s.tijd);
  rit.begon = s.tijd;
  rit.prio = prio;
  rit.duur = ritDuur(r, rit.delen, rijMaal(s), rit);
  return true;
}
function naarHuis(s: Spel, r: Routes, e: Eenheid): void {
  e.incident = undefined;
  e.tot = undefined;
  e.pat = undefined;
  e.volgrit = undefined;
  e.mislukt = undefined;
  if (e.sa) e.sa = e.sa.filter((q) => q.soort === 'uitmelden');
  const v = vast(e.id),
    t = e.voorpost ?? v.thuis;
  if (!e.rit && e.plek === t) {
    e.status = e.voorpost ? 'SB' : rust(v);
    return;
  }
  if (e.surv && !e.voorpost) {
    e.status = 'VR';
    e.survOp = s.tijd + 20;
    if (!e.rit) return;
  }
  e.status = e.voorpost ? 'SB' : v.dienst === 'po' ? 'VR' : 'TR';
  vertrek(s, r, e, t, 3);
}
/* ---------- Verdachten ---------- */
const CELROL: Rol[] = ['NH', 'VK'];
/** De eenheid rijdt met de verdachte weg. Hij blijft bij het incident horen tot de verdachte is overgedragen. */
function metVerdachte(s: Spel, r: Routes, i: Incident, e: Eenheid, naar: string, prio: Prio): void {
  const b = s.zaken[i.zaak].boef!;
  b.eenheid = e.id;
  b.weg = s.tijd;
  i.rit = { ...i.rit, naar };
  e.incident = i.id;
  e.status = 'VV';
  e.tot = undefined;
  vertrek(s, r, e, naar, prio);
  if (e.rit!.duur < 5) e.rit!.duur = 5;
  noteer(s, i, 'SYS', `${e.id} rijdt met de verdachte naar ${plekNaam(naar)}`);
}
/** Na een aanhouding maakt de eenheid zelf een vervolgmelding. Geeft het bureau, of niets als er geen bureau is. */
function maakVervolg(s: Spel, r: Routes, i: Incident, e: Eenheid, m: Melding): string | undefined {
  const naar = bureaus().sort((a, b) => afstandM(a.ll, e.ll) - afstandM(b.ll, e.ll))[0];
  if (!naar) return undefined;
  const zid = id(s, 'z'),
    oud = zaakVan(s, i.zaak).w;
  s.zaken[zid] = {
    id: zid,
    m: 'vervolg',
    w: 0,
    begon: s.tijd,
    gemist: 0,
    extra: [],
    extern: {},
    geweest: [],
    vervolg: i.id,
    waar: { ...oud, naar: naar.id },
    boef: { wie: m.verdacht!.wie },
  };
  const n = nieuwIncident(s, zid, e.id, e.id, { plek: i.plek, nr: i.nr, soort: 'arrestant', prio: 2 }, false);
  n.ingezet.push(e.id);
  n.eenheden.push(e.id);
  n.gevaren = i.gevaren.filter((x) => x === 'wapens' || x === 'agressie');
  i.eenheden = i.eenheden.filter((x) => x !== e.id);
  for (const t of i.taken) if (t.eenheid === e.id) t.weg = true;
  noteer(s, i, 'SYS', `${e.id} maakte vervolgmelding ${n.id}`);
  noteer(s, n, e.id, `Vervolg op ${i.id}, ${i.soort ? soort(i.soort).naam.toLowerCase() : 'incident'}`);
  noteer(s, n, e.id, `Verdachte: ${m.verdacht!.wie}`);
  metVerdachte(s, r, n, e, naar.id, 2);
  return naar.id;
}
/** Verdachte ophalen op de afgesproken tijd, en wegbrengen naar wat in de papieren staat. */
function haalOp(s: Spel, r: Routes, z: Zaak, w: Waar, incs: Incident[]): void {
  const b = (z.boef ??= { wie: '' });
  if (b.weg !== undefined) return;
  const i = incs.find((x) => x.eenheden.some((q) => eenheid(s, q).status === 'TP' && CELROL.includes(vast(q).rol)));
  if (!i) {
    b.sinds = undefined;
    return;
  }
  const e = eenheid(
    s,
    i.eenheden.find((q) => eenheid(s, q).status === 'TP' && CELROL.includes(vast(q).rol))!,
  );
  if (b.sinds === undefined) {
    b.sinds = s.tijd;
    b.eenheid = e.id;
  }
  if (s.tijd < Math.max(b.sinds + 150, (i.rit?.op ?? z.op ?? 0) - 60, (z.op ?? 0) - 60)) return;
  if (i.rit?.naar && i.rit.naar !== w.naar && !z.fout) {
    z.fout = i.rit.naar;
    praat(s, e, `Volgens de papieren moet hij naar ${plekNaam(w.naar!)}. Wij rijden daarheen.`, { incident: i.id });
  }
  i.compleet ??= s.tijd;
  metVerdachte(s, r, i, e, w.naar!, i.prio ?? 3);
}
/** Een vervolgmelding sluit zichzelf. */
function zelfDicht(s: Spel, i: Incident, tekst: string): void {
  if (i.status === 'gesloten') return;
  i.status = 'gesloten';
  i.gesloten = s.tijd;
  i.keuze = [];
  s.zaken[i.zaak].klaar = true;
  noteer(s, i, 'SYS', tekst);
  for (const k of Object.keys(s.actief))
    if (s.actief[k] === i.id) s.actief[k] = s.incidenten.find((x) => x.status !== 'gesloten')?.id;
}
function afgeleverd(s: Spel, r: Routes, e: Eenheid, i: Incident | undefined): void {
  const waar = plekNaam(e.plek);
  zend(s, e, { tekst: `Verdachte overgedragen bij ${waar}. Wij zijn weer vrij.`, incident: i?.id }, 1);
  if (!i) {
    naarHuis(s, r, e);
    return;
  }
  const z = s.zaken[i.zaak];
  if (z.boef) z.boef.over = s.tijd;
  if (z.vervolg) {
    los(s, r, i, e);
    zelfDicht(s, i, `Verdachte zit in de cel bij ${waar}. Incident gesloten`);
  } else if (i.status === 'open') klaar(s, r, i, melding(z.m));
  else los(s, r, i, e);
}
export function los(s: Spel, r: Routes, i: Incident, e: Eenheid): void {
  i.eenheden = i.eenheden.filter((x) => x !== e.id);
  for (const t of i.taken) if (t.eenheid === e.id) t.weg = true;
  for (const p of s.patienten)
    if (p.eenheid === e.id && p.status === 'plaats') {
      p.eenheid = undefined;
      p.sinds = undefined;
    }
  naarHuis(s, r, e);
}

/* ---------- Patiënten en ziekenhuizen ---------- */
const bedden = (s: Spel) => (s.kamer ?? STANDAARD).bedden;
export const patienten = (s: Spel, zid: string): Patient[] => s.patienten.filter((p) => p.zaak === zid);
export const patCode = (p: Patient): string => `${p.code}-${p.oud}-T${p.kleur}`;
export const capaciteit = (s: Spel, zh: string, afd: Afd): number => bedden(s)[zh]?.[afd] ?? 0;
export const bezet = (s: Spel, zh: string, afd: Afd, t = s.tijd): number =>
  s.bedden.filter((b) => b.plek === zh && b.afd === afd && b.van <= t && b.tot > t).length;
/** Is er de hele behandeling lang plek? */
const plekVrij = (s: Spel, zh: string, afd: Afd, van: number, tot: number, zonder?: string): boolean => {
  const l = s.bedden.filter((b) => b.plek === zh && b.afd === afd && b.id !== zonder && b.van < tot && b.tot > van);
  const n = capaciteit(s, zh, afd);
  return [van, ...l.map((b) => b.van)]
    .filter((t) => t >= van && t < tot)
    .every((t) => l.filter((b) => b.van <= t && b.tot > t).length < n);
};
const aankomstOp = (s: Spel, p: Patient, zh: string): number => {
  const e = p.eenheid ? eenheid(s, p.eenheid) : undefined;
  return e?.rit && e.status === 'NZ' && e.rit.naar === zh
    ? e.rit.begon + e.rit.duur
    : s.tijd + 120 + (e ? schatRit(e.ll, plek(zh).ll, { prio: p.kleur }) : 900);
};
export interface Ziekenhuiskeus {
  plek: Plek;
  afd?: Afd;
  kan: boolean;
  vrij: number;
  van: number;
  tijd: number;
}
/** Ziekenhuizen voor een patiënt, het beste bovenaan. */
export function ziekenhuisKeuzes(s: Spel, p: Patient): Ziekenhuiskeus[] {
  const e = p.eenheid ? eenheid(s, p.eenheid) : undefined,
    ll = e?.ll ?? plek(zaakVan(s, p.zaak).w.plek).ll;
  return ziekenhuizen()
    .map((z) => {
      const cap = capaciteit(s, z.id, p.afd),
        van = aankomstOp(s, p, z.id);
      return {
        plek: z,
        afd: cap ? p.afd : undefined,
        kan: cap > 0 && plekVrij(s, z.id, p.afd, van, van + BEZET[p.kleur], p.bed),
        vrij: Math.max(0, cap - bezet(s, z.id, p.afd)),
        van: cap,
        tijd: schatRit(ll, z.ll, { prio: p.kleur }),
      };
    })
    .sort((a, b) => Number(b.van > 0) - Number(a.van > 0) || a.tijd - b.tijd);
}
function boek(s: Spel, p: Patient, zh: string, afd: Afd, van: number): void {
  s.bedden = s.bedden.filter((b) => b.id !== p.bed);
  const b: Bed = { id: id(s, 'b'), plek: zh, afd, naam: patCode(p), van, tot: van + BEZET[p.kleur], pat: p.id };
  s.bedden.push(b);
  p.bed = b.id;
}
const isRit = (s: Spel, p: Patient): boolean => !!melding(s.zaken[p.zaak].m).rit;

function maakPatienten(s: Spel, z: Zaak): void {
  for (const t of patientenBij(melding(z.m))) {
    const [a, b] = t.oud ?? [20, 75],
      til =
        t.til && kans(s) < t.til && kanRol(['TS', 'HW']) ? (kans(s) < 0.4 && kanRol(['HW']) ? 'HW' : 'TS') : undefined;
    s.patienten.push({
      id: id(s, 'x'),
      zaak: z.id,
      code: t.code,
      wat: t.wat,
      oud: Math.round(tussen(s, a, b)),
      sekse:
        z.m === 'bevalling'
          ? 'v'
          : ['valtrap', 'beroerte', 'motor', 'reanimatie', 'huisarts', 'dialyse'].includes(z.m)
            ? 'm'
            : ['woningbrand', 'omsecht', 'ontslag', 'opname'].includes(z.m)
              ? 'v'
              : kans(s) < 0.5
                ? 'm'
                : 'v',
      afd: ziekenhuizen().some((q) => capaciteit(s, q.id, t.afd)) ? t.afd : 'SEH',
      kleur: t.kleur,
      mee: t.mee !== false,
      ...(t.arts && kanRol(['MMT']) ? { arts: true } : {}),
      ...(til ? { til } : {}),
      status: 'plaats',
      toestand: 100,
    });
  }
}
const BEHANDEL: Record<1 | 2 | 3, number> = { 1: 480, 2: 540, 3: 420 };
/** Alles rond de patiënten van één zaak, terwijl de ambulance ter plaatse is. */
function verzorg(s: Spel, dt: number, r: Routes, z: Zaak, m: Melding, w: Waar, incs: Incident[]): void {
  const daar = incs.flatMap((i) => i.eenheden.map((x) => eenheid(s, x)).filter((e) => e.status === 'TP')),
    rit = !!m.rit;
  for (const p of patienten(s, z.id)
    .filter((x) => x.status === 'plaats')
    .sort((a, b) => a.kleur - b.kleur)) {
    const i = incs.find((x) => x.eenheden.length) ?? incs[0],
      zorg = daar.some((e) => ['AMB', 'RR', 'MMT', 'ZA'].includes(vast(e.id).rol));
    if (!rit && !zorg && !(z.aed?.er && wortel(melding(z.m)) === 'reanimatie'))
      p.toestand = Math.max(0, p.toestand - dt * (p.kleur === 1 ? 0.028 : p.kleur === 2 ? 0.01 : 0.003));
    if (!i) continue;
    if (!p.mee && !rit) {
      // Lichtgewond: wie er staat, helpt ter plaatse. Dat houdt geen ambulance bezet.
      if (!daar.length) continue;
      p.sinds ??= s.tijd;
      if (p.bekend === undefined && s.tijd - p.sinds > 90) {
        p.bekend = p.gemeld = s.tijd;
        noteer(
          s,
          i,
          daar[0].id,
          `Patiënt: ${p.sekse === 'm' ? 'man' : 'vrouw'}, ${p.oud} jaar. ${p.wat}. Hoeft niet mee`,
        );
      }
      if (s.tijd - p.sinds > 90 + BEHANDEL[p.kleur]) p.status = 'behandeld';
      continue;
    }
    if (!p.eenheid) {
      const amb = daar.find((e) => (vast(e.id).rol === 'AMB' || (rit && vast(e.id).rol === 'ZA')) && !e.pat);
      if (!amb) {
        if (
          daar.length &&
          !rit &&
          s.tijd - (p.gevraagd ?? 0) > 300 &&
          !incs.some((x) => x.eenheden.some((q) => vast(q).rol === 'AMB' && eenheid(s, q).status !== 'TP')) &&
          daar.every((x) => vast(x.id).rol !== 'AMB' || x.pat)
        ) {
          p.gevraagd = s.tijd;
          praat(s, daar[0], 'Er ligt hier nog een patiënt die mee moet. Graag een ambulance.', {
            vraag: true,
            incident: i.id,
            rol: ['AMB'],
            pat: p.id,
          });
        }
        continue;
      }
      p.gevraagd = undefined;
      p.eenheid = amb.id;
      p.sinds = s.tijd;
      amb.pat = p.id;
    }
    const e = eenheid(s, p.eenheid),
      sinds = s.tijd - p.sinds!,
      snel = daar.some((x) => vast(x.id).rol === 'RR') ? 0.75 : 1;
    if (e.status !== 'TP') continue;
    if (rit) {
      const op = Math.max(p.sinds! + 180, (i.rit?.op ?? z.op ?? 0) - 60, (z.op ?? 0) - 60);
      if (s.tijd < op) continue;
      if (i.rit?.naar && i.rit.naar !== w.naar && !z.fout) {
        z.fout = i.rit.naar;
        praat(s, e, `De patiënt moet volgens de papieren naar ${plekNaam(w.naar!)}. Wij rijden daarheen.`, {
          incident: i.id,
        });
      }
      p.bekend = p.gemeld = s.tijd;
      p.naar = { plek: w.naar!, door: 'jij' };
      rijdMet(s, r, i, e, p, w.naar!, i.prio ?? 3);
      continue;
    }
    if (p.toestand <= 0 && p.status === 'plaats') {
      p.status = 'overleden';
      p.eenheid = undefined;
      e.pat = undefined;
      praat(s, e, 'Wij konden de patiënt helaas niet meer helpen.', { incident: i.id });
      continue;
    }
    if (p.bekend === undefined) {
      if (sinds < 50 * snel) continue;
      p.bekend = s.tijd;
      p.klaar = s.tijd + BEHANDEL[p.kleur] * snel * korter(s);
      noteer(s, i, e.id, `Patiënt: ${p.sekse === 'm' ? 'man' : 'vrouw'}, ${p.oud} jaar. ${p.wat}. Urgentie ${p.kleur}`);
    }
    if (p.gemeld === undefined && s.tijd - p.bekend > 14) {
      p.gemeld = s.tijd;
      noteer(s, i, e.id, `Patiëntcode ${patCode(p)}, ${AFD[p.afd].toLowerCase()}`);
    }
    if (p.arts && p.artsOp === undefined) {
      p.artsOp = s.tijd;
      z.extra.push({ rol: ['MMT'], n: 1 });
      if (
        !incs.some((x) => x.eenheden.some((q) => vast(q).rol === 'MMT')) &&
        !z.geweest.some((q) => vast(q).rol === 'MMT')
      )
        praat(s, e, 'De patiënt is er slecht aan toe. Graag de traumahelikopter erbij.', {
          vraag: true,
          urgent: true,
          incident: i.id,
          rol: ['MMT'],
          pat: p.id,
        });
    }
    if (p.til && p.tilOp === undefined && s.tijd - p.bekend > 60) {
      p.tilOp = s.tijd;
      z.extra.push({ rol: p.til === 'TS' ? ['TS', 'HW'] : ['HW'], n: 1 });
      if (
        tekort(
          [{ rol: p.til === 'TS' ? ['TS', 'HW'] : ['HW'], n: 1 }],
          incs.flatMap((x) => x.eenheden.map((q) => vast(q).rol)),
        ).length
      )
        praat(
          s,
          e,
          p.til === 'HW'
            ? 'De patiënt kan niet over de trap. Graag een hoogwerker om hem via het raam te halen.'
            : 'Wij krijgen de patiënt niet alleen buiten. Graag de brandweer om te tillen.',
          { vraag: true, incident: i.id, rol: p.til === 'TS' ? ['TS', 'HW'] : ['HW'], pat: p.id },
        );
    }
    // Wachten op de arts of op tilhulp, maar niet eindeloos.
    const heli = daar.find((x) => vast(x.id).rol === 'MMT'),
      wachtArts = p.arts && !heli && s.tijd - p.artsOp! < 1300,
      wachtTil =
        (p.til && p.tilOp === undefined) ||
        (p.tilOp !== undefined &&
          !daar.some((x) => (p.til === 'TS' ? ['TS', 'HW'] : ['HW']).includes(vast(x.id).rol)) &&
          s.tijd - p.tilOp < 1500);
    if (heli && p.arts && heli.pat === undefined) {
      heli.pat = p.id;
      p.klaar = Math.max(p.klaar!, s.tijd + 300);
    }
    if (s.tijd < p.klaar! || wachtArts || wachtTil) continue;
    if (!p.naar) {
      if (s.opties.zorg === 'zelf') {
        if (p.gevraagd === undefined || s.tijd - p.gevraagd > 300) {
          p.gevraagd = s.tijd;
          praat(s, e, `Klaar om te rijden met ${patCode(p)}. Naar welk ziekenhuis?`, {
            vraag: true,
            incident: i.id,
            pat: p.id,
            soort: 'bestemming',
          });
        }
        continue;
      }
      const k = ziekenhuisKeuzes(s, p),
        z1 = k.find((x) => x.kan) ?? k[0];
      p.naar = { plek: z1.plek.id, afd: z1.afd, door: 'eenheid' };
      if (s.opties.zorg === 'auto' && z1.kan) boek(s, p, z1.plek.id, p.afd, aankomstOp(s, p, z1.plek.id));
    }
    rijdMet(s, r, i, e, p, p.naar.plek, p.kleur);
    if (heli) {
      heli.status = 'NZ';
      i.eenheden = i.eenheden.filter((x) => x !== heli.id);
      z.geweest.push(heli.id);
      heli.incident = undefined;
      vertrek(s, r, heli, p.naar.plek, 1);
    }
  }
}
function rijdMet(s: Spel, r: Routes, i: Incident, e: Eenheid, p: Patient, naar: string, prio: Prio): void {
  p.status = 'onderweg';
  p.vertrok = s.tijd;
  s.zaken[p.zaak].geweest.push(e.id);
  i.eenheden = i.eenheden.filter((x) => x !== e.id);
  for (const t of i.taken) if (t.eenheid === e.id) t.weg = true;
  e.incident = undefined;
  e.status = 'NZ';
  e.sa = undefined;
  for (const q of s.porto) if (q.eenheid === e.id && q.vraag && q.antwoord === undefined) q.antwoord = s.tijd;
  vertrek(s, r, e, naar, prio);
  if (e.rit!.duur < 5) e.rit!.duur = 5;
  noteer(s, i, 'SYS', `${e.id} rijdt met ${isRit(s, p) ? 'de patiënt' : patCode(p)} naar ${plekNaam(naar)}`);
}

/* ---------- Beoordelen ---------- */
function beoordeel(s: Spel, zid: string): void {
  const { z, m, w } = zaakVan(s, zid);
  if (z.klaar) return;
  z.klaar = true;
  if (z.vervolg) return;
  if (m.jacht) {
    const j = z.jacht,
      hoe = j?.hoe,
      goed: string[] = [],
      beter: string[] = [],
      q = s.incidenten.find((x) => x.zaak === zid),
      hielp = !!q?.alarmen.length || hoe === 'gestaakt',
      zei = s.porto.some((p) => p.van === 'm' && p.incident === q?.id),
      uit =
        hoe === 'gepakt'
          ? 9 + (j!.n > 2 ? 0.6 : 0) - (j!.duur > 600 ? 1.2 : j!.duur > 360 ? 0.5 : 0)
          : hoe === 'crash'
            ? 6.8
            : hoe === 'gestaakt'
              ? 6
              : hoe === 'weg'
                ? 3.6
                : 5,
      c = hielp ? uit : zei ? Math.min(uit, 5.5) : 2;
    if (!hielp) beter.push(zei ? 'Je stuurde niemand om te helpen' : 'Je deed niets: de eenheid stond er alleen voor');
    if (hoe === 'gepakt') goed.push(`Verdachte klemgereden na ${Math.max(1, Math.round(j!.duur / 60))} minuten`);
    if (j && j.n > 2) goed.push('Genoeg eenheden bij de achtervolging');
    else beter.push('Stuur meer eenheden: wie eerder op de route staat, kan de auto stoppen');
    if (hoe === 'crash') beter.push('Bij hoge snelheid kun je een achtervolging ook staken');
    s.cijfers.push({
      zaak: zid,
      titel: 'Achtervolging',
      plaats: plek(w.plek).plaats,
      cijfer: Math.round(c * 10) / 10,
      verhaal:
        hoe === 'gepakt'
          ? m.goed
          : hoe === 'crash'
            ? m.matig
            : hoe === 'gestaakt'
              ? 'De achtervolging is gestopt voordat er iemand gewond raakte. De auto is een dag later gevonden.'
              : m.slecht,
      goed,
      beter,
    });
    return;
  }
  const g = s.gesprekken.find((x) => x.zaak === zid && x.opgenomen !== undefined && !x.extern),
    alle = s.gesprekken.filter((x) => x.zaak === zid && x.opgenomen !== undefined && !x.extern),
    i = s.incidenten.filter((x) => x.zaak === zid).sort((a, b) => b.ingezet.length - a.ingezet.length)[0],
    pat = patienten(s, zid);
  const goed: string[] = [],
    beter: string[] = [];
  let koos: Prio | undefined,
    som = 0,
    gewicht = 0;
  const punt = (c: number, k: number) => {
    som += c * k;
    gewicht += k;
  };
  const min = (x: number) => `${Math.floor(x / 60)}:${twee(Math.round(x % 60))}`;
  const wacht = g ? g.opgenomen! - g.begon : 99;
  punt(wacht <= 12 ? 10 : wacht <= 25 ? 8 : wacht <= 45 ? 5 : 2, 1);
  if (wacht <= 12) goed.push(`Snel opgenomen, na ${Math.round(wacht)} seconden`);
  else beter.push(g ? `De beller wachtte ${Math.round(wacht)} seconden` : 'Je hebt niet opgenomen');
  const gevraagd = new Set(alle.flatMap((x) => x.gevraagd)),
    mis = m.sleutel.filter((x) => !gevraagd.has(x));
  if (m.sleutel.length) punt(10 - (8 * mis.length) / m.sleutel.length, 2);
  if (m.sleutel.length && !mis.length) goed.push('Alle belangrijke vragen gesteld');
  else if (mis.length)
    beter.push(`Niet gevraagd: ${mis.map((x) => vraag(x)?.kort.replace('?', '').toLowerCase()).join(', ')}`);
  const zeg = m.lijn ? [] : (m.zeg ?? []).filter((x) => x !== 'onderweg'),
    hielp = zeg.filter((x) => gevraagd.has(x));
  if (zeg.length) {
    punt(hielp.length ? 10 : 4, wortel(m) === 'reanimatie' ? 3 : 1);
    if (hielp.length) goed.push(`Goede aanwijzing: ${vraag(hielp[0])?.kort.toLowerCase()}`);
    else if (!m.geen) beter.push(`Geef de beller een aanwijzing: ${vraag(zeg[0])?.kort.toLowerCase()}`);
  }
  let afloop: 'goed' | 'matig' | 'slecht' = 'goed',
    aanrij: number | undefined,
    /** wie niemand helpt, krijgt een onvoldoende en dus geen salaris */ niets = '';
  const /** niemand gestuurd, of gesloten voor er hulp was */ nooit = !i?.ingezet.length || i.status !== 'open';
  const eerste = i
    ? Object.entries(i.terplaatse)
        .filter(([e]) => m.nodig.some((x) => x.rol.includes(vast(e).rol)))
        .map(([, t]) => t)
        .sort((a, b) => a - b)[0]
    : undefined;
  if (m.geen) {
    const loos = m.lastig?.soort === 'loos',
      reed = !!i?.ingezet.length,
      /** loos alarm: iedereen omgekeerd voordat er iemand was */ terug =
        reed && loos && !!z.lastig?.om && !i!.overbodig;
    const verwezen =
        gevraagd.has(m.geen) || gevraagd.has('verwijs') || gevraagd.has('huisarts') || (loos && !!z.lastig?.om),
      aanDeLijn = alle.reduce((a, x) => a + (x.einde ?? s.tijd) - x.opgenomen!, 0);
    punt(terug ? 9 : reed || !verwezen ? 1 : 10, 4);
    if (terug) goed.push('Loos alarm: je liet de eenheden op tijd omkeren');
    else if (reed) {
      beter.push('Hier was geen eenheid nodig');
      afloop = 'slecht';
    } else if (verwezen) {
      goed.push(loos ? 'Loos alarm op tijd herkend' : 'Goed doorverwezen');
      punt(aanDeLijn <= 180 ? 10 : 5, 1);
      if (aanDeLijn > 180) {
        afloop = 'matig';
        beter.push(`Het gesprek duurde ${min(aanDeLijn)}`);
      }
    } else {
      beter.push(loos ? 'Vraag door voordat je ophangt' : `Verwijs door: ${vraag(m.geen)?.kort.toLowerCase()}`);
      niets = 'Deze beller is niet geholpen.';
    }
  } else if (m.buiten) {
    const x = m.buiten,
      e = z.extern[x],
      sinds = e?.gebeld !== undefined && g ? e.gebeld - g.opgenomen! : undefined;
    if (i?.soort) {
      punt(m.soort.includes(i.soort) ? 10 : 4, 1);
      if (!m.soort.includes(i.soort)) beter.push(`De juiste soort was ${soort(m.soort[0]).naam}`);
    } else punt(2, 1);
    if (i && sinds !== undefined && !goedePlek(i, w)) {
      punt(1, 5);
      afloop = 'slecht';
      beter.push('Je gaf een verkeerd adres door');
    } else if (sinds === undefined) {
      punt(1, 4);
      afloop = 'slecht';
      niets = m.slecht;
      beter.push(`Dit was iets voor ${EXTERN[x].bel}`);
    } else {
      punt(sinds <= 240 ? 10 : sinds <= 420 ? 8 : sinds <= 700 ? 5 : 3, 3);
      afloop = sinds <= 420 ? 'goed' : 'matig';
      if (sinds <= 240) goed.push(`Binnen ${min(sinds)} geregeld met ${EXTERN[x].bel}`);
      else beter.push(`Het duurde ${min(sinds)} voordat ${EXTERN[x].bel} het wist`);
      const over = INFOS.filter((q) => !e!.info?.includes(q));
      punt(10 - over.length * 2, 1);
      if (!over.length) goed.push('Alles doorgegeven wat je wist');
    }
    if (z.mis?.length) {
      punt(4, 1);
      beter.push(`${EXTERN[z.mis[0]].naam} kon hier niets mee`);
    }
    if (i?.ingezet.length) {
      punt(3, 2);
      beter.push('Hier was geen eenheid nodig');
    }
  } else if (m.rit) {
    const p = pat[0],
      op = z.op!,
      laat = eerste !== undefined ? eerste - op : undefined;
    aanrij = eerste !== undefined && g ? eerste - g.opgenomen! : undefined;
    if (laat === undefined || (m.cel ? z.boef?.weg === undefined && nooit : !p || p.status === 'plaats')) {
      punt(1, 5);
      afloop = 'slecht';
      beter.push(`De ${m.cel ? 'verdachte' : 'patiënt'} is niet opgehaald`);
      if (laat === undefined && nooit) niets = m.slecht;
    } else {
      punt(laat <= 600 ? 10 : laat <= 1200 ? 7 : 4, 4);
      afloop = laat <= 900 ? 'goed' : laat <= 2400 ? 'matig' : 'slecht';
      if (laat <= 600) goed.push(`Op tijd opgehaald, afgesproken was ${klok(s, op, false)}`);
      else beter.push(`Opgehaald om ${klok(s, eerste!, false)}, afgesproken was ${klok(s, op, false)}`);
    }
    if (z.fout) {
      punt(4, 1);
      beter.push('Je gaf een verkeerde bestemming door');
    } else punt(10, 1);
    const za = i?.ingezet.some((x) => vast(x).rol === 'ZA');
    if (!m.cel && i?.ingezet.length && kanRol(['ZA'])) {
      punt(za || m.prio < 3 ? 10 : 6, 1);
      if (!za && m.prio === 3) beter.push('Een zorgambulance was genoeg, dan blijft de spoedambulance vrij');
    }
  } else {
    const alarm =
        i?.alarm !== undefined && g ? i.alarm - g.opgenomen! : i?.alarm !== undefined ? i.alarm - z.begon : undefined,
      start = g ? g.opgenomen! : z.begon;
    if (i?.soort) {
      const k = m.soort.indexOf(i.soort);
      punt(k === 0 ? 10 : k > 0 ? 8 : 3, 1);
      if (k < 0) beter.push(`De juiste soort was ${soort(m.soort[0]).naam}`);
    } else punt(2, 1);
    koos = i?.aankomstPrio ?? i?.prio;
    if (koos) {
      punt(koos === m.prio ? 10 : Math.abs(koos - m.prio) === 1 ? 6 : 2, 1);
      const kost = s.loon ? prioKost(m.prio, koos) : 0;
      if (koos !== m.prio)
        beter.push(`Dit was prioriteit ${m.prio}, jij koos ${koos}${kost ? `. Dat kost ${kost}% salaris` : ''}`);
      else goed.push(`Juiste prioriteit: ${koos}`);
    } else punt(2, 1);
    if (m.lastig?.draai && !z.lastig?.om) {
      punt(1, 3);
      beter.push('Het verhaal veranderde nadat je ophing. Vraag door, of blijf langer aan de lijn');
    }
    if (alarm === undefined) {
      punt(1, 2);
      beter.push('Er is geen eenheid gestuurd');
    } else {
      const grens = m.prio === 1 ? 75 : 150;
      punt(alarm <= grens ? 10 : alarm <= grens * 1.6 ? 8 : alarm <= grens * 3 ? 5 : 3, 2);
      if (alarm <= grens) goed.push(`Gealarmeerd binnen ${min(Math.max(1, alarm))}`);
      else beter.push(`Alarmeren duurde ${min(alarm)}, stuur al tijdens het gesprek`);
    }
    aanrij = eerste !== undefined ? eerste - start : undefined;
    const compleet = i?.compleet !== undefined;
    if (!compleet || aanrij === undefined) {
      afloop = 'slecht';
      punt(aanrij === undefined ? 1 : 3, 4);
      if (i?.ingezet.length) beter.push('Niet alles wat nodig was, is gekomen');
      if (aanrij === undefined && nooit) niets = m.slecht;
    } else {
      const f = aanrij / m.binnen,
        extra = z.extra.length ? 900 : 0,
        c = i!.compleet! - (z.laterGemeld ?? start);
      punt(f <= 1 ? 10 : f <= 1.3 ? 7 : 4, 3);
      punt(c <= (z.laterGemeld !== undefined ? 1000 : m.binnen * 1.5) + extra ? 10 : 6, 1);
      if (f <= 1) goed.push(`Eerste eenheid ter plaatse na ${min(aanrij)}`);
      else beter.push(`De eerste eenheid kwam na ${min(aanrij)}, streeftijd is ${min(m.binnen)}`);
      afloop = f <= 1.05 && c <= 1700 + extra ? 'goed' : f <= 1.7 ? 'matig' : 'slecht';
    }
    if (i && i.overbodig > 0) {
      punt(Math.max(3, 9 - i.overbodig * 2), 1);
      beter.push(i.overbodig === 1 ? 'Eén eenheid was niet nodig' : `${i.overbodig} eenheden waren niet nodig`);
    }
    if (s.incidenten.filter((x) => x.zaak === zid && x.ingezet.length).length > 1) {
      punt(4, 1);
      beter.push('Koppel een tweede melder aan het incident dat er al is');
    }
    if (z.gemist) {
      punt(3, 1);
      beter.push('De beller moest nog een keer bellen');
    }
    for (const p of pat.filter((x) => x.mee && x.naar)) {
      const ok = capaciteit(s, p.naar!.plek, p.afd) > 0;
      punt(ok ? 10 : 4, 1);
      if (!ok) beter.push(`${plekNaam(p.naar!.plek)} heeft geen ${AFD[p.afd].toLowerCase()}`);
      else if (p.bed && p.naar!.door === 'jij') goed.push(`Patiënt aangemeld bij ${plekNaam(p.naar!.plek)}`);
    }
    if (pat.some((x) => x.status === 'overleden')) {
      punt(1, 3);
      afloop = 'slecht';
    }
    const ext = Object.values(z.extern).filter((x) => x!.gevraagd !== undefined);
    if (ext.length) {
      const zelf = ext.filter((x) => x!.op).length;
      punt(zelf ? 4 : 10, 1);
      if (zelf) beter.push('Een eenheid moest zelf hulp van buiten regelen');
      else goed.push('Hulp van buiten gebeld');
    }
    if (z.groot?.fase) {
      const wil = z.groot.fase,
        had = i?.schaal ?? 0;
      punt(had >= wil ? 10 : had ? 6 : 3, 2);
      if (had >= wil) goed.push(`Opgeschaald naar ${schaalNaam(had, i?.soort).toLowerCase()}`);
      else
        beter.push(`Dit was een ${schaalNaam(wil, m.soort[0]).toLowerCase()}, schaal op als een eenheid daarom vraagt`);
    }
    if (z.groot?.grip !== undefined) {
      punt(i?.grip ? 10 : 5, 1);
      if (i?.grip) goed.push(`GRIP ${i.grip} afgekondigd`);
      else beter.push('De eenheden vroegen om GRIP 1');
    }
    if (z.groot?.alert !== undefined) {
      punt(i?.alert !== undefined ? 10 : 4, 1);
      if (i?.alert !== undefined) goed.push('Omwonenden gewaarschuwd met NL-Alert');
      else beter.push('Omwonenden zijn niet gewaarschuwd');
    }
    if (i?.schaal && !m.groot) {
      punt(6, 1);
      beter.push('Opschalen was hier niet nodig');
    }
    if (i?.alert !== undefined && !m.groot?.alert) {
      punt(5, 1);
      beter.push('Een NL-Alert was hier niet nodig');
    }
    if (z.burgernet) {
      if (z.burgernet.uit === 'tip') {
        punt(10, 1);
        goed.push('Burgernet gaf een bruikbare tip');
      } else if (!m.tip) {
        punt(6, 1);
        beter.push('Burgernet helpt hier niet');
      } else if (!z.burgernet.weet) beter.push('Vraag eerst een signalement voordat je Burgernet start');
    }
    if (z.aed && m.id === 'reanimatie') {
      punt(10, 2);
      goed.push('Buurtbewoners met een AED opgeroepen');
    } else if (m.id === 'reanimatie') beter.push('Roep burgerhulp met een AED op');
    if (i?.gebrieft) {
      punt(10, 1);
      goed.push('Je gaf door wat de melder vertelde');
    }
    {
      const d = droneOordeel(z);
      if (d.punt) punt(d.punt, 1);
      if (d.goed) goed.push(d.goed);
      if (d.beter) beter.push(d.beter);
    }
  }
  const gedaan = !!g || (m.lijn === 'oms' && !!i); // wie niet opneemt, krijgt altijd een onvoldoende
  s.cijfers.push({
    zaak: zid,
    titel: m.geen ? 'Geen spoed' : soort(m.soort[0]).naam,
    plaats: `${adresTekst(w.plek, w.nr)}, ${plek(w.plek).plaats}`,
    cijfer: Math.round(Math.max(1, Math.min(gedaan && !niets ? 10 : 2.5, som / Math.max(1, gewicht))) * 10) / 10,
    verhaal: gedaan ? niets || m[afloop] : 'Niemand nam de telefoon op. Een andere meldkamer heeft de beller geholpen.',
    goed,
    beter,
    aanrij,
    ...(koos ? { prio: koos } : {}),
  });
}

/* ---------- Bellen ---------- */
/** Een beller zonder incident terugbellen. Is er nog niemand geholpen, dan gaat het gesprek gewoon verder. */
function belAf(s: Spel, g: Gesprek, wie: string): void {
  const { z, m, w } = zaakVan(s, g.zaak);
  if (s.gesprekken.some((x) => x.zaak === g.zaak && ['belt', 'gesprek', 'wacht'].includes(x.status))) return;
  const open = !z.klaar && !m.geen && !s.incidenten.some((x) => x.zaak === g.zaak),
    nooit = !s.gesprekken.some((x) => x.zaak === g.zaak && x.opgenomen !== undefined);
  const n: Gesprek = {
    id: id(s, 'g'),
    zaak: g.zaak,
    lijn: open ? lijnVan(m) : 'uit',
    soort: open ? 'terug' : 'terugbel',
    begon: open && nooit ? g.begon : s.tijd,
    opgenomen: s.tijd,
    status: 'gesprek',
    door: wie,
    regels: [],
    gevraagd: [...g.gevraagd],
    bezig: false,
    voor: { ...g.voor },
  };
  s.gesprekken.push(n);
  zegt(s, n, 's', `Je belt ${nummerVan(s, g)}`);
  logt(s, wieNr(wie), `Belt ${nummerVan(s, g)}`);
  if (!open) {
    zegt(s, n, 's', 'Er wordt niet opgenomen');
    n.status = 'klaar';
    n.einde = s.tijd;
    return;
  }
  z.terugOp = undefined;
  zegt(s, n, 'j', 'Hallo, met de meldkamer. U belde ons net.');
  zegt(s, n, 'b', `Ja! ${vul(m.opening, w)}`);
}
function ophangen(s: Spel, g: Gesprek): void {
  g.status = 'klaar';
  g.einde = s.tijd;
  g.bezig = false;
  if (g.extern || g.soort === 'terugbel') return;
  const { z, m } = zaakVan(s, g.zaak),
    i = s.incidenten.find((x) => x.zaak === g.zaak);
  if (m.geen) {
    if (!i?.ingezet.length) beoordeel(s, g.zaak);
  } else if (!i && g.soort !== 'dubbel') {
    z.gemist++;
    if (z.gemist === 1) z.terugOp = s.tijd + 35;
    else beoordeel(s, g.zaak);
  }
}
const lijnVan = (m: Melding): Lijn => m.lijn ?? '112';
function bel(s: Spel, zid: string, sm: Gesprek['soort']): void {
  s.gesprekken.push({
    id: id(s, 'g'),
    zaak: zid,
    lijn: lijnVan(melding(s.zaken[zid].m)),
    soort: sm,
    begon: s.tijd,
    status: 'belt',
    regels: [],
    gevraagd: [],
    bezig: false,
    voor: {},
  });
  if (s.gesprekken.length > 80) {
    const k = s.gesprekken.findIndex((g) => (g.status === 'klaar' || g.status === 'gemist') && s.zaken[g.zaak].klaar);
    if (k >= 0) s.gesprekken.splice(k, 1);
  }
}

/** Plaatsen die passen bij wat de beller tot nu toe zei. Een straatnaam kan in meer plaatsen bestaan. */
export function adresKeuzes(s: Spel, g: Gesprek): { plek: string; nr?: string; tekst: string }[] {
  if (g.extern || (!g.gevraagd.includes('adres') && !g.gevraagd.includes('paal'))) return [];
  const { m, w } = zaakVan(s, g.zaak),
    p = plek(w.plek),
    zeker = p.soort !== 'adres' || g.gevraagd.includes('plaats') || /\{plaats\}/.test(m.antw.adres ?? ''),
    nr = m.antw.paal && m.terrein === 'snelweg' && !g.gevraagd.includes('paal') ? undefined : w.nr;
  return plekken()
    .filter(
      (x) =>
        (x.soort === 'adres' || x.soort === 'ziekenhuis' || x.id === p.id) &&
        (zeker ? x.id === p.id : x.straat === p.straat),
    )
    .map((x) => ({
      plek: x.id,
      nr,
      tekst: x.soort !== 'adres' ? `${plekNaam(x.id)}, ${nr ?? ''}` : `${adresTekst(x.id, nr)}, ${x.plaats}`,
    }));
}
/** Wat de beller vertelde over een rit: bestemming en tijd. */
/** Het dichtstbijzijnde ziekenhuis met spoedeisende hulp. */
const spoedhuis = (van: string): string | undefined =>
  ziekenhuizen()
    .filter((z) => (kamerNu().bedden[z.id]?.SEH ?? 0) > 0)
    .sort((a, b) => afstandM(a.ll, plek(van).ll) - afstandM(b.ll, plek(van).ll))[0]?.id;
/** Een spoedrit van de huisarts klinkt als vervoer, maar heeft een eigen soort. */
export const spoedKeuze = (s: Spel, g: Gesprek): boolean =>
  !g.extern &&
  g.lijn === 'zorg' &&
  melding(s.zaken[g.zaak].m).soort[0] === 'huisarts' &&
  ['spoed', 'hoelaat', 'waarheen', 'gebeurd'].some((v) => g.gevraagd.includes(v));
export function ritKeuze(s: Spel, g: Gesprek): Rijd | null {
  if (g.extern) return null;
  const { z, m, w } = zaakVan(s, g.zaak),
    soortNu = g.incident ? s.incidenten.find((i) => i.id === g.incident)?.soort : g.voor.soort;
  if (!m.rit && !(g.lijn === 'zorg' && !m.geen && soortNu === 'vervoer')) return null;
  const x: Rijd = {
    ...(g.gevraagd.includes('waarheen') ? { naar: m.rit ? w.naar : spoedhuis(w.plek) } : {}),
    ...(g.gevraagd.includes('hoelaat') ? { op: m.rit ? z.op : g.opgenomen } : {}),
  };
  return x.naar || x.op !== undefined ? x : null;
}

/** Wat de beller zegt op een vaste vraag. Bij `niets` weet je het daarna nog steeds niet. */
export function antwoordOp(s: Spel, g: Gesprek, v: string): { tekst: string; niets?: true } {
  const { z, m, w } = zaakVan(s, g.zaak),
    dub = g.soort === 'dubbel' ? m.dubbel : undefined,
    b = beller(s, g);
  const lastig = dub ? null : antwoordNu(z, m, v);
  if (lastig?.om) verhaalOm(s, g, m);
  if (lastig) return { tekst: vul(lastig.tekst, w, b.naam), ...(lastig.niets ? { niets: true as const } : {}) };
  const bron = dub?.antw ?? antwVan(z, m);
  if (bron[v]) return { tekst: vul(bron[v], w, b.naam) };
  const lijst = vraag(v)?.groep === 'zeg' ? JA[m.gemoed] : WEETNIET[m.gemoed],
    k = Math.floor(kans(s) * lijst.length);
  return { tekst: lijst[k] };
}
/** Het verhaal van de beller is veranderd: wat je eerder hoorde, moet je opnieuw vragen. */
function verhaalOm(s: Spel, g: Gesprek, m: Melding): void {
  const weg = m.lastig!.draai!.weer;
  for (const x of s.gesprekken)
    if (x.zaak === g.zaak && !x.extern) x.gevraagd = x.gevraagd.filter((v) => !weg.includes(v));
}
/** De beller antwoordt op eigen tekst van de speler. */
function zegtBeller(s: Spel, g: Gesprek): void {
  g.bezig = false;
  delete g.vraagOp;
  const { z, m, w } = zaakVan(s, g.zaak),
    bron = (g.soort === 'dubbel' ? m.dubbel : undefined)?.antw ?? antwVan(z, m),
    t = g.regels.findLast((r) => r.w === 'j')?.t ?? '',
    een = (l: string[]): string => l[Math.floor(kans(s) * l.length)],
    zeg = (x: string): void => zegt(s, g, 'b', x);
  let l = vragenUit(t, (v) => v in bron);
  const los = l.length ? undefined : gewoonweg(t);
  if (los === 'herhaal') {
    zeg(g.regels.findLast((r) => r.w === 'b' && !NIETS.has(r.t))?.t ?? een(NIETBEGREPEN[m.gemoed]));
    return;
  }
  if (los) {
    zeg(een(GEWOONWEG[los][m.gemoed]));
    return;
  }
  if (!l.length) {
    const p = pastBij(
      t,
      Object.entries(bron)
        .filter(([v]) => vraag(v))
        .map(([v, x]) => [v, vul(x, w, beller(s, g).naam)]),
    );
    if (p) l = [p];
  }
  if (!l.length) {
    zeg(een(NIETBEGREPEN[m.gemoed]));
    return;
  }
  if (m.lastig && g.soort !== 'dubbel') {
    zegtLastig(s, g, l);
    return;
  }
  // Wat hij weet eerst. Van alles wat hij niet weet of alleen beaamt, blijft één zin over.
  const goed = l.filter((v) => bron[v]),
    rest = l.filter((v) => !bron[v]);
  zeg(
    [
      ...new Set([
        ...goed.map((v) => antwoordOp(s, g, v).tekst),
        ...(rest.length && goed.length < 2 ? [antwoordOp(s, g, rest[0]).tekst] : []),
      ]),
    ].join(' '),
  );
  bekend(s, g, l);
}
/** Eigen tekst aan een lastige beller. Alleen wat hij echt beantwoordt, is daarna bekend. */
function zegtLastig(s: Spel, g: Gesprek, l: string[]): void {
  const uit = l.map((v) => ({ v, ...antwoordOp(s, g, v) })),
    weet = uit.filter((x) => !x.niets);
  zegt(s, g, 'b', [...new Set((weet.length ? weet : uit.slice(0, 1)).map((x) => x.tekst))].join(' '));
  bekend(
    s,
    g,
    weet.map((x) => x.v),
  );
}
/** Wat deze beller straks waarschijnlijk zegt, het eerste eerst. Zo kan zijn stem vast worden gemaakt. */
export function straksGezegd(s: Spel, g: Gesprek, n = 4): string[] {
  if (g.extern || g.lijn === 'oms' || g.chat) return [];
  const { z, m, w } = zaakVan(s, g.zaak),
    dub = g.soort === 'dubbel' ? m.dubbel : undefined,
    bron = dub?.antw ?? antwVan(z, m);
  if (g.status === 'belt') {
    const t = vul(dub ? dub.opening : m.opening, w);
    return [g.soort === 'terug' ? `Ik belde net ook al. Er is nog niemand! ${t}` : t];
  }
  if (g.status !== 'gesprek') return [];
  return VRAGEN.filter((v) => bron[v.id] && !g.gevraagd.includes(v.id))
    .slice(0, n)
    .map((v) => vul((dub ? undefined : straksZegt(z, m, v.id)) ?? bron[v.id], w, beller(s, g).naam));
}
const feiten = (s: Spel, g: Gesprek, v: string): string | null => {
  const { z, m, w } = zaakVan(s, g.zaak);
  return v === 'hoelaat' && m.rit
    ? `Ophalen om ${klok(s, z.op, false)}`
    : feitVan(z, m)[v]
      ? vul(feitVan(z, m)[v], w)
      : null;
};
function bekend(s: Spel, g: Gesprek, vs: string[]): void {
  const i = s.incidenten.find((x) => x.id === g.incident);
  if (i && vs.includes('naam') && i.melder === 'Melder onbekend') i.melder = beller(s, g).naam;
  for (const v of vs) {
    if (!vraag(v)) continue;
    if (!g.gevraagd.includes(v)) g.gevraagd.push(v);
    const f = feiten(s, g, v);
    if (i && f && g.soort !== 'dubbel') noteer(s, i, wieNr(g.door ?? EERST), f);
  }
}
export function nieuwIncident(s: Spel, zid: string, wie: string, melder: string, veld: Voor, actief = true): Incident {
  const n: Incident = {
    id: id(s, 'i').replace('i', '14-'),
    zaak: zid,
    gemaakt: s.tijd,
    door: wie,
    melder,
    gevaren: [],
    kladblok: [],
    keuze: [],
    eenheden: [],
    alarmen: [],
    taken: [],
    terplaatse: {},
    status: 'open',
    overbodig: 0,
    ingezet: [],
    ...veld,
  };
  s.incidenten.push(n);
  if (actief) s.actief[wie] = n.id;
  if (s.incidenten.length > 70) {
    const k = s.incidenten.findIndex(
      (x) => x.status === 'gesloten' && s.zaken[x.zaak].klaar && !Object.values(s.actief).includes(x.id),
    );
    if (k >= 0) s.incidenten.splice(k, 1);
  }
  return n;
}
/** Wat je doorgeeft over het incident, in je eigen woorden. Leeg als je het nog niet weet. */
function infoZin(s: Spel, i: Incident, k: Info): string {
  if (k === 'waar')
    return i.plek
      ? `Het adres is ${adresTekst(i.plek, i.nr)}${plek(i.plek).soort === 'adres' ? ` in ${plek(i.plek).plaats}` : ''}.`
      : '';
  if (k === 'wat') {
    const l = verteld(s, i).slice(0, 3);
    return i.soort || l.length ? `${[...(i.soort ? [soort(i.soort).naam] : []), ...l].join('. ')}.` : '';
  }
  const er = i.eenheden.filter((x) => eenheid(s, x).status === 'TP'),
    rijdt = i.eenheden.filter((x) => !er.includes(x)),
    d = (l: string[]) => [...new Set(l.map((x) => DIENST[vast(x).dienst].toLowerCase()))].join(' en ');
  if (k === 'diensten')
    return er.length
      ? `De ${d(er)} is er al${rijdt.length ? `, de ${d(rijdt)} rijdt nog` : ''}.`
      : rijdt.length
        ? `De ${d(rijdt)} is onderweg.`
        : 'Er is nog niemand van ons bij.';
  if (k === 'gevaar') {
    const v = verteld(s, i).filter((t) =>
      /gas|klauw|blaast|rand|brokkel|wapen|mes|verkeer|rijdt nog|olie|knetter|brand/i.test(t),
    );
    return i.gevaren.length
      ? `Let op: ${i.gevaren.map((x) => GEVAREN.find(([y]) => y === x)?.[1].toLowerCase()).join(', ')}.`
      : v.length
        ? `Let op: ${v[0].toLowerCase()}.`
        : 'Voor zover ik weet is het veilig.';
  }
  return er.length
    ? `Meld u bij ${er[0]}, die staat er al.`
    : i.melder !== 'Melder onbekend' && !/^(PO|TS|AMB)/.test(i.melder)
      ? `Vraag naar ${i.melder}, die wacht daar.`
      : 'De melder wacht op die plek.';
}
/** Wat deze instantie nog wil weten voordat er iemand gaat rijden. */
export const nogOpen = (s: Spel, g: Gesprek): Info[] =>
  WIL[g.extern!].filter((k) => !s.zaken[g.zaak].extern[g.extern!]?.info?.includes(k));
/** Geeft informatie door. Weten ze genoeg, dan gaat er iemand rijden, als het iets voor hen is. */
function geefInfo(s: Spel, g: Gesprek, l: Info[], wie: string, gezegd = false, reactie = ''): void {
  const x = g.extern!,
    i = s.incidenten.find((q) => q.id === g.incident);
  if (!i) return;
  const { z, m } = zaakVan(s, i.zaak),
    e = (z.extern[x] ??= { keer: 0 }),
    info = (e.info ??= []),
    nieuw = l.filter((k) => !info.includes(k));
  if (!gezegd) {
    const t = nieuw
      .map((k) => infoZin(s, i, k))
      .filter(Boolean)
      .join(' ');
    if (!t) {
      if (nieuw.includes('waar')) {
        zegt(s, g, 'j', 'Het adres weet ik nog niet.');
        zegt(s, g, 'b', 'Zonder adres kan ik niemand sturen. Laat het weten als u het hebt.');
      } else if (nieuw.length) {
        zegt(s, g, 'j', 'Dat weet ik nog niet.');
        zegt(s, g, 'b', 'Dan hoor ik het graag zodra u meer weet.');
      }
      return;
    }
    zegt(s, g, 'j', t);
  }
  for (const k of nieuw) if (gezegd || infoZin(s, i, k)) info.push(k);
  delete e.af;
  if (e.gebeld !== undefined) {
    zegt(s, g, 'b', reactie || 'Dank u, ik geef het door aan mijn collega.');
    return;
  }
  if (info.includes('wat') && !externBij(m).includes(x)) {
    if (!z.mis?.includes(x)) z.mis = [...(z.mis ?? []), x];
    zegt(s, g, 'b', 'Dit klinkt niet als iets voor ons. Probeer een andere dienst, en bel gerust als het verandert.');
    return;
  }
  const open = nogOpen(s, g);
  if (open.length) {
    zegt(
      s,
      g,
      'b',
      reactie || `${['Duidelijk.', 'Goed, dat heb ik.', 'Genoteerd.'][info.length % 3]} ${INFO[open[0]].vraag}`,
    );
    return;
  }
  const n = Math.round(tussen(s, ...EXTERN[x].min));
  e.gebeld = s.tijd;
  e.komt = s.tijd + n * 60;
  zegt(s, g, 'b', `${EXTERN[x].komt} Reken op ongeveer ${n} minuten.`);
  noteer(s, i, wieNr(wie), `${EXTERN[x].naam} ${g.chat ? 'bericht gestuurd' : 'gebeld'}, komt over ${n} minuten`);
}
function vraagBuiten(s: Spel, g: Gesprek, v: Buitenvraag, gezegd = false): void {
  const x = g.extern!,
    e = s.zaken[g.zaak].extern[x],
    over = e?.komt !== undefined ? Math.max(1, Math.round((e.komt - s.tijd) / 60)) : 0;
  if (!gezegd) zegt(s, g, 'j', BUITENVRAAG[v].zin);
  const b = (t: string): void => zegt(s, g, 'b', t);
  if (!(v in BUITENVRAAG)) return;
  if (v === 'af') {
    zegAf(s, g, g.door ?? EERST, true);
    return;
  }
  if (v === 'wie' || v === 'alvast' || v === 'duur') {
    b(OVER[x][v]);
    return;
  }
  if (e?.komt === undefined) {
    b(`Dat kan ik pas zeggen als ik meer weet. ${nogOpen(s, g).length ? INFO[nogOpen(s, g)[0]].vraag : ''}`.trim());
    return;
  }
  if (e.er !== undefined) {
    b('Mijn collega is er al.');
    return;
  }
  if (v === 'hoelang') {
    b(`Nog ongeveer ${minuten(over)}.`);
    return;
  }
  if (e.snel || over < 4) {
    b('Nee, sneller gaat echt niet.');
    return;
  }
  e.snel = true;
  e.komt = s.tijd + (e.komt - s.tijd) * 0.7;
  b(
    `Ik zal vragen of hij doorrijdt. Dan is hij er over ongeveer ${minuten(Math.max(1, Math.round((e.komt - s.tijd) / 60)))}.`,
  );
}
/** Ze hoeven niet te komen. Reed er al iemand, dan draait die om. Later mag je ze gewoon opnieuw vragen. */
function zegAf(s: Spel, g: Gesprek, wie: string, gezegd = false): void {
  const x = g.extern!,
    i = s.incidenten.find((q) => q.id === g.incident);
  if (!i) return;
  const e = (s.zaken[i.zaak].extern[x] ??= { keer: 0 }),
    reed = e.gebeld !== undefined;
  if (!gezegd) zegt(s, g, 'j', BUITENVRAAG.af.zin);
  if (e.er !== undefined || (reed && i.status !== 'open')) {
    zegt(s, g, 'b', 'Mijn collega is er al mee bezig. Die maakt het nog even af.');
    return;
  }
  delete e.gebeld;
  delete e.komt;
  delete e.snel;
  e.info = [];
  e.af = true;
  zegt(
    s,
    g,
    'b',
    reed
      ? 'Begrepen, ik roep mijn collega terug.'
      : 'Goed, dan sturen wij niemand. Laat het weten als u ons toch nodig hebt.',
  );
  if (reed) noteer(s, i, wieNr(wie), `${EXTERN[x].naam} afgezegd`);
}
/** Waar de instantie net naar vroeg. */
const laatsteVraag = (g: Gesprek): Info | undefined => {
  const t = g.regels.findLast((r) => r.w === 'b')?.t ?? '';
  return INFOS.find((k) => t.endsWith(INFO[k].vraag));
};
/** Eigen tekst aan een instantie: wat we herkennen, telt meteen. Op de rest volgt even later een gewoon antwoord. */
function eigenTekst(s: Spel, g: Gesprek, t: string, wie: string): void {
  if (isAf(t)) {
    zegAf(s, g, wie, true);
    return;
  }
  const i = s.incidenten.find((q) => q.id === g.incident),
    v = herkenBuiten(t);
  if (v) {
    vraagBuiten(s, g, v, true);
    return;
  }
  const kort = herkenGewoon(t),
    nu = laatsteVraag(g),
    open = nogOpen(s, g),
    rest = open.length && !s.zaken[g.zaak].extern[g.extern!]?.af ? ` ${INFO[open[0]].vraag}` : '';
  if (kort === 'weetniet') {
    zegt(s, g, 'b', 'Dan hoor ik het graag zodra u meer weet.');
    return;
  }
  if (kort === 'dank') {
    zegt(s, g, 'b', 'Graag gedaan.');
    return;
  }
  if (kort === 'hallo') {
    zegt(s, g, 'b', `Goedendag.${rest}`);
    return;
  }
  if (kort === 'ja' && (nu === 'gevaar' || nu === 'diensten')) {
    geefInfo(s, g, [nu], wie, true);
    return;
  }
  const p = i?.plek ? plek(i.plek) : undefined,
    l = i
      ? herkenInfo(
          t,
          p ? [p.straat, p.plaats, i.nr ?? ''] : [],
          [
            ...(i.soort ? soort(i.soort).naam.split(/[ ,]+/) : []),
            ...verteld(s, i).flatMap((q) => q.split(/[ ,]+/)),
          ].filter((q) => q.length > 4),
        )
      : [];
  if (l.length) geefInfo(s, g, l, wie, true);
  else {
    g.bezig = true;
    g.vraagOp = s.tijd;
  }
}
/** Geen bekende vraag: dan telt je tekst als uitleg, of het wordt genoteerd. */
function noteert(s: Spel, g: Gesprek): void {
  g.bezig = false;
  delete g.vraagOp;
  const nu = laatsteVraag(g),
    t = g.regels.findLast((r) => r.w === 'j')?.t ?? '';
  if (nu && nu !== 'waar' && nogOpen(s, g).includes(nu) && !t.includes('?'))
    geefInfo(s, g, [nu], g.door ?? EERST, true);
  else if (s.zaken[g.zaak].extern[g.extern!]?.af) zegt(s, g, 'b', 'Dat is goed.');
  else {
    const o = nogOpen(s, g);
    zegt(
      s,
      g,
      'b',
      `${t.includes('?') ? 'Dat kan ik u niet zeggen.' : 'Dat noteer ik.'} ${o.length ? INFO[o[0]].vraag : 'Is er verder nog iets?'}`,
    );
  }
}

/* ---------- Wat de speler doet ---------- */
export function doe(s: Spel, a: Actie, r: Routes, wie = EERST): void {
  if (s.afgelopen) return;
  const i = 'incident' in a ? s.incidenten.find((x) => x.id === a.incident) : undefined,
    g = gesprekNu(s, wie),
    nr = wieNr(wie);
  switch (a.d) {
    case 'erbij': {
      const k = s.kamer,
        e = k ? a.eenheden.filter((v) => !k.eenheden.some((x) => x.id === v.id)) : [],
        p = k ? a.plekken.filter((v) => !k.plekken.some((x) => x.id === v.id)) : [];
      if (!k || !(e.length + p.length || (a.drone && !k.drone))) break;
      s.kamer = {
        ...k,
        ...(a.drone ? { drone: true as const } : {}),
        plekken: [...k.plekken, ...p],
        eenheden: [...k.eenheden, ...e],
      };
      gebruik(s.kamer);
      for (const v of e) {
        s.eenheden.push({ id: v.id, status: rust(v), ll: plek(v.thuis).ll, hoek: 0, plek: v.thuis });
        logt(s, v.id, 'Komt in dienst', { eenheid: v.id });
      }
      if (a.b) {
        s.belasting = a.b;
        opnieuwPlannen(s);
      }
      break;
    }
    case 'heel': {
      const k = s.kamer,
        ids = new Set(a.ids);
      if (!k || !k.eenheden.some((x) => x.pech && ids.has(x.id))) break;
      s.kamer = {
        ...k,
        eenheden: k.eenheden.map((x) => {
          if (!ids.has(x.id)) return x;
          const { pech: _p, ...q } = x;
          return q;
        }),
      };
      gebruik(s.kamer);
      break;
    }
    case 'stal': {
      const k = s.kamer,
        v = k?.eenheden.find((x) => x.id === a.id),
        e = v && eenheid(s, a.id);
      if (!k || !v || !e || v.thuis === a.post || !k.plekken.some((p) => p.id === a.post)) break;
      s.kamer = {
        ...k,
        eenheden: k.eenheden.map((x) => (x.id === v.id ? { ...x, thuis: a.post, naam: a.naam.slice(0, 60) } : x)),
      };
      gebruik(s.kamer);
      if (e.status === 'BD') {
        e.plek = a.post;
        e.ll = plek(a.post).ll;
      } else if (vrij(e) && !e.voorpost) naarHuis(s, r, e);
      logt(s, e.id, `Staat voortaan op ${plekNaam(a.post)}`, { eenheid: e.id });
      break;
    }
    case 'stil':
      if (a.aan || s.vaart === 0)
        doe(s, { d: 'vaart', x: a.aan ? 0 : (s.naStil ?? 1), ...(a.duur ? { duur: a.duur } : {}) }, r, wie);
      break;
    case 'vaart': {
      if (a.x !== 0 && !VAART.includes(a.x)) break;
      const x = Math.min(a.x, s.grens?.max ?? 8),
        nu = s.vaart ?? 1;
      if (x && looptAf(s)) {
        s.inst.duur = s.tijd + 3840;
        opnieuwPlannen(s);
      }
      if (x === 0) {
        if (nu) {
          s.naStil = nu;
          s.stilDoor = wie;
        }
        if (a.duur && a.duur > 0 && a.duur <= 7200) s.stilTot = s.tijd + a.duur;
        else delete s.stilTot;
      } else {
        delete s.stilTot;
        delete s.naStil;
        delete s.stilDoor;
      }
      if (x !== nu) {
        s.vaart = x;
        opnieuwPlannen(s);
      }
      break;
    }
    case 'langer':
      if (a.x >= 0 && a.x <= 7200) {
        s.inst.duur = a.x ? Math.max(s.tijd + 240, s.inst.duur) + a.x : EINDELOOS;
        opnieuwPlannen(s);
      }
      break;
    case 'neemop': {
      const n = s.gesprekken.find((x) => x.id === a.id);
      if (!n || (n.status !== 'belt' && n.status !== 'wacht')) break;
      if (n.lijn === 'oms') {
        const { m, w } = zaakVan(s, n.zaak);
        n.status = 'klaar';
        n.opgenomen = n.einde = s.tijd;
        n.door = wie;
        const x = nieuwIncident(s, n.zaak, wie, w.detail ?? 'Brandmelder', {
          plek: w.plek,
          nr: w.nr,
          soort: m.soort[0],
        });
        n.incident = x.id;
        noteer(s, x, 'SYS', `Brandmelder van ${w.detail} gaat af`);
        break;
      }
      // Wie je al sprak, gaat in de wacht en blijft aan de lijn.
      if (g) {
        g.status = 'wacht';
        g.wachtOp = s.tijd;
        zegt(s, g, 'j', 'Blijf aan de lijn, ik kom zo bij u terug.');
      }
      n.door = wie;
      if (n.status === 'wacht') {
        n.status = 'gesprek';
        n.wachtOp = undefined;
        zegt(s, n, 'j', 'Daar ben ik weer.');
        if (n.incident) s.actief[wie] = n.incident;
        break;
      }
      n.status = 'gesprek';
      n.opgenomen = s.tijd;
      const { m, w } = zaakVan(s, n.zaak),
        dub = n.soort === 'dubbel' && m.dubbel;
      zegt(
        s,
        n,
        'j',
        n.lijn === 'zorg' || n.lijn === 'politie'
          ? `Meldkamer ${n.lijn === 'zorg' ? 'ambulancezorg' : 'politie'}, ${groet(s).toLowerCase()}.`
          : '112 meldkamer, waarmee kan ik u helpen?',
      );
      zegt(
        s,
        n,
        'b',
        n.soort === 'terug'
          ? `Ik belde net ook al. Er is nog niemand! ${vul(m.opening, w)}`
          : vul(dub ? dub.opening : m.opening, w),
      );
      logt(s, nr, `Oproep aangenomen, ${gebied(s, n)}`);
      break;
    }
    case 'ophangen':
      if (g) {
        zegt(s, g, 's', 'Gesprek beëindigd');
        ophangen(s, g);
      }
      break;
    case 'vraag': {
      const v = vraag(a.id);
      if (!g || g.bezig || !v || g.extern) break;
      zegt(s, g, 'j', zaakVan(s, g.zaak).m.cel ? v.zin.replace('de patiënt', 'de verdachte') : v.zin);
      const x = antwoordOp(s, g, v.id);
      zegt(s, g, 'b', x.tekst);
      if (!x.niets) bekend(s, g, [v.id]);
      break;
    }
    case 'zeg':
      if (g && !g.bezig && a.tekst.trim()) {
        zegt(s, g, 'j', a.tekst.trim().slice(0, 300));
        if (g.extern) eigenTekst(s, g, a.tekst, wie);
        else {
          g.bezig = true;
          g.vraagOp = s.tijd;
        }
      }
      break;
    case 'voor':
      if (g && !g.incident) {
        g.voor = { ...g.voor, ...a.veld };
      }
      break;
    case 'maak': {
      if (!g || g.incident || g.extern) break;
      const n = nieuwIncident(
        s,
        g.zaak,
        wie,
        g.gevraagd.includes('naam') ? beller(s, g).naam : 'Melder onbekend',
        g.voor,
      );
      g.incident = n.id;
      noteer(s, n, nr, `${n.melder}, ${gebied(s, g)}, ${nummerVan(s, g)}`);
      if (g.soort !== 'dubbel')
        for (const v of g.gevraagd) {
          const f = feiten(s, g, v);
          if (f) noteer(s, n, nr, f);
        }
      break;
    }
    case 'koppel':
      if (g && i && !g.incident) {
        g.incident = i.id;
        s.actief[wie] = i.id;
        noteer(
          s,
          i,
          nr,
          `${i.zaak === g.zaak ? 'Tweede melder, zelfde incident' : 'Melding gekoppeld'}: ${g.gevraagd.includes('naam') ? beller(s, g).naam : 'naam onbekend'}`,
        );
        zegt(s, g, 's', `Gekoppeld aan ${i.id}`);
      }
      break;
    case 'kies':
      if (i) s.actief[wie] = i.id;
      break;
    case 'form': {
      if (!i || i.status === 'gesloten') break;
      const oud = i.plek,
        oudPrio = i.prio,
        oudNaar = i.rit?.naar;
      Object.assign(i, a.veld);
      if (s.zaken[i.zaak].vervolg && a.veld.rit?.naar && a.veld.rit.naar !== oudNaar) {
        const n = a.veld.rit.naar;
        for (const e of i.eenheden.map((x) => eenheid(s, x)))
          if (e.status === 'VV') {
            vertrek(s, r, e, n, i.prio ?? 2);
            roep(s, e, wie, `Breng de verdachte naar ${plekNaam(n)}.`);
            zend(s, e, { tekst: `Begrepen, ${plekNaam(n)}.`, af: true }, 3);
            noteer(s, i, nr, `Andere bestemming: ${plekNaam(n)}`);
          }
      }
      if (a.veld.plek && oud && oud !== a.veld.plek) {
        noteer(s, i, nr, `Adres gewijzigd in ${adresTekst(a.veld.plek, i.nr)}, ${plek(a.veld.plek).plaats}`);
        for (const e of i.eenheden.map((x) => eenheid(s, x)))
          if (e.status === 'AR' || e.status === 'TP') {
            delete i.terplaatse[e.id];
            e.status = 'AR';
            vertrek(s, r, e, a.veld.plek, i.prio ?? 2);
          }
      }
      if (a.veld.prio && a.veld.prio !== oudPrio) {
        const l = i.eenheden.filter((x) => {
          const e = eenheid(s, x);
          return (e.status === 'AR' || e.status === 'VV') && anderePrio(s, r, e, a.veld.prio!);
        });
        if (l.length)
          noteer(s, i, nr, `Prioriteit ${a.veld.prio}. ${l.join(', ')}: ${RIJWIJZE[a.veld.prio].toLowerCase()}`);
      }
      break;
    }
    case 'gevaar':
      if (i)
        i.gevaren = i.gevaren.includes(a.wat)
          ? i.gevaren.filter((x) => x !== a.wat)
          : [...i.gevaren, a.wat.slice(0, 12)];
      break;
    case 'notitie':
      if (i && a.tekst.trim()) noteer(s, i, nr, a.tekst.trim().slice(0, 200));
      break;
    case 'keuze':
      if (i && i.status === 'open')
        i.keuze = i.keuze.includes(a.eenheid)
          ? i.keuze.filter((x) => x !== a.eenheid)
          : mag(s, eenheid(s, a.eenheid))
            ? [...i.keuze, a.eenheid]
            : i.keuze;
      break;
    case 'voorstel':
      if (i) {
        s.actief[wie] = i.id;
        const t = takenVan(s, wie),
          mijn = (x: string): boolean => t.includes(vast(x).dienst);
        i.keuze = a.rol
          ? [...new Set([...i.keuze, ...voorstel(s, i, r, a.rol)])]
          : [...i.keuze.filter((x) => !mijn(x)), ...voorstel(s, i, r).filter(mijn)];
      }
      break;
    case 'leeg':
      if (i) i.keuze = [];
      break;
    case 'alarmeer':
      alarmeer(s, r, i, wie);
      break;
    case 'hierna':
      zetHierna(
        s,
        i,
        s.eenheden.find((x) => x.id === a.eenheid),
        wie,
      );
      break;
    case 'opnieuw': {
      const t = i?.taken.findLast((x) => x.eenheid === a.eenheid && !x.weg);
      if (i && t && t.runs[t.runs.length - 1].uit === 'mis') run(s, t, wie, 'hand', true);
      break;
    }
    case 'terugroep':
      if (i) {
        const e = eenheid(s, a.eenheid);
        if (e.incident === i.id && ['AL', 'AR', 'UG', 'AV', 'TP'].includes(e.status)) {
          if (e.status === 'AV') e.plek = s.jachten?.find((j) => j.incident === i.id)?.van ?? e.plek;
          noteer(s, i, nr, `${e.id} teruggeroepen`);
          los(s, r, i, e);
        }
      }
      break;
    case 'sluit':
      if (i && i.status !== 'gesloten') {
        for (const e of i.eenheden.map((x) => eenheid(s, x)))
          if (['AL', 'AR', 'UG', 'AV', 'TP'].includes(e.status)) los(s, r, i, e);
        i.status = 'gesloten';
        i.gesloten = s.tijd;
        i.keuze = [];
        noteer(s, i, 'SYS', 'Incident gesloten');
        for (const p of s.porto) if (p.incident === i.id && p.vraag && p.antwoord === undefined) p.antwoord = s.tijd;
        if (!s.incidenten.some((x) => x.zaak === i.zaak && x.status !== 'gesloten')) beoordeel(s, i.zaak);
        for (const k of Object.keys(s.actief))
          if (s.actief[k] === i.id) s.actief[k] = s.incidenten.find((x) => x.status !== 'gesloten')?.id;
      }
      break;
    case 'kom': {
      const e = eenheid(s, a.eenheid),
        q = e?.sa?.find((x) => x.urgent) ?? e?.sa?.[0];
      if (!q) break;
      e.sa = e.sa!.filter((x) => x !== q);
      if (!e.sa.length) e.sa = undefined;
      roep(s, e, wie, `${e.id}, zegt u het maar.`);
      zend(s, e, q, 2);
      lesAf(s, 'kom');
      break;
    }
    case 'porto': {
      const p = s.porto.find((x) => x.id === a.id);
      if (!p || p.antwoord !== undefined) break;
      p.antwoord = s.tijd;
      lesAf(s, 'begrepen');
      const e = eenheid(s, p.eenheid);
      for (const q of s.porto)
        if (q.eenheid === p.eenheid && q.van === 'e' && !q.vraag && q.t <= p.t) q.antwoord ??= s.tijd;
      roep(
        s,
        e,
        wie,
        p.soort === 'uitmelden'
          ? 'Akkoord, tot de volgende keer.'
          : a.zeg === 'goed'
            ? 'Begrepen. Goed gedaan.'
            : a.zeg === 'hoogte'
              ? 'Begrepen, houd mij op de hoogte.'
              : 'Begrepen.',
      );
      if (a.zeg === 'hoogte') zend(s, e, { tekst: 'Doen wij.', af: true }, 3);
      if (p.soort === 'uitmelden' && vrij(e)) buiten(s, e);
      break;
    }
    case 'opdracht':
      opdracht(s, r, eenheid(s, a.eenheid), a.wat, wie);
      break;
    case 'vrijuit': {
      const e = eenheid(s, a.eenheid),
        t = a.tekst.trim().slice(0, 160);
      if (!e || !t || e.status === 'BD') break;
      const v = herkenPorto(t);
      if (v) {
        opdracht(s, r, e, v, wie, t);
        break;
      }
      roep(s, e, wie, t);
      s.porto[s.porto.length - 1].open = true;
      break;
    }
    case 'voorpost': {
      const e = eenheid(s, a.eenheid);
      if (!e || !vrij(e)) break;
      const thuis = vast(e.id).thuis === a.plek;
      e.voorpost = thuis ? undefined : a.plek;
      roep(s, e, wie, thuis ? 'Ga maar terug naar je post.' : `Rijd naar voorpost ${plekNaam(a.plek)}.`);
      naarHuis(s, r, e);
      zend(s, e, { tekst: 'Wij gaan die kant op.', af: true }, 3);
      break;
    }
    case 'bestemming':
      bestemming(s, r, a, wie);
      break;
    case 'bedweg': {
      const b = s.bedden.find((x) => x.id === a.bed && x.pat);
      if (!b) break;
      s.bedden = s.bedden.filter((x) => x !== b);
      const p = s.patienten.find((x) => x.bed === b.id);
      if (p) p.bed = undefined;
      logt(s, nr, `Aanmelding ${b.naam} bij ${plekNaam(b.plek)} ingetrokken`);
      break;
    }
    case 'bel': {
      if (!i || g) break;
      const n: Gesprek = {
        id: id(s, 'g'),
        zaak: i.zaak,
        lijn: 'uit',
        soort: 'extern',
        extern: a.wie,
        begon: s.tijd,
        opgenomen: s.tijd,
        status: 'gesprek',
        door: wie,
        regels: [],
        gevraagd: [],
        bezig: false,
        incident: i.id,
        voor: {},
      };
      s.gesprekken.push(n);
      const eigen =
        a.toets === undefined ? undefined : snelVan(s.kamer).find((x) => x.toets === a.toets && x.wie === a.wie);
      if (eigen && eigen.naam !== EXTERN[a.wie].naam) n.naam = eigen.naam;
      zegt(s, n, 's', `Je belt ${n.naam ?? EXTERN[a.wie].bel}`);
      zegt(s, n, 'b', n.naam ? `Met ${n.naam}, zegt u het maar.` : EXTERN[a.wie].groet);
      logt(s, nr, `Belt ${n.naam ?? EXTERN[a.wie].naam}`, { incident: i.id });
      break;
    }
    case 'inzet':
      if (s.kamer && wie === EERST) {
        s.kamer = { ...s.kamer, inzet: keurInzet(a.lijst) };
        gebruik(s.kamer);
      }
      break;
    case 'snel':
      if (s.kamer && wie === EERST) {
        const r = a.lijst === null ? null : keurSnel(a.lijst);
        if (r && 'fout' in r) break;
        s.kamer = { ...s.kamer };
        if (r) s.kamer.snel = r.lijst;
        else delete s.kamer.snel;
        gebruik(s.kamer);
      }
      break;
    case 'geefdoor':
      if (g?.extern) geefInfo(s, g, a.wat ? [a.wat] : nogOpen(s, g), wie);
      break;
    case 'vraagbuiten':
      if (g?.extern && !g.bezig) vraagBuiten(s, g, a.wat);
      break;
    case 'chat': {
      if (!i || !(a.wie in EXTERN)) break;
      let n = s.gesprekken.find((x) => x.chat && x.incident === i.id && x.extern === a.wie);
      if (n?.bezig) break;
      if (!n) {
        n = {
          id: id(s, 'g'),
          zaak: i.zaak,
          lijn: 'uit',
          soort: 'extern',
          extern: a.wie,
          chat: true,
          begon: s.tijd,
          opgenomen: s.tijd,
          einde: s.tijd,
          status: 'klaar',
          door: wie,
          regels: [],
          gevraagd: [],
          bezig: false,
          incident: i.id,
          voor: {},
        };
        s.gesprekken.push(n);
      }
      n.door = wie;
      if (a.wat) geefInfo(s, n, [a.wat], wie);
      else if (a.vraag) vraagBuiten(s, n, a.vraag);
      else if (a.tekst?.trim()) {
        zegt(s, n, 'j', a.tekst.trim().slice(0, 300));
        eigenTekst(s, n, a.tekst, wie);
      }
      break;
    }
    case 'terugbel': {
      if (g) break;
      const eerst = a.gesprek ? s.gesprekken.find((x) => x.id === a.gesprek && !x.extern) : undefined;
      if (eerst && !s.incidenten.some((x) => x.zaak === eerst.zaak && x.status === 'open')) {
        belAf(s, eerst, wie);
        break;
      }
      const q = eerst ? s.incidenten.find((x) => x.zaak === eerst.zaak && x.status === 'open')! : i;
      if (!q) break;
      const { z, m, w } = zaakVan(s, q.zaak),
        n: Gesprek = {
          id: id(s, 'g'),
          zaak: q.zaak,
          lijn: 'uit',
          soort: 'terugbel',
          begon: s.tijd,
          opgenomen: s.tijd,
          status: 'gesprek',
          door: wie,
          regels: [],
          gevraagd: s.gesprekken
            .filter((x) => x.zaak === q.zaak && !x.extern && x.soort !== 'dubbel')
            .flatMap((x) => x.gevraagd),
          bezig: false,
          incident: q.id,
          voor: {},
        };
      s.gesprekken.push(n);
      zegt(s, n, 's', `Je belt ${m.lijn === 'oms' ? w.detail : 'de melder'} terug`);
      if (z.klaar || z.vervolg || q.status !== 'open') {
        zegt(s, n, 's', 'Er wordt niet opgenomen');
        n.status = 'klaar';
        n.einde = s.tijd;
      } else {
        zegt(s, n, 'j', 'Hallo, met de meldkamer. Ik bel u nog even terug.');
        zegt(s, n, 'b', m.lijn === 'oms' ? vul(m.opening, w) : 'Ja, hallo? Komen jullie eraan?');
      }
      break;
    }
    case 'schaal':
      if (i) schaalOp(s, r, i, Math.round(a.x), wie);
      break;
    case 'grip':
      if (i) gripOp(s, i, Math.round(a.x), wie);
      break;
    case 'waarschuw':
      if (i) waarschuw(s, i, a.soort === 'nl' ? 'nl' : 'burgernet', wie);
      break;
    case 'aed':
      if (i) burgerhulp(s, i, wie);
      break;
    case 'drone':
      if (i) doeDrone(s, i, a.wat, a.x, wie);
      break;
    case 'ugs':
      if (i) {
        if (a.aan) verzamel(s, r, i, wie);
        else doorrijden(s, r, i, wie);
      }
      break;
    case 'staak':
      if (i) staak(s, r, i, wie);
      break;
    case 'bijstand':
      if (i) bijstand(s, r, i, a.rol, wie, typeof a.van === 'string' ? a.van : '');
      break;
    case 'surveilleer': {
      const l = s.eenheden.filter(
          (x) =>
            (a.eenheid === 'po' || x.id === a.eenheid) &&
            SURVROLLEN.includes(vast(x.id).rol) &&
            x.status !== 'BD' &&
            !!x.surv !== a.aan,
        ),
        e = l.find(vrij) ?? l[0];
      if (!e) break;
      for (const [n, x] of l.entries()) {
        x.surv = a.aan ? (a.eenheid === 'po' ? vast(x.id).thuis : (x.rit?.naar ?? x.plek)) : undefined;
        x.survOp = s.tijd + 4 + n * 7;
        if (a.aan) x.voorpost = undefined;
        else if (vrij(x) && x.plek !== vast(x.id).thuis) naarHuis(s, r, x);
      }
      const allen = l.length > 1;
      roep(
        s,
        e,
        wie,
        a.aan
          ? allen
            ? 'Aan alle politie: ga surveilleren.'
            : `Surveilleer rond ${plekNaam(e.surv!)}.`
          : `${allen ? 'Aan alle politie: s' : 'S'}top maar met surveilleren.`,
      );
      zend(
        s,
        e,
        {
          tekst: a.aan ? 'Begrepen, wij rijden rondjes door de buurt.' : 'Begrepen, wij gaan terug naar de post.',
          af: true,
        },
        3,
      );
      break;
    }
    case 'eigen': {
      const bezig = new Set([
          ...Object.values(s.zaken)
            .filter((z) => !z.klaar)
            .map((z) => z.m),
          ...s.rooster.map((x) => x.m),
        ]),
        l = metLopend(s.eigen, keurLijst(a.l), bezig);
      if (l.length) s.eigen = l;
      else delete s.eigen;
      gebruikEigen(s.eigen);
      break;
    }
    case 'grens': {
      const g = keurGrens(a.g);
      if (g) s.grens = g;
      else delete s.grens;
      if (g?.max) {
        if (s.naStil && s.naStil > g.max) s.naStil = g.max;
        if ((s.vaart ?? 1) > g.max) {
          s.vaart = g.max;
          opnieuwPlannen(s);
        }
      }
      break;
    }
    case 'lastig':
      if (a.aan) s.lastig = true;
      else delete s.lastig;
      break;
    case 'event': {
      const e = a.e ? keurEventNu(a.e) : null;
      if (JSON.stringify(e) === JSON.stringify(s.event ?? null)) break;
      if (e) s.event = e;
      else delete s.event;
      opnieuwPlannen(s);
      break;
    }
    case 'weer': {
      const w = s.opties.weer === false && !s.event?.weer ? null : keurWeer(a.w),
        oud = s.weer?.soort ?? '';
      if (w) s.weer = w;
      else delete s.weer;
      if ((s.weer?.soort ?? '') !== oud) opnieuwPlannen(s);
      break;
    }
    case 'feest':
      if (a.aan) s.feest = 'oudnieuw';
      else delete s.feest;
      s.feestDoor = a.vanzelf ? 'klok' : 'speler';
      opnieuwPlannen(s);
      break;
    case 'belasting':
      s.belasting = a.b.slice(0, 240);
      s.inst.belasting = s.belasting;
      s.druk = a.druk;
      opnieuwPlannen(s);
      break;
    case 'optie':
      Object.assign(s.opties, a.o);
      if (a.o.weer === false && s.weer) {
        delete s.weer;
        opnieuwPlannen(s);
      }
      if (!s.opties.spraak)
        for (const e of s.eenheden) {
          for (const q of e.sa ?? []) zend(s, e, q);
          e.sa = undefined;
        }
      break;
    case 'werkplek':
      if (a.plek)
        s.plekken[a.wie] = {
          naam: a.plek.naam.slice(0, 24),
          rol: a.plek.rol.slice(0, 60),
          ...(a.plek.taken ? { taken: keurTaken(a.plek.taken) } : {}),
          ...(a.plek.leider ? { leider: true } : {}),
        };
      else {
        delete s.plekken[a.wie];
        delete s.actief[a.wie];
        for (const q of s.gesprekken)
          if (q.door === a.wie && q.status === 'gesprek') {
            q.status = 'wacht';
            q.wachtOp = s.tijd;
            q.door = undefined;
          }
      }
      break;
    // Van het beheer: meteen aan de lijn, ook als nieuwe meldingen op pauze staan.
    case 'les':
      if (typeof a.stap === 'string') lesAf(s, a.stap.slice(0, 20));
      break;
    case 'lesdoor':
      if (s.les && !s.les.door) {
        s.les.door = true;
        s.opties = { ...s.opties, pager: true, uitmelden: true, meldt: 100, rijtijd: 100 };
        doe(s, { d: 'vaart', x: 1 }, r, wie);
      }
      break;
    case 'extra': {
      const x = MELDINGEN.find((q) => q.id === a.m);
      if (!x || !heeftPlek(x) || !(a.w >= 0 && a.w < WAREN)) break;
      const w = x.jacht ? a.w : verseWaar(s, x, plek(waarVan(x, a.w).plek).plaats);
      komtBinnen(s, r, x.id, w);
      break;
    }
    case 'stop':
      for (const z of Object.keys(s.zaken)) beoordeel(s, z);
      s.afgelopen = true;
      break;
  }
}
const buiten = (s: Spel, e: Eenheid): void => {
  e.status = 'BD';
  e.rit = undefined;
  e.voorpost = undefined;
  e.sa = undefined;
  e.plek = vast(e.id).thuis;
  e.ll = plek(e.plek).ll;
  logt(s, e.id, 'Buiten dienst', { eenheid: e.id });
};

function run(s: Spel, t: Taak, wie: string, hoe: Run['hoe'], goed: boolean): void {
  t.runs.push({ t: s.tijd, op: s.tijd + tussen(s, 2, 7), wie: wieNr(wie), hoe, goed });
}
/** De meldingen die deze eenheid hierna krijgt. Wat intussen dicht is, telt niet meer. */
export const hierna = (s: Spel, e: Eenheid): Incident[] =>
  (e.hierna ?? []).flatMap((q) => {
    const i = s.incidenten.find((x) => x.id === q.i);
    return i?.status === 'open' && i.id !== e.incident ? [i] : [];
  });
/** Eenheden die al voor dit incident klaarstaan, maar eerst hun melding afmaken. */
export const wachtOp = (s: Spel, i: Incident): Eenheid[] => s.eenheden.filter((e) => hierna(s, e).includes(i));
export const kanHierna = (i: Incident, e: Eenheid): boolean =>
  i.status === 'open' && !!i.plek && e.incident !== i.id && !vrij(e) && e.status !== 'BD';
const HIERNA = 3;
/** Rijtijd tussen twee plaatsen, over de weg als die route bekend is en anders geschat. */
const rijSec = (s: Spel, van: string, naar: string, prio: Prio, rol: Rol, r?: Routes): number => {
  if (van === naar) return 0;
  const w = { prio, soort: wagensoort(rol) },
    rt = r?.(van, naar);
  return (rt ? ritSec(rt, w) : schatRit(plek(van).ll, plek(naar).ll, w)) * rijMaal(s);
};
/** Hoe lang een eenheid nog bezig is als je hem een volgende melding geeft, en waar hij dan vrijkomt. Niets als dat nog niet te zeggen is. */
function nogBezig(s: Spel, e: Eenheid): { sec: number; plek: string } | null {
  const rest = e.rit ? Math.max(0, e.rit.begon + e.rit.duur - s.tijd) : 0,
    tot = e.tot !== undefined ? Math.max(0, e.tot - s.tijd) : undefined,
    eind = e.rit?.naar ?? e.plek,
    v = vast(e.id);
  if (e.status === 'AZ' || e.status === 'OV') return { sec: Math.min(tot ?? 100, 100), plek: e.plek };
  if (e.status === 'VV') return { sec: rest + 120, plek: eind };
  if (e.status === 'NZ') {
    const p = s.patienten.find((x) => x.id === e.pat);
    return { sec: rest + (p && !isRit(s, p) ? 324 : 300), plek: eind };
  }
  const i = s.incidenten.find((x) => x.id === e.incident);
  if (!i?.plek) return null;
  const { z, m, w } = zaakVan(s, i.zaak),
    prio = i.prio ?? 2,
    heen = e.status === 'AL' ? (tot ?? v.uitruk * VERTREKT[prio] + 5) + rijSec(s, e.plek, i.plek, prio, v.rol) : rest;
  if (e.status === 'TP' && tot !== undefined) return { sec: tot, plek: i.plek }; // Onderweg weet nog niemand dat het adres niet klopt of dat er niets aan de hand is, dus dat verklapt de schatting niet.
  if (!goedePlek(i, w)) return e.status === 'TP' ? null : { sec: heen + m.duur, plek: i.plek };
  if (m.geen || m.buiten) return { sec: heen + (e.status === 'TP' ? 300 : Math.max(300, m.duur)), plek: i.plek };
  const weg = (na: number, naar: string, daar: number) => ({
      sec: heen + na + rijSec(s, i.plek!, naar, prio, v.rol) + daar,
      plek: naar,
    }),
    op = Math.max(0, Math.max(i.rit?.op ?? 0, z.op ?? 0) - 60 - s.tijd - heen);
  if (m.cel)
    return w.naar
      ? weg(Math.max(op, 150 - (z.boef?.sinds !== undefined ? s.tijd - z.boef.sinds : 0)), w.naar, 120)
      : null;
  // Een ambulance gaat met zijn patiënt mee, of met een patiënt die nog op vervoer wacht.
  if (['AMB', 'ZA'].includes(v.rol)) {
    const l = patienten(s, z.id).filter((x) => x.status === 'plaats' && (x.mee || m.rit)),
      p = l.find((x) => x.eenheid === e.id) ?? l.find((x) => !x.eenheid),
      sinds = p?.eenheid === e.id && p.sinds !== undefined ? s.tijd - p.sinds : 0;
    if (p && m.rit) return w.naar ? weg(Math.max(op, 180 - sinds), w.naar, 300) : null;
    if (p) {
      const k = p.naar?.plek ?? ziekenhuisKeuzes(s, p)[0]?.plek.id;
      if (!k) return null;
      return weg(
        p.klaar !== undefined ? Math.max(0, p.klaar - s.tijd) : Math.max(0, 50 - sinds) + BEHANDEL[p.kleur],
        k,
        (p.kleur === 1 ? 420 : 540) * 0.6,
      );
    }
  }
  // Wie er al is, wacht op de anderen die nog komen, en tot de laatste patiënt weg is.
  const komt = (x: Eenheid): number =>
      x.status === 'AR' && x.rit
        ? Math.max(0, x.rit.begon + x.rit.duur - s.tijd)
        : x.status === 'AL'
          ? vast(x.id).uitruk * VERTREKT[prio] + rijSec(s, x.plek, i.plek!, prio, vast(x.id).rol)
          : 0,
    mee = i.eenheden.map((x) => eenheid(s, x)).sort((x, y) => komt(x) - komt(y)),
    er = z.geweest.map((x) => vast(x).rol);
  let laatste = heen;
  for (const x of mee) {
    if (!tekort(nodigNu(z), er).length) break;
    er.push(vast(x.id).rol);
    laatste = Math.max(heen, komt(x));
  }
  const pat = patienten(s, z.id)
      .filter((x) => x.status === 'plaats' && x.mee)
      .map((p) =>
        p.klaar !== undefined
          ? p.klaar - s.tijd
          : 50 + BEHANDEL[p.kleur] + Math.min(...mee.filter((x) => vast(x.id).rol === 'AMB').map(komt), 900),
      ),
    eind0 =
      i.klaarOp !== undefined
        ? i.klaarOp - s.tijd + (z.drone?.stand === 'wacht' ? (m.duur * z.drone.procent) / 100 : 0)
        : laatste + m.duur * droneSchat(s, z, m) * korter(s) + (m.later && z.laterGemeld === undefined ? 300 : 0),
    ter = Math.max(0, eind0 - heen, ...pat.map((x) => x - heen));
  if (m.verdacht && CELROL.includes(v.rol)) {
    const eerst = i.eenheden.filter((x) => CELROL.includes(vast(x).rol)).indexOf(e.id),
      b = bureaus().sort((x, y) => afstandM(x.ll, plek(i.plek!).ll) - afstandM(y.ll, plek(i.plek!).ll))[0];
    if (b && eerst >= 0 && eerst < m.verdacht.n) return weg(ter, b.id, 120);
  }
  return { sec: heen + ter, plek: i.plek };
}
/** Over hoeveel seconden een bezige eenheid vrij is en bij dit incident kan zijn. Wat al vóór dit incident op zijn lijst staat, telt mee. */
export function verwacht(s: Spel, e: Eenheid, i: Incident, r?: Routes): { vrij: number; aan: number } | null {
  const b = i.plek ? nogBezig(s, e) : null;
  if (!b) return null;
  let { sec, plek: waar } = b;
  for (const q of hierna(s, e)) {
    if (q === i) break;
    if (!q.plek) continue;
    sec += 12 + rijSec(s, waar, q.plek, q.prio ?? 2, vast(e.id).rol) + melding(s.zaken[q.zaak].m).duur;
    waar = q.plek;
  }
  return { vrij: sec, aan: sec + 12 + rijSec(s, waar, i.plek!, i.prio ?? 2, vast(e.id).rol, r) };
}
function zetHierna(s: Spel, i: Incident | undefined, e: Eenheid | undefined, wie: string): void {
  if (!i || !e) return;
  const l = (e.hierna ?? []).filter((q) => hierna(s, e).some((x) => x.id === q.i)),
    al = l.some((q) => q.i === i.id);
  if (al) {
    e.hierna = l.filter((q) => q.i !== i.id);
    roep(s, e, wie, `De melding ${i.id} hierna vervalt.`);
    zend(s, e, { tekst: 'Begrepen.', af: true }, 3);
    noteer(s, i, 'SYS', `${e.id} komt hierna niet meer`);
    return;
  }
  if (!kanHierna(i, e) || l.length >= HIERNA) return;
  e.hierna = [...l, { i: i.id, wie }];
  roep(
    s,
    e,
    wie,
    `Jullie hebben hierna een volgende melding${i.soort ? `: ${soort(i.soort).naam.toLowerCase()}` : ''}, ${plekNaam(i.plek!)}.`,
  );
  e.volgrit = true;
  if ((e.status === 'AZ' || e.status === 'OV') && e.tot) e.tot = Math.min(e.tot, s.tijd + 100);
  zend(
    s,
    e,
    {
      tekst: ['TP', 'AZ', 'OV'].includes(e.status)
        ? 'Begrepen, wij maken het kort en rijden daarna door.'
        : 'Begrepen, daarna rijden wij door.',
      af: true,
    },
    3,
  );
  noteer(s, i, 'SYS', `${e.id} komt zodra hij vrij is`);
}
/** Wie vrij is en al een volgende melding had, wordt daar meteen voor gealarmeerd. */
function rijDoor(s: Spel, r: Routes): void {
  for (const e of s.eenheden) {
    if (!e.hierna?.length || !vrij(e) || e.incident) continue;
    const [n] = hierna(s, e),
      wie = e.hierna.find((q) => q.i === n?.id)?.wie ?? EERST;
    e.hierna = e.hierna.filter((q) => q.i !== n?.id && hierna(s, e).some((x) => x.id === q.i));
    if (!e.hierna.length) delete e.hierna;
    if (!n?.plek) continue;
    const keuze = n.keuze.filter((x) => x !== e.id);
    n.keuze = [e.id];
    alarmeer(s, r, n, wie, true);
    n.keuze = keuze;
    if (e.hierna?.length) e.volgrit = true;
  }
}
function alarmeer(s: Spel, r: Routes, i: Incident | undefined, wie: string, alles = false): void {
  if (!i || !i.plek || !i.prio || i.status !== 'open') return;
  const t = takenVan(s, wie),
    mijn = (x: string): boolean => alles || t.includes(vast(x).dienst),
    mee = i.keuze
      .filter(mijn)
      .map((x) => eenheid(s, x))
      .filter((e) => mag(s, e));
  i.keuze = i.keuze.filter((x) => !mijn(x));
  if (!mee.length) return;
  i.alarm ??= s.tijd;
  i.alarmPrio ??= i.prio;
  const nr = i.alarmen.length + 1;
  i.alarmen.push({ nr, t: s.tijd, wie: wieNr(wie), eenheden: mee.map((e) => e.id) });
  for (const e of mee) {
    if (e.status === 'AZ') e.pat = undefined;
    e.incident = i.id;
    e.status = 'AL';
    e.tot = undefined;
    e.volgrit = undefined;
    i.eenheden.push(e.id);
    if (!i.ingezet.includes(e.id)) i.ingezet.push(e.id);
    if (vast(e.id).rol !== 'MMT' && (e.plek !== i.plek || e.rit))
      r(e.rit ? e.rit.delen[e.rit.delen.length - 1].van : e.plek, i.plek);
    const t: Taak = { id: id(s, 't'), alarm: nr, eenheid: e.id, runs: [] };
    i.taken.push(t);
    run(s, t, wie, 'auto', !s.opties.pager || s.incidenten.length < 3 || kans(s) > 0.05);
  }
  for (const d of DIENSTEN) {
    const l = mee.filter((e) => vast(e.id).dienst === d).map((e) => e.id);
    if (l.length) noteer(s, i, 'SYS', `Alarm ${nr}, ${DIENST[d].toLowerCase()}: ${l.join(', ')}`);
  }
  for (const p of s.porto)
    if (p.incident === i.id && p.rol && p.antwoord === undefined && mee.some((e) => p.rol!.includes(vast(e.id).rol)))
      p.antwoord = s.tijd;
}
function bestemming(s: Spel, r: Routes, a: Extract<Actie, { d: 'bestemming' }>, wie: string): void {
  const p = s.patienten.find((x) => x.id === a.pat);
  if (!p || !['plaats', 'onderweg'].includes(p.status) || isRit(s, p)) return;
  const afd = a.afd ?? p.afd,
    van = aankomstOp(s, p, a.plek),
    naam = plekNaam(a.plek);
  if (!a.toch && !capaciteit(s, a.plek, afd)) {
    p.weiger = { plek: a.plek, tekst: `${naam} heeft geen ${AFD[afd].toLowerCase()}`, t: s.tijd };
    return;
  }
  if (!a.toch && !plekVrij(s, a.plek, afd, van, van + BEZET[p.kleur], p.bed)) {
    p.weiger = { plek: a.plek, tekst: `${naam} heeft geen plek op de ${AFD[afd].toLowerCase()}`, t: s.tijd };
    return;
  }
  p.weiger = undefined;
  p.naar = { plek: a.plek, afd, door: 'jij' };
  if (!a.toch) boek(s, p, a.plek, afd, van);
  else if (p.bed) {
    s.bedden = s.bedden.filter((b) => b.id !== p.bed);
    p.bed = undefined;
  }
  const e = p.eenheid ? eenheid(s, p.eenheid) : undefined;
  for (const q of s.porto) if (q.pat === p.id && q.soort === 'bestemming') q.antwoord ??= s.tijd;
  if (e?.sa) {
    e.sa = e.sa.filter((q) => q.soort !== 'bestemming');
    if (!e.sa.length) e.sa = undefined;
  }
  logt(s, wieNr(wie), `${patCode(p)} aangemeld bij ${naam}`, { eenheid: p.eenheid });
  if (e) {
    roep(s, e, wie, `Jullie bestemming is ${naam}, ${AFD[afd].toLowerCase()}.`);
    zend(s, e, { tekst: `Begrepen, ${naam}.`, af: true }, 3);
    if (e.status === 'NZ' && e.rit?.naar !== a.plek) vertrek(s, r, e, a.plek, p.kleur);
  }
}
const over = (s: Spel, e: Eenheid): number =>
  e.rit ? Math.max(1, Math.round((e.rit.begon + e.rit.duur - s.tijd) / 60)) : 0;
const minuten = (n: number): string => (n === 1 ? 'één minuut' : `${n} minuten`);
/** Eigen tekst aan een eenheid die op een vaste vraag lijkt, krijgt meteen antwoord. */
export function herkenPorto(t: string): Opdracht | undefined {
  const s = t.toLowerCase();
  return isAf(t)
    ? 'omkeren'
    : /waar (zijn|zitten|staan|blijven) (jullie|je)|hoe ver|aanrijtijd|hoe lang.*(er|ter plaatse)/.test(s)
      ? 'positie'
      : /hoe lang|wanneer.*(klaar|vrij)|bijna klaar/.test(s)
        ? 'duurt'
        : /wat (zie|zien|tref|treffen)|wat is er (aan de hand|gebeurd)/.test(s)
          ? 'zien'
          : /gewond|slachtoffer|patiënten|letsel/.test(s) && /\?|hoeveel|zijn er/.test(s)
            ? 'gewonden'
            : /hulp nodig|iets nodig|versterking|assistentie|redden jullie/.test(s)
              ? 'nodig'
              : /pati[eë]ntcode/.test(s)
                ? 'code'
                : /verdachte|dader|aangehouden/.test(s) && /\?|hebben|is er/.test(s)
                  ? 'verdachte'
                  : /veilig/.test(s)
                    ? 'veilig'
                    : /voorzichtig|pas op|let op|kijk uit/.test(s)
                      ? 'voorzichtig'
                      : /hoe (is|gaat|staat|loopt)|alles goed|status/.test(s)
                        ? 'sitrep'
                        : undefined;
}
/** Wat een melder jou vertelde over dit incident. */
export const verteld = (s: Spel, i: Incident): string[] => {
  const { z, m, w } = zaakVan(s, i.zaak),
    feit = feitVan(z, m),
    v = new Set(s.gesprekken.filter((x) => x.zaak === i.zaak && !x.extern).flatMap((x) => x.gevraagd));
  return [...v].flatMap((k) =>
    feit[k] && !['naam', 'tel', 'waarheen', 'hoelaat'].includes(k) ? [vul(feit[k], w)] : [],
  );
};
/** Alles wat een eenheid op dit moment kan weten. Hiermee antwoorden ze op een eigen vraag. */
export function weet(s: Spel, e: Eenheid): string[] {
  const v = vast(e.id),
    i = s.incidenten.find((x) => x.id === e.incident),
    uit = [`Jullie zijn ${e.id}, ${v.naam}. Status: ${STATUS[e.status].naam.toLowerCase()}.`];
  if (e.rit) uit.push(`Jullie rijden naar ${plekNaam(e.rit.naar)} en zijn er over ${minuten(over(s, e))}.`);
  if (!i) return [...uit, 'Jullie hebben nu geen incident.'];
  const { z, m, w } = zaakVan(s, i.zaak);
  uit.push(
    `Incident: ${i.soort ? soort(i.soort).naam : 'nog onbekend'}${i.plek ? `, ${adresTekst(i.plek, i.nr)} in ${plek(i.plek).plaats}` : ''}.`,
  );
  if (z.boef?.wie) uit.push(`Verdachte: ${z.boef.wie}.`);
  if (e.status !== 'TP')
    return [
      ...uit,
      ...verteld(s, i)
        .slice(0, 6)
        .map((t) => `Van de melder: ${t}.`),
    ];
  if (m.geen || !goedePlek(i, w))
    return [...uit, 'Jullie zien hier niets bijzonders. Er is geen hulp nodig op deze plek.'];
  const mist = tekort(nodigNu(z), aanwezig(s, z));
  return [
    ...uit,
    m.eerste,
    ...Object.values(m.feit)
      .slice(0, 8)
      .map((t) => `${vul(t, w)}.`),
    mist.length ? `Jullie missen nog ${mist.map((x) => ROLVRAAG[x.rol[0]]).join(' en ')}.` : 'Er zijn genoeg eenheden.',
    ...patienten(s, z.id)
      .filter((p) => p.bekend !== undefined)
      .map((p) => `Patiënt: ${p.wat.toLowerCase()}, ${p.oud} jaar.`),
    ...(i.klaarOp
      ? [`Jullie zijn over ongeveer ${minuten(Math.max(1, Math.round((i.klaarOp - s.tijd) / 60)))} klaar.`]
      : []),
  ].filter(Boolean);
}
function opdracht(s: Spel, r: Routes, e: Eenheid | undefined, wat: Opdracht, wie: string, eigen?: string): void {
  if (!e) return;
  const v = vast(e.id),
    i = s.incidenten.find((x) => x.id === e.incident),
    p = s.patienten.find((x) => x.id === e.pat);
  const zeg = (t: string, af = false) => zend(s, e, { tekst: t, af }, 3),
    roepOp = (t: string) => roep(s, e, wie, eigen ?? t),
    boef = i ? s.zaken[i.zaak].boef : undefined,
    hier = e.status === 'TP' && i ? zaakVan(s, i.zaak) : undefined,
    echt = hier && i && !hier.m.geen && goedePlek(i, hier.w) ? hier : undefined;
  if (wat === 'terugzet') {
    if (i) i.eenheden = i.eenheden.filter((x) => x !== e.id);
    if (i && (e.status === 'VV' || e.status === 'OV')) {
      if (s.zaken[i.zaak].vervolg) zelfDicht(s, i, 'Met de hand gesloten');
      else if (i.status === 'open') klaar(s, r, i, melding(s.zaken[i.zaak].m));
    }
    if (p && ['plaats', 'onderweg'].includes(p.status)) {
      if (p.status === 'onderweg') p.status = 'over';
      else p.eenheid = undefined;
    }
    e.voorpost = undefined;
    naarHuis(s, r, e);
    logt(s, wieNr(wie), `${e.id} met de hand teruggezet`, { eenheid: e.id });
    return;
  }
  if (e.status === 'BD') {
    if (wat === 'in' && e.stuk) {
      roep(s, e, wie, 'Zijn jullie weer inzetbaar?');
      zeg(`Nee, onze wagen staat nog in de garage. Nog ${minuten(Math.max(1, Math.round((e.stuk - s.tijd) / 60)))}.`);
    } else if (wat === 'in') {
      e.status = rust(v);
      e.plek = v.thuis;
      roep(s, e, wie, 'Kunnen jullie eerder beginnen?');
      zeg('Wij zijn in dienst.');
    }
    return;
  }
  switch (wat) {
    case 'zien':
      roepOp('Wat zien jullie daar?');
      zeg(
        !hier
          ? e.rit && i
            ? `Wij zijn er nog niet. Nog ${minuten(over(s, e))}.`
            : 'Wij staan nu nergens bij.'
          : !echt
            ? 'Wij zien hier niets bijzonders.'
            : [echt.m.eerste, echt.m.feit.gebeurd && `${vul(echt.m.feit.gebeurd, echt.w)}.`].filter(Boolean).join(' '),
      );
      break;
    case 'gewonden': {
      roepOp('Zijn er gewonden?');
      const l = echt ? patienten(s, echt.z.id) : [];
      zeg(
        !hier
          ? 'Dat weten wij nog niet, wij zijn er nog niet.'
          : !l.length
            ? 'Nee, wij zien geen gewonden.'
            : `Ja, ${l.length === 1 ? 'één' : l.length}. ${l.map((x) => `${x.sekse === 'm' ? 'Man' : 'Vrouw'} van ongeveer ${x.oud}, ${x.wat[0].toLowerCase()}${x.wat.slice(1)}`).join('. ')}.`,
      );
      break;
    }
    case 'nodig': {
      roepOp('Hebben jullie nog hulp nodig?');
      if (!echt) {
        zeg(
          hier
            ? 'Nee, hier is niets te doen.'
            : i
              ? 'Dat kunnen wij pas zeggen als wij er zijn.'
              : 'Nee, wij zijn vrij.',
        );
        break;
      }
      const mist = tekort(nodigNu(echt.z), aanwezig(s, echt.z)),
        komt = i!.eenheden.filter((x) => eenheid(s, x).status !== 'TP').map((x) => vast(x).rol),
        nog = tekort(mist, komt),
        ext = externBij(echt.m).filter((x) => echt.z.extern[x]?.gebeld === undefined && !echt.z.extern[x]?.op);
      zeg(
        nog.length
          ? `Ja, graag nog ${nog.map((x) => ROLVRAAG[x.rol[0]]).join(' en ')}.`
          : ext.length
            ? `Ja, kun je ${EXTERN[ext[0]].bel} bellen?`
            : mist.length
              ? 'Wij wachten op wie er al onderweg is.'
              : 'Nee, wij redden het zo.',
      );
      break;
    }
    case 'duurt':
      roepOp('Hoe lang hebben jullie nog nodig?');
      zeg(
        e.status === 'OV' || e.status === 'AZ'
          ? `Nog ${minuten(Math.max(1, Math.round(((e.tot ?? s.tijd) - s.tijd) / 60)))}, dan zijn wij vrij.`
          : e.rit && i
            ? `Wij rijden nog ${minuten(over(s, e))}.`
            : echt && i?.klaarOp
              ? `Ongeveer ${minuten(Math.max(1, Math.round((i.klaarOp - s.tijd) / 60)))}.`
              : echt
                ? 'Dat is nog niet te zeggen.'
                : 'Wij zijn vrij.',
      );
      break;
    case 'veilig': {
      roepOp('Is het veilig bij jullie?');
      const f = echt?.m.feit;
      zeg(
        !hier
          ? 'Dat weten wij nog niet.'
          : !f
            ? 'Ja, hier is niets aan de hand.'
            : f.wapens
              ? `Wij hebben het onder controle. Let op: ${vul(f.wapens, echt!.w).toLowerCase()}.`
              : f.gas
                ? `Wij houden afstand. ${vul(f.gas, echt!.w)}.`
                : f.rijbaan
                  ? `Het verkeer is een risico. ${vul(f.rijbaan, echt!.w)}.`
                  : 'Ja, de situatie is veilig.',
      );
      break;
    }
    case 'verdachte':
      roepOp('Is er een verdachte?');
      zeg(
        boef?.weg !== undefined && (e.status === 'VV' || e.status === 'OV')
          ? `Ja, bij ons in de auto. ${boef.wie ? `${boef.wie}.` : 'Hij is rustig.'}`
          : echt?.m.verdacht
            ? `Ja. ${echt.m.verdacht.wie}. Wij nemen hem straks mee.`
            : echt?.m.feit.dader
              ? `${vul(echt.m.feit.dader, echt.w)}.`
              : hier
                ? 'Nee, wij hebben hier geen verdachte.'
                : 'Daar weten wij nog niets van.',
      );
      break;
    case 'omkeren':
      roepOp('Jullie hoeven niet meer te komen.');
      if (i && ['AL', 'AR', 'UG', 'AV', 'TP'].includes(e.status)) {
        zeg(e.status === 'TP' ? 'Begrepen, wij gaan hier weg.' : 'Begrepen, wij draaien om.', true);
        noteer(s, i, wieNr(wie), `${e.id} teruggeroepen`);
        los(s, r, i, e);
      } else
        zeg(
          e.status === 'VV' || e.status === 'OV'
            ? 'De verdachte zit al bij ons. Wij brengen hem eerst weg.'
            : e.status === 'NZ' || e.status === 'AZ'
              ? 'Wij hebben een patiënt bij ons. Wij maken dit eerst af.'
              : 'Begrepen, wij blijven vrij.',
          true,
        );
      break;
    case 'voorzichtig':
      roepOp('Wees voorzichtig, het kan gevaarlijk zijn.');
      zeg('Begrepen, wij letten goed op.', true);
      break;
    case 'info': {
      const l = i ? verteld(s, i).slice(0, 4) : [];
      if (!i || !l.length) {
        roepOp('Ik heb nog geen extra informatie van de melder.');
        zeg('Begrepen, wij horen het graag.', true);
        break;
      }
      roepOp(`Van de melder: ${l.join('. ')}.`);
      i.gebrieft = true;
      zeg('Begrepen, daar hebben wij wat aan.', true);
      break;
    }
    case 'positie':
      roepOp('Waar zijn jullie nu?');
      zeg(
        e.status === 'TP'
          ? `Wij zijn ter plaatse, ${plek(e.plek).straat}.`
          : e.rit
            ? `Wij rijden nog, over ${minuten(over(s, e))} zijn we bij ${plek(e.rit.naar).straat}.`
            : e.status === 'AL'
              ? 'Wij stappen nu in.'
              : `Wij staan bij ${plekNaam(e.plek)}.`,
      );
      break;
    case 'sitrep': {
      roepOp('Hoe is het bij jullie?');
      if (e.sa?.length) {
        const q = e.sa.shift()!;
        if (!e.sa.length) e.sa = undefined;
        zend(s, e, q, 3);
        break;
      }
      if (e.status === 'TP' && i) {
        const { z, m, w } = zaakVan(s, i.zaak);
        if (m.geen || !goedePlek(i, w)) {
          zeg('Wij zien hier nog steeds niets.');
          break;
        }
        const mist = tekort(nodigNu(z), aanwezig(s, z));
        zeg(
          p?.status === 'plaats'
            ? p.bekend === undefined
              ? 'Wij onderzoeken de patiënt nog.'
              : `Patiënt is ${p.kleur === 1 ? 'zwaargewond of ernstig ziek' : 'stabiel'}. Nog ${minuten(Math.max(1, Math.round(((p.klaar ?? s.tijd) - s.tijd) / 60)))}, dan kunnen wij rijden.`
            : mist.length
              ? `Wij wachten nog op ${mist.map((x) => ROLVRAAG[x.rol[0]]).join(' en ')}.`
              : i.klaarOp
                ? `Alles onder controle. Nog ongeveer ${minuten(Math.max(1, Math.round((i.klaarOp - s.tijd) / 60)))}.`
                : 'Wij zijn nog bezig.',
        );
      } else
        zeg(
          e.status === 'VV'
            ? `De verdachte is rustig. Over ${minuten(over(s, e))} zijn wij er.`
            : e.status === 'OV'
              ? 'Wij dragen de verdachte nu over.'
              : e.status === 'NZ'
                ? `De patiënt is stabiel. Over ${minuten(over(s, e))} zijn wij er.`
                : e.status === 'AZ'
                  ? 'Wij dragen de patiënt nu over.'
                  : e.status === 'AR'
                    ? `Nog onderweg, ongeveer ${minuten(over(s, e))}.`
                    : e.status === 'AL'
                      ? 'Wij stappen nu in.'
                      : 'Rustig hier, wij zijn vrij.',
        );
      break;
    }
    case 'code':
      roepOp('Mag ik jullie patiëntcode?');
      if (!p) zeg('Wij hebben geen patiënt.');
      else if (p.bekend === undefined) zeg('Nog niet, wij zijn net begonnen.');
      else {
        p.gemeld ??= s.tijd;
        const k = ziekenhuisKeuzes(s, p)[0];
        zeg(`Dat is ${patCode(p)}, voor de ${AFD[p.afd].toLowerCase()}. Het liefst naar ${plekNaam(k.plek.id)}.`);
      }
      break;
    case 'arts': {
      roep(s, e, wie, 'Is de arts vrij voor een volgende melding?');
      if (v.rol !== 'MMT') {
        zeg('Wij hebben geen arts bij ons.');
        break;
      }
      zeg(
        vrij(e)
          ? 'De arts is vrij.'
          : e.status === 'AZ'
            ? 'Over een paar minuten is de arts vrij.'
            : p && s.zaad % 3
              ? 'De arts blijft bij de patiënt tot het ziekenhuis.'
              : 'Ja, de ambulance redt het alleen. Geef maar een volgrit.',
      );
      break;
    }
    case 'volgrit':
      roep(s, e, wie, 'Er wacht een volgende melding op jullie.');
      if (e.status === 'NZ' && v.rol === 'MMT' && !(s.zaad % 3)) {
        zeg('Begrepen, wij zijn nu vrij.');
        naarHuis(s, r, e);
      } else if (['NZ', 'AZ', 'TP', 'VV', 'OV'].includes(e.status)) {
        e.volgrit = true;
        if ((e.status === 'AZ' || e.status === 'OV') && e.tot) e.tot = Math.min(e.tot, s.tijd + 100);
        zeg('Begrepen, wij maken het kort.');
      } else zeg('Wij zijn al vrij.');
      break;
    case 'post':
      if (!vrij(e)) break;
      roep(s, e, wie, 'Ga maar terug naar je post.');
      e.voorpost = undefined;
      naarHuis(s, r, e);
      zeg('Begrepen, wij rijden terug.');
      break;
    case 'uit':
      if (!vrij(e)) break;
      roep(s, e, wie, 'Jullie mogen uit dienst.');
      buiten(s, e);
      break;
    case 'in':
      break;
  }
}

/* ---------- De wereld ---------- */
/** Wie er is geweest of er nu staat. Een ambulance die met een patiënt vertrok, telt mee. */
const aanwezig = (s: Spel, z: Zaak): Rol[] =>
  [
    ...new Set([
      ...s.incidenten
        .filter((x) => x.zaak === z.id && goedePlek(x, zaakVan(s, z.id).w))
        .flatMap((x) => x.eenheden)
        .filter((x) => eenheid(s, x).status === 'TP'),
      ...z.geweest,
    ]),
  ].map((x) => vast(x).rol);

/** Een nieuwe melding: vanaf nu gaat de telefoon. */
function komtBinnen(s: Spel, r: Routes, mid: string, w: number): void {
  const zid = id(s, 'z'),
    m = melding(mid);
  s.zaken[zid] = {
    id: zid,
    m: mid,
    w,
    begon: s.tijd,
    gemist: 0,
    extra: [],
    extern: {},
    geweest: [],
    ...(m.dubbel ? { dubbelOp: s.tijd + 100 + kans(s) * 120 } : {}),
    ...(m.rit ? { op: s.tijd + Math.ceil((opKlok(s, s.tijd) + m.rit.over) / 300) * 300 - opKlok(s, s.tijd) } : {}),
    ...(m.cel ? { boef: { wie: '' } } : {}),
  };
  if (m.jacht) {
    if (!beginJacht(s, r, zid)) delete s.zaken[zid];
    return;
  }
  maakPatienten(s, s.zaken[zid]);
  bel(s, zid, 'eerste');
  if (m.lastig) tweedeErbij(s, m);
  if (s.patienten.length > 260)
    s.patienten = s.patienten.filter(
      (p, k) => k > 130 || !s.zaken[p.zaak].klaar || p.status === 'plaats' || p.status === 'onderweg',
    );
}
/** Bij twee tegelijk komt er meteen een tweede spoedmelding, als er genoeg eenheden voor allebei zijn. */
function tweedeErbij(s: Spel, m: Melding): void {
  const rollen = vloot().map((v) => v.rol);
  const kan = (m.lastig?.tegelijk ?? [])
    .flatMap((x) => vindMelding(x) ?? [])
    .filter((x) => !x.uit && past(x) && !tekort([...m.nodig, ...x.nodig], rollen).length);
  if (!kan.length) return;
  const x = kan[Math.floor(kans(s) * kan.length)];
  s.rooster = [{ t: s.tijd + TWEEDE, m: x.id, w: verseWaar(s, x) }, ...s.rooster];
}
/** Wie lang genoeg aan de lijn blijft, hoort vanzelf dat het verhaal verandert. */
function draaiVerhaal(s: Spel, g: Gesprek): void {
  const { z, m, w } = zaakVan(s, g.zaak);
  if (!m.lastig) return;
  const t = draaitVanzelf(z, m, s.tijd - g.opgenomen!);
  if (!t) return;
  verhaalOm(s, g, m);
  zegt(s, g, 'b', vul(t, w));
  const i = s.incidenten.find((x) => x.id === g.incident);
  if (i)
    for (const v of m.lastig.draai!.weer) {
      const f = feiten(s, g, v);
      if (f) noteer(s, i, wieNr(g.door ?? EERST), f);
    }
}
/** Eén stap van de wereld. `dt` in spelseconden. */
export function stap(s: Spel, dt: number, r: Routes): void {
  if (s.afgelopen) return;
  s.tijd += dt;
  if (s.vaart === 0 && s.stilTot !== undefined && s.tijd >= s.stilTot) {
    s.vaart = s.naStil ?? 1;
    delete s.stilTot;
    delete s.naStil;
    delete s.stilDoor;
    opnieuwPlannen(s);
  }
  if (s.gepland < s.inst.duur - 240 && s.tijd > s.gepland - 1800) plan(s);
  if (s.les) lesTik(s);
  while (s.rooster.length && s.rooster[0].t <= s.tijd) {
    const x = s.rooster.shift()!;
    komtBinnen(s, r, x.m, x.w);
  }
  bezorg(s);
  for (const p of s.porto)
    if (p.open && s.tijd - p.t >= 2) {
      delete p.open;
      const e = eenheid(s, p.eenheid);
      zend(
        s,
        e,
        {
          tekst: zegtEenheid(
            p.tekst,
            weet(s, e)
              .filter((x) => !/^(Jullie|Incident|Er zijn genoeg)/.test(x))
              .map((x) => x.replace(/^Van de melder: /, '')),
            kans(s),
          ),
          af: true,
        },
        1,
      );
    }
  for (const z of Object.values(s.zaken)) {
    if (z.klaar) continue;
    if (z.terugOp !== undefined && s.tijd >= z.terugOp) {
      z.terugOp = undefined;
      if (!s.incidenten.some((i) => i.zaak === z.id)) bel(s, z.id, 'terug');
    }
    if (z.dubbelOp !== undefined && s.tijd >= z.dubbelOp) {
      z.dubbelOp = undefined;
      if (s.incidenten.some((i) => i.zaak === z.id && i.status === 'open')) bel(s, z.id, 'dubbel');
    }
    for (const [x, e] of Object.entries(z.extern) as [ExternId, NonNullable<Zaak['extern'][ExternId]>][])
      if (e.komt !== undefined && e.er === undefined && s.tijd >= e.komt) {
        e.er = s.tijd;
        const i = s.incidenten.find((q) => q.zaak === z.id && q.status !== 'gesloten');
        if (i) noteer(s, i, 'SYS', `${EXTERN[x].naam} is ter plaatse`);
      }
  }
  for (const g of s.gesprekken)
    if (g.status === 'belt' && s.tijd - g.begon > (g.soort === 'dubbel' ? 80 : 110)) {
      g.status = 'gemist';
      g.einde = s.tijd;
      if (g.soort !== 'dubbel') {
        const z = s.zaken[g.zaak];
        z.gemist++;
        if (z.gemist === 1) z.terugOp = s.tijd + 30;
        else beoordeel(s, g.zaak);
      }
    }
  for (const g of s.gesprekken)
    if (g.bezig && s.tijd - (g.vraagOp ?? 0) >= 1.2) {
      if (!g.chat && (g.status === 'klaar' || g.status === 'gemist')) g.bezig = false;
      else if (g.extern) noteert(s, g);
      else zegtBeller(s, g);
    }
  for (const g of s.gesprekken)
    if (g.status === 'gesprek' && !g.bezig && !g.extern && g.soort !== 'dubbel') draaiVerhaal(s, g);
  for (const g of s.gesprekken)
    if (g.status === 'wacht' && s.tijd - g.wachtOp! > 180) {
      zegt(s, g, 's', 'De beller heeft opgehangen');
      ophangen(s, g);
    }

  const uur = uurNu(s);
  for (const e of s.eenheden) {
    const i = s.incidenten.find((x) => x.id === e.incident),
      v = vast(e.id);
    if (e.rit) {
      herijk(s, r, e);
      const p = opRit(r, e.rit, s.tijd);
      e.ll = p.ll;
      e.hoek = p.hoek;
      e.kmu = Math.round(p.kmu);
      if (s.tijd >= e.rit.begon + e.rit.duur) {
        e.plek = e.rit.naar;
        e.ll = plek(e.plek).ll;
        e.rit = undefined;
        delete e.kmu;
        if (e.status === 'AR' && i && i.ugs && e.plek === i.ugs && e.plek !== i.plek) {
          e.status = 'UG';
          logt(s, e.id, `Wacht op de verzamelplek, ${plekNaam(e.plek)}`, { incident: i.id, eenheid: e.id });
        } else if (e.status === 'AR' && i && jaagt(s, i)) {
          e.status = 'TP';
          zend(s, e, { tekst: `Wij staan klaar op de ${plek(e.plek).straat}.`, af: true, incident: i.id }, 1);
        } else if (e.status === 'AR' && i) {
          e.status = 'TP';
          aankomst(s, i, e);
        } else if (e.status === 'NZ') overdracht(s, e);
        else if (e.status === 'VV') {
          e.status = 'OV';
          e.tot = s.tijd + (e.volgrit ? 120 : 300);
          logt(s, e.id, `Met de verdachte bij ${plekNaam(e.plek)}`, { incident: e.incident, eenheid: e.id });
        } else if (e.status === 'TR') e.status = 'OP';
      }
    }
    if (e.stuk !== undefined && s.tijd >= e.stuk) {
      e.stuk = undefined;
      e.status = rust(v);
      e.plek = v.thuis;
      e.ll = plek(v.thuis).ll;
      praat(s, e, 'Onze wagen is gemaakt. Wij zijn weer inzetbaar.');
    }
    if (e.pech !== undefined) {
      if (e.status !== 'AR' || !i) e.pech = undefined;
      else if (s.tijd >= e.pech) {
        valtStil(s, r, e, i);
        continue;
      }
    }
    if (e.status === 'AL' && i) {
      const t = i.taken.findLast((x) => x.eenheid === e.id && !x.weg),
        q = t?.runs[t.runs.length - 1];
      if (q && !q.uit && s.tijd >= q.op) {
        q.uit = q.goed ? 'ok' : 'mis';
        e.mislukt = !q.goed;
        if (q.goed) e.tot = s.tijd + (e.rit || e.plek !== v.thuis ? 6 : v.uitruk) * VERTREKT[i.prio ?? 2];
        else noteer(s, i, 'SYS', `Alarmering van ${e.id} is mislukt`);
      }
      if (i.plek && e.tot !== undefined && s.tijd >= e.tot) {
        e.status = 'AR';
        vertrek(s, r, e, doelVan(i, e), i.prio ?? 2);
        if (e.rit!.duur < 1) e.rit!.duur = 5;
        if (v.pech && kans(s) < v.pech) e.pech = s.tijd + Math.max(25, e.rit!.duur * 0.4);
      }
    }
    if (e.status === 'TP' && i && e.tot !== undefined && s.tijd >= e.tot) {
      noteer(s, i, 'SYS', `${e.id} was niet nodig en is weer vrij`);
      los(s, r, i, e);
    }
    if (e.status === 'OV' && e.tot !== undefined && s.tijd >= e.tot) afgeleverd(s, r, e, i);
    if (e.status === 'AZ' && e.tot !== undefined && s.tijd >= e.tot) {
      const p = s.patienten.find((x) => x.id === e.pat);
      if (p?.status === 'onderweg' && p.eenheid === e.id) p.status = 'over';
      logt(s, e.id, 'Patiënt overgedragen, weer vrij', { eenheid: e.id });
      naarHuis(s, r, e);
    }
    for (const q of e.sa ?? [])
      if (q.vraag && !q.urgent && q.soort !== 'uitmelden' && s.tijd - q.t > 180) q.urgent = true;
    if (v.uren) {
      const dienst = heeftDienst(v, uur);
      if (dienst && e.status === 'BD' && s.tijd % 60 < dt) {
        e.status = rust(v);
        e.ll = plek(v.thuis).ll;
        e.plek = v.thuis;
        praat(s, e, `${groet(s)}, wij zijn in dienst tot ${twee(v.uren[1] % 24)}:00.`);
      }
      if (!dienst && vrij(e)) {
        if (!s.opties.uitmelden) buiten(s, e);
        else if (
          !e.sa?.some((q) => q.soort === 'uitmelden') &&
          !s.straks.some((q) => q.eenheid === e.id) &&
          !s.porto.some((q) => q.eenheid === e.id && q.soort === 'uitmelden' && s.tijd - q.t < 900)
        )
          praat(s, e, 'Onze dienst zit erop. Mogen wij naar huis?', { vraag: true, soort: 'uitmelden' });
      }
    }
  }

  rijDoor(s, r);
  stapJacht(s, r);
  surveilleer(s, r);
  leenWeg(s);
  const gezien = new Set<string>();
  for (const i of s.incidenten) {
    if (i.status !== 'open') continue;
    const { z, m, w } = zaakVan(s, i.zaak);
    if (m.geen || z.vervolg || (m.jacht && !z.jacht)) continue;
    stapOmgeving(s, i, z, m, goedePlek(i, w));
    if (m.buiten) {
      const e = z.extern[m.buiten];
      if (e?.gebeld !== undefined && s.tijd - e.gebeld > 20) {
        noteer(s, i, 'SYS', `${EXTERN[m.buiten].naam} neemt het over`);
        klaar(s, r, i, m);
      }
      continue;
    }
    if (!goedePlek(i, w)) continue;
    const incs = s.incidenten.filter((x) => x.zaak === i.zaak && x.plek === w.plek && x.status === 'open');
    if (!gezien.has(z.id)) {
      gezien.add(z.id);
      if (m.cel) haalOp(s, r, z, w, incs);
      else verzorg(s, dt, r, z, m, w, incs);
    }
    if (m.cel) continue;
    const ter = incs.flatMap((x) => x.eenheden).filter((x) => eenheid(s, x).status === 'TP'),
      eerste = ter.length ? eenheid(s, ter[0]) : undefined;
    const sinds = Object.values(i.terplaatse).sort((a, b) => a - b)[0];
    if (incs[0] === i) stapDrone(s, i, z, m, eerste, sinds);
    if (m.later && z.laterGemeld === undefined && eerste && sinds !== undefined && s.tijd - sinds > 70) {
      z.laterGemeld = s.tijd;
      const mist = tekort(
        nodigNu(z),
        i.eenheden.map((x) => vast(x).rol),
      );
      praat(s, eerste, m.later.tekst, { vraag: mist.length > 0, incident: i.id, rol: mist[0]?.rol });
      i.laatsteVraag = s.tijd;
    }
    if (m.later && z.laterGemeld === undefined) continue;
    const groeit = groei(s, i, z, m, eerste, sinds);
    const externen = externBij(m);
    if (eerste && sinds !== undefined && s.tijd - sinds > 200)
      for (const [n, x] of externen.entries()) {
        const e = (z.extern[x] ??= { keer: 0 });
        if (e.gebeld !== undefined || e.op) continue;
        const wacht = e.gevraagd === undefined ? sinds + 200 + n * 120 : e.gevraagd + 600;
        if (s.tijd < wacht) continue;
        if (e.keer >= 2) {
          e.op = true;
          e.er = s.tijd;
          praat(s, eerste, `Wij hebben zelf ${EXTERN[x].bel} gebeld.`, { incident: i.id });
        } else {
          e.keer++;
          e.gevraagd = s.tijd;
          praat(s, eerste, EXTERN[x].vraag, { vraag: true, incident: i.id, extern: x });
        }
      }
    const mist = tekort(nodigNu(z), aanwezig(s, z)),
      alleenZorg = m.nodig.every((x) => ['AMB', 'ZA'].includes(x.rol[0]));
    if (!mist.length && i.compleet === undefined && !groeit) {
      i.compleet = s.tijd;
      i.klaarOp = s.tijd + (alleenZorg ? 0 : m.duur * droneMaal(z) * korter(s));
    } else if (mist.length && eerste && !i.zonder && s.tijd - (i.laatsteVraag ?? sinds ?? s.tijd) > 200) {
      const komt = tekort(nodigNu(z), [...i.eenheden.map((x) => vast(x).rol), ...z.geweest.map((x) => vast(x).rol)]);
      i.laatsteVraag = s.tijd;
      if (komt.length && (i.keer = (i.keer ?? 0) + 1) > 6) {
        i.zonder = true;
        i.klaarOp = s.tijd + 200;
        praat(s, eerste, 'Er komt niemand meer bij. Wij lossen het zelf zo goed mogelijk op.', { incident: i.id });
      } else if (komt.length)
        praat(
          s,
          eerste,
          `Wij hebben hier nog ${komt.map((x) => (x.n > 1 ? `${x.n} keer ` : '') + ROLVRAAG[x.rol[0]]).join(' en ')} nodig.`,
          { vraag: true, incident: i.id, rol: komt[0].rol },
        );
    }
    const wachtPat = patienten(s, z.id).some((p) => p.status === 'plaats'),
      wachtExt = externen.some((x) => z.extern[x]?.er === undefined);
    if (
      i.klaarOp !== undefined &&
      s.tijd >= i.klaarOp &&
      (!mist.length || i.zonder) &&
      !wachtPat &&
      !groeit &&
      (!wachtExt || i.zonder)
    ) {
      klaar(s, r, i, m);
      continue;
    }
    // Iedereen is weg terwijl er nog iets ontbrak: na een tijdje sluit het vanzelf af, met een lager cijfer.
    if (
      i.ingezet.length &&
      !incs.some((x) => x.eenheden.length) &&
      !wachtPat &&
      s.tijd - (i.laatsteVraag ?? i.gemaakt) > 500
    )
      klaar(s, r, i, m);
  }
  // Een achtervolging begint vanzelf, dus sluit hij ook vanzelf als niemand ernaar kijkt.
  for (const i of s.incidenten)
    if (
      i.status === 'afgehandeld' &&
      s.zaken[i.zaak].jacht &&
      !i.eenheden.length &&
      s.tijd - (i.kladblok.at(-1)?.t ?? i.gemaakt) > 600
    )
      doe(s, { d: 'sluit', incident: i.id }, r);
  if (
    s.tijd > s.inst.duur &&
    !s.rooster.length &&
    !s.gesprekken.some((g) => ['belt', 'gesprek', 'wacht'].includes(g.status)) &&
    s.incidenten.every((i) => i.status === 'gesloten') &&
    !Object.values(s.zaken).some((z) => !z.klaar && z.terugOp !== undefined)
  ) {
    for (const z of Object.keys(s.zaken)) beoordeel(s, z);
    s.afgelopen = true;
  }
}

/** Een voertuig dat te lang geen onderhoud kreeg, valt onderweg stil. Een kwartier later is het weer gemaakt. */
function valtStil(s: Spel, r: Routes, e: Eenheid, i: Incident): void {
  const v = vast(e.id);
  los(s, r, i, e);
  e.status = 'BD';
  e.rit = undefined;
  e.pech = undefined;
  e.voorpost = undefined;
  e.surv = undefined;
  e.hierna = undefined;
  e.stuk = s.tijd + 900;
  noteer(s, i, 'SYS', `${e.id} staat stil met pech`);
  praat(s, e, 'Wij staan stil met pech en komen er niet. Stuur alsjeblieft een ander.', {
    vraag: true,
    urgent: true,
    incident: i.id,
    rol: [v.rol],
  });
}
function overdracht(s: Spel, e: Eenheid): void {
  const p = s.patienten.find((x) => x.id === e.pat);
  e.status = 'AZ';
  if (!p || p.eenheid !== e.id) {
    e.tot = s.tijd + (e.volgrit ? 60 : 240);
    return;
  }
  p.aan = s.tijd;
  if (isRit(s, p)) {
    e.tot = s.tijd + 300;
    return;
  }
  const zh = p.naar!.plek,
    afd = p.naar!.afd ?? p.afd;
  let tijd = p.kleur === 1 ? 420 : 540;
  if (!p.bed) {
    if (capaciteit(s, zh, afd) && plekVrij(s, zh, afd, s.tijd, s.tijd + BEZET[p.kleur])) {
      boek(s, p, zh, afd, s.tijd);
      tijd += 120;
    } else {
      tijd = 1300;
      praat(s, e, `Er is geen plek bij ${plekNaam(zh)}. Wij staan te wachten in de gang.`);
    }
  }
  e.tot = s.tijd + (e.volgrit ? tijd * 0.6 : tijd);
}
function aankomst(s: Spel, i: Incident, e: Eenheid): void {
  const { z, m, w } = zaakVan(s, i.zaak);
  logt(s, e.id, STATUS.TP.naam, { incident: i.id, eenheid: e.id });
  if (m.geen) {
    i.overbodig++;
    praat(s, e, 'Hier is geen hulp nodig. Klopt deze melding?', { vraag: true, incident: i.id });
    return;
  }
  if (m.buiten) {
    i.overbodig++;
    e.tot = s.tijd + 300;
    praat(s, e, 'Wij kunnen hier weinig doen. Dit is iets voor een andere dienst.', { incident: i.id });
    return;
  }
  if (!goedePlek(i, w)) {
    praat(s, e, 'Wij zijn ter plaatse, maar zien hier niets. Klopt het adres?', {
      vraag: true,
      urgent: true,
      incident: i.id,
    });
    return;
  }
  const al = Object.keys(i.terplaatse).map((x) => vast(x).rol),
    pat = patienten(s, z.id),
    nodig = [
      ...samen([...m.nodig, ...(m.later?.nodig ?? []), ...z.extra]),
      ...(pat.some((p) => p.arts) ? [{ rol: ['MMT'] as Rol[], n: 1 }] : []),
      ...(pat.some((p) => p.til) ? [{ rol: ['TS', 'HW'] as Rol[], n: 1 }] : []),
    ],
    open = tekort(nodig, al),
    rol = vast(e.id).rol;
  i.terplaatse[e.id] ??= s.tijd;
  i.aankomstPrio ??= i.prio;
  if (!open.some((x) => x.rol.includes(rol))) {
    if (!LEIDING.includes(rol) && rol !== 'RR') {
      i.overbodig++;
      e.tot = s.tijd + 300;
      praat(s, e, 'Er zijn hier al genoeg eenheden. Wij gaan zo weer terug.', { incident: i.id });
    }
  } else {
    // Wie de leiding heeft, vertelt wat er aan de hand is. Is een ander er eerder, dan houdt die het bij wat hij kan doen.
    const hoofd = soort(m.soort[0]).dienst,
      er = al.some((x) => ROLDIENST[x] === hoofd),
      eigen =
        ROLDIENST[rol] === hoofd || !m.nodig.some((x) => x.rol.some((q) => ROLDIENST[q] === hoofd && kanRol([q])));
    if (eigen && !er) praat(s, e, m.eerste, { incident: i.id });
    else if (!al.length)
      praat(
        s,
        e,
        ROLDIENST[rol] === 'po'
          ? `Wij zijn er als eersten en zetten de omgeving af voor de ${DIENST[hoofd].toLowerCase()}.`
          : ROLDIENST[rol] === 'am'
            ? `Wij zijn ter plaatse en wachten op de ${DIENST[hoofd].toLowerCase()}.`
            : `Wij zijn er als eersten en vangen de ${DIENST[hoofd].toLowerCase()} op.`,
        { incident: i.id },
      );
  }
  if (al.length === 0 && z.laterGemeld === undefined && !m.later) i.laatsteVraag = s.tijd;
}
function klaar(s: Spel, r: Routes, i: Incident, m: Melding): void {
  const mee = s.incidenten.filter((x) => x.zaak === i.zaak && x.status === 'open'),
    wie = mee.flatMap((x) => x.eenheden).find((x) => eenheid(s, x).status === 'TP');
  const brengt = m.verdacht
    ? mee
        .flatMap((x) => x.eenheden.map((q) => ({ x, e: eenheid(s, q) })))
        .filter(({ e }) => e.status === 'TP' && CELROL.includes(vast(e.id).rol))
        .slice(0, m.verdacht.n)
    : [];
  let gebracht = false;
  for (const { x, e } of brengt) {
    e.sa = undefined;
    const naar = maakVervolg(s, r, x, e, m);
    if (naar) {
      zend(
        s,
        e,
        {
          tekst: `${gebracht ? 'Wij nemen de tweede verdachte mee' : 'Wij zijn hier klaar en nemen de verdachte mee'} naar ${plekNaam(naar)}. De vervolgmelding hebben wij zelf gemaakt.`,
          incident: e.incident,
        },
        1,
      );
      gebracht = true;
    }
  }
  if (wie && !m.rit && !gebracht) {
    const e = eenheid(s, wie);
    if (e.sa) e.sa = undefined;
    zend(s, e, { tekst: 'Wij zijn hier klaar en gaan terug. Het incident kan dicht.', incident: i.id }, 1);
  }
  for (const x of mee) {
    for (const e of x.eenheden.map((q) => eenheid(s, q))) los(s, r, x, e);
    x.status = 'afgehandeld';
    noteer(s, x, 'SYS', 'Afgehandeld, klaar om te sluiten');
    for (const p of s.porto) if (p.incident === x.id && p.vraag) p.antwoord ??= s.tijd;
  }
}

/** Wat een nieuwe speler nu het beste kan doen. */
export function hint(s: Spel, wie = EERST): { scherm: number; tekst: string } | null {
  const g = gesprekNu(s, wie),
    i = incidentNu(s, wie),
    t = takenVan(s, wie),
    ander = t.includes('bel') ? wachtrij(s)[0] : undefined,
    stuurt = t.some((x) => x !== 'bel');
  if (g?.extern) {
    const o = s.zaken[g.zaak].extern[g.extern]?.af ? [] : nogOpen(s, g);
    return {
      scherm: 1,
      tekst: o.length
        ? `Geef door: ${INFO[o[0]].kort.toLowerCase()}.`
        : s.zaken[g.zaak].extern[g.extern]?.af
          ? 'Er komt niemand. Je kunt ophangen.'
          : 'Zij weten genoeg. Je kunt ophangen.',
    };
  }
  if (g && g.incident && ander)
    return { scherm: 1, tekst: 'Er belt nog iemand. Neem op, dan gaat je beller even in de wacht.' };
  if (g) {
    const { m } = zaakVan(s, g.zaak);
    if (g.soort === 'dubbel' && !g.incident)
      return { scherm: 1, tekst: 'Dit lijkt op een melding die je al hebt. Koppel het gesprek aan dat incident.' };
    if (!g.gevraagd.includes('adres') && !g.gevraagd.includes('paal') && !g.incident)
      return { scherm: 1, tekst: 'Vraag eerst het adres.' };
    if (!g.gevraagd.includes('gebeurd') && g.gevraagd.length < 2)
      return { scherm: 1, tekst: 'Vraag wat er is gebeurd.' };
    if (m.geen && g.gevraagd.includes('gebeurd'))
      return { scherm: 1, tekst: 'Klinkt dit als spoed? Zo niet, verwijs de beller door en hang op.' };
    if (m.rit && (!g.gevraagd.includes('waarheen') || !g.gevraagd.includes('hoelaat')))
      return { scherm: 1, tekst: `Vraag waar de ${m.cel ? 'verdachte' : 'patiënt'} heen moet en hoe laat.` };
    if (!g.incident)
      return {
        scherm: 1,
        tekst: 'Je weet genoeg om te beginnen. Kies plaats, soort en prioriteit en maak een incident.',
      };
  }
  if (
    i &&
    i.status === 'open' &&
    !i.ingezet.length &&
    i.plek &&
    i.soort &&
    i.prio &&
    !soort(i.soort).bel &&
    !soort(i.soort).inzet.some(([q]) => t.includes(ROLDIENST[q]))
  ) {
    if (!stuurt) return { scherm: 2, tekst: "Het incident staat klaar. Je collega's sturen de eenheden." };
  } else if (i && i.status === 'open' && !i.ingezet.length)
    return !i.plek || !i.soort || !i.prio
      ? { scherm: 2, tekst: 'Vul plaats, soort en prioriteit in.' }
      : soort(i.soort).bel
        ? { scherm: 2, tekst: 'Hier hoeft geen eenheid heen. Bel een instantie, of stuur ze een bericht.' }
        : i.keuze.length
          ? { scherm: 2, tekst: 'Controleer je keuze en druk op Alarmeer.' }
          : { scherm: 2, tekst: 'Druk op Voorstel, of kies zelf eenheden.' };
  if (i && i.status === 'open' && i.ingezet.length && i.keuze.some((q) => t.includes(vast(q).dienst)))
    return {
      scherm: 2,
      tekst: `Er ${i.keuze.length === 1 ? 'staat een eenheid' : `staan ${i.keuze.length} eenheden`} klaar voor ${i.id}. Druk op Alarmeer.`,
    };
  if (g) return { scherm: 1, tekst: 'Hulp rijdt al. Stel nog wat vragen en help de beller. Daarna kun je ophangen.' };
  if (ander)
    return {
      scherm: 1,
      tekst: ander.lijn === 'oms' ? 'Een brandmelder gaat af. Neem de melding aan.' : 'De telefoon gaat. Neem op.',
    };
  if (t.includes('bel') && s.gesprekken.some((x) => x.status === 'wacht'))
    return { scherm: 1, tekst: 'Er staat nog iemand in de wacht. Haal de beller terug.' };
  const sa = s.eenheden.find((e) => e.sa?.length && t.includes(vast(e.id).dienst));
  if (sa) return { scherm: 1, tekst: `${sa.id} wil iets zeggen. Druk op Kom maar.` };
  const p = s.porto.find((x) => x.vraag && x.antwoord === undefined && portoVoor(x, t));
  if (p)
    return {
      scherm: 1,
      tekst:
        p.soort === 'schaal'
          ? `${p.eenheid} vraagt je om op te schalen.`
          : p.soort === 'grip'
            ? `${p.eenheid} vraagt om GRIP ${p.x ?? 1}.`
            : p.soort === 'alert'
              ? `${p.eenheid} vraagt om een NL-Alert.`
              : p.soort === 'bestemming'
                ? `${p.eenheid} wil weten naar welk ziekenhuis.`
                : `${p.eenheid} wacht op je antwoord.`,
    };
  if (s.incidenten.some((x) => x.status === 'afgehandeld'))
    return { scherm: 2, tekst: 'Een incident is afgehandeld. Sluit het om je cijfer te zien.' };
  return null;
}

/** Alles wat nog aandacht vraagt, het dringendste eerst. */
export interface Punt {
  id: string;
  tekst: string;
  sub: string;
  ernst: 1 | 2 | 3;
  t: number;
  incident?: string;
  eenheid?: string;
  pat?: string;
  soort: 'spraak' | 'vraag' | 'alarm' | 'ziekenhuis' | 'dicht' | 'rit' | 'leeg';
}
/** Met `wie` alleen de punten die bij de taken van die speler horen. */
export function punten(s: Spel, wie?: string): Punt[] {
  const uit: Punt[] = [];
  for (const e of s.eenheden) {
    const q = e.sa?.find((x) => x.urgent) ?? e.sa?.[0];
    if (q)
      uit.push({
        id: `sa${e.id}`,
        tekst: `${e.id} wil iets zeggen`,
        sub: q.urgent ? 'Dringend' : vast(e.id).naam,
        ernst: q.urgent ? 1 : 2,
        t: q.t,
        eenheid: e.id,
        incident: q.incident,
        soort: 'spraak',
      });
    if (e.mislukt && e.incident)
      uit.push({
        id: `al${e.id}`,
        tekst: `Alarmering ${e.id} mislukt`,
        sub: 'Alarmeer opnieuw of kies een andere eenheid',
        ernst: 1,
        t: s.tijd,
        eenheid: e.id,
        incident: e.incident,
        soort: 'alarm',
      });
  }
  for (const p of s.porto)
    if (p.vraag && p.antwoord === undefined && p.soort !== 'bestemming')
      uit.push({
        id: p.id,
        tekst: `${p.eenheid} wacht op antwoord`,
        sub: p.tekst,
        ernst: 2,
        t: p.t,
        eenheid: p.eenheid,
        incident: p.incident,
        soort: 'vraag',
      });
  for (const p of s.patienten)
    if (p.status === 'plaats' && p.mee && p.gemeld !== undefined && !p.naar && !isRit(s, p) && s.opties.zorg !== 'auto')
      uit.push({
        id: `zh${p.id}`,
        tekst: `Kies een ziekenhuis voor ${patCode(p)}`,
        sub:
          s.opties.zorg === 'zelf' ? `${p.eenheid ?? 'De ambulance'} wacht hierop` : 'Anders kiest de ambulance zelf',
        ernst: s.opties.zorg === 'zelf' ? 1 : 3,
        t: p.gemeld,
        pat: p.id,
        eenheid: p.eenheid,
        soort: 'ziekenhuis',
      });
  for (const i of s.incidenten) {
    if (i.status === 'afgehandeld')
      uit.push({
        id: `di${i.id}`,
        tekst: `Incident ${i.id} kan dicht`,
        sub: i.soort ? soort(i.soort).naam : '',
        ernst: 3,
        t: i.klaarOp ?? s.tijd,
        incident: i.id,
        soort: 'dicht',
      });
    if (i.status !== 'open' || i.eenheden.length) continue;
    if (i.ingezet.length && s.patienten.some((p) => p.zaak === i.zaak && p.status === 'plaats' && p.mee)) {
      uit.push({
        id: `pa${i.id}`,
        tekst: `Er wacht nog een patiënt bij ${i.id}`,
        sub: 'Stuur een ambulance',
        ernst: 1,
        t: i.gemaakt,
        incident: i.id,
        soort: 'leeg',
      });
      continue;
    }
    if (i.rit?.op !== undefined && !i.ingezet.length && i.rit.op - s.tijd < 1200)
      uit.push({
        id: `ri${i.id}`,
        tekst: `Rit ${i.id} vertrekt om ${klok(s, i.rit.op, false)}`,
        sub: 'Er is nog geen eenheid ingedeeld',
        ernst: i.rit.op - s.tijd < 420 ? 1 : 2,
        t: i.gemaakt,
        incident: i.id,
        soort: 'rit',
      });
    else if (i.rit?.op === undefined && !i.ingezet.length && !wachtOp(s, i).length && s.tijd - i.gemaakt > 60)
      uit.push({
        id: `le${i.id}`,
        tekst:
          i.soort && soort(i.soort).bel ? `Bel een instantie voor ${i.id}` : `Incident ${i.id} heeft nog geen eenheid`,
        sub: i.soort ? soort(i.soort).naam : 'Soort nog niet gekozen',
        ernst: 2,
        t: i.gemaakt,
        incident: i.id,
        soort: 'leeg',
      });
  }
  if (wie === undefined) return uit.sort((a, b) => a.ernst - b.ernst || a.t - b.t);
  const t = takenVan(s, wie),
    inc = (x?: string): Incident | undefined => s.incidenten.find((i) => i.id === x),
    nodig = (i: Incident): Dienst[] => (i.soort ? [...new Set(soort(i.soort).inzet.map(([q]) => ROLDIENST[q]))] : []);
  // Verdeel je het werk, dan ziet iedereen wat zijn eigen dienst nog moet sturen.
  if (Object.keys(s.plekken).length > 1)
    for (const i of s.incidenten)
      if (i.status === 'open' && i.plek && i.ingezet.length && !s.zaken[i.zaak].vervolg)
        for (const d of nodig(i))
          if (
            t.includes(d) &&
            !i.ingezet.some((x) => vast(x).dienst === d) &&
            soort(i.soort!).inzet.some(([q]) => ROLDIENST[q] === d && kanRol([q]))
          )
            uit.push({
              id: `nd${d}${i.id}`,
              tekst: `${DIENST[d]} nog niet gestuurd naar ${i.id}`,
              sub: soort(i.soort!).naam,
              ernst: 2,
              t: i.gemaakt,
              incident: i.id,
              soort: 'leeg',
            });
  const mijn = (p: Punt): boolean => {
    const i = inc(p.incident),
      v = p.soort === 'vraag' ? s.porto.find((x) => x.id === p.id) : undefined;
    return p.soort === 'ziekenhuis'
      ? t.includes('am')
      : v
        ? portoVoor(v, t)
        : p.eenheid
          ? t.includes(vast(p.eenheid).dienst)
          : p.id.startsWith('nd') || !i
            ? true
            : p.soort === 'dicht'
              ? t.includes('bel') || i.ingezet.some((x) => t.includes(vast(x).dienst))
              : nodig(i).length
                ? nodig(i).some((d) => t.includes(d))
                : t.includes('bel');
  };
  return uit.filter(mijn).sort((a, b) => a.ernst - b.ernst || a.t - b.t);
}
