import { vast, vloot, type Vast } from './eenheden';
import type { Melding, Nodig } from './meldingen';
import { plus } from './regels';
import { type Bron, schuim, schuimSom } from './tank';
import { heeftRol } from './uitvoering';
import { aanwezigen, nodigNu } from './sim/kiezen';
import { kanRol } from './sim/rooster';
import { noteer } from './sim/basis';
import { praat } from './sim/porto';
import type { Incident, Spel, Zaak } from './sim/types';

/** Schuim bij brandende brandstof, en een meting als er iets gevaarlijks lekt. */
/** Bij deze meldingen brandt er brandstof. Daar helpt water niet tegen. */
export const SCHUIM = ['tankautobrand', 'tankstationbrand', 'bootbrandstof', 'hangarbrand'];
/** Zoveel seconden kijkt de ploeg eerst zelf. */
const KIJKT = 45;

/** Zoveel liter schuim vraagt deze melding. Nul als water genoeg is. */
export const schuimNodig = (m: Melding): number =>
  plus().stofAan && SCHUIM.includes(m.van ?? m.id) ? plus().schuimWil : 0;
/** Moet er hier iemand meten? */
export const metingNodig = (m: Melding): boolean => !!plus().stofAan && m.soort[0] === 'stof';
/** Wat er voor schuim of een meting bij moet. Zo stuurt niemand het te vroeg terug. */
export const stofStraks = (m: Melding): Nodig[] => [
  ...(schuimNodig(m) ? [{ rol: ['SB'], n: 1 } as Nodig] : []),
  ...(metingNodig(m) ? [{ rol: ['GS'], n: 1 } as Nodig] : []),
];
const meet = (l: Bron[]): boolean => l.some((x) => heeftRol(x, ['GS']));
/** Zoveel keer zo lang duurt het zonder genoeg schuim of zonder meting. */
export function stofMaal(m: Melding, l: Bron[]): number {
  const wil = schuimNodig(m);
  return (
    (wil ? 1 + (Math.max(0, 1 - schuimSom(l) / wil) * plus().schuimTraag) / 100 : 1) *
    (metingNodig(m) && !meet(l) ? 1 + plus().stofTraag / 100 : 1)
  );
}
/** De brandweer ziet ter plaatse dat er schuim of een meting nodig is, en vraagt er één keer om. Geeft `true` zolang hij nog kijkt. */
export function stapStof(
  s: Spel,
  i: Incident,
  z: Zaak,
  m: Melding,
  sinds: number | undefined,
  /** wie er is of nog komt */ komt: Vast[],
): boolean {
  const wil = schuimNodig(m),
    meten = metingNodig(m);
  if ((!wil && !meten) || z.stof || sinds === undefined) return false;
  const eerste = s.eenheden.find((e) => e.incident === i.id && e.status === 'TP' && vast(e.id).dienst === 'br');
  if (!eerste) return false;
  if (s.tijd - Math.max(sinds, z.laterGemeld ?? 0) < KIJKT) return true;
  z.stof = s.tijd;
  const vraag = (rol: 'SB' | 'GS', genoeg: boolean, zin: string, anders: string): void => {
    if (genoeg) {
      // Wie hem al stuurde, stuurde niet te veel.
      if (komt.some((v) => heeftRol(v, [rol])) && !nodigNu(z).some((x) => x.rol.includes(rol)))
        z.extra.push({ rol: [rol], n: 1 });
      return;
    }
    if (!kanRol([rol])) {
      praat(s, eerste, `${zin} ${anders}`, { incident: i.id });
      return;
    }
    if (nodigNu(z).some((x) => x.rol.includes(rol))) return;
    z.extra.push({ rol: [rol], n: 1 });
    i.compleet = i.klaarOp = undefined;
    noteer(s, i, 'SYS', zin);
    praat(s, eerste, `${zin} Graag ${rol === 'SB' ? 'een schuimblusvoertuig' : 'een verkenner gevaarlijke stoffen'}.`, {
      vraag: true,
      urgent: true,
      incident: i.id,
      rol: [rol],
    });
    i.laatsteVraag = s.tijd;
  };
  if (wil)
    vraag(
      'SB',
      schuimSom([...aanwezigen(s, z), ...komt]) >= wil || komt.some((v) => heeftRol(v, ['SB'])),
      'Hier brandt brandstof. Dat krijgen wij met water niet uit.',
      vloot().some((v) => schuim(v) > 0)
        ? 'Stuur een wagen die schuim bij zich heeft, dan gaat het sneller.'
        : 'Wij koelen en laten het uitbranden. Dat duurt langer.',
    );
  if (meten)
    vraag(
      'GS',
      meet(komt),
      'Wij weten nog niet welke stof dit is.',
      'Wij blijven op afstand en werken voorzichtig. Dat duurt langer.',
    );
  return false;
}
