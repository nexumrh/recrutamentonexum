/* Avisos no celular do Portal do candidato (27/12/2026).
   Service worker só de avisos: não guarda nada em cache e não mexe nas páginas.
   O texto chega do servidor do NEXUM (Web Push) e aparece mesmo com o portal fechado. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (er) { d = { corpo: e.data ? e.data.text() : '' }; }
  const titulo = String(d.titulo || 'NEXUM Recrutamento').slice(0, 80);
  e.waitUntil(self.registration.showNotification(titulo, {
    body: String(d.corpo || '').slice(0, 240), icon: 'rs-push-icone.png', badge: 'rs-push-selo.png',
    tag: String(d.tag || 'rs').slice(0, 60), renotify: true, data: { url: d.url || '' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  let url = (e.notification.data && e.notification.data.url) || '';
  try { const u = new URL(url, self.location.origin); url = u.origin === self.location.origin ? u.href : self.location.origin + '/rs_candidato.html'; } catch (er) { url = self.location.origin + '/rs_candidato.html'; }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) { if (c.url.includes('/rs_candidato') && 'focus' in c) { if ('navigate' in c) c.navigate(url).catch(() => null); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
