import { describe, expect, it } from 'vitest';
import { adresKeuzes, doe, eenheid, gesprekNu, incidentNu, nieuwSpel, stap, tekort, zaakVan, type Spel } from '../src/spel/sim';
import { MELDINGEN, SOORTEN, vul } from '../src/spel/meldingen';
import { VLOOT, vast, type Rol } from '../src/spel/eenheden';
import { afstandM, plek, PLEKKEN } from '../src/spel/gebied';
import { decodeer, duur, omleiden, opRit, schat, type Routes } from '../src/spel/route';
import { herken, VRAGEN, vraag } from '../src/spel/vragen';

const R: Routes = (a, b) => schat(a, b);
const loop = (s: Spel, sec: number, klaar?: () => boolean) => { for (let t = 0; t < sec; t++) { stap(s, 1, R); if (klaar?.()) return; } };
/** Een dienst met precies één melding. */
const alleen = (m: string, w = 0): Spel => { const s = nieuwSpel({ duur: 600, drukte: 'rustig' }, 5); s.rooster = [{ t: 1, m, w }]; return s; };
/** Speler die alles goed doet. */
function speelGoed(s: Spel): void {
  loop(s, 5); const g = s.gesprekken[0]; doe(s, { d: 'neemop', id: g.id }, R); const { m } = zaakVan(s, g.zaak);
  for (const v of ['adres', 'plaats', ...m.sleutel, ...(m.zeg ?? [])]) { doe(s, { d: 'vraag', id: v }, R); loop(s, 3); }
  if (m.geen) { doe(s, { d: 'ophangen' }, R); return; }
  const k = adresKeuzes(s, g); expect(k).toHaveLength(1); doe(s, { d: 'voor', veld: { plek: k[0].plek, nr: k[0].nr, soort: m.soort[0], prio: m.prio } }, R); doe(s, { d: 'maak' }, R);
  const i = incidentNu(s)!; doe(s, { d: 'voorstel', incident: i.id }, R); doe(s, { d: 'alarmeer', incident: i.id }, R); doe(s, { d: 'ophangen' }, R);
  loop(s, 7200, () => {
    const b = s.gesprekken.find((x) => x.status === 'belt'); if (b) { doe(s, { d: 'neemop', id: b.id }, R); doe(s, { d: 'koppel', incident: i.id }, R); doe(s, { d: 'ophangen' }, R); }
    for (const p of s.porto.filter((x) => x.vraag && x.antwoord === undefined)) { doe(s, { d: 'porto', id: p.id }, R); const rol = m.later?.nodig[0].rol[0]; for (const n of m.later?.nodig ?? []) { const e = s.eenheden.find((x) => ['VR', 'OP', 'TR'].includes(x.status) && vast(x.id).rol === n.rol[0]); if (e && rol) doe(s, { d: 'keuze', incident: i.id, eenheid: e.id }, R); } doe(s, { d: 'alarmeer', incident: i.id }, R); }
    return i.status === 'afgehandeld';
  });
  doe(s, { d: 'sluit', incident: i.id }, R);
}

describe('inhoud', () => {
  it('elke melding is compleet en verwijst naar bestaande vragen en plaatsen', () => {
    for (const m of MELDINGEN) {
      expect(m.waar.length, m.id).toBeGreaterThan(1);
      for (const v of [...Object.keys(m.antw), ...Object.keys(m.feit), ...m.sleutel, ...(m.zeg ?? []), ...Object.keys(m.dubbel?.antw ?? {})]) expect(vraag(v), `${m.id}: ${v}`).toBeDefined();
      for (const v of [...m.sleutel, 'adres', 'gebeurd', 'naam']) expect(m.antw[v], `${m.id}: ${v}`).toBeTruthy();
      for (const w of m.waar) { plek(w.plek); for (const t of [m.opening, ...Object.values(m.antw), ...Object.values(m.feit)]) expect(vul(t, w), `${m.id}: ${t}`).not.toMatch(/[{}]|undefined/); }
      for (const x of m.soort) expect(SOORTEN[x]).toBeDefined();
      if (!m.geen) expect(m.nodig.length).toBeGreaterThan(0);
    }
  });
  it('het standaardvoorstel dekt wat een melding direct nodig heeft', () => {
    for (const m of MELDINGEN) { if (m.geen) continue; const rollen = SOORTEN[m.soort[0]].inzet.flatMap(([r, n]) => Array<Rol>(n).fill(r)); expect(tekort(m.nodig, rollen), m.id).toEqual([]); }
  });
  it('er zijn genoeg eenheden en unieke plaatsen', () => { expect(new Set(VLOOT.map((v) => v.id)).size).toBe(VLOOT.length); expect(new Set(PLEKKEN.map((p) => p.id)).size).toBe(PLEKKEN.length); for (const v of VLOOT) plek(v.thuis); });
  it('getypte vragen worden herkend', () => { expect(herken('Mevrouw, zijn er nog mensen binnen?')).toBe('binnen'); expect(herken('Wat is het adres?')).toBe('adres'); expect(herken('Ademt hij nog?')).toBe('ademt'); expect(herken('Ga niet terug naar binnen!')).toBe('nietterug'); for (const v of VRAGEN) expect(v.zin.length).toBeGreaterThan(5); });
});

describe('goed gespeeld', () => {
  for (const m of MELDINGEN) for (const w of [0, 1]) it(`${m.id} op plek ${w} eindigt goed`, () => {
    const s = alleen(m.id, w); s.inst.duur = 99999; speelGoed(s); const c = s.cijfers[0];
    expect(c, 'er is een cijfer').toBeDefined(); expect(c.cijfer, JSON.stringify(c)).toBeGreaterThanOrEqual(7.5); expect(c.verhaal).not.toBe(m.slecht);
    loop(s, 4000); expect(s.eenheden.every((e) => ['VR', 'OP'].includes(e.status) && !e.incident && !e.rit)).toBe(true); s.inst.duur = 1; loop(s, 1); expect(s.afgelopen).toBe(true);
  });
});

describe('fouten van de speler', () => {
  it('niet opnemen: de beller belt terug en daarna een laag cijfer', () => { const s = alleen('valtrap'); loop(s, 160); expect(s.gesprekken.map((g) => g.soort)).toEqual(['eerste', 'terug']); loop(s, 600); expect(s.cijfers[0].cijfer).toBeLessThan(4); expect(s.afgelopen).toBe(true); });
  it('ophangen zonder incident: de beller belt nog een keer', () => { const s = alleen('hart'); loop(s, 3); doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R); doe(s, { d: 'ophangen' }, R); loop(s, 50); expect(s.gesprekken[1].soort).toBe('terug'); expect(s.cijfers).toHaveLength(0); });
  it('verkeerd adres: eenheid meldt dat er niets is en rijdt na verbetering door', () => {
    const s = alleen('valtrap'); loop(s, 3); doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R); doe(s, { d: 'voor', veld: { plek: 'zetten-hoofd', soort: 'val', prio: 2 } }, R); doe(s, { d: 'maak' }, R); const i = incidentNu(s)!;
    doe(s, { d: 'keuze', incident: i.id, eenheid: 'AMB 07-14' }, R); doe(s, { d: 'alarmeer', incident: i.id }, R); loop(s, 2000, () => s.porto.length > 0); expect(s.porto[0].tekst).toMatch(/adres/); expect(i.compleet).toBeUndefined();
    doe(s, { d: 'form', incident: i.id, veld: { plek: 'velp-hoofd' } }, R); expect(eenheid(s, 'AMB 07-14').status).toBe('AR'); loop(s, 2000, () => i.compleet !== undefined); expect(i.compleet).toBeDefined();
  });
  it('een straatnaam die twee keer bestaat geeft twee keuzes', () => { const s = alleen('hart'); loop(s, 3); const g = s.gesprekken[0]; doe(s, { d: 'neemop', id: g.id }, R); expect(adresKeuzes(s, g)).toHaveLength(0); g.gevraagd.push('adres'); expect(adresKeuzes(s, g).length).toBeGreaterThan(0); });
  it('te weinig gestuurd: eenheid vraagt om hulp en het loopt slecht af', () => {
    const s = alleen('reanimatie'); loop(s, 3); doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R); doe(s, { d: 'voor', veld: { plek: 'bemmel-dorp', soort: 'reanimatie' } }, R); doe(s, { d: 'maak' }, R); const i = incidentNu(s)!; expect(i.prio).toBe(1);
    doe(s, { d: 'keuze', incident: i.id, eenheid: 'PO 24-02' }, R); doe(s, { d: 'alarmeer', incident: i.id }, R); doe(s, { d: 'ophangen' }, R); loop(s, 1500); expect(s.porto.some((p) => p.vraag && /ambulance/.test(p.tekst))).toBe(true); doe(s, { d: 'sluit', incident: i.id }, R); expect(s.cijfers[0].cijfer).toBeLessThan(6);
  });
  it('AI-antwoord telt mee als vraag', () => { const s = alleen('woningbrand'); loop(s, 3); doe(s, { d: 'neemop', id: s.gesprekken[0].id }, R); doe(s, { d: 'zeg', tekst: 'Is er nog iemand binnen?' }, R); const g = gesprekNu(s)!; expect(g.bezig).toBe(true); doe(s, { d: 'antwoord', gesprek: g.id, tekst: 'Mijn buurvrouw!', vragen: ['binnen', 'onzin'] }, R); expect(g.bezig).toBe(false); expect(g.gevraagd).toEqual(['binnen']); });
});

describe('rijden', () => {
  it('rit begint en eindigt op de juiste plek', () => { const d = [{ van: 'post-elst', naar: 'elst-dorp', a: 0, b: 1 }], t = duur(R, d, false), rit = { delen: d, naar: 'elst-dorp', begon: 0, duur: t, spoed: false }; expect(afstandM(opRit(R, rit, 0).ll, plek('post-elst').ll)).toBeLessThan(2); expect(afstandM(opRit(R, rit, t).ll, plek('elst-dorp').ll)).toBeLessThan(2); });
  it('omleiden springt niet', () => { const d = [{ van: 'post-elst', naar: 'nijm-markt', a: 0, b: 1 }], t = duur(R, d, false), rit = { delen: d, naar: 'nijm-markt', begon: 0, duur: t, spoed: false }; for (const f of [0.1, 0.5, 0.9]) { const hier = opRit(R, rit, t * f).ll, n = omleiden(R, rit, t * f, 'arnhem-koren'), t2 = duur(R, n, false), r2 = { delen: n, naar: 'arnhem-koren', begon: 0, duur: t2, spoed: false }; expect(afstandM(opRit(R, r2, 0).ll, hier)).toBeLessThan(5); expect(afstandM(opRit(R, r2, t2).ll, plek('arnhem-koren').ll)).toBeLessThan(5); } });
  it('polyline lezen', () => expect(decodeer('_izlhA~rlgdF').length).toBe(1));
});

it('een hele drukke dienst zonder speler loopt niet vast', () => { const s = nieuwSpel({ duur: 3600, drukte: 'druk' }, 99); const n = s.rooster.length; expect(n).toBeGreaterThan(15); loop(s, 6000); expect(s.afgelopen).toBe(true); expect(s.cijfers).toHaveLength(n); expect(JSON.parse(JSON.stringify(s))).toEqual(s); });

describe('naam en extra melding', () => {
  it('de naam van de melder staat er pas als je ernaar vraagt', () => {
    const s = alleen(MELDINGEN.find((m) => !m.geen)!.id); loop(s, 5); const g = s.gesprekken[0]; doe(s, { d: 'neemop', id: g.id }, R); doe(s, { d: 'vraag', id: 'adres' }, R); loop(s, 3); doe(s, { d: 'vraag', id: 'plaats' }, R); loop(s, 3); doe(s, { d: 'maak' }, R);
    const i = incidentNu(s)!; expect(i.melder).toBe('Melder onbekend'); doe(s, { d: 'vraag', id: 'naam' }, R); expect(i.melder).not.toBe('Melder onbekend');
  });
  it('een extra melding van de beheerder komt binnen, een onbekende niet', () => {
    const s = nieuwSpel({ duur: 600, drukte: 'rustig' }, 5); s.rooster = []; doe(s, { d: 'extra', m: 'bestaat-niet', w: 0 }, R); doe(s, { d: 'extra', m: MELDINGEN[0].id, w: 9 }, R); expect(s.rooster).toHaveLength(0);
    doe(s, { d: 'extra', m: MELDINGEN[0].id, w: 1 }, R); loop(s, 5); expect(s.gesprekken).toHaveLength(1);
  });
});

describe('twee bellers tegelijk', () => {
  const twee = (): Spel => { const s = nieuwSpel({ duur: 600, drukte: 'rustig' }, 5), [a, b] = MELDINGEN.filter((m) => !m.geen); s.rooster = [{ t: 1, m: a.id, w: 0 }, { t: 2, m: b.id, w: 0 }]; loop(s, 6); return s; };
  it('neem je de tweede op, dan gaat de eerste in de wacht en kun je terug', () => {
    const s = twee(), [a, b] = s.gesprekken; doe(s, { d: 'neemop', id: a.id }, R); doe(s, { d: 'vraag', id: 'adres' }, R); doe(s, { d: 'neemop', id: b.id }, R);
    expect([a.status, b.status]).toEqual(['wacht', 'gesprek']); expect(gesprekNu(s)).toBe(b); doe(s, { d: 'neemop', id: a.id }, R); expect([a.status, b.status]).toEqual(['gesprek', 'wacht']); expect(a.gevraagd).toContain('adres'); expect(a.opgenomen).toBeLessThan(10);
    doe(s, { d: 'ophangen' }, R); expect(b.status).toBe('wacht'); doe(s, { d: 'neemop', id: b.id }, R); expect(gesprekNu(s)).toBe(b);
  });
  it('wie te lang in de wacht staat, hangt op', () => { const s = twee(), [a, b] = s.gesprekken; doe(s, { d: 'neemop', id: a.id }, R); doe(s, { d: 'neemop', id: b.id }, R); loop(s, 200); expect(a.status).toBe('klaar'); expect(b.status).toBe('gesprek'); });
  it('een antwoord dat onderweg was, komt ook in de wacht nog aan', () => { const s = twee(), [a, b] = s.gesprekken; doe(s, { d: 'neemop', id: a.id }, R); doe(s, { d: 'zeg', tekst: 'Wat ziet u?' }, R); doe(s, { d: 'neemop', id: b.id }, R); doe(s, { d: 'antwoord', gesprek: a.id, tekst: 'Rook.', vragen: [] }, R); expect(a.bezig).toBe(false); expect(a.regels.at(-1)!.t).toBe('Rook.'); });
});
