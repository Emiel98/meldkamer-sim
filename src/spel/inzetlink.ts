import type { Nodigrol } from './eenheden';
import { keurInzet } from './kamer';
import type { Inzet, SoortId } from './meldingen';

/** Inzetvoorstellen in een link. Alles staat in de link zelf, na het hekje: de server ziet en bewaart er niets van. */
export const INZETLINK = '#inzet=';
const LANG = 6000;
export const inzetNaarTekst = (l: Inzet): string =>
  (Object.entries(l) as [SoortId, [Nodigrol, number][]][])
    .map(([k, rij]) => `${k}:${rij.map(([r, n]) => `${r}${n}`).join('.')}`)
    .join(';');
/** Leest een link. Wat niet klopt of niet bestaat, valt weg. `null` als er niets overblijft. */
export function inzetUitTekst(ruw: string): Inzet | null {
  let t = ruw;
  try {
    t = decodeURIComponent(ruw);
  } catch {
    /* dan zoals hij is */
  }
  const l = keurInzet(
    Object.fromEntries(
      t
        .slice(0, LANG)
        .split(';')
        .flatMap((x) => {
          const m = /^([a-z0-9]+):([A-Z0-9.]+)$/i.exec(x);
          return m
            ? [
                [
                  m[1],
                  m[2].split('.').flatMap((y) => {
                    const q = /^([A-Z]+)([1-9])$/.exec(y);
                    return q ? [[q[1], Number(q[2])]] : [];
                  }),
                ],
              ]
            : [];
        }),
    ),
  );
  return Object.keys(l).length ? l : null;
}
/** Zijn deze twee voorstellen hetzelfde, ook als de volgorde verschilt? */
export const zelfdeVoorstel = (a: [Nodigrol, number][] | undefined, b: [Nodigrol, number][] | undefined): boolean => {
  const s = (x: [Nodigrol, number][] | undefined) => (x ?? []).map(String).sort().join();
  return s(a) === s(b);
};
