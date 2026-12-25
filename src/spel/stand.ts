import { eenheid, wachtOp, type Incident, type Spel } from './sim';
import { soort } from './meldingen';

/**
 * Eén kleur per incident, zodat je meteen ziet waar je iets moet doen.
 * Rood: er is nog niemand gestuurd, of een alarmering mislukte. Oranje: wacht op een eenheid. Geel: onderweg. Blauw: hulp ter plaatse of ermee weg. Klaar: kan dicht.
 */
export type Standkleur = 'rood' | 'oranje' | 'geel' | 'blauw' | 'klaar';
export const VOLGORDE: Standkleur[] = ['rood', 'oranje', 'geel', 'blauw', 'klaar'];
export function standkleur(s: Spel, i: Incident): Standkleur {
  if (i.status === 'afgehandeld') return 'klaar';
  const e = i.eenheden.map((k) => eenheid(s, k));
  if (e.some((k) => k.mislukt)) return 'rood';
  if (e.length)
    return e.some((k) => ['TP', 'NZ', 'AZ', 'VV', 'OV'].includes(k.status))
      ? 'blauw'
      : e.some((k) => k.status === 'AR')
        ? 'geel'
        : 'oranje';
  if (i.ingezet.length || i.rit?.op !== undefined || wachtOp(s, i).length) return 'oranje';
  const buiten = i.soort && soort(i.soort).bel ? Object.values(s.zaken[i.zaak]?.extern ?? {}) : [];
  return buiten.some((q) => q?.er !== undefined)
    ? 'blauw'
    : buiten.some((q) => q?.gebeld !== undefined)
      ? 'geel'
      : 'rood';
}
/** Open incidenten, met bovenaan wat het eerst aandacht nodig heeft. */
export const opKleur = (s: Spel): { i: Incident; kleur: Standkleur }[] =>
  s.incidenten
    .filter((i) => i.status !== 'gesloten')
    .map((i) => ({ i, kleur: standkleur(s, i) }))
    .sort(
      (a, b) =>
        VOLGORDE.indexOf(a.kleur) - VOLGORDE.indexOf(b.kleur) ||
        (a.i.prio ?? 9) - (b.i.prio ?? 9) ||
        a.i.gemaakt - b.i.gemaakt,
    );
