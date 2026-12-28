import { vi } from 'vitest';
import { afstandM } from '../src/spel/gebied';
import type { Kamer } from '../src/spel/kamer';
import { doeKorps, kamerVan, type Korps, type KorpsActie, type Straat } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';
import { STANDAARDREGELS } from '../src/spel/regels';
import type { Spel } from '../src/spel/sim';

/**
 * Opent het echte spel in een nagebootste browser, met een nagebootste server.
 * De test klikt op dezelfde knoppen als een speler. Kijkt niet naar opmaak; dat gebeurt met de hand.
 */
export interface Proefscherm {
  naam: string;
  breed: number;
  hoog: number;
  layout: 'klassiek' | 'werkplek';
}
export const SCHERMEN: Proefscherm[] = [
  { naam: 'computer, klassiek', breed: 1300, hoog: 860, layout: 'klassiek' },
  { naam: 'computer, werkplek', breed: 1500, hoog: 900, layout: 'werkplek' },
  { naam: 'telefoon, klassiek', breed: 360, hoog: 620, layout: 'klassiek' },
  { naam: 'telefoon, werkplek', breed: 360, hoog: 620, layout: 'werkplek' },
];

function korpsVoorProef(): { korps: Korps; kamer: Kamer } {
  const doe = (k: Korps | null, a: KorpsActie): Korps => {
    const u = doeKorps(k, a, NL, Date.now(), 42);
    if ('fout' in u) throw new Error(u.fout);
    return u.k!;
  };
  const plaats = NL.plaats.find((p) => p.naam === 'Elst' && p.regio === 7)!;
  const mk = NL.mk.find((m) => m.regios.includes(plaats.regio))!;
  const post = (soort: string): string =>
    NL.post
      .filter((p) => p.soort === soort && mk.regios.includes(p.regio))
      .sort((a, b) => afstandM(a.ll, plaats.ll) - afstandM(b.ll, plaats.ll))[0].id;
  let korps = doe(null, {
    d: 'begin',
    mk: mk.nr,
    plaats: NL.plaats.indexOf(plaats),
    posten: [post('po'), post('br'), post('am')],
  });
  korps = doe(korps, { d: 'snel' });
  const straten: Straat[] = Array.from({ length: 30 }, (_, i) => ({
    straat: `Proefstraat ${i}`,
    plaats: 'Elst',
    ll: [plaats.ll[0] + (i % 6) * 0.006 - 0.015, plaats.ll[1] + Math.floor(i / 6) * 0.004 - 0.01],
  }));
  const kamer = kamerVan(korps, NL, straten, 'korps_proef_1');
  if ('fout' in kamer) throw new Error(kamer.fout);
  return { korps, kamer };
}

/** Alleen wat het spel vraagt: breedte, hoogte en of er een muis is. */
function mediaVoor(s: Proefscherm): (q: string) => MediaQueryList {
  const past = (q: string): boolean =>
    [...q.matchAll(/\(([^)]+)\)/g)].every(([, eis]) => {
      const [k, v] = eis.split(':').map((x) => x.trim()),
        n = parseFloat(v);
      if (k === 'max-width') return s.breed <= n;
      if (k === 'min-width') return s.breed >= n;
      if (k === 'max-height') return s.hoog <= n;
      if (k === 'min-height') return s.hoog >= n;
      if (k === 'hover' || k === 'pointer') return s.breed > 920;
      return k === 'prefers-reduced-motion';
    });
  return (q) =>
    ({
      matches: past(q),
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList;
}

export interface Venster {
  spel: () => Spel;
  /** alles wat er op het scherm staat */ tekst: () => string;
  /** de knop die in de leerdienst zo heet; die namen liggen vast */ knop: (naam: string) => HTMLButtonElement | null;
  /** een knop met deze tekst, of iets dat ermee begint */ metTekst: (t: string) => HTMLButtonElement | null;
  klik: (el: HTMLElement | null, wat: string) => Promise<void>;
  /** wacht tot het scherm opnieuw is getekend */ teken: () => Promise<void>;
  /** laat zoveel seconden van het spel voorbijgaan */ later: (sec: number) => Promise<void>;
  /** laat precies deze melding binnenkomen, en verder niets */ belt: (melding: string) => Promise<void>;
  typ: (veld: HTMLInputElement | null, tekst: string) => Promise<void>;
  toets: (key: string, op?: HTMLElement) => Promise<void>;
  /** een actie zonder knop, als die knop er hier niet toe doet */ voerUit: (a: object) => Promise<void>;
  /** wat het spel naar de server stuurde */ gestuurd: string[];
}
interface Proefmk {
  s: Spel;
  voerUit: (a: object) => void;
  versnel: (n: number) => void;
}

/** De klokken die het spel startte. Na de test moeten ze stil, anders tikken ze door als de browser al weg is. */
const klokken: ReturnType<typeof setInterval>[] = [],
  echt = globalThis.setInterval;
export function sluitSpel(): void {
  for (const k of klokken.splice(0)) clearInterval(k);
}
export async function openSpel(
  scherm: Proefscherm,
  niveau: 1 | 2 | 3 = 1,
  tot: 'dienst' | 'begin' = 'dienst',
): Promise<Venster> {
  vi.stubGlobal('setInterval', (...x: Parameters<typeof setInterval>) => {
    const k = echt(...x);
    klokken.push(k);
    return k;
  });
  vi.resetModules();
  localStorage.clear();
  sessionStorage.clear();
  document.body.innerHTML = '<div id="app"></div>';
  Object.assign(window, { innerWidth: scherm.breed, innerHeight: scherm.hoog });
  vi.stubGlobal('matchMedia', mediaVoor(scherm));
  vi.stubGlobal('scrollTo', () => {});
  // Live verbindingen en geluid horen niet bij deze tests.
  vi.stubGlobal(
    'WebSocket',
    class {
      close(): void {}
      send(): void {}
      addEventListener(): void {}
    },
  );
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement): void {
    this.open = true;
  };

  const { korps, kamer } = korpsVoorProef(),
    gestuurd: string[] = [];
  const account = {
    naam: 'Proef',
    keur: null,
    boek: [],
    kamersleutel: 'x'.repeat(40),
    kamers: [],
    versie: 0,
    dienst: null,
    korps,
    regels: STANDAARDREGELS,
    niveau: { top: niveau, n: 0, van: 0, gem: 0 },
  };
  vi.stubGlobal('fetch', async (url: string | URL | Request) => {
    const pad = new URL(String(url instanceof Request ? url.url : url), 'http://localhost').pathname;
    gestuurd.push(pad);
    const uit =
      pad === '/api/account'
        ? account
        : pad === '/api/account/start'
          ? { kamer, korps }
          : pad === '/api/regels'
            ? { regels: STANDAARDREGELS }
            : null;
    return new Response(JSON.stringify(uit ?? { fout: 'Niet in de proef' }), {
      status: uit ? 200 : 404,
      headers: { 'content-type': 'application/json' },
    });
  });
  localStorage.setItem('meldkamer-account', JSON.stringify({ naam: 'Proef' }));
  localStorage.setItem(
    'meldkamer-keuzes@proef',
    JSON.stringify({
      geluid: false,
      stem: 'toestel',
      layout: scherm.layout,
      les: true,
      wakker: false,
      tril: false,
      niveau,
    }),
  );

  const { open } = await import('../src/ui/main');
  open();
  const mk = (window as unknown as { mk: Proefmk }).mk;
  const teken = async (): Promise<void> => {
    for (let i = 0; i < 3; i++) await new Promise((k) => setTimeout(k, 20));
  };
  const app = document.getElementById('app')!;
  const alle = (): HTMLButtonElement[] => [...app.querySelectorAll('button')];
  const v: Venster = {
    spel: () => mk.s,
    tekst: () => (app.textContent ?? '').replace(/\s+/g, ' '),
    knop: (naam) => app.querySelector<HTMLButtonElement>(`button[data-les="${naam}"], [data-les="${naam}"] button`),
    metTekst: (t) => alle().find((b) => (b.textContent ?? '').replace(/\s+/g, ' ').trim().startsWith(t)) ?? null,
    klik: async (el, wat) => {
      if (!el)
        throw new Error(
          `Er is geen knop voor ${wat}. In beeld: ${alle()
            .map((b) => b.textContent?.trim())
            .filter(Boolean)
            .join(' | ')
            .slice(0, 600)}`,
        );
      if ((el as HTMLButtonElement).disabled) throw new Error(`De knop voor ${wat} staat uit`);
      el.click();
      await teken();
    },
    teken,
    later: async (sec) => {
      mk.versnel(sec);
      document.dispatchEvent(new Event('visibilitychange'));
      await teken();
    },
    belt: async (melding) => {
      mk.s.rooster = [{ t: mk.s.tijd, m: melding, w: 47 }];
      mk.s.gepland = 1e9;
      Object.assign(mk.s.opties, { pager: false, uitmelden: false });
      await v.later(2);
    },
    typ: async (veld, tekst) => {
      if (!veld) throw new Error('Er is geen veld om in te typen');
      veld.focus();
      veld.dispatchEvent(new Event('focus'));
      await teken();
      veld.value = tekst;
      veld.dispatchEvent(new Event('input', { bubbles: true }));
      await teken();
    },
    toets: async (key, op = document.body) => {
      op.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await teken();
    },
    voerUit: async (a) => {
      mk.voerUit(a);
      await teken();
    },
    gestuurd,
  };
  for (let i = 0; i < 50 && !v.metTekst('Begin alleen'); i++) await teken();
  if (tot === 'begin') return v;
  await v.klik(v.metTekst('Begin alleen'), 'een dienst beginnen');
  // Een vorige test kan nog een open dienst bewaren. Dan vraagt het spel eerst of die weg mag.
  const opnieuw = v.metTekst('Begin toch opnieuw');
  if (opnieuw) await v.klik(opnieuw, 'opnieuw beginnen');
  for (let i = 0; i < 50 && !mk.s; i++) await teken();
  if (!mk.s) throw new Error('De dienst begint niet');
  await teken();
  // Berichten over nieuws en niveau gaan eerst weg, dan staat de gewone balk er.
  for (let i = 0; i < 4; i++) {
    const weg = app.querySelector<HTMLButtonElement>('.hint.taak .weg');
    if (!weg) break;
    weg.click();
    await teken();
  }
  return v;
}
