/** Politie die klaar is, hoeft niet met z'n allen op een ambulance te wachten: één auto blijft, de rest kan verder. */
import { type Eenheid, vast } from '../eenheden';
import type { Melding } from '../meldingen';
import { korter } from '../les';
import { hooguit } from '../regels';
import type { Routes } from '../route';
import { eenheid, noteer } from './basis';
import { aanwezig, laterVan, nodigNu, tekort } from './kiezen';
import { praat } from './porto';
import { los } from './rijden';
import type { Incident, Spel, Zaak } from './types';
import { CELROL, maakVervolg, neemtMee, pakAantal, verdeel } from './verdachte';

export interface Alvast {
  blijft: Eenheid;
  /** nemen een verdachte mee */ brengt: { e: Eenheid; n: number }[];
  /** komen meteen vrij */ vrij: Eenheid[];
  /** vanaf dan mag het */ op: number;
}
/** Wie er weg kan terwijl alleen de ambulance nog moet komen. Niets als het incident nog kan groeien of iedereen nodig is. */
export function alvast(s: Spel, i: Incident, z: Zaak, m: Melding): Alvast | null {
  if (z.alvast !== undefined || i.zonder || i.compleet !== undefined || s.les) return null;
  if (
    m.groot ||
    m.jacht ||
    m.cel ||
    m.rit ||
    (m.erger && !z.erger?.uit) ||
    (laterVan(z, m) && z.laterGemeld === undefined)
  )
    return null;
  if (s.incidenten.some((x) => x !== i && x.zaak === z.id && x.status === 'open')) return null;
  const mist = tekort(nodigNu(z), aanwezig(s, z));
  if (!mist.length || !mist.every((x) => x.rol.includes('AMB'))) return null;
  const er = i.eenheden.map((x) => eenheid(s, x)).filter((e) => e.status === 'TP' && CELROL.includes(vast(e.id).rol));
  if (er.length < 2) return null;
  // Wie nog iets wil zeggen, blijft. Wie al een volgende melding heeft, gaat het eerst weg.
  const l = [...er].sort(
      (a, b) =>
        Number(!!a.sa?.length) - Number(!!b.sa?.length) || Number(!!b.hierna?.length) - Number(!!a.hierna?.length),
    ),
    blijft = l.pop()!,
    weg = l.filter((e) => !e.sa?.length),
    brengt = verdeel(
      weg.filter((e) => neemtMee(vast(e.id))),
      pakAantal(m, z.hoe),
    );
  if (!weg.length) return null;
  return {
    blijft,
    brengt,
    vrij: weg.filter((e) => !brengt.some((x) => x.e === e)),
    op: Math.max(...er.map((e) => i.terplaatse[e.id] ?? s.tijd)) + hooguit(m.duur) * korter(s),
  };
}
const opsom = (l: string[]): string => (l.length > 1 ? `${l.slice(0, -1).join(', ')} en ${l.at(-1)}` : l[0]);
/** Laat ze gaan zodra hun werk klaar is. */
export function stapAlvast(s: Spel, r: Routes, i: Incident, z: Zaak, m: Melding): void {
  const a = alvast(s, i, z, m);
  if (!a || s.tijd < a.op) return;
  z.alvast = 0;
  const zin: string[] = [],
    vrij = a.vrij.map((e) => e.id),
    mee: string[] = [];
  for (const { e, n } of a.brengt)
    if (maakVervolg(s, r, i, e, m, n)) {
      z.alvast += n;
      mee.push(e.id);
    } else a.vrij.push(e);
  for (const e of a.vrij) los(s, r, i, e);
  z.geweest.push(...mee, ...a.vrij.map((e) => e.id));
  if (mee.length) zin.push(`${opsom(mee)} ${mee.length > 1 ? 'nemen de verdachten' : 'neemt de verdachte'} vast mee.`);
  if (vrij.length) zin.push(`${opsom(vrij)} ${vrij.length > 1 ? 'zijn' : 'is'} hier klaar.`);
  noteer(s, i, 'SYS', `${a.blijft.id} blijft tot de ambulance er is`);
  praat(s, a.blijft, `${zin.join(' ')} Wij blijven hier tot de ambulance er is.`, { incident: i.id });
}
