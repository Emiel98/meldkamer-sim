import { bemanning, doeKorps, eisVan, zitOp, type Korps, type KorpsActie, type Mens, type Wagen } from './korps';
import { klein } from './namen';
import type { Nederland } from './nederland';
import { OPLEIDING } from './opleiding';

/** Wat je oppakt in de indeling. */
export type Gepakt = { soort: 'mens' | 'wagen'; id: string };
/** Waar je het loslaat: op iemand, op een voertuig of op een post. */
export type Sleepdoel = { mens?: string; wagen?: string; post?: string };
export type Sleepuitkomst = { a: KorpsActie; kort: string; goed: string } | { fout: string };

/** Mist het voertuig zijn opleiding als deze persoon de plek krijgt? */
function mistOpleiding(w: Wagen, m: Mens, ander: Mens[]): string {
  const x = eisVan(w);
  if (!x.spec || m.spec.includes(x.spec)) return '';
  const kunnen = ander.filter((q) => q.spec.includes(x.spec!)).length,
    nodig = x.met - kunnen >= x.bemand - ander.length;
  return nodig ? `Op deze plek is de opleiding ${klein(OPLEIDING[x.spec].naam)} nodig.` : '';
}
function mensNaar(k: Korps, n: Nederland, m: Mens, doel: Sleepdoel): Sleepuitkomst | null {
  const bez = bemanning(k),
    was = k.wagens.find((w) => zitOp(k, w, bez).includes(m)),
    w = doel.wagen ? k.wagens.find((x) => x.id === doel.wagen) : undefined;
  if (w) {
    if (was === w) return null;
    const op = zitOp(k, w, bez),
      weg = op.find((x) => x.id === doel.mens),
      mist = mistOpleiding(
        w,
        m,
        op.filter((x) => x !== weg),
      );
    if (mist) return { fout: mist };
    return {
      a: { d: 'plaats', id: m.id, wagen: w.id, ...(weg ? { voor: weg.id } : {}) },
      kort: weg ? `Wissel met ${weg.naam}` : `Naar ${w.id}`,
      goed: weg ? `${m.naam} rijdt nu op ${w.id}, in plaats van ${weg.naam}.` : `${m.naam} rijdt nu op ${w.id}.`,
    };
  }
  const p = doel.post ? n.opPost.get(doel.post) : undefined;
  if (!p || (!was && m.post === p.id)) return null;
  // Wie van een voertuig komt, gaat op reserve. Anders zet het spel hem meteen terug.
  const reserve = !!was || m.wagen === '-';
  return {
    a: { d: 'plaats', id: m.id, wagen: reserve ? '-' : '', post: p.id },
    kort: m.post === p.id ? 'Zet op reserve' : `Naar ${p.naam}`,
    goed: m.post === p.id ? `${m.naam} staat op reserve.` : `${m.naam} werkt nu op ${p.naam}.`,
  };
}
function wagenNaar(n: Nederland, w: Wagen, doel: Sleepdoel): Sleepuitkomst | null {
  const p = doel.post ? n.opPost.get(doel.post) : undefined;
  if (!p || w.post === p.id) return null;
  return {
    a: { d: 'zet', wat: 'wagen', id: w.id, post: p.id },
    kort: `Naar ${p.naam}`,
    goed: `${w.id} staat voortaan op ${p.naam}.`,
  };
}
/** Wat er gebeurt als je dit hier loslaat. `null` is niets: het ligt al daar. De regels zijn die van de server. */
export function sleepActie(
  k: Korps,
  n: Nederland,
  wat: Gepakt,
  doel: Sleepdoel,
  nu = Date.now(),
): Sleepuitkomst | null {
  const m = wat.soort === 'mens' ? k.mensen.find((x) => x.id === wat.id) : undefined,
    w = wat.soort === 'wagen' ? k.wagens.find((x) => x.id === wat.id) : undefined,
    uit = m ? mensNaar(k, n, m, doel) : w ? wagenNaar(n, w, doel) : null;
  if (!uit || 'fout' in uit) return uit;
  const proef = doeKorps(k, uit.a, n, nu);
  return 'fout' in proef ? { fout: proef.fout } : uit;
}
