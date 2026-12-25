/** Het cijfer na een melding. Verandert hier iets, pas dan ook `voorwaarden.ts` aan. */
import { schaalNaam } from '../bijzonder';
import { droneOordeel } from '../drone';
import { vast } from '../eenheden';
import { plek, plekNaam } from '../gebied';
import { INFOS } from '../instantie';
import { adresTekst, soort, wortel } from '../meldingen';
import { prioKost } from '../regels';
import type { Prio } from '../route';
import { vraag } from '../vragen';
import { AFD, EXTERN } from '../zorg';
import { klok, twee, zaakVan } from './basis';
import { goedePlek } from './kiezen';
import { capaciteit, patienten } from './patient';
import { kanRol } from './rooster';
import type { Spel } from './types';

export function beoordeel(s: Spel, zid: string): void {
  const { z, m, w } = zaakVan(s, zid);
  if (z.klaar) return;
  z.klaar = true;
  if (z.vervolg) return;
  if (m.jacht) {
    const j = z.jacht,
      hoe = j?.hoe,
      goed: string[] = [],
      beter: string[] = [],
      q = s.incidenten.find((x) => x.zaak === zid),
      hielp = !!q?.alarmen.length || hoe === 'gestaakt',
      zei = s.porto.some((p) => p.van === 'm' && p.incident === q?.id),
      uit =
        hoe === 'gepakt'
          ? 9 + (j!.n > 2 ? 0.6 : 0) - (j!.duur > 600 ? 1.2 : j!.duur > 360 ? 0.5 : 0)
          : hoe === 'crash'
            ? 6.8
            : hoe === 'gestaakt'
              ? 6
              : hoe === 'weg'
                ? 3.6
                : 5,
      c = hielp ? uit : zei ? Math.min(uit, 5.5) : 2;
    if (!hielp) beter.push(zei ? 'Je stuurde niemand om te helpen' : 'Je deed niets: de eenheid stond er alleen voor');
    if (hoe === 'gepakt') goed.push(`Verdachte klemgereden na ${Math.max(1, Math.round(j!.duur / 60))} minuten`);
    if (j && j.n > 2) goed.push('Genoeg eenheden bij de achtervolging');
    else beter.push('Stuur meer eenheden: wie eerder op de route staat, kan de auto stoppen');
    if (hoe === 'crash') beter.push('Bij hoge snelheid kun je een achtervolging ook staken');
    s.cijfers.push({
      zaak: zid,
      titel: 'Achtervolging',
      plaats: plek(w.plek).plaats,
      cijfer: Math.round(c * 10) / 10,
      verhaal:
        hoe === 'gepakt'
          ? m.goed
          : hoe === 'crash'
            ? m.matig
            : hoe === 'gestaakt'
              ? 'De achtervolging is gestopt voordat er iemand gewond raakte. De auto is een dag later gevonden.'
              : m.slecht,
      goed,
      beter,
    });
    return;
  }
  const g = s.gesprekken.find((x) => x.zaak === zid && x.opgenomen !== undefined && !x.extern),
    alle = s.gesprekken.filter((x) => x.zaak === zid && x.opgenomen !== undefined && !x.extern),
    i = s.incidenten.filter((x) => x.zaak === zid).sort((a, b) => b.ingezet.length - a.ingezet.length)[0],
    pat = patienten(s, zid);
  const goed: string[] = [],
    beter: string[] = [];
  let koos: Prio | undefined,
    som = 0,
    gewicht = 0;
  const punt = (c: number, k: number) => {
    som += c * k;
    gewicht += k;
  };
  const min = (x: number) => `${Math.floor(x / 60)}:${twee(Math.round(x % 60))}`;
  const wacht = g ? g.opgenomen! - g.begon : 99;
  punt(wacht <= 12 ? 10 : wacht <= 25 ? 8 : wacht <= 45 ? 5 : 2, 1);
  if (wacht <= 12) goed.push(`Snel opgenomen, na ${Math.round(wacht)} seconden`);
  else beter.push(g ? `De beller wachtte ${Math.round(wacht)} seconden` : 'Je hebt niet opgenomen');
  const gevraagd = new Set(alle.flatMap((x) => x.gevraagd)),
    mis = m.sleutel.filter((x) => !gevraagd.has(x));
  if (m.sleutel.length) punt(10 - (8 * mis.length) / m.sleutel.length, 2);
  if (m.sleutel.length && !mis.length) goed.push('Alle belangrijke vragen gesteld');
  else if (mis.length)
    beter.push(`Niet gevraagd: ${mis.map((x) => vraag(x)?.kort.replace('?', '').toLowerCase()).join(', ')}`);
  const zeg = m.lijn ? [] : (m.zeg ?? []).filter((x) => x !== 'onderweg'),
    hielp = zeg.filter((x) => gevraagd.has(x));
  if (zeg.length) {
    punt(hielp.length ? 10 : 4, wortel(m) === 'reanimatie' ? 3 : 1);
    if (hielp.length) goed.push(`Goede aanwijzing: ${vraag(hielp[0])?.kort.toLowerCase()}`);
    else if (!m.geen) beter.push(`Geef de beller een aanwijzing: ${vraag(zeg[0])?.kort.toLowerCase()}`);
  }
  let afloop: 'goed' | 'matig' | 'slecht' = 'goed',
    aanrij: number | undefined,
    /** wie niemand helpt, krijgt een onvoldoende en dus geen salaris */ niets = '';
  const /** niemand gestuurd, of gesloten voor er hulp was */ nooit = !i?.ingezet.length || i.status !== 'open';
  const eerste = i
    ? Object.entries(i.terplaatse)
        .filter(([e]) => m.nodig.some((x) => x.rol.includes(vast(e).rol)))
        .map(([, t]) => t)
        .sort((a, b) => a - b)[0]
    : undefined;
  if (m.geen) {
    const loos = m.lastig?.soort === 'loos',
      reed = !!i?.ingezet.length,
      /** loos alarm: iedereen omgekeerd voordat er iemand was */ terug =
        reed && loos && !!z.lastig?.om && !i!.overbodig;
    const verwezen =
        gevraagd.has(m.geen) || gevraagd.has('verwijs') || gevraagd.has('huisarts') || (loos && !!z.lastig?.om),
      aanDeLijn = alle.reduce((a, x) => a + (x.einde ?? s.tijd) - x.opgenomen!, 0);
    punt(terug ? 9 : reed || !verwezen ? 1 : 10, 4);
    if (terug) goed.push('Loos alarm: je liet de eenheden op tijd omkeren');
    else if (reed) {
      beter.push('Hier was geen eenheid nodig');
      afloop = 'slecht';
    } else if (verwezen) {
      goed.push(loos ? 'Loos alarm op tijd herkend' : 'Goed doorverwezen');
      punt(aanDeLijn <= 180 ? 10 : 5, 1);
      if (aanDeLijn > 180) {
        afloop = 'matig';
        beter.push(`Het gesprek duurde ${min(aanDeLijn)}`);
      }
    } else {
      beter.push(loos ? 'Vraag door voordat je ophangt' : `Verwijs door: ${vraag(m.geen)?.kort.toLowerCase()}`);
      niets = 'Deze beller is niet geholpen.';
    }
  } else if (m.buiten) {
    const x = m.buiten,
      e = z.extern[x],
      sinds = e?.gebeld !== undefined && g ? e.gebeld - g.opgenomen! : undefined;
    if (i?.soort) {
      punt(m.soort.includes(i.soort) ? 10 : 4, 1);
      if (!m.soort.includes(i.soort)) beter.push(`De juiste soort was ${soort(m.soort[0]).naam}`);
    } else punt(2, 1);
    if (i && sinds !== undefined && !goedePlek(i, w)) {
      punt(1, 5);
      afloop = 'slecht';
      beter.push('Je gaf een verkeerd adres door');
    } else if (sinds === undefined) {
      punt(1, 4);
      afloop = 'slecht';
      niets = m.slecht;
      beter.push(`Dit was iets voor ${EXTERN[x].bel}`);
    } else {
      punt(sinds <= 240 ? 10 : sinds <= 420 ? 8 : sinds <= 700 ? 5 : 3, 3);
      afloop = sinds <= 420 ? 'goed' : 'matig';
      if (sinds <= 240) goed.push(`Binnen ${min(sinds)} geregeld met ${EXTERN[x].bel}`);
      else beter.push(`Het duurde ${min(sinds)} voordat ${EXTERN[x].bel} het wist`);
      const over = INFOS.filter((q) => !e!.info?.includes(q));
      punt(10 - over.length * 2, 1);
      if (!over.length) goed.push('Alles doorgegeven wat je wist');
    }
    if (z.mis?.length) {
      punt(4, 1);
      beter.push(`${EXTERN[z.mis[0]].naam} kon hier niets mee`);
    }
    if (i?.ingezet.length) {
      punt(3, 2);
      beter.push('Hier was geen eenheid nodig');
    }
  } else if (m.rit) {
    const p = pat[0],
      op = z.op!,
      laat = eerste !== undefined ? eerste - op : undefined;
    aanrij = eerste !== undefined && g ? eerste - g.opgenomen! : undefined;
    if (laat === undefined || (m.cel ? z.boef?.weg === undefined && nooit : !p || p.status === 'plaats')) {
      punt(1, 5);
      afloop = 'slecht';
      beter.push(`De ${m.cel ? 'verdachte' : 'patiënt'} is niet opgehaald`);
      if (laat === undefined && nooit) niets = m.slecht;
    } else {
      punt(laat <= 600 ? 10 : laat <= 1200 ? 7 : 4, 4);
      afloop = laat <= 900 ? 'goed' : laat <= 2400 ? 'matig' : 'slecht';
      if (laat <= 600) goed.push(`Op tijd opgehaald, afgesproken was ${klok(s, op, false)}`);
      else beter.push(`Opgehaald om ${klok(s, eerste!, false)}, afgesproken was ${klok(s, op, false)}`);
    }
    if (z.fout) {
      punt(4, 1);
      beter.push('Je gaf een verkeerde bestemming door');
    } else punt(10, 1);
    const za = i?.ingezet.some((x) => vast(x).rol === 'ZA');
    if (!m.cel && i?.ingezet.length && kanRol(['ZA'])) {
      punt(za || m.prio < 3 ? 10 : 6, 1);
      if (!za && m.prio === 3) beter.push('Een zorgambulance was genoeg, dan blijft de spoedambulance vrij');
    }
  } else {
    const alarm =
        i?.alarm !== undefined && g ? i.alarm - g.opgenomen! : i?.alarm !== undefined ? i.alarm - z.begon : undefined,
      start = g ? g.opgenomen! : z.begon;
    if (i?.soort) {
      const k = m.soort.indexOf(i.soort);
      punt(k === 0 ? 10 : k > 0 ? 8 : 3, 1);
      if (k < 0) beter.push(`De juiste soort was ${soort(m.soort[0]).naam}`);
    } else punt(2, 1);
    koos = i?.aankomstPrio ?? i?.prio;
    if (koos) {
      punt(koos === m.prio ? 10 : Math.abs(koos - m.prio) === 1 ? 6 : 2, 1);
      const kost = s.loon ? prioKost(m.prio, koos) : 0;
      if (koos !== m.prio)
        beter.push(`Dit was prioriteit ${m.prio}, jij koos ${koos}${kost ? `. Dat kost ${kost}% salaris` : ''}`);
      else goed.push(`Juiste prioriteit: ${koos}`);
    } else punt(2, 1);
    if (m.lastig?.draai && !z.lastig?.om) {
      punt(1, 3);
      beter.push('Het verhaal veranderde nadat je ophing. Vraag door, of blijf langer aan de lijn');
    }
    if (alarm === undefined) {
      punt(1, 2);
      beter.push('Er is geen eenheid gestuurd');
    } else {
      const grens = m.prio === 1 ? 75 : 150;
      punt(alarm <= grens ? 10 : alarm <= grens * 1.6 ? 8 : alarm <= grens * 3 ? 5 : 3, 2);
      if (alarm <= grens) goed.push(`Gealarmeerd binnen ${min(Math.max(1, alarm))}`);
      else beter.push(`Alarmeren duurde ${min(alarm)}, stuur al tijdens het gesprek`);
    }
    aanrij = eerste !== undefined ? eerste - start : undefined;
    const compleet = i?.compleet !== undefined;
    if (!compleet || aanrij === undefined) {
      afloop = 'slecht';
      punt(aanrij === undefined ? 1 : 3, 4);
      if (i?.ingezet.length) beter.push('Niet alles wat nodig was, is gekomen');
      if (aanrij === undefined && nooit) niets = m.slecht;
    } else {
      const f = aanrij / m.binnen,
        extra = z.extra.length ? 900 : 0,
        c = i!.compleet! - (z.laterGemeld ?? start);
      punt(f <= 1 ? 10 : f <= 1.3 ? 7 : 4, 3);
      punt(c <= (z.laterGemeld !== undefined ? 1000 : m.binnen * 1.5) + extra ? 10 : 6, 1);
      if (f <= 1) goed.push(`Eerste eenheid ter plaatse na ${min(aanrij)}`);
      else beter.push(`De eerste eenheid kwam na ${min(aanrij)}, streeftijd is ${min(m.binnen)}`);
      afloop = f <= 1.05 && c <= 1700 + extra ? 'goed' : f <= 1.7 ? 'matig' : 'slecht';
    }
    if (i && i.overbodig > 0) {
      punt(Math.max(3, 9 - i.overbodig * 2), 1);
      beter.push(i.overbodig === 1 ? 'Eén eenheid was niet nodig' : `${i.overbodig} eenheden waren niet nodig`);
    }
    if (s.incidenten.filter((x) => x.zaak === zid && x.ingezet.length).length > 1) {
      punt(4, 1);
      beter.push('Koppel een tweede melder aan het incident dat er al is');
    }
    if (z.gemist) {
      punt(3, 1);
      beter.push('De beller moest nog een keer bellen');
    }
    for (const p of pat.filter((x) => x.mee && x.naar)) {
      const ok = capaciteit(s, p.naar!.plek, p.afd) > 0;
      punt(ok ? 10 : 4, 1);
      if (!ok) beter.push(`${plekNaam(p.naar!.plek)} heeft geen ${AFD[p.afd].toLowerCase()}`);
      else if (p.bed && p.naar!.door === 'jij') goed.push(`Patiënt aangemeld bij ${plekNaam(p.naar!.plek)}`);
    }
    if (pat.some((x) => x.status === 'overleden')) {
      punt(1, 3);
      afloop = 'slecht';
    }
    const ext = Object.values(z.extern).filter((x) => x!.gevraagd !== undefined);
    if (ext.length) {
      const zelf = ext.filter((x) => x!.op).length;
      punt(zelf ? 4 : 10, 1);
      if (zelf) beter.push('Een eenheid moest zelf hulp van buiten regelen');
      else goed.push('Hulp van buiten gebeld');
    }
    if (z.groot?.fase) {
      const wil = z.groot.fase,
        had = i?.schaal ?? 0;
      punt(had >= wil ? 10 : had ? 6 : 3, 2);
      if (had >= wil) goed.push(`Opgeschaald naar ${schaalNaam(had, i?.soort).toLowerCase()}`);
      else
        beter.push(`Dit was een ${schaalNaam(wil, m.soort[0]).toLowerCase()}, schaal op als een eenheid daarom vraagt`);
    }
    if (z.groot?.grip !== undefined) {
      punt(i?.grip ? 10 : 5, 1);
      if (i?.grip) goed.push(`GRIP ${i.grip} afgekondigd`);
      else beter.push('De eenheden vroegen om GRIP 1');
    }
    if (z.groot?.alert !== undefined) {
      punt(i?.alert !== undefined ? 10 : 4, 1);
      if (i?.alert !== undefined) goed.push('Omwonenden gewaarschuwd met NL-Alert');
      else beter.push('Omwonenden zijn niet gewaarschuwd');
    }
    if (i?.schaal && !m.groot) {
      punt(6, 1);
      beter.push('Opschalen was hier niet nodig');
    }
    if (i?.alert !== undefined && !m.groot?.alert) {
      punt(5, 1);
      beter.push('Een NL-Alert was hier niet nodig');
    }
    if (z.burgernet) {
      if (z.burgernet.uit === 'tip') {
        punt(10, 1);
        goed.push('Burgernet gaf een bruikbare tip');
      } else if (!m.tip) {
        punt(6, 1);
        beter.push('Burgernet helpt hier niet');
      } else if (!z.burgernet.weet) beter.push('Vraag eerst een signalement voordat je Burgernet start');
    }
    if (z.aed && m.id === 'reanimatie') {
      punt(10, 2);
      goed.push('Buurtbewoners met een AED opgeroepen');
    } else if (m.id === 'reanimatie') beter.push('Roep burgerhulp met een AED op');
    if (i?.gebrieft) {
      punt(10, 1);
      goed.push('Je gaf door wat de melder vertelde');
    }
    {
      const d = droneOordeel(z);
      if (d.punt) punt(d.punt, 1);
      if (d.goed) goed.push(d.goed);
      if (d.beter) beter.push(d.beter);
    }
  }
  const gedaan = !!g || (m.lijn === 'oms' && !!i); // wie niet opneemt, krijgt altijd een onvoldoende
  s.cijfers.push({
    zaak: zid,
    titel: m.geen ? 'Geen spoed' : soort(m.soort[0]).naam,
    plaats: `${adresTekst(w.plek, w.nr)}, ${plek(w.plek).plaats}`,
    cijfer: Math.round(Math.max(1, Math.min(gedaan && !niets ? 10 : 2.5, som / Math.max(1, gewicht))) * 10) / 10,
    verhaal: gedaan ? niets || m[afloop] : 'Niemand nam de telefoon op. Een andere meldkamer heeft de beller geholpen.',
    goed,
    beter,
    aanrij,
    ...(koos ? { prio: koos } : {}),
  });
}
