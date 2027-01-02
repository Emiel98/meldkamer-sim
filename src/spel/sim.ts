/**
 * Het spel zelf, zonder browser en zonder netwerk. De regels staan per onderwerp in de map `sim`.
 * Haal buiten die map alles via dit bestand op, dan maakt het niet uit waar iets staat.
 */
export type {
  Zaak,
  Regel,
  Lijn,
  Gesprek,
  Rijd,
  Voor,
  Notitie,
  Run,
  Taak,
  Incident,
  Porto,
  Cijfer,
  Rapport,
  Afloop,
  Bed,
  Logregel,
  Instelling,
  Werkplek,
  Spel,
  Opdracht,
  Actie,
} from './sim/types';
export {
  START,
  VAART,
  EINDELOOS,
  looptAf,
  klok,
  uurNu,
  dagNu,
  zetKlok,
  kans,
  tussen,
  EERST,
  wieNr,
  zaakVan,
  gesprekNu,
  incidentNu,
  stuurt,
  STUREND,
  takenVan,
  vlootVoor,
  wieDoet,
  kanSturen,
  portoVoor,
  eenheid,
  noteer,
} from './sim/basis';
export {
  BEGIN,
  nieuwSpel,
  kanRol,
  heeftPlek,
  past,
  opTijd,
  perUurNu,
  zelfdeTempo,
  verseWaar,
  voertuigenErbij,
} from './sim/rooster';
export { allesVol, dienstenVan, ruimte, werk } from './sim/ruimte';
export {
  beller,
  gebied,
  nummerTekst,
  nummerVan,
  terugTeBellen,
  toonVan,
  zoekNummer,
  RINKEL,
  rinkelt,
  vanAnder,
  wachtrij,
} from './sim/bellers';
export { adresKeuzes, spoedKeuze, ritKeuze, antwoordOp, openingVan, straksGezegd, nieuwIncident } from './sim/gesprek';
export { nogOpen } from './sim/buiten';
export { magAntwoord, praat, zend, roep } from './sim/porto';
export {
  aanwezig,
  aanwezigen,
  vrij,
  schatting,
  type Keus,
  uitleg,
  voorstel,
  magHeen,
  ietsVrij,
  tekort,
  nodigNu,
  VERVANGT,
  kanBak,
  kiesTekst,
} from './sim/kiezen';
export { vertrek, los } from './sim/rijden';
export { patienten, patCode, capaciteit, bezet, type Ziekenhuiskeus, ziekenhuisKeuzes } from './sim/patient';
export {
  busKeuzes,
  celDoelen,
  celKeuze,
  herstelplekken,
  inDeCel,
  isHerstel,
  ritKeuzes,
  teVerplaatsen,
  vrijeBureaus,
  wachtRest,
} from './sim/vervoer';
export { heeftCellen, cellenOp, vrijeCellen } from './sim/cel';
export { kanBellen, teVertellen } from './sim/vertel';
export { hierna, wachtOp, kanHierna, verwacht, eerder, type Eerder } from './sim/alarm';
export { herkenPorto, verteld, weet } from './sim/opdracht';
export { afrondbaar } from './sim/afrond';
export { type Nog, nogDuur, type Voortgang, VOORTGANG, voortgang } from './sim/nog';
export { nietVrijVoor, omleiding } from './sim/omleid';
export { kanTerug } from './sim/meevaller';
export { doe } from './sim/doen';
export { stap } from './sim/stap';
export { agendaOpen, type Gepland, kanBij, planDienst, planEr, planMist, PLANSOORT, planVraagt } from './sim/agenda';
export { hint, instantieKomt, type Punt, punten } from './sim/hint';
