/** Hoe echt het spel aanvoelt: wat bellers en eenheden doen, en hoe streng het cijfer is. Aan te passen in het beheer bij Realisme. */

/** De onderdelen waar een cijfer uit bestaat. */
export type Deel =
  | 'gesprek'
  | 'uitvraag'
  | 'locatie'
  | 'veiligheid'
  | 'prioriteit'
  | 'alarm'
  | 'inzet'
  | 'communicatie'
  | 'samenwerking'
  | 'afloop'
  | 'nazorg';
export const DEEL: Record<Deel, { naam: string; uitleg: string }> = {
  gesprek: { naam: 'Gespreksvoering', uitleg: 'Snel opnemen, aanwijzingen geven en goed doorverwijzen.' },
  uitvraag: { naam: 'Uitvraag', uitleg: 'Vragen wat er voor deze melding toe doet.' },
  locatie: { naam: 'Locatie', uitleg: 'Het juiste adres vaststellen en doorgeven.' },
  veiligheid: {
    naam: 'Veiligheid',
    uitleg: 'Vragen naar gevaar en wapens, en op tijd stoppen als het te gevaarlijk wordt.',
  },
  prioriteit: { naam: 'Soort en prioriteit', uitleg: 'De juiste soort melding en de juiste haast.' },
  alarm: { naam: 'Alarmeren', uitleg: 'Hoe snel na het opnemen er iemand op weg ging.' },
  inzet: { naam: 'Inzet', uitleg: 'De juiste eenheden, genoeg en niet te veel.' },
  communicatie: { naam: 'Communicatie', uitleg: 'Eenheden antwoorden en vertellen wat je weet.' },
  samenwerking: { naam: 'Samenwerking', uitleg: 'Hulp van andere diensten en instanties, en opschalen.' },
  afloop: { naam: 'Afhandeling', uitleg: 'Of de hulp er op tijd was en of het onder controle bleef.' },
  nazorg: { naam: 'Nazorg', uitleg: 'Het juiste ziekenhuis, vervoer en afronden.' },
};
export const DELEN = Object.keys(DEEL) as Deel[];

export interface RealismeRegels {
  /** bij hoeveel procent van de bellers je emotie hoort */ emotie: number;
  /** na zoveel seconden vertelt of vraagt een beller iets uit zichzelf; 0 is nooit */ spontaan: number;
  /** kans in procenten dat de lijn met een gehaaste beller wegvalt */ wegval: number;
  /** zoveel seconden laat iemand de telefoon overgaan */ ophang: number;
  /** zoveel seconden blijft iemand in de wacht */ wacht: number;
  /** na zoveel seconden belt iemand terug die geen hulp kreeg */ terugbel: number;
  /** hoeveel procent van de gewone berichten over de porto komt */ porto: number;
  /** na zoveel seconden wordt een vraag over de porto dringend */ dringend: number;
  /** eenheden vertellen tussendoor hoe het gaat */ sitrep: boolean;
  /** diensten melden dat ze samen afstemmen */ samen: boolean;
  /** hoe vaak er iets onverwachts gebeurt, zoals een tweede beller of een melding die meevalt, in procenten van gewoon */ onverwacht: number;
  /** hoe lang het werk ter plaatse duurt, in procenten van gewoon */ werk: number;
  /** hoeveel procent eerder het werk klaar is met één extra voertuig */ hulp: number;
  /** zoveel extra voertuigen helpen hooguit mee */ extra: number;
  /** zoveel minuten duurt het werk ter plaatse hooguit, vanaf dat alle hulp er is; 0 is geen grens */ duur: number;
  /** hoeveel tijd een speler krijgt voor een 10, in procenten van gewoon */ tijd: number;
  /** hoe zwaar elk onderdeel telt, in procenten van gewoon */ weging: Record<Deel, number>;
}
const gelijk = (): Record<Deel, number> => Object.fromEntries(DELEN.map((k) => [k, 100])) as Record<Deel, number>;
export const STANDAARDREALISME: RealismeRegels = {
  emotie: 100,
  spontaan: 90,
  wegval: 14,
  ophang: 110,
  wacht: 180,
  terugbel: 35,
  porto: 100,
  dringend: 180,
  sitrep: true,
  samen: true,
  onverwacht: 100,
  werk: 100,
  hulp: 30,
  extra: 3,
  duur: 0,
  tijd: 100,
  weging: gelijk(),
};
type Getal = Exclude<keyof RealismeRegels, 'sitrep' | 'samen' | 'weging'>;
/** Wat elk getal mag zijn, en hoe het heet in het beheer. Een 0 bij `nul` betekent nooit. */
export const REALISMEVELD: Record<
  Getal,
  { naam: string; uitleg: string; eenheid: '%' | 'sec' | 'min' | 'stuks'; min: number; max: number; nul?: true }
> = {
  emotie: {
    naam: 'Bellers met emotie',
    uitleg: 'De rest klinkt kalm. Wat ze weten, blijft gelijk.',
    eenheid: '%',
    min: 0,
    max: 100,
  },
  spontaan: {
    naam: 'Uit zichzelf iets vertellen',
    uitleg: 'Na zoveel seconden vertelt een beller iets extra of vraagt hij waar de hulp blijft. Bij 0 nooit.',
    eenheid: 'sec',
    min: 30,
    max: 600,
    nul: true,
  },
  wegval: {
    naam: 'Lijn valt weg',
    uitleg: 'Kans bij een gehaaste beller, na tweeënhalve minuut. Hij belt altijd terug.',
    eenheid: '%',
    min: 0,
    max: 100,
  },
  ophang: {
    naam: 'Telefoon laten overgaan',
    uitleg: 'Neemt niemand op, dan hangt de beller na zoveel seconden op.',
    eenheid: 'sec',
    min: 45,
    max: 600,
  },
  wacht: {
    naam: 'In de wacht blijven',
    uitleg: 'Daarna hangt de beller op.',
    eenheid: 'sec',
    min: 30,
    max: 900,
  },
  terugbel: {
    naam: 'Terugbellen zonder hulp',
    uitleg: 'Wie geen hulp kreeg, belt na zoveel seconden nog een keer.',
    eenheid: 'sec',
    min: 10,
    max: 300,
  },
  porto: {
    naam: 'Gewone berichten over de porto',
    uitleg: 'Vragen en dringende berichten komen altijd.',
    eenheid: '%',
    min: 0,
    max: 100,
  },
  dringend: {
    naam: 'Wanneer een vraag dringend wordt',
    uitleg: 'Zo lang wacht een eenheid rustig op antwoord.',
    eenheid: 'sec',
    min: 30,
    max: 900,
  },
  onverwacht: {
    naam: 'Onverwachte gebeurtenissen',
    uitleg: 'Een tweede beller of een melding die meevalt. Bij 0 nooit, 100 is standaard. Pech stel je in bij Rijden.',
    eenheid: '%',
    min: 0,
    max: 300,
  },
  werk: {
    naam: 'Hoe lang het werk ter plaatse duurt',
    uitleg:
      'Telt vanaf dat alle hulp ter plaatse is, ook voor het helpen van een patiënt. Bij 50 is elke melding twee keer zo snel klaar, bij 200 duurt hij twee keer zo lang.',
    eenheid: '%',
    min: 25,
    max: 300,
  },
  hulp: {
    naam: 'Sneller klaar met een extra voertuig',
    uitleg:
      'Zoveel tijd gaat eraf bij één voertuig meer dan nodig, als het van de juiste soort is. Met meer extra gaat het nog sneller. Bij 0 maakt extra hulp niets uit.',
    eenheid: '%',
    min: 0,
    max: 45,
  },
  extra: {
    naam: 'Hoeveel extra voertuigen meehelpen',
    uitleg: 'Zoveel voertuigen boven wat nodig is, maken het werk korter. Komen er meer, dan scheelt dat niets meer.',
    eenheid: 'stuks',
    min: 1,
    max: 5,
  },
  duur: {
    naam: 'Hoe lang een melding hooguit duurt',
    uitleg:
      'Telt vanaf dat alle hulp ter plaatse is, ook voor het helpen van een patiënt. Wachten op een instantie en de rit naar het ziekenhuis tellen niet mee. Bij 0 geen grens.',
    eenheid: 'min',
    min: 2,
    max: 60,
    nul: true,
  },
  tijd: {
    naam: 'Tijd voor een goed cijfer',
    uitleg:
      'Geldt voor opnemen, alarmeren, aankomen en antwoorden. Bij 150 krijgt een speler anderhalf keer zoveel tijd.',
    eenheid: '%',
    min: 50,
    max: 300,
  },
};
/** Hoe de eenheid achter een getal staat. */
export const EENHEID = { '%': '%', sec: ' seconden', min: ' minuten', stuks: ' stuks' } as const;
export const REALISMEGETAL = Object.keys(REALISMEVELD) as Getal[];

/** Drie moeilijkheden om mee te beginnen. De weging en hoe lang een melding duurt, blijven wat ze waren. */
/** Hoe lang een melding duurt, staat los van de moeilijkheid. */
type Duur = 'duur' | 'werk' | 'hulp' | 'extra';
const DUUR: Duur[] = ['duur', 'werk', 'hulp', 'extra'];
export type Niveau = 'rustig' | 'gewoon' | 'zwaar';
export const NIVEAUNAAM: Record<Niveau, string> = { rustig: 'Rustig', gewoon: 'Standaard', zwaar: 'Zwaar' };
export const NIVEAU: Record<Niveau, Omit<RealismeRegels, 'weging' | Duur>> = {
  rustig: {
    emotie: 50,
    spontaan: 150,
    wegval: 0,
    ophang: 180,
    wacht: 300,
    terugbel: 60,
    porto: 70,
    dringend: 300,
    sitrep: true,
    samen: true,
    onverwacht: 50,
    tijd: 150,
  },
  gewoon: (({ weging: _, duur: __, werk: ___, hulp: ____, extra: _____, ...r }) => r)(STANDAARDREALISME),
  zwaar: {
    emotie: 100,
    spontaan: 60,
    wegval: 35,
    ophang: 75,
    wacht: 90,
    terugbel: 25,
    porto: 100,
    dringend: 90,
    sitrep: true,
    samen: true,
    onverwacht: 175,
    tijd: 85,
  },
};
/** Welke moeilijkheid dit precies is, of niets als er iets is aangepast. */
export const niveauVan = (r: RealismeRegels): Niveau | undefined =>
  (Object.keys(NIVEAU) as Niveau[]).find((n) =>
    (Object.keys(NIVEAU[n]) as (keyof Omit<RealismeRegels, 'weging' | Duur>)[]).every((k) => NIVEAU[n][k] === r[k]),
  );

const heel = (v: unknown, min: number, max: number): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) && n >= min && n <= max ? Math.round(n) : null;
};
/** Keurt wat het beheer instuurt. Wat ontbreekt of buiten de grens valt, wordt geweigerd. */
export function keurRealisme(ruw: unknown): RealismeRegels | { fout: string } {
  if (!ruw || typeof ruw !== 'object') return { fout: 'Deze instellingen kloppen niet.' };
  const v = ruw as Record<string, unknown>,
    uit = { sitrep: v.sitrep === true, samen: v.samen === true } as RealismeRegels;
  for (const k of REALISMEGETAL) {
    const q = REALISMEVELD[k],
      n = q.nul && heel(v[k], 0, 0) === 0 ? 0 : heel(v[k], q.min, q.max);
    if (n === null) return { fout: `${q.naam}: kies ${q.nul ? '0 of ' : ''}${q.min} tot ${q.max}.` };
    uit[k] = n;
  }
  const w = (v.weging ?? {}) as Record<string, unknown>;
  uit.weging = gelijk();
  for (const k of DELEN) {
    const n = heel(w[k], 0, 300);
    if (n === null) return { fout: `Weging van ${DEEL[k].naam.toLowerCase()}: kies 0 tot 300 procent.` };
    uit.weging[k] = n;
  }
  if (DELEN.filter((k) => uit.weging[k] > 0).length < 3)
    return { fout: 'Laat minstens drie onderdelen meetellen, anders zegt het cijfer niets.' };
  return uit;
}
/** Wat er veranderde, voor het logboek van het beheer. */
export function realismeVerschil(oud: RealismeRegels, nu: RealismeRegels): string[] {
  const n = niveauVan(nu);
  if (
    n &&
    n !== niveauVan(oud) &&
    DUUR.every((k) => oud[k] === nu[k]) &&
    DELEN.every((k) => oud.weging[k] === nu.weging[k])
  )
    return [`moeilijkheid ${NIVEAUNAAM[n].toLowerCase()}`];
  const aan = (x: boolean): string => (x ? 'aan' : 'uit');
  return [
    ...REALISMEGETAL.filter((k) => oud[k] !== nu[k]).map(
      (k) => `${REALISMEVELD[k].naam.toLowerCase()} ${nu[k]}${EENHEID[REALISMEVELD[k].eenheid]}`,
    ),
    oud.sitrep !== nu.sitrep ? `tussenberichten ${aan(nu.sitrep)}` : '',
    oud.samen !== nu.samen ? `berichten over afstemming ${aan(nu.samen)}` : '',
    ...DELEN.filter((k) => oud.weging[k] !== nu.weging[k]).map(
      (k) => `${DEEL[k].naam.toLowerCase()} telt ${nu.weging[k]}%`,
    ),
  ].filter(Boolean);
}
