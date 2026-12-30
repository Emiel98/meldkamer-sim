import { AARD, bureaus, plekken, type Plek } from './gebied';
import { isBijz, isKm, MELDINGEN, SOORTEN, soortHier, type SoortId } from './meldingen';

/** Andere woorden waarmee iemand een soort zoekt. De naam zelf staat er niet bij, die telt altijd mee. */
const OOK: Partial<Record<SoortId, string>> = {
  kmgrens: 'grens grenscontrole douane illegaal uitzetting',
  kmpapier: 'paspoort identiteitskaart rijbewijs visum documentfraude vals',
  kmsmokkel: 'drugs cocaine contant sigaretten smokkelwaar',
  kmmensen: 'verstekeling verstekelingen mensenhandel laadruimte',
  kmlucht: 'vliegveld vliegtuig passagier terminal gate',
  kmbagage: 'koffer tas rugzak pakket',
  kmdefensie: 'militair kazerne vliegbasis hek marine',
  kmbewaking: 'paleis ambassade ministerie bewaking beveiliging',
  kmreis: 'trein station perron veerboot ferry terminal',
  kmbijstand: 'ondersteuning versterking politie',
  brandwoning: 'huis huisbrand woningbrand flat appartement caravan zonnepanelen',
  brandauto: 'auto autobrand vrachtwagen bus scooter vuilniswagen',
  brandbuiten: 'container afval prullenbak buitenbrand',
  brandklein: 'huis keuken pan keukenbrand droger wasdroger',
  schuur: 'boerderij stalbrand schuurbrand',
  brandgebouw: 'loods hal winkel school industrie parkeergarage garage',
  bedolven: 'puin sleuf geul zand silo balkon instorting ingestort',
  berging: 'berger takel takelwagen rijkswaterstaat weginspecteur rijstrook pech snelweg afgevallen lading',
  zwaarberg: 'berger takel vrachtwagen bus geschaard gekanteld viaduct rijkswaterstaat',
  strandhulp: 'strand kust zwemmer mui vloedlijn zandbank vlieger surfer drenkeling reddingsbrigade knrm',
  opwater: 'zee boot jacht zeilboot schip zinken motorpech man overboord drenkeling kustwacht knrm noodsein',
  explosief: 'bom granaat handgranaat munitie kogels mijn pakketje verdacht oorlog defensie',
  duikbom: 'bom mijn munitie duiker duikers water kanaal vijver oorlog defensie',
  instorting: 'ingestort puin gevel pand huis garage plafond',
  brandnatuur: 'heide bos bosbrand heidebrand duin natuurbrand',
  schoorsteen: 'kachel openhaard',
  vreugdevuur: 'kerstbomen banden oudjaar',
  oms: 'brandalarm brandmelder oms',
  gas: 'gaslek gaslucht',
  co: 'co kolendamp koolmonoxidevergiftiging',
  stof: 'chemisch vat drugsafval giftig lekkage zuur ammoniak',
  lift: 'opgesloten vast liftopsluiting auto baby',
  kabel: 'gasleiding waterleiding graafmachine',
  stroom: 'stroomstoring gasstoring elektriciteit',
  wateroverlast: 'kelder overstroming regen ondergelopen',
  water: 'verdrinking verdronken drenkeling zwemmer boot bootje sloot kanaal ijs duikers waterongeval',
  dier: 'kat hond paard poes vogel eend schaap',
  gewonddier:
    'vogel egel zwaan dierenambulance uil reiger eend gans meeuw duif buizerd ree hert zwijn das vos konijn haas',
  dierlos: 'koe koeien paard hond loslopend',
  storm: 'boom tak dakpannen wind omgewaaid',
  reanimatie: 'hartstilstand ademt niet reanimeren aed',
  hart: 'hartaanval hartinfarct borstpijn',
  allergie: 'allergisch wespensteek bijensteek noten',
  val: 'gevallen gebroken arm been pols enkel heup trap fiets breuk botbreuk trampoline wond snijwond gesneden snee bloeding bloed bloedt bloedend hechten glas',
  beroerte: 'cva herseninfarct tia scheve mond',
  bevalling: 'zwanger geboorte weeen pasgeboren baby',
  kind: 'baby kindje kinderen peuter kleuter koorts koortsstuip stuip schokken brandwond verbrand hete thee verslikt',
  benauwd: 'ademnood astma longen copd kortademig hyperventilatie hyperventileren paniekaanval',
  onwel:
    'flauwgevallen flauwte epilepsie suiker diabetes bewusteloos hypo ziek teek buikpijn buik pijn hoofdpijn duizelig misselijk overgeven braken koorts gedronken dronken alcohol bloeding bloedneus bloedbraken',
  vergift: 'drugs pil pillen overdosis vergif gif ontstopper alcohol gedronken drankje gedrogeerd',
  zwaar: 'zwaargewond trauma steiger brandwond verbrand slagader bloeding wond',
  meer: 'meerdere gewonden kettingbotsing',
  werk: 'bedrijfsongeval arbeidsongeval zaag machine verbrand brandwond',
  vuurwerk: 'rotje oog hand',
  huisarts: 'dokter',
  vervoer: 'ziekenvervoer rit taxi overplaatsing ontslag dialyse opname',
  bosongeval: 'mountainbiker ruiter wandelaar natuur',
  verkeer: 'ongeluk aanrijding botsing fietser motor motorrijder scooter brommer auto verkeersongeval step ebike',
  bekneld: 'ongeluk bekneld klem beknelling auto',
  beklemd: 'klem boom machine vastgeklemd put silo graan',
  spook: 'spookrijden snelweg',
  pech: 'panne kapot auto stilgevallen',
  lading: 'lading verloren rommel weg snelweg band vracht balken pallet',
  snelwegschade:
    'schade borden bord vangrail rijkswaterstaat matrixbord matrixborden verkeersbord portaal geluidsscherm',
  wegdek: 'gat olie verzakking gladheid sinkhole stoplicht verkeerslicht matrixbord verkeersbord',
  verlaten: 'auto leeg achtergelaten spoor overweg',
  dronken: 'alcohol dronken slingeren drugs',
  achtervolging: 'vlucht stopteken',
  inbraak: 'inbreker insluiper inbreken autokraak autoinbraak',
  inbraakna: 'ingebroken inbreker spullen',
  overval: 'gewapend roof winkel tasjesroof beroving beroofd straatroof',
  vechten: 'gevecht vechten ruzie knokken',
  diefstal: 'dief winkeldiefstal gestolen zakkenroller',
  overlast: 'weigert betalen lawaai herrie muziek feest jongeren geluid drone hangjongeren',
  vermist: 'vermist kwijt zoek verdwaald dement',
  kindkwijt: 'kind kwijt zoek vermist verdwaald',
  zoekbos: 'kwijt vermist verdwaald wandelaar hond',
  steek: 'mes messteek gestoken steken bloed bloedt wond',
  schieten: 'schoten pistool geschoten vuurwapen',
  bedreiging: 'dreigen agressief agressie mes wapen straatverbod stalker',
  huiselijk: 'partner mishandeling ruzie thuis',
  ruzie: 'burenruzie buren conflict taxi weigert betalen rekening',
  verward: 'war psychisch verwarde agressief',
  verdacht: 'loerder vreemd insluiper koffer oplichter oplichting babbeltruc hennepkwekerij wietplantage',
  vernieling: 'kapot graffiti bushokje slopen spuitbus',
  arrestant: 'arrestant cel gevangenis boef',
  groep: 'relschoppers jongeren',
  rellen: 'relschoppers ongeregeldheden mobiele eenheid supporters hooligans krakers',
  gewapend: 'pistool geweer vuurwapen gijzeling arrestatieteam wapen',
  boot: 'schip zeilboot motorboot surfer afgedreven omgeslagen reddingsboot',
};
export const vlak = (t: string): string =>
  t
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
/** Woorden die niets zeggen over de soort. */
const LEEG = new Set([
  'de',
  'het',
  'een',
  'in',
  'op',
  'van',
  'met',
  'of',
  'en',
  'er',
  'is',
  'te',
  'aan',
  'bij',
  'door',
  'via',
  'naar',
  'mijn',
]);
/** Hoeveel letters `a` verschilt van het begin van `b`. Twee verwisselde letters tellen als één fout. `heel` kijkt naar het hele woord. */
export function fouten(a: string, b: string, hoogst: number, heel = false): number {
  const n = Math.min(b.length, a.length + hoogst);
  let twee: number[] = [],
    vorig = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nu = [i];
    for (let j = 1; j <= n; j++) {
      nu[j] = Math.min(vorig[j] + 1, nu[j - 1] + 1, vorig[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) nu[j] = Math.min(nu[j], twee[j - 2] + 1);
    }
    if (Math.min(...nu) > hoogst) return hoogst + 1;
    twee = vorig;
    vorig = nu;
  }
  return heel ? (n < b.length ? hoogst + 1 : vorig[n]) : Math.min(...vorig);
}
/** Lichaamsdelen die ook toevallig midden in een ander woord zitten, zoals arm in alarm. */
const heelKort = new Set(['arm', 'been', 'oog', 'mond', 'hand', 'voet']);
/** Hoe goed één getypt woord bij een woord past: 0 is precies, hoger is slechter, oneindig is niet. */
export function past(t: string, w: string, extra: number): number {
  if (w === t) return 0;
  if (w.startsWith(t)) return 1;
  // Een kort woord midden in een ander woord zegt niets, zoals uil in vuilniswagen.
  if (t.length >= (heelKort.has(t) ? 9 : 4) && w.includes(t)) return 2;
  if (t.length >= 5 && w.length >= 4 && t.startsWith(w)) return 4.5;
  const mag = t.length < 4 ? 0 : (t.length < 6 ? 1 : 2) + extra;
  if (!mag) return Infinity;
  const f = fouten(t, w, mag);
  return f <= mag ? 3 + f : Infinity;
}
const LIJST = (Object.entries(SOORTEN) as [SoortId, { naam: string }][]).map(([id, x]) => ({
  id,
  naam: vlak(x.naam).split(' '),
  ook: vlak(OOK[id] ?? '')
    .split(' ')
    .filter(Boolean),
}));
/** De soorten die het best passen bij wat iemand typt, ook met een tikfout. Zonder tekst komt er niets. */
export function zoekSoort(tekst: string, hoogst = 6): SoortId[] {
  const vast = zoek(tekst, hoogst, 0);
  if (vast.zeker) return vast.l;
  const gok = vast.l.length ? vast.l : zoek(tekst, hoogst, 1).l;
  return [...new Set([...uitVerhalen(tekst), ...gok])].slice(0, hoogst);
}

/** Woorden waarmee bellers hun verhaal vertellen, met de soorten waar ze bij horen. Alleen woorden die maar bij een paar soorten passen. */
let verhalen: { n: number; bij: Map<string, Map<SoortId, number>> } | null = null;
const PAST = 3;
function woordenVan(): Map<string, Map<SoortId, number>> {
  if (verhalen?.n === MELDINGEN.length) return verhalen.bij;
  const bij = new Map<string, Map<SoortId, number>>();
  for (const m of MELDINGEN) {
    if (m.geen || m.rit || isKm(m) || isBijz(m)) continue;
    const s = m.soort[0];
    for (const w of new Set(vlak(`${m.feit.gebeurd ?? ''} ${m.opening}`).split(' '))) {
      if (w.length < 5) continue;
      const l = bij.get(w) ?? new Map<SoortId, number>();
      l.set(s, (l.get(s) ?? 0) + 1);
      bij.set(w, l);
    }
  }
  for (const [w, l] of bij) if (l.size > PAST) bij.delete(w);
  verhalen = { n: MELDINGEN.length, bij };
  return bij;
}
/** De soorten waar een beller dit woord bij gebruikt. Bijvoorbeeld lantaarnpaal of hennepkwekerij. */
function uitVerhalen(tekst: string): SoortId[] {
  const t = vlak(tekst)
      .split(' ')
      .filter((w) => w.length >= 5),
    tel = new Map<SoortId, number>();
  if (!t.length) return [];
  for (const [w, l] of woordenVan())
    for (const x of t)
      if (w === x || w.startsWith(x) || (x.startsWith(w) && x.length - w.length <= 2))
        for (const [s, n] of l) tel.set(s, (tel.get(s) ?? 0) + n + (w === x ? 5 : 0));
  return [...tel]
    .sort((a, b) => b[1] - a[1])
    .map(([s]) => s)
    .slice(0, PAST);
}
function zoek(tekst: string, hoogst: number, extra: number): { l: SoortId[]; zeker: boolean } {
  const alle = vlak(tekst).split(' ').filter(Boolean),
    t = alle.filter((w) => !LEEG.has(w)),
    woorden = t.length ? t : alle;
  if (!woorden.length) return { l: [], zeker: false };
  const l = LIJST.filter((x) => soortHier(x.id))
    .map((x, i) => {
      const p = woorden.map((w) =>
          Math.min(
            ...x.naam.map((n, k) => past(w, n, extra) + Math.min(k, 3) * 0.1),
            ...x.ook.map((o, k) => past(w, o, extra) + 1.5 + Math.min(k, 9) * 0.02),
          ),
        ),
        raak = p.filter(Number.isFinite);
      return {
        id: x.id,
        i,
        gok: raak.some((q) => q >= 4),
        mis: p.length - raak.length,
        score: raak.reduce((a, b) => a + b, 0),
      };
    })
    .filter((x) => x.mis < woorden.length);
  const minst = Math.min(...l.map((x) => x.mis)),
    goed = l.filter((x) => x.mis === minst).sort((a, b) => a.score - b.score || a.i - b.i),
    best = goed[0]?.score ?? 0;
  const zeker = goed.some((x) => !x.gok);
  // Past iets goed, dan hoeven de gokken met tikfouten er niet bij.
  return {
    zeker,
    l: goed
      .filter((x) => (!zeker || !x.gok) && (best >= 3 * woorden.length || x.score < best + 3))
      .slice(0, hoogst)
      .map((x) => x.id),
  };
}

/* ---------- Plaatsen ---------- */
export interface Gevonden {
  /** de beste, goed voor de lijst */ lijst: Plek[];
  /** hoeveel er nog meer passen */ meer: number;
  /** het huisnummer dat iemand erbij typte */ nr?: string;
  /** het past niet precies: een woord klopt niet of er zit een tikfout in */ half?: true;
}
/** Hoe mensen een ziekenhuis, bureau of ander soort plek noemen. */
const plekOok = (p: Plek): string[] =>
  (p.aard
    ? vlak(AARD[p.aard])
    : p.soort === 'ziekenhuis'
      ? 'ziekenhuis hospitaal'
      : p.soort === 'gevangenis'
        ? 'gevangenis cel'
        : p.politie
          ? 'politiebureau bureau'
          : p.soort === 'post'
            ? 'post kazerne'
            : ''
  )
    .split(' ')
    .filter((w) => w && w !== 'en');
let register: { van: Plek[]; l: { p: Plek; naam: string[]; heel: string; plaats: string[]; ook: string[] }[] } | null =
  null;
function alles(): NonNullable<typeof register>['l'] {
  const van = plekken();
  if (register?.van !== van)
    register = {
      van,
      l: van.map((p) => {
        const n = vlak(p.naam ?? p.straat);
        return {
          p,
          naam: [...n.split(' '), ...(p.naam ? vlak(p.straat).split(' ') : [])],
          heel: n.replace(/ /g, ''),
          plaats: vlak(p.plaats).split(' '),
          ook: plekOok(p),
        };
      }),
    };
  return register!.l;
}
/** Straten, plekken, ziekenhuizen en bureaus die passen bij wat iemand typt, ook met een tikfout. Met `posten` ook de posten van je korps. */
export function zoekPlek(tekst: string, posten = false, hoogst = 7): Gevonden {
  const ruw = vlak(tekst).split(' ').filter(Boolean),
    nr = ruw.length > 1 ? ruw.find((w, i) => i > 0 && /^[1-9]\d{0,4}$/.test(w)) : undefined,
    zonder = ruw.filter((w) => w !== nr),
    t = zonder.filter((w) => !LEEG.has(w)),
    woorden = t.length ? t : zonder;
  if (!woorden.length) return { lijst: [], meer: 0 };
  const cel = new Set(bureaus().map((p) => p.id)),
    dorpen = new Set(alles().flatMap((x) => x.plaats)),
    mag = alles().filter(({ p }) => posten || p.soort !== 'post' || cel.has(p.id)),
    los = [
      woorden,
      ...woorden.slice(1).map((_, i) => [...woorden.slice(0, i), woorden[i] + woorden[i + 1], ...woorden.slice(i + 2)]),
    ];
  const zoekMet = (w: string[], extra: number): { p: Plek; mis: number; score: number }[] =>
    mag
      .map((x) => {
        const n = w.map((q) =>
            Math.min(
              ...x.naam.map((y, k) => past(q, y, extra) + Math.min(k, 3) * 0.1),
              past(q, x.heel, extra) + 0.05,
              ...x.plaats.map((y) => past(q, y, extra) + 0.5),
              ...x.ook.map((y) => past(q, y, 0) + 1),
            ),
          ),
          raak = n.filter(Number.isFinite);
        // Klopt alleen de plaats, en de straat niet, dan is het niet wat iemand zoekt.
        if (raak.length < n.length && w.every((q, i) => dorpen.has(q) || n[i] >= 3))
          return { p: x.p, mis: w.length, score: 0 };
        return { p: x.p, mis: n.length - raak.length, score: raak.reduce((a, b) => a + b, 0) };
      })
      .filter((x) => x.mis < w.length);
  for (const extra of [0, 1]) {
    // Wie een straatnaam in tweeën typt, bedoelt hem aan elkaar. De lezing waarin het meeste klopt, wint.
    const l = los
      .map((w) => {
        const g = zoekMet(w, extra),
          mis = Math.min(...g.map((x) => x.mis)),
          beste = g
            .filter((x) => x.mis === mis)
            .sort(
              (a, b) =>
                a.score - b.score || a.p.plaats.localeCompare(b.p.plaats) || a.p.straat.localeCompare(b.p.straat),
            );
        return { beste, mis, n: w.length };
      })
      .filter((x) => x.beste.length)
      .sort((a, b) => a.mis - b.mis || a.beste[0].score - b.beste[0].score)[0];
    if (!l) continue;
    const best = l.beste[0].score,
      goed = l.beste.filter((x) => (best < 3 ? x.score < 3 * l.n && x.score < best + 3 : true));
    return {
      lijst: goed.slice(0, hoogst).map((x) => x.p),
      meer: Math.max(0, goed.length - hoogst),
      ...(nr ? { nr } : {}),
      ...(l.mis || best >= 3 ? { half: true as const } : {}),
    };
  }
  return { lijst: [], meer: 0, ...(nr ? { nr } : {}) };
}
