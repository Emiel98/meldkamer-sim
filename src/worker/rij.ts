/** Eén rij voor de openbare routedienst. Die weigert als er te veel tegelijk komt, en dan rijdt een voertuig een geschatte route. */
const slaap = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
/** Zoveel milliseconden zit er tussen twee vragen. */
const TUSSEN = 250;
/** Langer wachten heeft geen zin: dan schat het spel de rit en vraagt het later nog eens. */
const LANGST = 12_000;
const POGINGEN = 3;
let volgende = 0;

/** Vraagt iets zodra het aan de beurt is. Is de dienst te druk, dan wacht iedereen even en komt er een nieuwe poging. */
export async function inRij(doe: () => Promise<Response>): Promise<Response | null> {
  for (let n = 1; n <= POGINGEN; n++) {
    const nu = Date.now(),
      op = Math.max(nu, volgende);
    if (op - nu > LANGST) return null;
    volgende = op + TUSSEN;
    if (op > nu) await slaap(op - nu);
    const r = await doe().catch(() => null);
    if (!r || (r.status !== 429 && r.status !== 503)) return r;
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
