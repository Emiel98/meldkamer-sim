import { metEn } from '../nodig';
import { vaart } from '../uitvoering';
/** Vragen en opdrachten aan een eenheid, en wat die dan kan weten. */
import { watErWas } from '../afloop';
import { rollenVan } from '../meenemen';
import { vanAgenda } from './agenda';
import { type Eenheid, STATUS, vast, vliegt, nodigVraag } from '../eenheden';
import { plek, plekNaam } from '../gebied';
import { isAf } from '../instantie';
import { feitVan } from '../lastig';
import { adresTekst, melding, soort, vul } from '../meldingen';
import { wieIs } from '../persoon';
import type { Routes } from '../route';
import { AFD, EXTERN, externBij } from '../zorg';
import { eenheid, logt, minuten, noteer, wieNr, zaakVan } from './basis';
import { aanwezig, aanwezigen, goedePlek, nodigNu, tekort, vrij } from './kiezen';
import { helpRest, patCode, patienten, ziekenhuisKeuzes } from './patient';
import { roep, zend } from './porto';
import { buiten, los, naarHuis, over } from './rijden';
import { rust } from './rooster';
import { klaar } from './stap';
import type { Incident, Opdracht, Spel } from './types';
import { eersteVan, zelfDicht } from './verdachte';

/** Hoe lang ze hier nog bezig zijn, ook met iemand die niet mee hoeft. */
const nogTijd = (s: Spel, e: Eenheid, i: Incident): string =>
  minuten(
    Math.max(1, Math.round(Math.max(i.klaarOp! - s.tijd, helpRest(s, s.zaken[i.zaak], !!e.hierna?.length)) / 60)),
  );
/** Eigen tekst aan een eenheid die op een vaste vraag lijkt, krijgt meteen antwoord. */
export function herkenPorto(t: string): Opdracht | undefined {
  const s = t.toLowerCase();
  return isAf(t)
    ? 'omkeren'
    : /waar (zijn|zitten|staan|blijven) (jullie|je)|hoe ver|aanrijtijd|hoe lang.*(er|ter plaatse)/.test(s)
      ? 'positie'
      : /hoe lang|wanneer.*(klaar|vrij)|bijna klaar/.test(s)
        ? 'duurt'
        : /wat (zie|zien|tref|treffen)|wat is er (aan de hand|gebeurd)/.test(s)
          ? 'zien'
          : /gewond|slachtoffer|patiënten|letsel/.test(s) && /\?|hoeveel|zijn er/.test(s)
            ? 'gewonden'
            : /hulp nodig|iets nodig|versterking|assistentie|redden jullie/.test(s)
              ? 'nodig'
              : /pati[eë]ntcode/.test(s)
                ? 'code'
                : /verdachte|dader|aangehouden/.test(s) && /\?|hebben|is er/.test(s)
                  ? 'verdachte'
                  : /veilig/.test(s)
                    ? 'veilig'
                    : /voorzichtig|pas op|let op|kijk uit/.test(s)
                      ? 'voorzichtig'
                      : /hoe (is|gaat|staat|loopt)|alles goed|status/.test(s)
                        ? 'sitrep'
                        : undefined;
}

/** Wat een melder jou vertelde over dit incident. */
export const verteld = (s: Spel, i: Incident): string[] => {
  const { z, m, w } = zaakVan(s, i.zaak),
    feit = feitVan(z, m),
    v = new Set(s.gesprekken.filter((x) => x.zaak === i.zaak && !x.extern).flatMap((x) => x.gevraagd));
  return [...v].flatMap((k) =>
    feit[k] && !['naam', 'tel', 'waarheen', 'hoelaat'].includes(k) ? [vul(feit[k], w)] : [],
  );
};

/** Alles wat een eenheid op dit moment kan weten. Hiermee antwoorden ze op een eigen vraag. */
export function weet(s: Spel, e: Eenheid): string[] {
  const v = vast(e.id),
    i = s.incidenten.find((x) => x.id === e.incident),
    uit = [`Jullie zijn ${e.id}, ${v.naam}. Status: ${STATUS[e.status].naam.toLowerCase()}.`];
  if (e.rit) uit.push(`Jullie rijden naar ${plekNaam(e.rit.naar)} en zijn er over ${minuten(over(s, e))}.`);
  if (!i) return [...uit, 'Jullie hebben nu geen incident.'];
  const { z, m, w } = zaakVan(s, i.zaak);
  uit.push(
    `Incident: ${i.soort ? soort(i.soort).naam : 'nog onbekend'}${i.plek ? `, ${adresTekst(i.plek, i.nr)} in ${plek(i.plek).plaats}` : ''}.`,
  );
  if (z.boef?.wie) uit.push(`Verdachte: ${z.boef.wie}.`);
  if (e.status !== 'TP')
    return [
      ...uit,
      ...verteld(s, i)
        .slice(0, 6)
        .map((t) => `Van de melder: ${t}.`),
    ];
  if (m.geen || !goedePlek(i, w))
    return [...uit, 'Jullie zien hier niets bijzonders. Er is geen hulp nodig op deze plek.'];
  const mist = tekort(nodigNu(z), aanwezig(s, z));
  return [
    ...uit,
    z.vond ? 'De gezochte persoon is van boven gezien.' : watErWas(eersteVan(m, z.hoe), aanwezigen(s, z)),
    ...Object.values(m.feit)
      .slice(0, 8)
      .map((t) => `${vul(t, w)}.`),
    mist.length ? `Jullie missen nog ${metEn(mist.map((x) => nodigVraag(x.rol[0])))}.` : 'Er zijn genoeg eenheden.',
    ...patienten(s, z.id)
      .filter((p) => p.bekend !== undefined)
      .map((p) => `Patiënt: ${p.wat.toLowerCase()}, ${p.oud} jaar.`),
    ...(i.klaarOp ? [`Jullie zijn over ongeveer ${nogTijd(s, e, i)} klaar.`] : []),
  ].filter(Boolean);
}

export function opdracht(s: Spel, r: Routes, e: Eenheid | undefined, wat: Opdracht, wie: string, eigen?: string): void {
  if (!e) return;
  const v = vast(e.id),
    gaat = vliegt(v) ? 'vliegen' : vaart(v) ? 'varen' : 'rijden',
    i = s.incidenten.find((x) => x.id === e.incident),
    p = s.patienten.find((x) => x.id === e.pat);
  const zeg = (t: string, af = false) => zend(s, e, { tekst: t, af }, 3),
    roepOp = (t: string) => roep(s, e, wie, eigen ?? t),
    boef = i ? s.zaken[i.zaak].boef : undefined,
    hier = e.status === 'TP' && i ? zaakVan(s, i.zaak) : undefined,
    echt = hier && i && !hier.m.geen && goedePlek(i, hier.w) ? hier : undefined;
  if (wat === 'terugzet') {
    if (i) i.eenheden = i.eenheden.filter((x) => x !== e.id);
    if (i && (e.status === 'VV' || e.status === 'OV')) {
      if (s.zaken[i.zaak].vervolg) zelfDicht(s, r, i, 'Met de hand gesloten');
      else if (i.status === 'open') klaar(s, r, i, melding(s.zaken[i.zaak].m));
    }
    if (p && ['plaats', 'onderweg'].includes(p.status)) {
      if (p.status === 'onderweg') p.status = 'over';
      else p.eenheid = undefined;
    }
    vanAgenda(s, e.id);
    e.voorpost = undefined;
    naarHuis(s, r, e);
    logt(s, wieNr(wie), `${e.id} met de hand teruggezet`, { eenheid: e.id });
    return;
  }
  if (e.status === 'BD') {
    if (wat === 'in' && e.oefent) {
      roep(s, e, wie, 'Zijn jullie weer inzetbaar?');
      zeg('Nee, wij zijn nog aan het oefenen.');
    } else if (wat === 'in' && e.stuk) {
      roep(s, e, wie, 'Zijn jullie weer inzetbaar?');
      zeg(`Nee, onze wagen staat nog in de garage. Nog ${minuten(Math.max(1, Math.round((e.stuk - s.tijd) / 60)))}.`);
    } else if (wat === 'in') {
      e.status = rust(v);
      e.plek = v.thuis;
      roep(s, e, wie, 'Kunnen jullie eerder beginnen?');
      zeg('Wij zijn in dienst.');
    }
    return;
  }
  switch (wat) {
    case 'zien':
      roepOp('Wat zien jullie daar?');
      zeg(
        !hier
          ? e.rit && i
            ? `Wij zijn er nog niet. Nog ${minuten(over(s, e))}.`
            : 'Wij staan nu nergens bij.'
          : !echt
            ? 'Wij zien hier niets bijzonders.'
            : [echt.m.eerste, echt.m.feit.gebeurd && `${vul(echt.m.feit.gebeurd, echt.w)}.`].filter(Boolean).join(' '),
      );
      break;
    case 'gewonden': {
      roepOp('Zijn er gewonden?');
      const l = echt ? patienten(s, echt.z.id) : [];
      zeg(
        !hier
          ? 'Dat weten wij nog niet, wij zijn er nog niet.'
          : !l.length
            ? 'Nee, wij zien geen gewonden.'
            : `Ja, ${l.length === 1 ? 'één' : l.length}. ${l.map((x) => `${wieIs(x)} van ongeveer ${x.oud}, ${x.wat[0].toLowerCase()}${x.wat.slice(1)}`).join('. ')}.`,
      );
      break;
    }
    case 'nodig': {
      roepOp('Hebben jullie nog hulp nodig?');
      if (!echt) {
        zeg(
          hier
            ? 'Nee, hier is niets te doen.'
            : i
              ? 'Dat kunnen wij pas zeggen als wij er zijn.'
              : 'Nee, wij zijn vrij.',
        );
        break;
      }
      const mist = tekort(nodigNu(echt.z), aanwezig(s, echt.z)),
        komt = i!.eenheden.filter((x) => eenheid(s, x).status !== 'TP').flatMap((x) => rollenVan(vast(x))),
        nog = tekort(mist, komt),
        ext = externBij(echt.m).filter((x) => echt.z.extern[x]?.gebeld === undefined && !echt.z.extern[x]?.op);
      zeg(
        nog.length
          ? `Ja, graag nog ${metEn(nog.map((x) => nodigVraag(x.rol[0])))}.`
          : ext.length
            ? `Ja, kun je ${EXTERN[ext[0]].bel} bellen?`
            : mist.length
              ? 'Wij wachten op wie er al onderweg is.'
              : 'Nee, wij redden het zo.',
      );
      break;
    }
    case 'duurt':
      roepOp('Hoe lang hebben jullie nog nodig?');
      zeg(
        e.status === 'OV' || e.status === 'AZ'
          ? `Nog ${minuten(Math.max(1, Math.round(((e.tot ?? s.tijd) - s.tijd) / 60)))}, dan zijn wij vrij.`
          : e.rit && i
            ? `Wij ${gaat} nog ${minuten(over(s, e))}.`
            : echt && i?.klaarOp
              ? `Ongeveer ${nogTijd(s, e, i)}.`
              : echt
                ? 'Dat is nog niet te zeggen.'
                : 'Wij zijn vrij.',
      );
      break;
    case 'veilig': {
      roepOp('Is het veilig bij jullie?');
      const f = echt?.m.feit;
      zeg(
        !hier
          ? 'Dat weten wij nog niet.'
          : !f
            ? 'Ja, hier is niets aan de hand.'
            : f.wapens
              ? `Wij hebben het onder controle. Let op: ${vul(f.wapens, echt!.w).toLowerCase()}.`
              : f.gas
                ? `Wij houden afstand. ${vul(f.gas, echt!.w)}.`
                : f.rijbaan
                  ? `Het verkeer is een risico. ${vul(f.rijbaan, echt!.w)}.`
                  : 'Ja, de situatie is veilig.',
      );
      break;
    }
    case 'verdachte':
      roepOp('Is er een verdachte?');
      zeg(
        boef?.weg !== undefined && (e.status === 'VV' || e.status === 'OV')
          ? `Ja, bij ons in de auto. ${boef.wie ? `${boef.wie}.` : 'Hij is rustig.'}`
          : echt?.m.verdacht
            ? `Ja. ${echt.m.verdacht.wie}. Wij nemen hem straks mee.`
            : echt?.m.feit.dader
              ? `${vul(echt.m.feit.dader, echt.w)}.`
              : hier
                ? 'Nee, wij hebben hier geen verdachte.'
                : 'Daar weten wij nog niets van.',
      );
      break;
    case 'omkeren':
      roepOp('Jullie hoeven niet meer te komen.');
      if (i && ['AL', 'AR', 'UG', 'AV', 'TP'].includes(e.status)) {
        zeg(e.status === 'TP' ? 'Begrepen, wij gaan hier weg.' : 'Begrepen, wij draaien om.', true);
        noteer(s, i, wieNr(wie), `${e.id} teruggeroepen`);
        los(s, r, i, e);
      } else
        zeg(
          e.status === 'VV' || e.status === 'OV'
            ? 'De verdachte zit al bij ons. Wij brengen hem eerst weg.'
            : e.status === 'NZ' || e.status === 'AZ'
              ? 'Wij hebben een patiënt bij ons. Wij maken dit eerst af.'
              : 'Begrepen, wij blijven vrij.',
          true,
        );
      break;
    case 'voorzichtig':
      roepOp('Wees voorzichtig, het kan gevaarlijk zijn.');
      zeg('Begrepen, wij letten goed op.', true);
      break;
    case 'info': {
      const l = i ? verteld(s, i).slice(0, 4) : [];
      if (!i || !l.length) {
        roepOp('Ik heb nog geen extra informatie van de melder.');
        zeg('Begrepen, wij horen het graag.', true);
        break;
      }
      roepOp(`Van de melder: ${l.join('. ')}.`);
      i.gebrieft = true;
      zeg('Begrepen, daar hebben wij wat aan.', true);
      break;
    }
    case 'positie':
      roepOp('Waar zijn jullie nu?');
      zeg(
        e.status === 'TP'
          ? `Wij zijn ter plaatse, ${plek(e.plek).straat}.`
          : e.rit
            ? `Wij ${gaat} nog, over ${minuten(over(s, e))} zijn we bij ${plek(e.rit.naar).straat}.`
            : e.status === 'AL'
              ? 'Wij stappen nu in.'
              : `Wij staan bij ${plekNaam(e.plek)}.`,
      );
      break;
    case 'sitrep': {
      roepOp('Hoe is het bij jullie?');
      // Een statusvraag moet de actuele toestand beschrijven; openstaande berichten blijven apart beschikbaar.
      if (e.status === 'TP' && i) {
        const { z, m, w } = zaakVan(s, i.zaak);
        if (m.geen || !goedePlek(i, w)) {
          zeg('Wij zien hier nog steeds niets.');
          break;
        }
        const mist = tekort(nodigNu(z), aanwezig(s, z));
        zeg(
          p?.status === 'plaats'
            ? p.bekend === undefined
              ? 'Wij onderzoeken de patiënt nog.'
              : `Patiënt is ${p.kleur === 1 ? 'zwaargewond of ernstig ziek' : 'stabiel'}. Nog ${minuten(Math.max(1, Math.round(((p.klaar ?? s.tijd) - s.tijd) / 60)))}, dan kunnen wij rijden.`
            : mist.length
              ? `Wij wachten nog op ${metEn(mist.map((x) => nodigVraag(x.rol[0])))}.`
              : i.klaarOp
                ? `Alles onder controle. Nog ongeveer ${nogTijd(s, e, i)}.`
                : 'Wij zijn nog bezig.',
        );
      } else
        zeg(
          e.status === 'VV'
            ? `De verdachte is rustig. Over ${minuten(over(s, e))} zijn wij er.`
            : e.status === 'OV'
              ? 'Wij dragen de verdachte nu over.'
              : e.status === 'NZ'
                ? `De patiënt is stabiel. Over ${minuten(over(s, e))} zijn wij er.`
                : e.status === 'AZ'
                  ? 'Wij dragen de patiënt nu over.'
                  : e.status === 'AV'
                    ? 'Wij zijn bezig met een achtervolging.'
                    : e.status === 'UG'
                      ? 'Wij zijn bezig met uitrukken.'
                      : e.status === 'AR'
                        ? `Nog onderweg, ongeveer ${minuten(over(s, e))}.`
                        : e.status === 'AL'
                          ? 'Wij stappen nu in.'
                          : e.rit
                            ? `Wij ${gaat} naar ${plekNaam(e.rit.naar)}. Nog ongeveer ${minuten(over(s, e))}.`
                            : 'Rustig hier, wij zijn vrij.',
        );
      break;
    }
    case 'code':
      roepOp('Mag ik jullie patiëntcode?');
      if (!p) zeg('Wij hebben geen patiënt.');
      else if (p.bekend === undefined) zeg('Nog niet, wij zijn net begonnen.');
      else {
        p.gemeld ??= s.tijd;
        const k = ziekenhuisKeuzes(s, p)[0];
        zeg(`Dat is ${patCode(p)}, voor de ${AFD[p.afd].toLowerCase()}. Het liefst naar ${plekNaam(k.plek.id)}.`);
      }
      break;
    case 'arts': {
      roep(s, e, wie, 'Is de arts vrij voor een volgende melding?');
      if (v.rol !== 'MMT') {
        zeg('Wij hebben geen arts bij ons.');
        break;
      }
      zeg(
        vrij(e)
          ? 'De arts is vrij.'
          : e.status === 'AZ'
            ? 'Over een paar minuten is de arts vrij.'
            : p && s.zaad % 3
              ? 'De arts blijft bij de patiënt tot het ziekenhuis.'
              : 'Ja, de ambulance redt het alleen. Geef maar een volgrit.',
      );
      break;
    }
    case 'volgrit':
      roep(s, e, wie, 'Er wacht een volgende melding op jullie.');
      if (e.status === 'NZ' && v.rol === 'MMT' && !(s.zaad % 3)) {
        zeg('Begrepen, wij zijn nu vrij.');
        naarHuis(s, r, e);
      } else if (['NZ', 'AZ', 'TP', 'VV', 'OV'].includes(e.status)) {
        e.volgrit = true;
        if ((e.status === 'AZ' || e.status === 'OV') && e.tot) e.tot = Math.min(e.tot, s.tijd + 100);
        zeg(
          e.wacht
            ? 'Wij staan nog te wachten. Zodra wij klaar zijn, rijden wij door.'
            : 'Begrepen, wij maken het kort.',
        );
      } else zeg('Wij zijn al vrij.');
      break;
    case 'post':
      if (!vrij(e)) break;
      roep(s, e, wie, 'Ga maar terug naar je post.');
      vanAgenda(s, e.id);
      e.voorpost = undefined;
      naarHuis(s, r, e);
      zeg(`Begrepen, wij ${gaat} terug.`);
      break;
    case 'uit':
      if (!vrij(e) || e.incident || e.rit) break;
      roep(s, e, wie, 'Jullie mogen uit dienst.');
      buiten(s, e);
      break;
    case 'in':
      break;
  }
}
