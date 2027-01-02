/* Toont berichten van Meldkamer. Bewaart niets: het spel zelf komt altijd vers van de server. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* leeg bericht */ }
  e.waitUntil(self.registration.showNotification(String(d.titel || 'Meldkamer'), { body: String(d.tekst || ''), icon: '/icon-192.png', tag: String(d.tag || 'meldkamer'), renotify: true, lang: 'nl', data: { naar: String(d.naar || '/') } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); let u = new URL('/', self.location.origin); try { const x = new URL(e.notification.data.naar, self.location.origin); if (x.origin === self.location.origin) u = x; } catch { /* dan naar het begin */ }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (l) => { const v = l.find((c) => new URL(c.url).pathname === '/'); if (!v) return self.clients.openWindow(u.href); await v.focus(); v.postMessage({ t: 'naar', naar: u.pathname + u.search }); }));
});
