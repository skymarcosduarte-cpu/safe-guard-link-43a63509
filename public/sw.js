// Kill-switch: la app ya no registra este service worker. Instalaciones
// antiguas lo conservan; esta versión borra sus cachés y se desregistra
// para que la app instalada vuelva a cargar la versión actual.
function isOwnCache(name) {
  return /^mats-/.test(name);
}

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      try {
        const names = await caches.keys();
        await Promise.allSettled(names.filter(isOwnCache).map((n) => caches.delete(n)));
        await self.clients.claim();
        const windows = await self.clients.matchAll({ type: "window" });
        await Promise.allSettled(windows.map((c) => c.navigate(c.url)));
      } finally {
        await self.registration.unregister();
      }
    })(),
  ),
);
