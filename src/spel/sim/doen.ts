/** Wat de speler doet. */
import {
  bijstand,
  burgerhulp,
  doorrijden,
  gripOp,
  keurWeer,
  schaalOp,
  staak,
  SURVROLLEN,
  verzamel,
  waarschuw,
} from '../bijzonder';
import { doeDrone } from '../drone';
import { vast } from '../eenheden';
import { gebruikEigen, keurLijst, metLopend } from '../eigen';
import { keurEventNu } from '../event';
import { plek, plekNaam } from '../gebied';
import { gebruik, keurInzet } from '../kamer';
import { lesAf } from '../les';
import { adresTekst, MELDINGEN, vul, waarVan, WAREN } from '../meldingen';
import { keurSnel, snelVan } from '../nummers';
import { keurGrens } from '../premium';
import { RIJWIJZE, type Routes } from '../route';
import { keurTaken } from '../taken';
import { vraag } from '../vragen';
import { EXTERN } from '../zorg';
import { alarmeer, run, zetHierna } from './alarm';
import {
  eenheid,
  EERST,
  EINDELOOS,
  gesprekNu,
  groet,
  id,
  logt,
  looptAf,
  noteer,
  takenVan,
  VAART,
  wieNr,
  zaakVan,
} from './basis';
import { beller, gebied, nummerVan, zegt } from './bellers';
import { eigenTekst, geefInfo, nogOpen, vraagBuiten } from './buiten';
import { beoordeel } from './cijfer';
import { antwoordOp, bekend, belAf, feiten, nieuwIncident, ophangen } from './gesprek';
import { mag, voorstel, vrij } from './kiezen';
import { herkenPorto, opdracht } from './opdracht';
import { bestemming } from './patient';
import { roep, zend } from './porto';
import { anderePrio, buiten, los, naarHuis, vertrek } from './rijden';
import { heeftPlek, opnieuwPlannen, rust, verseWaar } from './rooster';
import { komtBinnen } from './stap';
import type { Actie, Gesprek, Spel } from './types';

export function doe(s: Spel, a: Actie, r: Routes, wie = EERST): void {
  if (s.afgelopen) return;
  const i = 'incident' in a ? s.incidenten.find((x) => x.id === a.incident) : undefined,
    g = gesprekNu(s, wie),
    nr = wieNr(wie);
  switch (a.d) {
    case 'erbij': {
      const k = s.kamer,
        e = k ? a.eenheden.filter((v) => !k.eenheden.some((x) => x.id === v.id)) : [],
        p = k ? a.plekken.filter((v) => !k.plekken.some((x) => x.id === v.id)) : [];
      if (!k || !(e.length + p.length || (a.drone && !k.drone))) break;
      s.kamer = {
        ...k,
        ...(a.drone ? { drone: true as const } : {}),
        plekken: [...k.plekken, ...p],
        eenheden: [...k.eenheden, ...e],
      };
      gebruik(s.kamer);
      for (const v of e) {
        s.eenheden.push({ id: v.id, status: rust(v), ll: plek(v.thuis).ll, hoek: 0, plek: v.thuis });
        logt(s, v.id, 'Komt in dienst', { eenheid: v.id });
      }
      if (a.b) {
        s.belasting = a.b;
        opnieuwPlannen(s);
      }
      break;
    }
    case 'heel': {
      const k = s.kamer,
        ids = new Set(a.ids);
      if (!k || !k.eenheden.some((x) => x.pech && ids.has(x.id))) break;
      s.kamer = {
        ...k,
        eenheden: k.eenheden.map((x) => {
          if (!ids.has(x.id)) return x;
          const { pech: _p, ...q } = x;
          return q;
        }),
      };
      gebruik(s.kamer);
      break;
    }
    case 'stal': {
      const k = s.kamer,
        v = k?.eenheden.find((x) => x.id === a.id),
        e = v && eenheid(s, a.id);
      if (!k || !v || !e || v.thuis === a.post || !k.plekken.some((p) => p.id === a.post)) break;
      s.kamer = {
        ...k,
        eenheden: k.eenheden.map((x) => (x.id === v.id ? { ...x, thuis: a.post, naam: a.naam.slice(0, 60) } : x)),
      };
      gebruik(s.kamer);
      if (e.status === 'BD') {
        e.plek = a.post;
        e.ll = plek(a.post).ll;
      } else if (vrij(e) && !e.voorpost) naarHuis(s, r, e);
      logt(s, e.id, `Staat voortaan op ${plekNaam(a.post)}`, { eenheid: e.id });
      break;
    }
    case 'stil':
      if (a.aan || s.vaart === 0)
        doe(s, { d: 'vaart', x: a.aan ? 0 : (s.naStil ?? 1), ...(a.duur ? { duur: a.duur } : {}) }, r, wie);
      break;
    case 'vaart': {
      if (a.x !== 0 && !VAART.includes(a.x)) break;
      const x = Math.min(a.x, s.grens?.max ?? 8),
        nu = s.vaart ?? 1;
      if (x && looptAf(s)) {
        s.inst.duur = s.tijd + 3840;
        opnieuwPlannen(s);
      }
      if (x === 0) {
        if (nu) {
          s.naStil = nu;
          s.stilDoor = wie;
        }
        if (a.duur && a.duur > 0 && a.duur <= 7200) s.stilTot = s.tijd + a.duur;
        else delete s.stilTot;
      } else {
        delete s.stilTot;
        delete s.naStil;
        delete s.stilDoor;
      }
      if (x !== nu) {
        s.vaart = x;
        opnieuwPlannen(s);
      }
      break;
    }
    case 'langer':
      if (a.x >= 0 && a.x <= 7200) {
        s.inst.duur = a.x ? Math.max(s.tijd + 240, s.inst.duur) + a.x : EINDELOOS;
        opnieuwPlannen(s);
      }
      break;
    case 'neemop': {
      const n = s.gesprekken.find((x) => x.id === a.id);
      if (!n || (n.status !== 'belt' && n.status !== 'wacht')) break;
      if (n.lijn === 'oms') {
        const { m, w } = zaakVan(s, n.zaak);
        n.status = 'klaar';
        n.opgenomen = n.einde = s.tijd;
        n.door = wie;
        const x = nieuwIncident(s, n.zaak, wie, w.detail ?? 'Brandmelder', {
          plek: w.plek,
          nr: w.nr,
          soort: m.soort[0],
        });
        n.incident = x.id;
        noteer(s, x, 'SYS', `Brandmelder van ${w.detail} gaat af`);
        break;
      }
      // Wie je al sprak, gaat in de wacht en blijft aan de lijn.
      if (g) {
        g.status = 'wacht';
        g.wachtOp = s.tijd;
        zegt(s, g, 'j', 'Blijf aan de lijn, ik kom zo bij u terug.');
      }
      n.door = wie;
      if (n.status === 'wacht') {
        n.status = 'gesprek';
        n.wachtOp = undefined;
        zegt(s, n, 'j', 'Daar ben ik weer.');
        if (n.incident) s.actief[wie] = n.incident;
        break;
      }
      n.status = 'gesprek';
      n.opgenomen = s.tijd;
      const { m, w } = zaakVan(s, n.zaak),
        dub = n.soort === 'dubbel' && m.dubbel;
      zegt(
        s,
        n,
        'j',
        n.lijn === 'zorg' || n.lijn === 'politie'
          ? `Meldkamer ${n.lijn === 'zorg' ? 'ambulancezorg' : 'politie'}, ${groet(s).toLowerCase()}.`
          : '112 meldkamer, waarmee kan ik u helpen?',
      );
      zegt(
        s,
        n,
        'b',
        n.soort === 'terug'
          ? `Ik belde net ook al. Er is nog niemand! ${vul(m.opening, w)}`
          : vul(dub ? dub.opening : m.opening, w),
      );
      logt(s, nr, `Oproep aangenomen, ${gebied(s, n)}`);
      break;
    }
    case 'ophangen':
      if (g) {
        zegt(s, g, 's', 'Gesprek beëindigd');
        ophangen(s, g);
      }
      break;
    case 'vraag': {
      const v = vraag(a.id);
      if (!g || g.bezig || !v || g.extern) break;
      zegt(s, g, 'j', zaakVan(s, g.zaak).m.cel ? v.zin.replace('de patiënt', 'de verdachte') : v.zin);
      const x = antwoordOp(s, g, v.id);
      zegt(s, g, 'b', x.tekst);
      if (!x.niets) bekend(s, g, [v.id]);
      break;
    }
    case 'zeg':
      if (g && !g.bezig && a.tekst.trim()) {
        zegt(s, g, 'j', a.tekst.trim().slice(0, 300));
        if (g.extern) eigenTekst(s, g, a.tekst, wie);
        else {
          g.bezig = true;
          g.vraagOp = s.tijd;
        }
      }
      break;
    case 'voor':
      if (g && !g.incident) {
        g.voor = { ...g.voor, ...a.veld };
      }
      break;
    case 'maak': {
      if (!g || g.incident || g.extern) break;
      const n = nieuwIncident(
        s,
        g.zaak,
        wie,
        g.gevraagd.includes('naam') ? beller(s, g).naam : 'Melder onbekend',
        g.voor,
      );
      g.incident = n.id;
      noteer(s, n, nr, `${n.melder}, ${gebied(s, g)}, ${nummerVan(s, g)}`);
      if (g.soort !== 'dubbel')
        for (const v of g.gevraagd) {
          const f = feiten(s, g, v);
          if (f) noteer(s, n, nr, f);
        }
      break;
    }
    case 'koppel':
      if (g && i && !g.incident) {
        g.incident = i.id;
        s.actief[wie] = i.id;
        noteer(
          s,
          i,
          nr,
          `${i.zaak === g.zaak ? 'Tweede melder, zelfde incident' : 'Melding gekoppeld'}: ${g.gevraagd.includes('naam') ? beller(s, g).naam : 'naam onbekend'}`,
        );
        zegt(s, g, 's', `Gekoppeld aan ${i.id}`);
      }
      break;
    case 'kies':
      if (i) s.actief[wie] = i.id;
      break;
    case 'form': {
      if (!i || i.status === 'gesloten') break;
      const oud = i.plek,
        oudPrio = i.prio,
        oudNaar = i.rit?.naar;
      Object.assign(i, a.veld);
      if (s.zaken[i.zaak].vervolg && a.veld.rit?.naar && a.veld.rit.naar !== oudNaar) {
        const n = a.veld.rit.naar;
        for (const e of i.eenheden.map((x) => eenheid(s, x)))
          if (e.status === 'VV') {
            vertrek(s, r, e, n, i.prio ?? 2);
            roep(s, e, wie, `Breng de verdachte naar ${plekNaam(n)}.`);
            zend(s, e, { tekst: `Begrepen, ${plekNaam(n)}.`, af: true }, 3);
            noteer(s, i, nr, `Andere bestemming: ${plekNaam(n)}`);
          }
      }
      if (a.veld.plek && oud && oud !== a.veld.plek) {
        noteer(s, i, nr, `Adres gewijzigd in ${adresTekst(a.veld.plek, i.nr)}, ${plek(a.veld.plek).plaats}`);
        for (const e of i.eenheden.map((x) => eenheid(s, x)))
          if (e.status === 'AR' || e.status === 'TP') {
            delete i.terplaatse[e.id];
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
          : mag(s, eenheid(s, a.eenheid))
            ? [...i.keuze, a.eenheid]
            : i.keuze;
      break;
    case 'voorstel':
      if (i) {
        s.actief[wie] = i.id;
        const t = takenVan(s, wie),
          mijn = (x: string): boolean => t.includes(vast(x).dienst);
        i.keuze = a.rol
          ? [...new Set([...i.keuze, ...voorstel(s, i, r, a.rol)])]
          : [...i.keuze.filter((x) => !mijn(x)), ...voorstel(s, i, r).filter(mijn)];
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
    case 'opnieuw': {
      const t = i?.taken.findLast((x) => x.eenheid === a.eenheid && !x.weg);
      if (i && t && t.runs[t.runs.length - 1].uit === 'mis') run(s, t, wie, 'hand', true);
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
      if (i && i.status !== 'gesloten') {
        for (const e of i.eenheden.map((x) => eenheid(s, x)))
          if (['AL', 'AR', 'UG', 'AV', 'TP'].includes(e.status)) los(s, r, i, e);
        i.status = 'gesloten';
        i.gesloten = s.tijd;
        i.keuze = [];
        noteer(s, i, 'SYS', 'Incident gesloten');
        for (const p of s.porto) if (p.incident === i.id && p.vraag && p.antwoord === undefined) p.antwoord = s.tijd;
        if (!s.incidenten.some((x) => x.zaak === i.zaak && x.status !== 'gesloten')) beoordeel(s, i.zaak);
        for (const k of Object.keys(s.actief))
          if (s.actief[k] === i.id) s.actief[k] = s.incidenten.find((x) => x.status !== 'gesloten')?.id;
      }
      break;
    case 'kom': {
      const e = eenheid(s, a.eenheid),
        q = e?.sa?.find((x) => x.urgent) ?? e?.sa?.[0];
      if (!q) break;
      e.sa = e.sa!.filter((x) => x !== q);
      if (!e.sa.length) e.sa = undefined;
      roep(s, e, wie, `${e.id}, zegt u het maar.`);
      zend(s, e, q, 2);
      lesAf(s, 'kom');
      break;
    }
    case 'porto': {
      const p = s.porto.find((x) => x.id === a.id);
      if (!p || p.antwoord !== undefined) break;
      p.antwoord = s.tijd;
      lesAf(s, 'begrepen');
      const e = eenheid(s, p.eenheid);
      for (const q of s.porto)
        if (q.eenheid === p.eenheid && q.van === 'e' && !q.vraag && q.t <= p.t) q.antwoord ??= s.tijd;
      roep(
        s,
        e,
        wie,
        p.soort === 'uitmelden'
          ? 'Akkoord, tot de volgende keer.'
          : a.zeg === 'goed'
            ? 'Begrepen. Goed gedaan.'
            : a.zeg === 'hoogte'
              ? 'Begrepen, houd mij op de hoogte.'
              : 'Begrepen.',
      );
      if (a.zeg === 'hoogte') zend(s, e, { tekst: 'Doen wij.', af: true }, 3);
      if (p.soort === 'uitmelden' && vrij(e)) buiten(s, e);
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
      if (!e || !vrij(e)) break;
      const thuis = vast(e.id).thuis === a.plek;
      e.voorpost = thuis ? undefined : a.plek;
      roep(s, e, wie, thuis ? 'Ga maar terug naar je post.' : `Rijd naar voorpost ${plekNaam(a.plek)}.`);
      naarHuis(s, r, e);
      zend(s, e, { tekst: 'Wij gaan die kant op.', af: true }, 3);
      break;
    }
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
    case 'bel': {
      if (!i || g) break;
      const n: Gesprek = {
        id: id(s, 'g'),
        zaak: i.zaak,
        lijn: 'uit',
        soort: 'extern',
        extern: a.wie,
        begon: s.tijd,
        opgenomen: s.tijd,
        status: 'gesprek',
        door: wie,
        regels: [],
        gevraagd: [],
        bezig: false,
        incident: i.id,
        voor: {},
      };
      s.gesprekken.push(n);
      const eigen =
        a.toets === undefined ? undefined : snelVan(s.kamer).find((x) => x.toets === a.toets && x.wie === a.wie);
      if (eigen && eigen.naam !== EXTERN[a.wie].naam) n.naam = eigen.naam;
      zegt(s, n, 's', `Je belt ${n.naam ?? EXTERN[a.wie].bel}`);
      zegt(s, n, 'b', n.naam ? `Met ${n.naam}, zegt u het maar.` : EXTERN[a.wie].groet);
      logt(s, nr, `Belt ${n.naam ?? EXTERN[a.wie].naam}`, { incident: i.id });
      break;
    }
    case 'inzet':
      if (s.kamer && wie === EERST) {
        s.kamer = { ...s.kamer, inzet: keurInzet(a.lijst) };
        gebruik(s.kamer);
      }
      break;
    case 'snel':
      if (s.kamer && wie === EERST) {
        const r = a.lijst === null ? null : keurSnel(a.lijst);
        if (r && 'fout' in r) break;
        s.kamer = { ...s.kamer };
        if (r) s.kamer.snel = r.lijst;
        else delete s.kamer.snel;
        gebruik(s.kamer);
      }
      break;
    case 'geefdoor':
      if (g?.extern) geefInfo(s, g, a.wat ? [a.wat] : nogOpen(s, g), wie);
      break;
    case 'vraagbuiten':
      if (g?.extern && !g.bezig) vraagBuiten(s, g, a.wat);
      break;
    case 'chat': {
      if (!i || !(a.wie in EXTERN)) break;
      let n = s.gesprekken.find((x) => x.chat && x.incident === i.id && x.extern === a.wie);
      if (n?.bezig) break;
      if (!n) {
        n = {
          id: id(s, 'g'),
          zaak: i.zaak,
          lijn: 'uit',
          soort: 'extern',
          extern: a.wie,
          chat: true,
          begon: s.tijd,
          opgenomen: s.tijd,
          einde: s.tijd,
          status: 'klaar',
          door: wie,
          regels: [],
          gevraagd: [],
          bezig: false,
          incident: i.id,
          voor: {},
        };
        s.gesprekken.push(n);
      }
      n.door = wie;
      if (a.wat) geefInfo(s, n, [a.wat], wie);
      else if (a.vraag) vraagBuiten(s, n, a.vraag);
      else if (a.tekst?.trim()) {
        zegt(s, n, 'j', a.tekst.trim().slice(0, 300));
        eigenTekst(s, n, a.tekst, wie);
      }
      break;
    }
    case 'terugbel': {
      if (g) break;
      const eerst = a.gesprek ? s.gesprekken.find((x) => x.id === a.gesprek && !x.extern) : undefined;
      if (eerst && !s.incidenten.some((x) => x.zaak === eerst.zaak && x.status === 'open')) {
        belAf(s, eerst, wie);
        break;
      }
      const q = eerst ? s.incidenten.find((x) => x.zaak === eerst.zaak && x.status === 'open')! : i;
      if (!q) break;
      const { z, m, w } = zaakVan(s, q.zaak),
        n: Gesprek = {
          id: id(s, 'g'),
          zaak: q.zaak,
          lijn: 'uit',
          soort: 'terugbel',
          begon: s.tijd,
          opgenomen: s.tijd,
          status: 'gesprek',
          door: wie,
          regels: [],
          gevraagd: s.gesprekken
            .filter((x) => x.zaak === q.zaak && !x.extern && x.soort !== 'dubbel')
            .flatMap((x) => x.gevraagd),
          bezig: false,
          incident: q.id,
          voor: {},
        };
      s.gesprekken.push(n);
      zegt(s, n, 's', `Je belt ${m.lijn === 'oms' ? w.detail : 'de melder'} terug`);
      if (z.klaar || z.vervolg || q.status !== 'open') {
        zegt(s, n, 's', 'Er wordt niet opgenomen');
        n.status = 'klaar';
        n.einde = s.tijd;
      } else {
        zegt(s, n, 'j', 'Hallo, met de meldkamer. Ik bel u nog even terug.');
        zegt(s, n, 'b', m.lijn === 'oms' ? vul(m.opening, w) : 'Ja, hallo? Komen jullie eraan?');
      }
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
    case 'bijstand':
      if (i) bijstand(s, r, i, a.rol, wie, typeof a.van === 'string' ? a.van : '');
      break;
    case 'surveilleer': {
      const l = s.eenheden.filter(
          (x) =>
            (a.eenheid === 'po' || x.id === a.eenheid) &&
            SURVROLLEN.includes(vast(x.id).rol) &&
            x.status !== 'BD' &&
            !!x.surv !== a.aan,
        ),
        e = l.find(vrij) ?? l[0];
      if (!e) break;
      for (const [n, x] of l.entries()) {
        x.surv = a.aan ? (a.eenheid === 'po' ? vast(x.id).thuis : (x.rit?.naar ?? x.plek)) : undefined;
        x.survOp = s.tijd + 4 + n * 7;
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
            : `Surveilleer rond ${plekNaam(e.surv!)}.`
          : `${allen ? 'Aan alle politie: s' : 'S'}top maar met surveilleren.`,
      );
      zend(
        s,
        e,
        {
          tekst: a.aan ? 'Begrepen, wij rijden rondjes door de buurt.' : 'Begrepen, wij gaan terug naar de post.',
          af: true,
        },
        3,
      );
      break;
    }
    case 'eigen': {
      const bezig = new Set([
          ...Object.values(s.zaken)
            .filter((z) => !z.klaar)
            .map((z) => z.m),
          ...s.rooster.map((x) => x.m),
        ]),
        l = metLopend(s.eigen, keurLijst(a.l), bezig);
      if (l.length) s.eigen = l;
      else delete s.eigen;
      gebruikEigen(s.eigen);
      break;
    }
    case 'grens': {
      const g = keurGrens(a.g);
      if (g) s.grens = g;
      else delete s.grens;
      if (g?.max) {
        if (s.naStil && s.naStil > g.max) s.naStil = g.max;
        if ((s.vaart ?? 1) > g.max) {
          s.vaart = g.max;
          opnieuwPlannen(s);
        }
      }
      break;
    }
    case 'lastig':
      if (a.aan) s.lastig = true;
      else delete s.lastig;
      break;
    case 'event': {
      const e = a.e ? keurEventNu(a.e) : null;
      if (JSON.stringify(e) === JSON.stringify(s.event ?? null)) break;
      if (e) s.event = e;
      else delete s.event;
      opnieuwPlannen(s);
      break;
    }
    case 'weer': {
      const w = s.opties.weer === false && !s.event?.weer ? null : keurWeer(a.w),
        oud = s.weer?.soort ?? '';
      if (w) s.weer = w;
      else delete s.weer;
      if ((s.weer?.soort ?? '') !== oud) opnieuwPlannen(s);
      break;
    }
    case 'feest':
      if (a.aan) s.feest = 'oudnieuw';
      else delete s.feest;
      s.feestDoor = a.vanzelf ? 'klok' : 'speler';
      opnieuwPlannen(s);
      break;
    case 'belasting':
      s.belasting = a.b.slice(0, 240);
      s.inst.belasting = s.belasting;
      s.druk = a.druk;
      opnieuwPlannen(s);
      break;
    case 'optie':
      Object.assign(s.opties, a.o);
      if (a.o.weer === false && s.weer) {
        delete s.weer;
        opnieuwPlannen(s);
      }
      if (!s.opties.spraak)
        for (const e of s.eenheden) {
          for (const q of e.sa ?? []) zend(s, e, q);
          e.sa = undefined;
        }
      break;
    case 'werkplek':
      if (a.plek)
        s.plekken[a.wie] = {
          naam: a.plek.naam.slice(0, 24),
          rol: a.plek.rol.slice(0, 60),
          ...(a.plek.taken ? { taken: keurTaken(a.plek.taken) } : {}),
          ...(a.plek.leider ? { leider: true } : {}),
        };
      else {
        delete s.plekken[a.wie];
        delete s.actief[a.wie];
        for (const q of s.gesprekken)
          if (q.door === a.wie && q.status === 'gesprek') {
            q.status = 'wacht';
            q.wachtOp = s.tijd;
            q.door = undefined;
          }
      }
      break;
    // Van het beheer: meteen aan de lijn, ook als nieuwe meldingen op pauze staan.
    case 'les':
      if (typeof a.stap === 'string') lesAf(s, a.stap.slice(0, 20));
      break;
    case 'lesdoor':
      if (s.les && !s.les.door) {
        s.les.door = true;
        s.opties = { ...s.opties, pager: true, uitmelden: true, meldt: 100, rijtijd: 100 };
        doe(s, { d: 'vaart', x: 1 }, r, wie);
      }
      break;
    case 'extra': {
      const x = MELDINGEN.find((q) => q.id === a.m);
      if (!x || !heeftPlek(x) || !(a.w >= 0 && a.w < WAREN)) break;
      const w = x.jacht ? a.w : verseWaar(s, x, plek(waarVan(x, a.w).plek).plaats);
      komtBinnen(s, r, x.id, w);
      break;
    }
    case 'stop':
      for (const z of Object.keys(s.zaken)) beoordeel(s, z);
      s.afgelopen = true;
      break;
  }
}
