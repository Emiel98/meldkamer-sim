import { vindMelding } from './meldingen';
import { isMaat } from './ergermaat';
import type { Spel } from './sim';
import type { Lap } from './sync';

/**
 * Wat een medespeler niet mag weten, omdat het nog moet gebeuren. `Sessie` haalt het uit elke stand
 * en bewaart het zelf. Pas wie het rekenen overneemt, krijgt het erbij.
 */
export type Geheim = [string, unknown][];
type Los = Record<string, unknown>;
const los = (v: unknown): v is Los => !!v && typeof v === 'object' && !Array.isArray(v);
/** Hele lijsten die alleen over straks gaan. De ander krijgt een lege lijst. In `recent` staat ook wat nog moet komen. */
const LIJSTEN = ['rooster', 'straks', 'recent'];
/** Losse velden van een zaak die verklappen wie er nog gaat bellen of dat het erger wordt. */
const VELDEN = ['dubbelOp', 'terugOp', 'maat'];

function zaakUit(z: Los): [Los, Los | null] {
  const open = { ...z },
    dicht: Los = {};
  for (const k of VELDEN)
    if (open[k] !== undefined) {
      dicht[k] = open[k];
      delete open[k];
    }
  // Werd het erger, maar heeft nog niemand dat verteld?
  if (los(open.erger) && !open.erger.gemeld) {
    dicht.erger = open.erger;
    delete open.erger;
  }
  return [open, Object.keys(dicht).length ? dicht : null];
}

/** Verdeelt een stand in wat iedereen mag zien en wat geheim blijft. `null` betekent: niet meer geheim. */
export function splits(p: Lap): { open: Lap; geheim: Geheim } | null {
  if (!los(p) || !Array.isArray(p.zet) || !Array.isArray(p.weg)) return null;
  const zet: Lap['zet'] = [],
    geheim: Geheim = [];
  for (const x of p.zet) {
    if (!Array.isArray(x) || typeof x[0] !== 'string') return null;
    const [k, v] = x;
    if (k === 'zaad') {
      // Met het toevalsgetal is alles uit te rekenen. Een ander begint gewoon met een eigen getal.
      if (p.vol) zet.push([k, Math.floor(Math.random() * 2 ** 31)]);
    } else if (LIJSTEN.includes(k)) {
      geheim.push([k, v]);
      if (p.vol) zet.push([k, []]);
    } else if (k.startsWith('zaken/') && los(v)) {
      const [open, dicht] = zaakUit(v);
      zet.push([k, open]);
      geheim.push([k, dicht]);
    } else if (k === 'jachten' && Array.isArray(v))
      zet.push([k, v.map((j: unknown) => (los(j) ? { ...j, straks: undefined } : j))]);
    else zet.push([k, v]);
  }
  for (const k of p.weg) if (typeof k === 'string' && k.startsWith('zaken/')) geheim.push([k, null]);
  return { open: { ...p, zet }, geheim };
}

/** Wie het rekenen overneemt, krijgt terug wat er nog moet gebeuren. Klopt er iets niet, dan telt dat stuk niet. */
export function vulAan(s: Spel, geheim: unknown): void {
  if (!Array.isArray(geheim)) return;
  const getal = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
  for (const x of geheim) {
    if (!Array.isArray(x) || typeof x[0] !== 'string') continue;
    const [k, v] = x as [string, unknown];
    if (k === 'rooster' && Array.isArray(v))
      s.rooster = v.filter((r) => los(r) && getal(r.t) && getal(r.w) && typeof r.m === 'string' && vindMelding(r.m));
    else if (k === 'recent' && Array.isArray(v)) s.recent = v.filter((r) => typeof r === 'string' && !!vindMelding(r));
    else if (k === 'straks' && Array.isArray(v))
      s.straks = v.filter((r) => los(r) && getal(r.t) && typeof r.tekst === 'string');
    else if (k.startsWith('zaken/') && los(v)) {
      const z = Object.hasOwn(s.zaken, k.slice(6)) ? s.zaken[k.slice(6)] : undefined;
      if (!z) continue;
      if (getal(v.dubbelOp)) z.dubbelOp = v.dubbelOp;
      if (getal(v.terugOp)) z.terugOp = v.terugOp;
      if (isMaat(v.maat)) z.maat = v.maat;
      if (los(v.erger) && getal(v.erger.n) && getal(v.erger.op)) z.erger = v.erger as unknown as typeof z.erger;
    }
  }
}
