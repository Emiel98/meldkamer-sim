/** Scriptfouten bij spelers, geteld per soort fout. Er staat nooit bij wie het was of wat iemand typte. */
export interface Fout {
  tekst: string;
  /** hoe vaak, en in welke versie voor het laatst */ n: number;
  versie: string;
  eerst: number;
  laatst: number;
}
/** Welke versie er draait, gemaakt bij het bouwen. */
export interface Versie {
  commit: string;
  tak: string;
  op: number;
}
const FOUTEN = 60,
  BEWAAR = 30 * 86400_000;
/** Haalt weg wat van een speler kan zijn: adressen van pagina's, tekst tussen aanhalingstekens en lange getallen. */
export function keurFout(ruw: unknown): { tekst: string; versie: string } | null {
  const o = ruw as { tekst?: unknown; versie?: unknown } | null;
  if (typeof o?.tekst !== 'string') return null;
  const tekst = o.tekst
    .slice(0, 600)
    .replace(/https?:\/\/\S+/g, '(adres)')
    .replace(/"[^"]*"|“[^”]*”/g, '(tekst)')
    .replace(/\S+@\S+/g, '(adres)')
    .replace(/\d{5,}/g, '(getal)')
    .replace(/\p{C}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
  if (tekst.length < 3) return null;
  return { tekst, versie: typeof o.versie === 'string' && /^[\w-]{1,20}$/.test(o.versie) ? o.versie : 'onbekend' };
}
/** Wat dertig dagen niet terugkwam, gaat weg. */
export const verseFouten = (l: Fout[], nu: number): Fout[] => l.filter((f) => nu - f.laatst < BEWAAR);
/** Telt een fout mee. Oude fouten vallen eraf, en bij te veel soorten gaat de oudste weg. */
export function telFout(l: Fout[], x: { tekst: string; versie: string }, nu: number): Fout[] {
  const al = l.find((f) => f.tekst === x.tekst),
    rest = verseFouten(l, nu).filter((f) => f !== al);
  return [{ ...x, n: (al?.n ?? 0) + 1, eerst: al?.eerst ?? nu, laatst: nu }, ...rest].slice(0, FOUTEN);
}
export function keurVersie(ruw: unknown): Versie | null {
  const o = ruw as Partial<Versie> | null;
  return typeof o?.commit === 'string' && typeof o.tak === 'string' && typeof o.op === 'number'
    ? { commit: o.commit.slice(0, 12), tak: o.tak.slice(0, 60), op: o.op }
    : null;
}
