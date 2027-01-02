import { describe, expect, it } from 'vitest';
import { chatbericht, CHATRUST, keurWil, MAXCHATDAG, MAXDAG, telBericht, type Dagtelling } from '../src/spel/bericht';
import { bewijs, keurAbonnement, naar64, nieuweVapid, van64, versleutel } from '../src/worker/push';

const CURVE = { name: 'ECDH', namedCurve: 'P-256' } as const;
/** Sleutelpaar uit twee losse getallen, zoals ze in de norm staan. */
async function paar(pub: string, geheim: string): Promise<CryptoKeyPair> {
  const p = van64(pub),
    jwk = { kty: 'EC', crv: 'P-256', x: naar64(p.slice(1, 33)), y: naar64(p.slice(33)), d: geheim, ext: true };
  return {
    publicKey: await crypto.subtle.importKey('raw', p, CURVE, true, []),
    privateKey: await crypto.subtle.importKey('jwk', jwk, CURVE, true, ['deriveBits']),
  };
}
const UA = 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
  AUTH = 'BTBZMqHH6r4Tts7J_aSIgg';

describe('berichten op je telefoon', () => {
  it('versleutelt precies zoals het voorbeeld in RFC 8291', async () => {
    const sleutels = await paar(
      'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8',
      'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw',
    );
    const uit = await versleutel(
      { endpoint: 'https://fcm.googleapis.com/x', p256dh: UA, auth: AUTH },
      'When I grow up, I want to be a watermelon',
      { sleutels, zout: van64('DGv6ra1nlYgDCS1FRnbzlw') },
    );
    expect(naar64(uit)).toBe(
      'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',
    );
  });
  it('elk bericht krijgt een nieuwe sleutel en een nieuw zout', async () => {
    const a = { endpoint: 'https://fcm.googleapis.com/x', p256dh: UA, auth: AUTH },
      x = await versleutel(a, 'zelfde'),
      y = await versleutel(a, 'zelfde');
    expect(naar64(x)).not.toBe(naar64(y));
    expect(x.length).toBe(16 + 4 + 1 + 65 + 6 + 1 + 16);
  });
  it('de server tekent met zijn eigen sleutel, voor één bezorgdienst', async () => {
    const v = await nieuweVapid(),
      kop = await bewijs(v, 'https://fcm.googleapis.com/fcm/send/abc', 1_800_000_000_000),
      [, t, k] = /^vapid t=([\w.-]+), k=([\w-]+)$/.exec(kop)!,
      [a, b, c] = t.split('.');
    expect(k).toBe(v.pub);
    expect(van64(v.pub)).toHaveLength(65);
    expect(JSON.parse(new TextDecoder().decode(van64(b)))).toMatchObject({
      aud: 'https://fcm.googleapis.com',
      exp: 1_800_000_000 + 43_200,
    });
    expect(
      await crypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' },
        await crypto.subtle.importKey('raw', van64(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']),
        van64(c),
        new TextEncoder().encode(`${a}.${b}`),
      ),
    ).toBe(true);
    expect(kop).not.toContain(v.jwk.d!);
  });
  it('alleen echte bezorgdiensten', () => {
    const met = (endpoint: string, p256dh = UA, auth = AUTH) => keurAbonnement({ endpoint, keys: { p256dh, auth } });
    for (const u of [
      'https://fcm.googleapis.com/fcm/send/a:b',
      'https://updates.push.services.mozilla.com/wpush/v2/x',
      'https://web.push.apple.com/Qx',
      'https://wns2-am3p.notify.windows.com/w/?token=x',
    ])
      expect(met(u), u).not.toBeNull();
    for (const u of [
      'http://fcm.googleapis.com/x',
      'https://fcm.googleapis.com.evil.nl/x',
      'https://evil.nl/fcm.googleapis.com',
      'https://localhost/x',
      'https://169.254.169.254/x',
      'https://fcm.googleapis.com:8443/x',
      'https://a@fcm.googleapis.com/x',
      'https://evilnotify.windows.com.nl/',
      'niets',
      '',
    ])
      expect(met(u), u).toBeNull();
    expect(met('https://fcm.googleapis.com/x', 'kort')).toBeNull();
    expect(met('https://fcm.googleapis.com/x', UA, 'x')).toBeNull();
    for (const x of [null, 1, {}, { endpoint: 5 }]) expect(keurAbonnement(x)).toBeNull();
  });
  it('keuzes: alleen aan of uit, de rest blijft staan', () => {
    expect(keurWil({ les: false, x: 1, maat: 'ja' })).toEqual({
      les: false,
      maat: true,
      roep: true,
      avond: true,
      vriend: true,
      chat: true,
    });
    expect(keurWil(null, { les: false, maat: false, roep: true, avond: false, vriend: true, chat: false })).toEqual({
      les: false,
      maat: false,
      roep: true,
      avond: false,
      vriend: true,
      chat: false,
    });
  });
  it('chats tellen apart en komen niet vlak na elkaar', () => {
    const nu = 1_800_000_000_000;
    let t: Dagtelling | undefined = telBericht(undefined, nu, 'chat-team')!;
    expect(telBericht(t, nu + 1000, 'chat-team')).toBeNull();
    expect(telBericht(t, nu + 1000, 'chat-ABCDE')).not.toBeNull();
    expect(telBericht(t, nu + CHATRUST, 'chat-team')).not.toBeNull();
    for (let i = 1; i < MAXCHATDAG; i++) t = telBericht(t, nu + i * CHATRUST, 'chat-team')!;
    expect(telBericht(t, nu + MAXCHATDAG * CHATRUST, 'chat-team')).toBeNull();
    // Een uitnodiging komt nog gewoon door.
    for (let i = 0; i < MAXDAG; i++) t = telBericht(t, nu)!;
    expect(telBericht(t, nu)).toBeNull();
    expect(telBericht(t, nu + 86_400_000, 'chat-team')).toMatchObject({ n: 0, c: 1 });
  });
  it('een lange chat past in een bericht', () => {
    const b = chatbericht('Jan', 'x'.repeat(240), '/', 'team');
    expect(b.tekst).toHaveLength(160);
    expect(b.tag).toBe('chat-team');
  });
});
