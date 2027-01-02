import { HANG, HANGERS, type Hang } from './aanhanger';
import { ROL, type Rol } from './eenheden';
import { isVoor, LEERLIJN, LESNUMMER, OPLEIDING, RANG, type Spec } from './opleiding';
import {
  UITVOERING,
  UITVOERINGEN,
  type Uitvoering,
  gewoonCel,
  isZiek,
  UITVOERING as WAT,
  type Ziek,
  isNat,
  isBlauw,
  type Blauw,
  type Natte,
  type Steun,
  type Steunbij,
} from './uitvoering';

/** Getallen van de extra onderdelen. Ze staan bij elkaar, zodat scherm, server en beheer dezelfde naam en grens gebruiken. In het beheer staat elk getal op het blad van zijn groep. */
export type Eenheidsoort =
  'liter' | 'keus' | 'aan' | 'stuks' | 'sec' | 'min' | 'meter' | 'km' | '%' | 'euro' | 'cijfer';
export interface Plusveld {
  naam: string;
  uitleg: string;
  eenheid: Eenheidsoort;
  gewoon: number;
  min: number;
  max: number;
  /** bij `keus`: de waarden waaruit je kiest, met hun naam */ kies?: [number, string][];
}
/** Elke groep getallen hoort bij één blad in het beheer, en elk blad staat op één tabblad (`BLADTAB`). */
export type Plusblad =
  | 'diensten'
  | 'posten'
  | 'voertuigen'
  | 'rijden'
  | 'opleiding'
  | 'verloop'
  | 'drone'
  | 'salaris'
  | 'niveau'
  | 'seizoen'
  | 'team';
export const PLUSBLAD: Record<Plusblad, { naam: string; uitleg: string }> = {
  diensten: { naam: 'Diensten', uitleg: 'Welke diensten meedoen, en hoe ze werken.' },
  posten: {
    naam: 'Uitbreiden en regels',
    uitleg: 'Hoeveel er op een post past, wat een speler erbij kan bouwen, en hoe lang dat duurt.',
  },
  voertuigen: { naam: 'Voertuigen', uitleg: 'Naam, foto, prijs en mensen van elk voertuig.' },
  rijden: {
    naam: 'Rijden en onderhoud',
    uitleg: 'Hoe snel een voertuig vertrekt en rijdt, en wanneer het naar de garage moet.',
  },
  opleiding: {
    naam: 'Opleiding en ervaring',
    uitleg: 'Wat mensen kunnen leren. De prijzen en de duur staan bij Prijzen.',
  },
  verloop: { naam: 'Verloop van een melding', uitleg: 'Welke meldingen er komen en wat er ter plaatse nodig is.' },
  drone: { naam: 'Politiehelikopter', uitleg: '' },
  salaris: {
    naam: 'Salaris per melding',
    uitleg: 'Wat een melding oplevert. Het algemene percentage staat bij Prijzen.',
  },
  niveau: { naam: 'Niveaus', uitleg: '' },
  seizoen: { naam: 'Vinden', uitleg: '' },
  team: { naam: 'Teams instellen', uitleg: '' },
};
export const BLADTAB = {
  diensten: 'diensten',
  posten: 'posten',
  voertuigen: 'voertuigen',
  rijden: 'rijden',
  opleiding: 'opleiding',
  verloop: 'verloop',
  drone: 'voertuigen',
  salaris: 'salaris',
  niveau: 'groei',
  seizoen: 'seizoen',
  team: 'teams',
} as const satisfies Record<Plusblad, string>;
export type Plusgroep =
  | 'plan'
  | 'foto'
  | 'team'
  | 'vak'
  | 'delen'
  | 'cellen'
  | 'zieken'
  | 'water'
  | 'stof'
  | 'tank'
  | 'ploeg'
  | `soort${Uitvoering}`
  | `hang${Hang}`
  | 'rijden'
  | 'uitruk'
  | 'ervaring'
  | 'onderhoud'
  | 'kansen'
  | 'zorg'
  | 'voortgang'
  | 'loon'
  | 'niveau'
  | 'naam'
  | 'extern'
  | 'leerlijn'
  | 'leskaart'
  | 'zorgles'
  | 'vakles'
  | 'oefen'
  | 'platform'
  | 'bouw'
  | 'bouwdeel'
  | 'kmar'
  | 'eigen'
  | 'seizoen'
  | 'verhuis'
  | 'dienst'
  | 'heli';
export const PLUSGROEP: Record<Plusgroep, { naam: string; uitleg: string; blad: Plusblad }> = {
  dienst: {
    naam: 'Diensten aan of uit',
    uitleg:
      'Zet je een dienst uit, dan komen zijn meldingen niet meer. Ook meldingen waar die dienst meteen bij nodig is, vallen weg. Spelers houden wat ze hebben, en alles komt terug als je hem weer aanzet.',
    blad: 'diensten',
  },
  heli: {
    naam: 'Camera van de politiehelikopter',
    uitleg:
      'Hangt de politiehelikopter boven een zoektocht naar een vermiste of een voortvluchtige, dan kan een speler meekijken. Niet meekijken kost geen extra tijd.',
    blad: 'drone',
  },
  voortgang: {
    naam: 'Voortgang van een melding',
    uitleg: 'Een balk bij elk incident laat zien hoever de eenheden zijn.',
    blad: 'verloop',
  },
  extern: {
    naam: 'Extern opleiden',
    uitleg: 'Wie geen eigen opleidingscentrum heeft, stuurt mensen naar een landelijke school.',
    blad: 'opleiding',
  },
  leskaart: {
    naam: 'Kaart en voertuig',
    uitleg: 'Waar een speler zijn opleidingen vindt, naast het tabblad Opleiding.',
    blad: 'opleiding',
  },
  zorgles: {
    naam: 'Opleidingen voor de ambulance',
    uitleg:
      'Een intensivecare-ambulance en een ambulancebus vragen een opleiding. Wat een speler al had, blijft zonder rijden.',
    blad: 'opleiding',
  },
  vakles: {
    naam: 'Vakopleidingen',
    uitleg: 'Ze maken een ploeg beter in het werk. Het effect telt één keer per voertuig.',
    blad: 'opleiding',
  },
  oefen: {
    naam: 'Oefenen met de ploeg',
    uitleg: 'Een voertuig oefent en is zo lang niet inzetbaar. Iedereen aan boord krijgt ervaring.',
    blad: 'opleiding',
  },
  seizoen: {
    naam: 'Seizoensacties',
    uitleg: 'Hoe een speler iets vindt, zoals oliebollen. De dagen, het doel en de beloning staan hierboven.',
    blad: 'seizoen',
  },
  eigen: {
    naam: 'Diensten met een eigen post',
    uitleg:
      'Een speler opent een eigen post met eigen mensen. De prijzen van post, voertuigen en opleidingen staan bij Prijzen.',
    blad: 'diensten',
  },
  kmar: {
    naam: 'Marechaussee',
    uitleg:
      'Een speler opent een marechausseekazerne met eigen mensen. De prijs staat bij Prijzen, en of het bij premium hoort bij Premium.',
    blad: 'diensten',
  },
  bouw: {
    naam: 'Posten uitbreiden',
    uitleg:
      'Een speler bouwt er stap voor stap iets bij. Tijdens het bouwen blijft de post gewoon werken. De bouwtijd afkopen met credits stel je in bij Premium en credits.',
    blad: 'posten',
  },
  bouwdeel: {
    naam: 'Wat een uitbreiding oplevert',
    uitleg: 'Per stap. Niet elke post heeft elk onderdeel. Wat er al staat, doet meteen mee met een ander getal.',
    blad: 'posten',
  },
  platform: {
    naam: 'Helikopterplatform',
    uitleg: 'Een politiehelikopter of blushelikopter kan alleen staan op een post met een platform.',
    blad: 'posten',
  },
  verhuis: {
    naam: 'Naar een andere post',
    uitleg: 'Een voertuig rijdt erheen en is pas inzetbaar als het er is.',
    blad: 'posten',
  },
  leerlijn: {
    naam: 'Leerlijnen',
    uitleg:
      'Voor sommige opleidingen moet iemand eerst iets anders kunnen. Wie een opleiding al heeft of volgt, houdt die.',
    blad: 'opleiding',
  },
  naam: {
    naam: 'Eigen roepnummers',
    uitleg: 'Een speler geeft een voertuig een eigen nummer, zoals PO 06-01.',
    blad: 'voertuigen',
  },
  foto: {
    naam: "Foto's van voertuigen",
    uitleg: "Zelf gekozen foto's in plaats van de tekeningen van het spel. Ze blijven bewaard als je dit uitzet.",
    blad: 'voertuigen',
  },
  plan: {
    naam: 'Geplande inzetten',
    uitleg: 'Een wedstrijd, markt of concert waar de speler vooraf eenheden voor klaarzet.',
    blad: 'verloop',
  },
  team: {
    naam: 'Teams',
    uitleg: 'Een vaste groep spelers met een eigen chat, een doel per week en elke dag een grote inzet.',
    blad: 'team',
  },
  vak: {
    naam: 'Gespecialiseerde posten',
    uitleg: 'Een speler maakt van een post een waterpost, natuurpost of snelwegpost.',
    blad: 'posten',
  },
  delen: {
    naam: 'Inzetvoorstellen delen',
    uitleg: 'Een speler deelt zijn eigen voorstellen met een link. Er wordt niets extra bewaard.',
    blad: 'verloop',
  },
  cellen: {
    naam: 'Cellen op het bureau',
    uitleg: 'Een bureau kan vol zitten. Dan rijdt de politie door naar een bureau waar nog plek is.',
    blad: 'posten',
  },
  zieken: {
    naam: 'Ziekenhuizen en revalidatie',
    uitleg: 'Wat er gebeurt als een ziekenhuis vol zit, en hoe een speler bedden vrijmaakt.',
    blad: 'posten',
  },
  water: {
    naam: 'Water bij brand',
    uitleg: 'Een grote brand of natuurbrand vraagt meer water dan de eerste wagens bij zich hebben.',
    blad: 'verloop',
  },
  stof: {
    naam: 'Schuim en gevaarlijke stoffen',
    uitleg: 'Brandende brandstof blus je met schuim. Lekt er iets gevaarlijks, dan moet eerst een verkenner meten.',
    blad: 'verloop',
  },
  tank: {
    naam: 'Water in de tank',
    uitleg: 'Zoveel liter heeft een voertuig bij zich. De andere uitvoeringen staan hieronder.',
    blad: 'voertuigen',
  },
  ...(Object.fromEntries(
    UITVOERINGEN.map((u) => [
      `soort${u}`,
      {
        naam: UITVOERING[u].naam,
        uitleg: `${UITVOERING[u].uitleg} ${UITVOERING[u].los ? 'Helpt alleen, en telt niet als een ander voertuig.' : `Telt bij een melding als ${ROL[UITVOERING[u].rol].toLowerCase()}.`}`,
        blad: 'voertuigen',
      },
    ]),
  ) as Record<`soort${Uitvoering}`, { naam: string; uitleg: string; blad: Plusblad }>),
  ...(Object.fromEntries(
    HANGERS.map((h) => [`hang${h}`, { naam: HANG[h].naam, uitleg: HANG[h].uitleg, blad: 'voertuigen' }]),
  ) as Record<`hang${Hang}`, { naam: string; uitleg: string; blad: Plusblad }>),
  ploeg: {
    naam: 'Mensen op een voertuig',
    uitleg:
      'Met minder dan het minimum rijdt een voertuig niet. Is er op de post nog iemand over, dan rijdt die mee tot het maximum.',
    blad: 'voertuigen',
  },
  rijden: {
    naam: 'Rijden',
    uitleg: 'Hoe lang een rit duurt. 100% is standaard, bij 200% duurt het twee keer zo lang.',
    blad: 'rijden',
  },
  uitruk: {
    naam: 'Uitrukken',
    uitleg:
      'Zo lang duurt het van het alarm tot het voertuig wegrijdt. Voertuigen in een lopende dienst houden hun tijd.',
    blad: 'rijden',
  },
  ervaring: {
    naam: 'Ervaring van je mensen',
    uitleg: 'Elke melding geeft punten: het cijfer dat de speler ervoor kreeg.',
    blad: 'opleiding',
  },
  onderhoud: {
    naam: 'Slijtage en pech',
    uitleg: 'Een voertuig slijt van 0 tot 100% en moet dan naar de garage.',
    blad: 'rijden',
  },
  kansen: { naam: 'Welke meldingen er komen', uitleg: 'Hoe vaak iets bijzonders voorkomt.', blad: 'verloop' },
  zorg: {
    naam: 'Patiënten',
    uitleg: 'Hoe lang de ambulance bezig is en hoeveel plek de ziekenhuizen hebben.',
    blad: 'verloop',
  },
  loon: {
    naam: 'Salaris per melding',
    uitleg: 'Het bedrag bij een 7,5. Een melding met een eigen bedrag houdt dat.',
    blad: 'salaris',
  },
  niveau: {
    naam: 'Niveaus van spelers',
    uitleg: 'Wanneer een speler een niveau hoger komt. Wie een niveau heeft, houdt het.',
    blad: 'niveau',
  },
};
/** Zoveel seconden na het alarm rijdt een voertuig gewoon weg. */
export const UITRUK: Record<Rol, number> = {
  NH: 12,
  VK: 12,
  HG: 15,
  OVDP: 20,
  TS: 90,
  HW: 90,
  HV: 100,
  WO: 100,
  OVD: 60,
  AMB: 45,
  RR: 30,
  ZA: 60,
  OVDG: 60,
  MMT: 150,
  ME: 240,
  AT: 180,
  HEP: 180,
  WT: 110,
  RB: 120,
  SB: 120,
  GS: 100,
};
/** Zoveel mensen zitten er gewoon op een voertuig. In te stellen bij Voertuigen. */
export const BEMAND: Record<Rol, number> = {
  NH: 2,
  VK: 2,
  HG: 1,
  OVDP: 1,
  TS: 4,
  HW: 2,
  HV: 2,
  WO: 3,
  OVD: 1,
  AMB: 2,
  RR: 1,
  ZA: 2,
  OVDG: 1,
  MMT: 2,
  ME: 6,
  AT: 4,
  HEP: 3,
  WT: 2,
  RB: 3,
  SB: 2,
  GS: 2,
};
/** Zoveel mensen kunnen er hooguit op. */
export const PLEK: Record<Rol, number> = {
  NH: 3,
  VK: 3,
  HG: 2,
  OVDP: 2,
  TS: 7,
  HW: 3,
  HV: 4,
  WO: 6,
  OVD: 2,
  AMB: 3,
  RR: 2,
  ZA: 3,
  OVDG: 2,
  MMT: 4,
  ME: 8,
  AT: 6,
  HEP: 4,
  WT: 3,
  RB: 5,
  SB: 3,
  GS: 4,
};
const aan = (naam: string, uitleg: string): Plusveld => ({ naam, uitleg, eenheid: 'aan', gewoon: 1, min: 0, max: 1 }),
  getal = (
    naam: string,
    uitleg: string,
    eenheid: Eenheidsoort,
    gewoon: number,
    min: number,
    max: number,
  ): Plusveld => ({ naam, uitleg, eenheid, gewoon, min, max });
/** Twee meer dan gewoon is genoeg speling. Zo wordt een typefout nooit een bus met negen verdachten extra. */
const LESEISEN = Object.fromEntries(
  (['po', 'br', 'am'] as const)
    .flatMap((d) => LESNUMMER.filter((s) => OPLEIDING[s].d === d && !OPLEIDING[s].alle))
    .concat(LESNUMMER.filter((s) => OPLEIDING[s].alle))
    .flatMap((s): [string, Plusveld][] => {
      const { naam, d, alle } = OPLEIDING[s],
        eis = LEERLIJN[s],
        keus = (wat: string, gewoon: number, l: [number, string][]): Plusveld => ({
          naam: `${naam}: eerst ${wat}`,
          uitleg: '',
          eenheid: 'keus',
          gewoon,
          min: 0,
          max: l[l.length - 1][0],
          kies: l,
        });
      return [
        [
          `eisLes${s}`,
          keus('een opleiding', eis?.les ? LESNUMMER.indexOf(eis.les) + 1 : 0, [
            [0, 'Geen'],
            ...LESNUMMER.flatMap((x, i): [number, string][] =>
              // Wat elke dienst kan volgen, mag alleen iets vragen dat ook elke dienst kan volgen.
              x !== s && (alle ? OPLEIDING[x].alle : isVoor(x, d)) ? [[i + 1, OPLEIDING[x].naam]] : [],
            ),
          ]),
        ],
        [
          `eisRang${s}`,
          keus(
            'een rang',
            eis?.rang ?? 0,
            RANG[d].map((x, i) => [i, !i ? 'Geen' : alle ? `Rang ${i + 1}` : x]),
          ),
        ],
      ];
    }),
) as Record<`eis${'Les' | 'Rang'}${Spec}`, Plusveld>;
/** Waarbij een steunvoertuig helpt, en welke voertuigen daar het werk doen. */
const STEUNBIJ: Record<Steunbij, [string, string]> = {
  br: ['Bij werk van de brandweer.', 'andere brandweervoertuigen'],
  vuur: ['Bij brand en gevaarlijke stoffen.', 'andere brandweervoertuigen'],
  me: ['Bij rellen, en waar de ME ook heen gaat.', 'groepen van de ME'],
  at: ['Bij gewapende verdachten, en waar een arrestatieteam ook heen gaat.', 'arrestatieteams'],
  weg: ['Bij een ongeval met letsel en bij bergen op de snelweg.', 'andere voertuigen van politie en Rijkswaterstaat'],
  zoek: ['Bij een vermissing.', 'andere politievoertuigen'],
  gewond: ['Bij meldingen waar veel gewonden kunnen zijn.', 'ambulances'],
  natuur: ['Bij een natuurbrand.', 'andere brandweervoertuigen'],
  bom: ['Bij explosieven.', 'voertuigen die opruimen of duiken'],
  puin: ['Bij een instorting of een bedolven persoon.', 'andere brandweervoertuigen'],
};
const hooguit = (gewoon: number): number => Math.min(9, gewoon + 2);
export const PLUSVELD = {
  dienst: {
    dienstPo: aan('Politie', 'Met alle meldingen voor de politie.'),
    dienstBr: aan('Brandweer', 'Met alle meldingen voor de brandweer.'),
    dienstAm: aan('Ambulance', 'Met alle meldingen voor de ambulance.'),
    dienstKm: aan('Marechaussee', 'Met alle meldingen voor de marechaussee.'),
    dienstRw: aan('Rijkswaterstaat', 'Ook de bergers.'),
    dienstRd: aan('Waterredding', 'Op het strand en open water.'),
    dienstDf: aan('Defensie', 'Explosieven opruimen en duiken.'),
  },
  heli: {
    heliAan: aan('Meekijken met de politiehelikopter', 'Uit: de helikopter helpt wel, maar zonder beeld.'),
    heliMinuut: getal(
      'Helikopter: tijd om mee te kijken',
      'Doet niemand iets, dan zoeken zij zelf verder.',
      'sec',
      90,
      15,
      900,
    ),
    heliSnel: getal('Helikopter: sneller klaar', 'Als de speler alles heeft doorgegeven.', '%', 20, 0, 80),
  },
  naam: { naamAan: aan('Roepnummer aanpassen', 'Uit: wie al een eigen nummer koos, houdt het.') },
  foto: { fotoAan: aan("Foto's gebruiken", 'Uit: overal de tekeningen van het spel.') },
  extern: {
    externAan: aan('Extern opleiden', 'Uit: eerst een eigen centrum kopen.'),
    externPrijs: getal('Extern: prijs per persoon', 'Vergeleken met een eigen centrum.', '%', 200, 10, 1000),
    externTijd: getal('Extern: duur', 'Vergeleken met een eigen centrum.', '%', 150, 10, 1000),
    externPlek: getal('Extern: mensen tegelijk', 'Per dienst.', 'stuks', 2, 1, 100),
  },
  leskaart: {
    kaartAan: aan('Opleidingscentra op de kaart', 'Uit: kopen en opleiden kan nog wel, bij Opleiding.'),
    leidAan: aan('Knop Leid iemand op', 'Bij een voertuig dat iemand met een opleiding mist.'),
  },
  zorgles: {
    zorgLesAan: aan('Opleiding nodig', 'Uit: deze voertuigen rijden zonder opleiding.'),
    icMet: getal('Intensive care: mensen', 'Zoveel moeten de opleiding hebben.', 'stuks', 1, 1, 4),
    grootMet: getal('Grote ongevallen: mensen', 'Zoveel moeten de opleiding hebben.', 'stuks', 1, 1, 4),
  },
  vakles: {
    vaklesAan: aan('Vakopleidingen', 'Uit: ze zijn niet te volgen en doen niets. Wie er een heeft, houdt die.'),
    rijSnel: getal('Rijvaardigheid: korter onderweg', 'Alleen dit voertuig. Niet voor helikopters.', '%', 5, 0, 50),
    praatMin: getal('Onderhandelen: minder kans', 'Dat een melding uit de hand loopt.', '%', 20, 0, 100),
    reaSnel: getal('Reanimatie: eerder stabiel', 'Elke patiënt bij deze melding.', '%', 15, 0, 75),
    vaklesMax: getal('Voertuigen die meetellen', 'Per melding, voor onderhandelen en reanimatie.', 'stuks', 2, 1, 10),
  },
  oefen: {
    oefenAan: aan('Oefenen', 'Uit: een oefening die al loopt, gaat door.'),
    oefenMin: getal('Hoe lang het duurt', 'In echte tijd.', 'min', 60, 1, 1440),
    oefenXp: getal('Ervaring per persoon', 'Een melding geeft ongeveer 7 punten.', 'stuks', 10, 0, 500),
    oefenDag: getal('Keer per dag', 'Voor elk voertuig.', 'stuks', 1, 1, 24),
    oefenPrijs: getal('Prijs', 'Per keer.', 'euro', 0, 0, 100000),
  },
  eigen: {
    rwAan: aan(
      'Steunpunten van Rijkswaterstaat te openen',
      'Uit: wie er al een heeft, houdt die, met zijn voertuigen.',
    ),
    dfAan: aan('Kazernes van Defensie te openen', 'Uit: wie er al een heeft, houdt die, met zijn voertuigen.'),
    rdAan: aan('Reddingsstations te openen', 'Uit: wie er al een heeft, houdt die, met zijn voertuigen.'),
    rdVer: getal(
      'Hoe ver van een reddingsstation',
      'Tot zover kan een melding op het strand of open water zijn.',
      'km',
      25,
      3,
      100,
    ),
    rdPlekken: getal('Hoogstens zoveel plekken', 'Per soort: de kant en open water.', 'stuks', 5, 1, 20),
  },
  kmar: {
    kmAan: aan(
      'Kazernes te openen',
      'Uit: voertuigen van de marechaussee kunnen op een politiebureau staan. Wie een kazerne heeft, houdt die.',
    ),
    kmMeld: aan('Eigen meldingen', 'Ze komen alleen bij wie een kazerne heeft en een voertuig dat erbij past.'),
    kmKans: getal(
      'Aandeel van de politiemeldingen',
      'Zo vaak is een melding voor de politie er een voor de marechaussee.',
      '%',
      25,
      0,
      100,
    ),
    kmVer: getal(
      'Afstand',
      'Zo ver van een kazerne liggen de luchthavens, grenzen en havens waar iets gebeurt.',
      'km',
      30,
      5,
      100,
    ),
    kmPlekken: getal(
      'Plekken per soort',
      'Hoeveel luchthavens, stations of grenzen er hooguit in een dienst zitten.',
      'stuks',
      4,
      1,
      10,
    ),
  },
  seizoen: {
    szMeld: aan('Met een melding', 'Een goed cijfer levert iets op.'),
    szCijfer: getal('Melding: vanaf dit cijfer', 'Een lager cijfer levert niets op.', 'cijfer', 7, 1, 10),
    szPer: getal('Melding: aantal', 'Per keer.', 'stuks', 1, 1, 100),
    szTop: getal('Melding: extra vanaf dit cijfer', '', 'cijfer', 8, 1, 10),
    szTopPer: getal('Melding: aantal extra', 'Komt er dan nog bij. Bij 0 is er niets extra.', 'stuks', 1, 0, 100),
    szMeldMin: getal('Melding: tijd ertussen', 'Zo lang levert een volgende melding niets op.', 'min', 5, 0, 1440),
    szKaart: aan('Op de kaart', 'Er ligt iets op de kaart om op te tikken, in de dienst en bij het korps.'),
    szKaartMin: getal('Kaart: tijd ertussen', 'Zo lang na een vondst ligt er een nieuwe.', 'min', 15, 1, 1440),
    szKaartPer: getal('Kaart: aantal', 'Per keer.', 'stuks', 1, 1, 100),
    szDag: getal('Kaart: keer per dag', 'Hooguit, per speler.', 'stuks', 8, 1, 1000),
  },
  bouw: {
    bouwAan: aan(
      'Posten uitbreiden',
      'Uit: er is geen grens per post en uitbreidingen doen niets. Wat er gebouwd is, blijft bewaard.',
    ),
    postPlek: getal(
      'Voertuigen op een nieuwe post',
      'Zoveel passen er zonder uitbreiding. Wat er al staat, mag blijven.',
      'stuks',
      10,
      1,
      120,
    ),
    bouwTegelijk: getal('Tegelijk bouwen', 'Op zoveel posten. Op één post altijd één ding.', 'stuks', 2, 1, 60),
    stalMax: getal('Stappen voor meer plek', 'Zo vaak kan een post groter worden.', 'stuks', 5, 1, 20),
    stalPrijs: getal('Prijs van meer plek', 'De eerste stap.', 'euro', 15000, 0, 10000000),
    stalTijd: getal('Bouwtijd van meer plek', 'De eerste stap.', 'min', 120, 1, 10080),
    bouwMax: getal('Stappen van een onderdeel', 'Zoals cellen, een werkplaats of een uitrukhal.', 'stuks', 3, 1, 10),
    bouwPrijs: getal('Prijs van een onderdeel', 'De eerste stap.', 'euro', 20000, 0, 10000000),
    bouwTijd: getal('Bouwtijd van een onderdeel', 'De eerste stap.', 'min', 180, 1, 10080),
    bouwMeer: getal('Elke volgende stap duurder', 'Van de prijs van de eerste stap.', '%', 75, 0, 500),
    bouwLanger: getal('Elke volgende stap langer', 'Van de bouwtijd van de eerste stap.', '%', 100, 0, 500),
  },
  bouwdeel: {
    stalPlek: getal('Plek erbij', 'Voertuigen, voor elke soort post.', 'stuks', 4, 1, 50),
    celBij: getal('Cellen erbij', 'Politie en marechaussee.', 'stuks', 2, 1, 20),
    bouwSnel: getal(
      'Eerder weg na een alarm',
      'Brandweer, ambulance, marechaussee, waterredding, Defensie en de traumahelikopter.',
      '%',
      8,
      0,
      40,
    ),
    bouwBeurt: getal(
      'Goedkoper onderhoud op de post',
      'Brandweer, Rijkswaterstaat, waterredding en de traumahelikopter.',
      '%',
      15,
      0,
      40,
    ),
    bouwZorg: getal('Eerder vrij na het ziekenhuis', 'Ambulance.', '%', 12, 0, 40),
    bouwWerk: getal('Eerder klaar ter plaatse', 'Rijkswaterstaat en Defensie.', '%', 6, 0, 40),
  },
  platform: {
    platformAan: aan('Platform nodig', 'Uit: een helikopter kan op elk bureau of elke kazerne van zijn dienst staan.'),
    platformPrijs: getal('Prijs', 'Voor één post.', 'euro', 25000, 0, 1000000),
  },
  verhuis: {
    verhuisAan: aan('Echt erheen rijden', 'Uit: een voertuig staat er meteen.'),
    verhuisKm: getal(
      'Snelheid op de weg',
      'In kilometer per uur. Een helikopter gaat drie keer zo snel.',
      'stuks',
      70,
      10,
      1000,
    ),
    verhuisMax: getal('Hoogstens onderweg', 'Hoe ver het ook is.', 'min', 60, 1, 1440),
  },
  leerlijn: {
    leerAan: aan('Leerlijnen gebruiken', 'Uit: iedereen kan meteen elke opleiding volgen.'),
    ...LESEISEN,
  },
  voortgang: {
    voortgangAan: aan('Balk met de voortgang', 'Staat dit uit, dan zien spelers alleen de tekst.'),
    voortgangTijd: aan('Toon hoelang het nog duurt', 'Ongeveer, in minuten.'),
  },
  plan: {
    planAan: aan('Geplande inzetten', 'Staat dit uit, dan komen er geen nieuwe bij.'),
    planTussen: getal('Tijd tussen twee inzetten', 'Ongeveer, het verschilt per keer.', 'min', 60, 10, 720),
    planVooraf: getal('Zo lang vooraf bekend', 'Zo lang heeft de speler om eenheden in te delen.', 'min', 20, 5, 120),
    planDuur: getal('Hoe lang hij duurt', 'Zo lang moeten de eenheden blijven staan.', 'min', 30, 5, 240),
    planLoon: getal(
      'Salaris bij een 7,5',
      'Staat er de hele tijd genoeg hulp, dan is het anderhalf keer zoveel.',
      'euro',
      2500,
      0,
      100000,
    ),
  },
  zieken: {
    bedWacht: getal('Hoogstens wachten op een bed', 'Zo lang staat de ambulance in de gang.', 'min', 25, 0, 120),
    revAan: aan('Naar de revalidatie brengen', 'De speler brengt opgeknapte patiënten weg en maakt zo bedden vrij.'),
    revNa: getal('Opgeknapt na', 'Zo lang ligt een patiënt eerst in het ziekenhuis.', 'min', 30, 1, 120),
    partnerAan: aan('Samenwerken met een ziekenhuis', 'Uit: een samenwerking doet niets, maar blijft bewaard.'),
    partnerPrijs: getal('Prijs van een samenwerking', 'Voor één ziekenhuis.', 'euro', 30000, 0, 10000000),
    partnerSnel: getal('Sneller overdragen', 'In een ziekenhuis waar je mee samenwerkt.', '%', 20, 0, 80),
    partnerBed: getal('Bedden erbij', 'Op elke afdeling die het ziekenhuis heeft.', 'stuks', 2, 0, 50),
  },
  cellen: {
    celAan: aan('Cellen kunnen vol raken', 'Staat dit uit, dan is er altijd plek.'),
    celAantal: getal('Cellen per bureau', 'Zonder uitbreiding.', 'stuks', 4, 1, 30),
    celVol: getal(
      'Al bezet door anderen',
      'Zoveel van de cellen is gemiddeld bezet door andere zaken.',
      '%',
      50,
      0,
      95,
    ),
    celDuur: getal('Hoe lang iemand van een ander blijft', 'Daarna komt die cel weer vrij.', 'min', 90, 10, 720),
    celEigen: getal(
      'Hoe lang jouw arrestant blijft',
      'Tenzij de speler hem eerder naar een gevangenis brengt.',
      'min',
      240,
      10,
      1440,
    ),
    celWacht: getal('Hoogstens wachten op een cel', 'Zo lang staat de politie daar voor de deur.', 'min', 15, 0, 120),
    celVrij: aan(
      'Daarna vrijlaten',
      'Is er dan nog geen cel, dan mag de verdachte gaan. Uit: het bureau vindt toch een plek.',
    ),
    busAan: aan('Zelf naar de gevangenis brengen', 'De speler stuurt een voertuig om cellen leeg te maken.'),
  },
  team: {
    teamAan: aan('Teams', 'Staat dit uit, dan zijn ze niet te zien. Bestaande teams blijven bewaard.'),
    teamMax: getal('Spelers in een team', 'Wie er al in zit, blijft.', 'stuks', 10, 2, 30),
    teamDoel: getal('Weekdoel per speler', 'Zoveel meldingen, keer het aantal spelers.', 'stuks', 10, 1, 200),
    teamMin: getal('Zelf minstens', 'Zoveel meldingen moet je zelf doen voor de beloning.', 'stuks', 3, 0, 200),
    teamGeld: getal('Beloning voor het weekdoel', 'Voor elke speler.', 'euro', 5000, 0, 1000000),
    inzetAan: aan('Grote inzet van vandaag', 'Elke dag een groot incident dat een team alleen samen aankan.'),
    inzetPer: getal(
      'Voertuigen per speler',
      'Zoveel vraagt de grote inzet, keer het aantal spelers.',
      'stuks',
      3,
      1,
      40,
    ),
    inzetDeel: getal('Hooguit van één speler', 'Deel van alle voertuigen die nodig zijn.', '%', 60, 10, 95),
    inzetGeld: getal('Beloning voor de grote inzet', 'Voor elke speler die iets stuurde.', 'euro', 1500, 0, 1000000),
  },
  delen: {
    deelAan: aan('Inzetvoorstellen delen', 'Staat dit uit, dan werkt een link ook niet meer.'),
  },
  vak: {
    vakAan: aan(
      'Gespecialiseerde posten',
      'Staat dit uit, dan werken ze als een gewone post. De keuze blijft bewaard.',
    ),
    vakPrijs: getal(
      'Prijs van een specialisatie',
      'Voor elke post, en ook voor een ander vak.',
      'euro',
      15000,
      0,
      10000000,
    ),
    vakSnel: getal('Sneller weg', 'Alleen naar plekken die bij de post horen.', '%', 30, 0, 80),
    vakLoon: getal('Meer salaris', 'Als er een voertuig van zo\u2019n post bij was.', '%', 10, 0, 200),
    vakWerk: getal(
      'Werk ter plaatse sneller',
      'Als er een voertuig van zo\u2019n post is. Geldt ook voor het helpen van patiënten.',
      '%',
      15,
      0,
      60,
    ),
    vakKans: getal(
      'Vaker zulke meldingen',
      'Zo vaak kiest het spel er een voor wie een post met dat vak heeft.',
      '%',
      15,
      0,
      60,
    ),
    vakMax: getal('Gespecialiseerde posten per speler', 'Wat iemand al heeft, blijft.', 'stuks', 5, 1, 60),
  },
  water: {
    waterAan: aan('Water telt mee', 'Staat dit uit, dan is er altijd genoeg.'),
    water1: getal('Nodig bij een middelbrand', 'Zoveel moet er samen zijn.', 'liter', 4000, 0, 100000),
    water2: getal('Nodig bij een grote brand', 'Zoveel moet er samen zijn.', 'liter', 10000, 0, 100000),
    water3: getal('Nodig bij een zeer grote brand', 'Zoveel moet er samen zijn.', 'liter', 16000, 0, 100000),
    waterNatuur: getal('Nodig bij een natuurbrand', 'Alleen bij prioriteit 1.', 'liter', 6000, 0, 100000),
    waterTraag: getal('Langer blussen zonder water', 'Als er helemaal geen water is.', '%', 100, 0, 300),
  },
  stof: {
    stofAan: aan(
      'Schuim en metingen tellen mee',
      'Staat dit uit, dan is alles met water te blussen en hoeft niemand te meten.',
    ),
    schuimWil: getal('Schuim nodig bij brandende brandstof', 'Zoveel moet er samen zijn.', 'liter', 1000, 0, 20000),
    schuimTraag: getal('Langer blussen zonder schuim', 'Als er helemaal geen schuim is.', '%', 80, 0, 300),
    stofTraag: getal('Langer bezig zonder meting', 'Als er geen verkenner bij is.', '%', 60, 0, 300),
  },
  tank: {
    schuimSB: getal('Schuim in een schuimblusvoertuig', 'Zoveel heeft hij bij zich.', 'liter', 3000, 0, 20000),
    CKSchuim: getal('Schuim in een crashtender 4x4', 'Zoveel heeft hij bij zich.', 'liter', 600, 0, 20000),
    CTSchuim: getal('Schuim in een crashtender 6x6', 'Zoveel heeft hij bij zich.', 'liter', 800, 0, 20000),
    CXSchuim: getal('Schuim in een crashtender 8x8', 'Zoveel heeft hij bij zich.', 'liter', 1600, 0, 20000),
    SHSchuim: getal('Schuim in een schuimbak', 'Zoveel heeft hij bij zich.', 'liter', 8000, 0, 20000),
    SASchuim: getal('Schuim in een schuimaanhanger', 'Zoveel zit erin.', 'liter', 1000, 0, 20000),
    waterTS: getal('In een tankautospuit', 'Zoveel heeft hij bij zich.', 'liter', 2000, 500, 20000),
    waterWT: getal('In een watertankwagen', 'Zoveel heeft hij bij zich.', 'liter', 12000, 1000, 50000),
    waterHW: getal('In een hoogwerker', 'Bij 0 heeft hij geen water bij zich.', 'liter', 0, 0, 20000),
    waterHV: getal('In een hulpverleningsvoertuig', 'Bij 0 heeft hij geen water bij zich.', 'liter', 0, 0, 20000),
    waterWO: getal(
      'In een voertuig voor waterongevallen',
      'Bij 0 heeft hij geen water bij zich.',
      'liter',
      0,
      0,
      20000,
    ),
    waterOVD: getal('In de auto van de officier', 'Bij 0 heeft hij geen water bij zich.', 'liter', 0, 0, 20000),
  },
  ploeg: {
    patAMB: getal('Ambulance: patiënten', 'Zoveel kunnen er tegelijk mee.', 'stuks', 1, 1, hooguit(1)),
    celNH: getal(`${ROL.NH}: verdachten`, 'Zoveel kunnen er tegelijk mee.', 'stuks', 1, 0, hooguit(1)),
    celVK: getal(`${ROL.VK}: verdachten`, 'Zoveel kunnen er tegelijk mee.', 'stuks', 1, 0, hooguit(1)),
    ploegSnel: getal(
      'Sneller klaar per extra persoon',
      'Voor iedereen boven het minimum, op de voertuigen die er staan. Samen telt het voor hooguit vijf mensen.',
      '%',
      3,
      0,
      10,
    ),
    ...(Object.fromEntries(
      (Object.keys(BEMAND) as Rol[]).map((r) => [
        `koop${r}`,
        aan(`${ROL[r]} te koop`, 'Wie er al een heeft, houdt hem.'),
      ]),
    ) as Record<`koop${Rol}`, Plusveld>),
    ...(Object.fromEntries(
      (Object.keys(BEMAND) as Rol[]).flatMap((r) => [
        [
          `ploeg${r}`,
          getal(`${ROL[r]}: minimaal aantal mensen`, 'Zoveel moeten erop.', 'stuks', BEMAND[r], 1, hooguit(PLEK[r])),
        ],
        [
          `plek${r}`,
          getal(`${ROL[r]}: maximaal aantal mensen`, 'Zoveel kunnen erop.', 'stuks', PLEK[r], 1, hooguit(PLEK[r])),
        ],
      ]),
    ) as Record<`${'ploeg' | 'plek'}${Rol}`, Plusveld>),
  },
  ...(Object.fromEntries(
    UITVOERINGEN.map((u) => {
      const x = UITVOERING[u];
      return [
        `soort${u}`,
        {
          [`${u}Aan`]: aan(`${x.naam} te koop`, 'Wie er al een heeft, houdt hem.'),
          [`${u}Prijs`]: getal(`${x.naam}: prijs`, 'Een nieuwe kost dit.', 'euro', x.prijs, 0, 1000000),
          ...(isNat(u)
            ? {
                [`${u}Water`]: getal(`${x.naam}: water`, 'Zoveel zit er in de tank.', 'liter', x.water, 0, 50000),
                [`${u}Meer`]: getal(
                  `${x.naam}: meer water`,
                  'Zoveel komt er bij het water van de anderen.',
                  '%',
                  x.meer,
                  0,
                  100,
                ),
              }
            : {}),
          ...(isBlauw(u)
            ? {
                [`${u}Cel`]: getal(
                  `${x.naam}: verdachten`,
                  'Zoveel kunnen er tegelijk mee.',
                  'stuks',
                  gewoonCel({ rol: x.rol, type: u }),
                  0,
                  hooguit(gewoonCel({ rol: x.rol, type: u })),
                ),
              }
            : {}),
          ...(isZiek(u)
            ? {
                [`${u}Pat`]: getal(
                  `${x.naam}: patiënten`,
                  'Zoveel kunnen er tegelijk mee.',
                  'stuks',
                  WAT[u].pat ?? 1,
                  1,
                  hooguit(WAT[u].pat ?? 1),
                ),
              }
            : {}),
          ...(u === 'MD'
            ? {
                MDRood: getal(`${x.naam}: langer bezig`, 'Met een patiënt in levensgevaar.', '%', 50, 0, 200),
              }
            : {}),
          ...(x.steun
            ? {
                [`${u}Snel`]: getal(
                  `${x.naam}: sneller klaar`,
                  `${STEUNBIJ[x.steun.bij][0]} Eén per melding telt.`,
                  '%',
                  x.steun.snel,
                  0,
                  50,
                ),
                [`${u}Vanaf`]: getal(
                  `${x.naam}: helpt vanaf`,
                  `Zoveel ${STEUNBIJ[x.steun.bij][1]} moeten er zijn. De officier telt niet mee.`,
                  'stuks',
                  x.steun.vanaf,
                  1,
                  20,
                ),
              }
            : {}),
          [`${u}Ploeg`]: getal(
            `${x.naam}: minimaal aantal mensen`,
            'Zoveel mensen moeten erop.',
            'stuks',
            x.bemand,
            1,
            hooguit(x.plek),
          ),
          [`${u}Plek`]: getal(
            `${x.naam}: maximaal aantal mensen`,
            'Zoveel mensen kunnen erop.',
            'stuks',
            x.plek,
            1,
            hooguit(x.plek),
          ),
          ...(u === 'WB' || u === 'SH'
            ? {
                [`${u}Bak`]: getal(
                  `${x.naam}: losse bak`,
                  'Voor wie al een haakarmvoertuig heeft.',
                  'euro',
                  { WB: 5000, SH: 19000 }[u],
                  0,
                  1000000,
                ),
              }
            : {}),
          ...(u === 'HA'
            ? {
                HAWissel: aan(
                  `${x.naam}: wisselen in een dienst`,
                  'Uit: een andere bak kiezen kan alleen in het korps.',
                ),
                HASec: getal(`${x.naam}: bak wisselen`, 'Zoveel tijd kost het, op de post.', 'sec', 90, 0, 600),
              }
            : {}),
          [`${u}Uitruk`]: getal(`${x.naam}: uitrukken`, 'Bij prioriteit 1.', 'sec', x.uitruk, 5, 600),
        },
      ];
    }),
  ) as Record<
    `soort${Uitvoering}`,
    Record<
      | `${Uitvoering}${'Aan' | 'Prijs' | 'Ploeg' | 'Plek' | 'Uitruk'}`
      | `${Natte}${'Water' | 'Meer'}`
      | `${Steun}${'Snel' | 'Vanaf'}`
      | `${Blauw}Cel`
      | `${Ziek}Pat`
      | `${'WB' | 'SH'}Bak`
      | 'HAWissel'
      | 'MDRood'
      | 'HASec',
      Plusveld
    >
  >),
  ...(Object.fromEntries(
    HANGERS.map((h) => {
      const x = HANG[h];
      return [
        `hang${h}`,
        {
          [`${h}Koop`]: aan(`${x.naam} te koop`, 'Wie er al een heeft, houdt hem.'),
          [`${h}Kost`]: getal(`${x.naam}: prijs`, 'Een nieuwe kost dit.', 'euro', x.prijs, 0, 1000000),
          [`${h}Extra`]: getal(
            `${x.naam}: meer water`,
            'Komt bij het water van alle voertuigen samen.',
            '%',
            x.meer,
            0,
            100,
          ),
          [`${h}Later`]: getal(`${x.naam}: later weg`, 'Zoveel tijd kost het aankoppelen.', 'sec', x.traag, 0, 300),
        },
      ];
    }),
  ) as Record<`hang${Hang}`, Record<`${Hang}${'Koop' | 'Kost' | 'Extra' | 'Later'}`, Plusveld>>),
  rijden: {
    rijTijd: getal('Tijd van elke rit', 'Geldt voor alle voertuigen.', '%', 100, 25, 300),
    rijRegen: getal('Bij veel regen', 'Zo lang duurt een rit dan.', '%', 106, 100, 300),
    rijStorm: getal('Bij storm', 'Zo lang duurt een rit dan.', '%', 110, 100, 300),
    rijMist: getal('Bij mist', 'Zo lang duurt een rit dan.', '%', 118, 100, 300),
    rijGlad: getal('Bij gladheid', 'Zo lang duurt een rit dan.', '%', 135, 100, 300),
  },
  uitruk: {
    ...(Object.fromEntries(
      (Object.keys(UITRUK) as Rol[]).map((r) => [
        `uitruk${r}`,
        getal(`${ROL[r]}: uitrukken`, 'Bij prioriteit 1.', 'sec', UITRUK[r], 5, 600),
      ]),
    ) as Record<`uitruk${Rol}`, Plusveld>),
    vertrek2: getal('Uitrukken bij prioriteit 2', 'Vergeleken met prioriteit 1.', '%', 140, 50, 500),
    vertrek3: getal('Uitrukken bij prioriteit 3', 'Vergeleken met prioriteit 1.', '%', 200, 50, 500),
  },
  ervaring: {
    rang1: getal(
      'Punten voor de tweede rang',
      'Agent, brandwacht, medewerker of 2e klasse. De marechaussee heeft ook tussenrangen, halverwege.',
      'stuks',
      40,
      1,
      9999,
    ),
    rang2: getal('Punten voor de derde rang', 'Meer dan voor de tweede.', 'stuks', 160, 2, 9999),
    rang3: getal('Punten voor de vierde rang', 'Meer dan voor de derde.', 'stuks', 420, 3, 9999),
    rang4: getal('Punten voor de hoogste rang', 'Meer dan voor de vierde.', 'stuks', 900, 4, 9999),
    rangSnel: getal('Sneller weg per rang', 'Een ploeg met ervaring rukt eerder uit.', '%', 5, 0, 20),
  },
  onderhoud: {
    slijt: getal('Slijtage per melding', 'Bij 0 slijt een voertuig nooit.', '%', 3, 0, 50),
    beurtNa: getal('Onderhoud nodig vanaf', 'Zoveel slijtage.', '%', 70, 5, 100),
    beurtTraag: getal('Trager weg zonder onderhoud', 'Zoveel langer duurt uitrukken dan.', '%', 20, 0, 200),
    beurtPrijs: getal('Prijs van onderhoud', 'Deel van de nieuwprijs, bij 100% slijtage.', '%', 15, 0, 100),
    pechNa: getal('Pech kan vanaf', 'Zoveel slijtage. Daaronder krijgt een voertuig nooit pech.', '%', 85, 5, 100),
    pechKans: getal('Kans op pech', 'Per rit, vanaf die grens. Bij 0 nooit.', '%', 6, 0, 100),
    pechVol: getal('Kans op pech bij 100% slijtage', 'Per rit.', '%', 14, 0, 100),
  },
  kansen: {
    belMax: getal(
      'Wachtende bellers',
      'Hooguit zoveel tegelijk, voor elke speler die opneemt. Daarna komt er even geen nieuwe beller bij.',
      'stuks',
      6,
      1,
      50,
    ),
    jachtKans: getal('Achtervolgingen', 'Deel van de meldingen voor de politie.', '%', 8, 0, 100),
    bijzKans: getal(
      'Meldingen voor bijzondere voertuigen',
      'Zoals een instorting. Deel van de meldingen van die dienst, alleen bij wie zo een voertuig heeft.',
      '%',
      12,
      0,
      100,
    ),
    lastigKans: getal('Lastige bellers', 'Alleen bij een speler op het hoogste niveau.', '%', 15, 0, 100),
    feestKans: getal('Meldingen die bij een feestdag horen', 'Als er zo een past bij die dag.', '%', 60, 0, 100),
    droneMeest: getal(
      'Dingen te vinden met de drone',
      'Hooguit per incident. Geldt ook voor de helikopter.',
      'stuks',
      5,
      1,
      5,
    ),
    weerKans: getal('Meldingen die bij het weer horen', 'Als er zo een past bij het weer.', '%', 40, 0, 100),
    meeKans: getal('Melden dat het meevalt', 'Als er te veel eenheden onderweg zijn.', '%', 80, 0, 100),
    naKans: getal('Vervolg op dezelfde plek', 'Bijvoorbeeld opnieuw rook na een brand.', '%', 25, 0, 100),
    naVan: getal('Vervolg komt op zijn vroegst na', 'Gerekend vanaf het sluiten.', 'min', 10, 1, 240),
    naTot: getal('Vervolg komt uiterlijk na', 'Later dan op zijn vroegst.', 'min', 60, 2, 480),
    samenMeter: getal(
      'Meldingen samenvoegen',
      'Zover mogen de adressen hooguit uit elkaar liggen.',
      'meter',
      500,
      50,
      5000,
    ),
  },
  zorg: {
    zorgKijk: getal('Eerst kijken wat er is', 'Voordat het helpen begint.', 'sec', 90, 10, 600),
    zorgRood: getal('Helpen bij urgentie 1', 'De patiënt is in levensgevaar.', 'min', 8, 1, 60),
    zorgGeel: getal('Helpen bij urgentie 2', 'De patiënt moet snel mee.', 'min', 9, 1, 60),
    zorgGroen: getal('Helpen bij urgentie 3', 'De patiënt kan wachten.', 'min', 7, 1, 60),
    zorgKort: getal(
      'Korter helpen als er iets wacht',
      'Alleen bij wie niet mee hoeft naar het ziekenhuis.',
      '%',
      50,
      10,
      100,
    ),
    bedden: getal('Bedden in de ziekenhuizen', 'Geldt vanaf de volgende dienst.', '%', 100, 10, 500),
  },
  loon: {
    loon1: getal('Melding met prioriteit 1', 'Voor een melding die één eenheid vraagt.', 'euro', 2000, 0, 100000),
    loon2: getal('Melding met prioriteit 2', 'Voor een melding die één eenheid vraagt.', 'euro', 1200, 0, 100000),
    loon3: getal('Melding met prioriteit 3', 'Voor een melding die één eenheid vraagt.', 'euro', 700, 0, 100000),
    loonExtra: getal('Erbij voor elke volgende eenheid', 'Die de melding nodig heeft.', 'euro', 400, 0, 100000),
    loonErger: getal('Erbij als het erger kan worden', 'Voor elke stap.', 'euro', 200, 0, 100000),
    loonGeen: getal('Melding zonder inzet', 'Bijvoorbeeld een grap of een vraag.', 'euro', 300, 0, 100000),
    loonBuiten: getal('Melding voor een andere instantie', 'Die je alleen doorverbindt.', 'euro', 500, 0, 100000),
    loonCel: getal('Vervoer van een arrestant', 'Naar het bureau.', 'euro', 1200, 0, 100000),
    loonBus: getal(
      'Arrestanten naar de gevangenis',
      'Voor elke rit die de speler zelf stuurt.',
      'euro',
      900,
      0,
      100000,
    ),
    loonRev: getal('Patiënt naar de revalidatie', 'Voor elke rit die de speler zelf stuurt.', 'euro', 900, 0, 100000),
    inruil: getal('Terug bij verkoop', 'Van de prijs van het voertuig.', '%', 50, 0, 100),
  },
  niveau: {
    niv2Na: getal('Meldingen voor niveau 2', 'Zoveel betaalde meldingen.', 'stuks', 15, 1, 500),
    niv2Gem: getal('Gemiddelde voor niveau 2', 'Over die laatste meldingen.', 'cijfer', 7, 1, 10),
    niv3Na: getal('Meldingen voor niveau 3', 'Zoveel betaalde meldingen.', 'stuks', 100, 1, 500),
    niv3Gem: getal('Gemiddelde voor niveau 3', 'Over die laatste meldingen.', 'cijfer', 7.5, 1, 10),
  },
} satisfies Record<Plusgroep, Record<string, Plusveld>>;
type Sleutels<T> = T extends unknown ? keyof T : never;
export type Pluskey = Sleutels<(typeof PLUSVELD)[Plusgroep]>;
export type PlusRegels = Record<Pluskey, number>;
export const PLUSVELDEN = Object.assign({}, ...Object.values(PLUSVELD)) as Record<Pluskey, Plusveld>;
export const PLUSKEYS = Object.keys(PLUSVELDEN) as Pluskey[];
export const STANDAARDPLUS = Object.fromEntries(PLUSKEYS.map((k) => [k, PLUSVELDEN[k].gewoon])) as PlusRegels;
export const PLUSEENHEID: Record<Eenheidsoort, string> = {
  liter: ' liter',
  aan: '',
  keus: '',
  stuks: '',
  sec: ' seconden',
  min: ' minuten',
  meter: ' meter',
  km: ' kilometer',
  '%': '%',
  euro: ' euro',
  cijfer: '',
};
/** Een cijfer mag één plek achter de komma hebben, de rest is heel. */
const rond = (q: Plusveld, n: number): number => (q.eenheid === 'cijfer' ? Math.round(n * 10) / 10 : Math.round(n));
export const plusTekst = (k: Pluskey, n: number): string => {
  const q = PLUSVELDEN[k];
  if (q.kies) return q.kies.find(([x]) => x === n)?.[1].toLowerCase() ?? 'geen';
  return q.eenheid === 'aan' ? (n ? 'aan' : 'uit') : `${n.toLocaleString('nl-NL')}${PLUSEENHEID[q.eenheid]}`;
};
/** Wat steeds hoger moet zijn dan het vorige. */
const OPLOPEND: Pluskey[][] = [
  ['rang1', 'rang2', 'rang3', 'rang4'],
  ['niv2Na', 'niv3Na'],
  ['naVan', 'naTot'],
];
/** Het minimum en het maximum aan mensen, per voertuig. */
export const PLOEGPAREN: [Pluskey, Pluskey][] = [
  ...(Object.keys(BEMAND) as Rol[]).map((r): [Pluskey, Pluskey] => [`ploeg${r}`, `plek${r}`]),
  ...UITVOERINGEN.map((u): [Pluskey, Pluskey] => [`${u}Ploeg`, `${u}Plek`]),
];
/** Klopt alles samen? Geeft anders een uitleg. */
export function plusFout(p: Partial<PlusRegels>): string {
  const w = { ...STANDAARDPLUS, ...p };
  for (const [min, max] of PLOEGPAREN)
    if (w[max] < w[min]) return `${PLUSVELDEN[max].naam} mag niet minder zijn dan het minimum van ${w[min]}.`;
  for (const l of OPLOPEND)
    for (let i = 1; i < l.length; i++)
      if (w[l[i]] <= w[l[i - 1]])
        return `${PLUSVELDEN[l[i]].naam} moet meer zijn dan ${w[l[i - 1]].toLocaleString('nl-NL')}.`;
  if (!w.dienstPo && !w.dienstBr && !w.dienstAm)
    return 'Laat politie, brandweer of ambulance aan. Zonder één van die drie kan niemand spelen.';
  if (!w.szMeld && !w.szKaart)
    return 'Seizoensacties: laat minstens één manier aan, met een melding of op de kaart. Een actie uitzetten kan hierboven.';
  // Een kring van opleidingen kan niemand ooit beginnen.
  for (const s of LESNUMMER) {
    const langs: Spec[] = [s];
    for (let x = LESNUMMER[w[`eisLes${s}`] - 1]; x; x = LESNUMMER[w[`eisLes${x}`] - 1]) {
      if (x === s) return `${OPLEIDING[s].naam}: deze opleidingen wachten op elkaar. Kies een andere eis.`;
      if (langs.includes(x)) break;
      langs.push(x);
    }
  }
  return '';
}

/** Keurt wat het beheer instuurt. Bewaart alleen wat afwijkt, zodat iets nieuws later zijn gewone waarde krijgt. */
export function keurPlus(ruw: unknown): Partial<PlusRegels> | { fout: string } {
  if (!ruw || typeof ruw !== 'object') return { fout: 'Deze instellingen kloppen niet.' };
  const uit: Partial<PlusRegels> = {};
  for (const [k, v] of Object.entries(ruw)) {
    if (!Object.hasOwn(PLUSVELDEN, k)) continue;
    const q = PLUSVELDEN[k as Pluskey],
      n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
    if (q.kies && !q.kies.some(([x]) => x === n)) return { fout: `${q.naam}: kies iets uit de lijst.` };
    if (!Number.isFinite(n) || n < q.min || n > q.max) return { fout: `${q.naam}: kies ${q.min} tot ${q.max}.` };
    if (rond(q, n) !== q.gewoon) uit[k as Pluskey] = rond(q, n);
  }
  return uit;
}
/** Wat er veranderde, voor het logboek van het beheer. */
export const plusVerschil = (oud: Partial<PlusRegels>, nu: Partial<PlusRegels>): string[] =>
  PLUSKEYS.flatMap((k) => {
    const q = PLUSVELDEN[k],
      w = nu[k] ?? q.gewoon;
    return (oud[k] ?? q.gewoon) === w ? [] : [`${q.naam.toLowerCase()} ${plusTekst(k, w)}`];
  });
