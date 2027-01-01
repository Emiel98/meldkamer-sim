/** De klok, het toeval en het opzoeken van wat er in een dienst staat. */
import { type Eenheid, vast } from '../eenheden';
import { groepVan, nodigGroep } from '../groep';
import { melding, type Melding, type Waar, waarVan } from '../meldingen';
import { TAKEN, type Taak as Werk } from '../taken';
import type { Gesprek, Incident, Opdracht, Porto, Spel, Zaak } from './types';

export const START = 20 * 3600 + 30 * 60;

/** Zoveel keer het gewone aantal meldingen. Overal in het spel dezelfde keuze. */
export const VAART = [1, 2, 4, 8];

/** Een dienst die doorgaat tot de speler hem beëindigt. */
export const EINDELOOS = 1e8;

/** De laatste vier minuten van een dienst komen er geen nieuwe meldingen meer. */
export const looptAf = (s: Spel): boolean => s.tijd >= s.inst.duur - 240;

export const twee = (n: number): string => String(n).padStart(2, '0');

/** Speeltijd naar seconden na middernacht van de eerste dag. Was het spel een tijd dicht, dan sloeg de klok die tijd over. */
export const opKlok = (s: Spel, t: number): number =>
  s.begin + t + (s.sprong ?? []).reduce((a, [van, erbij]) => a + (t >= van ? erbij : 0), 0);

export const klok = (s: Spel, t = s.tijd, sec = true): string => {
  const x = ((Math.floor(opKlok(s, t)) % 86400) + 86400) % 86400;
  return `${twee(Math.floor(x / 3600))}:${twee(Math.floor(x / 60) % 60)}${sec ? `:${twee(x % 60)}` : ''}`;
};

export const uurNu = (s: Spel, t = s.tijd): number => (((opKlok(s, t) / 3600) % 24) + 24) % 24;

export const dagNu = (s: Spel, t = s.tijd): Date => new Date(Date.parse(`${s.datum}T00:00:00Z`) + opKlok(s, t) * 1000);

/** Zet de klok gelijk met de echte tijd, in seconden na middernacht. Kleine verschillen blijven staan. */
export function zetKlok(s: Spel, echt: number): void {
  const nu = ((opKlok(s, s.tijd) % 86400) + 86400) % 86400,
    d = ((echt - nu + 129600) % 86400) - 43200;
  if (Math.abs(d) >= 3)
    s.sprong = [...(s.sprong ?? []), [s.tijd, d < -3600 ? d + 86400 : d] as [number, number]].slice(-60);
}

export const groet = (s: Spel): string => {
  const u = uurNu(s);
  return u < 6 ? 'Goedenacht' : u < 12 ? 'Goedemorgen' : u < 18 ? 'Goedemiddag' : 'Goedenavond';
};

export const kans = (s: Spel): number => {
  s.zaad = (Math.imul(s.zaad, 1103515245) + 12345) & 0x7fffffff;
  return s.zaad / 0x7fffffff;
};

export const tussen = (s: Spel, a: number, b: number): number => a + kans(s) * (b - a);

export const id = (s: Spel, v: string): string => `${v}${++s.volg}`;

export const EERST = '1';

export const logt = (s: Spel, wie: string, tekst: string, x: { incident?: string; eenheid?: string } = {}): void => {
  s.log.push({ id: ++s.volg, t: s.tijd, wie, tekst, ...x });
  if (s.log.length > 400) s.log.splice(0, s.log.length - 400);
};

export const wieNr = (wie: string): string => wie.padStart(2, '0');

export const zaakVan = (s: Spel, zid: string): { z: Zaak; m: Melding; w: Waar } => {
  const z = s.zaken[zid],
    m = melding(z.m);
  return { z, m, w: z.waar ?? waarVan(m, z.w) };
};

export const gesprekNu = (s: Spel, wie = EERST): Gesprek | undefined =>
  s.gesprekken.find((g) => g.status === 'gesprek' && !g.chat && (g.door ?? EERST) === wie);

export const incidentNu = (s: Spel, wie = EERST): Incident | undefined => {
  const a = s.actief[wie];
  return a ? s.incidenten.find((i) => i.id === a) : undefined;
};

/** Wat deze speler doet. Wat niemand doet, komt bij de leider, zodat er nooit iets blijft liggen. De marechaussee gaat dan mee met de politie. */
export const takenVan = (s: Spel, wie = EERST): Werk[] => {
  const p = s.plekken[wie],
    eigen = p?.taken ?? TAKEN;
  if (eigen.length === TAKEN.length) return eigen;
  const bezet = new Set(Object.values(s.plekken).flatMap((x) => x.taken ?? TAKEN)),
    doet = (t: Werk): boolean => eigen.includes(t) || (!!p?.leider && t !== 'km' && !bezet.has(t));
  return TAKEN.filter((t) => doet(t) || (t === 'km' && !bezet.has('km') && doet('po')));
};
/** Stuurt een ander de marechaussee aan, dan kiest de politie alleen uit eigen voertuigen, en andersom. */
export const vlootVoor = (s: Spel, wie = EERST): Spel => {
  const t = takenVan(s, wie);
  return t.includes('po') === t.includes('km')
    ? s
    : { ...s, eenheden: s.eenheden.filter((e) => groepVan(vast(e.id)) !== (t.includes('po') ? 'km' : 'po')) };
};

/** Hiermee verandert wat een eenheid doet. Een vraag aan een eenheid van een ander mag altijd. */
export const STUREND: Opdracht[] = ['omkeren', 'volgrit', 'post', 'terugzet', 'uit', 'in'];
/** Mag deze speler dit voertuig sturen? Bij samen spelen stuurt ieder alleen de voertuigen van zijn eigen taak. */
export const stuurt = (s: Spel, wie: string, eid: string): boolean => takenVan(s, wie).includes(groepVan(vast(eid)));

/** De namen van wie dit doet. */
export const wieDoet = (s: Spel, t: Werk): string[] =>
  Object.entries(s.plekken)
    .filter(([k]) => takenVan(s, k).includes(t))
    .map(([, p]) => p.naam || 'Collega');

/** Kan wie deze taken heeft iets sturen van wat er wordt gevraagd? */
export const kanSturen = (p: Pick<Porto, 'rol' | 'hulp'>, t: Werk[]): boolean =>
  !!p.rol &&
  [p.rol, ...(p.hulp ?? []).map((x) => x.rol)].some((r) => {
    const g = nodigGroep(r[0]);
    // Politie en marechaussee kunnen hetzelfde werk doen, dus zien ze elkaars vraag.
    return t.includes(g) || (r.includes('NH') && (t.includes('po') || t.includes('km')));
  });
/** Een vraag om een ander voertuig is ook voor wie dat voertuig stuurt, ook als er om meer diensten tegelijk wordt gevraagd. */
export const portoVoor = (p: Pick<Porto, 'eenheid' | 'rol' | 'hulp'>, t: Werk[]): boolean =>
  t.includes(groepVan(vast(p.eenheid))) || kanSturen(p, t);

export const eenheid = (s: Spel, eid: string): Eenheid => s.eenheden.find((e) => e.id === eid)!;

export const noteer = (s: Spel, i: Incident, wie: string, tekst: string): void => {
  if (!i.kladblok.some((n) => n.tekst === tekst && wie !== 'SYS' && n.wie === wie))
    i.kladblok.push({ t: s.tijd, wie, tekst });
  logt(s, wie, tekst, { incident: i.id });
};

export const minuten = (n: number): string => (n === 1 ? 'één minuut' : `${n} minuten`);
