/** Een melding die uit de hand kan lopen. Is er op tijd genoeg hulp, dan blijft hij klein; anders wordt hij erger. */
import { rollenVan } from '../meenemen';
import { type Eenheid, type Nodigrol, vast } from '../eenheden';
import type { Erger, Melding, Nodig } from '../meldingen';
import { opMaat } from '../ergermaat';
import { ergerRegels } from '../regels';
import { praatMaal } from '../vakles';
import { kans, noteer } from './basis';
import { bel } from './gesprek';
import { aanwezig, nodigNu, opsomming, samen, tekort, zoekhulp } from './kiezen';
import { patienten, terPlaatse } from './patient';
import { praat } from './porto';
import { wachtTot } from './cijfer';
import type { Incident, Spel, Zaak } from './types';

/** Zoveel seconden na aankomst kan het op zijn vroegst erger worden. */
const NA = 90;

/** Vanaf zoveel seconden is de hulp te laat. Het beheer stelt in hoeveel dat boven de streeftijd is. */
const grens = (m: Melding): number => (m.binnen * ergerRegels().laat) / 100;
/** De volgende keer dat het erger kan worden, of niets. */
const volgende = (z: Zaak, m: Melding): Erger | undefined =>
  z.maat !== 'nee' && (ergerRegels().aan || z.maat) && !z.erger?.uit ? stapVan(z, m, z.erger?.n ?? 0) : undefined;
const stapVan = (z: Zaak, m: Melding, n: number): Erger | undefined => {
  const e = m.erger?.[n];
  return e && opMaat(m, e, z.maat);
};
const opLoop = (s: Spel, z: Zaak): string[] =>
  s.incidenten.filter((x) => x.zaak === z.id && x.status === 'open').flatMap((x) => x.eenheden);

/** Het wordt erger: er is meer hulp nodig, en soms meer haast. */
function gebeurt(s: Spel, z: Zaak, e: Erger, laat: boolean): void {
  z.erger = {
    n: (z.erger?.n ?? 0) + 1,
    op: s.tijd,
    ...(e.prio ? { prio: e.prio } : z.erger?.prio ? { prio: z.erger.prio } : {}),
    ...(laat || z.erger?.laat ? { laat: true as const } : {}),
  };
  z.extra.push(...e.nodig);
  for (const i of s.incidenten)
    if (i.zaak === z.id && i.status === 'open') {
      i.compleet = i.klaarOp = undefined;
      // Er is iets nieuws aan de hand, dus de eenheid begint opnieuw met vragen voordat hij het opgeeft.
      i.keer = 0;
    }
  if (e.slechter)
    for (const p of patienten(s, z.id).slice(0, 1))
      if (p.status === 'plaats') {
        p.kleur = 1;
        p.wat = e.slechter;
      }
}
/** Een eenheid vertelt wat er veranderde, en vraagt wat er nog bij moet. */
function meld(s: Spel, i: Incident, z: Zaak, e: Erger, wie: Eenheid): void {
  const mist = tekort(samen(e.nodig, z.id), [...aanwezig(s, z), ...opRol(s, z)]),
    haast = e.prio && i.prio && i.prio > e.prio ? ` Graag met prioriteit ${e.prio}.` : '';
  z.erger!.gemeld = true;
  praat(s, wie, `Nader bericht. ${e.tekst}${mist.length ? ` Graag ${opsomming(mist)}.` : ''}${haast}`, {
    vraag: mist.length > 0 || !!haast,
    urgent: true,
    incident: i.id,
    soort: 'erger',
    ...(e.prio ? { x: e.prio } : {}),
    ...(mist[0] ? { rol: mist[0].rol, hulp: mist } : {}),
  });
  noteer(s, i, 'SYS', e.tekst);
  i.laatsteVraag = s.tijd;
}
/** Wie nog onderweg is, hoeft niemand opnieuw te vragen. */
const opRol = (s: Spel, z: Zaak): Nodigrol[] => {
  const er = new Set(opLoop(s, z));
  return s.eenheden.filter((x) => er.has(x.id) && x.status !== 'TP').flatMap((x) => rollenVan(vast(x.id)));
};

/** Er is nog niemand terwijl de streeftijd ruim voorbij is: de beller belt terug, want het wordt erger. */
export function teLaat(s: Spel, z: Zaak, m: Melding): void {
  const e = volgende(z, m);
  if (!e?.beller || z.erger?.n) return;
  const l = s.incidenten.filter((x) => x.zaak === z.id && x.status === 'open'),
    i = l.find((x) => x.plek);
  if (!i || l.some((x) => Object.keys(x.terplaatse).length)) return;
  if (s.gesprekken.some((g) => g.zaak === z.id && ['belt', 'gesprek', 'wacht'].includes(g.status))) return;
  if (wachtTot(s, z, i, s.tijd) < grens(m)) return;
  gebeurt(s, z, e, true);
  bel(s, z.id, 'dubbel');
  s.gesprekken[s.gesprekken.length - 1].weer = true;
}

/** Schuim en een meting maken het werk korter, maar zonder wordt het niet erger. */
const werk = (l: Nodig[]): Nodig[] => l.filter((x) => x.rol[0] !== 'SB' && x.rol[0] !== 'GS');
/** Kijkt na aankomst of het erger wordt. Geeft `true` zolang dat nog kan, want dan is het incident nog niet klaar. */
export function stapErger(
  s: Spel,
  i: Incident,
  z: Zaak,
  m: Melding,
  eerste: Eenheid | undefined,
  sinds: number | undefined,
): boolean {
  if (!m.erger) return false;
  if (z.erger?.n && !z.erger.gemeld && eerste) meld(s, i, z, stapVan(z, m, z.erger.n - 1)!, eerste);
  const e = volgende(z, m);
  if (!e || sinds === undefined) return false;
  // Wie gezocht werd, is al gevonden. Dan komt er geen zoekhulp meer bij.
  if (z.vond && !z.maat && zoekhulp(e.nodig)) {
    z.erger = { ...(z.erger ?? { n: 0, op: s.tijd }), uit: true };
    return false;
  }
  if (!eerste) {
    // Iedereen is alweer weg, dus dan verandert er niets meer.
    z.erger = { ...(z.erger ?? { n: 0, op: s.tijd }), uit: true };
    return false;
  }
  if (s.tijd < Math.max(sinds, z.erger?.op ?? 0) + (e.na ?? NA)) return true;
  const er = aanwezig(s, z);
  const mist = tekort(werk(nodigNu(z)), er).length > 0,
    // Wat een eenheid pas ter plaatse vroeg, telt vanaf dat moment: dat kon de speler niet eerder weten.
    eerder = tekort(samen(werk([...m.nodig, ...z.extra]), z.id), er).length > 0,
    gevraagd = Math.max(z.laterGemeld ?? -1, z.mistOp ?? -1),
    duur = eerder && z.mistOp === undefined ? wachtTot(s, z, i, s.tijd) : gevraagd < 0 ? 0 : s.tijd - gevraagd,
    // Kwam de eerste al te laat, dan is het bij aankomst zeker erger, ook als de beller niet terugbelde.
    eersteLaat = !z.erger?.n && wachtTot(s, z, i, sinds) >= grens(m),
    laat = eersteLaat || (mist && duur > grens(m) + (e.na ?? NA));
  // Is alles wat dan nodig zou zijn er al, of rijdt het al, dan blijft het klein.
  if (
    !laat &&
    !z.maat &&
    e.nodig.length &&
    !tekort(samen(werk([...nodigNu(z), ...e.nodig]), z.id), [...er, ...opRol(s, z)]).length
  ) {
    z.erger = { ...(z.erger ?? { n: 0, op: s.tijd }), uit: true, voor: true };
    return false;
  }
  if (!laat && !z.maat && kans(s) * 100 >= ergerRegels().kans * praatMaal(terPlaatse(s, z.id))) {
    if (mist) {
      // Er is nog niet genoeg hulp, dus het gevaar is nog niet voorbij.
      z.erger = { ...(z.erger ?? { n: 0 }), op: s.tijd };
      return true;
    }
    z.erger = { ...(z.erger ?? { n: 0, op: s.tijd }), uit: true };
    return false;
  }
  gebeurt(s, z, e, laat);
  meld(s, i, z, e, eerste);
  return true;
}
