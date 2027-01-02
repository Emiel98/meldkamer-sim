/**
 * Leest meldingen uit gewone tekst, zodat een verhaal makkelijk te schrijven en te lezen is.
 *
 * # id soort[,soort] prio v34 bang stil [uur=8-20] [maand=4-9] [terrein=sport] [duur=600] [binnen=720] [groot=2/1/alert] [tip] [aed]
 * @ bij de ingang          een aanwijzing; zonder deze regel is het een huisnummer
 * > De beller zegt dit als eerste.
 * ? Kort wat er is gebeurd, voor het kladblok
 * gebeurd: antwoord        een vraag en het antwoord; met een ! erachter moet je dit zeker vragen
 * +rustig: antwoord        een aanwijzing die deze beller helpt
 * = TS2 PO AMB             wat er nodig is; PO is politie of verkeerspolitie
 * - Wat de eerste eenheid ziet.
 * ~ Wat later nodig blijkt => AMB
 * ^ Het wordt erger => TS3 HW prio1 na60 grip2 alert:weg slechter:Hartstilstand
 * < Wat de beller dan zegt als er nog niemand is.
 * * wat/CODE/AFD/kleur/20-30[/blijft]
 * x net gemeente           instanties
 * v 1 Man van 34, inbraak matig=0 slecht=0
 * ! verwijs                geen spoed; of een instantie, zoals: ! dier
 * ! vergist                per ongeluk gebeld; navragen is genoeg
 * 1 goed  2 matig  3 slecht
 */
import type { Nodigrol } from '../eenheden';
import type { Alertadvies, Erger, Gemoed, Griptrap, Geluid, Melding, Nodig, SoortId } from '../meldingen';
import { M } from '../nog';
import { metVervanger } from '../nodig';
import { isAdvies, isTrap } from '../omgeving';
import { leeftijdVan, sekseVan, wieIs } from '../persoon';
import { VRAGEN } from '../vragen';
import type { ExternId, Sjabloon } from '../zorg';

const PLEK = [
  'arnhem-apeld',
  'nijm-graaf',
  'elst-dorp',
  'huissen-lang',
  'arnhem-huis',
  'bemmel-dorp',
  'nijm-hatert',
  'velp-hoofd',
  'zevenaar-markt',
  'nijm-weurt',
  'duiven-rijks',
  'wijchen-oost',
  'oosterbeek-utr',
  'elst-zuid',
  'arnhem-velper',
  'zetten-hoofd',
  'nijm-singel',
  'westerv-dorp',
  'heteren-dorp',
  'arnhem-steen',
  'nijm-molen',
  'bemmel-kink',
  'lent-laauwik',
];
const mengel = (id: string): number => [...id].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);
const fout = (id: string, t: string): never => {
  throw new Error(`Melding ${id}: ${t}`);
};
const KENT = new Set(VRAGEN.map((v) => v.id));

/** `TS2 PO AMB` wordt een lijst eenheden. */
const rollen = (id: string, t: string): Nodig[] =>
  t
    .split(/\s+/)
    .filter(Boolean)
    .map((x) => {
      const r = /^([A-Z]+?)(\d)?$/.exec(x) ?? fout(id, `eenheid ${x}`),
        n = Number(r[2] ?? 1);
      return { rol: metVervanger(r[1] === 'PO' ? 'NH' : (r[1] as Nodigrol), r[1] === 'PO'), n };
    });
function erger(id: string, t: string): Erger {
  const [tekst, rest = ''] = t.split(' => '),
    [voor, slechter] = rest.split('slechter:'),
    woorden = voor.trim().split(/\s+/).filter(Boolean),
    getal = (k: string): number | undefined => {
      const x = woorden.find((w) => w.startsWith(k));
      return x ? Number(x.slice(k.length)) : undefined;
    },
    na = getal('na'),
    prio = getal('prio'),
    grip = getal('grip'),
    alert = woorden.find((w) => w.startsWith('alert:'))?.slice(6);
  if (grip !== undefined && !isTrap(grip)) fout(id, `grip${grip}`);
  if (alert !== undefined && !isAdvies(alert)) fout(id, `alert:${alert}`);
  return {
    tekst: tekst.trim(),
    nodig: rollen(id, woorden.filter((w) => !/^((na|prio|grip)\d|alert:)/.test(w)).join(' ')),
    ...(na ? { na } : {}),
    ...(prio ? { prio: prio as 1 | 2 } : {}),
    ...(grip ? { grip: grip as Griptrap } : {}),
    ...(alert ? { alert: alert as Alertadvies } : {}),
    ...(slechter ? { slechter: slechter.trim(), na: na ?? 60 } : {}),
  };
}
function patient(id: string, t: string): Sjabloon {
  const [wat, code, afd, kleur, oud, blijft] = t.split('/');
  if (!oud) fout(id, `patiënt ${t}`);
  const [van, tot] = oud.split('-').map(Number);
  return {
    wat,
    code,
    afd: afd as Sjabloon['afd'],
    kleur: Number(kleur) as Sjabloon['kleur'],
    oud: [van, tot],
    ...(blijft ? { mee: false } : {}),
  };
}
/** Wat iedereen kan zeggen als het verhaal er niets over vertelt. */
const GEWOON: Record<string, string> = {
  veilig: 'Ja, ik sta veilig.',
  wapens: 'Nee, geen wapens gezien.',
  aantal: 'Volgens mij is er niemand gewond.',
};

function eenMelding(blok: string): Melding {
  const [kop, ...regels] = blok.split('\n').map((x) => x.trim()),
    [id, soorten, prio, a, gemoed, geluid, ...opties] = kop.split(/\s+/),
    o = Object.fromEntries(opties.map((x) => [x.split('=')[0], x.split('=')[1] ?? '1'])),
    antw: Record<string, string> = {},
    feit: Record<string, string> = {},
    sleutel: string[] = [],
    zeg: string[] = [],
    pat: Sjabloon[] = [],
    ergers: Erger[] = [],
    slot: string[] = [];
  let plek = '',
    opening = '',
    nodig: Nodig[] = [],
    eerste = '',
    later: Melding['later'],
    extern: ExternId[] | undefined,
    verdacht: Melding['verdacht'],
    geen = '';
  for (const r of regels) {
    if (!r) continue;
    const t = r.slice(1).trim();
    if (r[0] === '@') plek = t;
    else if (r[0] === '>') opening = t;
    else if (r[0] === '?') feit.gebeurd = t;
    else if (r[0] === '=') nodig = rollen(id, t);
    else if (r[0] === '-') eerste = t;
    else if (r[0] === '~') later = { tekst: t.split(' => ')[0], nodig: rollen(id, t.split(' => ')[1]) };
    else if (r[0] === '^') {
      const e = erger(id, t);
      // Meer haast dan prioriteit 1 bestaat niet.
      if (e.prio && e.prio >= Number(prio)) delete e.prio;
      ergers.push(e);
    } else if (r[0] === '<') ergers[ergers.length - 1].beller = t;
    else if (r[0] === '*') pat.push(patient(id, t));
    else if (/^x /.test(r)) extern = t.split(/\s+/) as ExternId[];
    else if (/^v \d/.test(r)) {
      const matig = /matig=(\d)/.exec(t),
        slecht = /slecht=(\d)/.exec(t),
        pak = { ...(matig ? { matig: Number(matig[1]) } : {}), ...(slecht ? { slecht: Number(slecht[1]) } : {}) };
      verdacht = {
        n: Number(t[0]),
        wie: t
          .slice(1)
          .replace(/ (matig|slecht)=\d/g, '')
          .trim(),
        ...(matig || slecht ? { pak } : {}),
      };
    } else if (r[0] === '!') geen = t;
    else if (/^[123] /.test(r)) slot[Number(r[0]) - 1] = t;
    else {
      const q = /^(\+)?([a-z]+)(!)?: (.+)$/.exec(r) ?? fout(id, r);
      if (!KENT.has(q[2])) fout(id, `vraag ${q[2]}`);
      antw[q[2]] = q[4];
      if (q[3]) sleutel.push(q[2]);
      if (q[1]) zeg.push(q[2]);
    }
  }
  const h = mengel(id),
    [een, twee] = [PLEK[h % PLEK.length], PLEK[(h + 7) % PLEK.length]],
    nr = (n: number): string => plek || String(301 + ((h >>> n) % 90)),
    vergist = geen === 'vergist',
    verwijst = vergist || geen === 'verwijs' || geen === 'huisarts',
    [schaal, grip, alert] = (o.groot ?? '').split('/');
  for (const [k, x] of Object.entries(GEWOON)) if (!(k === 'aantal' && pat.length)) antw[k] ??= x;
  const m = M(
    id,
    soorten.split(',') as SoortId[],
    Number(prio) as 1 | 2 | 3,
    `${a} ${gemoed as Gemoed} ${geluid as Geluid}`,
    [een, nr(3), twee, nr(9)],
    opening,
    antw,
    feit,
    sleutel.join(' '),
    {
      nodig,
      eerste,
      goed: slot[0],
      matig: slot[1],
      slecht: slot[2],
      ...(zeg.length ? { zeg } : {}),
      ...(later ? { later } : {}),
      ...(verdacht ? { verdacht } : {}),
      ...(vergist ? { geen: 'verwijs' as const, vergist, zeg: [] } : {}),
      ...(verwijst && !vergist ? { geen: geen as 'verwijs' | 'huisarts', zeg: [geen] } : {}),
      ...(geen && !verwijst ? { buiten: geen as ExternId, extern: [geen as ExternId] } : {}),
      ...(extern ? { extern } : {}),
      ...(pat.length ? { pat } : {}),
      ...(ergers.length ? { erger: ergers } : {}),
      ...(o.terrein ? { terrein: o.terrein as Melding['terrein'] } : {}),
      ...(o.duur ? { duur: Number(o.duur) } : {}),
      ...(o.binnen ? { binnen: Number(o.binnen) } : {}),
      ...(o.weer ? { weer: (o.weer === '1' ? 'regen' : o.weer) as Melding['weer'] } : {}),
      ...(o.lijn ? { lijn: o.lijn as Melding['lijn'] } : {}),
      ...(o.na ? { na: o.na.split(',') as SoortId[] } : {}),
      ...(o.tip ? { tip: true } : {}),
      ...(o.aed ? { aed: true } : {}),
      ...(schaal
        ? {
            groot: {
              schaal: Number(schaal),
              ...(Number(grip) ? { grip: Number(grip) } : {}),
              ...(alert ? { alert: true } : {}),
            },
          }
        : {}),
    },
  );
  const van = (t: string): [number, number] => t.split('-').map(Number) as [number, number];
  if (o.uur) m.uur = van(o.uur);
  if (o.maand) m.maand = van(o.maand);
  // Eén patiënt met een leeftijd: dan staat in het kladblok meteen wie het is.
  const n = pat.length === 1 ? leeftijdVan(m) : undefined,
    s = sekseVan(m);
  if (/maand|weken/i.test(antw.leeftijd ?? '') && pat.length === 1)
    feit.leeftijd = `Baby, ${antw.leeftijd.replace(/[.!]/g, '').toLowerCase()}`;
  if (n !== undefined) feit.leeftijd = s ? `${wieIs({ sekse: s, oud: n })}, ${n} jaar` : `${n} jaar`;
  return m;
}
/** Een lege regel scheidt twee meldingen. */
export const lees = (tekst: string): Melding[] =>
  tekst
    .split(/\n\s*\n/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => eenMelding(x.replace(/^# /, '')));
