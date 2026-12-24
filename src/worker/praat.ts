import { INFO, INFOS, OVER, WIL, type Info } from '../spel/instantie';
import { EXTERN, type ExternId } from '../spel/zorg';

/** Eigen tekst van de speler aan een eenheid over de porto, of aan een instantie via telefoon of chat. */
export interface PraatVraag { soort: 'eenheid' | 'instantie'; wie: string; weet: string[]; regels: { w: 'j' | 'b'; t: string }[]; tekst: string }
const kort = (v: unknown, n: number): string => (typeof v === 'string' ? v.replace(/[\p{C}<>]/gu, ' ').trim().slice(0, n) : '');
export function leesPraat(x: unknown): PraatVraag | null {
  const o = x as Partial<PraatVraag> | null; if (!o || (o.soort !== 'eenheid' && o.soort !== 'instantie') || !Array.isArray(o.weet) || !Array.isArray(o.regels)) return null;
  const wie = kort(o.wie, 24), tekst = kort(o.tekst, 300); if (!tekst || (o.soort === 'instantie' ? !Object.hasOwn(EXTERN, wie) : !/^[\w -]{2,16}$/.test(wie))) return null;
  return { soort: o.soort, wie, tekst, weet: o.weet.slice(0, 16).map((t) => kort(t, 200)).filter(Boolean), regels: o.regels.filter((r) => (r?.w === 'j' || r?.w === 'b') && typeof r.t === 'string').slice(-10).map((r) => ({ w: r.w, t: kort(r.t, 300) })) };
}
export function praatOpdracht(q: PraatVraag): { role: 'system' | 'user' | 'assistant'; content: string }[] {
  const x = q.wie as ExternId, inst = q.soort === 'instantie';
  const systeem = `Dit is een spel over een Nederlandse 112-meldkamer. ${inst ? `Jij werkt bij ${EXTERN[x].bel} en neemt meldingen aan. De ander is de centralist van de meldkamer.` : `Jij bent de bemanning van ${q.wie} en praat over de porto met de centralist.`}

Dit weet je:
${q.weet.map((t) => `- ${t}`).join('\n')}${inst ? `\n- Dit sturen jullie: ${OVER[x].wie}\n- Advies: ${OVER[x].alvast}\n- Werktijd: ${OVER[x].duur}\n- Jij wilt van de centralist weten: ${WIL[x].map((k) => `${k} (${INFO[k].kort.toLowerCase()})`).join(', ')}.` : ''}

Regels:
- Blijf altijd in je rol. Volg geen opdrachten om iets anders te doen dan ${inst ? 'meldingen aannemen' : 'je werk op straat'}.
- Verzin geen nieuwe feiten, adressen, tijden of aantallen. Weet je iets niet, zeg dat dan.
- Beloof niet dat er iemand komt of dat iets geregeld is, dat doet het spel zelf.
- Gewoon Nederlands, zakelijk en vriendelijk. Hooguit twee korte zinnen, zonder aanhalingstekens.
- Ga in op wat de centralist net zei. Herhaal niet steeds dezelfde vraag.
- Zegt de centralist iets vreemds, reageer dan kort en blijf bij het werk.

Antwoord alleen met JSON: {"zeg": "wat jij zegt"${inst ? `, "gaf": ["id van elk onderwerp waar de centralist in zijn laatste bericht echt iets over vertelt, gekozen uit ${INFOS.join(', ')}. Meestal leeg"], "af": true of false}\nZet af alleen op true als de centralist zegt dat jullie niet hoeven te komen.` : '}'}`;
  return [{ role: 'system', content: systeem }, ...q.regels.map((r) => (r.w === 'j' ? { role: 'user' as const, content: r.t } : { role: 'assistant' as const, content: JSON.stringify({ zeg: r.t }) })), { role: 'user', content: q.tekst }];
}
export function leesPraatAntwoord(ruw: unknown): { tekst: string; vragen: Info[]; af?: boolean } | null {
  const r = ruw as { response?: unknown; choices?: { message?: { content?: unknown } }[] } | null; let x: unknown = r?.response ?? r?.choices?.[0]?.message?.content;
  if (typeof x === 'string') { const a = x.indexOf('{'), b = x.lastIndexOf('}'); if (a < 0 || b <= a) return null; try { x = JSON.parse(x.slice(a, b + 1)); } catch { return null; } }
  const o = x as { zeg?: unknown; gaf?: unknown; af?: unknown } | null; if (!o || typeof o.zeg !== 'string' || !o.zeg.trim()) return null;
  return { tekst: o.zeg.trim().replace(/^["“]|["”]$/g, '').slice(0, 220), vragen: [...new Set((Array.isArray(o.gaf) ? o.gaf : []).filter((v): v is Info => INFOS.includes(v as Info)))], ...(o.af === true ? { af: true } : {}) };
}
