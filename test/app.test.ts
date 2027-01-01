import { readFileSync, readdirSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Opname as Soort } from '../src/ui/opname';

const MAP = 'android/app/src/main/java/dev/workers/planningb/meldkamer';
const java = readdirSync(MAP)
  .map((f) => readFileSync(`${MAP}/${f}`, 'utf8'))
  .join('\n');

/** Een nagebootste app: dezelfde brug als Android, met een venster eromheen. */
function app() {
  const gedaan: string[] = [],
    w = new EventTarget() as EventTarget & Record<string, unknown>,
    nav: Record<string, unknown> = { userAgent: 'Android' };
  vi.stubGlobal('window', w);
  vi.stubGlobal('navigator', nav);
  vi.stubGlobal('addEventListener', w.addEventListener.bind(w));
  vi.stubGlobal('MeldkamerApp', {
    kanLuisteren: () => true,
    luister: () => gedaan.push('luister'),
    klaarMetPraten: () => gedaan.push('klaar'),
    stopLuisteren: () => gedaan.push('stop'),
    stemmen: () => '[{"name":"nl-a","lang":"nl-NL"}]',
    zeg: (...x: unknown[]) => gedaan.push(`zeg ${x.join('|')}`),
    zwijg: () => gedaan.push('zwijg'),
    wakker: (x: boolean) => gedaan.push(`wakker ${x}`),
    deel: (...x: string[]) => gedaan.push(`deel ${x.join('|')}`),
    kopieer: (x: string) => gedaan.push(`kopieer ${x}`),
  });
  const meld = (detail: unknown): boolean => w.dispatchEvent(new CustomEvent('meldkamer-app', { detail }));
  return { gedaan, w, nav, meld };
}
async function opname(w: Record<string, unknown>): Promise<Soort> {
  vi.stubGlobal('SpeechRecognition', w.SpeechRecognition);
  const { Opname, kanPraten } = await import('../src/ui/opname');
  expect(kanPraten).toBe(true);
  return new Opname();
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('de Android-app', () => {
  it('in een browser verandert er niets', async () => {
    vi.resetModules();
    const { APP, bewaarBestand } = await import('../src/ui/app');
    expect(APP).toBe(false);
    expect(bewaarBestand('a.csv', 'x')).toBe(false);
  });
  it('alles wat het spel van de app vraagt, bestaat daar ook', () => {
    const brug = /interface Brug \{([\s\S]*?)\n\}/.exec(readFileSync('src/ui/app.ts', 'utf8'))![1],
      namen = [...brug.matchAll(/(\w+)\([^)]*\): \w+;/g)].map((x) => x[1]).sort(),
      daar = [...java.matchAll(/@JavascriptInterface public \w+ (\w+)\(/g)].map((x) => x[1]).sort();
    expect(namen.length).toBeGreaterThan(8);
    expect(daar).toEqual(namen);
  });
  it('wat je inspreekt komt aan, en weigeren geeft een zin', async () => {
    const a = app();
    await import('../src/ui/app');
    const o = await opname(a.w);
    o.begin();
    a.meld({ t: 'hoort', tekst: 'wat is het', af: false });
    const e = o.eind();
    a.meld({ t: 'hoort', tekst: 'wat is het adres', af: true });
    a.meld({ t: 'klaar' });
    expect(await e).toBe('wat is het adres');
    expect(a.gedaan).toEqual(['luister', 'klaar']);
    o.begin();
    a.meld({ t: 'fout', fout: 'not-allowed' });
    a.meld({ t: 'klaar' });
    await expect(o.eind()).rejects.toThrow('toestemming');
  });
  it('delen, kopiëren, voorlezen en het scherm aan houden gaan naar het toestel', async () => {
    const a = app();
    await import('../src/ui/app');
    const n = a.nav as unknown as Navigator;
    await n.share({ title: 'T', text: 'Speel mee', url: 'https://x/?code=A' });
    await n.clipboard.writeText('hoi');
    await (await n.wakeLock.request('screen')).release();
    const s = a.w.speechSynthesis as SpeechSynthesis,
      U = a.w.SpeechSynthesisUtterance as typeof SpeechSynthesisUtterance,
      u = new U('Dag');
    u.voice = s.getVoices()[0];
    s.speak(u);
    expect(a.gedaan).toEqual([
      'deel T|Speel mee https://x/?code=A',
      'kopieer hoi',
      'wakker true',
      'wakker false',
      'zeg Dag|nl-a|1|1',
    ]);
  });
  it('elke pagina en elk soort bestand van het spel kent de app', () => {
    for (const p of ['/beheer', '/meldkamers', '/paneel', '/privacy', '/spelregels'])
      expect(java).toContain(`case "${p}":`);
    for (const s of ['html', 'js', 'mjs', 'css', 'wasm', 'svg', 'png', 'webp', 'woff', 'woff2', 'webmanifest'])
      expect(java).toContain(`case "${s}":`);
  });
});
