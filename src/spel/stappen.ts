import { vast } from './eenheden';
import { groepVan, nodigGroep } from './groep';
import { soort } from './meldingen';
import {
  EERST,
  gesprekNu,
  incidentNu,
  portoVoor,
  punten,
  takenVan,
  wachtOp,
  wachtrij,
  type Incident,
  type Spel,
} from './sim';
import type { Taak } from './taken';

/** De stappenbalk van de proeftijd. Hij noemt alleen de stap, voor elke melding hetzelfde: nooit de soort, de prioriteit of een vraag. */
export const STAPPEN = ['Opnemen', 'Vragen', 'Incident maken', 'Hulp sturen', 'Afronden'] as const;
export interface Stapnu {
  /** 1 tot 5, of 0 als er niets te doen is */ nr: number;
  tekst: string;
  scherm?: 1 | 2 | 5;
}

const RUST: Stapnu = { nr: 0, tekst: 'Even rustig. De volgende beller komt vanzelf.' };
const OPNEMEN: Stapnu = { nr: 1, tekst: 'Er wacht iemand aan de telefoon.', scherm: 1 };
const VRAGEN: Stapnu = { nr: 2, tekst: 'Stel vragen tot je genoeg weet om te kiezen.', scherm: 1 };
const MAKEN: Stapnu = {
  nr: 3,
  tekst: 'Is er hulp nodig? Vul alles in en maak een incident. Zo niet, verwijs de beller door.',
  scherm: 1,
};
const INVULLEN: Stapnu = { nr: 3, tekst: 'Vul het incident verder in.', scherm: 2 };
const STUREN: Stapnu = { nr: 4, tekst: 'Bepaal wie erheen moet, of wie je belt.', scherm: 2 };
const MISLUKT: Stapnu = { nr: 4, tekst: 'Een alarmering is mislukt. Alarmeer opnieuw of kies een ander.', scherm: 2 };
const ZIEKENHUIS: Stapnu = { nr: 5, tekst: 'Een patiënt wacht op een ziekenhuis.', scherm: 5 };
const OPHANGEN: Stapnu = { nr: 5, tekst: 'Vraag nog wat je wilt weten en hang dan op.', scherm: 1 };
const ANTWOORD: Stapnu = { nr: 5, tekst: 'Een eenheid wacht op je.', scherm: 1 };
const SLUITEN: Stapnu = { nr: 5, tekst: 'Een incident is klaar. Sluit het.', scherm: 2 };

/** Zoveel vragen stel je voordat de balk naar de volgende stap gaat, bij elke beller. */
const GENOEG = 2;
function moetNogHulp(s: Spel, i: Incident | undefined, taken: Taak[]): i is Incident {
  if (i?.status !== 'open' || i.ingezet.length || wachtOp(s, i).length) return false;
  if (Object.keys(s.zaken[i.zaak]?.extern ?? {}).length) return false;
  const nodig = i.soort ? soort(i.soort).inzet.map(([rol]) => nodigGroep(rol)) : [];
  return !nodig.length || nodig.some((d) => taken.includes(d));
}
/** Bij welke stap ben je? Volgt uit wat je zelf deed, niet uit wat er echt aan de hand is. */
export function stapNu(s: Spel, wie = EERST): Stapnu {
  const g = gesprekNu(s, wie),
    i = incidentNu(s, wie),
    taken = takenVan(s, wie);
  if (g?.extern) return STUREN;
  if (g && !g.incident) return g.gevraagd.length < GENOEG ? VRAGEN : MAKEN;
  if (moetNogHulp(s, i, taken)) return i.plek && i.soort && i.prio ? STUREN : INVULLEN;
  if (g) return OPHANGEN;
  if (s.eenheden.some((e) => e.mislukt && e.incident && taken.includes(groepVan(vast(e.id))))) return MISLUKT;
  if (taken.includes('bel') && (wachtrij(s).length || s.gesprekken.some((x) => x.status === 'wacht'))) return OPNEMEN;
  if (s.eenheden.some((e) => e.sa?.length && taken.includes(groepVan(vast(e.id))))) return ANTWOORD;
  if (s.porto.some((p) => p.vraag && p.antwoord === undefined && portoVoor(p, taken))) return ANTWOORD;
  if (punten(s, wie).some((p) => p.soort === 'ziekenhuis')) return ZIEKENHUIS;
  if (s.incidenten.some((x) => x.status === 'afgehandeld')) return SLUITEN;
  return RUST;
}
