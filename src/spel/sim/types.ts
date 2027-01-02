/** Alles wat er in een dienst bestaat: de vorm van een spel, een gesprek, een incident en elke actie. */
import type { Bouwnut } from '../bouw';
import type { Ergermaat } from '../ergermaat';
import type { Jacht, Weer } from '../bijzonder';
import type { Drone } from '../drone';
import type { Dienst, Eenheid, Nodigrol, Spraak, Vast } from '../eenheden';
import type { EigenMelding } from '../eigen';
import type { AvondNu } from '../avond';
import type { EventNu } from '../event';
import type { Plek } from '../gebied';
import type { Buitenvraag, Info } from '../instantie';
import type { Belasting, Kamer, Opties } from '../kamer';
import type { Lastigstand } from '../lastig';
import type { Les } from '../les';
import type { Alertadvies, Griptrap, Inzet, Nodig, SoortId, Waar } from '../meldingen';
import type { Snel } from '../nummers';
import type { Grens } from '../premium';
import type { Deel } from '../realisme';
import type { Ronde } from '../ronde';
import type { Prio } from '../route';
import type { Bak } from '../uitvoering';
import type { Taak as Werk } from '../taken';
import type { Afd, ExternId, Patient } from '../zorg';
import type { Gepland } from './agenda';

/** Een echte gebeurtenis in de wereld. De speler ziet hem alleen via bellers en eenheden. */
export type Afloop = 'goed' | 'matig' | 'slecht';

export interface Zaak {
  id: string;
  m: string;
  w: number;
  begon: number;
  dubbelOp?: number;
  terugOp?: number;
  /** aantal keer opgehangen zonder hulp */ gemist: number;
  laterGemeld?: number;
  /** wanneer de eerste eenheid ter plaatse zei wat er nog mist */ mistOp?: number;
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
  /** de politie ging deels al weg en één auto wacht op de ambulance; zoveel verdachten zijn al mee */ alvast?: number;
  /** afgesproken ophaaltijd */ op?: number;
  fout?: string;
  /** gemaakt door een eenheid, als vervolg op dit incident */ vervolg?: string;
  /** door de speler zelf gemaakt, zonder beller */ zelf?: true;
  /** de speler laat iemand overbrengen: arrestanten naar de gevangenis of een patiënt naar de revalidatie */ vervoer?: true;
  /** het bed dat vrijkomt als deze patiënt vertrekt */ bed?: string;
  /** is er, en telt dus mee voor het salaris */ gebracht?: true;
  /** eigen plek van een vervolg */ waar?: Waar;
  /** agenten zonder plek voor een verdachte vroegen al om een auto */ celauto?: true;
  /** de verdachte die mee moet */ boef?: {
    wie: string;
    /** zoveel tegelijk in één voertuig; ontbreekt het, dan één */ n?: number;
    eenheid?: string;
    sinds?: number;
    weg?: number;
    over?: number;
  };
  /** hoe op tijd de politie bij een verdachte was; daar hangt van af of hij er nog is */ hoe?: Afloop;
  /** instanties die hier niets mee konden */ mis?: ExternId[];
  /** groot incident: hoe groot het nu echt is, en sinds wanneer; en wanneer om NL-Alert of GRIP is gevraagd */ groot?: {
    fase: number;
    op: number;
    alert?: number;
    grip?: number;
  };
  /** het werd zo erg dat een eenheid om een NL-Alert of GRIP vroeg: wanneer, en welke trap */ breed?: {
    /** laatste vraag */ op: number;
    alert?: number;
    advies?: Alertadvies;
    trap?: Griptrap;
  };
  /** voor welke maat al naar water is gekeken, en hoeveel liter er dan nodig is */ water?: {
    fase: number;
    wil: number;
  };
  /** wanneer de brandweer keek of er schuim of een meting nodig is */ stof?: number;
  /** hoe vaak het erger werd en wanneer voor het laatst */ erger?: {
    n: number;
    op: number;
    /** de nieuwe prioriteit */ prio?: 1 | 2;
    /** er was te laat genoeg hulp */ laat?: true;
    /** een eenheid heeft het verteld */ gemeld?: true;
    /** verandert niet meer */ uit?: true;
    /** alles was er al voordat het erger kon worden */ voor?: true;
  };
  /** wie er terug kon omdat het meeviel; een lege lijst betekent dat niemand het meldde */ mee?: {
    op: number;
    wie: string[];
  };
  /** het beheer koos hoe erg het wordt */ maat?: Ergermaat;
  /** wie gezocht werd, is van boven gezien: wanneer, wat, en of het de helikopter was */ vond?: {
    op: number;
    wat: string;
    heli?: true;
  };
  burgernet?: { t: number; op: number; /** er was een signalement */ weet: boolean; uit?: 'tip' | 'niets' };
  aed?: { op: number; er?: boolean };
  /** de drone boven dit incident */ drone?: Drone;
  /** wat een lastige beller al deed */ lastig?: Lastigstand;
  /** hoe een achtervolging afliep */ jacht?: {
    hoe: 'gepakt' | 'crash' | 'weg' | 'gestaakt';
    duur: number;
    n: number;
    /** waarom doorgaan gevaarlijk was toen hij stopte */ gevaar?: string[];
  };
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
  /** dezelfde beller nog een keer, omdat het erger werd */ weer?: true;
  extern?: ExternId;
  /** eigen naam uit de snelkieslijst */ naam?: string;
  /** getypt in de chat, houdt geen lijn bezet */ chat?: boolean;
  /** wanneer de speler eigen tekst zei; het antwoord komt even later */ vraagOp?: number;
  begon: number;
  status: 'belt' | 'gesprek' | 'wacht' | 'klaar' | 'gemist';
  /** werkplek die het gesprek voert */ door?: string;
  /** sinds wanneer de beller in de wacht staat */ wachtOp?: number;
  /** welke instanties je de beller al hebt genoemd */ verteld?: ExternId[];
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
  /** wanneer je iemand klaarzette met Hierna, terwijl er van die soort niemand vrij was */ gepland?: number;
  alarmPrio?: number;
  /** prioriteit toen de eerste eenheid aankwam: daarna telt een wijziging niet meer */ aankomstPrio?: Prio;
  alarmen: { nr: number; t: number; wie: string; eenheden: string[] }[];
  taken: Taak[];
  terplaatse: Record<string, number>;
  compleet?: number;
  klaarOp?: number;
  /** zoveel extra voertuigen helpen mee; `klaarOp` rekent daar al mee */ hulp?: number;
  /** zoveel van het werk blijft over door ademlucht, extra mensen of leiding; `klaarOp` rekent daar al mee */ steun?: number;
  status: 'open' | 'afgehandeld' | 'gesloten';
  gesloten?: number;
  laatsteVraag?: number;
  /** aantal keer om hulp gevraagd */ keer?: number;
  /** eenheden gaan zonder de rest verder */ zonder?: boolean;
  overbodig: number;
  /** eenheden die zeiden dat ze weer teruggaan; zij voeren het woord niet meer */ niets?: string[];
  ingezet: string[];
  /** je gaf door wat de melder vertelde */ gebrieft?: boolean;
  /** een voertuig viel onderweg uit: wanneer dat was, en wanneer het er had moeten zijn */ uitval?: {
    t: number;
    er: number;
  };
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
  urgent?: boolean;
  incident?: string;
  antwoord?: number;
  pat?: string;
  soort?: Spraak['soort'];
  x?: number;
  rol?: Nodigrol[];
  /** alles waar hij om vraagt; `rol` is daarvan het eerste */ hulp?: Nodig[];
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
  /** eenheden die er meer waren dan nodig: politie, brandweer, ambulance; ontbreekt als dat er geen waren */ over?: number[];
  /** het rapport; ontbreekt bij oude diensten en bij cijfers van langer geleden */ rapport?: Rapport;
}
/** Waar een cijfer uit is opgebouwd. */
export interface Rapport {
  /** cijfer per onderdeel */ delen: [Deel, number][];
  /** wat er van de 10 afging, met de reden; samen precies het verschil met het cijfer */ af: [string, number, Deel][];
  /** wat er wanneer gebeurde, in seconden vanaf de melding */ loop: [number, string][];
  /** ingezette eenheden met hun rijtijd vanaf het alarm in seconden, of null als ze niet aankwamen */ wie: [
    string,
    number | null,
  ][];
  /** de prioriteit die erbij hoorde */ prio?: Prio;
  afloop: Afloop;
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

/** Een verdachte die jouw politie in de cel zette. */
export interface Cel {
  plek: string;
  incident: string;
  van: number;
  tot: number;
  /** de zaak waarin hij naar de gevangenis gaat */ mee?: string;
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
  /** soort avond die het beheer koos */ avond?: AvondNu;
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
  /** soort avond: deze meldingen komen er extra bij */ avond?: AvondNu;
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
  rooster: {
    t: number;
    m: string;
    w: number;
    /** wilde al bellen, maar er was geen ruimte */ sinds?: number;
    /** op deze plek in plaats van een willekeurige */ waar?: Waar;
  }[];
  gesprekken: Gesprek[];
  incidenten: Incident[];
  eenheden: Eenheid[];
  patienten: Patient[];
  bedden: Bed[];
  /** wie er door jouw politie in de cel zit */ cellen?: Cel[];
  /** hoeveel verdachten er zijn vrijgelaten omdat er geen cel was */ vrijgelaten?: number;
  porto: Porto[];
  straks: Omit<Porto, 'id' | 'dienst'>[];
  kanaal: Record<Dienst, number>;
  cijfers: Cijfer[];
  log: Logregel[];
  actief: Record<string, string | undefined>;
  plekken: Record<string, Werkplek>;
  /** eigen surveillanceroutes */ rondes?: Ronde[];
  /** geplande inzetten, en wanneer de volgende wordt aangekondigd */ agenda?: Gepland[];
  agendaOp?: number;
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
  | /** deze voertuigen oefenen nu, en alle andere niet */ { d: 'oefen'; ids: string[] }
  | /** wat uitgebreide posten hun voertuigen en cellen geven */ {
      d: 'bouw';
      posten: { id: string; cellen?: number; bouw?: Bouwnut; partner?: boolean }[];
    }
  | /** een voertuig krijgt een andere post; staat het stil, dan rijdt het er meteen heen */ {
      d: 'stal';
      id: string;
      post: string;
      naam: string;
    }
  | /** een voertuig krijgt een andere diensttijd; `null` is de hele dag */ {
      d: 'uren';
      id: string;
      uren: [number, number] | null;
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
  | /** de beller blijft aan de lijn, terwijl jij iemand anders belt */ { d: 'wacht' }
  | /** zeg tegen de beller dat deze instantie komt */ { d: 'vertel'; wie: ExternId }
  | { d: 'vraag'; id: string }
  | { d: 'zeg'; tekst: string }
  | { d: 'voor'; veld: Voor }
  | { d: 'maak' }
  | /** een straat die de speler opzocht en die nog niet in de dienst zat */ { d: 'plek'; p: Plek }
  | /** een incident zonder gesprek */ { d: 'nieuw'; veld: Voor }
  | { d: 'koppel'; incident: string }
  | { d: 'kies'; incident: string }
  | { d: 'form'; incident: string; veld: Voor }
  | { d: 'gevaar'; incident: string; wat: string }
  | { d: 'notitie'; incident: string; tekst: string }
  | { d: 'keuze'; incident: string; eenheid: string }
  /** met `bericht` alles waar een eenheid in dat bericht om vroeg */
  | { d: 'voorstel'; incident: string; rol?: Nodigrol[]; bericht?: string }
  | { d: 'leeg'; incident: string }
  | { d: 'alarmeer'; incident: string }
  | { d: 'opnieuw'; incident: string; eenheid: string }
  | { d: 'terugroep'; incident: string; eenheid: string }
  | /** een eenheid die naar iets minder dringends rijdt, gaat meteen naar dit incident */ {
      d: 'omleid';
      incident: string;
      eenheid: string;
    }
  | { d: 'sluit'; incident: string; premiumSluiten?: boolean }
  | /** het werk is meteen klaar; `mag` komt van de server en zegt of een medespeler betaalde */ {
      d: 'afrond';
      incident: string;
      ref?: string;
      mag?: boolean;
    }
  | { d: 'kom'; eenheid: string }
  | { d: 'porto'; id: string; /** in plaats van Begrepen */ zeg?: 'goed' | 'hoogte' }
  | { d: 'opdracht'; eenheid: string; wat: Opdracht }
  | { d: 'vrijuit'; eenheid: string; tekst: string }
  | /** zet een andere bak op een haakarmvoertuig dat op zijn post staat */ { d: 'bak'; eenheid: string; bak: Bak }
  | { d: 'voorpost'; eenheid: string; plek: string }
  | /** deelt een eenheid in bij een geplande inzet, of haalt hem eraf; zonder eenheid vult het spel aan */ {
      d: 'agenda';
      id: string;
      eenheid?: string;
    }
  | /** met een verdachte bij een vol bureau: naar een ander bureau, of zonder `naar` vrijlaten */ {
      d: 'arrestant';
      eenheid: string;
      naar?: string;
    }
  | /** haalt arrestanten op bij een bureau en brengt ze naar een gevangenis */ {
      d: 'haal';
      van: string;
      naar: string;
      eenheid: string;
    }
  | /** brengt een patiënt van het ziekenhuis naar de revalidatie */ {
      d: 'breng';
      pat: string;
      naar: string;
      eenheid: string;
    }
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
  | /** `met` gaat op in `incident` */ { d: 'samen'; incident: string; met: string }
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
  | /** rondjes rijden in de buurt van waar hij nu is; `po` is alle politie */ {
      d: 'surveilleer';
      eenheid: string;
      aan: boolean;
      /** een eigen route in plaats van rondjes door de buurt */ ronde?: string;
    }
  | /** de eigen surveillanceroutes, na een wijziging */ { d: 'rondes'; lijst: Ronde[] }
  | { d: 'weer'; w: Weer | null }
  | { d: 'feest'; aan: boolean; /** oudejaarsavond begon of eindigde */ vanzelf?: boolean }
  | /** een andere soort avond, of `null` voor standaard */ { d: 'avond'; a: AvondNu | null; vanzelf?: boolean }
  | { d: 'belasting'; b: Belasting; druk?: Instelling['drukte'] }
  | { d: 'optie'; o: Partial<Opties> }
  | { d: 'werkplek'; wie: string; plek?: Werkplek }
  | { d: 'extra'; m: string; w: number; /** wordt het erger, als het beheer dat koos */ e?: Ergermaat }
  | /** in de leerdienst: deze uitleg is gelezen, of verder zonder uitleg */ { d: 'les'; stap: string }
  | { d: 'lesdoor' }
  | /** nieuwe lijst met meldingen van het beheer */ { d: 'eigen'; l: EigenMelding[] }
  | { d: 'grens'; g: Grens | null }
  | /** lastige meldingen aan of uit */ { d: 'lastig'; aan: boolean }
  | /** een geplande avond begint of stopt */ { d: 'event'; e: EventNu | null }
  | /** laat een eenheid gaan die er eerder is dan wie klaarstaat */ { d: 'wissel'; incident: string }
  | /** stuurt terug wie volgens de eenheid niet nodig is */ { d: 'mee'; incident: string }
  | { d: 'stop' };
