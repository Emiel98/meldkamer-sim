import { type Elke, meldingAan, meldingDienst } from './dienstaan';
import { stofStraks } from './stof';
import { GRIPROL, schaalInzet, schaalNaam } from './bijzonder';
import { type Dienst, isExtra, type Nodigrol, nodigVraag } from './eenheden';
import { kanKopie } from './eigen';
import { salaris } from './korps';
import { JACHT } from './nog';
import { AARD, VASTEAARD, type Aard } from './gebied';
import { isBijz, isBijztaak, isKm, MELDINGEN, soort, type Melding, type Nodig, type Weertype } from './meldingen';
import { TREDEN } from './niveau';
import { bijElkaar, verschil } from './nodig';
import { ALERTADVIES } from './omgeving';
import { beginRegels, ergerRegels } from './regels';
import { waterWagens } from './water';
import { wanneer } from './wanneer';
import { EXTERN, externBij, patientenBij } from './zorg';

/** Per melding: wie er nodig is, wat het wordt als het erger wordt, en welke voertuigen een speler moet hebben voordat hij komt. Alleen voor het beheer. */
export type Verloop = 'gewoon' | 'erger' | 'groot' | 'geen';
export interface Stap {
  /** zoals Later nodig, Wordt erger of GRIP 1 */ titel: string;
  tekst: string;
  /** wat er op dit moment in totaal hoort te zijn */ totaal: Nodig[];
  /** wat er in deze stap bij komt */ erbij: Nodig[];
  /** het incident gaat naar deze prioriteit */ prio?: 1 | 2;
}
export interface Inzetregel {
  id: string;
  naam: string;
  soort: string;
  dienst: Dienst;
  /** waar hij in de lijst onder staat; een dienst met eigen mensen apart */ groep: Elke;
  prio: 1 | 2 | 3;
  opening: string;
  uit: boolean;
  /** het beheer mag kiezen hoe hij erger wordt */ kanErger: boolean;
  verloop: Verloop;
  /** meteen bij het begin */ nodig: Nodig[];
  stappen: Stap[];
  /** komt maar soms voor, met de kans in procenten */ soms: { tekst: string; kans: number }[];
  /** alles bij elkaar, als alle stappen gebeuren */ hoogst: Nodig[];
  /** zoveel mensen moeten er mee */ mee: { patienten: number; verdachten: number };
  /** zoveel voertuigen moet een speler minstens hebben */ voertuigen: number;
  /** na zoveel betaalde meldingen zijn al die voertuigen te koop */ na: number;
  /** alleen dan komt hij: uren, maanden, weer, plek of niveau */ alleen: string[];
  /** deze instanties moet de speler bellen */ bel: string[];
  /** salaris bij een 7,5 en bij een 10 */ vol: number;
  max: number;
}
const MAAND = [
    'januari',
    'februari',
    'maart',
    'april',
    'mei',
    'juni',
    'juli',
    'augustus',
    'september',
    'oktober',
    'november',
    'december',
  ],
  WEER: Record<Weertype, string> = {
    storm: 'Bij storm',
    regen: 'Bij veel regen',
    glad: 'Als het glad is',
    mist: 'Bij mist',
    droog: 'Bij droogte',
  };
const los = (rol: Nodigrol): Nodig => ({ rol: [rol], n: 1 });
function stappenVan(m: Melding): Stap[] {
  const uit: Stap[] = [];
  let nu = bijElkaar(m.nodig);
  const stap = (titel: string, tekst: string, nodig: Nodig[], prio?: 1 | 2): void => {
    const totaal = bijElkaar([...nu, ...nodig]);
    uit.push({ titel, tekst, totaal, erbij: verschil(nu, totaal), ...(prio ? { prio } : {}) });
    nu = totaal;
  };
  let tank = 0;
  const water = (fase: number): void => {
    const n = waterWagens(m, fase);
    if (n <= tank) return;
    tank = n;
    if (nu.some((x) => x.rol.includes('WT') && x.n >= n)) return;
    stap(
      'Meer water nodig',
      'De tankautospuiten hebben samen te weinig water bij zich. De speler moet hier een watertankwagen sturen.',
      [{ rol: ['WT'], n }],
    );
  };
  if (m.later) stap('Later nodig', m.later.tekst, m.later.nodig);
  water(0);
  for (const x of stofStraks(m))
    if (!nu.some((q) => q.rol.includes(x.rol[0])))
      stap(
        x.rol[0] === 'SB' ? 'Schuim nodig' : 'Meting nodig',
        x.rol[0] === 'SB'
          ? 'Er brandt brandstof. De speler moet hier een schuimblusvoertuig sturen, of genoeg schuim op een andere wagen.'
          : 'Niemand weet welke stof het is. De speler moet hier een verkenner gevaarlijke stoffen sturen.',
        [x],
      );
  if (patientenBij(m).some((p) => p.arts) && !nu.some((x) => x.rol.includes('MMT')))
    stap('Arts gevraagd', 'De ambulance vraagt om een arts.', [los('MMT')]);
  const e = ergerRegels();
  if (e.aan)
    m.erger?.forEach((x, k) => {
      stap(k ? `Wordt nog erger, stap ${k + 1}` : 'Wordt erger', x.tekst, x.nodig, x.prio);
      if (x.alert)
        stap(
          'NL-Alert',
          `De eenheid vraagt erom. De speler moet hier een NL-Alert versturen. Advies: ${ALERTADVIES[x.alert].naam.toLowerCase()}.`,
          [],
        );
      if (x.grip)
        stap(
          `GRIP ${x.grip}`,
          `De eenheid vraagt erom. De speler moet hier GRIP ${x.grip} afkondigen, zodat de officieren kunnen overleggen.`,
          GRIPROL.map(los),
        );
    });
  if (m.groot) {
    const { schaal, grip, alert } = m.groot;
    for (let x = 1; x <= schaal; x++) {
      stap(
        `Opschalen naar ${schaalNaam(x, m.soort[0]).toLowerCase()}`,
        'De eenheid vraagt erom. De speler moet hier zelf opschalen.',
        schaalInzet(x, m.soort[0]),
      );
      water(x);
    }
    if (alert)
      stap(
        'NL-Alert',
        'De eenheid vraagt erom. De speler moet hier een NL-Alert versturen, zodat de buurt ramen en deuren dichthoudt.',
        [],
      );
    if (grip)
      stap(
        `GRIP ${grip}`,
        `De eenheid vraagt erom. De speler moet hier GRIP ${grip} afkondigen, zodat de officieren kunnen overleggen.`,
        GRIPROL.map(los),
      );
  }
  return uit;
}
const uurTekst = ([van, tot]: [number, number]): string => `Tussen ${van}:00 en ${tot}:00 uur`;
const maandTekst = ([van, tot]: [number, number]): string =>
  van === tot ? `In ${MAAND[van - 1]}` : `Van ${MAAND[van - 1]} tot en met ${MAAND[tot - 1]}`;
function alleenVan(m: Melding): string[] {
  const { uur, maand } = wanneer(m);
  return [
    ...(m.feest ? ['Met oud en nieuw'] : []),
    ...(uur ? [uurTekst(uur)] : []),
    ...(maand ? [maandTekst(maand)] : []),
    ...(m.weer ? [WEER[m.weer]] : []),
    ...(m.na ? [`Op dezelfde plek, na ${m.na.map((x) => soort(x).naam.toLowerCase()).join(' of ')}`] : []),
    ...(isKm(m) ? ['Als er een kazerne van de marechaussee is'] : []),
    ...(isBijz(m)
      ? [`Als er ${[...new Set(m.nodig.flatMap((x) => x.rol.filter(isBijztaak).map(nodigVraag)))].join(' en ')} is`]
      : []),
    ...(VASTEAARD.some((a) => a === m.terrein)
      ? [`Als er een ${AARD[m.terrein as Aard].toLowerCase()} in het gebied is`]
      : []),
    ...(m.terrein === 'snelweg' ? ['Als er een snelweg in het gebied is'] : []),
    ...(m.rit && !m.cel ? ['Als er twee ziekenhuizen in het gebied zijn'] : []),
    ...(m.cel ? ['Als er een plek met cellen in het gebied is'] : []),
    ...(m.lastig ? [`Vanaf niveau ${TREDEN[3].naam.toLowerCase()}`] : []),
  ];
}
/** Na hoeveel betaalde meldingen een speler al deze voertuigen mag kopen. */
export const vrijNa = (l: Nodig[]): number => {
  const { vanaf } = beginRegels();
  return Math.max(0, ...l.map((x) => Math.min(...x.rol.map((r) => (isExtra(r) ? 0 : vanaf[r]) ?? 0))));
};
const verloopVan = (m: Melding): Verloop =>
  m.groot ? 'groot' : m.erger && ergerRegels().aan ? 'erger' : m.nodig.length ? 'gewoon' : 'geen';
/** Bij een achtervolging moeten er drie auto's zijn: één ziet de auto, de rest helpt. */
const JAAGT: Nodig[] = [{ rol: ['NH', 'VK'], n: 3 }];

export function inzetregel(m: Melding): Inzetregel {
  const s = soort(m.soort[0]),
    nodig = bijElkaar(m.jacht ? JAAGT : m.nodig),
    stappen = m.jacht ? [] : stappenVan(m);
  return {
    id: m.id,
    naam: m.jacht ? 'Achtervolging' : (m.titel ?? m.feit?.gebeurd ?? s.naam),
    soort: s.naam,
    dienst: s.dienst,
    groep: meldingDienst(m),
    prio: m.prio,
    opening: m.opening.replace('{detail}', '(Naam van het gebouw)'),
    uit: !!m.uit || !meldingAan(m),
    kanErger: kanKopie(m) && !m.groot,
    verloop: m.jacht ? 'gewoon' : verloopVan(m),
    nodig,
    stappen,
    soms: patientenBij(m).flatMap((p) =>
      p.til
        ? [{ kans: Math.round(p.til * 100), tekst: 'een tankautospuit of hoogwerker om de patiënt buiten te krijgen' }]
        : [],
    ),
    hoogst: stappen.at(-1)?.totaal ?? nodig,
    mee: {
      patienten: patientenBij(m).filter((p) => p.mee !== false).length,
      verdachten: m.cel ? 1 : (m.verdacht?.n ?? 0),
    },
    voertuigen: nodig.reduce((n, x) => n + x.n, 0),
    na: vrijNa(nodig),
    alleen: alleenVan(m),
    bel: [...new Set([...(m.buiten ? [m.buiten] : []), ...externBij(m)])].map((x) => EXTERN[x].bel),
    vol: salaris(m.id, 7.5),
    max: salaris(m.id, m.jacht ? 9.6 : 10),
  };
}
export const inzetlijst = (): Inzetregel[] =>
  [...MELDINGEN, JACHT].map(inzetregel).sort((a, b) => a.voertuigen - b.voertuigen || a.naam.localeCompare(b.naam));
