/** Cellen op het politiebureau. Een bureau kan vol zitten, dan gaat een verdachte naar een ander bureau. */
import { afstandM, bureaus, plek, type LL, type Plek } from '../gebied';
import { plus } from '../regels';
import type { Incident, Spel } from './types';

/** Een vast getal van 0 tot 1 bij een tekst. Zo ziet elk toestel dezelfde cellen, zonder dat er iets over de lijn gaat. */
function vastGetal(t: string): number {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32;
}
/** Zoveel cellen heeft dit bureau, met wat er is bijgebouwd. Wat erbij kwam, is alleen voor eigen verdachten. */
export const cellenOp = (bureau: string): number => plus().celAantal + (plek(bureau).cellen ?? 0);
/** Hoeveel cellen er bezet zijn door zaken van anderen. Elke cel wisselt op zijn eigen moment. */
function vanAnderen(s: Spel, bureau: string, t: number): number {
  const { celAantal, celVol, celDuur } = plus(),
    duur = celDuur * 60;
  let n = 0;
  for (let k = 0; k < celAantal; k++) {
    const eigen = `${s.datum}:${s.begin}:${bureau}:${k}`,
      beurt = Math.floor(t / duur + vastGetal(eigen));
    if (vastGetal(`${eigen}:${beurt}`) * 100 < celVol) n++;
  }
  return n;
}
export const heeftCellen = (id: string): boolean => bureaus().some((b) => b.id === id);
/** Hoeveel cellen er vrij zijn. Wie met een verdachte onderweg is, telt al mee. */
export function vrijeCellen(s: Spel, bureau: string, zonder?: string): number {
  if (!plus().celAan || !heeftCellen(bureau)) return Infinity;
  const eigen = (s.cellen ?? []).filter((c) => c.plek === bureau && c.tot > s.tijd).length,
    komt = s.eenheden
      .filter(
        (e) =>
          e.id !== zonder &&
          ((e.status === 'VV' && e.rit?.naar === bureau) || (e.status === 'OV' && e.plek === bureau && !e.wachtCel)),
      )
      .reduce((a, e) => a + (s.zaken[s.incidenten.find((i) => i.id === e.incident)?.zaak ?? '']?.boef?.n ?? 1), 0);
  return Math.max(0, cellenOp(bureau) - vanAnderen(s, bureau, s.tijd) - eigen - komt);
}
/** Het dichtstbijzijnde bureau, en het dichtstbijzijnde met een vrije cel. Is alles vol, dan zijn ze gelijk. */
export function bureauVoor(s: Spel, ll: LL): { dichtst?: Plek; kies?: Plek; vol: boolean } {
  const l = bureaus().sort((a, b) => afstandM(a.ll, ll) - afstandM(b.ll, ll)),
    vrij = l.find((b) => vrijeCellen(s, b.id) > 0);
  return { dichtst: l[0], kies: vrij ?? l[0], vol: !vrij };
}
/** De verdachte zit in de cel. Alleen wat er nu nog zit, blijft in de lijst. */
export function inCel(s: Spel, bureau: string, i: Incident): void {
  if (!plus().celAan || !heeftCellen(bureau)) return;
  s.cellen = [
    ...(s.cellen ?? []).filter((c) => c.tot > s.tijd),
    ...Array.from({ length: s.zaken[i.zaak]?.boef?.n ?? 1 }, () => ({
      plek: bureau,
      incident: i.id,
      van: s.tijd,
      tot: s.tijd + plus().celEigen * 60,
    })),
  ];
}
