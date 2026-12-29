import { jaagt } from './bijzonder';
import { hulpMaal } from './sim/meehelpen';
import { rollenVan } from './meenemen';
import { laterVan, nodigNu, opsomming, tekort } from './sim/kiezen';
import { vast, type Eenheid, type Nodigrol, type Rol } from './eenheden';
import { hash } from './korps';
import { kamerNu } from './kamer';
import { melding, wortel, wortelSoort, type Melding } from './meldingen';
import { hooguit, droneRegels, plus, type DroneSoort } from './regels';
import { eenheid, klok, noteer, roep, uurNu, wieNr, zend, type Incident, type Spel, type Zaak } from './sim';

/** De drone boven een incident. `wacht`: hij hangt klaar, `kijkt`: iemand kijkt mee, `zelf`: de eenheden doen het zonder, `af`: alles is doorgegeven. */
export interface Drone {
  soort: DroneSoort;
  op: number;
  /** laatste keer dat iemand iets met de drone deed */ actie: number;
  stand: 'wacht' | 'kijkt' | 'zelf' | 'af';
  /** bepaalt waar alles ligt, zodat iedereen hetzelfde ziet */ zaad: number;
  wat: VondstId[];
  gezien: VondstId[];
  /** regels van het beheer toen hij opsteeg */ minuut: number;
  procent: number;
  /** het korps heeft er zelf een */ eigen?: true;
  /** het beeld komt van de politiehelikopter */ heli?: true;
  /** zoveel procent sneller klaar als alles is doorgegeven; alleen bij de helikopter */ snel?: number;
}
export type VondstId =
  | 'dak'
  | 'mens'
  | 'fles'
  | 'smeult'
  | 'rook'
  | 'rollator'
  | 'step'
  | 'tas'
  | 'zit'
  | 'kind'
  | 'verstopt'
  | 'berm'
  | 'motor'
  | 'zwaait'
  | 'kijkers'
  | 'wagen'
  | 'jerrycan'
  | 'lek'
  | 'dwaalt'
  | 'jas'
  | 'fiets'
  | 'getuige';
export interface Vondst {
  naam: string;
  zeg: string;
  terug: string;
  /** alleen de brandweer kan hier iets mee */ blus?: true;
  /** ook te zien zonder warmtebeeld */ gewoon?: true;
  /** niet warm, dus alleen van dichtbij of met het zoeklicht te zien */ koud?: true;
}
export const VONDST: Record<VondstId, Vondst> = {
  dak: {
    naam: 'Een stuk dak naast de brand wordt heet',
    zeg: 'Het vuur slaat over naar het dak ernaast.',
    terug: 'Begrepen, wij leggen daar water op.',
    blus: true,
  },
  mens: {
    naam: 'Er ligt iemand achter het pand',
    zeg: 'Er ligt iemand achter het pand.',
    terug: 'Wij gaan er nu heen.',
    gewoon: true,
  },
  fles: {
    naam: 'Achter het pand staat een hete gasfles',
    zeg: 'Er staat een hete gasfles achter het pand.',
    terug: 'Iedereen blijft daar weg. Wij koelen de fles.',
    blus: true,
  },
  smeult: {
    naam: 'Hier smeult het verder',
    zeg: 'Verderop smeult het ook, buiten de rook.',
    terug: 'Begrepen, wij blussen daar ook.',
    blus: true,
  },
  rook: {
    naam: 'Er staat iemand in de rook',
    zeg: 'Er staat iemand in de rook, aan de andere kant.',
    terug: 'Wij halen diegene daar weg.',
    blus: true,
  },
  rollator: {
    naam: 'Er staat een rollator langs de weg',
    zeg: 'Er staat een rollator langs de weg, zonder iemand erbij.',
    terug: 'Die is van hem. Dan is hij vast dichtbij.',
    koud: true,
  },
  step: {
    naam: 'Er ligt een kinderstep langs de weg',
    zeg: 'Er ligt een kinderstep langs de weg.',
    terug: 'De ouders herkennen de step. Wij zoeken hier verder.',
    koud: true,
  },
  tas: {
    naam: 'Er ligt een tas langs de weg',
    zeg: 'Er ligt een tas langs de weg.',
    terug: 'Die kan van de verdachte zijn. Wij halen hem op.',
    koud: true,
  },
  zit: {
    naam: 'Er zit iemand alleen buiten',
    zeg: 'Ik zie iemand. Die zit alleen buiten.',
    terug: 'Wij zien je zoeklicht en gaan erheen.',
  },
  kind: {
    naam: 'Er zit een kind alleen buiten',
    zeg: 'Ik zie een kind, alleen, buiten.',
    terug: 'Wij zien je zoeklicht en gaan erheen.',
  },
  verstopt: {
    naam: 'Hier verstopt zich iemand',
    zeg: 'Er zit iemand verstopt.',
    terug: 'Wij gaan erop af. Houd hem in beeld.',
  },
  berm: {
    naam: 'Er ligt iemand in de berm',
    zeg: 'Er ligt iemand in de berm, een stuk van de auto af.',
    terug: 'Die hadden wij nog niet gezien. Wij gaan erheen.',
  },
  motor: {
    naam: 'De motor van deze auto wordt steeds heter',
    zeg: "De motor van een van de auto's wordt steeds heter.",
    terug: 'Begrepen, wij maken de accu los en houden een blusser klaar.',
  },
  zwaait: {
    naam: 'Er staat iemand te zwaaien',
    zeg: 'Er staat iemand te zwaaien, uit het zicht van jullie.',
    terug: 'Wij halen diegene daar weg.',
    gewoon: true,
  },
  kijkers: {
    naam: 'Hier staan mensen veel te dichtbij',
    zeg: 'Er staan mensen veel te dichtbij te kijken.',
    terug: 'Wij sturen ze naar achteren en zetten lint.',
    gewoon: true,
  },
  wagen: {
    naam: 'Deze auto staat in de weg',
    zeg: 'Er staat een auto in de weg voor de voertuigen die nog komen.',
    terug: 'Dank je, wij laten hem weghalen.',
    gewoon: true,
  },
  jerrycan: {
    naam: 'Er ligt een jerrycan in het gras',
    zeg: 'Er ligt een rode jerrycan, een stuk van het vuur af.',
    terug: 'Dan is het misschien aangestoken. Wij laten hem liggen voor onderzoek.',
    koud: true,
  },
  lek: {
    naam: 'Hier loopt brandstof de weg op',
    zeg: 'Er loopt brandstof de weg op.',
    terug: 'Begrepen, wij strooien het af en houden iedereen weg.',
    koud: true,
  },
  dwaalt: {
    naam: 'Er zit iemand alleen, een stuk verderop',
    zeg: 'Er zit iemand alleen, een stuk van het ongeluk af.',
    terug: 'Die hoort bij het ongeluk. Wij vangen diegene op.',
  },
  jas: {
    naam: 'Er ligt een jas op de grond',
    zeg: 'Er ligt een jas op de grond.',
    terug: 'Die klopt met de beschrijving. Wij zoeken daar verder.',
    koud: true,
  },
  fiets: {
    naam: 'Er ligt een fiets op de grond',
    zeg: 'Er ligt een fiets op de grond, zonder iemand erbij.',
    terug: 'Wij kijken of die erbij hoort.',
    koud: true,
  },
  getuige: {
    naam: 'Er staat iemand te wenken',
    zeg: 'Er staat iemand naar jullie te wenken.',
    terug: 'Die heeft iets gezien. Wij gaan erheen.',
    gewoon: true,
  },
};
/** Bij welke meldingen van boven meekijken helpt, en wat er dan te vinden is. */
const BIJ: Record<string, [DroneSoort, VondstId[]]> = {
  woningbrand: ['brand', ['dak', 'mens', 'fles']],
  bedrijf: ['brand', ['dak', 'mens', 'fles']],
  rietdak: ['brand', ['dak', 'mens']],
  omsecht: ['brand', ['dak', 'mens']],
  schuur: ['brand', ['dak', 'fles']],
  accu: ['brand', ['dak', 'fles']],
  schoorsteen: ['brand', ['dak']],
  zonnedak: ['brand', ['dak', 'fles']],
  natuur: ['buiten', ['smeult', 'rook']],
  caravan: ['buiten', ['rook']],
  vreugdevuur: ['buiten', ['smeult', 'rook']],
  container: ['buiten', ['smeult']],
  wandelaar: ['zoek', ['zit']],
  vermist: ['zoek', ['rollator', 'zit']],
  kindkwijt: ['zoek', ['step', 'kind']],
  inbreker: ['zoek', ['tas', 'verstopt']],
  ramkraak: ['zoek', ['tas', 'verstopt']],
  overval: ['zoek', ['tas', 'verstopt']],
  loerder: ['zoek', ['verstopt']],
  autokraker: ['zoek', ['tas', 'verstopt']],
  aanrijding: ['weg', ['berm', 'motor']],
  motor: ['weg', ['berm']],
  bus: ['weg', ['berm', 'motor']],
  ketting: ['weg', ['berm', 'motor']],
  kantelwagen: ['weg', ['berm', 'motor']],
};
/** Wat er bij een groter incident nog bij kan komen. */
const ERBIJ: Record<DroneSoort, VondstId[]> = {
  brand: ['dak', 'fles', 'zwaait', 'kijkers', 'wagen'],
  buiten: ['smeult', 'rook', 'kijkers', 'wagen', 'jerrycan'],
  zoek: ['jas', 'fiets', 'getuige'],
  weg: ['motor', 'kijkers', 'lek', 'dwaalt', 'wagen'],
};
/** Zoveel is er te vinden, per prioriteit: van en tot. Het beheer bepaalt hoeveel het er hooguit zijn. */
const HOEVEEL: Record<1 | 2 | 3, [number, number]> = { 1: [3, 5], 2: [2, 4], 3: [1, 3] };
/** Wat er deze keer te vinden is. Het hangt alleen van het zaad af, dus iedereen ziet hetzelfde. */
export function vondsten(soort: DroneSoort, vast_: VondstId[], prio: 1 | 2 | 3, zaad: number): VondstId[] {
  const lot = hash(zaad, prio),
    [van, tot] = HOEVEEL[prio],
    n = Math.min(plus().droneMeest, van + Math.floor(lot() * (tot - van + 1))),
    over = ERBIJ[soort].filter((x) => !vast_.includes(x)),
    l = [...vast_];
  while (l.length < n && over.length) l.push(over.splice(Math.floor(lot() * over.length), 1)[0]);
  // Wie je zoekt, blijft er altijd bij, ook als het beheer er maar één toelaat.
  return l.length > n
    ? GEZOCHT.some((x) => vast_.includes(x))
      ? l.slice(-Math.max(1, n))
      : l.slice(0, Math.max(1, n))
    : l;
}
/** Is deze persoon gevonden, dan hoeft niemand nog verder te zoeken. */
const GEZOCHT: VondstId[] = ['zit', 'kind'];
/** Wie van boven te zien is, en hoe de helikopter dat zegt. */
const INBEELD: Partial<Record<VondstId, [wij: string, nog: string]>> = {
  zit: ['Wij hebben de persoon gevonden.', 'Wij houden de persoon in beeld.'],
  kind: ['Wij hebben het kind gevonden.', 'Wij houden het kind in beeld.'],
  verstopt: ['Wij zien de verdachte zitten.', 'Wij houden de verdachte in beeld.'],
};
/** Wat de helikopter blijft zeggen zolang er niemand op de grond is. */
export const inBeeld = (wat: string): string => INBEELD[wat as VondstId]?.[1] ?? 'Wij houden het in beeld.';
/** Zit er bij deze zoektocht iemand die van boven te vinden is? */
export const teVinden = (m: Melding, erger = false): VondstId | undefined =>
  heliVondst(m, erger)?.find((x) => INBEELD[x]);
/** De helikopter kan niet landen. Hij meldt wie hij vond en wacht op een eenheid op de grond. */
export function heliVond(s: Spel, i: Incident, z: Zaak, m: Melding, hep: Eenheid, id: VondstId): void {
  z.vond ??= { op: s.tijd, wat: id, heli: true };
  // Moet er iemand naar de persoon kijken, dan vraagt hij meteen om een ambulance.
  const zorg = m.later?.nodig.some((x) => x.rol.includes('AMB')) && laterVan(z, m);
  if (zorg) z.laterGemeld ??= s.tijd;
  const komt = komenEr(s, z),
    mist = tekort(nodigNu(z), komt);
  i.laatsteVraag = s.tijd;
  zend(
    s,
    hep,
    {
      tekst: `${INBEELD[id]![0]} Wij kunnen hier niet landen en wachten op een eenheid op de grond.${mist.length ? ` Graag ${opsomming(mist)}.` : ''}${zorg ? ' Er moet iemand naar de persoon kijken.' : ''}`,
      incident: i.id,
      ...(mist.length ? { vraag: true, rol: mist[0].rol } : { af: true }),
    },
    2,
  );
}
/** Wie er bij deze melding is of nog komt. */
const komenEr = (s: Spel, z: Zaak): Nodigrol[] =>
  [
    ...new Set([
      ...z.geweest,
      ...s.incidenten.filter((x) => x.zaak === z.id && x.status === 'open').flatMap((x) => x.eenheden),
    ]),
  ].flatMap((x) => rollenVan(vast(x)));
/** Een eigen melding krijgt het beeld van waar hij van is gemaakt, zolang hij over hetzelfde gaat. */
const bijVan = (m: Melding): [DroneSoort, VondstId[]] | undefined =>
  wortelSoort(m) === m.soort[0] ? BIJ[wortel(m)] : undefined;
/** Zoektochten waar alleen de politiehelikopter bij meekijkt. Bij wie later ergens binnen blijkt te zijn, zie je alleen een spoor of een getuige. */
const HELIBIJ: Record<string, VondstId[]> = {
    weggebleven: ['fiets', 'getuige'],
    schoolkind: ['getuige'],
    vriendinweg: ['jas', 'zit'],
    strandwandelaar: ['jas', 'zit'],
    opademo: ['jas', 'getuige'],
    rugzakje: ['jas', 'kind'],
    afspraakje: ['fiets', 'getuige'],
    paraplu: ['kind'],
    speelparadijs: ['getuige'],
    weglopertje: ['jas', 'kind'],
    zeilkamp: ['getuige'],
    demovermist: ['getuige'],
    buurtkind: ['getuige'],
    dropping: ['fiets', 'kind'],
    paddenfoto: ['fiets', 'zit'],
    kindbos: ['jas', 'kind'],
    jagerkwijt: ['jas', 'zit'],
    heideduo: ['jas', 'zit'],
    kmspeurbos: ['jas', 'kind'],
    kmrekruut: ['jas', 'getuige'],
    tasjesroof: ['tas', 'verstopt'],
    tankstation: ['tas', 'verstopt'],
    goudwinkel: ['tas', 'verstopt'],
    straatroofketting: ['verstopt'],
    avondwinkel: ['tas', 'verstopt'],
    bezorgkoerier: ['verstopt'],
    parksteek: ['verstopt'],
    schietlawaai: ['fiets', 'verstopt'],
    steek: ['verstopt'],
    koperdief: ['verstopt'],
    schuurdief: ['fiets', 'verstopt'],
    sportclubkluis: ['tas', 'verstopt'],
    bakkerijinbraak: ['tas', 'verstopt'],
    kampwinkel: ['tas', 'verstopt'],
    dakvlucht: ['tas', 'verstopt'],
    kmkoperdief: ['verstopt'],
    kmbouwpas: ['verstopt'],
  },
  /** hier gaat er pas iemand vandoor als het erger wordt */ HELILATER: Record<string, VondstId[]> = {
    kmgevtransport: ['verstopt'],
    kmmuseumroof: ['tas', 'verstopt'],
    kmsneeuwweg: ['zit'],
  },
  /** een eigen melding van het beheer over een vermiste */ HELISOORT: Record<string, VondstId[]> = {
    vermist: ['jas', 'zit'],
    kindkwijt: ['jas', 'kind'],
    zoekbos: ['jas', 'zit'],
  };
/** Wat de politiehelikopter bij deze melding kan vinden, of niets als er niemand gezocht wordt. */
export function heliVondst(m: Melding, erger = false): VondstId[] | undefined {
  const bij = bijVan(m);
  if (bij) return bij[0] === 'zoek' ? bij[1] : undefined;
  const w = wortelSoort(m) === m.soort[0] ? wortel(m) : '';
  return HELIBIJ[w] ?? (HELILATER[w] ? (erger ? HELILATER[w] : undefined) : HELISOORT[m.soort[0]]);
}
/** Mag er nu iemand meekijken met de politiehelikopter? */
export const kanHeli = (s: Spel): boolean =>
  !!plus().heliAan &&
  !(plus().heliPremium && s.grens?.geenDrone) &&
  s.weer?.soort !== 'storm' &&
  s.weer?.soort !== 'mist';
export const droneSoort = (m: Melding): DroneSoort | undefined => bijVan(m)?.[0];
/** Alle meldingen waar de drone bij kan helpen. */
export const DRONEMELDINGEN = Object.keys(BIJ);
/** Bij storm of mist blijft de drone aan de grond. */
export const kanVliegen = (s: Spel): boolean =>
  droneRegels().aan && !s.grens?.geenDrone && s.weer?.soort !== 'storm' && s.weer?.soort !== 'mist';
const boven = (d: Drone): boolean => d.stand === 'wacht' || d.stand === 'kijkt';
/** Zoveel keer de gewone tijd zijn de eenheden bezig. */
export const droneMaal = (z: Zaak): number =>
  z.drone?.stand === 'zelf' ? 1 + z.drone.procent / 100 : z.drone?.stand === 'af' ? 1 - (z.drone.snel ?? 0) / 100 : 1;
/** Hetzelfde voor de schatting: zolang niemand meekijkt, rekent die erop dat de eenheden het zelf doen. */
export const droneSchat = (s: Spel, z: Zaak, m: Melding): number => {
  const d = z.drone,
    x = droneSoort(m);
  if (d) return d.stand === 'af' ? droneMaal(z) : d.stand === 'kijkt' ? 1 : 1 + d.procent / 100;
  return x && kanVliegen(s) ? 1 + droneRegels().procent[x] / 100 : 1;
};
/** Seconden tot de eenheden het zelf oppakken. */
export const droneRest = (s: Spel, d: Drone): number => Math.max(0, d.minuut - (s.tijd - d.actie));
/** De drone van dit incident, als er nu iets mee te doen is. */
export const droneBij = (s: Spel, i: Incident): Drone | undefined => {
  const d = i.status === 'open' ? s.zaken[i.zaak]?.drone : undefined;
  return d && boven(d) ? d : undefined;
};
/** Alle incidenten waar een drone wacht of iemand meekijkt, wie het eerst afloopt vooraan. */
export const dronesNu = (s: Spel): { i: Incident; d: Drone }[] =>
  s.incidenten
    .flatMap((i) => {
      const d = droneBij(s, i);
      return d && s.incidenten.find((x) => x.zaak === i.zaak && x.status === 'open') === i ? [{ i, d }] : [];
    })
    .sort((a, b) => a.d.actie + a.d.minuut - b.d.actie - b.d.minuut);
const aanwezig = (s: Spel, i: Incident): Eenheid[] =>
    s.incidenten
      .filter((x) => x.zaak === i.zaak)
      .flatMap((x) => x.eenheden)
      .map((x) => eenheid(s, x))
      .filter((e) => e.status === 'TP'),
  isHeli = (e: Eenheid): boolean => vast(e.id).rol === 'HEP',
  /** wie er op de grond iets mee kan, en anders de helikopter zelf */ erBij = (
    s: Spel,
    i: Incident,
  ): Eenheid | undefined => {
    const l = aanwezig(s, i);
    return l.find((e) => !isHeli(e)) ?? l[0];
  };
const naamVan = (d: Drone): string => (d.heli ? 'helikopter' : 'drone');
/** Wie kan blussen. Zolang er geen van is, blust er niemand, ook niet op het beeld van de drone. */
export const BLUST: Rol[] = ['TS', 'HW', 'HV', 'WO', 'WT', 'SB', 'GS'];

/** Hangt de politiehelikopter boven een zoektocht, dan komt het beeld daarvandaan. Hangt er al een drone waar nog niemand mee kijkt, dan neemt de helikopter het over. Geeft waar als er hierna niets meer hoeft. */
function stapHeli(s: Spel, i: Incident, z: Zaak, m: Melding): boolean {
  const hep = aanwezig(s, i).find(isHeli),
    d = z.drone;
  if (d?.heli) {
    if (!boven(d) || (hep && kanHeli(s))) return false;
    d.stand = 'zelf';
    noteer(s, i, 'SYS', 'Er is geen beeld meer van de helikopter');
    return true;
  }
  if (!hep || (d && d.stand !== 'wacht') || !kanHeli(s) || jaagt(s, i)) return false;
  const vast_ = heliVondst(m, !!z.erger?.n);
  // Is het werk al bijna klaar, dan heeft meekijken geen zin meer.
  if (!vast_ || (i.klaarOp !== undefined && i.klaarOp - s.tijd < 30)) return false;
  const zaad = d?.zaad ?? Math.floor(hash(s.begin | 0, Number(z.id.replace(/\D/g, '')) || 1, z.w, m.id.length)() * 1e9);
  z.drone = {
    soort: 'zoek',
    op: s.tijd,
    actie: s.tijd,
    stand: 'wacht',
    zaad,
    wat: d?.wat ?? vondsten('zoek', vast_, m.prio, zaad),
    gezien: d?.gezien ?? [],
    minuut: plus().heliMinuut,
    procent: 0,
    heli: true,
    snel: plus().heliSnel,
  };
  noteer(s, i, 'SYS', `${hep.id} hangt boven het zoekgebied`);
  zend(
    s,
    hep,
    { tekst: 'Wij hangen erboven en zoeken mee. Kijk je mee met onze camera?', af: true, incident: i.id },
    1,
  );
  return true;
}
/** Loopt elke stap mee met een open incident waar al iemand is. */
export function stapDrone(
  s: Spel,
  i: Incident,
  z: Zaak,
  m: Melding,
  eerste: Eenheid | undefined,
  sinds: number | undefined,
): void {
  if (stapHeli(s, i, z, m)) return;
  const d = z.drone,
    bij = bijVan(m);
  if (!d && !bij) return;
  if (!d) {
    if (!bij || !eerste || sinds === undefined || !kanVliegen(s)) return;
    const r = droneRegels(),
      eigen = !!kamerNu().drone,
      op = sinds + (eigen ? r.eigen : r.regio);
    if (s.tijd < op) return;
    // Is het werk al bijna klaar, dan heeft de drone geen zin meer.
    if (i.klaarOp !== undefined && i.klaarOp - s.tijd < r.minuut + 20) return;
    const zaad = Math.floor(hash(s.begin | 0, Number(z.id.replace(/\D/g, '')) || 1, z.w, m.id.length)() * 1e9);
    z.drone = {
      soort: bij[0],
      op: s.tijd,
      actie: s.tijd,
      stand: 'wacht',
      zaad,
      wat: vondsten(bij[0], bij[1], m.prio, zaad),
      gezien: [],
      minuut: r.minuut,
      procent: r.procent[bij[0]],
      ...(eigen ? { eigen: true as const } : {}),
    };
    noteer(
      s,
      i,
      'SYS',
      eigen ? 'Jullie drone hangt boven het incident' : 'De drone van de regio hangt boven het incident',
    );
    zend(s, eerste, { tekst: 'De drone hangt boven ons. Kun je van boven meekijken?', af: true, incident: i.id }, 1);
    return;
  }
  // Eindigt premium terwijl er een drone hangt, dan kost dat geen tijd.
  if (s.grens?.geenDrone && !d.heli && boven(d)) d.procent = 0;
  if (!boven(d) || s.tijd - d.actie < d.minuut) return;
  const meer = d.gezien.length ? 'de rest' : 'dit';
  d.stand = 'zelf';
  for (const x of s.incidenten)
    if (x.zaak === i.zaak && x.status === 'open' && x.klaarOp !== undefined)
      // Extra voertuigen en de grens van het beheer gelden ook voor deze extra tijd.
      x.klaarOp += (hooguit(m.duur * (1 + d.procent / 100)) - hooguit(m.duur)) * hulpMaal(x.hulp ?? 0);
  noteer(
    s,
    i,
    'SYS',
    d.procent
      ? `Niemand keek mee met de ${naamVan(d)}, de eenheden hebben ${d.procent}% meer tijd nodig`
      : `Niemand keek mee met de ${naamVan(d)}, de eenheden doen het zelf`,
  );
  const e = erBij(s, i);
  if (e)
    zend(
      s,
      e,
      {
        tekst: d.procent ? `Wij pakken ${meer} zelf op. Dat duurt iets langer.` : `Wij pakken ${meer} zelf op.`,
        af: true,
        incident: i.id,
      },
      1,
    );
}
/** Wat een speler met de drone doet. Elke keer begint de minuut opnieuw. */
export function doeDrone(s: Spel, i: Incident, wat: 'kijk' | 'vlieg' | 'meld' | 'stuk', x: unknown, wie: string): void {
  const d = droneBij(s, i);
  if (!d) return;
  if (wat === 'stuk') {
    if (d.procent) {
      d.procent = 0;
      noteer(s, i, 'SYS', 'Geen beeld van de drone. Dat kost geen extra tijd');
    }
    return;
  }
  d.actie = s.tijd;
  if (d.stand === 'wacht') {
    d.stand = 'kijkt';
    noteer(s, i, wieNr(wie), `Kijkt mee met de ${naamVan(d)}`);
  }
  if (wat !== 'meld' || typeof x !== 'string') return;
  const id = d.wat.find((q) => q === x);
  if (!id || d.gezien.includes(id)) return;
  d.gezien.push(id);
  if (GEZOCHT.includes(id)) d.wat = [...d.gezien];
  const z = s.zaken[i.zaak],
    v = VONDST[id],
    br = aanwezig(s, i).find((q) => BLUST.includes(vast(q.id).rol)),
    e = v.blus ? (br ?? erBij(s, i)) : erBij(s, i);
  noteer(s, i, wieNr(wie), `${d.heli ? 'Helikopter' : 'Drone'}: ${v.naam.toLowerCase()}`);
  if (INBEELD[id]) z.vond ??= { op: s.tijd, wat: id, ...(d.heli ? { heli: true as const } : {}) };
  if (e && isHeli(e) && INBEELD[id]) {
    roep(s, e, wie, v.zeg);
    heliVond(s, i, z, melding(z.m), e, id);
  } else if (e) {
    roep(s, e, wie, v.zeg);
    zend(
      s,
      e,
      {
        tekst: isHeli(e)
          ? 'Begrepen. Wij houden het in beeld tot er iemand op de grond is.'
          : v.blus && !br
            ? 'Begrepen. De brandweer is er nog niet. Wij houden afstand en geven het door zodra zij er zijn.'
            : v.terug,
        af: true,
        incident: i.id,
      },
      2,
    );
  }
  if (d.gezien.length === d.wat.length) {
    d.stand = 'af';
    // Wie van boven alles vindt, maakt het werk korter. Loopt het werk nog niet, dan telt `droneMaal()` het straks mee.
    if (d.snel)
      for (const q of s.incidenten)
        if (q.zaak === i.zaak && q.status === 'open' && q.klaarOp !== undefined && q.klaarOp > s.tijd)
          q.klaarOp -= ((q.klaarOp - s.tijd) * d.snel) / 100;
    noteer(s, i, 'SYS', `Met de ${naamVan(d)} alles gevonden om ${klok(s, s.tijd, false)}`);
  }
}
/** Wat de drone doet met je cijfer. Wie hem niet gebruikt, krijgt geen lager cijfer: het duurde alleen langer. */
export function droneOordeel(z: Zaak): { punt?: number; goed?: string; beter?: string } {
  const d = z.drone;
  if (!d) return {};
  const n = d.gezien.length,
    tot = d.wat.length;
  if (n === tot) return { punt: 10, goed: `Met de ${naamVan(d)} gaf je alles door wat er te zien was` };
  return {
    ...(n ? { punt: 8, goed: `Met de ${naamVan(d)} gaf je ${n} van de ${tot} dingen door` } : {}),
    ...(d.stand === 'zelf' && d.procent
      ? { beter: `Zonder jouw hulp met de drone waren de eenheden ${d.procent}% langer bezig` }
      : {}),
  };
}
/** Voor een stand van een ander toestel. */
export function keurDrone(x: unknown): boolean {
  const d = x as Drone | null,
    g = (v: unknown): boolean => typeof v === 'number' && Number.isFinite(v),
    l = (v: unknown): boolean =>
      Array.isArray(v) && v.length < 8 && v.every((q) => typeof q === 'string' && Object.hasOwn(VONDST, q));
  return (
    !!d &&
    typeof d === 'object' &&
    ['brand', 'buiten', 'zoek', 'weg'].includes(d.soort) &&
    ['wacht', 'kijkt', 'zelf', 'af'].includes(d.stand) &&
    g(d.op) &&
    g(d.actie) &&
    g(d.zaad) &&
    g(d.minuut) &&
    g(d.procent) &&
    (d.heli === undefined || d.heli === true) &&
    (d.snel === undefined || (g(d.snel) && d.snel >= 0 && d.snel <= 80)) &&
    l(d.wat) &&
    l(d.gezien)
  );
}

/* ---------- Licht buiten ---------- */
/** Hoe hoog de zon staat, in graden, midden in Nederland. Onder nul is hij onder. */
export function zonHoogte(datum: string, uur: number): number {
  const [j, m, d] = datum.split('-').map(Number);
  if (!j || !m || !d) return 40;
  const dag = (Date.UTC(j, m - 1, d) - Date.UTC(j, 0, 0)) / 864e5,
    laatste = (mnd: number): number => {
      const x = new Date(Date.UTC(j, mnd, 31));
      return 31 - x.getUTCDay() - (mnd === 9 || mnd === 2 ? 0 : 1);
    },
    md = m * 100 + d,
    zomer = md >= 300 + laatste(2) && md < 1000 + laatste(9);
  const b = (2 * Math.PI * (dag - 81)) / 364,
    eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b),
    zon = uur - (zomer ? 2 : 1) + 5.3 / 15 + eot / 60,
    decl = ((23.45 * Math.PI) / 180) * Math.sin((2 * Math.PI * (284 + dag)) / 365),
    br = (52.2 * Math.PI) / 180,
    h = ((zon - 12) * 15 * Math.PI) / 180;
  return (Math.asin(Math.sin(br) * Math.sin(decl) + Math.cos(br) * Math.cos(decl) * Math.cos(h)) * 180) / Math.PI;
}
export const donker = (s: Spel): boolean => zonHoogte(s.datum, uurNu(s)) < -1;
