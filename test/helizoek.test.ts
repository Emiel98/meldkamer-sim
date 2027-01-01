import { describe, expect, it } from 'vitest';
import { ANDERS, watErWas } from '../src/spel/afloop';
import { doeDrone, teVinden } from '../src/spel/drone';
import { vast, vloot } from '../src/spel/eenheden';
import { burgertip, melding, MELDINGEN } from '../src/spel/meldingen';
import { schat, type Routes } from '../src/spel/route';
import { doe, eenheid, incidentNu, nieuwSpel, nodigNu, stap, zaakVan, type Incident, type Spel } from '../src/spel/sim';

const R: Routes = (a, b) => schat(a, b);
const loop = (s: Spel, sec: number, klaar?: () => boolean): void => {
  for (let t = 0; t < sec; t++) {
    stap(s, 1, R);
    if (klaar?.()) return;
  }
};
/** Een melding met een ingevuld incident, waar nog niemand naartoe is. */
function begin(m: string): { s: Spel; i: Incident } {
  const s = nieuwSpel(
    { duur: 1e6, drukte: 'rustig', opties: { pager: false, spraak: false, uitmelden: false, meldt: 100 } },
    5,
  );
  s.rooster = [{ t: 1, m, w: 0 }];
  s.gepland = 1e9;
  s.weer = { ...s.weer, soort: 'droog' } as never;
  loop(s, 5);
  const g = s.gesprekken[0],
    { m: x, w } = zaakVan(s, g.zaak);
  doe(s, { d: 'neemop', id: g.id }, R);
  for (const v of ['adres', 'plaats', ...x.sleutel]) doe(s, { d: 'vraag', id: v }, R);
  doe(s, { d: 'voor', veld: { plek: w.plek, nr: w.nr, soort: x.soort[0], prio: x.prio } }, R);
  doe(s, { d: 'maak' }, R);
  const i = incidentNu(s)!;
  doe(s, { d: 'ophangen' }, R);
  return { s, i };
}
const rol = (s: Spel, r: string): string => s.eenheden.find((e) => vast(e.id).rol === r && !e.incident)!.id;
/** Zet een eenheid ter plaatse, zonder op het rijden te wachten. */
async function daar(s: Spel, i: Incident, id: string): Promise<void> {
  const { aankomst } = await import('../src/spel/sim/stap'),
    e = eenheid(s, id);
  i.eenheden.push(id);
  i.ingezet.push(id);
  e.incident = i.id;
  e.plek = i.plek!;
  e.status = 'TP';
  delete e.tot;
  aankomst(s, i, e);
}
const gezegd = (s: Spel, id: string): string[] =>
  [...s.porto, ...s.straks].filter((p) => p.eenheid === id && p.van === 'e').map((p) => p.tekst);

describe('alleen de helikopter bij een zoektocht', () => {
  it('meldt wie hij vindt en wacht op iemand op de grond', async () => {
    const { s, i } = begin('vermist'),
      hep = rol(s, 'HEP');
    expect(i.plek).toBe(zaakVan(s, i.zaak).w.plek);
    await daar(s, i, hep);
    loop(s, 80);
    const d = s.zaken[i.zaak].drone!;
    expect(d.heli).toBe(true);
    // De hond hoort bij een eenheid op de grond, dus daar begint hij niet over.
    expect(gezegd(s, hep).join(' ')).not.toMatch(/hond|genoeg eenheden/);
    for (const v of [...d.wat]) doeDrone(s, i, 'meld', v, '1');
    loop(s, 10);
    const t = gezegd(s, hep).join(' ');
    expect(t).toContain('Wij hebben de persoon gevonden.');
    expect(t).toContain('wachten op een eenheid op de grond');
    expect(t).toMatch(/Graag politie/);
    loop(s, 600);
    expect(i.status).toBe('open');
    expect(i.overbodig).toBe(0);
    expect(eenheid(s, hep).status).toBe('TP');
    expect(gezegd(s, hep).join(' ')).not.toMatch(/Nog geen spoor|hond/);
    const nh = rol(s, 'NH');
    await daar(s, i, nh);
    loop(s, 5);
    expect(gezegd(s, nh)[0]).toContain('De helikopter wijst ons de weg.');
    loop(s, 3000, () => i.status !== 'open');
    expect(i.status).not.toBe('open');
    loop(s, 5);
    if (i.status === 'afgehandeld') doe(s, { d: 'sluit', incident: i.id }, R);
    const c = s.cijfers.find((x) => x.zaak === i.zaak)!;
    expect(c.verhaal).not.toMatch(/hond/i);
    expect(c.beter.join(' ')).not.toMatch(/niet nodig/);
  });
  it('vindt de persoon zelf als niemand meekijkt, en gaat na lang wachten terug', async () => {
    const { s, i } = begin('vermist'),
      hep = rol(s, 'HEP');
    await daar(s, i, hep);
    loop(s, 400);
    expect(s.zaken[i.zaak].vond?.heli).toBe(true);
    loop(s, 4000, () => i.status !== 'open');
    expect(i.status).not.toBe('open');
  });
  it('vraagt om een ambulance als er iemand naar de persoon moet kijken', async () => {
    const { s, i } = begin('wandelaar'),
      hep = rol(s, 'HEP');
    await daar(s, i, hep);
    loop(s, 400);
    const t = gezegd(s, hep).join(' ');
    expect(t).toMatch(/ambulance/);
    expect(t).toContain('Er moet iemand naar de persoon kijken.');
    expect(nodigNu(s.zaken[i.zaak]).some((x) => x.rol.includes('HG') && x.rol.length === 1)).toBe(false);
  });
  it('is niet te veel als de politie er al zoekt', async () => {
    const { s, i } = begin('vermist'),
      hep = rol(s, 'HEP');
    await daar(s, i, rol(s, 'NH'));
    await daar(s, i, hep);
    loop(s, 60);
    expect(i.overbodig).toBe(0);
    expect(gezegd(s, hep).join(' ')).not.toContain('genoeg eenheden');
  });
});

describe('wie er niets kan doen', () => {
  it('zegt nooit dat er genoeg eenheden zijn als hij de eerste is', async () => {
    const { s, i } = begin('burenruzie'),
      hep = rol(s, 'HEP'),
      ts = rol(s, 'TS');
    await daar(s, i, hep);
    loop(s, 30);
    expect(gezegd(s, hep).join(' ')).toContain('Wij zijn de eersten hier');
    await daar(s, i, ts);
    loop(s, 30);
    expect(gezegd(s, ts).join(' ')).toContain('genoeg eenheden');
  });
  it('voert daarna het woord niet meer, en gaat echt weg', async () => {
    const { s, i } = begin('burenruzie'),
      hep = rol(s, 'HEP'),
      nh = rol(s, 'NH');
    await daar(s, i, hep);
    loop(s, 250);
    // Dat hij niets kan doen, en wie er wel nodig is.
    expect(gezegd(s, hep)).toHaveLength(2);
    await daar(s, i, nh);
    loop(s, 40);
    expect(gezegd(s, nh).length).toBeGreaterThan(0);
    loop(s, 60);
    expect(gezegd(s, hep)).toHaveLength(2);
    expect(eenheid(s, hep).incident).not.toBe(i.id);
  });
});

describe('de afloop noemt alleen wie er was', () => {
  it('heeft voor elke tekst een versie zonder dat voertuig', () => {
    const alle = new Set(MELDINGEN.flatMap((m) => [m.goed, m.matig, m.slecht, m.eerste]));
    for (const [t, r, zonder, boven] of ANDERS) {
      expect(alle.has(t), t).toBe(true);
      const er = vloot().filter((v) => v.rol === r);
      expect(er.length, r).toBeGreaterThan(0);
      expect(watErWas(t, er)).toBe(t);
      expect(watErWas(t, [])).toBe(zonder);
      expect(watErWas(t, [], true)).toBe(boven ?? zonder);
      expect(zonder).not.toMatch(/\bhond\b|helikopter|[Dd]uikers|hoogwerker|\bboot\b/);
    }
  });
  it('laat geen melding over met een speurhond die er misschien niet was', () => {
    const ken = new Set(ANDERS.map((x) => x[0]));
    for (const m of MELDINGEN)
      for (const t of [m.goed, m.matig, m.slecht])
        if (
          /\b[Dd]e (politiehond|speurhond|hond) (vond|sloeg|rook|hem vond)|[Hh]elikopter (zag|hield|redde|vond)|arts van de helikopter/.test(
            t,
          )
        )
          expect(ken.has(t), `${m.id}: ${t}`).toBe(true);
    expect(watErWas('Een eigen tekst met een hond.', [])).toBe('Een eigen tekst met een hond.');
  });
  it('rekent Burgernet bij een vermiste niet fout', () => {
    expect(burgertip(melding('vermist'))).toBe(true);
    expect(burgertip(melding('woningbrand'))).toBe(false);
    expect(teVinden(melding('vermist'))).toBe('zit');
  });
});
