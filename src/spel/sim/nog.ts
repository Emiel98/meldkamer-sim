/** Hoe lang een melding ongeveer nog duurt. Alleen voor het beheer: een speler vraagt het via de portofoon. */
import { droneMaal } from '../drone';
import { waterMaal } from '../water';
import { vast } from '../eenheden';
import { korter } from '../les';
import { hooguit } from '../regels';
import { EXTERN, externBij } from '../zorg';
import { eenheid, zaakVan } from './basis';
import { aanwezig, nodigNu, opsomming, tekort } from './kiezen';
import { helpers, hulpMaal } from './meehelpen';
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
    straks = tekort(nodig, [...aanwezig(s, z), ...komen.map((e) => vast(e.id).rol)]),
    alleenZorg = m.nodig.every((x) => ['AMB', 'ZA'].includes(x.rol[0]));
  // Wie nog moet uitrukken, heeft nog geen rit. Dan is de aankomst niet te zeggen.
  const rijdt = mist.length ? komen.filter((e) => mist.some((x) => x.rol.includes(vast(e.id).rol))) : [],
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
  if ((m.later && z.laterGemeld === undefined) || (m.erger && !z.erger?.uit)) bij.push('Er kan nog iets bij komen');
  const er = hier.filter((e) => e.status === 'TP').map((e) => vast(e.id).rol),
    werk =
      i.klaarOp !== undefined
        ? i.klaarOp - s.tijd
        : alleenZorg || z.alvast !== undefined
          ? 0
          : hooguit(
              m.duur *
                droneMaal(z) *
                waterMaal(z, m, [
                  ...hier.filter((e) => e.status === 'TP').map((e) => vast(e.id)),
                  ...komen.map((e) => vast(e.id)),
                ]),
            ) *
            korter(s) *
            hulpMaal(helpers(nodig, [...er, ...komen.map((e) => vast(e.id).rol)]));
  const rest = Math.max(0, werk, patRest(s, z));
  return {
    ...(onbekend ? {} : { sec: Math.max(0, Math.round(Math.max(buiten, aan + rest))) }),
    werk: Math.round(rest),
    bij,
  };
}
