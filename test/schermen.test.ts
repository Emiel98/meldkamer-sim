// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openSpel, SCHERMEN, type Venster, sluitSpel } from './hulp-scherm';

vi.setConfig({ testTimeout: 30_000 });
afterEach(() => {
  sluitSpel();
  history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
});
const veld = (naam: string): HTMLInputElement | null => document.querySelector(`[data-les="${naam}"] input`);
/** Op een telefoon staan vragen en invullen in twee delen onder het gesprek. */
async function naarDeel(v: Venster, deel: 'Vragen' | 'Invullen'): Promise<void> {
  const b = [...document.querySelectorAll<HTMLButtonElement>('.gtabs button')].find((x) =>
    x.textContent?.includes(deel),
  );
  if (b) await v.klik(b, deel);
}
async function neemOp(v: Venster): Promise<void> {
  await v.belt('hart');
  await v.klik(v.knop('opnemen'), 'opnemen');
}
async function maakIncident(v: Venster): Promise<void> {
  await neemOp(v);
  await naarDeel(v, 'Vragen');
  await v.klik(v.knop('vraag-adres'), 'de vraag naar het adres');
  await v.klik(v.knop('vraag-gebeurd'), 'de vraag wat er is gebeurd');
  await v.klik(v.knop('neemover'), 'het adres overnemen');
  await naarDeel(v, 'Invullen');
  await v.typ(veld('soort'), 'pijn op de borst');
  await v.toets('Enter', veld('soort')!);
  await v.klik(v.knop('prio'), 'prioriteit 1');
  await v.klik(v.knop('maak'), 'incident maken');
}

/** Naar het incident, en daar naar het deel met de gegevens. */
async function naarGegevens(v: Venster): Promise<void> {
  for (const t of ['Incidenten', '', 'Gegevens']) {
    if (!t) {
      // Op een telefoon staat eerst de lijst er, en opent een regel het incident.
      const rij = document.querySelector<HTMLElement>('tr.kies');
      if (rij && !document.body.textContent?.includes('Straat en plaats')) rij.click();
      await v.teken();
      continue;
    }
    const b = [...document.querySelectorAll<HTMLButtonElement>('nav button, [role=tab], .tabs button')].find((x) =>
      x.textContent?.trim().startsWith(t),
    );
    if (b && !document.body.textContent?.includes('Samenvoegen met een ander incident')) await v.klik(b, t);
  }
}

for (const scherm of SCHERMEN)
  describe(scherm.naam, () => {
    it('een gedeelde link staat meteen op het beginscherm, ook als je al een korps hebt', async () => {
      history.replaceState(null, '', '/?code=QWERT');
      const v = await openSpel(scherm, 1, 'begin');
      expect(v.tekst()).toContain('Je bent uitgenodigd om mee te spelen');
      expect(v.tekst()).toContain('Code QWERT');
      expect(v.metTekst('Doe mee')).toBeTruthy();
      await v.klik(v.metTekst('Niet nu'), 'niet nu');
      expect(v.tekst()).not.toContain('Je bent uitgenodigd');
      expect(location.search).toBe('');
    });

    it('opnemen: de beller komt aan de lijn, en er is nog niets ingevuld', async () => {
      const v = await openSpel(scherm);
      await v.belt('hart');
      expect(v.spel().gesprekken[0].status).toBe('belt');
      await v.klik(v.knop('opnemen'), 'opnemen');
      const g = v.spel().gesprekken[0];
      expect(g.status).toBe('gesprek');
      expect(v.tekst()).toContain('112 meldkamer, waarmee kan ik u helpen?');
      expect(v.tekst()).toContain(g.regels[1].t);
      // Het spel mag niets voorzeggen.
      expect(g.voor).toEqual({});
      await naarDeel(v, 'Invullen');
      expect(document.querySelectorAll('.prio [aria-pressed="true"]')).toHaveLength(0);
      expect(veld('soort')!.value).toBe('');
      expect(veld('plaats')!.value).toBe('');
    });

    it('samenvoegen: eerst vraagt het spel of je het zeker weet, daarna is er één incident', async () => {
      const v = await openSpel(scherm);
      await maakIncident(v);
      const a = v.spel().incidenten[0];
      await v.voerUit({ d: 'ophangen' });
      expect(v.tekst()).not.toContain('Samenvoegen met een ander incident');
      await v.voerUit({ d: 'nieuw', veld: { plek: a.plek, soort: a.soort, prio: 2 } });
      const b = v.spel().incidenten[1];
      await v.voerUit({ d: 'kies', incident: a.id });
      await naarGegevens(v);
      const kies = async (): Promise<void> => {
        const l = [...document.querySelectorAll('label')].find((x) =>
          x.textContent?.includes('Samenvoegen met een ander'),
        );
        const k = l?.querySelector('select');
        if (!k) throw new Error(`Geen keuze om samen te voegen. In beeld: ${v.tekst().slice(0, 500)}`);
        k.value = b.id;
        k.dispatchEvent(new Event('change', { bubbles: true }));
        await v.teken();
      };
      await kies();
      expect(document.querySelector('dialog')?.textContent).toContain('Incidenten samenvoegen?');
      await v.klik(v.metTekst('Toch niet'), 'toch niet');
      expect(v.spel().incidenten).toHaveLength(2);
      await kies();
      await v.klik(v.metTekst('Voeg samen'), 'voeg samen');
      expect(v.spel().incidenten.map((i) => i.id)).toEqual([a.id]);
      expect(document.querySelector('dialog')).toBeNull();
    });

    it('incident maken: wat je vraagt en invult, staat in het incident', async () => {
      const v = await openSpel(scherm);
      await maakIncident(v);
      const [i] = v.spel().incidenten;
      expect(i).toBeDefined();
      expect(i.soort).toBe('hart');
      expect(i.prio).toBe(1);
      expect(i.plek).toBeTruthy();
      expect(i.eenheden).toEqual([]);
      expect(v.spel().gesprekken[0].gevraagd).toEqual(['adres', 'gebeurd']);
      // Op een telefoon staat de soort erboven, op de computer het nummer.
      expect(v.tekst()).toMatch(new RegExp(`${i.id}|Pijn op de borst`));
    });

    it('eenheid sturen: pas na Alarmeer rijdt er iemand', async () => {
      const v = await openSpel(scherm);
      await maakIncident(v);
      if (!v.knop('een')) await v.klik(v.metTekst('Kies eenheden') ?? v.metTekst('Incidenten'), 'naar het incident');
      await v.klik(v.knop('een'), 'een ambulance');
      const [i] = v.spel().incidenten;
      expect(i.keuze.length).toBeGreaterThan(0);
      expect(i.ingezet).toEqual([]);
      await v.klik(v.knop('alarmeer'), 'alarmeren');
      expect(i.ingezet.length).toBeGreaterThan(0);
      await v.later(300);
      const e = v.spel().eenheden.find((x) => x.id === i.ingezet[0])!;
      expect(['AR', 'TP']).toContain(e.status);
      expect(v.tekst()).toContain(e.id);
    });

    it('niemand vrij: dat staat bij de inzet, en lenen kan niet', async () => {
      const v = await openSpel(scherm);
      await maakIncident(v);
      if (!v.knop('een')) await v.klik(v.metTekst('Kies eenheden') ?? v.metTekst('Incidenten'), 'naar het incident');
      expect(v.tekst()).not.toContain('Nu niet vrij');
      for (const e of v.spel().eenheden) if (e.id.startsWith('AMB')) e.status = 'BD';
      await v.voerUit({ d: 'kies', incident: v.spel().incidenten[0].id });
      // Het spel zegt niet zelf wat er nodig is. Alleen met een eigen voorstel staat het er.
      expect(v.tekst()).not.toContain('Nu niet vrij');
      expect(v.knop('voorstel')).toBeFalsy();
      v.spel().kamer!.inzet = { hart: [['AMB', 1]] };
      // Elk scherm laadt het spel opnieuw, dus haal dezelfde kopie op.
      const { zetInzet } = await import('../src/spel/meldingen');
      zetInzet({ hart: [['AMB', 1]] });
      await v.voerUit({ d: 'kies', incident: v.spel().incidenten[0].id });
      expect(v.tekst()).toContain('Nu niet vrij: ambulance');
      expect(v.tekst()).not.toMatch(/bijstand/i);
    });

    it('een mislukte alarmering en een incident dat nog loopt', async () => {
      const v = await openSpel(scherm);
      await maakIncident(v);
      if (!v.knop('een')) await v.klik(v.metTekst('Kies eenheden') ?? v.metTekst('Incidenten'), 'naar het incident');
      await v.klik(v.knop('een'), 'een ambulance');
      await v.klik(v.knop('alarmeer'), 'alarmeren');
      const [i] = v.spel().incidenten,
        e = v.spel().eenheden.find((x) => x.id === i.ingezet[0])!;
      await v.voerUit({ d: 'ophangen' });
      i.taken[0].runs[0].goed = false;
      await v.later(20);
      expect(v.tekst()).toContain('kreeg het alarm niet');
      await v.klik(v.metTekst('Alarmeer opnieuw'), 'opnieuw alarmeren');
      expect(e.mislukt).toBeFalsy();
      expect(v.tekst()).not.toContain('kreeg het alarm niet');
      // Sluiten van iets wat nog loopt, vraagt eerst. Een dubbele tik sluit dus niets.
      const knop = v.metTekst('Sluit incident') ?? document.querySelector<HTMLButtonElement>('[data-les="sluit"]');
      await v.klik(knop, 'sluiten');
      expect(i.status).toBe('open');
      await v.klik(v.metTekst('Laat open'), 'open laten');
      expect(i.status).toBe('open');
      await v.klik(knop, 'sluiten');
      await v.klik(v.metTekst('Sluit toch'), 'toch sluiten');
      expect(i.status).toBe('gesloten');
    });
  });

describe('zoekveld', () => {
  it('kiest ook goed als Enter komt voordat de lijst is getekend', async () => {
    const v = await openSpel(SCHERMEN[1]);
    await neemOp(v);
    const el = veld('soort')!;
    el.focus();
    el.dispatchEvent(new Event('focus'));
    el.value = 'pijn op de borst';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await v.teken();
    expect(v.spel().gesprekken[0].voor.soort).toBe('hart');
  });
});

describe('niveau op het scherm', () => {
  it('proeftijd: wel een stappenbalk, geen sneltoetsen', async () => {
    const v = await openSpel(SCHERMEN[0], 1);
    await v.belt('hart');
    expect(document.querySelector('.stappen .nu')?.textContent).toContain('Opnemen');
    await v.toets('F1');
    expect(v.spel().gesprekken[0].status).toBe('belt');
    await v.klik(v.knop('opnemen'), 'opnemen');
    expect(document.querySelector('.stappen .nu')?.textContent).toContain('Vragen');
    expect(document.querySelectorAll('.vragen kbd')).toHaveLength(0);
  });
  it('daarna: geen balk, wel sneltoetsen, maar niet terwijl je typt', async () => {
    const v = await openSpel(SCHERMEN[0], 2);
    await v.belt('hart');
    expect(document.querySelector('.stappen')).toBeNull();
    await v.toets('F1');
    const g = v.spel().gesprekken[0];
    expect(g.status).toBe('gesprek');
    await v.toets('1');
    expect(g.gevraagd).toEqual(['adres']);
    await v.toets('ArrowRight');
    expect(document.querySelector('.vraagtabs [aria-selected="true"]')?.textContent).toContain('Brand');
    await v.later(3);
    await v.toets('2', document.getElementById('zeg')!);
    expect(g.gevraagd).toEqual(['adres']);
  });
});
