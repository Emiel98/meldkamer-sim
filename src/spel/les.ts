import { vast } from './eenheden';
import { afstandM, plek } from './gebied';
import { melding, VERS, waarVan, WAREN } from './meldingen';
import {
  eenheid,
  gesprekNu,
  hint,
  incidentNu,
  magAntwoord,
  punten,
  wachtrij,
  type Gesprek,
  type Incident,
  type Spel,
} from './sim';

/** De leerdienst: drie meldingen in de vaste meldkamer, met uitleg bij elke stap. Alles volgt uit de stand van het spel, zodat je ook halverwege kunt verversen. */
export interface Les {
  /** stappen die klaar zijn */ af: string[];
  /** zaken van de drie meldingen, op volgorde */ zaken: string[];
  /** wanneer de vorige melding binnenkwam */ op: number;
  /** de speler oefent verder zonder uitleg */ door?: true;
}
const MELD = ['valtrap', 'winkeldief', 'container'],
  VAN = ['AMB', 'NH', 'TS'];
export const nieuweLes = (): Les => ({ af: [], zaken: [], op: 0 });
/** In een leerdienst is een eenheid sneller klaar, anders duurt het te lang voor je alles hebt gezien. */
export const korter = (s: Spel): number => (s.les && !s.les.door ? 0.35 : 1);

export const lesAf = (s: Spel, stap: string): void => {
  if (s.les && !s.les.af.includes(stap)) s.les.af.push(stap);
};

export interface Stap {
  id: string;
  kop: string;
  tekst: string;
  /** op welk scherm je moet zijn */ scherm?: 1 | 2 | 3 | 4 | 5;
  /** wat er wordt aangewezen: de waarde van `data-les` */ wijs?: string[];
  /** alleen lezen, met een knop om verder te gaan */ lees?: string;
}
interface Regel extends Stap {
  nu: boolean;
  klaar: boolean;
}
const zaakInc = (s: Spel, n: number): Incident | undefined => {
  const z = s.les!.zaken[n];
  return z ? s.incidenten.find((i) => i.zaak === z) : undefined;
};
const ingezet = (s: Spel, n: number): boolean => !!zaakInc(s, n)?.ingezet.length;
function regels(s: Spel): Regel[] {
  const l = s.les!,
    g: Gesprek | undefined = gesprekNu(s),
    i0 = zaakInc(s, 0),
    mijn = g && !g.extern && g.zaak === l.zaken[0] ? g : undefined,
    veld = i0 ?? s.gesprekken.find((x) => x.zaak === l.zaken[0])?.voor ?? {},
    weet = (k: string): boolean => s.gesprekken.some((x) => x.zaak === l.zaken[0] && x.gevraagd.includes(k)),
    eerste = l.zaken[0] !== undefined,
    hulp0 = ingezet(s, 0);
  const sa = s.eenheden.find((e) => e.sa?.length),
    brief =
      l.af.includes('kom') &&
      s.porto.some((p) => p.soort !== 'bestemming' && ((p.vraag && p.antwoord === undefined) || magAntwoord(s, p))),
    zh = punten(s).find((p) => p.soort === 'ziekenhuis'),
    dicht = s.incidenten.find((i) => i.status === 'afgehandeld'),
    rijdt = i0?.eenheden.map((x) => eenheid(s, x)).some((e) => ['AL', 'AR', 'TP'].includes(e.status));
  const zelf = hint(s)?.tekst ?? '',
    beller = (n: number): boolean => l.zaken.length > n && !ingezet(s, n);
  const stap = (x: Stap, nu: unknown, klaar: unknown): Regel => ({ ...x, nu: !!nu, klaar: !!klaar });
  return [
    stap(
      {
        id: 'welkom',
        kop: 'Welkom bij je leerdienst',
        tekst:
          'In ongeveer tien minuten doe je drie meldingen. De gele rand wijst steeds aan waar je moet zijn. Je kunt niets kapotmaken.',
        lees: 'Begin',
      },
      true,
      false,
    ),
    stap(
      { id: 'opnemen', kop: 'Er belt iemand', tekst: 'Neem de telefoon op.', scherm: 1, wijs: ['opnemen'] },
      eerste && wachtrij(s).length,
      s.gesprekken.some((x) => x.zaak === l.zaken[0] && x.opgenomen !== undefined) || hulp0,
    ),
    stap(
      {
        id: 'adres',
        kop: 'Eerst het adres',
        tekst: 'Vraag altijd eerst waar het is. Valt de lijn weg, dan weet je in elk geval waar hulp heen moet.',
        scherm: 1,
        wijs: ['vraag-adres'],
      },
      mijn,
      weet('adres') || hulp0,
    ),
    stap(
      {
        id: 'gebeurd',
        kop: 'Wat is er aan de hand?',
        tekst: 'Vraag wat er is gebeurd. Je kunt ook zelf een vraag typen of inspreken.',
        scherm: 1,
        wijs: ['vraag-gebeurd'],
      },
      mijn,
      weet('gebeurd') || hulp0,
    ),
    stap(
      {
        id: 'plaats',
        kop: 'Vul de plaats in',
        tekst: 'Tik op het adres achter Neem over. Je kunt ook zelf een stuk van de straat typen.',
        scherm: 1,
        wijs: ['neemover', 'plaats'],
      },
      mijn,
      veld.plek || hulp0,
    ),
    stap(
      {
        id: 'soort',
        kop: 'Kies de soort melding',
        tekst: 'Typ een woord dat erbij past, zoals gevallen, en kies uit de lijst. Een tikfout is niet erg.',
        scherm: 1,
        wijs: ['soort'],
      },
      mijn,
      veld.soort || hulp0,
    ),
    stap(
      {
        id: 'prio',
        kop: 'Hoe dringend is het?',
        tekst:
          'Kies 1 bij direct gevaar voor mensen, 2 als het snel moet zonder direct gevaar, en 3 als het even kan wachten. Een verkeerde keuze kost je later salaris.',
        scherm: 1,
        wijs: ['prio'],
      },
      mijn,
      veld.prio || hulp0,
    ),
    stap(
      {
        id: 'maak',
        kop: 'Maak het incident',
        tekst: 'Alles staat klaar. Druk op Maak incident. De beller blijft gewoon aan de lijn.',
        scherm: 1,
        wijs: ['maak'],
      },
      mijn,
      i0,
    ),
    stap(
      {
        id: 'voorstel',
        kop: 'Wie stuur je?',
        tekst:
          'Tik op een ambulance in de lijst. Wie het snelst kan zijn, staat bovenaan. Mist er ter plaatse nog iemand, dan vraagt de eerste eenheid daar zelf om.',
        scherm: 2,
        wijs: ['een'],
      },
      i0 && !hulp0,
      i0?.keuze.length || hulp0,
    ),
    stap(
      {
        id: 'alarmeer',
        kop: 'Alarmeer',
        tekst: 'Controleer wie er klaarstaat en druk op Alarmeer. Pas dan gaan ze rijden.',
        scherm: 2,
        wijs: ['alarmeer'],
      },
      i0?.keuze.length && !hulp0,
      hulp0,
    ),
    stap(
      {
        id: 'ophangen',
        kop: 'Hulp is onderweg',
        tekst: 'Stel gerust nog een vraag aan de beller, dat helpt voor je cijfer. Ben je klaar, hang dan op.',
        scherm: 1,
        wijs: ['ophangen'],
      },
      hulp0 && mijn,
      hulp0 && !mijn,
    ),
    stap(
      {
        id: 'kom',
        kop: 'Een eenheid wil iets zeggen',
        tekst: `${sa?.id ?? 'De eenheid'} vraagt om spraak. Ze mogen pas praten als jij ze het woord geeft. Druk op Kom maar.`,
        scherm: 1,
        wijs: ['kom'],
      },
      sa && !g,
      false,
    ),
    stap(
      {
        id: 'begrepen',
        kop: 'Geef antwoord',
        tekst: 'Lees het bericht en druk op Begrepen, of vraag iets terug. Zo weten ze dat je het hebt gehoord.',
        scherm: 1,
        wijs: ['begrepen'],
      },
      brief && !g,
      false,
    ),
    stap(
      {
        id: 'ziekenhuis',
        kop: 'Kies een ziekenhuis',
        tekst: 'De patiënt moet mee. Kies een ziekenhuis dat dichtbij is en plek heeft op de goede afdeling.',
        scherm: 5,
        wijs: ['ziekenhuis'],
      },
      zh && !g,
      s.patienten.some((p) => p.naar),
    ),
    stap(
      {
        id: 'sluiten',
        kop: 'Een incident is klaar',
        tekst: 'De eenheden zijn weg. Sluit het incident, dan zie je je cijfer.',
        scherm: 2,
        wijs: ['sluit'],
      },
      dicht && !g,
      s.cijfers.length,
    ),
    stap(
      {
        id: 'cijfer',
        kop: 'Je eerste cijfer',
        tekst:
          'Je cijfer hangt af van hoe snel hulp er was, of je de goede eenheden stuurde, je prioriteit en wat je vroeg. Tik op Bekijk waarom voor de uitleg.',
        lees: 'Begrepen',
      },
      s.cijfers.length,
      false,
    ),
    stap(
      {
        id: 'kaart',
        kop: 'Volg ze op de kaart',
        tekst:
          'Elke eenheid heeft een stand: AL rukt uit, AR is onderweg en TP is ter plaatse. Tik op een eenheid om hem iets te vragen.',
        scherm: 3,
        wijs: ['kaart'],
        lees: 'Verder',
      },
      rijdt && !g,
      false,
    ),
    stap(
      {
        id: 'tweede',
        kop: 'Nu met minder hulp',
        tekst: `De tweede melding is voor de politie. ${zelf}`,
        scherm: hint(s)?.scherm as Stap['scherm'],
      },
      beller(1),
      ingezet(s, 1),
    ),
    stap(
      {
        id: 'derde',
        kop: 'De laatste melding',
        tekst: `Deze is voor de brandweer. ${zelf}`,
        scherm: hint(s)?.scherm as Stap['scherm'],
      },
      beller(2),
      ingezet(s, 2),
    ),
    stap(
      {
        id: 'tempo',
        kop: 'Jij bepaalt het tempo',
        tekst:
          'Bovenin kies je hoeveel meldingen er komen, van 1x tot 8x. Met de pauzeknop komt er even niets nieuws. Wat al loopt, gaat door.',
        wijs: ['tempo'],
        lees: 'Verder',
      },
      ingezet(s, 1) && !g,
      false,
    ),
    stap(
      {
        id: 'bellen',
        kop: 'Zelf bellen',
        tekst: 'Met Telefoon bel je een instantie, zoals een berger of de dierenambulance, of de melder terug.',
        scherm: 1,
        wijs: ['telefoon'],
        lees: 'Verder',
      },
      ingezet(s, 1) && !g,
      false,
    ),
  ];
}
/** Zoveel stappen zijn er, voor de voortgang. */
export const STAPPEN = 21;
/** Hulp is gestuurd, maar de beller hangt nog aan de lijn. Dan komt er niets nieuws, dus dat moet de speler weten. */
function nogAanDeLijn(s: Spel): Stap | null {
  const g = gesprekNu(s),
    i = g && s.incidenten.find((x) => x.id === g.incident);
  if (!g || (!g.extern && !i?.ingezet.length)) return null;
  return {
    id: 'afronden',
    kop: 'Rond het gesprek af',
    tekst: g.extern
      ? 'Weet de instantie genoeg? Hang dan op.'
      : 'Hulp is onderweg. Weet je genoeg van de beller? Hang dan op, anders kan er niemand anders bellen.',
    scherm: 1,
    wijs: ['ophangen'],
  };
}
/** Wat je nu moet doen, of een wachttekst als er even niets hoeft. `klaar` is het eind van de leerdienst. */
export function lesNu(s: Spel): { stap: Stap | null; af: number; klaar: boolean } {
  const l = s.les;
  if (!l) return { stap: null, af: 0, klaar: false };
  const r = regels(s),
    open = r.filter((x) => !l.af.includes(x.id) && !x.klaar),
    eerst = l.af.includes('welkom') ? open.find((x) => x.nu) : r[0];
  const af = STAPPEN - open.length,
    klaar =
      !open.length || (['kom', 'begrepen', 'sluiten', 'derde'].every((k) => !open.some((x) => x.id === k)) && !eerst);
  const hangt = eerst || klaar ? null : nogAanDeLijn(s);
  return {
    stap: eerst
      ? {
          id: eerst.id,
          kop: eerst.kop,
          tekst: eerst.tekst.trim(),
          scherm: eerst.scherm,
          wijs: eerst.wijs,
          lees: eerst.lees,
        }
      : hangt,
    af,
    klaar,
  };
}
/** Kiest een adres vlak bij een post, zodat je niet lang hoeft te wachten. */
function dichtbij(m: string, rol: string, s: Spel): number {
  const mm = melding(m),
    th = s.eenheden.filter((e) => vast(e.id).rol === rol).map((e) => e.ll);
  let w = VERS,
    d = Infinity;
  for (let k = VERS; k < WAREN; k++) {
    const p = plek(waarVan(mm, k).plek).ll,
      x = Math.min(...th.map((t) => afstandM(t, p)));
    if (x > 1400 && x < d) {
      d = x;
      w = k;
    }
  }
  return w;
}
/** Loopt mee met het spel: onthoudt wat klaar is en laat de volgende melding binnenkomen. */
export function lesTik(s: Spel): void {
  const l = s.les;
  if (!l || l.door) return;
  for (const x of regels(s)) if (x.klaar && !l.af.includes(x.id)) l.af.push(x.id);
  // Een gemiste melding, of een beller die je zonder incident liet gaan, telt niet mee. Dan komt er een nieuwe.
  l.zaken = Object.values(s.zaken)
    .filter((z) => !z.vervolg && MELD.includes(z.m) && !(z.klaar && !s.incidenten.some((i) => i.zaak === z.id)))
    .sort((a, b) => a.begon - b.begon)
    .map((z) => z.id);
  const n = l.zaken.length,
    komt = s.rooster.length > 0,
    rust = !gesprekNu(s) && !wachtrij(s).length,
    tijd = s.tijd - l.op;
  const mag =
    n === 0
      ? l.af.includes('welkom')
      : n === 1
        ? ingezet(s, 0) && rust && (l.af.includes('kaart') || tijd > 150) && tijd > 45
        : n === 2
          ? ingezet(s, 1) && rust && l.af.includes('kom') && tijd > 90
          : false;
  if (mag && !komt) {
    s.rooster.push({ t: s.tijd + 2, m: MELD[n], w: dichtbij(MELD[n], VAN[n], s) });
    l.op = s.tijd;
  }
}
/** Incident waar de aanwijzing over gaat, zodat het goede in beeld staat. */
export const lesIncident = (s: Spel): string | undefined => {
  const { stap } = lesNu(s);
  if (stap?.id === 'sluiten') return s.incidenten.find((i) => i.status === 'afgehandeld')?.id;
  if (stap?.id === 'voorstel' || stap?.id === 'alarmeer') return zaakInc(s, 0)?.id;
  return incidentNu(s)?.id;
};
