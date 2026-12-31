/** Links naar buiten die het beheer zelf plaatst, zoals een Discord. Laadt niets van het spel, want het inlogscherm gebruikt dit ook. */
export interface Link {
  naam: string;
  url: string;
}
export const MAXLINKS = 5;
/** Alleen een echt https-adres mag op het scherm komen, nooit `javascript:` of een wachtwoord in het adres. */
export function keurUrl(v: unknown): string | null {
  const t = typeof v === 'string' ? v.trim() : '';
  if (!t || t.length > 300) return null;
  try {
    const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(t) ? t : `https://${t}`);
    return u.protocol === 'https:' && /\.[a-z\d-]{2,}$/i.test(u.hostname) && !u.username && !u.password ? u.href : null;
  } catch {
    return null;
  }
}
export function keurLinks(v: unknown): Link[] | { fout: string } {
  if (!Array.isArray(v) || v.length > MAXLINKS) return { fout: `Er passen hooguit ${MAXLINKS} links.` };
  const uit: Link[] = [];
  for (const x of v as Partial<Link>[]) {
    const naam =
        typeof x?.naam === 'string'
          ? x.naam
              .normalize('NFC')
              .replace(/[\p{Cc}\p{Cf}<>]/gu, ' ')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 24)
          : '',
      url = keurUrl(x?.url);
    if (naam.length < 2) return { fout: 'Geef elke link een naam.' };
    if (!url) return { fout: `Het adres bij ${naam} klopt niet. Het begint met https://.` };
    uit.push({ naam, url });
  }
  return uit;
}
/** Een link naar Discord krijgt een spraakwolk, de rest een pijl. */
export const isDiscord = (url: string): boolean => {
  const h = URL.canParse(url) ? new URL(url).hostname : '';
  return /(^|\.)discord(app)?\.(gg|com)$/.test(h);
};
