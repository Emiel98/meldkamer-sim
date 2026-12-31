/** Welke opgenomen zinnen bij wat een beller of eenheid zegt horen. Het opnemen zelf staat in `scripts/stemmen`. */
import { type Gemoed, JA, melding, MELDINGEN, type Melding, vul, type Waar, WEETNIET } from './meldingen';
import { GEWOONWEG, NIETBEGREPEN } from './praat';
import { instantieZin, instantieZinnen, losseZinnen, portoPakVan, portoZin, zinnenIn } from './opname-porto';
import type { Gesprek, Porto, Spel } from './sim/types';
import { EXTERNEN, type ExternId } from './zorg';
import { beller, dubbelVan, GERUST } from './sim/bellers';
import { zaakVan } from './sim/basis';

/** Een stem: man of vrouw, jong, midden of oud, en welke van de twee. Bijvoorbeeld `vo1`. */
export type Spreker = string;
export interface Pak {
  /** bestandsnaam in `public/opname` */ id: string;
  spreker: Spreker;
  gemoed: Gemoed | 'porto' | 'instantie';
  regels: string[];
}
/** Eén stukje geluid: de zin `tekst` uit pak `pak`. */
export interface Stuk {
  pak: string;
  tekst: string;
}
/** Zoveel stemmen zijn er per leeftijd, voor mannen en voor vrouwen. */
export const PERSOORT = 2;

const getal = (t: string): number => [...t].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const leeftijd = (oud: number): string => (oud < 30 ? 'j' : oud < 60 ? 'm' : 'o');
const sprekerVan = (id: string, stem: 'v' | 'm', oud: number): Spreker =>
  `${stem}${leeftijd(oud)}${getal(`${id}${stem}`) % PERSOORT}`;

/** Wat steeds anders is, zegt een beller niet hardop. Het staat wel in het gesprek. */
const DOOR: Record<string, string> = {
  naam: 'Mijn naam geef ik u door.',
  adres: 'Ik geef u het adres door.',
  straat: 'Ik geef u het adres door.',
  detail: 'Ik geef u door waar het is.',
  plaats: 'Ik geef u de plaats door.',
  nr: 'Ik geef u door wat er op het bordje staat.',
  naar: 'Ik geef u door waar het heen moet.',
  tijd: 'Ik geef u de tijd door.',
  tel: 'Ik geef u mijn nummer door.',
};
const GROETEN = ['Goedemorgen', 'Goedemiddag', 'Goedenavond', 'Goedenacht'],
  GROET = /^Goede(morgen|middag|navond|nacht)\b/;

/** Vaste stukjes die het spel voor of tussen de woorden van een beller zet. */
const TUSSEN = [
  'Ja!',
  'Ik belde net ook al!',
  'Ik belde net ook al. Er is nog niemand!',
  'O ja, nog iets:',
  'Begrepen. Ik luister naar u.',
  'Ik luister nog steeds. Wat wilt u weten?',
  'Hallo? Bent u er nog?',
  'Ja, hallo? Komen jullie eraan?',
  'Eén persoon.',
  'Weet u al wanneer er hulp komt?',
  'Kunt u al iemand sturen?',
  'Is er al hulp onderweg?',
];

/** Knipt een tekst in zinnen die samen worden opgenomen. Een zin met iets wisselends wordt een vaste zin uit `DOOR`. */
function knip(t: string): { vast: boolean; tekst: string }[] {
  const uit: { vast: boolean; tekst: string }[] = [];
  for (const zin of t.split(/(?<=[.!?])\s+/).filter(Boolean)) {
    const k = /\{(\w+)\}/.exec(zin)?.[1],
      vorige = uit[uit.length - 1];
    if (k) {
      const tekst = DOOR[k] ?? DOOR.adres;
      if (vorige?.tekst !== tekst) uit.push({ vast: true, tekst });
    } else if (vorige && !vorige.vast) vorige.tekst += ` ${zin}`;
    else uit.push({ vast: false, tekst: zin });
  }
  return uit;
}

/** Alles wat deze beller zelf kan zeggen, met de gaten er nog in. */
function zinnenVan(m: Melding, dubbel: boolean): string[] {
  const bron = dubbel ? m.dubbel : m,
    l = m.lastig;
  if (!bron) return [];
  return [
    ...(GROET.test(bron.opening) ? GROETEN.map((x) => bron.opening.replace(GROET, x)) : [bron.opening]),
    ...Object.values(bron.antw),
    ...(dubbel
      ? []
      : [
          ...(m.erger ?? []).flatMap((x) => x.beller ?? []),
          ...Object.values(l?.eerst ?? {}),
          ...(l?.kalmeer ? [...l.kalmeer.gil, l.kalmeer.dan] : []),
          ...(l?.draai ? [l.draai.zegt, ...Object.values(l.draai.antw)] : []),
        ]),
  ];
}
/** Wie bang is, kan in paniek raken, en iedereen kan kalmeren. De zinnen daarvoor moeten er dan ook zijn. */
const tonen = (g: Gemoed): Gemoed[] => [...new Set<Gemoed>([g, 'kalm', ...(g === 'bang' ? ['paniek' as const] : [])])];
/** Reacties die bij elke melding kunnen komen. */
const reacties = (g: Gemoed): string[] => [
  ...TUSSEN,
  GERUST,
  ...tonen(g).flatMap((x) => [
    ...WEETNIET[x],
    ...JA[x],
    ...NIETBEGREPEN[x],
    ...Object.values(GEWOONWEG).flatMap((z) => z[x]),
  ]),
];
const vastPak = (spreker: Spreker, g: Gemoed): string => `r-${spreker}-${g}`,
  eigenPak = (m: Melding, stem: 'v' | 'm', dubbel: boolean): string => `b-${m.id}-${stem}${dubbel ? '2' : ''}`,
  portoPak = (m: Melding): string => `p-${m.id}`;
/** Een brandmelder is een apparaat en geen mens. */
const spreekt = (m: Melding): boolean => m.lijn !== 'oms';
const portoZinnen = (m: Melding): string[] => [
  m.eerste,
  ...(m.later ? [m.later.tekst, m.later.weg ?? ''] : []),
  ...(m.erger ?? []).map((x) => x.tekst),
];

/** Alles wat moet worden opgenomen. De belangrijkste zin van een pak staat voorop. */
export function allePakken(): Pak[] {
  const vast = new Map<string, Pak>(),
    uit: Pak[] = [];
  for (const m of MELDINGEN) {
    const bellers: ['v' | 'm', boolean][] = spreekt(m)
      ? [...new Set([m.stem, ...m.waar.map((w) => w.stem ?? m.stem)])].map((x) => [x, false])
      : [];
    if (spreekt(m) && m.dubbel) bellers.push([m.dubbel.stem, true]);
    for (const [stem, dubbel] of bellers) {
      const spreker = sprekerVan(m.id, stem, dubbel ? 40 : m.oud),
        delen = zinnenVan(m, dubbel).flatMap(knip),
        regels = [...new Set(delen.filter((x) => !x.vast).map((x) => x.tekst))],
        v = vastPak(spreker, m.gemoed);
      if (regels.length) uit.push({ id: eigenPak(m, stem, dubbel), spreker, gemoed: m.gemoed, regels });
      if (!vast.has(v)) vast.set(v, { id: v, spreker, gemoed: m.gemoed, regels: [] });
      const p = vast.get(v)!;
      p.regels = [...new Set([...p.regels, ...Object.values(DOOR), ...reacties(m.gemoed)])];
    }
    const porto = [...new Set(portoZinnen(m).filter((x) => x && !/\{/.test(x)))];
    if (porto.length) uit.push({ id: portoPak(m), spreker: portoSpreker(m), gemoed: 'porto', regels: porto });
  }
  for (const stem of ['v', 'm'] as const)
    for (const [naam, regels] of losseZinnen())
      uit.push({ id: `o-${stem}-${naam}`, spreker: `p${stem}0`, gemoed: 'porto', regels });
  for (const x of EXTERNEN)
    uit.push({ id: `x-${x}`, spreker: instantieSpreker(x), gemoed: 'instantie', regels: instantieZinnen(x) });
  return [...vast.values(), ...uit];
}
/** Over de porto klinken er twee: een man en een vrouw. Bij één melding is het steeds dezelfde. */
const portoStem = (m: Melding): 'v' | 'm' => (getal(m.id) % 3 ? 'm' : 'v'),
  portoSpreker = (m: Melding): Spreker => `p${portoStem(m)}0`,
  instantieSpreker = (x: ExternId): Spreker => `${/^[bcd]/.test(x) ? 'm' : 'v'}m${getal(x) % PERSOORT}`;

const plat = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  /** plaatshouder voor een tijd, want die weet alleen de dienst */ TIJD = '@@';
interface Vorm {
  re: RegExp;
  stukken: Stuk[];
}
/** Zoekt de opnames bij een zin. Past er een stuk niet, dan `null`; dan spreekt de gewone stem de hele zin. */
function past(tekst: string, vormen: Vorm[]): Stuk[] | null {
  const uit: Stuk[] = [];
  for (let i = 0; i < tekst.length;) {
    let best: Vorm | undefined,
      n = 0;
    for (const v of vormen) {
      v.re.lastIndex = i;
      const r = v.re.exec(tekst);
      if (r && r[0].length > n) {
        n = r[0].length;
        best = v;
      }
    }
    if (!best) return null;
    uit.push(...best.stukken);
    i += n;
    while (tekst[i] === ' ') i++;
  }
  return uit.length ? uit : null;
}
const vorm = (tekst: string, stukken: Stuk[]): Vorm => ({
  re: new RegExp(`${plat(tekst).split(TIJD).join('\\d{1,2}:\\d{2}')}(?=\\s|$)`, 'y'),
  stukken,
});

/** De pakken die bij deze beller horen, om vast op te halen. */
export function pakkenVoor(s: Spel, g: Gesprek): string[] {
  if (g.chat) return [];
  if (g.extern) return [`x-${g.extern}`];
  if (g.lijn === 'oms') return [];
  const { m } = zaakVan(s, g.zaak),
    dubbel = !!dubbelVan(g, m),
    stem = beller(s, g).stem;
  return [
    eigenPak(melding(m.van ?? m.id), stem, dubbel),
    vastPak(sprekerVan(m.van ?? m.id, stem, dubbel ? 40 : m.oud), m.gemoed),
  ];
}
/** Welke opnames samen zeggen wat deze beller zegt. */
export function opnamesVoor(s: Spel, g: Gesprek, tekst: string): Stuk[] | null {
  const [eigen, vast] = pakkenVoor(s, g);
  if (!eigen) return null;
  if (g.extern) {
    const l = zinnenIn(tekst).map((x) => instantieZin(g.extern!, x));
    return l.every((x) => x !== null) ? l.flat().map((x) => ({ pak: eigen, tekst: x! })) : null;
  }
  const { m, w } = zaakVan(s, g.zaak),
    naam = beller(s, g).naam,
    vormen = vormenVan(m, w, naam, !!dubbelVan(g, m), eigen, vast);
  return past(tekst, vormen);
}
let laatst: { sleutel: string; vormen: Vorm[] } | null = null;
function vormenVan(m: Melding, w: Waar, naam: string, dubbel: boolean, eigen: string, vast: string): Vorm[] {
  const sleutel = `${eigen}|${vast}|${w.plek}|${w.nr}|${naam}`;
  if (laatst?.sleutel === sleutel) return laatst.vormen;
  const door = (k: string): Stuk[] => [{ pak: vast, tekst: DOOR[k] }],
    vormen = [
      ...zinnenVan(m, dubbel).map((t) =>
        vorm(
          vul(t.replace(/\{tijd\}/g, TIJD), w, naam),
          knip(t).map((x) => ({ pak: x.vast ? vast : eigen, tekst: x.tekst })),
        ),
      ),
      ...reacties(m.gemoed).map((t) => vorm(t, [{ pak: vast, tekst: t }])),
      vorm(`Zeg maar ${TIJD}.`, door('tijd')),
      { re: /Mijn telefoonnummer is [\d\s-]+\./y, stukken: door('tel') },
      { re: /Hectometerpaal [^ ]+( [\d,.]+)?\.(?=\s|$)/y, stukken: door('nr') },
    ];
  laatst = { sleutel, vormen };
  return vormen;
}
/** De opnames bij een bericht over de porto. Wat over de melding zelf gaat, is voor die melding opgenomen. */
export function opnamesPorto(s: Spel, p: Porto): Stuk[] {
  const i = s.incidenten.find((x) => x.id === p.incident),
    z = i && s.zaken[i.zaak],
    m = z && melding(z.m),
    bron = m && melding(m.van ?? m.id),
    stem = bron ? portoStem(bron) : /[1469]$/.test(p.eenheid) ? 'v' : 'm',
    eigen = m ? portoZinnen(m).filter((x) => x && !/\{/.test(x)) : [],
    uit: Stuk[] = [];
  for (let rest = p.tekst; rest;) {
    const heel = eigen.filter((x) => rest === x || rest.startsWith(`${x} `)).sort((a, b) => b.length - a.length)[0];
    if (heel) {
      uit.push({ pak: portoPak(bron!), tekst: heel });
      rest = rest.slice(heel.length).trimStart();
      continue;
    }
    const zin = zinnenIn(rest)[0] ?? rest;
    for (const tekst of portoZin(zin))
      if (uit[uit.length - 1]?.tekst !== tekst) uit.push({ pak: `o-${stem}-${portoPakVan(tekst)}`, tekst });
    rest = rest.slice(rest.indexOf(zin) + zin.length).trimStart();
  }
  return uit;
}
