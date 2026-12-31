/** Alle instellingen van het beheer op een rij: wat er nu geldt, wat gewoon is, en terug naar gewoon. Zonder scherm, want de server zet terug. */
import { DIENST, DIENSTEN, ROL, type Rol } from './eenheden';
import { AANTALMK, keurGebied, MKNAAM, STANDAARDGEBIED } from './gebieden';
import { keurGroei, STANDAARDGROEI, TREDENAAM } from './groei';
import {
  BLADTAB,
  PLUSGROEP,
  PLUSKEYS,
  plusFout,
  plusTekst,
  PLUSVELD,
  PLUSVELDEN,
  STANDAARDPLUS,
  type Plusblad,
  type Plusgroep,
  type Pluskey,
} from './plus';
import { PREMIUMDEEL, PREMIUMDELEN, volledig } from './premium';
import { DEEL, DELEN, EENHEID, REALISMEGETAL, REALISMEVELD, STANDAARDREALISME } from './realisme';
import {
  DRONESOORT,
  DRONESOORTEN,
  STANDAARDBEGIN,
  standaardGratis,
  WAGENSOORTEN,
  type Wagensoortnaam,
  STANDAARDBLIJFT,
  STANDAARDDRONE,
  STANDAARDERGER,
  STANDAARDMIS,
  STANDAARDREGELS,
  STANDAARDTEVEEL,
  type Gewoon,
  type Regels,
  LOKAALPRIJS,
  SCHOOLPRIJS,
} from './regels';
import { isUitvoering, UITVOERING } from './uitvoering';
import { STANDAARDWEEK } from './opdrachten';
import { type Avondzet, soortTekst, STANDAARDAVOND, VASTEAVOND } from './avond';
import { dagTekst, SEIZOEN, SEIZOENEN, STANDAARDSEIZOEN } from './seizoen';
import {
  ARTIKEL,
  ARTIKELEN,
  heleMunten,
  munten,
  MUNTGROEP,
  muntTekst,
  MUNTVELD,
  MUNTVELDEN,
  naarWaarde,
  prijsTekst,
  STANDAARDMUNTEN,
  type Muntgroep,
  type Muntveld,
} from './munten';
import { keurNamen, klein, naamVan, NAAMSLEUTELS, VASTENAAM } from './namen';
import type { Postsoort } from './nederland';
import type { Spec } from './korps';

/** Het tabblad van het beheer waar je deze instelling verandert. */
export type Instelplek =
  'prijzen' | 'begin' | 'week' | 'realisme' | 'erger' | 'avond' | 'premium' | (typeof BLADTAB)[Plusblad];
export interface Instelling {
  /** pad in de regels, met punten */ id: string;
  t: Instelplek;
  groep: string;
  naam: string;
  /** wat er op dat tabblad staat, als het anders heet */ bij?: string;
  nu: string;
  gewoon: string;
  anders: boolean;
}
type Boom = Record<string, unknown>;
type Toon = (x: unknown) => string;
const tel = (x: unknown): string => Number(x).toLocaleString('nl-NL'),
  achter =
    (na: string): Toon =>
    (x) =>
      `${tel(x)}${na}`,
  euro: Toon = (x) => `€ ${tel(x)}`,
  pct = achter('%'),
  aan: Toon = (x) => (x ? 'aan' : 'uit'),
  janee: Toon = (x) => (x ? 'ja' : 'nee'),
  prijs: Toon = (x) => (x === undefined ? 'volgt vanzelf' : euro(x));

const plaatje: Toon = (x) => (x ? 'eigen foto' : 'tekening');
const soortnaam = (w: Wagensoortnaam): string => (isUitvoering(w) ? UITVOERING[w].naam : ROL[w]);
/** De regels met overal een waarde, ook waar het beheer nog nooit iets instelde. */
const vol = (r: Regels, g: Gewoon): Boom => ({
  wagen: { ...g.wagen, ...r.wagen },
  post: { ...g.post, ...r.post },
  les: { ...g.les, ...r.les },
  lesMinuten: r.lesMinuten ?? {},
  schoolPrijs: { po: SCHOOLPRIJS, br: SCHOOLPRIJS, am: SCHOOLPRIJS, ...r.schoolPrijs },
  lokaalPrijs: r.lokaalPrijs ?? LOKAALPRIJS,
  lokaalCapaciteit: r.lokaalCapaciteit ?? 5,
  schoolMaximum: r.schoolMaximum ?? 5,
  sollicitatieMinuten: r.sollicitatieMinuten ?? 180,
  mens: r.mens,
  start: r.start,
  loon: r.loon,
  lestijd: r.lestijd,
  mis: r.mis ?? STANDAARDMIS,
  teveel: r.teveel ?? STANDAARDTEVEEL,
  blijft: r.blijft ?? STANDAARDBLIJFT,
  drone: r.drone ?? STANDAARDDRONE,
  erger: r.erger ?? STANDAARDERGER,
  realisme: { ...STANDAARDREALISME, ...r.realisme },
  begin: {
    ...(r.begin ?? STANDAARDBEGIN),
    gratis: { ...Object.fromEntries(WAGENSOORTEN.map((w) => [w, standaardGratis(w)])), ...r.begin?.gratis },
  },
  groei: r.groei ?? STANDAARDGROEI,
  gebied: r.gebied ?? STANDAARDGEBIED,
  week: r.week ?? STANDAARDWEEK,
  seizoen: Object.fromEntries(SEIZOENEN.map((k) => [k, { ...STANDAARDSEIZOEN[k], ...r.seizoen?.[k] }])),
  avond: Object.fromEntries(VASTEAVOND.map((k) => [k, { ...STANDAARDAVOND[k], ...r.avond?.[k] }])),
  plus: { ...STANDAARDPLUS, ...r.plus },
  namen: { ...VASTENAAM, ...r.namen },
  fotos: { ...Object.fromEntries(NAAMSLEUTELS.map((k) => [k, ''])), ...r.fotos },
  premium: volledig(r.premium),
  munten: heleMunten(r.munten),
});
const haal = (b: Boom, pad: string): unknown =>
  pad.split('.').reduce<unknown>((x, k) => (x as Boom | undefined)?.[k], b);

type Rij = [id: string, naam: string, toon: Toon, bij?: string];
const alle = (g: Gewoon): { t: Instelplek; groep: string; rijen: Rij[] }[] => [
  {
    t: 'salaris',
    groep: 'Salaris en aftrek',
    rijen: [
      ['loon', 'Salaris per melding', pct],
      ['mis.0', 'Prioriteit één ernaast', pct],
      ['mis.1', 'Prioriteit twee ernaast', pct],
      ...DIENSTEN.map((d): Rij => [`teveel.${d}`, `${DIENST[d]} te veel, per eenheid`, euro]),
      ['blijft', 'Salaris dat minstens overblijft', pct],
    ],
  },
  {
    t: 'prijzen',
    groep: 'Personeel en opleiding',
    rijen: [
      ['mens', 'Iemand aannemen', euro],
      ['lestijd', 'Duur van opleidingen', pct],
      ['lokaalPrijs', 'Prijs extra leslokaal', euro],
      ['lokaalCapaciteit', 'Leerlingen per leslokaal', tel],
      ['schoolMaximum', 'Maximum leslokalen per centrum', tel],
      ['sollicitatieMinuten', 'Verversing specialistisch personeel', achter(' minuten')],
    ],
  },
  {
    t: 'prijzen',
    groep: 'Prijzen',
    rijen: [
      ...(Object.keys(g.post) as Postsoort[]).map((s): Rij => [`post.${s}`, g.naam.post[s], euro]),
      ...(Object.keys(g.wagen) as Rol[]).map((r): Rij => [`wagen.${r}`, ROL[r], euro]),
      ...DIENSTEN.map((d): Rij => [
        `schoolPrijs.${d}`,
        `Opleidingscentrum ${DIENST[d].toLowerCase()}`,
        euro,
        'Aankoopprijs opleidingscentrum',
      ]),
    ],
  },
  {
    t: 'prijzen',
    groep: 'Opleidingen',
    rijen: (Object.keys(g.les) as Spec[]).flatMap((s): Rij[] => [
      [`les.${s}`, `Opleiding: ${g.naam.les[s]}`, euro],
      [
        `lesMinuten.${s}`,
        `Duur: ${g.naam.les[s]}`,
        (x) => (x ? `${tel(x)} minuten` : 'gewone duur'),
        `Opleiding: ${g.naam.les[s]}`,
      ],
    ]),
  },
  {
    t: 'begin',
    groep: 'Begin van een speler',
    rijen: [
      ['start', 'Geld', euro],
      ['begin.wagens', 'Gratis voertuigen', tel],
      ['begin.posten', 'Gratis extra posten', tel],
      ...DIENSTEN.map((d): Rij => [
        `begin.mensen.${d}`,
        `Gratis mensen: ${DIENST[d].toLowerCase()}`,
        tel,
        'Gratis mensen',
      ]),
      ['begin.drone', 'Eigen drone', janee, 'Wat krijgt een speler?'],
      ['begin.welkom', 'Welkomstbericht', (x) => (x ? `‘${String(x)}’` : 'geen')],
    ],
  },
  {
    t: 'begin',
    groep: 'Welke voertuigen gratis mogen',
    rijen: WAGENSOORTEN.map((w) => [
      `begin.gratis.${w}`,
      `Gratis te kiezen: ${klein(soortnaam(w))}`,
      janee,
      soortnaam(w),
    ]),
  },
  {
    t: 'begin',
    groep: 'Wanneer een voertuig vrijkomt',
    rijen: (Object.keys(g.wagen) as Rol[]).map((r) => [
      `begin.vanaf.${r}`,
      `${ROL[r]} vrij`,
      (x) => (x ? `na ${tel(x)} meldingen` : 'meteen'),
      ROL[r],
    ]),
  },
  {
    t: 'groei',
    groep: 'Groei',
    rijen: [
      ['groei.aan', 'Groeien in stappen', aan, 'Aan of uit'],
      ['groei.post', 'Post duurder per stuk', pct, 'Aankoopprijzen'],
      ['groei.cadeau', 'Gratis voertuigen bij een nieuwe trede', tel],
      ['groei.week', 'Weekopdrachten, erbij per trede', pct, 'Weekopdrachten, in %'],
      ...TREDENAAM.flatMap((n, i): Rij[] => [
        ...(i ? ([[`groei.treden.${i}.na`, `${n}: vanaf`, achter(' meldingen'), 'Treden']] as Rij[]) : []),
        [`groei.treden.${i}.posten`, `${n}: posten`, tel, 'Treden'],
        [`groei.treden.${i}.wagens`, `${n}: voertuigen`, tel, 'Treden'],
      ]),
    ],
  },
  {
    t: 'groei',
    groep: 'Meldkamers kopen',
    rijen: [
      ['gebied.aan', 'Meldkamers kopen', aan, 'Kopen aan of uit'],
      ['gebied.prijs', 'Prijs van de eerste', euro],
      ['gebied.stijgt', 'Elke volgende duurder', pct],
      ['gebied.na', 'Pas na hoeveel betaalde meldingen', tel],
      ['gebied.max', 'Hooguit hoeveel erbij', tel],
      ...Array.from({ length: AANTALMK - 1 }, (_, n): Rij => [
        `gebied.stap.${n}`,
        `Prijs van de ${n + 1}e meldkamer erbij`,
        prijs,
        'Prijs per stap',
      ]),
      ...DIENSTEN.map((d): Rij => [`gebied.posten.${d}`, `Gratis posten: ${DIENST[d].toLowerCase()}`, tel]),
      ['gebied.wagens', 'Gratis voertuigen naar keuze', tel],
      ...DIENSTEN.map((d): Rij => [`gebied.mensen.${d}`, `Gratis mensen: ${DIENST[d].toLowerCase()}`, tel]),
      ['gebied.plekposten', 'Plek voor posten', tel],
      ['gebied.plekwagens', 'Plek voor voertuigen', tel],
      ['gebied.samen', 'Spelen met alle meldkamers tegelijk', janee, 'Hoe speelt een speler?'],
      [
        'gebied.dicht',
        'Meldkamers die niet te koop zijn',
        (x) => (x as number[]).map((i) => MKNAAM[i]).join(', ') || 'geen',
        'Per meldkamer',
      ],
      ...MKNAAM.map((n, i): Rij => [`gebied.los.${i}`, `Eigen prijs: ${n}`, prijs, 'Per meldkamer']),
    ],
  },
  {
    t: 'week',
    groep: 'Weekopdrachten',
    rijen: [
      ['week.aan', 'Weekopdrachten', aan],
      ['week.vanzelf', 'Opdrachten die het spel kiest', achter(' per week'), 'Weekopdrachten'],
      ['week.maal', 'Beloning', pct, 'Weekopdrachten'],
    ],
  },
  {
    t: 'seizoen',
    groep: 'Seizoensacties',
    rijen: SEIZOENEN.flatMap((k): Rij[] => {
      const n = SEIZOEN[k].naam;
      return [
        [`seizoen.${k}.aan`, n, aan],
        [`seizoen.${k}.van`, `${n}: eerste dag`, (x) => dagTekst(String(x)), n],
        [`seizoen.${k}.tot`, `${n}: laatste dag`, (x) => dagTekst(String(x)), n],
        [`seizoen.${k}.doel`, `${n}: doel`, (x) => `${tel(x)} ${SEIZOEN[k].ding}`, n],
        [`seizoen.${k}.geld`, `${n}: beloning`, euro, n],
        [`seizoen.${k}.munt`, `${n}: credits`, tel, n],
        [`seizoen.${k}.prem`, `${n}: dagen premium`, tel, n],
      ];
    }),
  },
  {
    t: 'avond',
    groep: 'Soort avond',
    rijen: VASTEAVOND.flatMap((k): Rij[] => {
      const n = STANDAARDAVOND[k].naam;
      return [
        [`avond.${k}.aan`, n, aan],
        [`avond.${k}.naam`, `${n}: naam`, String, n],
        [`avond.${k}.extra`, `${n}: extra meldingen`, pct, n],
        [`avond.${k}.soorten`, `${n}: soorten`, (x) => soortTekst(x as Avondzet['soorten']) || 'geen', n],
      ];
    }),
  },
  {
    t: 'realisme',
    groep: 'Realisme',
    rijen: [
      ...REALISMEGETAL.map((k): Rij => {
        const q = REALISMEVELD[k],
          na = q.eenheid === 'stuks' ? '' : EENHEID[q.eenheid];
        return [
          `realisme.${k}`,
          q.naam,
          (x) => (q.nul && !x ? (k === 'duur' ? 'geen grens' : 'nooit') : `${tel(x)}${na}`),
        ];
      }),
      ['realisme.sitrep', 'Tussendoor vertellen hoe het gaat', aan, 'Eenheden'],
      ['realisme.samen', 'Vertellen dat diensten samen afstemmen', aan, 'Eenheden'],
    ],
  },
  {
    t: 'realisme',
    groep: 'Hoe zwaar een onderdeel telt',
    rijen: DELEN.map((k) => [`realisme.weging.${k}`, `Weging: ${DEEL[k].naam.toLowerCase()}`, pct, DEEL[k].naam]),
  },
  {
    t: 'erger',
    groep: 'Erger worden',
    rijen: [
      ['erger.aan', 'Meldingen kunnen erger worden', aan, 'Erger'],
      ['erger.kans', 'Kans als de hulp op tijd is', pct, 'De hulp is op tijd'],
      [
        'erger.laat',
        'Hulp is te laat',
        (x) => `${tel(Number(x) - 100)}% na de streeftijd`,
        'Zoveel langer mag het duren',
      ],
    ],
  },
  {
    t: 'voertuigen',
    groep: 'Drone',
    rijen: [
      ['drone.aan', 'Drones vliegen', aan, 'Kopen'],
      ...DRONESOORTEN.map((k): Rij => [
        `drone.procent.${k}`,
        `Extra tijd: ${DRONESOORT[k].toLowerCase()}`,
        pct,
        DRONESOORT[k],
      ]),
      ['drone.minuut', 'Tijd om te reageren', achter(' seconden')],
      ['drone.regio', 'Drone van de regio', achter(' seconden')],
      ['drone.eigen', 'Eigen drone van een korps', achter(' seconden')],
      ['drone.prijs', 'Prijs van een eigen drone', euro],
    ],
  },
  ...(Object.keys(PLUSGROEP) as Plusgroep[]).map((p) => ({
    t: BLADTAB[PLUSGROEP[p].blad],
    groep: PLUSGROEP[p].naam,
    rijen: PLUSKEYS.filter((k) => k in PLUSVELD[p]).map(
      (k): Rij =>
        [
          `plus.${k}`,
          PLUSVELDEN[k].naam,
          (x) => plusTekst(k, x as number),
          ...(PLUSVELDEN[k].eenheid === 'aan' ? [PLUSGROEP[p].naam] : []),
        ] as Rij,
    ),
  })),
  {
    t: 'voertuigen',
    groep: 'Namen van voertuigen',
    rijen: NAAMSLEUTELS.map((k): Rij => [`namen.${k}`, `Naam: ${VASTENAAM[k]}`, String, naamVan(k)]),
  },
  {
    t: 'voertuigen',
    groep: 'Plaatjes van voertuigen',
    rijen: NAAMSLEUTELS.map((k): Rij => [`fotos.${k}`, `Plaatje: ${VASTENAAM[k]}`, plaatje, naamVan(k)]),
  },
  {
    t: 'premium',
    groep: 'Premium',
    rijen: [
      ['premium.aan', 'Verschil tussen gratis en premium', aan, 'Wat hoort bij premium?'],
      ...PREMIUMDELEN.map((k): Rij => [
        `premium.deel.${k}`,
        PREMIUMDEEL[k].naam,
        (x) => (x ? 'alleen premium' : 'voor iedereen'),
        'Wat hoort bij premium?',
      ]),
      ['premium.max', 'Hoogste snelheid zonder premium', achter('x'), 'Wat hoort bij premium?'],
    ],
  },
  {
    t: 'premium',
    groep: 'Credits',
    rijen: [
      ['munten.aan', 'Credits in het spel', aan],
      ['munten.kopen', 'Credits kopen voor echt geld', aan, 'Kopen voor echt geld'],
      ...ARTIKELEN.flatMap((k): Rij[] => [
        [`munten.artikel.${k}.aan`, `${ARTIKEL[k].naam} in de winkel`, janee, ARTIKEL[k].naam],
        ...(naarWaarde(k)
          ? []
          : ([
              [`munten.artikel.${k}.prijs`, `${ARTIKEL[k].naam}: prijs`, (x) => munten(Number(x)), ARTIKEL[k].naam],
              [
                `munten.artikel.${k}.n`,
                `${ARTIKEL[k].naam}: hoeveel`,
                achter(` ${ARTIKEL[k].eenheid}`),
                ARTIKEL[k].naam,
              ],
            ] as Rij[])),
      ]),
      ...(Object.keys(MUNTGROEP) as Muntgroep[]).flatMap((g) =>
        (Object.keys(MUNTVELD[g]) as Muntveld[]).map((k): Rij => [
          `munten.veld.${k}`,
          MUNTVELDEN[k].naam,
          (x) => muntTekst(k, Number(x)),
          MUNTGROEP[g].naam,
        ]),
      ),
      ...STANDAARDMUNTEN.pakket.flatMap((_, i): Rij[] => [
        [`munten.pakket.${i}.munten`, `Pakket ${i + 1}: credits`, tel, 'Pakketten voor echt geld'],
        [
          `munten.pakket.${i}.cent`,
          `Pakket ${i + 1}: prijs in euro`,
          (x) => prijsTekst(Number(x)),
          'Pakketten voor echt geld',
        ],
      ]),
    ],
  },
];
const zelfde = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

export function instellingen(r: Regels, g: Gewoon): Instelling[] {
  const nu = vol(r, g),
    std = vol(STANDAARDREGELS, g);
  return alle(g).flatMap(({ t, groep, rijen }) =>
    rijen.map(([id, naam, toon, bij]) => {
      const a = haal(nu, id),
        b = haal(std, id);
      return { id, t, groep, naam, ...(bij ? { bij } : {}), nu: toon(a), gewoon: toon(b), anders: !zelfde(a, b) };
    }),
  );
}

/** Eén instelling die verandert, zoals het beheer hem ziet voordat hij wordt bewaard. */
export interface Wijziging {
  naam: string;
  oud: string;
  nu: string;
  /** een sprong die op een typefout lijkt */ opvallend?: true;
}
/** Zoveel keer meer of minder dan eerst valt op. */
const SPRONG = 2.5;
function valtOp(oud: unknown, nu: unknown, gewoon: unknown): boolean {
  if (typeof oud !== 'number' || typeof nu !== 'number' || nu === gewoon) return false;
  const ver = (van: number): boolean => (van === 0 || nu === 0 ? van !== nu : Math.max(nu / van, van / nu) >= SPRONG);
  // Dicht bij de gewone waarde is nooit vreemd, ook niet als er eerst iets heel anders stond.
  return ver(oud) && (typeof gewoon !== 'number' || ver(gewoon));
}
/** Alles wat er tussen deze twee verandert. */
export function wijzigingen(oud: Regels, nu: Regels, g: Gewoon): Wijziging[] {
  const a = vol(oud, g),
    b = vol(nu, g),
    std = vol(STANDAARDREGELS, g);
  return alle(g).flatMap(({ rijen }) =>
    rijen.flatMap(([id, naam, toon]): Wijziging[] => {
      const x = haal(a, id),
        y = haal(b, id);
      if (zelfde(x, y)) return [];
      // Aan of uit is geen getal waar je je in vertypt.
      const schakelt =
        toon === aan ||
        toon === janee ||
        (id.startsWith('plus.') && ['aan', 'keus'].includes(PLUSVELDEN[id.slice(5) as Pluskey].eenheid));
      return [
        {
          naam,
          oud: toon(x),
          nu: toon === plaatje && x && y ? 'andere foto' : toon(y),
          ...(!schakelt && valtOp(x, y, haal(std, id)) ? { opvallend: true } : {}),
        },
      ];
    }),
  );
}

/** Zet deze instellingen terug op hun gewone waarde. `id` is een pad, of `alles` voor alles behalve premium. */
export function zetGewoon(oud: Regels, id: string, g: Gewoon): { r: Regels; wat: string } | { fout: string } {
  const l = instellingen(oud, g).filter((x) => x.anders && (id === 'alles' ? x.t !== 'premium' : x.id === id));
  if (!l.length) return { fout: 'Dit staat al op de standaardwaarde.' };
  const r = structuredClone(oud) as Regels & Boom,
    std = vol(STANDAARDREGELS, g),
    heel = vol(oud, g);
  for (const x of l) {
    const k = x.id.split('.'),
      laatste = k.pop()!;
    // Een onderdeel dat nog nooit is ingesteld, krijgt eerst al zijn gewone waarden.
    if (k.length) r[k[0]] ??= structuredClone(heel[k[0]]);
    let b: Boom = r;
    for (const s of k) b = (b[s] ??= {}) as Boom;
    const w = haal(std, x.id);
    if (w === undefined || ['wagen', 'post', 'les', 'plus', 'namen', 'fotos'].includes(k[0])) delete b[laatste];
    else b[laatste] = structuredClone(w);
  }
  if (r.namen) {
    const n = keurNamen(r.namen, {});
    if ('fout' in n) return n;
    if (!Object.keys(r.namen).length) delete r.namen;
  }
  if (r.fotos && !Object.keys(r.fotos).length) delete r.fotos;
  if (r.plus) {
    const mis = plusFout(r.plus);
    if (mis) return { fout: mis };
    if (!Object.keys(r.plus).length) delete r.plus;
  }
  // Eén dag terugzetten kan een actie geven die niet klopt, bijvoorbeeld een begin zonder einde.
  for (const s of SEIZOENEN) {
    const z = r.seizoen?.[s];
    if (z && !z.van !== !z.tot) Object.assign(z, { van: '', tot: '' });
  }
  for (const n of [r.groei && keurGroei(r.groei), r.gebied && keurGebied(r.gebied)])
    if (n && 'fout' in n) return { fout: `Dat kan nog niet. ${n.fout}` };
  return {
    r,
    wat:
      l.length === 1
        ? `Terug naar standaard: ${klein(l[0].naam)}, ${l[0].gewoon}`
        : `Terug naar standaard: ${l.length} instellingen`,
  };
}
