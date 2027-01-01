import { kiesCel } from './vervoer';
import { kanHeen } from '../vak';
/** Wat de speler doet. Een incident: gegevens, eenheden kiezen, alarmeren, opschalen en sluiten. */
import { rondAf } from './afrond';
import { leidOm } from './omleid';
import { burgerhulp, doorrijden, gripOp, schaalOp, staak, verzamel, waarschuw } from '../bijzonder';
import { doeDrone } from '../drone';
import { vast } from '../eenheden';
import { groepVan } from '../groep';
import { plek, plekNaam } from '../gebied';
import { adresTekst } from '../meldingen';
import { RIJWIJZE, type Routes } from '../route';
import { alarmeer, run, wissel, zetHierna } from './alarm';
import { eenheid, noteer, takenVan, vlootVoor, wieNr } from './basis';
import { beoordeel } from './cijfer';
import { kanMee, magHeen, voorstel, voorstelBij } from './kiezen';
import { maakZelf } from './gesprek';
import { kanTerug, noteerTerug } from './meevaller';
import { roep, zend } from './porto';
import { anderePrio, los, vertrek } from './rijden';
import { planVervolg } from './rooster';
import { voegSamen } from './samenvoegen';
import type { Actie, Spel } from './types';

/** Geeft `false` als deze actie hier niet hoort. */
export function doeIncident(s: Spel, a: Actie, r: Routes, wie: string): boolean {
  const i = 'incident' in a ? s.incidenten.find((x) => x.id === a.incident) : undefined;
  const nr = wieNr(wie);
  switch (a.d) {
    case 'kies':
      if (i) s.actief[wie] = i.id;
      break;
    case 'nieuw':
      if (!s.les) maakZelf(s, a.veld, wie);
      break;
    case 'form': {
      if (!i || i.status === 'gesloten') break;
      const oud = i.plek,
        oudPrio = i.prio,
        oudNaar = i.rit?.naar;
      // Bij vervoer dat je zelf regelt, liggen het adres en de bestemming vast.
      const { plek: _plek, nr: _nr, rit: _rit, soort: _soort, ...rest } = a.veld;
      Object.assign(i, s.zaken[i.zaak].vervoer ? rest : a.veld);
      if (a.veld.plek && s.zaken[i.zaak].zelf) s.zaken[i.zaak].waar = { plek: a.veld.plek, naam: '' };
      if (s.zaken[i.zaak].vervolg && a.veld.rit?.naar && a.veld.rit.naar !== oudNaar) {
        const n = a.veld.rit.naar;
        for (const e of i.eenheden.map((x) => eenheid(s, x)))
          if (e.status === 'VV') {
            vertrek(s, r, e, n, i.prio ?? 2);
            roep(s, e, wie, `Breng de verdachte naar ${plekNaam(n)}.`);
            zend(s, e, { tekst: `Begrepen, ${plekNaam(n)}.`, af: true }, 3);
            noteer(s, i, nr, `Andere bestemming: ${plekNaam(n)}`);
          } else if (e.wacht) {
            // Hij staat voor een vol bureau. Is het andere ook vol, dan blijft hij hier wachten.
            i.rit = { ...i.rit, naar: e.plek };
            kiesCel(s, r, { d: 'arrestant', eenheid: e.id, naar: n }, wie);
          }
      }
      if (a.veld.plek && oud && oud !== a.veld.plek) {
        noteer(s, i, nr, `Adres gewijzigd in ${adresTekst(a.veld.plek, i.nr)}, ${plek(a.veld.plek).plaats}`);
        for (const e of i.eenheden.map((x) => eenheid(s, x)))
          if (e.status === 'AR' || e.status === 'TP') {
            delete i.terplaatse[e.id];
            if (!kanHeen(vast(e.id), a.veld.plek)) {
              noteer(s, i, 'SYS', `${e.id} kan daar niet komen en gaat terug`);
              los(s, r, i, e);
              continue;
            }
            e.status = 'AR';
            vertrek(s, r, e, a.veld.plek, i.prio ?? 2);
          }
      }
      if (a.veld.prio && a.veld.prio !== oudPrio) {
        const l = i.eenheden.filter((x) => {
          const e = eenheid(s, x);
          return (e.status === 'AR' || e.status === 'VV') && anderePrio(s, r, e, a.veld.prio!);
        });
        if (l.length)
          noteer(s, i, nr, `Prioriteit ${a.veld.prio}. ${l.join(', ')}: ${RIJWIJZE[a.veld.prio].toLowerCase()}`);
      }
      break;
    }
    case 'gevaar':
      if (i)
        i.gevaren = i.gevaren.includes(a.wat)
          ? i.gevaren.filter((x) => x !== a.wat)
          : [...i.gevaren, a.wat.slice(0, 12)];
      break;
    case 'notitie':
      if (i && a.tekst.trim()) noteer(s, i, nr, a.tekst.trim().slice(0, 200));
      break;
    case 'keuze':
      if (i && i.status === 'open')
        i.keuze = i.keuze.includes(a.eenheid)
          ? i.keuze.filter((x) => x !== a.eenheid)
          : kanMee(s, eenheid(s, a.eenheid), i.plek) && magHeen(s, i, eenheid(s, a.eenheid))
            ? [...i.keuze, a.eenheid]
            : i.keuze;
      break;
    case 'voorstel':
      if (i) {
        s.actief[wie] = i.id;
        const t = takenVan(s, wie),
          mijn = (x: string): boolean => t.includes(groepVan(vast(x)));
        const vraagt = a.bericht ? s.porto.find((p) => p.id === a.bericht && p.incident === i.id) : undefined;
        i.keuze = vraagt?.hulp
          ? voorstelBij(vlootVoor(s, wie), i, vraagt, mijn, r)
          : a.rol
            ? [...new Set([...i.keuze, ...voorstel(vlootVoor(s, wie), i, r, a.rol)])]
            : [...i.keuze.filter((x) => !mijn(x)), ...voorstel(vlootVoor(s, wie), i, r).filter(mijn)];
      }
      break;
    case 'leeg':
      if (i) i.keuze = [];
      break;
    case 'alarmeer':
      alarmeer(s, r, i, wie);
      break;
    case 'hierna':
      zetHierna(
        s,
        i,
        s.eenheden.find((x) => x.id === a.eenheid),
        wie,
      );
      break;
    case 'omleid':
      leidOm(s, r, i, a.eenheid, wie);
      break;
    case 'wissel':
      wissel(s, r, i, wie);
      break;
    case 'mee':
      if (i?.status === 'open') {
        const l = kanTerug(s, s.zaken[i.zaak]);
        if (!l.length) break;
        noteerTerug(s, i, nr, l);
        for (const x of l) {
          const e = eenheid(s, x);
          los(
            s,
            r,
            s.incidenten.find((q) => q.id === e.incident)!,
            e,
          );
        }
      }
      break;
    case 'opnieuw': {
      const t = i?.taken.findLast((x) => x.eenheid === a.eenheid && !x.weg);
      if (i && t && t.runs[t.runs.length - 1].uit === 'mis') {
        run(s, t, wie, 'hand', true);
        eenheid(s, a.eenheid).mislukt = undefined;
      }
      break;
    }
    case 'terugroep':
      if (i) {
        const e = eenheid(s, a.eenheid);
        if (e.incident === i.id && ['AL', 'AR', 'UG', 'AV', 'TP'].includes(e.status)) {
          if (e.status === 'AV') e.plek = s.jachten?.find((j) => j.incident === i.id)?.van ?? e.plek;
          noteer(s, i, nr, `${e.id} teruggeroepen`);
          los(s, r, i, e);
        }
      }
      break;
    case 'sluit':
      if (
        i?.status === 'open' &&
        (a.premiumSluiten === false || (a.premiumSluiten !== true && s.grens?.nietVroegSluiten))
      )
        break;
      if (i && i.status !== 'gesloten') {
        for (const e of i.eenheden.map((x) => eenheid(s, x)))
          if (['AL', 'AR', 'UG', 'AV', 'TP'].includes(e.status)) los(s, r, i, e);
        i.status = 'gesloten';
        i.gesloten = s.tijd;
        i.keuze = [];
        noteer(s, i, 'SYS', 'Incident gesloten');
        for (const p of s.porto) if (p.incident === i.id && p.vraag && p.antwoord === undefined) p.antwoord = s.tijd;
        if (!s.incidenten.some((x) => x.zaak === i.zaak && x.status !== 'gesloten')) {
          beoordeel(s, i.zaak);
          planVervolg(s, i.zaak);
        }
        for (const k of Object.keys(s.actief))
          if (s.actief[k] === i.id) s.actief[k] = s.incidenten.find((x) => x.status !== 'gesloten')?.id;
      }
      break;
    case 'afrond':
      if (i && a.mag !== false) rondAf(s, i);
      break;
    case 'samen': {
      const j = s.incidenten.find((x) => x.id === a.met);
      if (i && j) voegSamen(s, r, i, j, wie);
      break;
    }
    case 'schaal':
      if (i) schaalOp(s, r, i, Math.round(a.x), wie);
      break;
    case 'grip':
      if (i) gripOp(s, i, Math.round(a.x), wie);
      break;
    case 'waarschuw':
      if (i) waarschuw(s, i, a.soort === 'nl' ? 'nl' : 'burgernet', wie);
      break;
    case 'aed':
      if (i) burgerhulp(s, i, wie);
      break;
    case 'drone':
      if (i) doeDrone(s, i, a.wat, a.x, wie);
      break;
    case 'ugs':
      if (i) {
        if (a.aan) verzamel(s, r, i, wie);
        else doorrijden(s, r, i, wie);
      }
      break;
    case 'staak':
      if (i) staak(s, r, i, wie);
      break;
    default:
      return false;
  }
  return true;
}
