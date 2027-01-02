import { brengPatient, haalArrestanten, kiesCel } from './vervoer';
import { kanHeen } from '../vak';
/** Wat de speler doet. Eenheden, patiënten en de porto. */
import { SURVROLLEN } from '../bijzonder';
import { vast, type Vast } from '../eenheden';
import { gebruik } from '../kamer';
import { plus } from '../regels';
import { bakNaam, isBak, UITVOERING } from '../uitvoering';
import { plek, plekNaam } from '../gebied';
import { lesAf } from '../les';
import { type Routes } from '../route';
import { eenheid, logt, stuurt, wieNr } from './basis';
import { kanBak, vrij } from './kiezen';
import { herkenPorto, opdracht } from './opdracht';
import { bestemming } from './patient';
import { roep, zend } from './porto';
import { buiten, naarHuis } from './rijden';
import { agendaOpen, deelIn, planVoorstel, vanAgenda } from './agenda';
import { haltes, keurRondes } from '../ronde';
import type { Actie, Spel } from './types';

/** Geeft `false` als deze actie hier niet hoort. */
export function doeEenheid(s: Spel, a: Actie, r: Routes, wie: string): boolean {
  const nr = wieNr(wie);
  switch (a.d) {
    case 'kom': {
      const e = eenheid(s, a.eenheid),
        q =
          e?.sa?.find(
            (x) => x.urgent && (!x.incident || x.incident === e.incident || (e.status === 'BD' && x.vraag)),
          ) ?? e?.sa?.find((x) => !x.incident || x.incident === e.incident);
      if (e?.sa) {
        e.sa = e.sa.filter(
          (x) => !x.incident || x.incident === e.incident || (e.status === 'BD' && x.urgent && x.vraag),
        );
        if (!e.sa.length) e.sa = undefined;
      }
      if (!q) break;
      e.sa = e.sa!.filter((x) => x !== q);
      if (!e.sa.length) e.sa = undefined;
      roep(s, e, wie, `${e.id}, zegt u het maar.`);
      zend(s, e, q, 2);
      // Heeft hij nog meer te zeggen over deze melding, dan doet hij dat in één keer. Na een vraag wacht hij op antwoord.
      for (let v = q; !v.vraag && e.sa;) {
        const n = e.sa.find((x) => (x.incident ?? e.incident) === (v.incident ?? e.incident));
        if (!n) break;
        e.sa = e.sa.filter((x) => x !== n);
        if (!e.sa.length) e.sa = undefined;
        zend(s, e, n, 2);
        v = n;
      }
      lesAf(s, 'kom');
      break;
    }
    case 'porto': {
      const p = s.porto.find((x) => x.id === a.id);
      if (!p || p.van !== 'e' || p.antwoord !== undefined || p.t > s.tijd) break;
      p.antwoord = s.tijd;
      lesAf(s, 'begrepen');
      const e = eenheid(s, p.eenheid);
      for (const q of s.porto)
        if (q.eenheid === p.eenheid && q.van === 'e' && !q.vraag && q.t <= p.t && q.incident === p.incident)
          q.antwoord ??= s.tijd;
      roep(
        s,
        e,
        wie,
        p.soort === 'uitmelden'
          ? 'Akkoord, tot de volgende keer.'
          : p.soort === 'cel' || p.soort === 'bed'
            ? 'Wacht daar maar tot er plek is.'
            : p.soort === 'jacht'
              ? 'Ga door met de achtervolging, maar wees voorzichtig.'
              : a.zeg === 'goed'
                ? 'Begrepen. Goed gedaan.'
                : a.zeg === 'hoogte'
                  ? 'Begrepen, houd mij op de hoogte.'
                  : 'Begrepen.',
      );
      if (a.zeg === 'hoogte') zend(s, e, { tekst: 'Doen wij.', af: true }, 3);
      if (p.soort === 'uitmelden' && vrij(e) && !e.incident && !e.rit) buiten(s, e);
      break;
    }
    case 'opdracht':
      opdracht(s, r, eenheid(s, a.eenheid), a.wat, wie);
      break;
    case 'vrijuit': {
      const e = eenheid(s, a.eenheid),
        t = a.tekst.trim().slice(0, 160);
      if (!e || !t || e.status === 'BD') break;
      const v = herkenPorto(t);
      if (v) {
        opdracht(s, r, e, v, wie, t);
        break;
      }
      roep(s, e, wie, t);
      s.porto[s.porto.length - 1].open = true;
      break;
    }
    case 'voorpost': {
      const e = eenheid(s, a.eenheid);
      if (!e || !vrij(e) || !kanHeen(vast(e.id), a.plek)) break;
      vanAgenda(s, e.id);
      const thuis = vast(e.id).thuis === a.plek;
      e.voorpost = thuis ? undefined : a.plek;
      roep(s, e, wie, thuis ? 'Ga maar terug naar je post.' : `Rijd naar voorpost ${plekNaam(a.plek)}.`);
      naarHuis(s, r, e);
      zend(s, e, { tekst: 'Wij gaan die kant op.', af: true }, 3);
      break;
    }
    case 'bak': {
      const e = eenheid(s, a.eenheid);
      if (!e || !s.kamer || !kanBak(s, e) || !isBak(a.bak)) break;
      const v = vast(e.id),
        oud = v.type ?? 'HA',
        p = plus();
      if (oud === a.bak || !v.bakken!.includes(a.bak)) break;
      const { extra, ...rest } = v,
        over = (extra ?? 0) + p[`${oud}Ploeg`] - p[`${a.bak}Ploeg`],
        nieuw: Vast = {
          ...rest,
          rol: UITVOERING[a.bak].rol,
          type: a.bak,
          naam: `${UITVOERING[a.bak].naam} ${plek(v.thuis).plaats}`,
          uitruk: Math.max(5, Math.round((v.uitruk * p[`${a.bak}Uitruk`]) / p[`${oud}Uitruk`])),
          ...(over > 0 ? { extra: over } : {}),
        };
      s.kamer = { ...s.kamer, eenheden: s.kamer.eenheden.map((x) => (x.id === v.id ? nieuw : x)) };
      gebruik(s.kamer);
      if (p.HASec) e.bakTijd = p.HASec;
      logt(s, e.id, `Zet een andere bak op: ${bakNaam(a.bak).toLowerCase()}`, { eenheid: e.id });
      break;
    }
    case 'arrestant':
      kiesCel(s, r, a, wie);
      break;
    case 'haal':
      haalArrestanten(s, r, a, wie);
      break;
    case 'breng':
      brengPatient(s, r, a, wie);
      break;
    case 'bestemming':
      bestemming(s, r, a, wie);
      break;
    case 'bedweg': {
      const b = s.bedden.find((x) => x.id === a.bed && x.pat);
      if (!b) break;
      s.bedden = s.bedden.filter((x) => x !== b);
      const p = s.patienten.find((x) => x.bed === b.id);
      if (p) p.bed = undefined;
      logt(s, nr, `Aanmelding ${b.naam} bij ${plekNaam(b.plek)} ingetrokken`);
      break;
    }
    case 'surveilleer': {
      const l = s.eenheden.filter(
          (x) =>
            (a.eenheid === 'po' ? stuurt(s, wie, x.id) : x.id === a.eenheid) &&
            SURVROLLEN.includes(vast(x.id).rol) &&
            x.status !== 'BD' &&
            (!!x.surv !== a.aan || (a.aan && x.ronde !== a.ronde)),
        ),
        e = l.find(vrij) ?? l[0],
        ronde = a.ronde ? s.rondes?.find((x) => x.id === a.ronde) : undefined;
      if (!e || (a.ronde && !(ronde && haltes(ronde).length))) break;
      for (const [n, x] of l.entries()) {
        x.surv = a.aan ? (a.eenheid === 'po' ? vast(x.id).thuis : (x.rit?.naar ?? x.plek)) : undefined;
        x.survOp = s.tijd + 4 + n * 7;
        x.ronde = a.aan ? ronde?.id : undefined;
        x.rondeNr = undefined;
        vanAgenda(s, x.id);
        if (a.aan) x.voorpost = undefined;
        else if (vrij(x) && x.plek !== vast(x.id).thuis) naarHuis(s, r, x);
      }
      const allen = l.length > 1;
      roep(
        s,
        e,
        wie,
        a.aan
          ? allen
            ? 'Aan alle politie: ga surveilleren.'
            : ronde
              ? `Rijd de route ${ronde.naam}.`
              : `Surveilleer rond ${plekNaam(e.surv!)}.`
          : `${allen ? 'Aan alle politie: s' : 'S'}top maar met surveilleren.`,
      );
      zend(
        s,
        e,
        {
          tekst: ronde
            ? 'Begrepen, wij rijden de route.'
            : a.aan
              ? 'Begrepen, wij rijden rondjes door de buurt.'
              : 'Begrepen, wij gaan terug naar de post.',
          af: true,
        },
        3,
      );
      break;
    }
    case 'agenda': {
      const g = agendaOpen(s).find((q) => q.id === a.id);
      if (g)
        for (const x of a.eenheid === undefined ? planVoorstel(s, g).filter((q) => stuurt(s, wie, q)) : [a.eenheid])
          deelIn(s, r, g.id, wie, x);
      break;
    }
    case 'rondes': {
      const l = keurRondes(a.lijst);
      if ('fout' in l) break;
      if (l.length) s.rondes = l;
      else delete s.rondes;
      break;
    }
    default:
      return false;
  }
  return true;
}
