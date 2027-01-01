/** Wat de speler doet. De dienst zelf: tempo, voertuigen, instellingen, avonden en stoppen. */
import { isMaat } from '../ergermaat';
import { keurExtra, MEERSTRATEN } from '../straatzoek';
import { keurWeer } from '../bijzonder';
import { heeftDienst, keurUren, vast } from '../eenheden';
import { gebruikEigen, keurLijst, metLopend } from '../eigen';
import { keurAvondNu, metOudNieuw } from '../avond';
import { keurEventNu } from '../event';
import { plek, plekNaam } from '../gebied';
import { gebruik, keurInzet } from '../kamer';
import { lesAf } from '../les';
import { stuurbaar, waarVan, WAREN } from '../meldingen';
import { keurSnel } from '../nummers';
import { keurGrens } from '../premium';
import { type Routes } from '../route';
import { UITVOERING } from '../uitvoering';
import { keurTaken } from '../taken';
import { eenheid, EERST, EINDELOOS, logt, looptAf, uurNu, VAART } from './basis';
import { beoordeel, looptNog } from './cijfer';
import { doe } from './doen';
import { vrij } from './kiezen';
import { zend } from './porto';
import { gaOefenen, naarHuis } from './rijden';
import { heeftPlek, opnieuwPlannen, rust, verseWaar } from './rooster';
import { komtBinnen } from './stap';
import type { Actie, Spel } from './types';

/** Geeft `false` als deze actie hier niet hoort. */
export function doeDienst(s: Spel, a: Actie, r: Routes, wie: string): boolean {
  switch (a.d) {
    case 'plek': {
      const k = s.kamer,
        p = keurExtra(a.p);
      if (!k || !p || k.plekken.some((x) => x.id === p.id)) break;
      if (k.plekken.filter((x) => x.bij).length >= MEERSTRATEN) break;
      s.kamer = { ...k, plekken: [...k.plekken, p] };
      gebruik(s.kamer);
      break;
    }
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
    case 'bouw': {
      const k = s.kamer,
        bij = new Map(a.posten.map((x) => [x.id, x]));
      if (!k) break;
      s.kamer = {
        ...k,
        plekken: k.plekken.map((p) => {
          const x = bij.get(p.id),
            { cellen: _c, partner: _p, ...rest } = p;
          return x
            ? { ...rest, ...(x.cellen ? { cellen: x.cellen } : {}), ...(x.partner ? { partner: true as const } : {}) }
            : p;
        }),
        eenheden: k.eenheden.map((v) => {
          const x = bij.get(v.thuis),
            { bouw: _b, ...rest } = v;
          return x && !v.leen ? { ...rest, ...(x.bouw ? { bouw: x.bouw } : {}) } : v;
        }),
      };
      gebruik(s.kamer);
      break;
    }
    case 'oefen': {
      const ids = new Set(a.ids);
      for (const e of s.eenheden) {
        if (ids.has(e.id) === !!e.oefent) continue;
        if (ids.has(e.id)) {
          e.oefent = true;
          gaOefenen(s, e);
          continue;
        }
        delete e.oefent;
        const v = vast(e.id);
        if (e.status !== 'BD' || e.stuk !== undefined || v.weg || !heeftDienst(v, uurNu(s))) continue;
        e.status = rust(v);
        logt(s, e.id, 'Klaar met oefenen', { eenheid: e.id });
      }
      break;
    }
    case 'stal': {
      const k = s.kamer,
        v = k?.eenheden.find((x) => x.id === a.id),
        e = v && eenheid(s, a.id);
      if (!k || !v || !e || v.thuis === a.post || !k.plekken.some((p) => p.id === a.post)) break;
      s.kamer = {
        ...k,
        eenheden: k.eenheden.map((x) =>
          x.id === v.id
            ? {
                ...x,
                thuis: a.post,
                // Tijdens de dienst kan er een andere bak op zijn gezet.
                naam: x.bakken ? `${UITVOERING[x.type!].naam} ${plek(a.post).plaats}` : a.naam.slice(0, 60),
              }
            : x,
        ),
      };
      gebruik(s.kamer);
      if (e.status === 'BD') {
        e.plek = a.post;
        e.ll = plek(a.post).ll;
      } else if (vrij(e) && !e.voorpost) naarHuis(s, r, e);
      logt(s, e.id, `Staat voortaan op ${plekNaam(a.post)}`, { eenheid: e.id });
      break;
    }
    case 'uren': {
      const k = s.kamer,
        e = eenheid(s, a.id),
        u = a.uren && keurUren(a.uren);
      if (!k?.eenheden.some((x) => x.id === a.id) || !e || (a.uren && !u)) break;
      s.kamer = {
        ...k,
        eenheden: k.eenheden.map((x) => {
          if (x.id !== a.id) return x;
          const { uren: _u, ...q } = x;
          return u ? { ...q, uren: u } : q;
        }),
      };
      gebruik(s.kamer);
      const v = vast(a.id);
      // Wie de hele dag rijdt, hoort nu in dienst te zijn. De rest regelt het rooster zelf.
      if (!u && e.status === 'BD' && e.stuk === undefined && !e.oefent) {
        e.status = rust(v);
        logt(s, v.id, 'Komt in dienst', { eenheid: v.id });
      }
      if (!u) e.sa = e.sa?.filter((q) => q.soort !== 'uitmelden');
      if (!e.sa?.length) e.sa = undefined;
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
      delete s.avond;
      s.feestDoor = a.vanzelf ? 'klok' : 'speler';
      opnieuwPlannen(s);
      break;
    case 'avond': {
      const n = a.a ? keurAvondNu(a.a) : null;
      if (a.a && !n) break;
      if (metOudNieuw(n)) s.feest = 'oudnieuw';
      else delete s.feest;
      if (n) s.avond = n;
      else delete s.avond;
      s.feestDoor = a.vanzelf ? 'klok' : 'speler';
      opnieuwPlannen(s);
      break;
    }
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
      const x = stuurbaar().find((q) => q.id === a.m);
      if (!x || !heeftPlek(x) || !(a.w >= 0 && a.w < WAREN)) break;
      const w = x.jacht ? a.w : verseWaar(s, x, plek(waarVan(x, a.w).plek).plaats);
      komtBinnen(s, r, x.id, w, undefined, isMaat(a.e) ? a.e : undefined);
      break;
    }
    case 'stop':
      // Wat nog loopt, telt niet mee: stoppen mag altijd, en kost dus nooit een slecht cijfer.
      for (const z of Object.keys(s.zaken)) if (!looptNog(s, z)) beoordeel(s, z);
      s.afgelopen = true;
      break;
    default:
      return false;
  }
  return true;
}
