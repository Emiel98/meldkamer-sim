import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Opname as Soort } from '../src/ui/opname';
import { keurAbonnement, naar64, van64, versleutel } from '../src/worker/push';

const MAP = 'android/app/src/main/java/dev/workers/planningb/meldkamer';
const java = readdirSync(MAP)
  .map((f) => readFileSync(`${MAP}/${f}`, 'utf8'))
  .join('\n');

/** Een nagebootste app: dezelfde brug als Android, met een venster eromheen. */
function app(extra: Record<string, unknown> = {}) {
  const gedaan: string[] = [],
    w = new EventTarget() as EventTarget & Record<string, unknown>,
    nav: Record<string, unknown> = { userAgent: 'Android' };
  vi.stubGlobal('window', w);
  vi.stubGlobal('navigator', nav);
  vi.stubGlobal('addEventListener', w.addEventListener.bind(w));
  vi.stubGlobal('removeEventListener', w.removeEventListener.bind(w));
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
    kanBerichten: () => false,
    ...extra,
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
    const { APP } = await import('../src/ui/app');
    expect(APP).toBe(false);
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
  it('zonder Play-services zijn er geen berichten', async () => {
    const a = app();
    await import('../src/ui/app');
    expect('PushManager' in a.w).toBe(false);
    expect('serviceWorker' in a.nav).toBe(false);
  });
  it('berichten aanzetten, uitzetten en erop tikken gaat langs het toestel', async () => {
    const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/abc:def', keys: { p256dh: 'p', auth: 'a' } };
    let mag = false,
      ab = '',
      lukt = false,
      wacht = '/?code=ABCD';
    const sleutels: string[] = [],
      a = app({
        kanBerichten: () => true,
        magBerichten: () => mag,
        vraagBerichten: () => setTimeout(() => a.meld({ t: 'mag' })),
        abonnement: () => ab,
        abonneer: (x: string) => {
          sleutels.push(x);
          if (lukt) ab = JSON.stringify(sub);
          setTimeout(() => a.meld({ t: 'abonnee' }));
        },
        zegAf: () => (ab = ''),
        naar: () => {
          const n = wacht;
          wacht = '';
          return n;
        },
      });
    await import('../src/ui/app');
    const N = a.w.Notification as typeof Notification,
      sw = a.nav.serviceWorker as ServiceWorkerContainer,
      pm = (await sw.ready).pushManager,
      applicationServerKey = new Uint8Array([4, 251, 255, 1]);
    expect(N.permission).toBe('default');
    expect(await N.requestPermission()).toBe('denied');
    mag = true;
    expect(await N.requestPermission()).toBe('granted');
    expect(N.permission).toBe('granted');
    await expect(pm.subscribe({ applicationServerKey })).rejects.toThrow('Play-services');
    lukt = true;
    const s = await pm.subscribe({ applicationServerKey });
    expect(sleutels[1]).toBe('BPv_AQ');
    expect(s.toJSON()).toEqual(sub);
    expect((await (await sw.getRegistration('/'))!.pushManager.getSubscription())!.endpoint).toBe(sub.endpoint);
    await s.unsubscribe();
    expect(await pm.getSubscription()).toBeNull();
    const naar: unknown[] = [];
    sw.addEventListener('message', (e) => naar.push(e.data));
    await new Promise((k) => setTimeout(k, 5));
    wacht = '/?code=EFGH';
    a.meld({ t: 'naar' });
    a.meld({ t: 'naar' });
    expect(naar).toEqual([
      { t: 'naar', naar: '/?code=ABCD' },
      { t: 'naar', naar: '/?code=EFGH' },
    ]);
  });
  it.skipIf(spawnSync('javac', ['-version']).status !== 0)(
    'het toestel leest precies wat de server versleutelt',
    async () => {
      const uit = mkdtempSync(join(tmpdir(), 'geheim-'));
      try {
        const bouw = spawnSync('javac', ['-d', uit, `${MAP}/Geheim.java`, 'test/java/Proef.java']);
        expect(bouw.status, String(bouw.stderr)).toBe(0);
        const proef = (...x: string[]): string =>
          String(spawnSync('java', ['-cp', uit, 'dev.workers.planningb.meldkamer.Proef', ...x]).stdout).trim();
        // Een paar keer, want een getal dat met een nul begint is korter.
        const l = proef('nieuw', '300')
          .split('\n')
          .map((x) => x.split(' '));
        expect(l).toHaveLength(300);
        for (const [, pub, auth] of l)
          expect(
            keurAbonnement({ endpoint: 'https://fcm.googleapis.com/fcm/send/a:b', keys: { p256dh: pub, auth } }),
          ).not.toBeNull();
        const [prive, p256dh, auth] = l.find(([, p]) => van64(p)[1] === 0 || van64(p)[33] === 0) ?? l[0],
          tekst = JSON.stringify({ titel: 'Eén vriend', tekst: 'Tik om mee te spelen.', naar: '/?code=ABCD' }),
          d = await versleutel({ endpoint: 'https://fcm.googleapis.com/x', p256dh, auth }, tekst);
        expect(van64(proef('open', prive, p256dh, auth, naar64(d))).toString()).toBe(
          new TextEncoder().encode(tekst).toString(),
        );
        d[d.length - 1] ^= 1;
        expect(proef('open', prive, p256dh, auth, naar64(d))).toBe('fout');
        expect(proef('open', l[1][0], l[1][1], l[1][2], naar64(d))).toBe('fout');
        expect(proef('open', prive, p256dh, auth, 'AAAA')).toBe('fout');
      } finally {
        rmSync(uit, { recursive: true });
      }
    },
    60_000,
  );
  it('de app heeft hetzelfde logo als de site', () => {
    const app = readFileSync('android/app/src/main/res/drawable-nodpi/logo.png');
    expect(app.equals(readFileSync('public/icon-512.png'))).toBe(true);
  });
  it('elke pagina en elk soort bestand van het spel kent de app', () => {
    for (const p of ['/beheer', '/meldkamers', '/paneel', '/privacy', '/spelregels'])
      expect(java).toContain(`case "${p}":`);
    for (const s of ['html', 'js', 'mjs', 'css', 'wasm', 'svg', 'png', 'webp', 'woff', 'woff2', 'webmanifest'])
      expect(java).toContain(`case "${s}":`);
  });
});
