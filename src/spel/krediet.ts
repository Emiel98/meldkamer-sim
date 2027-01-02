import { eigenPost } from './diensten';
import type { Dienst, Rol } from './eenheden';
import { BOUWBIJ } from './bouw';
import {
  boekt,
  bouwKlaar,
  doeKorps,
  isVoor,
  lesMinuten,
  lesOpen,
  neemAan,
  pastBij,
  nieuweNaam,
  oefenKlaar,
  OPLEIDING,
  POSTSOORT,
  postPrijs,
  WAGEN,
  koopbaar,
  wagenPrijs,
  type Korps,
  type KorpsActie,
  type Spec,
} from './korps';
import { metPremium, schrijf, type Beurs, type Muntregels, munten } from './munten';
import type { Nederland } from './nederland';
import { UITVOERING, type Uitvoering } from './uitvoering';
import { groeiRegels, regels } from './regels';
import { tredeVan } from './groei';
import { heeftPremium, type Premium } from './premium';

/** Credits verdienen en uitgeven aan je korps en aan een melding. De winkel zelf staat in `munten.ts`. De server rekent hiermee af; het scherm gebruikt dezelfde functies om de prijs te tonen. */
export type Uitgave =
  | { d: 'wagen'; rol: Rol; type?: Uitvoering; post: string }
  | { d: 'post'; id: string }
  | /** iemand die de opleiding al heeft */ { d: 'mens'; spec: Spec; post: string }
  | /** een lopende opleiding is meteen klaar */ { d: 'les'; id: string }
  | /** een lopende oefening is meteen klaar */ { d: 'oefen'; id: string }
  | /** wat er op deze post wordt gebouwd, is meteen klaar */ { d: 'bouw'; id: string };

const naarCredits = (r: Muntregels, euro: number): number => Math.max(1, Math.ceil(euro / r.veld.koers));
const isSpec = (v: unknown): v is Spec => typeof v === 'string' && Object.hasOwn(OPLEIDING, v);
/** Wat iets nu kost, of waarom het niet kan. */
export function creditprijs(
  r: Muntregels,
  k: Korps,
  u: Uitgave,
  nl: Nederland,
  nu: number,
): { prijs: number; wat: string; /** wat het korps in euro zou betalen */ euro?: number } | { fout: string } {
  const uit = { fout: 'Dit kan nu niet met credits.' };
  if (!r.aan) return { fout: 'Credits staan nu uit.' };
  switch (u.d) {
    case 'wagen': {
      if (
        !r.artikel.voertuig.aan ||
        !Object.hasOwn(WAGEN, u.rol) ||
        (u.type !== undefined && !(Object.hasOwn(UITVOERING, u.type) && UITVOERING[u.type].rol === u.rol))
      )
        return uit;
      if (!koopbaar(u.rol, u.type)) return uit;
      const b = wagenPrijs(k, u.rol, nu, u.type);
      return b > 0
        ? { prijs: naarCredits(r, b), wat: 'Voertuig gekocht', euro: b }
        : { fout: 'Dit voertuig is nu gratis. Daar heb je geen credits voor nodig.' };
    }
    case 'post': {
      const p = nl.opPost.get(u.id);
      if (!r.artikel.post.aan || !p) return uit;
      const b = postPrijs(p.soort, nu, k);
      return b > 0
        ? { prijs: naarCredits(r, b), wat: `Post ${p.naam}`.slice(0, 60), euro: b }
        : { fout: 'Deze post is nu gratis. Daar heb je geen credits voor nodig.' };
    }
    case 'mens': {
      if (!r.veld.mensAan || !isSpec(u.spec) || !lesOpen(u.spec)) return uit;
      const m = lesMinuten(u.spec),
        v = r.veld;
      return {
        prijs: m <= v.mensKort ? v.mensPrijs1 : m <= v.mensLang ? v.mensPrijs2 : v.mensPrijs3,
        wat: `${OPLEIDING[u.spec].titel} aangenomen`,
      };
    }
    case 'les': {
      const m = k.mensen.find((x) => x.id === u.id);
      if (!r.veld.lesAan || !m) return uit;
      if (!m.les || m.les.klaar <= nu) return { fout: 'Deze opleiding is al klaar. Je hebt niets betaald.' };
      return {
        prijs: Math.ceil((m.les.klaar - nu) / (r.veld.lesPer * 60_000)) * r.veld.lesPrijs,
        wat: `Opleiding ${m.naam} afgemaakt`.slice(0, 60),
      };
    }
    case 'oefen': {
      const w = k.wagens.find((x) => x.id === u.id);
      if (!r.veld.lesAan || !w) return uit;
      if (!w.oefen || w.oefen.klaar <= nu) return { fout: 'Deze oefening is al klaar. Je hebt niets betaald.' };
      return {
        prijs: Math.ceil((w.oefen.klaar - nu) / (r.veld.lesPer * 60_000)) * r.veld.lesPrijs,
        wat: `Oefening ${w.id} afgemaakt`,
      };
    }
    case 'bouw': {
      const b = k.bouw?.[u.id]?.bezig,
        p = nl.opPost.get(u.id);
      if (!r.veld.bouwAan || !p || !k.posten.includes(u.id)) return uit;
      if (!b || b.klaar <= nu) return { fout: 'Deze uitbreiding is al klaar. Je hebt niets betaald.' };
      return {
        prijs: Math.ceil((b.klaar - nu) / (r.veld.bouwPer * 60_000)) * r.veld.bouwPrijs,
        wat: `${BOUWBIJ[p.soort][b.deel]!} ${p.plaats} afgebouwd`.slice(0, 60),
      };
    }
    default:
      return uit;
  }
}
/** Geeft credits uit. Lukt de keuze zelf niet, dan kost het niets. `hoogst` is de prijs die de speler zag. */
export function besteed(
  r: Muntregels,
  x: { beurs: Beurs; korps: Korps },
  u: Uitgave,
  hoogst: number,
  nl: Nederland,
  nu: number,
  ref: string,
): { beurs: Beurs; korps: Korps; wat: string } | { fout: string } {
  const al = x.beurs.log.find((q) => q.ref === ref);
  if (al) return { ...x, wat: al.wat };
  const p = creditprijs(r, x.korps, u, nl, nu);
  if ('fout' in p) return p;
  if (p.prijs > hoogst) return { fout: `De prijs is veranderd. Het kost nu ${munten(p.prijs)}.` };
  if (x.beurs.saldo < p.prijs) return { fout: `Je komt ${munten(p.prijs - x.beurs.saldo)} tekort.` };
  let korps = structuredClone(x.korps);
  if (u.d === 'wagen' || u.d === 'post') {
    // Het bedrag komt er eerst bij en gaat er dan af, zodat het saldo gelijk blijft en de boekingen kloppen.
    boekt(korps, nu, 'Betaald met credits', p.euro!, 'credits');
    const a: KorpsActie =
        u.d === 'post'
          ? { d: 'post', id: u.id }
          : { d: 'wagen', rol: u.rol, ...(u.type ? { type: u.type } : {}), post: u.post },
      n = doeKorps(korps, a, nl, nu, 1, !!r.veld[u.d === 'post' ? 'postBoven' : 'wagenBoven']);
    if ('fout' in n) return n;
    korps = n.k!;
  } else if (u.d === 'mens') {
    const post = korps.posten.includes(u.post) ? nl.opPost.get(u.post) : undefined,
      d: Dienst = post ? POSTSOORT[post.soort].d : OPLEIDING[u.spec].d;
    if (!post || !isVoor(u.spec, d) || !pastBij(u.spec, eigenPost(post.soort)))
      return { fout: 'Kies een eigen post van deze dienst.' };
    if (korps.mensen.length >= 300) return { fout: 'Meer dan 300 mensen kan niet.' };
    neemAan(korps, d, { id: `c${ref}`, naam: nieuweNaam(korps, d), spec: u.spec }, post.id, eigenPost(post.soort));
  } else if (u.d === 'bouw') bouwKlaar(korps, u.id);
  else if (u.d === 'oefen')
    oefenKlaar(
      korps,
      korps.wagens.find((q) => q.id === u.id)!,
    );
  else {
    const m = korps.mensen.find((q) => q.id === u.id)!;
    if (!m.spec.includes(m.les!.spec)) m.spec.push(m.les!.spec);
    delete m.les;
  }
  const beurs = schrijf(x.beurs, -p.prijs, p.wat, nu, ref);
  return 'fout' in beurs ? beurs : { beurs, korps, wat: p.wat };
}

/* ---------- Verdienen ---------- */
/** Zet erbij wat een speler verdiende. Dit mag zo vaak als je wilt: alles telt één keer, ook als iemand opnieuw begint. */
export function verdien(b: Beurs, k: Korps, r: Muntregels, nu: number): Beurs {
  const v = r.veld;
  if (!r.aan || !v.verdienAan) return b;
  const gehad = new Set(b.gehad),
    trede = groeiRegels().aan ? tredeVan(groeiRegels(), k) : (k.trede ?? 1);
  let n = b;
  const geef = (aantal: number, wat: string): void => {
    if (!aantal) return;
    const x = schrijf(n, aantal, wat, nu);
    if (!('fout' in x)) n = x;
  };
  if (!gehad.has('start')) {
    gehad.add('start');
    geef(v.bijStart, 'Start van je korps');
  }
  // Treden van voor de credits tellen niet mee.
  const was = b.trede ?? trede;
  if (trede > was) geef(v.bijTrede * (trede - was), 'Nieuwe trede van je korps');
  const w = k.opdr?.w ?? 0;
  for (const id of Object.keys(k.opdr?.klaar ?? {})) {
    if (gehad.has(`w${w}-${id}`)) continue;
    gehad.add(`w${w}-${id}`);
    geef(v.bijWeek, 'Weekopdracht gehaald');
  }
  // Een ereteken blijft staan, dus wie opnieuw begint, krijgt deze credits geen tweede keer.
  for (const [id, e] of Object.entries(k.seizoen?.ere ?? {}))
    if (e.munt && !gehad.has(`z-${id}`)) {
      gehad.add(`z-${id}`);
      geef(e.munt, `${e.naam}: alles gevonden`);
    }
  if (n === b && gehad.size === (b.gehad?.length ?? 0) && b.trede === Math.max(was, trede)) return b;
  // Van weken die voorbij zijn, hoeft niets meer bewaard te blijven.
  return {
    ...n,
    trede: Math.max(was, trede),
    gehad: [...gehad].filter((q) => !/^w\d/.test(q) || Number(/^w(\d+)/.exec(q)![1]) >= w - 1),
  };
}

/** Dagen premium van een seizoensactie. Elke actie telt één keer. */
export function seizoenPremium(
  b: Beurs,
  p: Premium | undefined,
  k: Korps,
  nu: number,
): { beurs: Beurs; premium?: Premium } | null {
  const nieuw = Object.entries(k.seizoen?.ere ?? {}).filter(([id, e]) => e.prem && !b.gehad?.includes(`p-${id}`));
  if (!nieuw.length) return null;
  let premium = p;
  for (const [, e] of nieuw) premium = metPremium(premium, e.prem!, nu) ?? premium;
  return {
    beurs: { ...b, gehad: [...(b.gehad ?? []), ...nieuw.map(([id]) => `p-${id}`)] },
    ...(premium && premium !== p ? { premium } : {}),
  };
}

/* ---------- Een melding eerder afronden ---------- */
/** Eén kenmerk per incident, zodat dezelfde melding nooit twee keer credits kost. */
export function afrondRef(dienst: string, incident: string): string {
  let h = 2166136261;
  for (const c of dienst) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return `af_${h.toString(36)}_${incident.replace(/\W/g, '')}`.slice(0, 40);
}
export const isAfrondRef = (v: unknown): v is string => typeof v === 'string' && /^af_[a-z0-9]{1,8}_\w{1,28}$/.test(v);
/** Hoort dit kenmerk bij dit incident? */
export const vanIncident = (ref: string, incident: string): boolean => ref.endsWith(`_${incident.replace(/\W/g, '')}`);
/** Wat afronden kost als het nog zo lang duurt. Nul is gratis, `null` is niet mogelijk. */
export function afrondPrijs(
  r: Muntregels,
  premium: Premium | null | undefined,
  sec: number,
  nu: number,
): number | null {
  const v = r.veld;
  if (!r.aan || !v.afrondAan) return null;
  if (heeftPremium(premium, nu) || (v.afrondGratis && !regels().premium?.aan)) return 0;
  return sec <= v.afrondKort * 60 ? v.afrondPrijs1 : sec <= v.afrondLang * 60 ? v.afrondPrijs2 : v.afrondPrijs3;
}
