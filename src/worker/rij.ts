/** Eén rij voor de openbare routedienst. Die weigert als er te veel tegelijk komt, en dan rijdt een voertuig een geschatte route. */
const slaap = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
/** Zoveel milliseconden zit er tussen twee vragen. */
const TUSSEN = 250;
/** Langer wachten heeft geen zin: dan schat het spel de rit en vraagt het later nog eens. */
const LANGST = 12_000;
const POGINGEN = 3;
let volgende = 0;
/** Ligt de dienst eruit, dan vragen we een tijdje niets. Anders wacht iedereen voor niets en raakt het dagmaximum op. */
const STUK = 60_000;
let mis = 0,
  stukTot = 0;
export const ligtEruit = (): boolean => Date.now() < stukTot;

/** Vraagt iets zodra het aan de beurt is. Is de dienst te druk, dan wacht iedereen even en komt er een nieuwe poging. */
export async function inRij(doe: () => Promise<Response>): Promise<Response | null> {
  for (let n = 1; n <= POGINGEN; n++) {
    if (ligtEruit()) return null;
    const nu = Date.now(),
      op = Math.max(nu, volgende);
    if (op - nu > LANGST) return null;
    volgende = op + TUSSEN;
    if (op > nu) await slaap(op - nu);
    if (ligtEruit()) return null;
    const r = await doe().catch(() => null);
    if (!r || (r.status >= 500 && r.status !== 503)) {
      // Eén keer kan toeval zijn, twee keer achter elkaar niet.
      if (++mis >= 2) stukTot = Date.now() + STUK;
      return r;
    }
    if (r.status !== 429 && r.status !== 503) {
      mis = 0;
      return r;
    }
    await r.body?.cancel().catch(() => {});
    volgende = Math.max(volgende, Date.now() + 1000 * n);
  }
  return null;
}

/** Wat nu wordt opgehaald. Vragen vijf spelers dezelfde route, dan haalt één hem op en wachten de anderen op het antwoord. */
const bezig = new Set<string>();
export async function eenKeer<T>(sleutel: string, al: () => T | undefined, haal: () => Promise<T>): Promise<T> {
  // Een belofte van een ander verzoek mag je hier niet afwachten, dus kijken we steeds even.
  for (let t = 0; bezig.has(sleutel) && t < LANGST; t += 200) await slaap(200);
  const er = al();
  if (er !== undefined) return er;
  bezig.add(sleutel);
  try {
    return await haal();
  } finally {
    bezig.delete(sleutel);
  }
}
