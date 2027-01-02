import { html, nothing, type TemplateResult } from 'lit-html';
import { APP } from './app';
import type { PushStand, Wil } from '../spel/bericht';
import { uitgezet, vraag } from './account';
import { toonTeamchat } from './team';
import { openUitPad } from './vrienden';
import { samen, st, ui, ververs } from './staat';

/** Berichten op dit toestel, ook als het spel dicht is. De speler zet ze zelf aan. */
const KAN = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
  IOS = /iPhone|iPad/.test(navigator.userAgent),
  p = { r: null as PushStand | null, aan: false, bezig: false, gekeken: false, fout: '', goed: '' };
const PAD = '/api/account/push',
  bytes = (s: string): Uint8Array<ArrayBuffer> =>
    Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const doe = async (f: () => Promise<void>): Promise<void> => {
  if (p.bezig) return;
  p.bezig = true;
  p.fout = p.goed = '';
  ververs();
  try {
    await f();
  } catch (e) {
    if (!uitgezet(e)) p.fout = e instanceof Error && e.name !== 'AbortError' ? e.message : 'Dit lukt nu even niet.';
  }
  p.bezig = false;
  ververs();
};
const hier = async (): Promise<PushSubscription | null> =>
  (await (await navigator.serviceWorker.getRegistration('/'))?.pushManager.getSubscription()) ?? null;
/** Kijkt één keer of dit toestel al berichten krijgt, en geeft dan ook door als het adres is veranderd. */
export function kijkPush(): void {
  if (!KAN || p.gekeken) return;
  p.gekeken = true;
  void (async () => {
    const s = await hier();
    p.aan = !!s && Notification.permission === 'granted';
    p.r = await vraag<PushStand>(PAD, s ? { bij: s.toJSON() } : {});
    ververs();
  })().catch(() => {
    /* dan straks */
  });
}
const aan = (): Promise<void> =>
  doe(async () => {
    const mag = await Notification.requestPermission();
    if (mag !== 'granted')
      throw new Error(
        mag === 'denied'
          ? APP
            ? 'Je telefoon houdt berichten van Meldkamer tegen. Ga naar Instellingen, Apps, Meldkamer, Meldingen en zet ze daar aan.'
            : 'Je browser houdt berichten tegen. Sta meldingen toe bij de instellingen van deze site en probeer het opnieuw.'
          : 'Zonder toestemming kan ik geen berichten sturen.',
      );
    p.r ??= await vraag<PushStand>(PAD, {});
    await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    const reg = await navigator.serviceWorker.ready,
      s =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(p.r.sleutel) }));
    p.r = await vraag<PushStand>(PAD, { bij: s.toJSON() });
    p.aan = true;
    p.goed = 'Berichten staan aan op dit toestel.';
  });
const uit = (): Promise<void> =>
  doe(async () => {
    const s = await hier();
    if (s) {
      p.r = await vraag<PushStand>(PAD, { weg: s.endpoint });
      await s.unsubscribe();
    }
    p.aan = false;
  });
const proef = (): Promise<void> =>
  doe(async () => {
    p.r = await vraag<PushStand>(PAD, { proef: true });
    if (p.r.proef) p.goed = 'Verstuurd. Het bericht komt zo binnen.';
    else p.fout = 'Het bericht kwam niet aan. Zet berichten uit en weer aan.';
  });
const WAT: [keyof Wil, string, string, boolean][] = [
  ['les', 'Een opleiding is klaar', 'Dan kan die persoon weer mee', true],
  ['maat', 'Een medespeler begint een dienst', 'Iemand met wie je eerder samen speelde. Je kunt meteen meedoen', true],
  ['avond', 'Er komt een bijzondere avond', 'Zoals een stormavond voor iedereen', true],
  [
    'vriend',
    'Verzoeken en uitnodigingen',
    'Iemand wil vrienden worden, zegt ja op jouw verzoek of nodigt je uit',
    true,
  ],
  ['chat', 'Nieuwe chats', 'Van een vriend, in je team of in een dienst die je samen speelt', true],
  [
    'roep',
    'Laat medespelers weten dat ik begin',
    'Alleen als je een dienst samen begint. Zij kunnen dan meedoen',
    false,
  ],
];
export const pushTekst = (): string => (!KAN ? 'Niet op dit toestel' : p.aan ? 'Aan' : 'Uit');
export function pushkeuze(): TemplateResult {
  kijkPush();
  const r = p.r;
  return html`<div class="pushkeuze">${
    KAN
      ? html`<p>${p.aan ? 'Je krijgt berichten op dit toestel, of het spel nu open is of dicht.' : 'Krijg een bericht op dit toestel, of het spel nu open is of dicht.'}</p>
    <div class="opdrachten">${p.aan ? html`<button class="knop" ?disabled=${p.bezig} @click=${proef}>Stuur een proefbericht</button><button class="knop" ?disabled=${p.bezig} @click=${uit}>Zet uit op dit toestel</button>` : html`<button class="knop groen" ?disabled=${p.bezig} @click=${aan}>${p.bezig ? 'Even wachten' : 'Zet berichten aan'}</button>`}</div>`
      : html`<p>${IOS ? 'Zet Meldkamer eerst op je beginscherm: tik op Deel en dan op Zet op beginscherm. Open het spel daarna vanaf je beginscherm.' : APP ? 'Berichten in de app hebben Google Play-services nodig. Die staan niet op dit toestel.' : 'Deze browser kan geen berichten tonen. Probeer het met Chrome, Edge, Firefox of Samsung Internet.'}</p>`
  }
    ${p.fout ? html`<p class="fout" role="alert">${p.fout}</p>` : nothing}${p.goed ? html`<p class="goed" role="status">${p.goed}</p>` : nothing}
    ${
      r
        ? html`<div class="instel">${WAT.filter(([, , , eigen]) => !eigen || r.n > 0).map(
            ([k, n, t]) =>
              html`<label class="vink"><input type="checkbox" .checked=${r.wil[k]} ?disabled=${p.bezig} @change=${(
                e: Event,
              ) => {
                const v = (e.target as HTMLInputElement).checked;
                void doe(async () => {
                  p.r = await vraag<PushStand>(PAD, { wil: { [k]: v } });
                });
              }} /><span>${n}<small>${t}</small></span></label>`,
          )}</div>`
        : nothing
    }</div>`;
}
// Tikte de speler op een bericht terwijl het spel al open stond? Speelt hij niet, dan gaat hij erheen. Anders krijgt hij een regel in beeld.
if (KAN)
  navigator.serviceWorker.addEventListener('message', (e: MessageEvent) => {
    const d = e.data as { t?: string; naar?: string } | null;
    if (d?.t !== 'naar' || typeof d.naar !== 'string' || !d.naar.startsWith('/') || d.naar.startsWith('//')) return;
    const q = new URL(d.naar, location.origin).searchParams,
      code = q.get('code');
    if (q.get('open') === 'team') return toonTeamchat();
    if (openUitPad(q)) return;
    if (!st.s) {
      if (d.naar !== location.pathname + location.search) location.href = d.naar;
    } else if (code && code !== samen.code) {
      ui.leiding = '';
      ui.vriend = { van: '', wat: 'link', code };
      ververs();
    }
  });
