import { plek } from './gebied';
import type { Dienst, Rol } from './eenheden';

export interface Soort { naam: string; dienst: Dienst; prio: 1 | 2 | 3; /** standaard inzetvoorstel */ inzet: [Rol, number][] }
export const SOORTEN = {
  brandwoning: { naam: 'Brand, woning', dienst: 'br', prio: 1, inzet: [['TS', 2], ['HW', 1], ['OVD', 1], ['NH', 1], ['AMB', 1]] },
  brandauto: { naam: 'Brand, voertuig', dienst: 'br', prio: 1, inzet: [['TS', 1], ['NH', 1]] },
  brandbuiten: { naam: 'Brand, buiten', dienst: 'br', prio: 2, inzet: [['TS', 1]] },
  gas: { naam: 'Gaslucht', dienst: 'br', prio: 1, inzet: [['TS', 1], ['NH', 1]] },
  water: { naam: 'Persoon te water', dienst: 'br', prio: 1, inzet: [['WO', 1], ['TS', 1], ['AMB', 1], ['NH', 1]] },
  dier: { naam: 'Dier in nood', dienst: 'br', prio: 3, inzet: [['TS', 1]] },
  storm: { naam: 'Stormschade', dienst: 'br', prio: 2, inzet: [['TS', 1], ['NH', 1]] },
  reanimatie: { naam: 'Reanimatie', dienst: 'am', prio: 1, inzet: [['AMB', 2], ['NH', 1]] },
  hart: { naam: 'Pijn op de borst', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  allergie: { naam: 'Allergische reactie', dienst: 'am', prio: 1, inzet: [['AMB', 1]] },
  val: { naam: 'Val, letsel', dienst: 'am', prio: 2, inzet: [['AMB', 1]] },
  verkeer: { naam: 'Verkeer, letsel', dienst: 'po', prio: 1, inzet: [['NH', 1], ['AMB', 1]] },
  bekneld: { naam: 'Verkeer, beknelling', dienst: 'br', prio: 1, inzet: [['HV', 1], ['TS', 1], ['AMB', 1], ['VK', 1], ['NH', 1]] },
  inbraak: { naam: 'Inbraak, dader binnen', dienst: 'po', prio: 1, inzet: [['NH', 2]] },
  overval: { naam: 'Overval', dienst: 'po', prio: 1, inzet: [['NH', 2], ['HG', 1]] },
  vechten: { naam: 'Vechtpartij', dienst: 'po', prio: 1, inzet: [['NH', 2]] },
  diefstal: { naam: 'Winkeldief vastgehouden', dienst: 'po', prio: 2, inzet: [['NH', 1]] },
  overlast: { naam: 'Geluidsoverlast', dienst: 'po', prio: 3, inzet: [['NH', 1]] },
  vermist: { naam: 'Vermissing', dienst: 'po', prio: 2, inzet: [['NH', 1]] },
} satisfies Record<string, Soort>;
export type SoortId = keyof typeof SOORTEN;
export const soort = (id: SoortId): Soort => SOORTEN[id];

export type Gemoed = 'paniek' | 'bang' | 'boos' | 'kalm' | 'fluister' | 'verward' | 'gehaast';
export type Geluid = 'vuur' | 'verkeer' | 'wind' | 'stil' | 'straat' | 'water' | 'feest';
export interface Nodig { rol: Rol[]; n: number }
export interface Waar { plek: string; nr?: string; naam: string; detail?: string; /** afwijkende stem bij deze naam */ stem?: 'v' | 'm' }
export interface Melding {
  id: string; /** juiste indelingen, de beste eerst */ soort: SoortId[]; prio: 1 | 2 | 3; waar: Waar[];
  stem: 'v' | 'm'; oud: number; gemoed: Gemoed; geluid: Geluid;
  opening: string; antw: Record<string, string>; /** wat er in het kladblok komt, per vraag */ feit: Record<string, string>; /** vragen die er echt toe doen */ sleutel: string[];
  /** aanwijzingen die de beller helpen */ zeg?: string[];
  nodig: Nodig[]; /** streeftijd in seconden, van opnemen tot de eerste juiste eenheid ter plaatse */ binnen: number;
  eerste: string; later?: { tekst: string; nodig: Nodig[] };
  duur: number; vervoer?: boolean; goed: string; matig: string; slecht: string;
  dubbel?: { naam: string; stem: 'v' | 'm'; opening: string; antw: Record<string, string> };
  /** geen inzet nodig, wel de juiste verwijzing */ geen?: 'verwijs' | 'huisarts';
}
const n = (rol: Rol | Rol[], aantal = 1): Nodig => ({ rol: Array.isArray(rol) ? rol : [rol], n: aantal });

export const MELDINGEN: Melding[] = [
  { id: 'woningbrand', soort: ['brandwoning'], prio: 1, waar: [{ plek: 'elst-valburg', nr: '314', naam: 'Marja Willems' }, { plek: 'huissen-lang', nr: '341', naam: 'Petra Janssen' }], stem: 'v', oud: 58, gemoed: 'paniek', geluid: 'vuur',
    opening: 'Er slaan vlammen uit het dak bij de buren! Jullie moeten nu komen!',
    antw: { adres: '{adres}! Alsjeblieft, schiet op!', plaats: 'In {plaats}!', gebeurd: 'Er staat een huis in brand! De vlammen komen zo uit het dak!', naam: '{naam}, ik woon ernaast.', tel: 'Ja, dit is mijn eigen telefoon.', waarmee: 'Ik sta op straat, voor mijn eigen huis.', binnen: 'Ik zie mijn buurvrouw niet! Haar auto staat er wel. Ze is slecht ter been.', vuur: 'Boven, aan de achterkant. O nee, er springt een ruit!', rook: 'Zwart. Heel dikke zwarte rook.', gebouw: 'Een tussenwoning. Ik zit eraan vast!', gas: 'Ik ruik geen gas. Gasflessen weet ik niet.', zon: 'Ja, het hele dak ligt vol zonnepanelen.', aantal: 'Dat weet ik niet, ik zie niemand!', nietterug: 'Oké. Maar zij is misschien nog binnen!', buiten: 'Ik ben al buiten. Mijn man haalt de hond.', opvang: 'Ja, mijn man gaat op de hoek staan.' },
    feit: { gebeurd: 'Vlammen uit dak, melder is de buurvrouw', binnen: 'Bewoonster mogelijk nog binnen, slecht ter been', vuur: 'Vuur boven, achterzijde. Ruit gesprongen', rook: 'Dikke zwarte rook', gebouw: 'Tussenwoning, kans op overslag', zon: 'Zonnepanelen op het dak' }, sleutel: ['adres', 'binnen', 'vuur', 'gebouw'], zeg: ['nietterug', 'opvang', 'onderweg'],
    nodig: [n('TS', 2), n('NH'), n('AMB')], binnen: 780, eerste: 'Uitslaande brand op de eerste verdieping. Wij gaan naar binnen voor de bewoonster.', later: { tekst: 'Het vuur zit onder de pannen. Graag een hoogwerker en een officier van dienst.', nodig: [n('HW'), n('OVD')] }, duur: 1200, vervoer: true,
    goed: 'De bewoonster is op tijd uit het huis gehaald. De huizen ernaast bleven gespaard.', matig: 'De bewoonster is gered, maar het vuur sloeg over naar het huis ernaast.', slecht: 'De brandweer kwam te laat om de woning te redden. De bewoonster ligt met rook in de longen in het ziekenhuis.',
    dubbel: { naam: 'Joost de Vries', stem: 'm', opening: 'Ja hallo, ik rijd hier langs en ik zie een enorme brand!', antw: { adres: 'Dat is op de {straat} in {plaats}, je ziet het van ver.', gebeurd: 'Er staat een huis in brand, de rook hangt over de hele straat.', naam: '{naam}.', binnen: 'Geen idee, er staan wel mensen op straat.', onderweg: 'Mooi zo, dan rijd ik door.' } } },

  { id: 'aanrijding', soort: ['bekneld', 'verkeer'], prio: 1, waar: [{ plek: 'a15-elst', nr: 'rechts 158,4', naam: 'Kees Bakker', detail: 'A15' }, { plek: 'a50-heteren', nr: 'links 160,9', naam: 'Ruud Smits', detail: 'A50' }], stem: 'm', oud: 44, gemoed: 'gehaast', geluid: 'verkeer',
    opening: 'Er is net een auto op een vrachtwagen geknald, vlak voor mij!',
    antw: { adres: 'Op de snelweg, de {detail}. Waar precies weet ik niet. Ergens bij {plaats}.', plaats: 'In de buurt van {plaats}, op de {detail}.', paal: 'Even kijken. Ja, er staat {nr}.', gebeurd: 'Een personenauto zit achter op een vrachtwagen. De hele voorkant is weg.', naam: '{naam}.', tel: 'Ja, dat kan.', waarmee: 'Ik sta op de vluchtstrook, achter de auto.', bekneld: 'Ja! De bestuurder krijgt zijn benen er niet uit.', rijbaan: 'Nee, de rechterrijstrook ligt vol. Ze rijden er vlak langs!', aantal: 'Eén in de auto. De chauffeur van de vrachtwagen loopt rond.', aanspreekbaar: 'Hij kreunt, maar hij geeft wel antwoord.', ademt: 'Ja, hij ademt.', letsel: 'Hij bloedt aan zijn hoofd en zijn benen zitten klem.', leeftijd: 'Een jaar of dertig, denk ik.', gas: 'Er loopt wel iets onder de auto uit.', afstand: 'Oké, ik ga achter de vangrail staan.', druk: 'Ik heb een trui, die druk ik ertegen.', veilig: 'Niet echt, het verkeer raast hier langs.' },
    feit: { gebeurd: 'Personenauto achter op vrachtwagen', paal: 'Hectometerpaal {nr}', bekneld: 'Bestuurder bekneld aan de benen', rijbaan: 'Rechterrijstrook dicht, verkeer rijdt nog', aantal: 'Eén gewonde', letsel: 'Hoofdwond, benen klem', gas: 'Er lekt vloeistof onder de auto' }, sleutel: ['paal', 'bekneld', 'aantal', 'rijbaan'], zeg: ['afstand', 'druk', 'onderweg'],
    nodig: [n(['VK', 'NH']), n('AMB'), n('HV')], binnen: 840, eerste: 'Ter plaatse. Eén slachtoffer bekneld, aanspreekbaar. Wij sluiten de rijstrook af.', later: { tekst: 'Er lekt brandstof. Graag een tankautospuit voor de veiligheid.', nodig: [n('TS')] }, duur: 1100, vervoer: true,
    goed: 'De bestuurder is snel bevrijd en ligt met een gebroken been in het ziekenhuis.', matig: 'De bestuurder is bevrijd, maar het duurde langer dan nodig.', slecht: 'De bestuurder zat veel te lang klem en is er slecht aan toe.',
    dubbel: { naam: 'Sanne Mulder', stem: 'v', opening: 'Hoi, er staat hier een ongeluk op de snelweg, weten jullie dat al?', antw: { adres: 'Op de {detail} bij {plaats}.', paal: '{nr}, geloof ik.', gebeurd: 'Een auto onder een vrachtwagen.', naam: '{naam}.', onderweg: 'O gelukkig. Dan hang ik op.' } } },

  { id: 'valtrap', soort: ['val'], prio: 2, waar: [{ plek: 'velp-hoofd', nr: '437', naam: 'Annie Peters' }, { plek: 'zetten-hoofd', nr: '272', naam: 'Riet Hendriks' }], stem: 'v', oud: 76, gemoed: 'bang', geluid: 'stil',
    opening: 'Mijn man is van de trap gevallen. Hij kan niet meer opstaan.',
    antw: { adres: '{adres}, in {plaats}.', plaats: 'In {plaats}.', gebeurd: 'Hij miste een tree en viel een stuk of zes treden naar beneden.', naam: '{naam}.', tel: 'Ja, ik blijf bij de telefoon.', waarmee: 'Ik zit naast hem in de gang.', aanspreekbaar: 'Ja, hij praat gewoon. Hij moppert zelfs.', ademt: 'Ja, dat gaat goed.', letsel: 'Zijn heup doet heel erg pijn. Zijn been ligt een beetje raar.', leeftijd: 'Negenenzeventig.', klachten: 'Hij slikt bloedverdunners.', aantal: 'Alleen mijn man.', nietbewegen: 'Goed. Ik pak een deken voor hem.', opvang: 'Ik doe de voordeur alvast open.', binnen: 'Wij zijn hier samen.' },
    feit: { gebeurd: 'Man van trap gevallen, zes treden', aanspreekbaar: 'Slachtoffer aanspreekbaar', letsel: 'Vermoeden gebroken heup', leeftijd: 'Man, 79 jaar', klachten: 'Gebruikt bloedverdunners' }, sleutel: ['adres', 'aanspreekbaar', 'letsel', 'klachten'], zeg: ['nietbewegen', 'opvang', 'onderweg'],
    nodig: [n('AMB')], binnen: 1500, eerste: 'Wij zijn bij de patiënt. Waarschijnlijk een gebroken heup, hij is stabiel.', duur: 700, vervoer: true,
    goed: 'Meneer is rustig vervoerd en wordt morgen geopereerd aan zijn heup.', matig: 'Meneer lag lang op de koude vloer, maar is nu in het ziekenhuis.', slecht: 'Meneer lag veel te lang op de vloer en raakte onderkoeld.' },

  { id: 'reanimatie', soort: ['reanimatie'], prio: 1, waar: [{ plek: 'bemmel-dorp', nr: '326', naam: 'Mark van Dijk', detail: 'sporthal' }, { plek: 'elst-dorp', nr: '388', naam: 'Tim Verbeek', detail: 'sportzaal' }], stem: 'm', oud: 35, gemoed: 'paniek', geluid: 'stil',
    opening: 'Er is iemand in elkaar gezakt! Hij doet niks meer!',
    antw: { adres: 'De {detail}, {adres}!', plaats: '{plaats}!', gebeurd: 'Hij was aan het zaalvoetballen en zakte ineens in elkaar.', naam: '{naam}.', tel: 'Ja, ja!', waarmee: 'Ik sta naast hem op het veld.', aanspreekbaar: 'Nee! Hij reageert nergens op.', ademt: 'Volgens mij niet. Hij snakt een beetje, heel raar.', leeftijd: 'Begin vijftig.', letsel: 'Ik zie geen bloed. Hij is helemaal grauw.', klachten: 'Hij zei net dat hij zich niet lekker voelde.', aantal: 'Alleen hij.', reanimeer: 'Oké, ik begin! Een, twee, drie, vier!', opvang: 'Er rent al iemand naar de ingang.', blijf: 'Ik zet je op de luidspreker!', onderweg: 'Snel alsjeblieft!' },
    feit: { gebeurd: 'Man in elkaar gezakt tijdens het sporten', aanspreekbaar: 'Niet aanspreekbaar', ademt: 'Ademt niet normaal', leeftijd: 'Man, begin 50', reanimeer: 'Omstander reanimeert' }, sleutel: ['adres', 'aanspreekbaar', 'ademt'], zeg: ['reanimeer', 'opvang', 'blijf'],
    nodig: [n('AMB', 2), n(['NH', 'TS'])], binnen: 660, eerste: 'Wij nemen de reanimatie over.', duur: 1000, vervoer: true,
    goed: 'Zijn hart klopt weer. Dankzij de snelle reanimatie heeft hij een goede kans.', matig: 'Zijn hart klopt weer, maar hij kreeg lang geen zuurstof.', slecht: 'De hulp kwam te laat. Meneer is overleden.' },

  { id: 'inbreker', soort: ['inbraak'], prio: 1, waar: [{ plek: 'lent-laauwik', nr: '218', naam: 'Lisa Kok' }, { plek: 'elst-valburg', nr: '322', naam: 'Noor Schouten' }], stem: 'v', oud: 27, gemoed: 'fluister', geluid: 'stil',
    opening: 'Er loopt iemand beneden. Ik ben alleen thuis.',
    antw: { adres: '{adres}.', plaats: '{plaats}.', gebeurd: 'Ik hoorde glas breken. Er loopt iemand door mijn huis.', naam: '{naam}.', tel: 'Nee, niet bellen! Dan hoort hij me.', waarmee: 'In de badkamer, boven. De deur zit op slot.', dader: 'Ja. Ik hoor hem in de keuken, kasten opentrekken.', wapens: 'Weet ik niet. Ik heb hem niet gezien.', signalement: 'Ik heb niemand gezien. Ik hoor een zware stem, dus misschien zijn het er twee.', voertuig: 'Er staat een donkere bus voor, met de lichten aan.', vlucht: 'Hij is er nog.', veilig: 'Ik denk het wel. De deur is op slot.', aantal: 'Alleen ik.', blijf: 'Ja. Blijf bij me alsjeblieft.', rustig: 'Ik probeer het.', onderweg: 'Oké. Zonder sirene alsjeblieft.', buiten: 'Dat kan niet, dan moet ik langs hem.' },
    feit: { gebeurd: 'Glasgerinkel, onbekende in de woning', waarmee: 'Melder zit boven in de badkamer, deur op slot', dader: 'Dader nog binnen, in de keuken', signalement: 'Mogelijk twee daders', voertuig: 'Donkere bus voor de deur, lichten aan', tel: 'Niet terugbellen' }, sleutel: ['adres', 'waarmee', 'dader', 'voertuig'], zeg: ['blijf', 'onderweg'],
    nodig: [n(['NH', 'HG'], 2)], binnen: 780, eerste: 'Wij naderen stil. Voordeur staat open.', later: { tekst: 'Eén verdachte vast, een tweede is de tuinen in gerend. Graag een hond.', nodig: [n('HG')] }, duur: 700,
    goed: 'Beide inbrekers zijn aangehouden. De bewoonster is ongedeerd.', matig: 'De inbrekers waren net weg. De bewoonster is ongedeerd.', slecht: 'De inbrekers zijn ontkomen met sieraden en een laptop. De bewoonster is erg geschrokken.' },

  { id: 'winkeldief', soort: ['diefstal'], prio: 2, waar: [{ plek: 'arnhem-kronen', nr: 'winkelcentrum', naam: 'Yusuf Demir' }, { plek: 'zevenaar-markt', nr: '214', naam: 'Bram Kuipers' }], stem: 'm', oud: 38, gemoed: 'kalm', geluid: 'straat',
    opening: 'Goedenavond, met de beveiliging. Wij hebben een winkeldief vast.',
    antw: { adres: '{adres} in {plaats}, wij zitten in het kantoor achterin.', plaats: '{plaats}.', gebeurd: 'Hij liep met een tas vol parfum langs de kassa.', naam: '{naam}, beveiliger.', tel: 'Ja, prima.', waarmee: 'In het kantoor, samen met hem en een collega.', dader: 'Ja, hij zit hier op een stoel.', wapens: 'Hij had een mesje in zijn zak. Dat hebben we afgepakt.', signalement: 'Man, rond de twintig, grijze trui en een pet.', voertuig: 'Nee, niks gezien.', veilig: 'Ja hoor, hij is nu rustig.', aantal: 'Er is niemand gewond.', onderweg: 'Dank je, wij wachten.' },
    feit: { gebeurd: 'Diefstal van parfum, man aangehouden door beveiliging', dader: 'Verdachte zit in kantoor', wapens: 'Mes afgepakt', signalement: 'Man, rond 20, grijze trui, pet' }, sleutel: ['adres', 'dader', 'wapens'], zeg: ['onderweg'],
    nodig: [n('NH')], binnen: 1800, eerste: 'Verdachte overgenomen. Wij nemen hem mee naar het bureau.', duur: 500,
    goed: 'De verdachte is meegenomen en de winkel heeft de spullen terug.', matig: 'De verdachte is meegenomen, al moest de beveiliging lang wachten.', slecht: 'De beveiliging moest de verdachte laten gaan omdat er niemand kwam.' },

  { id: 'overlast', soort: ['overlast'], prio: 3, waar: [{ plek: 'arnhem-steen', nr: '352', naam: 'Gerda Vos' }, { plek: 'bemmel-dorp', nr: '340', naam: 'Hans Brouwer', stem: 'm' }], stem: 'v', oud: 63, gemoed: 'boos', geluid: 'feest',
    opening: 'Dit is nu al de derde avond! Mijn hele vloer staat te trillen van die muziek!',
    antw: { adres: '{adres}, {plaats}. De buren op één hoog!', plaats: '{plaats}.', gebeurd: 'Keiharde muziek, geschreeuw, en ze doen de deur niet open.', naam: '{naam}, en schrijf dat maar goed op.', tel: 'Ja, ik slaap toch niet.', waarmee: 'In mijn eigen woonkamer, waar dacht je?', dader: 'Ja natuurlijk, ze zijn binnen aan het feesten.', wapens: 'Nee, gewoon herrie.', aantal: 'Niemand is gewond. Alleen mijn oren.', veilig: 'Ja, maar ik word er gek van.', onderweg: 'Dat zeiden jullie gisteren ook!', rustig: 'Rustig? Met die herrie?' },
    feit: { gebeurd: 'Harde muziek, derde avond op rij', dader: 'Feest op eenhoog', wapens: 'Geen dreiging' }, sleutel: ['adres', 'gebeurd', 'wapens'], zeg: ['onderweg', 'rustig'],
    nodig: [n('NH')], binnen: 3600, eerste: 'Wij horen de muziek al op straat. Wij gaan praten.', duur: 400,
    goed: 'De muziek is uit. De bewoners hebben een waarschuwing gekregen.', matig: 'De muziek is uit, maar het heeft lang geduurd.', slecht: 'Er kwam niemand. Mevrouw heeft een klacht ingediend.' },

  { id: 'kat', soort: ['dier'], prio: 3, waar: [{ plek: 'oosterbeek-utr', nr: '618', naam: 'Ella de Boer' }, { plek: 'huissen-lang', nr: '355', naam: 'Fleur Maas' }], stem: 'v', oud: 31, gemoed: 'bang', geluid: 'wind',
    opening: 'Mijn kat zit al sinds vanmiddag boven in een boom. Hij kan er niet meer uit.',
    antw: { adres: '{adres} in {plaats}, in de voortuin.', plaats: '{plaats}.', gebeurd: 'Hij schrok van een hond en klom omhoog. Nu zit hij op een meter of tien.', naam: '{naam}. En de kat heet Pluis.', tel: 'Ja, natuurlijk.', waarmee: 'Onder de boom, met een blikje tonijn.', letsel: 'Hij mauwt heel zielig, maar ik zie geen bloed.', aantal: 'Alleen de kat.', veilig: 'Ja, ik wel.', onderweg: 'O, wat fijn! Dank u wel!', afstand: 'Oké, ik klim er niet zelf in.' },
    feit: { gebeurd: 'Kat zit op 10 meter in een boom', waarmee: 'Melder staat bij de boom' }, sleutel: ['adres', 'gebeurd'], zeg: ['afstand', 'onderweg'],
    nodig: [n(['TS', 'HW'])], binnen: 3600, eerste: 'Wij zetten de ladder tegen de boom.', duur: 420,
    goed: 'Pluis is veilig beneden en heeft de tonijn opgegeten.', matig: 'Pluis is veilig, al werd het een lange avond.', slecht: 'Er kwam niemand. De buurman viel van zijn eigen ladder toen hij de kat wilde halen.' },

  { id: 'autobrand', soort: ['brandauto'], prio: 1, waar: [{ plek: 'arnhem-kronen', nr: 'parkeerplaats', naam: 'Dennis Post' }, { plek: 'elst-aam', nr: 'parkeerplaats', naam: 'Ilse Jacobs', stem: 'v' }], stem: 'm', oud: 24, gemoed: 'gehaast', geluid: 'vuur',
    opening: 'Er staat hier een auto in de fik, op de parkeerplaats!',
    antw: { adres: '{straat} in {plaats}, op de grote parkeerplaats.', plaats: '{plaats}.', gebeurd: 'Er kwam rook onder de motorkap uit en nu staat de hele voorkant in brand.', naam: '{naam}.', tel: 'Ja, is goed.', waarmee: 'Ik sta een meter of dertig verderop.', binnen: 'Nee, de auto is leeg. De eigenaar staat naast me.', vuur: 'De voorkant. En de auto ernaast begint ook te roken!', rook: 'Zwart, en het stinkt naar plastic.', gas: 'De eigenaar zegt dat hij op gas rijdt!', gebouw: 'Er staat geen gebouw naast, wel andere auto\'s.', aantal: 'Niemand gewond.', afstand: 'Oké, ik stuur iedereen weg.', dader: 'Nee, het begon vanzelf.' },
    feit: { gebeurd: 'Auto staat in brand, voorzijde', binnen: 'Niemand in de auto', vuur: 'Auto ernaast begint te roken', gas: 'Auto rijdt op lpg' }, sleutel: ['adres', 'binnen', 'gas', 'vuur'], zeg: ['afstand', 'onderweg'],
    nodig: [n('TS'), n('NH')], binnen: 780, eerste: 'Eén auto in brand, wij blussen met schuim.', duur: 600,
    goed: 'Het vuur is snel geblust. De auto\'s ernaast hebben alleen roetschade.', matig: 'Twee auto\'s zijn uitgebrand. Niemand is gewond.', slecht: 'Het vuur sloeg over op vijf auto\'s voordat de brandweer er was.' },

  { id: 'fietser', soort: ['verkeer'], prio: 1, waar: [{ plek: 'nijm-singel', nr: 'ter hoogte van de rotonde', naam: 'Eva Hoekstra' }, { plek: 'elst-dorp', nr: 'kruising', naam: 'Jeroen Blom', stem: 'm' }], stem: 'v', oud: 41, gemoed: 'bang', geluid: 'verkeer',
    opening: 'Er is een meisje aangereden op haar fiets! De auto is doorgereden!',
    antw: { adres: 'De {straat} in {plaats}, {nr}.', plaats: '{plaats}.', gebeurd: 'De auto reed door rood en raakte haar vol. Hij is er gewoon vandoor gegaan.', naam: '{naam}.', tel: 'Ja.', waarmee: 'Ik zit bij haar op de stoep.', aantal: 'Eén, een meisje.', aanspreekbaar: 'Ja, ze huilt. Ze weet hoe ze heet.', ademt: 'Ja.', letsel: 'Haar pols staat scheef en ze heeft een wond op haar hoofd.', leeftijd: 'Vijftien, zegt ze.', voertuig: 'Een zwarte Golf. Het kenteken begon met een G en een T.', vlucht: 'Richting de snelweg, heel hard.', signalement: 'Een man met een baard, meer zag ik niet.', dader: 'Nee, die is weg!', druk: 'Ik druk mijn sjaal erop.', nietbewegen: 'Ze blijft liggen, ik houd haar warm.', rijbaan: 'Ja, de auto\'s rijden eromheen.' },
    feit: { gebeurd: 'Fietser aangereden, automobilist doorgereden', aanspreekbaar: 'Slachtoffer aanspreekbaar', letsel: 'Pols gebroken, hoofdwond', leeftijd: 'Meisje, 15 jaar', voertuig: 'Zwarte Golf, kenteken begint met GT', vlucht: 'Gevlucht richting snelweg' }, sleutel: ['adres', 'letsel', 'voertuig', 'vlucht'], zeg: ['druk', 'nietbewegen', 'onderweg'],
    nodig: [n('AMB'), n('NH')], binnen: 780, eerste: 'Slachtoffer is aanspreekbaar. Wij vangen haar op.', later: { tekst: 'Getuige zag de zwarte Golf net op de snelweg. Kan verkeer uitkijken?', nodig: [n(['VK', 'NH'])] }, duur: 700, vervoer: true,
    goed: 'Het meisje heeft alleen een gebroken pols. De bestuurder is aangehouden.', matig: 'Het meisje is geholpen. De bestuurder is nog niet gevonden.', slecht: 'Het meisje lag te lang op straat en de bestuurder is spoorloos.' },

  { id: 'gaslucht', soort: ['gas'], prio: 1, waar: [{ plek: 'arnhem-steen', nr: '368', naam: 'Fatima Aydin', detail: 'flat' }, { plek: 'velp-hoofd', nr: '451', naam: 'Ria Dekker', detail: 'appartement' }], stem: 'v', oud: 49, gemoed: 'bang', geluid: 'stil',
    opening: 'Het ruikt hier heel sterk naar gas, in het hele trappenhuis.',
    antw: { adres: '{adres} in {plaats}.', plaats: '{plaats}.', gebeurd: 'Ik kwam thuis en de gaslucht sloeg me in het gezicht. Het komt van de eerste verdieping.', naam: '{naam}.', tel: 'Ja.', waarmee: 'Ik sta nog in het trappenhuis.', binnen: 'Ja, er wonen hier acht gezinnen. Bijna iedereen is thuis.', gas: 'Ja, heel sterk. Ik krijg er hoofdpijn van.', gebouw: 'Een gebouw van vier verdiepingen.', vuur: 'Nee, geen vuur.', rook: 'Nee, geen rook.', aantal: 'Mijn buurjongen is misselijk.', buiten: 'Goed. Moet ik aanbellen bij de anderen?', opvang: 'Ja, ik wacht aan de overkant.', nietterug: 'Oké, ik ga niet meer naar binnen.' },
    feit: { gebeurd: 'Sterke gaslucht in trappenhuis, eerste verdieping', binnen: 'Acht gezinnen, bijna iedereen thuis', gebouw: 'Gebouw van vier verdiepingen', aantal: 'Eén persoon misselijk' }, sleutel: ['adres', 'gas', 'binnen', 'gebouw'], zeg: ['buiten', 'nietterug', 'opvang'],
    nodig: [n('TS'), n('NH')], binnen: 780, eerste: 'Wij meten gas in het trappenhuis. Wij ontruimen het pand.', later: { tekst: 'Eén bewoner is onwel geworden. Graag een ambulance.', nodig: [n('AMB')] }, duur: 800,
    goed: 'De gaskraan is dicht en iedereen staat veilig buiten.', matig: 'Het lek is dicht. Twee bewoners zijn nagekeken in het ziekenhuis.', slecht: 'Er volgde een kleine explosie in de hal. Drie bewoners zijn gewond.' },

  { id: 'allergie', soort: ['allergie'], prio: 1, waar: [{ plek: 'huissen-lang', nr: '363', naam: 'Kim van Leeuwen' }, { plek: 'zevenaar-markt', nr: '230', naam: 'Daan Prins', stem: 'm' }], stem: 'v', oud: 34, gemoed: 'paniek', geluid: 'stil',
    opening: 'Mijn zoontje heeft noten gegeten en zijn hele gezicht zwelt op!',
    antw: { adres: '{adres}, {plaats}!', plaats: '{plaats}!', gebeurd: 'Hij at een koekje bij de buren. Daar zaten noten in.', naam: '{naam}, ik ben zijn ouder.', tel: 'Ja!', waarmee: 'Thuis, hij zit op mijn schoot.', aanspreekbaar: 'Ja, maar hij wordt suf.', ademt: 'Hij piept bij het ademen!', letsel: 'Zijn lippen zijn dik en hij zit onder de rode vlekken.', leeftijd: 'Zes jaar.', klachten: 'Ja, hij is allergisch. We hebben een prikpen, maar ik durf niet goed.', aantal: 'Alleen hij.', rustig: 'Ik probeer het! Kom alsjeblieft snel!', opvang: 'De buurman staat al buiten.', onderweg: 'Dank u, dank u!' },
    feit: { gebeurd: 'Kind at noten, allergische reactie', ademt: 'Piepende ademhaling', letsel: 'Gezicht zwelt op, rode vlekken', leeftijd: 'Jongen, 6 jaar', klachten: 'Prikpen aanwezig, nog niet gebruikt' }, sleutel: ['adres', 'ademt', 'leeftijd', 'klachten'], zeg: ['rustig', 'opvang', 'blijf'],
    nodig: [n('AMB')], binnen: 720, eerste: 'Medicijn toegediend. Hij ademt al beter.', duur: 600, vervoer: true,
    goed: 'De jongen knapt snel op en mag morgen weer naar huis.', matig: 'De jongen is stabiel, maar moest aan de beademing.', slecht: 'De ambulance kwam te laat. De jongen ligt op de intensive care.' },

  { id: 'tewater', soort: ['water'], prio: 1, waar: [{ plek: 'nijm-waalkade', nr: 'bij de brug', naam: 'Stijn Kramer' }, { plek: 'arnhem-rijnkade', nr: 'bij de steiger', naam: 'Roos van Loon', stem: 'v' }], stem: 'm', oud: 22, gemoed: 'paniek', geluid: 'water',
    opening: 'Er is iemand in het water gevallen! Ik zie hem niet meer!',
    antw: { adres: 'De {straat} in {plaats}, {nr}!', plaats: '{plaats}!', gebeurd: 'Hij liep op de rand en gleed uit. Hij dreef weg met de stroom.', naam: '{naam}.', tel: 'Ja!', waarmee: 'Ik ren langs de kade!', aantal: 'Eén man.', aanspreekbaar: 'Hij riep net nog, nu hoor ik niks.', leeftijd: 'Een jaar of twintig.', signalement: 'Hij draagt een rode jas!', vlucht: 'Hij dreef stroomafwaarts, van de brug af.', afstand: 'Oké, ik spring er niet in.', klachten: 'Hij had best wat gedronken.', onderweg: 'Schiet op, het water is ijskoud!' },
    feit: { gebeurd: 'Man van de kade in het water gevallen', signalement: 'Draagt rode jas', vlucht: 'Drijft stroomafwaarts', aanspreekbaar: 'Niet meer te horen', klachten: 'Had gedronken' }, sleutel: ['adres', 'vlucht', 'signalement'], zeg: ['afstand', 'blijf'],
    nodig: [n('WO'), n('AMB'), n('NH')], binnen: 600, eerste: 'Wij zoeken langs de kade.', duur: 800, vervoer: true,
    goed: 'Duikers haalden de man snel uit het water. Hij is onderkoeld, maar leeft.', matig: 'De man is uit het water gehaald en ligt op de intensive care.', slecht: 'De man is te laat gevonden.' },

  { id: 'vechten', soort: ['vechten'], prio: 1, waar: [{ plek: 'arnhem-koren', nr: 'voor een café', naam: 'Pim Scholten' }, { plek: 'nijm-molen', nr: 'voor een café', naam: 'Joris Bos' }], stem: 'm', oud: 29, gemoed: 'gehaast', geluid: 'feest',
    opening: 'Ze slaan elkaar hier helemaal kapot voor de deur!',
    antw: { adres: '{straat} in {plaats}, {nr}.', plaats: '{plaats}.', gebeurd: 'Twee groepen kregen ruzie. Het zijn er zeker acht.', naam: '{naam}, ik werk achter de bar.', tel: 'Ja, maar ik hoor je bijna niet.', waarmee: 'Binnen, we hebben de deur op slot gedaan.', dader: 'Ja, ze zijn nog volop bezig!', wapens: 'Eentje heeft een kapotte fles!', signalement: 'De man met de fles heeft een wit shirt en een kaal hoofd.', aantal: 'Er ligt er één op de grond.', aanspreekbaar: 'Hij beweegt wel, maar hij staat niet op.', letsel: 'Hij bloedt uit zijn hoofd.', veilig: 'Wij zitten binnen, dus ja.', vlucht: 'Ze staan er nog.', onderweg: 'Mooi, want dit gaat fout.', afstand: 'Ja, we houden iedereen binnen.' },
    feit: { gebeurd: 'Twee groepen, zeker acht personen', wapens: 'Man met kapotte fles', signalement: 'Verdachte: wit shirt, kaal', aantal: 'Eén persoon op de grond', letsel: 'Bloedende hoofdwond' }, sleutel: ['adres', 'wapens', 'aantal', 'signalement'], zeg: ['afstand', 'onderweg'],
    nodig: [n(['NH', 'HG', 'VK'], 2)], binnen: 600, eerste: 'Wij halen de groepen uit elkaar. Eén aanhouding.', later: { tekst: 'Slachtoffer met een hoofdwond. Graag een ambulance.', nodig: [n('AMB')] }, duur: 600,
    goed: 'De rust is terug. Twee aanhoudingen en één lichtgewonde.', matig: 'De rust is terug, maar er vielen meer gewonden dan nodig.', slecht: 'Het liep uit de hand. Eén man is ernstig gewond geraakt.' },

  { id: 'vermist', soort: ['vermist'], prio: 2, waar: [{ plek: 'oosterbeek-utr', nr: '642', naam: 'Carla Smeets' }, { plek: 'zetten-hoofd', nr: '290', naam: 'Theo Willemsen', stem: 'm' }], stem: 'v', oud: 55, gemoed: 'bang', geluid: 'wind',
    opening: 'Mijn vader is weg. Hij is dement en hij loopt ergens buiten.',
    antw: { adres: '{adres} in {plaats}. Daar woont hij.', plaats: '{plaats}.', gebeurd: 'De voordeur stond open toen ik kwam. Hij is zeker een half uur weg.', naam: '{naam}, ik ben zijn kind.', tel: 'Ja, ik heb mijn telefoon bij me.', waarmee: 'Ik loop door de straat te zoeken.', signalement: 'Klein, grijs haar, blauwe pyjama en pantoffels.', leeftijd: 'Tweeëntachtig.', klachten: 'Dementie, en hij heeft suikerziekte.', vlucht: 'Vroeger liep hij altijd naar het bos.', aanspreekbaar: 'Hij praat wel, maar hij weet vaak niet waar hij is.', voertuig: 'Nee, hij rijdt niet meer. Hij is lopend.', blijf: 'Ja, ik blijf zoeken.', onderweg: 'Dank u wel. Het is zo koud buiten.' },
    feit: { gebeurd: 'Vader met dementie een half uur vermist', signalement: 'Klein, grijs haar, blauwe pyjama, pantoffels', leeftijd: 'Man, 82 jaar', klachten: 'Dementie, suikerziekte', vlucht: 'Mogelijk richting bos' }, sleutel: ['adres', 'signalement', 'klachten', 'vlucht'], zeg: ['rustig', 'onderweg'],
    nodig: [n('NH')], binnen: 1200, eerste: 'Wij beginnen met zoeken rond het huis.', later: { tekst: 'Nog geen spoor. Een hond kan hier echt helpen.', nodig: [n('HG')] }, duur: 700,
    goed: 'De hond vond meneer bij een bankje in het bos. Hij is koud, maar ongedeerd.', matig: 'Meneer is gevonden en wordt in het ziekenhuis opgewarmd.', slecht: 'Meneer is pas diep in de nacht gevonden, zwaar onderkoeld.' },

  { id: 'boom', soort: ['storm'], prio: 2, waar: [{ plek: 'a325-elst', nr: 'noordbaan', naam: 'Wim Arends', detail: 'A325' }, { plek: 'elst-aam', nr: 'bij het tankstation', naam: 'Joke Lammers', stem: 'v', detail: 'Nieuwe Aamsestraat' }], stem: 'm', oud: 52, gemoed: 'kalm', geluid: 'wind',
    opening: 'Goedenavond. Er ligt hier een dikke boom over de weg.',
    antw: { adres: 'De {detail} bij {plaats}, {nr}.', plaats: 'Bij {plaats}.', gebeurd: 'Omgewaaid, denk ik. Hij ligt over de hele weg.', naam: '{naam}.', tel: 'Ja hoor.', waarmee: 'In mijn auto, met de alarmlichten aan.', rijbaan: 'Nee, er kan niemand langs. Er staat al een rij.', bekneld: 'Nee, er is niemand geraakt.', aantal: 'Geen gewonden.', gas: 'Er hangt wel een lantaarnpaal scheef, met losse draden.', paal: 'Die zie ik hier niet.', veilig: 'Ja, ik sta er ver genoeg vanaf.', afstand: 'Doe ik.' },
    feit: { gebeurd: 'Boom over de volle breedte van de weg', rijbaan: 'Weg volledig versperd', aantal: 'Geen gewonden', gas: 'Lantaarnpaal scheef, losse draden' }, sleutel: ['adres', 'rijbaan', 'aantal'], zeg: ['afstand', 'onderweg'],
    nodig: [n('TS'), n(['NH', 'VK'])], binnen: 1500, eerste: 'Wij beginnen met zagen. Politie regelt het verkeer.', duur: 700,
    goed: 'De weg is vrij. Er zijn geen gewonden.', matig: 'De weg is vrij, maar er stond lang file.', slecht: 'Een motorrijder zag de boom te laat en raakte gewond.' },

  { id: 'hart', soort: ['hart'], prio: 1, waar: [{ plek: 'bemmel-dorp', nr: '352', naam: 'Bep Gerritsen' }, { plek: 'elst-valburg', nr: '336', naam: 'Tonnie Derksen' }], stem: 'v', oud: 68, gemoed: 'bang', geluid: 'stil',
    opening: 'Mijn man heeft zo\'n druk op zijn borst. Hij zweet helemaal.',
    antw: { adres: '{adres} in {plaats}.', plaats: '{plaats}.', gebeurd: 'Het begon een kwartier geleden, zomaar op de bank.', naam: '{naam}.', tel: 'Ja, dat is goed.', waarmee: 'In de woonkamer, bij hem.', aanspreekbaar: 'Ja, maar hij zegt niet veel.', ademt: 'Hij ademt wel snel.', letsel: 'De pijn trekt naar zijn arm en zijn kaak.', leeftijd: 'Zeventig.', klachten: 'Hij is vijf jaar geleden gedotterd.', aantal: 'Alleen hij.', rustig: 'Ja. Ik houd zijn hand vast.', opvang: 'Ik zet de deur open en doe het licht aan.', onderweg: 'Gelukkig.' },
    feit: { gebeurd: 'Druk op de borst sinds een kwartier', letsel: 'Pijn straalt uit naar arm en kaak', leeftijd: 'Man, 70 jaar', klachten: 'Eerder gedotterd', ademt: 'Snelle ademhaling' }, sleutel: ['adres', 'aanspreekbaar', 'letsel', 'klachten'], zeg: ['rustig', 'opvang', 'blijf'],
    nodig: [n('AMB')], binnen: 840, eerste: 'Hartfilmpje gemaakt. Wij gaan zo snel mogelijk naar het ziekenhuis.', duur: 420, vervoer: true,
    goed: 'Meneer is op tijd gedotterd en herstelt goed.', matig: 'Meneer is gedotterd, maar zijn hart heeft schade.', slecht: 'Meneer kreeg een hartstilstand voordat de ambulance er was.' },

  { id: 'overval', soort: ['overval'], prio: 1, waar: [{ plek: 'elst-aam', nr: 'tankstation', naam: 'Mo El Amrani' }, { plek: 'nijm-singel', nr: 'tankstation', naam: 'Lars Dijkstra' }], stem: 'm', oud: 21, gemoed: 'paniek', geluid: 'straat',
    opening: 'Ik ben net overvallen! Ze zijn net weg!',
    antw: { adres: 'Het {nr} aan de {straat}, {plaats}.', plaats: '{plaats}.', gebeurd: 'Twee jongens kwamen binnen en wilden de kassa. Ze hebben alles meegenomen.', naam: '{naam}, ik werk hier.', tel: 'Ja, bel de winkel maar.', waarmee: 'Achter de toonbank. Ik heb de deur op slot.', dader: 'Nee, een minuut geleden weggereden.', wapens: 'Ja, een pistool! Of het echt was weet ik niet.', signalement: 'Zwarte kleding, bivakmutsen. Eén had felgroene schoenen.', voertuig: 'Een grijze scooter zonder kenteken.', vlucht: 'Richting het centrum.', aantal: 'Ik heb niks, alleen heel erg geschrokken.', veilig: 'Ik denk het wel.', rustig: 'Ik tril helemaal.', onderweg: 'Oké. Ik raak niks aan.' },
    feit: { gebeurd: 'Overval op tankstation door twee personen', wapens: 'Vuurwapen gezien', signalement: 'Zwarte kleding, één met felgroene schoenen', voertuig: 'Grijze scooter zonder kenteken', vlucht: 'Gevlucht richting centrum', aantal: 'Geen gewonden' }, sleutel: ['adres', 'wapens', 'signalement', 'vlucht', 'voertuig'], zeg: ['rustig', 'onderweg'],
    nodig: [n('NH', 2)], binnen: 600, eerste: 'Medewerker opgevangen. Wij kijken uit naar de scooter.', later: { tekst: 'Scooter gevonden in de bosjes. Graag een hond om te zoeken.', nodig: [n('HG')] }, duur: 700,
    goed: 'Beide verdachten zijn aangehouden, met de buit.', matig: 'Eén verdachte is aangehouden. De ander is nog weg.', slecht: 'De overvallers zijn ontkomen.' },

  { id: 'container', soort: ['brandbuiten'], prio: 2, waar: [{ plek: 'arnhem-station', nr: 'achterzijde', naam: 'Nadia Hassan' }, { plek: 'nijm-markt', nr: 'steeg achter de winkels', naam: 'Koen Visser', stem: 'm' }], stem: 'v', oud: 33, gemoed: 'kalm', geluid: 'straat',
    opening: 'Hallo, er staat een vuilcontainer in brand.',
    antw: { adres: '{straat} in {plaats}, {nr}.', plaats: '{plaats}.', gebeurd: 'Een grote container vol karton, de vlammen komen eruit.', naam: '{naam}.', tel: 'Ja, prima.', waarmee: 'Aan de overkant.', vuur: 'In de container. Hij staat wel dicht tegen een muur.', gebouw: 'Er staat een gebouw vlak naast, ongeveer een meter.', rook: 'Grijs.', binnen: 'In dat gebouw is het donker, volgens mij is er niemand.', gas: 'Nee, ik ruik alleen brand.', dader: 'Ik zag net twee jongens wegrennen.', signalement: 'Twee jongens met rugzakken, meer niet.', aantal: 'Niemand gewond.', afstand: 'Ja, ik blijf hier.' },
    feit: { gebeurd: 'Container met karton in brand', vuur: 'Staat dicht tegen een muur', gebouw: 'Gebouw op één meter afstand', dader: 'Twee jongens weggerend' }, sleutel: ['adres', 'vuur', 'gebouw'], zeg: ['afstand', 'onderweg'],
    nodig: [n('TS')], binnen: 1080, eerste: 'Containerbrand, wij hebben het zo uit.', duur: 400,
    goed: 'Het vuur is uit. De muur is alleen zwart geworden.', matig: 'Het vuur is uit, maar de gevel heeft schade.', slecht: 'Het vuur sloeg over op het gebouw.' },

  { id: 'vraagje', soort: ['overlast'], prio: 3, waar: [{ plek: 'arnhem-steen', nr: '374', naam: 'Henk Lubbers' }, { plek: 'velp-hoofd', nr: '465', naam: 'Dirk Evers' }], stem: 'm', oud: 71, gemoed: 'verward', geluid: 'stil',
    opening: 'Goedenavond, mijn fiets is vorige week gestolen. Hoe zit het daarmee?',
    antw: { adres: 'Ik woon op {adres}, in {plaats}.', plaats: '{plaats}.', gebeurd: 'Vorige week dinsdag stond hij er nog. Woensdag was hij weg.', naam: '{naam}.', tel: 'Ja, ik ben de hele avond thuis.', waarmee: 'Thuis, in mijn stoel.', dader: 'Nee, die is allang weg.', wapens: 'Nee, het is een fiets.', aantal: 'Nee hoor, met mij gaat het prima.', signalement: 'De fiets is groen, met een mandje.', veilig: 'Ja, ik zit gewoon thuis.', verwijs: 'O, is dit geen goed nummer? Dan bel ik dat andere. Dank u wel!', huisarts: 'De huisarts? Voor mijn fiets?', onderweg: 'Nu? Zo laat nog? Dat hoeft echt niet.' },
    feit: { gebeurd: 'Fiets vorige week gestolen, geen spoed' }, sleutel: ['gebeurd'], zeg: ['verwijs'], nodig: [], binnen: 0, eerste: '', duur: 0, geen: 'verwijs',
    goed: 'Je hebt meneer netjes doorverwezen. De lijn was snel weer vrij.', matig: 'Meneer is doorverwezen, maar hield de lijn lang bezet.', slecht: 'Er reed een eenheid voor een fiets die vorige week is gestolen.' },

  { id: 'griep', soort: ['val'], prio: 3, waar: [{ plek: 'elst-dorp', nr: '396', naam: 'Anouk Peeters' }, { plek: 'lent-laauwik', nr: '226', naam: 'Sven Bosman', stem: 'm' }], stem: 'v', oud: 26, gemoed: 'verward', geluid: 'stil',
    opening: 'Hoi, ik ben al drie dagen verkouden en mijn keel doet pijn.',
    antw: { adres: '{adres} in {plaats}. Komen jullie langs?', plaats: '{plaats}.', gebeurd: 'Ik snotter en ik hoest. Ik wil graag iets tegen de keelpijn.', naam: '{naam}.', tel: 'Ja.', waarmee: 'Op de bank, onder een deken.', aanspreekbaar: 'Ik praat toch gewoon met je?', ademt: 'Ja, alleen mijn neus zit dicht.', klachten: 'Nee, verder ben ik gezond.', leeftijd: 'Zesentwintig.', letsel: 'Alleen keelpijn.', aantal: 'Alleen ik.', huisarts: 'O ja, dat is misschien handiger. Bedankt!', verwijs: 'Is dat de dokter?', onderweg: 'Echt? Met een ambulance?' },
    feit: { gebeurd: 'Verkouden en keelpijn, geen spoed', ademt: 'Ademt normaal', klachten: 'Verder gezond' }, sleutel: ['gebeurd', 'ademt'], zeg: ['huisarts'], nodig: [], binnen: 0, eerste: '', duur: 0, geen: 'huisarts',
    goed: 'Je hebt de beller doorverwezen naar de huisarts. De lijn was snel weer vrij.', matig: 'De beller is doorverwezen, maar hield de lijn lang bezet.', slecht: 'Er reed een ambulance voor een verkoudheid.' },
];
const OP_ID = new Map(MELDINGEN.map((m) => [m.id, m]));
export const melding = (id: string): Melding => { const m = OP_ID.get(id); if (!m) throw new Error(`Onbekende melding ${id}`); return m; };

/** Adres zoals mensen het zeggen: straat met nummer, of straat met een aanwijzing. */
export const adresTekst = (plekId: string, nr?: string): string => { const p = plek(plekId); return nr ? (/^\d/.test(nr) ? `${p.straat} ${nr}` : `${p.straat}, ${nr}`) : p.straat; };
export function vul(tekst: string, w: Waar, naam = w.naam): string {
  const p = plek(w.plek); return tekst.replace(/\{(\w+)\}/g, (_, k: string) => ({ adres: adresTekst(w.plek, w.nr), straat: p.straat, plaats: p.plaats, nr: w.nr ?? '', naam, detail: w.detail ?? p.straat })[k] ?? '');
}
/** Antwoorden als de beller iets niet weet, per gemoed. */
export const WEETNIET: Record<Gemoed, string[]> = {
  paniek: ['Dat weet ik niet! Kom nou!', 'Geen idee! Stuur gewoon iemand!'], bang: ['Dat weet ik niet.', 'Dat kan ik niet zien.'], boos: ['Hoe moet ik dat weten?', 'Dat weet ik toch niet!'], kalm: ['Dat weet ik niet.', 'Dat kan ik hiervandaan niet zien.'],
  fluister: ['Weet ik niet.', 'Dat kan ik niet zien.'], verward: ['Eh, dat zou ik niet weten.', 'Dat durf ik niet te zeggen.'], gehaast: ['Geen idee.', 'Dat kan ik zo niet zien.'],
};
export const JA: Record<Gemoed, string[]> = {
  paniek: ['Ja, maar schiet op!', 'Oké, oké!'], bang: ['Ja, goed.', 'Oké.'], boos: ['Ja, ja.', 'Als het maar snel gaat.'], kalm: ['Is goed.', 'Doe ik.'], fluister: ['Ja.', 'Oké.'], verward: ['O. Nou, goed.', 'Ja, dat is goed.'], gehaast: ['Ja, is goed.', 'Oké.'],
};
