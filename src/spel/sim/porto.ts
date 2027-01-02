/** Berichten over de porto, van en naar eenheden. */
import { type Eenheid, type Nodigrol, type Spraak, vast } from '../eenheden';
import { realismeRegels } from '../regels';
import { NOGNODIG, tekort } from './kiezen';
import { id, kans, logt, noteer, wieNr } from './basis';
import type { Porto, Spel } from './types';

/** Kan de speler hier nog op antwoorden? Alleen op het laatste bericht van die eenheid. */
export const magAntwoord = (x: Spel, p: Porto): boolean =>
  p.van === 'e' &&
  !p.vraag &&
  p.antwoord === undefined &&
  p.t <= x.tijd &&
  x.tijd - p.t < 900 &&
  !x.porto.some((q) => q.eenheid === p.eenheid && q.van === 'e' && q.t > p.t);

type Zeg = Partial<
  Pick<Spraak, 'vraag' | 'incident' | 'urgent' | 'pat' | 'soort' | 'x' | 'rol' | 'hulp' | 'extern'>
> & {
  /** een kort antwoord, waar je niets op hoeft te zeggen */ af?: boolean;
  /** een tussenbericht of een bericht over afstemming; het beheer kan die uitzetten */ over?: 'sitrep' | 'samen';
};

/** Een eenheid wil iets melden. Met spraakaanvragen wacht hij tot je hem oproept. */
export function praat(s: Spel, e: Eenheid, tekst: string, x: Zeg = {}): void {
  if (!x.vraag && !x.urgent) {
    const r = realismeRegels(),
      meldt = Math.min(s.opties.meldt, r.porto);
    if ((x.over === 'sitrep' && !r.sitrep) || (x.over === 'samen' && !r.samen)) return;
    if (meldt < 100 && kans(s) * 100 > meldt) return;
  }
  delete x.over;
  if (
    e.sa?.some(
      (q) =>
        q.tekst === tekst &&
        (q.incident ?? e.incident) === (x.incident ?? e.incident) &&
        q.urgent === !!x.urgent &&
        q.vraag === !!x.vraag,
    )
  )
    return;
  const q: Spraak = { t: s.tijd, urgent: false, vraag: false, ...x, incident: x.incident ?? e.incident, tekst };
  if (s.opties.spraak) {
    (e.sa ??= []).push(q);
    logt(s, e.id, x.urgent ? 'Spraakaanvraag, dringend' : 'Spraakaanvraag', { eenheid: e.id, incident: x.incident });
  } else zend(s, e, q);
}

/** Op een kanaal praat er maar één tegelijk, dus berichten wachten op elkaar. */
export function zend(s: Spel, e: Eenheid, q: Zeg & { tekst: string }, na = 0): void {
  const d = vast(e.id).dienst,
    t = s.opties.spraak || na ? Math.max(s.tijd + na, s.kanaal[d]) : s.tijd;
  s.kanaal[d] = t + 2.5;
  s.straks.push({
    eenheid: e.id,
    van: 'e',
    t,
    tekst: q.tekst,
    vraag: !!q.vraag,
    ...(q.urgent ? { urgent: true } : {}),
    incident: q.incident ?? e.incident,
    pat: q.pat,
    soort: q.soort,
    ...(q.x ? { x: q.x } : {}),
    rol: q.rol,
    ...(q.hulp ? { hulp: q.hulp } : {}),
    extern: q.extern,
    ...(q.af ? { antwoord: t } : {}),
  });
}

export const roep = (s: Spel, e: Eenheid, wie: string, tekst: string): void => {
  s.porto.push({
    id: id(s, 'p'),
    eenheid: e.id,
    dienst: vast(e.id).dienst,
    van: 'm',
    door: wie,
    t: s.tijd,
    tekst,
    vraag: false,
    incident: e.incident,
  });
  logt(s, wieNr(wie), `${e.id}: ${tekst}`, { eenheid: e.id, incident: e.incident });
};

export function bezorg(s: Spel): void {
  const klaar = s.straks.filter((p) => p.t <= s.tijd).sort((a, b) => a.t - b.t);
  if (!klaar.length) return;
  s.straks = s.straks.filter((p) => p.t > s.tijd);
  for (const p of klaar) {
    // Vraagt een eenheid opnieuw om hulp, dan vervalt de vorige vraag als alles daaruit er weer in staat.
    if (p.hulp?.length)
      for (const q of s.porto)
        if (q.incident === p.incident && q.vraag && q.antwoord === undefined && q.tekst.startsWith(NOGNODIG))
          if (
            !tekort(
              q.hulp ?? [],
              p.hulp.flatMap((x) => Array<Nodigrol>(x.n).fill(x.rol[0])),
            ).length
          )
            q.antwoord = s.tijd;
    s.porto.push({ ...p, id: id(s, 'p'), dienst: vast(p.eenheid).dienst });
    const i = s.incidenten.find((x) => x.id === p.incident);
    if (i) noteer(s, i, p.eenheid, p.tekst);
    else logt(s, p.eenheid, p.tekst, { eenheid: p.eenheid });
  }
  if (s.porto.length > 90) s.porto.splice(0, s.porto.length - 90);
}
