import { JA, melding, vul, WEETNIET, type Gemoed, type Melding } from '../spel/meldingen';

export const beller = (m: Melding, w: number, dubbel: boolean): { naam: string; stem: 'v' | 'm' } => (dubbel && m.dubbel ? m.dubbel : { naam: m.waar[w].naam, stem: m.waar[w].stem ?? m.stem });

/** Zoekt een vaste zin op bij zijn sleutel, bijvoorbeeld `woningbrand.0.e.binnen`. */
export function zin(sleutel: string): { tekst: string; m: Melding; w: number; dubbel: boolean } | null {
  const [mid, ws, soort, v] = sleutel.split('.'); let m: Melding; try { m = melding(mid); } catch { return null; }
  const w = Number(ws), plek = m.waar[w], dubbel = soort === 'd'; if (!plek || (dubbel && !m.dubbel) || !v) return null;
  const antw = dubbel ? m.dubbel!.antw : m.antw, los = /^(ja|nee)(\d)$/.exec(v);
  const ruw = v === 'opening' ? (dubbel ? m.dubbel!.opening : m.opening) : los ? (los[1] === 'ja' ? JA : WEETNIET)[m.gemoed][Number(los[2])] : Object.hasOwn(antw, v) ? antw[v] : undefined;
  return ruw ? { tekst: vul(ruw, plek, beller(m, w, dubbel).naam), m, w, dubbel } : null;
}

/** Stemmen van ElevenLabs, jong naar oud. */
const STEMMEN = { v: ['cgSgspJ2msm6clMCkdW9', 'FGY2WhTYpPnrIDTdsKH5', 'EXAVITQu4vr4xnSDxMaL', 'XrExE9yKIg1WjnnlVkGX', 'pFZP5JQG7iQjIQuC4Bku'], m: ['TX3LPaxTHKxFdv7VOQHJ', 'bIHbv24MWmeRgasZH58o', 'cjVigY5qzO86Huf0OWal', 'nPczCjzI2devNBz1zQrb', 'pqHfZKP75CvOlQylNhV4'] };
export const stemVan = (m: Melding, w: number, dubbel: boolean): string => STEMMEN[beller(m, w, dubbel).stem][Math.min(4, Math.max(0, Math.floor(((dubbel ? 40 : m.oud) - 18) / 12)))];
export const TOONTEKEN: Record<Gemoed, string> = { paniek: '[panicked] ', bang: '[nervous] ', boos: '[angry] ', kalm: '', fluister: '[whispers] ', verward: '[confused] ', gehaast: '[rushed] ' };
