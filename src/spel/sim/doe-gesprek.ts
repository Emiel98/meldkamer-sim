import { bekendeInfo } from './gehoord';
import { nummerBekend, terugTeBellen } from './bellers';
/** Wat de speler doet. Bellers en instanties: opnemen, vragen, invullen en bellen. */
import { vul } from '../meldingen';
import { snelVan } from '../nummers';
import { vraag } from '../vragen';
import { EXTERN } from '../zorg';
import { gesprekNu, groet, id, logt, noteer, wieNr, zaakVan } from './basis';
import { beller, gebied, nummerVan, zegt } from './bellers';
import { eigenTekst, geefInfo, nogOpen, vraagBuiten } from './buiten';
import { antwoordOp, bekend, belAf, feiten, nieuwIncident, openingVan, ophangen, wordtEcht } from './gesprek';
import type { Actie, Gesprek, Spel } from './types';
import { kanBellen, teVertellen } from './vertel';

function inWacht(s: Spel, g: Gesprek): void {
  g.status = 'wacht';
  g.wachtOp = s.tijd;
  zegt(s, g, 'j', g.extern ? 'Een moment, ik kom zo bij u terug.' : 'Blijf aan de lijn, ik kom zo bij u terug.');
}
/** Geeft `false` als deze actie hier niet hoort. */
export function doeGesprek(s: Spel, a: Actie, wie: string): boolean {
  const i = 'incident' in a ? s.incidenten.find((x) => x.id === a.incident) : undefined;
  const g = gesprekNu(s, wie);
  const nr = wieNr(wie);
  switch (a.d) {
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
      if (g) inWacht(s, g);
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
        n.soort === 'terug' ? `Ik belde net ook al. Er is nog niemand! ${openingVan(s, n)}` : openingVan(s, n),
      );
      logt(s, nr, `Oproep aangenomen, ${gebied(s, n)}`);
      break;
    }
    case 'wacht':
      if (g) {
        inWacht(s, g);
        logt(s, nr, `Beller in de wacht, ${gebied(s, g)}`);
      }
      break;
    case 'vertel': {
      const t = g && !g.bezig ? teVertellen(s, g).find((x) => x.wie === a.wie) : undefined;
      if (!g || !t) break;
      (g.verteld ??= []).push(t.wie);
      zegt(s, g, 'j', t.zin);
      zegt(s, g, 'b', antwoordOp(s, g, 'onderweg').tekst);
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
      // Denkt de beller nog na over wat je net zei, dan hoort dit daar gewoon bij.
      if (g?.bezig && !g.extern && a.tekst.trim()) {
        const vorige = g.regels.findLast((q) => q.w === 'j');
        if (vorige) vorige.t = `${vorige.t} ${a.tekst.trim()}`.slice(0, 600);
        g.vraagOp = s.tijd;
        break;
      }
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
      noteer(s, n, nr, `${n.melder}, ${gebied(s, g)}, ${nummerBekend(s, g) ? nummerVan(s, g) : 'nummer onbekend'}`);
      if (g.soort !== 'dubbel') noteer(s, n, nr, `Melder: ${openingVan(s, g)}`);
      if (g.soort !== 'dubbel')
        for (const v of bekendeInfo(s, g)) {
          const f = feiten(s, g, v);
          if (f) noteer(s, n, nr, f);
        }
      break;
    }
    case 'koppel':
      if (g && i && !g.incident) {
        g.incident = i.id;
        s.actief[wie] = i.id;
        wordtEcht(s, i, g.zaak);
        noteer(
          s,
          i,
          nr,
          `${i.zaak !== g.zaak ? 'Melding gekoppeld' : g.weer ? 'Melder belt opnieuw' : 'Tweede melder, zelfde incident'}: ${g.gevraagd.includes('naam') ? beller(s, g).naam : 'naam onbekend'}`,
        );
        zegt(s, g, 's', `Gekoppeld aan ${i.id}`);
      }
      break;
    case 'bel': {
      if (!i || !kanBellen(s, wie)) break;
      // Zit je met een beller aan de lijn, dan blijft die hangen terwijl jij belt.
      if (g) inWacht(s, g);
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
      if (eerst && !nummerBekend(s, eerst)) break;
      if (eerst && !s.incidenten.some((x) => x.zaak === eerst.zaak && x.status === 'open')) {
        belAf(s, eerst, wie);
        break;
      }
      const q = eerst ? s.incidenten.find((x) => x.zaak === eerst.zaak && x.status === 'open')! : i;
      if (!q || (!eerst && !terugTeBellen(s, q.zaak))) break;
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
    default:
      return false;
  }
  return true;
}
