/** Vraagt de server om straten die niet bij de adressen van deze dienst zitten. */
import { kentPlek, type Plek } from '../spel/gebied';
import { kanMeer, type Gevondenstraat } from '../spel/straatzoek';
import { vraagServer } from './net';
import { st, stuur, ververs } from './staat';

const klaar = new Map<string, Gevondenstraat[]>();
let wacht = 0,
  bezig = '';
const sleutel = (kamer: string, t: string): string => `${kamer}|${t.trim().toLowerCase()}`;
/** Wat de server al vond. Weet hij het nog niet, dan vraagt dit het na een korte pauze in het typen; `undefined` is nog bezig. */
export function meerStraten(t: string): Gevondenstraat[] | undefined {
  const kamer = st.s?.kamer?.id;
  if (!kanMeer(kamer) || st.s?.les || t.trim().length < 3) return [];
  const k = sleutel(kamer, t),
    al = klaar.get(k);
  if (al) return al;
  // Het scherm tekent vaker dan iemand typt; begin alleen opnieuw als de tekst verandert.
  if (bezig === k) return undefined;
  bezig = k;
  clearTimeout(wacht);
  wacht = window.setTimeout(() => {
    void vraagServer<{ lijst: Gevondenstraat[] }>(
      `/api/straten?kamer=${encodeURIComponent(kamer)}&q=${encodeURIComponent(t.trim().slice(0, 60))}`,
    )
      .then((r) => r.lijst)
      .catch((): Gevondenstraat[] => [])
      .then((l) => {
        if (klaar.size > 200) klaar.clear();
        klaar.set(k, l);
        if (bezig === k) bezig = '';
        ververs();
      });
  }, 250);
  return undefined;
}
/** Zet een gevonden straat in de dienst en geeft de plek, met het echte huisnummer als dat bestaat. */
export async function voegStraat(x: Gevondenstraat, nr?: string): Promise<string | null> {
  const kamer = st.s?.kamer?.id;
  if (!kanMeer(kamer)) return null;
  try {
    const { plek } = await vraagServer<{ plek: Plek }>('/api/straten', {
      kamer,
      straat: x.straat,
      plaats: x.plaats,
      ...(nr ? { nr } : {}),
    });
    if (!kentPlek(plek.id)) stuur({ d: 'plek', p: plek });
    // Wie meespeelt, wacht tot de leider de straat heeft toegevoegd.
    for (let i = 0; i < 40 && !kentPlek(plek.id); i++) await new Promise((r) => setTimeout(r, 100));
    return kentPlek(plek.id) ? plek.id : null;
  } catch {
    return null;
  }
}
