import type { Melding } from './meldingen';
import { AGENT, AMB, M, n } from './nog';

/** `zorg.ts` haalt de patiënten van alle reeksen via dit bestand op, zodat ook die van hier erbij zijn. */
export { NOGEXTERN, NOGPAT } from './meldingen-uit';

/**
 * Lastige meldingen, alleen voor het hoogste niveau. Het juiste antwoord staat altijd vast en is te vinden,
 * maar de beller maakt het moeilijk. `antwoordNu()` bepaalt wat hij op een vraag zegt.
 */
export type Lastigsoort = 'vaag' | 'paniek' | 'verandert' | 'loos' | 'tegelijk';
export interface Draai {
  /** het verhaal verandert zodra je een van deze vragen stelt */ na: string[];
  /** of vanzelf, na zoveel seconden gesprek */ sec: number;
  zegt: string;
  /** wat hij daarna antwoordt; de rest blijft gelijk */ antw: Record<string, string>;
  feit: Record<string, string>;
  /** deze vragen moet je opnieuw stellen, want het oude antwoord klopt niet meer */ weer: string[];
}
export interface Lastig {
  soort: Lastigsoort;
  /** het eerste antwoord, waar je niets aan hebt; vraag je door, dan komt het echte */ eerst?: Record<string, string>;
  /** zegt niets bruikbaars tot je deze aanwijzing geeft */ kalmeer?: { met: string; gil: string[]; dan: string };
  draai?: Draai;
  /** met een van deze meldingen erbij, een paar tellen later */ tegelijk?: string[];
}
/** Wat er met een lastige beller al is gebeurd. */
export interface Lastigstand {
  /** vragen waarop hij al een vaag antwoord gaf */ al?: string[];
  kalm?: true;
  /** het verhaal is veranderd */ om?: true;
  gil?: number;
}
interface Zaakdeel {
  lastig?: Lastigstand;
}

/** Zo vaak is een nieuwe melding een lastige, als de speler daaraan toe is. */
export const LASTIGKANS = 0.15;
/** De tweede beller komt zo snel erachteraan. */
export const TWEEDE = 3;

export const antwVan = (z: Zaakdeel, m: Melding): Record<string, string> =>
  z.lastig?.om && m.lastig?.draai ? { ...m.antw, ...m.lastig.draai.antw } : m.antw;
export const feitVan = (z: Zaakdeel, m: Melding): Record<string, string> =>
  z.lastig?.om && m.lastig?.draai ? { ...m.feit, ...m.lastig.draai.feit } : m.feit;

/** Antwoord van een lastige beller. `niets` betekent dat je het nog niet weet, `om` dat zijn verhaal nu verandert. Leeg bij een gewoon antwoord. */
export function antwoordNu(z: Zaakdeel, m: Melding, v: string): { tekst: string; niets?: true; om?: true } | null {
  const l = m.lastig;
  if (!l) return null;
  const st = (z.lastig ??= {});
  if (l.kalmeer && !st.kalm) {
    if (v === l.kalmeer.met) {
      st.kalm = true;
      return { tekst: l.kalmeer.dan };
    }
    st.gil = (st.gil ?? 0) + 1;
    return { tekst: l.kalmeer.gil[(st.gil - 1) % l.kalmeer.gil.length], niets: true };
  }
  if (l.eerst?.[v] && !st.al?.includes(v)) {
    st.al = [...(st.al ?? []), v];
    return { tekst: l.eerst[v], niets: true };
  }
  if (l.draai && !st.om && l.draai.na.includes(v)) {
    st.om = true;
    return { tekst: l.draai.zegt, om: true };
  }
  return null;
}
/** Verandert het verhaal nu vanzelf, omdat het gesprek al even duurt? */
export function draaitVanzelf(z: Zaakdeel, m: Melding, sec: number): string | null {
  const d = m.lastig?.draai;
  if (!d || z.lastig?.om || sec < d.sec) return null;
  z.lastig = { ...z.lastig, om: true };
  return d.zegt;
}
/** Wat hij op een vraag gaat zeggen, zonder dat er iets verandert. Voor het klaarzetten van zijn stem. */
export function straks(z: Zaakdeel, m: Melding, v: string): string | undefined {
  const l = m.lastig,
    st = z.lastig;
  if (l?.kalmeer && !st?.kalm) return v === l.kalmeer.met ? l.kalmeer.dan : l.kalmeer.gil[0];
  if (l?.eerst?.[v] && !st?.al?.includes(v)) return l.eerst[v];
  if (l?.draai && !st?.om && l.draai.na.includes(v)) return l.draai.zegt;
  return antwVan(z, m)[v];
}

export const LASTIG: Melding[] = [
  // 1. Een vage beller: pas als je doorvraagt, hoor je wat er is.
  M(
    'vaagbeller',
    'beroerte',
    1,
    'v79 verward stil',
    ['elst-valburg', '318', 'nijm-hatert', '402'],
    'Ja, hallo. Met mij. Het gaat hier niet zo goed, hoor.',
    {
      gebeurd: 'Mijn man wilde koffie inschenken en goot alles ernaast. Toen zakte hij scheef in zijn stoel.',
      aanspreekbaar: 'Hij kijkt me wel aan, maar er komt geen goed woord uit.',
      klachten: 'Zijn linkerarm doet niets meer. Dat is nu een kwartiertje zo.',
      letsel: 'De ene kant van zijn mond hangt naar beneden.',
      ademt: 'Ja, dat gaat gewoon.',
      leeftijd: 'Hij is tweeëntachtig.',
      waarmee: 'Ik zit naast hem, in de kamer.',
      aantal: 'Alleen mijn man.',
      rustig: 'Ja. Ja, u hebt gelijk.',
      opvang: 'De buurvrouw doet de deur wel open.',
    },
    {
      gebeurd: 'Zakte ineens scheef in zijn stoel',
      aanspreekbaar: 'Kijkt, maar kan niet praten',
      klachten: 'Linkerarm werkt niet, sinds een kwartier',
      letsel: 'Scheve mond',
      leeftijd: 'Man, 82 jaar',
    },
    'gebeurd aanspreekbaar klachten',
    {
      zeg: ['rustig', 'opvang'],
      nodig: [AMB],
      eerste: 'Het lijkt op een beroerte. Wij rijden met spoed naar het ziekenhuis.',
      pat: [{ wat: 'Beroerte', code: 'CVA', afd: 'STROKE', kleur: 1, oud: [81, 83] }],
      goed: 'Meneer kreeg op tijd zijn behandeling. Hij praat alweer.',
      matig: 'Meneer leeft, maar zijn arm doet het niet meer goed.',
      slecht: 'De hulp kwam te laat. Meneer kan niet meer praten.',
      lastig: {
        soort: 'vaag',
        eerst: {
          adres: 'Nou, gewoon thuis. Waar we altijd wonen.',
          gebeurd: 'Ja, dat weet ik ook niet precies. Hij doet zo raar.',
          aanspreekbaar: 'Hoe bedoelt u dat?',
          klachten: 'Klagen? Nee, dat doet hij nooit.',
        },
      },
    },
  ),
  // 2. Paniek: eerst kalmeren, dan pas vragen.
  M(
    'paniekbeller',
    'kind',
    1,
    'v34 paniek stil',
    ['bemmel-kink', '341', 'huissen-lang', '329'],
    'Help! Hij, hij kan niet, o nee! Kom nu! Kom nu!',
    {
      gebeurd: 'Hij at een druif en die zit vast in zijn keel!',
      ademt: 'Een heel klein beetje. Het piept.',
      aanspreekbaar: 'Hij kijkt me aan, maar er komt geen geluid uit.',
      leeftijd: 'Hij is vier.',
      letsel: 'Zijn lippen worden blauw.',
      klachten: 'Nee, hij is nooit ziek.',
      waarmee: 'In de keuken, ik heb hem vast.',
      aantal: 'Alleen mijn zoontje.',
      rustig: 'Ja. Ik probeer het.',
      opvang: 'Mijn dochter gaat bij de deur staan.',
    },
    {
      gebeurd: 'Kind stikt in een druif',
      ademt: 'Krijgt nog een beetje lucht, piept',
      aanspreekbaar: 'Bij kennis, maakt geen geluid',
      letsel: 'Blauwe lippen',
      leeftijd: 'Jongen, 4 jaar',
    },
    'gebeurd ademt leeftijd',
    {
      zeg: ['rustig', 'opvang'],
      nodig: [AMB],
      eerste: 'De druif is eruit. Hij huilt, en dat is goed nieuws. Wij nemen hem mee voor controle.',
      pat: [{ wat: 'Verslikt, kort zonder lucht', code: 'KIND', afd: 'KIND', kleur: 1, oud: [4, 4] }],
      goed: 'Hij mocht dezelfde avond naar huis. Druiven gaan voortaan in vieren.',
      matig: 'Hij had te lang weinig lucht en blijft een paar dagen in het ziekenhuis.',
      slecht: 'De hulp kwam te laat voor de jongen.',
      lastig: {
        soort: 'paniek',
        kalmeer: {
          met: 'rustig',
          gil: ['Kom nou! Kom gewoon!', 'Ik weet het niet! Doe iets!', 'Hoor je me niet? Nu!'],
          dan: 'Oké. Oké, ik luister. Zeg maar wat ik moet doen.',
        },
      },
    },
  ),
  // 3. Een verhaal dat verandert: het begint klein.
  M(
    'verhaalbrand',
    'brandwoning',
    1,
    'm41 kalm vuur',
    ['heteren-dorp', '318', 'arnhem-steen', '352'],
    'Hallo, er brandt hier een vuilcontainer. Het valt wel mee, hoor.',
    {
      gebeurd: 'Er staat een container te branden, naast een huis. Iemand gooide er vast een peuk in.',
      vuur: 'Alleen in de container.',
      gebouw: 'Een hoekhuis.',
      binnen: 'Ik zie niemand.',
      rook: 'Grijs, niet zoveel.',
      gas: 'Ik ruik niets.',
      zon: 'Nee, die zie ik niet.',
      waarmee: 'Aan de overkant van de straat.',
      aantal: 'Niemand, volgens mij.',
      rustig: 'Ik ben rustig.',
      nietterug: 'Nee, ik blijf hier.',
      opvang: 'Ik ga op de hoek staan.',
      buiten: 'Ik sta al buiten.',
    },
    { gebeurd: 'Container in brand naast een woning', rook: 'Grijze rook', gebouw: 'Hoekwoning' },
    'gebeurd binnen vuur gebouw',
    {
      zeg: ['nietterug', 'opvang'],
      nodig: [n('TS', 2), AGENT, AMB],
      binnen: 780,
      eerste:
        'Het vuur is van de container naar de keuken geslagen. De bewoner staat bij het raam, wij halen hem eruit.',
      duur: 900,
      pat: [{ wat: 'Rook ingeademd', code: 'ROOK', afd: 'SEH', kleur: 2, oud: [66, 80] }],
      goed: 'De bewoner was op tijd buiten. Alleen de keuken is verloren.',
      matig: 'De bewoner is gered, maar de hele benedenverdieping brandde uit.',
      slecht: 'Er was eerst te weinig hulp. De bewoner ligt op de intensive care.',
      lastig: {
        soort: 'verandert',
        draai: {
          na: ['vuur', 'binnen', 'gebouw'],
          sec: 40,
          zegt: 'Wacht even. O nee, het slaat over! De keuken staat in brand, en er staat een man achter het raam!',
          antw: {
            gebeurd: 'Het huis brandt nu ook! Het is van de container naar de keuken geslagen!',
            vuur: 'In de keuken, beneden aan de zijkant!',
            binnen: 'Ja, een oudere man! Hij krijgt de deur niet open!',
            gebouw: 'Een hoekhuis, het zit aan een hele rij vast!',
            rook: 'Zwart nu, en het wordt steeds meer!',
            aantal: 'Die ene man, meer zie ik er niet!',
          },
          feit: {
            gebeurd: 'Brand is van de container overgeslagen naar de woning',
            vuur: 'Vuur in de keuken, begane grond',
            binnen: 'Oudere man binnen, kan er niet uit',
            gebouw: 'Hoekwoning aan een rij, kans op overslag',
            rook: 'Dikke zwarte rook',
          },
          weer: ['gebeurd'],
        },
      },
    },
  ),
  // 4. Loos alarm: het klinkt ernstig, maar er is niemand in nood.
  M(
    'waterpop',
    'water',
    1,
    'v46 paniek water',
    ['nijm-waalkade', 'bij het water', 'huissen-lang', 'bij de vijver'],
    'Er drijft iemand in het water! Hij beweegt niet!',
    {
      gebeurd: 'Ik liep met de hond en ineens zag ik een rug boven water!',
      aanspreekbaar: 'Hij reageert niet! Ik roep de hele tijd!',
      letsel: 'Dat zie ik niet! Hij ligt op zijn buik!',
      ademt: 'Hij ligt met zijn gezicht in het water!',
      aantal: 'Eén persoon!',
      leeftijd: 'Geen idee!',
      waarmee: 'Aan de kant, met mijn man!',
      rustig: 'Ja, ja!',
      opvang: 'Ik ga bij de weg staan!',
      verwijs: 'Dat ga ik doen. Sorry hoor, ik schrok me kapot.',
    },
    { gebeurd: 'Mogelijk persoon in het water', aanspreekbaar: 'Reageert niet op roepen' },
    'gebeurd aanspreekbaar',
    {
      geen: 'verwijs',
      terrein: 'water',
      nodig: [],
      eerste: 'Wij hebben hem op de kant. Het is een etalagepop.',
      goed: 'Het was een etalagepop. De gemeente heeft hem uit het water gehaald.',
      matig: 'Het was een etalagepop. Je was er wat langer mee bezig dan nodig.',
      slecht: 'De eenheden visten een etalagepop uit het water. Intussen moest een ander wachten.',
      lastig: {
        soort: 'loos',
        draai: {
          na: ['aanspreekbaar', 'letsel', 'ademt'],
          sec: 45,
          zegt: 'Wacht, mijn man heeft hem met een tak omgedraaid. Het is een pop! Een etalagepop, met een jas aan.',
          antw: {
            gebeurd: 'Het is gewoon een pop. Iemand heeft hem erin gegooid.',
            aanspreekbaar: 'Nee, het is een pop.',
            letsel: 'Er is niets, het is een pop.',
            ademt: 'Nee, een pop ademt niet.',
            aantal: 'Niemand. Alleen die pop.',
            leeftijd: 'Het is een pop.',
            rustig: 'Ja, ik moet er nu om lachen.',
          },
          feit: {
            gebeurd: 'Loos alarm, etalagepop in het water',
            aanspreekbaar: 'Loos alarm, etalagepop in het water',
          },
          weer: [],
        },
      },
    },
  ),
  // 5. Twee spoedmeldingen tegelijk: na een paar tellen gaat de telefoon nog een keer.
  M(
    'tweetegelijk',
    'verkeer',
    1,
    'm38 gehaast verkeer',
    ['arnhem-velper', 'bij het kruispunt', 'nijm-graaf', 'bij het kruispunt'],
    'Er is hier net een scooter onder een auto gekomen, midden op het kruispunt!',
    {
      gebeurd: 'De auto sloeg af en zag die jongen niet. Hij ligt nu voor de wielen.',
      bekneld: 'Nee, hij ligt los van de auto.',
      aantal: 'Alleen de jongen op de scooter. De bestuurster is in shock.',
      aanspreekbaar: 'Hij kreunt, maar hij geeft antwoord.',
      ademt: 'Ja, wel snel.',
      letsel: 'Zijn been staat helemaal verkeerd en het bloedt flink.',
      leeftijd: 'Een jaar of zeventien.',
      rijbaan: "Alles staat vast. Een paar auto's rijden er over de stoep langs.",
      waarmee: 'Ik zit bij hem.',
      druk: 'Ik druk met mijn sjaal, ja.',
      nietbewegen: 'Hij blijft liggen, ik houd zijn hoofd stil.',
      afstand: 'Iemand houdt het verkeer tegen.',
      rustig: 'Dat lukt wel.',
      opvang: 'Er staat iemand op de hoek.',
    },
    {
      gebeurd: 'Scooter aangereden door afslaande auto',
      letsel: 'Open beenbreuk, bloedt flink',
      aantal: 'Eén gewonde',
      aanspreekbaar: 'Aanspreekbaar',
      rijbaan: 'Kruispunt dicht, verkeer rijdt over de stoep',
    },
    'letsel aanspreekbaar aantal',
    {
      zeg: ['druk', 'nietbewegen'],
      nodig: [AGENT, AMB],
      eerste: 'Eén gewonde met een open beenbreuk. Wij zetten het kruispunt af.',
      duur: 540,
      pat: [{ wat: 'Open onderbeenbreuk', code: 'TRAUMA', afd: 'TRAUMA', kleur: 1, oud: [16, 18] }],
      goed: 'De jongen is nog dezelfde avond geopereerd. Het been komt goed.',
      matig: 'De jongen verloor veel bloed en ligt langer in het ziekenhuis.',
      slecht: 'De hulp kwam te laat om het been te redden.',
      lastig: { soort: 'tegelijk', tegelijk: ['hart', 'benauwd', 'allergie', 'koortsstuip'] },
    },
  ),
];
