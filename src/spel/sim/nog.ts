/** Hoe lang een melding ongeveer nog duurt. `nogDuur()` is alleen voor het beheer. Een speler ziet `voortgang()`, die niets verklapt. */
import { steunMaal } from '../steun';
import { stofMaal } from '../stof';
import { droneMaal } from '../drone';
import { waterMaal } from '../water';
import { vast } from '../eenheden';
import { rollenVan } from '../meenemen';
import { heeftRol } from '../uitvoering';
import { korter } from '../les';
import { hooguit, plus } from '../regels';
import { EXTERN, externBij } from '../zorg';
import { eenheid, zaakVan } from './basis';
import { aanwezig, laterVan, nodigNu, opsomming, tekort } from './kiezen';
import { handenMaal, helpers, hulpMaal } from './meehelpen';
import { patRest } from './patient';
import type { Incident, Spel } from './types';

export interface Nog {
  /** seconden, of ontbreekt als het niet te zeggen is */ sec?: number;
  /** zo lang duurt het werk als alles en iedereen er is */ werk: number;
  /** waar het op wacht of wat er nog kan gebeuren */ bij: string[];
}
export function nogDuur(s: Spel, i: Incident): Nog | null {
  if (i.status !== 'open' || !s.zaken[i.zaak]) return null;
  const { z, m } = zaakVan(s, i.zaak);
  if (z.zelf || m.jacht || m.cel || m.rit || m.geen || m.buiten) return null;
  const bij: string[] = [],
    nodig = nodigNu(z),
    mist = i.zonder ? [] : tekort(nodig, aanwezig(s, z)),
    hier = i.eenheden.map((x) => eenheid(s, x)),
    komen = hier.filter((e) => e.status === 'AL' || e.status === 'AR'),
    straks = tekort(nodig, [...aanwezig(s, z), ...komen.flatMap((e) => rollenVan(vast(e.id)))]),
    alleenZorg = m.nodig.every((x) => ['AMB', 'ZA'].includes(x.rol[0]));
  // Wie nog moet uitrukken, heeft nog geen rit. Dan is de aankomst niet te zeggen.
  const rijdt = mist.length ? komen.filter((e) => mist.some((x) => heeftRol(vast(e.id), x.rol))) : [],
    aan = Math.max(0, ...rijdt.map((e) => (e.rit ? e.rit.begon + e.rit.duur - s.tijd : 0)));
  if (straks.length) bij.push(`Nog niet gestuurd: ${opsomming(straks)}`);
  else if (rijdt.length) bij.push(`Wacht op ${rijdt.map((e) => e.id).join(', ')}`);
  let buiten = 0,
    onbekend = straks.length > 0 || rijdt.some((e) => !e.rit);
  for (const x of externBij(m)) {
    const e = z.extern[x];
    if (e?.er !== undefined || i.zonder) continue;
    if (e?.komt === undefined) {
      onbekend = true;
      bij.push(`Nog niet gebeld: ${EXTERN[x].naam}`);
    } else {
      buiten = Math.max(buiten, e.komt - s.tijd);
      bij.push(`Wacht op ${EXTERN[x].naam}`);
    }
  }
  if ((laterVan(z, m) && z.laterGemeld === undefined) || (m.erger && !z.erger?.uit))
    bij.push('Er kan nog iets bij komen');
  const er = hier.filter((e) => e.status === 'TP').map((e) => vast(e.id)),
    ploeg = [...hier.filter((e) => e.status === 'TP'), ...komen].map((e) => vast(e.id)),
    werk =
      i.klaarOp !== undefined
        ? i.klaarOp - s.tijd
        : alleenZorg || z.alvast !== undefined
          ? 0
          : hooguit(m.duur * droneMaal(z) * handenMaal(ploeg, m) * waterMaal(z, m, ploeg) * stofMaal(m, ploeg)) *
            korter(s) *
            steunMaal(m, ploeg) *
            hulpMaal(helpers(nodig, [...er, ...komen.map((e) => vast(e.id))]));
  const rest = Math.max(0, werk, patRest(s, z));
  return {
    ...(onbekend ? {} : { sec: Math.max(0, Math.round(Math.max(buiten, aan + rest))) }),
    werk: Math.round(rest),
    bij,
  };
}

export const VOORTGANG = ['Alarm', 'Onderweg', 'Bezig', 'Klaar'] as const;
export interface Voortgang {
  /** plek in `VOORTGANG` */ stap: 0 | 1 | 2 | 3;
  /** hoever deze stap is, van 0 tot 1; ontbreekt als dat niet te zeggen is */ deel?: number;
  /** seconden tot de volgende stap */ sec?: number;
}
/** Hoever een melding is, voor de speler. Zegt nooit wat er mist of nog kan gebeuren: dat hoort hij van de eenheden. */
export function voortgang(s: Spel, i: Incident): Voortgang | null {
  if (!plus().voortgangAan || !s.zaken[i.zaak]) return null;
  if (i.status !== 'open') return i.status === 'afgehandeld' ? { stap: 3, deel: 1 } : null;
  if (!i.ingezet.length && !i.eenheden.length) return null;
  const hier = i.eenheden.map((x) => eenheid(s, x)),
    er = hier.some((e) => !['AL', 'AR'].includes(e.status)),
    maak = (stap: 1 | 2, begon: number, sec: number): Voortgang => {
      const om = Math.max(1, s.tijd - begon);
      return { stap, deel: Math.min(1, om / (om + Math.max(0, sec))), ...(plus().voortgangTijd ? { sec } : {}) };
    };
  if (er || (!hier.length && i.ingezet.length)) {
    if (i.klaarOp !== undefined) {
      const rest = Math.max(0, i.klaarOp - s.tijd, patRest(s, s.zaken[i.zaak]));
      return maak(2, i.compleet ?? s.tijd, rest);
    }
    return { stap: 2 };
  }
  const rit = hier.flatMap((e) => (e.status === 'AR' && e.rit ? [e.rit] : [])),
    eerst = rit.sort((a, b) => a.begon + a.duur - b.begon - b.duur)[0];
  return eerst ? maak(1, eerst.begon, Math.max(0, eerst.begon + eerst.duur - s.tijd)) : { stap: hier.length ? 0 : 2 };
}
