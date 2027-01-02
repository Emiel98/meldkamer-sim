export type Groep = 'begin' | 'brand' | 'gewond' | 'politie' | 'verkeer' | 'zorg' | 'zeg';
export interface Vraag {
  id: string;
  groep: Groep;
  kort: string;
  /** wat de centralist zegt */ zin: string;
}
export const GROEPEN: [Groep, string][] = [
  ['begin', 'Begin'],
  ['brand', 'Brand en gas'],
  ['gewond', 'Gewonden'],
  ['politie', 'Politie'],
  ['verkeer', 'Verkeer'],
  ['zorg', 'Zorg en vervoer'],
  ['zeg', 'Zeg tegen de beller'],
];
const q = (groep: Groep, id: string, kort: string, zin: string): Vraag => ({ id, groep, kort, zin });
export const VRAGEN: Vraag[] = [
  q('begin', 'adres', 'Adres', 'Op welk adres is hulp nodig?'),
  q('begin', 'plaats', 'Welke plaats?', 'In welke plaats is dat?'),
  q('begin', 'gebeurd', 'Wat is er gebeurd?', 'Wat is er precies gebeurd?'),
  q('begin', 'naam', 'Naam', 'Wat is uw naam?'),
  q('begin', 'tel', 'Terugbelnummer', 'Wat is uw telefoonnummer waarop ik u kan terugbellen?'),
  q('begin', 'waarmee', 'Waar bent u zelf?', 'Waar bent u zelf op dit moment?'),
  q('brand', 'binnen', 'Mensen binnen?', 'Zijn er nog mensen binnen?'),
  q('brand', 'vuur', 'Waar is het vuur?', 'Waar ziet u het vuur precies?'),
  q('brand', 'rook', 'Kleur van de rook', 'Welke kleur heeft de rook?'),
  q('brand', 'gebouw', 'Soort gebouw', 'Wat voor gebouw is het?'),
  q('brand', 'gas', 'Gas of gasflessen?', 'Ruikt u gas, of staan er gasflessen?'),
  q('brand', 'zon', 'Zonnepanelen?', 'Liggen er zonnepanelen op het dak?'),
  q('gewond', 'aantal', 'Hoeveel gewonden?', 'Hoeveel gewonden zijn er?'),
  q('gewond', 'aanspreekbaar', 'Aanspreekbaar?', 'Is de persoon aanspreekbaar?'),
  q('gewond', 'ademt', 'Ademt normaal?', 'Ademt de persoon normaal?'),
  q('gewond', 'letsel', 'Welk letsel?', 'Wat voor letsel ziet u?'),
  q('gewond', 'leeftijd', 'Hoe oud?', 'Hoe oud is de persoon ongeveer?'),
  q('gewond', 'klachten', 'Klachten, ziektes', 'Heeft de persoon andere klachten of een ziekte?'),
  q('politie', 'dader', 'Dader ter plaatse?', 'Is de dader er nog?'),
  q('politie', 'wapens', 'Wapens gezien?', 'Heeft u wapens gezien?'),
  q('politie', 'signalement', 'Signalement', 'Hoe ziet diegene eruit?'),
  q('politie', 'voertuig', 'Voertuig, kenteken', 'Heeft u een voertuig of kenteken gezien?'),
  q('politie', 'vlucht', 'Vluchtrichting', 'Welke kant ging diegene op?'),
  q('politie', 'veilig', 'Bent u veilig?', 'Bent u zelf veilig?'),
  q('verkeer', 'paal', 'Hectometerpaal', 'Ziet u een groen bordje met een nummer langs de weg?'),
  q('verkeer', 'bekneld', 'Iemand bekneld?', 'Zit er iemand bekneld?'),
  q('verkeer', 'rijbaan', 'Rijbaan vrij?', 'Is de weg nog vrij voor ander verkeer?'),
  q('zorg', 'waarheen', 'Bestemming?', 'Waar moet de patiënt naartoe?'),
  q('zorg', 'hoelaat', 'Hoe laat?', 'Hoe laat moet de patiënt worden opgehaald?'),
  q('zorg', 'liggend', 'Zittend of liggend?', 'Kan de patiënt zitten, of moet het liggend?'),
  q('zorg', 'zuurstof', 'Zuurstof, infuus?', 'Heeft de patiënt zuurstof of een infuus nodig?'),
  q('zorg', 'begeleid', 'Gaat er iemand mee?', 'Gaat er nog iemand mee?'),
  q('zorg', 'spoed', 'Hoeveel haast?', 'Hoe snel moeten wij er zijn?'),
  q('zeg', 'onderweg', 'Hulp is onderweg', 'De hulpdiensten zijn onderweg naar u toe.'),
  q('zeg', 'rustig', 'Blijf rustig', 'Probeer rustig te blijven, ik help u.'),
  q('zeg', 'blijf', 'Blijf aan de lijn', 'Blijf aan de lijn, niet ophangen.'),
  q('zeg', 'buiten', 'Ga naar buiten', 'Ga naar buiten en doe de deuren achter u dicht.'),
  q('zeg', 'nietterug', 'Ga niet naar binnen', 'Ga niet naar binnen, wacht op de brandweer.'),
  q('zeg', 'opvang', 'Vang de hulp op', 'Laat iemand buiten de hulpdiensten opvangen.'),
  q(
    'zeg',
    'reanimeer',
    'Start reanimatie',
    'Leg hem plat op de rug. Druk hard en snel midden op de borst. Ik tel met u mee.',
  ),
  q('zeg', 'druk', 'Druk op de wond', 'Druk stevig op de wond met een schone doek.'),
  q('zeg', 'nietbewegen', 'Niet verplaatsen', 'Laat de persoon liggen en houd hem warm.'),
  q('zeg', 'afstand', 'Houd afstand', 'Houd afstand en breng uzelf in veiligheid.'),
  q('zeg', 'verwijs', 'Bel 0900-8844', 'Dit is geen spoed. Belt u alstublieft 0900-8844.'),
  q('zeg', 'huisarts', 'Bel de huisarts', 'Belt u hiervoor de huisartsenpost.'),
];
/** Bij welk onderwerp een vraag hoort. */
export const groepVan = (id: string): Groep | undefined => VRAGEN.find((v) => v.id === id)?.groep;
/** De vragen van één tabblad, in de volgorde van de knoppen. */
export const vragenIn = (groep: Groep): Vraag[] => VRAGEN.filter((v) => v.groep === groep);
/** Hoeveel vragen van dit onderwerp al zijn gesteld. Elke vraag telt één keer. */
export const gevraagdIn = (groep: Groep, gevraagd: string[]): number =>
  VRAGEN.filter((v) => v.groep === groep && gevraagd.includes(v.id)).length;
const OP_ID = new Map(VRAGEN.map((x) => [x.id, x]));
export const vraag = (id: string): Vraag | undefined => OP_ID.get(id);
/** Eigen tekst koppelen aan een vaste vraag. De eerste die past, telt. Staan er meer vragen, dan wint wat de beller weet. */
export const WOORDEN: [RegExp, string][] = [
  // Deze zinnen lijken op een andere vraag, dus die gaan voor.
  [/hoe ?lang .*(al|weg|bezig|geleden|vermist|kwijt)|sinds wanneer/, 'gebeurd'],
  [/rustig (te )?(blijven )?(adem|zitten|door)|(adem|blijf|doe) .*rustig/, 'rustig'],
  [
    /(brandweer|politie|ambulance|hulp|iemand|collega.?s?) .*(kom(t|en)|onderweg|gestuurd|rijd)|(kom(t|en)|stuur|sturen) .*(brandweer|politie|ambulance|hulp|iemand)/,
    'onderweg',
  ],
  [/waar.*(naartoe|naar toe|\bheen)|bestemming|welk ziekenhuis/, 'waarheen'],
  [/hoe laat|welke tijd|wanneer/, 'hoelaat'],
  [/kan .*\bzitten|liggend|rolstoel|brancard/, 'liggend'],
  [/zuurstof|infuus/, 'zuurstof'],
  [/(gaat|rijdt|reist) .*\bmee|begeleid/, 'begeleid'],
  [/haast|hoe snel/, 'spoed'],
  [/hectometer|bordje|\bpaal/, 'paal'],
  [/(raak|kom) .*niet aan|niet aan(raken|komen)|blijf .*\baf\b/, 'afstand'],
  [/niet (bewegen|verplaatsen|optillen)|laat .*liggen|\bwarm\b/, 'nietbewegen'],
  [/reanim|borst(kas)? druk|druk .*borst|hartmassage|\baed\b/, 'reanimeer'],
  [/druk .*(wond|bloed|doek)|(doek|handdoek|verband) /, 'druk'],
  [/afstand|blijf (daar )?(weg|uit de buurt)|uit de buurt/, 'afstand'],
  [/niet (naar|terug|weer).*binnen|buiten blijven|blijf buiten/, 'nietterug'],
  [/naar buiten|\bga .*(buiten|eruit)|verlaat (het|de|uw)/, 'buiten'],
  [/0900|geen spoed|niet voor 112/, 'verwijs'],
  [/huisarts/, 'huisarts'],
  [/opvang|opwachten|zwaai|voordeur open|deur open/, 'opvang'],
  [/aan de lijn|niet ophangen|\bhang niet|(een|klein|paar) moment(je)?\b|even wachten|blijf(t)? (u )?hangen/, 'blijf'],
  [/waar .*\bzelf\b/, 'waarmee'],
  [/waar (ben(t)?|zit|sta(at)?|bevindt) (u|je)|waar u (bent|staat|zit)/, 'adres'],
  [
    /adres|welke straat|straatnaam|waar is (dat|het|dit)|waar (precies|ergens)|^waar$|huisnummer|welk nummer|locatie|waar moet(en)? (we|wij|ze|de)|waar gebeur/,
    'adres',
  ],
  [/welke (plaats|stad|dorp)|in welk|woonplaats/, 'plaats'],
  [/\bnaam|hoe heet|wie ben(t)? u|met wie/, 'naam'],
  [/terugbel|telefoonnummer|op dit nummer|bereikbaar/, 'tel'],
  [/(ligt|zit) .*(iemand|mensen|persoon).*(onder|tussen)/, 'bekneld aantal'],
  [/bekneld|zit .*\bvast|klem/, 'bekneld letsel'],
  [
    /(is|zijn|zit|zitten).*(nog )?(mensen|iemand|personen|bewoners|kinderen|dieren|allen|iedereen).*(binnen|buiten|eruit|in het (huis|pand|gebouw))|iemand binnen|nog binnen|^binnen$|iedereen (eruit|buiten)/,
    'binnen',
  ],
  [/rook|roet/, 'rook'],
  [/gasfles|\bgas|\bruikt/, 'gas'],
  [/zonnepane/, 'zon'],
  [/gebouw|soort huis|woning|flat|appartement|verdieping|wat brandt er/, 'gebouw vuur'],
  [/vlam|vuur|brand(?!weer)/, 'vuur gebeurd'],
  [/adem|leeft (hij|zij|ze|die)|hartslag|\bpols/, 'ademt aanspreekbaar'],
  [
    /aanspreek|bij kennis|bewust|reageer|wakker|praten met|met (hem|haar) praten|(kan|kunnen) (hij|zij|ze) .*praten|praat (hij|zij|ze)|hoe gaat het met (hem|haar|de|het)|hoe is het met/,
    'aanspreekbaar letsel',
  ],
  [/zijn er (gewonden|slachtoffers)|is er iemand gewond|hoeveel|aantal|met hoeveel/, 'aantal letsel'],
  [/hoe oud|leeftijd|welke leeftijd|geboren/, 'leeftijd'],
  [
    /ziekte|medicijn|allergi|voorgeschiedenis|zwanger|andere klachten|(eerder|vaker) gehad|gedronken|gebruikt|\blast van/,
    'klachten letsel',
  ],
  [/hoe voelt? (u|je|hij|zij|ze) |voelt? (u|je) (zich|iets)|wat voor (pil|medicijn|drugs)/, 'klachten letsel gebeurd'],
  [/bloed|letsel|gewond|pijn|wond|breuk|gebroken|mankeert|klacht/, 'letsel klachten'],
  [/wapen|\bmes(sen)?\b|pistool|gewapend/, 'wapens'],
  [
    /uiterlijk|(zie(t|n)|zag(en)?) .* eruit|signalement|kleding|draagt|kleren|lang is (hij|zij)|beschrijv/,
    'signalement',
  ],
  [/kenteken|welke auto|wat voor (auto|voertuig|scooter|fiets)|voertuig|in een auto/, 'voertuig'],
  [/welke kant|richting|gevlucht|waar ging|waarheen|weggerend/, 'vlucht'],
  [/dader|is (hij|zij|die|de man|de vrouw) (er|daar) nog|nog in de buurt|wie (deed|heeft)/, 'dader'],
  [/agressi|dreig/, 'wapens dader'],
  [/veilig|gevaar/, 'veilig'],
  [/rijbaan|rijstrook|weg .*vrij|verkeer (er )?(nog )?(langs|door|erlangs|erdoor)|geblokkeerd/, 'rijbaan'],
  [
    /onderweg|kom(t|en) eraan|(stuur|sturen|gestuurd)|(hulp|ambulance|politie|brandweer|iemand|collega.?s?) .*(komt|komen|rijdt|rijden)/,
    'onderweg',
  ],
  [/rustig|kalm|paniek/, 'rustig'],
  [
    /gebeur|aan de hand|wat is er|wat zie(t|n)|waarvoor bel|waarom bel|waarmee kan ik|vertel|hoe kwam|wat heeft|wat doet|probleem|noodgeval|help(en)?\b/,
    'gebeurd',
  ],
];
