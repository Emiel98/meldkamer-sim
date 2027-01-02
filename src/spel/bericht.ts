/** Waarvoor een speler een bericht op zijn telefoon wil, en of anderen mogen horen dat hij begint. */
export interface Wil {
  /** een opleiding is klaar */ les: boolean;
  /** iemand met wie je eerder speelde, begint een dienst */ maat: boolean;
  /** laat anderen weten dat jij begint */ roep: boolean;
  /** er komt een bijzondere avond */ avond: boolean;
  /** een vriend nodigt je uit, of iemand wil vrienden worden */ vriend: boolean;
  /** een vriend schrijft je, of iemand in je team of in een dienst die je samen speelt */ chat: boolean;
}
export const WIL: Wil = { les: true, maat: true, roep: true, avond: true, vriend: true, chat: true };
export const keurWil = (v: unknown, oud: Wil = WIL): Wil => {
  const w = (v && typeof v === 'object' ? v : {}) as Partial<Record<keyof Wil, unknown>>,
    k = (x: keyof Wil): boolean => (typeof w[x] === 'boolean' ? w[x] : oud[x]);
  return { les: k('les'), maat: k('maat'), roep: k('roep'), avond: k('avond'), vriend: k('vriend'), chat: k('chat') };
};
/** Zoals het scherm het laat zien. */
export interface PushStand {
  sleutel: string;
  wil: Wil;
  /** aantal toestellen */ n: number;
  /** aantal toestellen waar het proefbericht aankwam */ proef?: number;
}
export const MAXTOESTEL = 5,
  MAXMATEN = 30,
  /** zoveel berichten per dag, zonder die uit een chat */ MAXDAG = 25,
  /** chats hebben een eigen grens, zodat ze een uitnodiging nooit in de weg zitten */ MAXCHATDAG = 200,
  /** zo lang na een bericht uit een chat komt er geen nieuw bericht uit diezelfde chat */ CHATRUST = 2000,
  /** wie zo kort geleden wegviel uit een dienst, hoort de chat nog */ NETWEG = 30 * 60_000;
/** Een bericht uit een chat. `tag` zegt welke chat, zodat een nieuw bericht het vorige vervangt. */
export interface Chatbericht {
  titel: string;
  tekst: string;
  naar: string;
  tag: string;
}
export const chatbericht = (titel: string, tekst: string, naar: string, tag: string): Chatbericht => ({
  titel: titel.slice(0, 80),
  tekst: tekst.length > 160 ? `${tekst.slice(0, 157)}...` : tekst,
  naar,
  tag: `chat-${tag}`,
});
export interface Dagtelling {
  d: number;
  n: number;
  /** berichten uit een chat */ c?: number;
  /** wanneer elke chat voor het laatst een bericht gaf */ op?: Record<string, number>;
}
/** Telt een bericht mee. Geeft null als het er vandaag te veel worden, of als dezelfde chat net al een bericht gaf. */
export function telBericht(oud: Dagtelling | undefined, nu: number, chat = ''): Dagtelling | null {
  const d = Math.floor(nu / 86_400_000),
    t: Dagtelling = oud?.d === d ? oud : { d, n: 0 };
  if (!chat) return t.n >= MAXDAG ? null : { ...t, n: t.n + 1 };
  if ((t.c ?? 0) >= MAXCHATDAG || nu - (t.op?.[chat] ?? 0) < CHATRUST) return null;
  const vers = Object.entries(t.op ?? {}).filter(([, x]) => nu - x < CHATRUST);
  return { ...t, c: (t.c ?? 0) + 1, op: { ...Object.fromEntries(vers), [chat]: nu } };
}
