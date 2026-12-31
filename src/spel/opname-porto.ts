/** De losse zinnen van eenheden over de porto en van instanties aan de telefoon, en hoe een bericht daaruit bestaat. */
import { NODIGROLLEN, nodigVraag } from './eenheden';
import { INFO, INFOS, OVER } from './instantie';
import { ALERTADVIES } from './omgeving';
import { EXTERN, EXTERNEN, type ExternId } from './zorg';

/** Knipt een tekst in zinnen. */
export const zinnenIn = (t: string): string[] => t.split(/(?<=[.!?])\s+/).filter(Boolean);

/** Elke zin die een eenheid los kan zeggen. Komt er een vaste zin bij, zet hem dan hier. */
const LOS = `
Begrepen. Goed gedaan. Begrepen, houd mij op de hoogte. Doen wij. Dank je. Rijden maar.
Begrepen, wij zijn er op tijd. Begrepen, wij maken het kort en rijden daarna door. Begrepen, daarna rijden wij door.
Wij blijven hier tot de ambulance er is. Wij gaan die kant op. Begrepen, wij rijden de route.
Begrepen, wij rijden rondjes door de buurt. Begrepen, wij gaan terug naar de post. Graag met prioriteit 1. Graag met prioriteit 2.
Wij lossen het hier zelf op. Het valt hier mee. Nee, wij zijn nog aan het oefenen. Nee, onze wagen staat nog in de garage.
Wij zijn in dienst. Wij zijn er nog niet. Wij staan nu nergens bij. Wij zien hier niets bijzonders.
Dat weten wij nog niet, wij zijn er nog niet. Nee, wij zien geen gewonden. Ja, er zijn gewonden. Nee, hier is niets te doen.
Dat kunnen wij pas zeggen als wij er zijn. Nee, wij zijn vrij. Wij wachten op wie er al onderweg is. Nee, wij redden het zo.
Dat is nog niet te zeggen. Wij zijn vrij. Dat weten wij nog niet. Ja, hier is niets aan de hand. Wij hebben het onder controle.
Wij houden afstand. Het verkeer is een risico. Ja, de situatie is veilig. Ja. Wij nemen hem straks mee. Ja, bij ons in de auto.
Hij is rustig. Nee, wij hebben hier geen verdachte. Daar weten wij nog niets van. Begrepen, wij gaan hier weg.
Begrepen, wij draaien om. De verdachte zit al bij ons. Wij brengen hem eerst weg. Wij hebben een patiënt bij ons.
Wij maken dit eerst af. Begrepen, wij blijven vrij. Begrepen, wij letten goed op. Begrepen, wij horen het graag.
Begrepen, daar hebben wij wat aan. Wij zijn ter plaatse. Wij stappen nu in. Wij zien hier nog steeds niets.
Wij onderzoeken de patiënt nog. Patiënt is stabiel. Patiënt is zwaargewond of ernstig ziek. Alles onder controle.
Wij zijn nog bezig. De verdachte is rustig. Wij dragen de verdachte nu over. De patiënt is stabiel. Wij dragen de patiënt nu over.
Wij zijn bezig met een achtervolging. Wij zijn bezig met uitrukken. Wij zijn onderweg. Rustig hier, wij zijn vrij.
Wij hebben geen patiënt. Nog niet, wij zijn net begonnen. Wij hebben geen arts bij ons. De arts is vrij.
Over een paar minuten is de arts vrij. De arts blijft bij de patiënt tot het ziekenhuis. Ja, de ambulance redt het alleen.
Geef maar een volgrit. Begrepen, wij zijn nu vrij. Begrepen, wij maken het kort. Wij zijn al vrij. Begrepen, wij gaan terug.
Er ligt hier nog een patiënt die mee moet. De patiënt moet volgens de papieren ergens anders heen. Wij rijden daarheen.
Wij konden de patiënt helaas niet meer helpen. De patiënt is er slecht aan toe. Graag de traumahelikopter erbij.
De patiënt kan niet over de trap. Graag een hoogwerker om hem via het raam te halen. Wij krijgen de patiënt niet alleen buiten.
Graag de brandweer om te tillen. Wij hebben de patiënt samen met de ambulance in behandeling. De tilassistentie is afgerond.
De ambulance kan met de patiënt vertrekken. Er is geen plek in het ziekenhuis. Wij staan te wachten in de gang.
Onze aanrijtijd is langer geworden. Wij rijden nu met zwaailicht en sirene. Wij rijden nu zonder sirene.
Wij staan stil met pech en komen er niet. Stuur alsjeblieft een ander. Wij staan klaar. Onze wagen is gemaakt.
Wij zijn weer inzetbaar. Wij zijn hier toch nodig, dus wij blijven. Onze dienst zit erop. Mogen wij naar huis?
Er komt niemand op de grond bij. Wij moeten zo terug om te tanken. Wij zoeken nog. Er is ook iemand op de grond nodig.
Alle benodigde hulpdiensten zijn ter plaatse. Wij stemmen de werkzaamheden onderling af.
De benodigde eenheden zijn ter plaatse. Wij zijn bezig met de afhandeling. Er komt niemand meer bij.
Wij lossen het zelf zo goed mogelijk op. Wij zijn ter plaatse en kijken rond. Hier is geen hulp nodig. Klopt deze melding?
Wij kunnen hier weinig doen. Dit is iets voor een andere dienst. Wij zijn ter plaatse, maar zien hier niets. Klopt het adres?
Wij hangen boven het zoekgebied en zoeken mee. Wij helpen hier mee, dan is het werk eerder klaar.
Wij helpen hier mee met de patiënt, dan kan de ambulance eerder weg. Wij staan klaar om te helpen.
Wij zijn de eersten hier, maar kunnen zelf niets doen. Wij gaan zo weer terug. Er zijn hier al genoeg eenheden.
De helikopter wijst ons de weg. Wij zijn er als eersten en zetten de omgeving af.
Wij zijn ter plaatse en beginnen met de patiënt. Wij zijn ter plaatse en kijken of er iemand hulp nodig heeft.
Wij zijn er als eersten en vangen de anderen op.
Wij zijn ter plaatse en stemmen de beveiliging van de omgeving af met de aanwezige hulpdiensten.
Wij zijn ter plaatse en stemmen onze inzet af met de aanwezige hulpdiensten. De vervolgmelding hebben wij zelf gemaakt.
Wij komen weer beschikbaar. Het incident kan dicht. Een verdachte kan bij ons niet mee. Graag een politieauto.
Er kunnen niet genoeg verdachten met ons mee. Graag nog een politieauto. De verdachte is al weg.
Wij zoeken in de omgeving en praten met de melder. Alle bureaus zitten vol. Wij wachten tot er een cel vrij is.
Dat bureau zit vol. Wij rijden door naar het volgende. Volgens de papieren moet hij ergens anders heen.
Verdachte overgedragen. Wij zijn weer vrij. Het vuur slaat over naar het dak ernaast. Begrepen, wij leggen daar water op.
Wij gaan er nu heen. Iedereen blijft daar weg. Wij koelen de fles. Begrepen, wij blussen daar ook. Wij halen diegene daar weg.
De ouders herkennen de step. Wij zoeken hier verder. Die kan van de verdachte zijn. Wij halen hem op.
Wij zien je zoeklicht en gaan erheen. Wij gaan erop af. Houd hem in beeld. Die hadden wij nog niet gezien. Wij gaan erheen.
Begrepen, wij maken de accu los en houden een blusser klaar. Wij sturen ze naar achteren en zetten lint.
Dank je, wij laten hem weghalen. Dan is het misschien aangestoken. Wij laten hem liggen voor onderzoek.
Begrepen, wij strooien het af en houden iedereen weg. Die hoort bij het ongeluk. Wij vangen diegene op.
Die klopt met de beschrijving. Wij zoeken daar verder. Wij kijken of die erbij hoort. Die heeft iets gezien.
Wij hebben de persoon gevonden. Wij houden de persoon in beeld. Wij hebben het kind gevonden. Wij houden het kind in beeld.
Wij zien de verdachte zitten. Wij houden de verdachte in beeld. Wij houden het in beeld. Wij hangen erboven en zoeken mee.
Kijk je mee met onze camera? De drone hangt boven ons. Kun je van boven meekijken? Wij pakken dit zelf op.
Dat duurt iets langer. Wij houden het in beeld tot er iemand op de grond is. De brandweer is er nog niet.
Wij houden afstand en geven het door zodra zij er zijn. Wij hebben niet genoeg water. Het blussen gaat langer duren.
Stuur meer water, anders duurt het blussen langer. Graag een watertankwagen. Hier brandt brandstof.
Dat krijgen wij met water niet uit. Graag een schuimblusvoertuig. Wij koelen en laten het uitbranden. Dat duurt langer.
Wij weten nog niet welke stof dit is. Graag een verkenner gevaarlijke stoffen. Wij blijven op afstand en werken voorzichtig.
De omgeving heeft hier last van. Graag een NL-Alert, met het advies om ramen en deuren dicht te houden.
Iedereen moet hier weg. Graag een NL-Alert, met het advies om het gebied te verlaten. Niemand mag nu bij het water komen.
Graag een NL-Alert voor de hele omgeving. Het is buiten niet veilig. Graag een NL-Alert, met het advies om binnen te blijven.
Wij willen hier overleggen met politie, brandweer en ambulance. Wij willen hier overleggen met politie en ambulance.
Dit gaat verder dan deze plek, ook de omgeving heeft hulp nodig. Dit raakt de hele gemeente. De burgemeester moet erbij komen.
Graag GRIP 1. Graag GRIP 2. Graag GRIP 3. Nader bericht. Dit redden wij niet met wat hier nu staat.
Het breidt uit, wij hebben meer water en mensen nodig. Dit gaat uren duren. Alles wat je kunt sturen, is welkom.
Begrepen, wij schalen op. Dank je, wij wachten op de versterking. Begrepen, wij starten het overleg.
Wij horen de tip van Burgernet. Een collega rijdt er nu heen. Begrepen, wij wachten daar.
Meldkamer, wij hebben een achtervolging! Hij negeert ons stopteken. Wij zijn hem kwijt. Het kenteken staat genoteerd.
Begrepen, wij stoppen met de achtervolging. Hij is gecrasht. Verdachte is aangehouden en gewond. Graag een ambulance.
Meldkamer, wij hangen boven de vluchtauto. Wij houden hem in beeld. Gaan wij door of stoppen wij? Hij glipte langs ons.
Wij gaan erachteraan. Hij rijdt nog steeds door. Snelheid wisselt met het wegverloop. Wij wachten op versterking.
Wij hebben hier nog hulp nodig. Een deel van ons kan terug. Wij hebben ze zelf gebeld. Ja, kun je iemand voor ons bellen?
Nog ongeveer een minuut. Dat duurt nog wel even. De rest zet ik voor je in het scherm.
`;
const REST = 'De rest zet ik voor je in het scherm.',
  LANG = 'Dat duurt nog wel even.',
  /** tot zoveel minuten noemt een eenheid het precies */ MINUTEN = 45;
const los = new Set([
  ...zinnenIn(LOS.trim().replace(/\n/g, ' ')),
  ...EXTERNEN.flatMap((x) => zinnenIn(EXTERN[x].vraag)),
  ...Object.values(ALERTADVIES).flatMap((x) => zinnenIn(x.vraag)),
]);
const nogMinuten = (n: number): string =>
  n <= 1 ? 'Nog ongeveer een minuut.' : n > MINUTEN ? LANG : `Nog ongeveer ${n} minuten.`;
/** Hoeveel van een voertuig een eenheid hardop noemt. */
const AANTAL = ['', '2 keer ', '3 keer ', '4 keer '],
  VRAAGT = ['Graag', 'En'];

/** Een zin met iets wisselends wordt een of meer vaste zinnen. De eerste die past, geldt. */
const VERVANG: [RegExp, (r: RegExpExecArray) => string[]][] = [
  [
    /^(?:Wij hebben hier nog|Ja, graag nog|Graag) (.+?)( nodig)?\.$/,
    (r) => hulp(r[1], r[2] ? 'Wij hebben hier nog hulp nodig.' : ''),
  ],
  [/^Wij wachten (?:nog )?op .+\.$/, () => ['Wij wachten op versterking.']],
  [/^Wij hebben zelf .+ gebeld\.$/, () => ['Wij hebben ze zelf gebeld.']],
  [/^Ja, kun je .+ bellen\?$/, () => ['Ja, kun je iemand voor ons bellen?']],
  [
    /^(De patiënt moet|Volgens de papieren moet hij) .+\.$/,
    (r) => [
      r[1] === 'De patiënt moet'
        ? 'De patiënt moet volgens de papieren ergens anders heen.'
        : 'Volgens de papieren moet hij ergens anders heen.',
    ],
  ],
  [/^Er is geen plek bij .+\.$/, () => ['Er is geen plek in het ziekenhuis.']],
  [/^Wij wachten bij .+ tot er een cel vrij is\.$/, () => ['Wij wachten tot er een cel vrij is.']],
  [/^.+ zit vol\.$/, () => ['Dat bureau zit vol.']],
  [/^Wij rijden door naar .+\.$/, () => ['Wij rijden door naar het volgende.']],
  [/^Verdachte overgedragen bij .+\.$/, () => ['Verdachte overgedragen.']],
  [/^Wij hebben \d+ verdachten? en er .+ mee\.$/, () => ['Er kunnen niet genoeg verdachten met ons mee.']],
  [
    /^(?:Met wat er komt hebben wij|Wij hebben (?:hier )?).*water en er is .+ nodig\.$/,
    () => ['Wij hebben niet genoeg water.'],
  ],
  [/^Wij pakken .+ zelf op\.$/, () => ['Wij pakken dit zelf op.']],
  [/^Nader bericht: .+\.$/, () => ['Nader bericht.']],
  [/^Begrepen, wij schalen op naar .+\.$/, () => ['Begrepen, wij schalen op.']],
  [/^Begrepen, wij wachten bij .+\.$/, () => ['Begrepen, wij wachten daar.']],
  [/^Begrepen, wij (?:rijden|vliegen|varen) terug\.$/, () => ['Begrepen, wij gaan terug.']],
  [
    /^Wij zijn er als eersten en (zetten|vangen) .+\.$/,
    (r) => [
      r[1] === 'zetten'
        ? 'Wij zijn er als eersten en zetten de omgeving af.'
        : 'Wij zijn er als eersten en vangen de anderen op.',
    ],
  ],
  [
    /^Wij (?:rijden|vliegen|varen) nu met prioriteit (\d).*\.$/,
    (r) => [r[1] === '1' ? 'Wij rijden nu met zwaailicht en sirene.' : 'Wij rijden nu zonder sirene.'],
  ],
  [/^Wij zijn ter plaatse, .+\.$/, () => ['Wij zijn ter plaatse.']],
  [/^Wij staan (?:klaar op|bij) .+\.$/, () => ['Wij staan klaar.']],
  [/^Goede\w+, wij zijn in dienst tot .+\.$/, () => ['Wij zijn in dienst.']],
  [/^Wij zijn hem kwijt .+\.$/, () => ['Wij zijn hem kwijt.']],
  [/^Een .+ negeert ons stopteken\.$/, () => ['Hij negeert ons stopteken.']],
  [/^Hij is gecrasht .+\.$/, () => ['Hij is gecrasht.']],
  [/^Hij rijdt nu op .+\.$/, () => ['Hij rijdt nog steeds door.']],
  [/^Meldkamer, .+ hangt boven de vluchtauto\.$/, () => ['Meldkamer, wij hangen boven de vluchtauto.']],
  [/^.+ vast mee\.$/, () => ['Een deel van ons kan terug.']],
  [/^.+ terug\.$/, () => ['Een deel van ons kan terug.']],
  [/^Ja, (?:één|\d+)\.$/, () => ['Ja, er zijn gewonden.']],
  // Alles met een tijd: eerst wat er aan de hand is, dan hoe lang nog.
  [
    /^(Wij (?:rijden|vliegen|varen)|Nog onderweg)\b.*?(\d+|één) minu/,
    (r) => ['Wij zijn onderweg.', nogMinuten(aantal(r[2]))],
  ],
  [/(\d+|één) minu(?:ut|ten)\b/, (r) => [nogMinuten(aantal(r[1]))]],
  [/^Wij (?:rijden|vliegen|varen) naar .+\.$/, () => ['Wij zijn onderweg.']],
  [/^Begrepen, .+\.$/, () => ['Begrepen.']],
];
const aantal = (t: string): number => (t === 'één' ? 1 : Number(t));
let namen: Set<string> | null = null;
/** "een ambulance en 2 keer politie" wordt "Graag een ambulance." en "En 2 keer politie." */
function hulp(lijst: string, begin: string): string[] {
  namen ??= new Set(NODIGROLLEN.map(nodigVraag));
  const uit = lijst.split(/, | en /).map((x, i) => {
    const r = /^(?:(\d+) keer )?(.+?)(?: erbij)?$/.exec(x)!;
    return namen!.has(r[2]) && Number(r[1] ?? 1) <= AANTAL.length
      ? `${VRAAGT[i ? 1 : 0]} ${r[1] ? `${r[1]} keer ` : ''}${r[2]}.`
      : '';
  });
  return uit.every(Boolean) ? uit : [begin || 'Wij hebben hier nog hulp nodig.', REST];
}
/** Maakt van één zin over de porto wat er hardop wordt gezegd. */
export function portoZin(zin: string): string[] {
  if (los.has(zin)) return [zin];
  for (const [re, f] of VERVANG) {
    const r = re.exec(zin);
    if (r) return f(r);
  }
  return [REST];
}

/** Elke groep zinnen staat in een eigen bestand, zodat een telefoon nooit veel tegelijk hoeft op te halen. */
export function portoPakVan(zin: string): string {
  const r = /^(?:Graag|En) (?:\d keer )?(.+)\.$/.exec(zin),
    i = r && !los.has(zin) ? NODIGROLLEN.findIndex((x) => nodigVraag(x) === r[1]) : -1;
  return i >= 0 ? `hulp${i}` : /^Nog ongeveer \d/.test(zin) ? 'tijd' : 'los';
}
export function losseZinnen(): Map<string, string[]> {
  const uit = new Map<string, string[]>([
    ['los', [...los]],
    ['tijd', Array.from({ length: MINUTEN - 1 }, (_, i) => nogMinuten(i + 2))],
  ]);
  for (const x of NODIGROLLEN)
    for (const v of VRAAGT)
      for (const a of AANTAL) {
        const zin = `${v} ${a}${nodigVraag(x)}.`;
        if (los.has(zin)) continue;
        const pak = portoPakVan(zin);
        if (!uit.has(pak)) uit.set(pak, []);
        if (!uit.get(pak)!.includes(zin)) uit.get(pak)!.push(zin);
      }
  return uit;
}

/** Wat elke instantie kan zeggen. */
const INSTANTIE = `
Zonder adres kan ik niemand sturen. Laat het weten als u het hebt. Dan hoor ik het graag zodra u meer weet.
Dank u, ik geef het door aan mijn collega. Dit klinkt niet als iets voor ons.
Probeer een andere dienst, en bel gerust als het verandert. Duidelijk. Goed, dat heb ik. Genoteerd.
Dat kan ik pas zeggen als ik meer weet. Mijn collega is er al. Nee, sneller gaat echt niet. Ik zal vragen of hij doorrijdt.
Mijn collega is er al mee bezig. Die maakt het nog even af. Begrepen, ik roep mijn collega terug.
Goed, dan sturen wij niemand. Laat het weten als u ons toch nodig hebt. Graag gedaan. Goedendag. Dat is goed.
Dat kan ik u niet zeggen. Dat noteer ik. Is er verder nog iets? Zegt u het maar. Dat duurt niet lang meer.
`;
const BUITENMINUTEN = 30;
const overMinuten = (n: number): string =>
  n <= 1 || n > BUITENMINUTEN ? 'Dat duurt niet lang meer.' : `Reken op ongeveer ${n} minuten.`;
export const instantieZinnen = (x: ExternId): string[] => [
  ...new Set([
    ...zinnenIn(`${EXTERN[x].groet} ${EXTERN[x].komt}`),
    ...Object.values(OVER[x]).flatMap(zinnenIn),
    ...INFOS.map((k) => INFO[k].vraag),
    ...zinnenIn(INSTANTIE.trim().replace(/\n/g, ' ')),
    ...Array.from({ length: BUITENMINUTEN - 1 }, (_, i) => overMinuten(i + 2)),
  ]),
];
export function instantieZin(x: ExternId, zin: string): string[] | null {
  if (instantieZinnen(x).includes(zin)) return [zin];
  const n = /(\d+|één) minu/.exec(zin);
  if (n) return [overMinuten(aantal(n[1]))];
  return /^Met .+, zegt u het maar\.$/.test(zin) ? ['Zegt u het maar.'] : null;
}
