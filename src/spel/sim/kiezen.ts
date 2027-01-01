/** Welke eenheden er kunnen gaan, het voorstel en wat er nog mist. */
import { heeftRol } from '../uitvoering';
import { isBus, rollenVan } from '../meenemen';
import { kanHeen, uitrukNaar } from '../vak';
import { rijMaal } from '../bijzonder';
import { liters } from '../tank';
import { type Eenheid, eigenVloot, type Nodigrol, vast, type Vast, rechtuit, vliegt, nodigVraag } from '../eenheden';
import { afstandM, plek } from '../gebied';
import { type Melding, melding, type Nodig, soort, type Waar } from '../meldingen';
import { bijElkaar, metEn } from '../nodig';
import { type Prio, ritSec, type Routes, schatRit, VAART, vertrekMaal, VLIEGT, wagensoort } from '../route';
import { eenheid, zaakVan } from './basis';
import { kanRol, metBak } from './rooster';
import type { Incident, Porto, Spel, Zaak } from './types';

export const vrij = (e: Eenheid): boolean => ['VR', 'OP', 'TR', 'SB'].includes(e.status);

/** Kan er nu een andere bak op dit haakarmvoertuig? Alleen op zijn eigen post, en niet als zijn werk bij een open incident nog telt. */
export const kanBak = (s: Spel, e: Eenheid): boolean =>
  !!vast(e.id).bakken &&
  e.status === 'OP' &&
  e.plek === vast(e.id).thuis &&
  !e.rit &&
  !e.oefent &&
  !s.incidenten.some((i) => i.status === 'open' && s.zaken[i.zaak]?.geweest.includes(e.id));

export const mag = (s: Spel, e: Eenheid): boolean =>
  (vrij(e) && !e.oefent) ||
  (s.opties.azMee && e.status === 'AZ' && !e.wacht) ||
  (s.opties.buitenMee && e.status === 'BD' && !vast(e.id).weg && !e.stuk && !e.oefent);

/** Kan deze eenheid nu mee naar deze plek? */
export const kanMee = (s: Spel, e: Eenheid, naar?: string): boolean =>
  mag(s, e) && (!naar || kanHeen(vast(e.id), naar));

/** Valt er hier iemand op te halen? Dan mag een arrestantenbus heen: bij arrestantenvervoer, of als een eenheid om plek voor een verdachte vroeg. */
export const haaltOp = (s: Spel, i: Incident): boolean => {
  const z = s.zaken[i.zaak];
  return i.soort === 'arrestant' || !!z?.celauto || !!z?.vervoer;
};
/** Mag deze eenheid naar dit incident? Een arrestantenbus gaat alleen verdachten halen. */
export const magHeen = (s: Spel, i: Incident, e: Eenheid): boolean => !isBus(vast(e.id)) || haaltOp(s, i);

/** Geschatte tijd tot aankomst, inclusief uitrukken. Met een echte route als die er is, en bij de gekozen prioriteit. */
export function schatting(e: Eenheid, naar: string, r?: Routes, prio: Prio = 1, rijtijd = 100): number {
  const v = vast(e.id),
    op = (e.status === 'OP' || e.status === 'BD' ? uitrukNaar(v, naar) : 10) * vertrekMaal(prio) + (e.bakTijd ?? 0),
    ll = plek(naar).ll;
  if (rechtuit(v)) return op + afstandM(e.ll, ll) / (vliegt(v) ? VLIEGT : VAART);
  const rt = r && !e.rit && e.plek !== naar ? r(e.plek, naar) : null;
  const w = { prio, soort: wagensoort(v) };
  return op + (rt ? ritSec(rt, w) : schatRit(e.ll, ll, w)) * (rijtijd / 100);
}

export interface Keus {
  rol: Nodigrol;
  eenheid?: string;
  tijd?: number;
  uitruk?: number;
  echt?: boolean;
  anders: { id: string; tijd: number }[];
}

/** Heb je een soort voertuig niet, of is er geen vrij, dan doet een ander het ook. */
export const VERVANGT: Partial<Record<Nodigrol, Nodigrol>> = { ZA: 'AMB', RR: 'AMB', VK: 'NH', HG: 'NH', KM: 'NH' };

/** Voor hoeveel voertuigen van deze soort dit voertuig telt. */
const telt = (id: string, rol: Nodigrol): number => rollenVan(vast(id)).filter((x) => x === rol).length;
/** Wie zijn werk hier al deed en weer weg is, hoeft niet nog een keer. Ligt er nog een patiënt die mee moet, dan is er wel weer een ambulance nodig. */
export function klaarEnWeg(s: Spel, i: Incident): string[] {
  const wacht = s.patienten.some((p) => p.zaak === i.zaak && p.status === 'plaats' && p.mee && !p.eenheid);
  return (s.zaken[i.zaak]?.geweest ?? []).filter((x) => !wacht || !['AMB', 'ZA'].includes(vast(x).rol));
}
/** Het voorstel, met uitleg per regel: wie, hoe snel, en wie de volgende keuze was. */
export function uitleg(s: Spel, i: Incident, r?: Routes, rollen?: Nodigrol[], zonder: string[] = []): Keus[] {
  if ((!i.soort && !rollen) || !i.plek) return [];
  const uit: Keus[] = [],
    waar = i.plek,
    op = new Map<string, Nodigrol>(),
    pr = i.prio ?? 2,
    weg = klaarEnWeg(s, i);
  const lijst: [Nodigrol, number][] = rollen ? [[rollen[0], 1]] : soort(i.soort!).inzet;
  for (const [eigen, n] of lijst) {
    const kan = (x: Nodigrol): boolean =>
        s.eenheden.some((e) => heeftRol(vast(e.id), [x]) && kanMee(s, e, waar) && magHeen(s, i, e) && !op.has(e.id)),
      ander = VERVANGT[eigen],
      rol = !rollen && ander && !kan(eigen) && kan(ander) ? ander : eigen;
    if (!rollen && !kanRol([rol]) && !metBak(rol)) continue;
    const over = rollen
      ? 1
      : n -
        [...new Set([...i.eenheden, ...weg])].reduce((q, x) => q + telt(x, rol), 0) -
        [...op].filter(([x, voor]) => voor !== rol && rollenVan(vast(x)).includes(voor) && heeftRol(vast(x), [rol]))
          .length;
    const tank = (id: string): number => Number(liters(vast(id)) > 0),
      // Valt er iemand op te halen, dan is een arrestantenbus de eerste keus.
      bus = (id: string): number => -Number(isBus(vast(id))),
      goed = (x: Vast) => (rollen ? heeftRol(x, rollen) : heeftRol(x, [rol])),
      kand = s.eenheden
        .filter(
          (x) => kanMee(s, x, waar) && magHeen(s, i, x) && goed(vast(x.id)) && !op.has(x.id) && !zonder.includes(x.id),
        )
        .map((x) => ({ x, grof: schatting(x, waar, undefined, pr, rijMaal(s, vast(x.id)) * 100) }))
        .sort((a, b) => bus(a.x.id) - bus(b.x.id) || a.grof - b.grof)
        .slice(0, 6)
        .map(({ x }) => ({
          id: x.id,
          tijd: schatting(x, waar, r, pr, rijMaal(s, vast(x.id)) * 100),
          echt: !!r && !x.rit && !!r(x.plek, waar),
          uitruk:
            (x.status === 'OP' || x.status === 'BD' ? uitrukNaar(vast(x.id), waar) : 10) * vertrekMaal(pr) +
            (x.bakTijd ?? 0),
        }))
        // Voor watertransport gaat een wagen met een tank voor een slangenwagen of pomp.
        .sort((a, b) => (rol === 'WT' ? tank(b.id) - tank(a.id) : 0) || bus(a.id) - bus(b.id) || a.tijd - b.tijd);
    // Een ambulance met meer plek telt voor meer.
    for (let k = 0, extra = 0; k + extra < over; k++) {
      const c = kand[k];
      if (c) {
        op.set(c.id, rol);
        extra += Math.max(1, telt(c.id, rol)) - 1;
      }
      uit.push({
        rol,
        eenheid: c?.id,
        tijd: c?.tijd,
        uitruk: c?.uitruk,
        echt: c?.echt,
        anders: kand.slice(over, over + 3).map(({ id: q, tijd }) => ({ id: q, tijd })),
      });
    }
  }
  return uit;
}

export const voorstel = (s: Spel, i: Incident, r?: Routes, rollen?: Nodigrol[], zonder?: string[]): string[] =>
  uitleg(s, i, r, rollen, zonder).flatMap((x) => (x.eenheid ? [x.eenheid] : []));

/** Heeft wie deze eenheden stuurt nu iemand vrij voor wat er gevraagd wordt? */
export const ietsVrij = (s: Spel, i: Incident, p: Porto, mijn: (id: string) => boolean): boolean =>
  s.eenheden.some(
    (e) =>
      mijn(e.id) &&
      (p.hulp?.map((x) => x.rol) ?? [p.rol ?? []]).some((l) => heeftRol(vast(e.id), l)) &&
      kanMee(s, e, i.plek) &&
      magHeen(s, i, e),
  );

/** Alles waar een eenheid in één bericht om vroeg. Wat al gekozen is of daarna al ging, telt mee, zodat twee keer drukken niets dubbel kiest. */
export function voorstelBij(s: Spel, i: Incident, p: Porto, mag: (id: string) => boolean, r?: Routes): string[] {
  const gingAl = i.alarmen.filter((a) => a.t >= p.t).flatMap((a) => a.eenheden),
    gekozen = [...i.keuze],
    geenVrij = new Set<string>();
  for (let n = 0; n < 40; n++) {
    const al = [...new Set([...gingAl, ...gekozen])].flatMap((id) => rollenVan(vast(id))),
      mist = tekort(p.hulp ?? [], al).find((x) => !geenVrij.has(x.rol.join()));
    if (!mist) break;
    const [id] = voorstel(s, i, r, mist.rol, gekozen);
    if (id && mag(id)) gekozen.push(id);
    else geenVrij.add(mist.rol.join());
  }
  return gekozen;
}

/** Hoeveel van wat nodig is, er nog niet is. */
export function tekort(nodig: Nodig[], rollen: Nodigrol[]): Nodig[] {
  const over = [...rollen],
    uit: Nodig[] = [];
  for (const x of [...nodig].sort((a, b) => a.rol.length - b.rol.length)) {
    let k = x.n;
    for (const rol of x.rol)
      while (k > 0) {
        const j = over.indexOf(rol);
        if (j < 0) break;
        over.splice(j, 1);
        k--;
      }
    if (k > 0) uit.push({ rol: x.rol, n: k });
  }
  return uit;
}

/** Wat er van zo'n lijst echt moet komen. Wat je niet hebt, is nooit verplicht; iets lenen voor een andere melding verandert dat niet. */
export const samen = (l: Nodig[], zaak?: string, bus = false): Nodig[] => {
  const heb = eigenVloot(zaak).filter((v) => bus || !isBus(v));
  return bijElkaar(l).flatMap((x) => {
    const n = Math.min(x.n, heb.filter((v) => heeftRol(v, x.rol)).length);
    return n ? [n === x.n ? x : { ...x, n }] : [];
  });
};

/** Zei deze eenheid dat hij hier niets kan doen en teruggaat? Dan vraagt en meldt hij niets meer. */
export const gaatWeg = (i: Incident, id: string): boolean => !!i.niets?.includes(id);

/** Hulp om iemand te zoeken: een hond, soms met meer mensen, een boot of een helikopter. */
const ZOEKT: Nodigrol[] = ['HG', 'NH', 'VK', 'KM', 'WO', 'TS', 'HEP'];
const isHond = (x: Nodig): boolean => x.rol.every((r) => r === 'HG');
export const zoekhulp = (l: Nodig[]): boolean =>
  l.some(isHond) && l.every((x) => x.rol.every((r) => ZOEKT.includes(r)));
/** Wat een eenheid later nog vraagt. Is de gezochte persoon al van boven gezien, dan hoeft er geen zoekhulp meer bij. */
export const laterVan = (z: Zaak, m: Melding = melding(z.m)): Melding['later'] =>
  z.vond && m.later && zoekhulp(m.later.nodig) ? undefined : m.later;

export const nodigNu = (z: Zaak): Nodig[] => {
  const m = melding(z.m),
    later = laterVan(z, m),
    begin = z.vond && m.nodig.some((x) => !isHond(x)) ? m.nodig.filter((x) => !isHond(x)) : m.nodig;
  return samen(
    [...begin, ...(z.laterGemeld !== undefined && later ? later.nodig : []), ...z.extra],
    z.id,
    !!z.celauto || !!z.vervoer || !!m.cel,
  );
};

/** Zo begint een eenheid die alleen om een extra voertuig vraagt. */
export const NOGNODIG = 'Wij hebben hier nog';
/** Een zin waarin een eenheid om hulp vraagt. */
const VRAAGT = /\bgraag\b|\bnodig\b|\bkan\b/i;
export const opsomming = (l: Nodig[]): string =>
  metEn(l.map((x) => (x.n > 1 ? `${x.n} keer ` : '') + nodigVraag(x.rol[0])));
/** Wat er op de knop staat bij een vraag om hulp: bij meer voertuigen kiest hij ze allemaal. */
export const kiesTekst = (p: Porto): string => {
  const n = (p.hulp ?? []).reduce((q, x) => q + x.n, 0);
  return n > 1 ? 'alle hulp' : p.rol ? nodigVraag(p.rol[0]) : '';
};
/** Wat een eenheid later nog meldt. Hij vraagt alleen om wat jij zelf hebt of voor deze melding leende. */
export function laterTekst(z: Zaak): string {
  const { tekst: gewoon, weg, nodig } = melding(z.m).later!,
    tekst = z.hoe === 'slecht' && weg ? weg : gewoon,
    heb = samen(nodig, z.id);
  if (
    tekort(
      nodig,
      heb.flatMap((x) => Array<Nodigrol>(x.n).fill(x.rol[0])),
    ).length === 0
  )
    return tekst;
  const verhaal = tekst.split(/(?<=[.!?]) /).filter((q) => !VRAAGT.test(q));
  if (heb.length) verhaal.push(`Graag ${opsomming(heb)}.`);
  return verhaal.join(' ') || 'Wij lossen het hier zelf op.';
}

/** Dezelfde zin als er al iemand komt: wachten in plaats van vragen. */
export const wachtTekst = (t: string): string =>
  t.replace(/(^|[.!?] )Graag ((?:een|de|nog een) [^.!?]*?)( erbij)?(?=[.!?])/g, '$1Wij wachten op $2');

export const goedePlek = (i: Incident, w: Waar): boolean => i.plek === w.plek;

/** Wie er is geweest of er nu staat. Een ambulance die met een patiënt vertrok, telt mee. */
export const aanwezigen = (s: Spel, z: Zaak): Vast[] =>
  [
    ...new Set([
      ...s.incidenten
        .filter((x) => x.zaak === z.id && goedePlek(x, zaakVan(s, z.id).w))
        .flatMap((x) => x.eenheden)
        .filter((x) => eenheid(s, x).status === 'TP'),
      ...z.geweest,
    ]),
  ].map(vast);
export const aanwezig = (s: Spel, z: Zaak): Nodigrol[] => aanwezigen(s, z).flatMap(rollenVan);
