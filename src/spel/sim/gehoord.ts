/** Beoordeel wat de melder echt heeft gezegd, niet alleen welke knoppen zijn gedrukt. */
import { plek } from '../gebied';
import { antwVan } from '../lastig';
import { vul } from '../meldingen';
import { vraag } from '../vragen';
import { zaakVan } from './basis';
import { beller, dubbelVan } from './bellers';
import type { Gesprek, Spel } from './types';

const norm = (t: string): string => t.toLocaleLowerCase('nl-NL').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const bevat = (t: string, wat: string): boolean => !!wat && ` ${t} `.includes(` ${wat} `);

/** Alleen concrete informatie uit antwoorden van de melder. Geen giswerk met algemene ja/nee-antwoorden. */
export function bekendeInfo(s: Spel, g: Gesprek): Set<string> {
  const uit = new Set(g.gevraagd);
  if (g.extern || g.opgenomen === undefined) return uit;
  const { z, m, w } = zaakVan(s, g.zaak);
  // Een veranderend/vaag verhaal heeft een eigen uitvraaglogica; oude antwoorden mogen niet terugkomen.
  if (m.lastig) return uit;
  const regels = g.regels.filter((r) => r.w === 'b').map((r) => norm(r.t));
  const bron = dubbelVan(g, m)?.antw ?? antwVan(z, m),
    naam = beller(s, g).naam,
    p = plek(w.plek);
  for (const [id, antwoord] of Object.entries(bron)) {
    if (id === 'tel' || uit.has(id) || !vraag(id) || vraag(id)?.groep === 'zeg') continue;
    const a = norm(vul(antwoord, w, naam));
    // Volledige, onderscheidende formuleringen die ook bij een andere vraag kunnen zijn gegeven.
    if (a.length >= 15 && a.split(' ').length >= 3 && !/^(ja|nee|geen idee|dat weet ik niet|weet ik niet|volgens mij)\b/.test(a)
      && regels.some((t) => bevat(t, a))) uit.add(id);
  }
  if (m.terrein === 'snelweg' && w.nr && /\d+[,.]\d+/.test(w.nr)) {
    const nr = norm(w.nr);
    const getal = /\d+[,.]\d+/.exec(w.nr)?.[0];
    const richting = /\b(links|rechts)\b/i.exec(w.nr)?.[0]?.toLowerCase();
    // Het standaardantwoord over de locatie bevat vaak tegelijk de echte hectometerpaal.
    if (regels.some((t) => bevat(t, nr) || (!!getal && bevat(t, norm(getal)) &&
        (!!richting && bevat(t, richting) || /\b(hectometerpaal|paal)\b/.test(t))))) uit.add('paal');
  }
  // Een expliciet genoemde plaats bij de juiste straat telt ook zonder aparte plaatsvraag.
  if (p.straat && p.plaats && regels.some((t) => bevat(t, norm(p.straat)) && bevat(t, norm(p.plaats)))) uit.add('plaats');
  // Een los getal elders in de zin is geen huisnummer.
  if (w.nr && p.straat && regels.some(t => [' ', ' nummer ', ' huisnummer ', ' op nummer '].some(tussen => bevat(t, norm(p.straat) + tussen + norm(w.nr!))))) uit.add('adres');
  return uit;
}
