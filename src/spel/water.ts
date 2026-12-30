import { rollenVan } from './meenemen';
import { schaalInzet } from './bijzonder';
import { isExtra, vast, type Vast } from './eenheden';
import type { Melding, Nodig, SoortId } from './meldingen';
import { bijElkaar } from './nodig';
import { plus } from './regels';
import { type Bron, liters, literSom } from './tank';
import { aanwezigen, nodigNu, tekort } from './sim/kiezen';
import { kanRol } from './sim/rooster';
import { noteer } from './sim/basis';
import { praat } from './sim/porto';
import type { Incident, Spel, Zaak } from './sim/types';

/** Water bij grote branden: elke wagen heeft liters bij zich, en de speler zorgt dat er genoeg is. */
export const VUUR: SoortId[] = [
  'brandwoning',
  'brandklein',
  'schuur',
  'brandgebouw',
  'brandbuiten',
  'brandauto',
  'brandnatuur',
  'vreugdevuur',
];
/** Zoveel seconden kijkt de ploeg eerst zelf, voordat hij om water vraagt. */
const KIJKT = 40;

/** Zoveel liter vraagt deze brand als hij zo groot is. Nul als water hier niet telt. */
export function waterNodig(m: Melding, fase: number): number {
  const p = plus();
  if (!p.waterAan || !VUUR.includes(m.soort[0])) return 0;
  const natuur = m.soort[0] === 'brandnatuur' && m.prio === 1 ? p.waterNatuur : 0,
    groot = m.groot && fase ? [0, p.water1, p.water2, p.water3][fase] : 0;
  return Math.max(natuur, groot);
}
/** Hoeveel watertankwagens er bij moeten, als de voertuigen die hier horen te weinig bij zich hebben. */
export function waterWagens(m: Melding, fase: number): number {
  const wil = waterNodig(m, fase);
  if (!wil) return 0;
  const l: Nodig[] = [...m.nodig, ...(m.later?.nodig ?? [])];
  for (let x = 1; x <= fase; x++) l.push(...schaalInzet(x, m.soort[0]));
  const er = bijElkaar(l).reduce(
    (n, x) => n + (x.rol[0] === 'WT' || isExtra(x.rol[0]) ? 0 : x.n * liters(x.rol[0])),
    0,
  );
  return Math.max(0, Math.ceil((wil - er) / plus().waterWT));
}
/** De watertankwagens die hier nu of straks nodig zijn. Zo stuurt niemand ze te vroeg terug. */
export const waterStraks = (m: Melding): Nodig[] => {
  const n = waterWagens(m, m.groot?.schaal ?? 0);
  return n ? [{ rol: ['WT'], n }] : [];
};
/** Zoveel keer zo lang duurt het blussen met te weinig water. */
export function waterMaal(z: Zaak, m: Melding, rollen: Bron[]): number {
  const wil = waterNodig(m, z.groot?.fase ?? 0);
  if (!wil) return 1;
  return 1 + (Math.max(0, 1 - literSom(rollen) / wil) * plus().waterTraag) / 100;
}
const liter = (n: number): string => `${n.toLocaleString('nl-NL')} liter`;
/** Kijkt bij elke nieuwe maat of er genoeg water is. Geeft `true` zolang de ploeg dat nog bekijkt. */
export function stapWater(
  s: Spel,
  i: Incident,
  z: Zaak,
  m: Melding,
  sinds: number | undefined,
  /** wie er is of nog komt */ komt: Vast[],
): boolean {
  const fase = z.groot?.fase ?? 0,
    wil = waterNodig(m, fase),
    // Alleen de brandweer weet hoeveel water er is. Tot die er is, vraagt niemand erom.
    eerste = s.eenheden.find((e) => e.incident === i.id && e.status === 'TP' && liters(vast(e.id)) > 0);
  if (!wil || !eerste || sinds === undefined || (z.water && z.water.fase >= fase)) return false;
  if (s.tijd - Math.max(sinds, z.laterGemeld ?? 0, z.groot?.op ?? 0) < KIJKT) return true;
  z.water = { fase, wil };
  const n = waterWagens(m, fase),
    er = literSom(aanwezigen(s, z));
  if (!n) return false;
  // Met genoeg water in de andere voertuigen lukt het ook.
  if (literSom(komt.filter((x) => x.rol !== 'WT')) >= wil) return false;
  const al = nodigNu(z).some((x) => x.rol.includes('WT') && x.n >= n);
  if (!kanRol(['WT'])) {
    if (er < wil)
      praat(s, eerste, `Wij hebben ${liter(er)} water en er is ${liter(wil)} nodig. Het blussen gaat langer duren.`, {
        incident: i.id,
      });
    return false;
  }
  if (al) return false;
  z.extra.push({ rol: ['WT'], n });
  i.compleet = i.klaarOp = undefined;
  const mist = tekort(
    nodigNu(z).filter((x) => x.rol.includes('WT')),
    komt.flatMap(rollenVan),
  );
  if (!mist.length) {
    // Er komt wel watertransport, maar met deze uitvoering is het nog te weinig.
    const straks = literSom(komt);
    if (straks < wil && komt.some((x) => x.rol === 'WT' && x.type))
      praat(
        s,
        eerste,
        `Met wat er komt hebben wij ${liter(straks)} water en er is ${liter(wil)} nodig. Stuur meer water, anders duurt het blussen langer.`,
        {
          incident: i.id,
        },
      );
    return false;
  }
  noteer(s, i, 'SYS', `Er is ${liter(wil)} water nodig`);
  praat(
    s,
    eerste,
    `Wij hebben hier ${liter(er)} water en er is ${liter(wil)} nodig. Graag ${n > 1 ? `${n} watertankwagens` : 'een watertankwagen'}.`,
    { vraag: true, urgent: true, incident: i.id, rol: ['WT'] },
  );
  i.laatsteVraag = s.tijd;
  return false;
}
