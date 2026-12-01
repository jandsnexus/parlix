/* Parlix Service Worker: schneller Start und offline nutzbar.
 * - Seite (index.html): erst Netz (damit Updates sofort ankommen), bei
 *   langsamem oder fehlendem Netz die gespeicherte Version
 * - Dateien mit Hash im Namen (/assets/…): einmal laden, danach aus dem Speicher
 * - Sonstiges (Icons, Manifest): aus dem Speicher, im Hintergrund auffrischen */
const CACHE = 'parlix-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

function timeout(ms) {
  return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    e.respondWith(
      (async () => {
        const cache = await caches.open(CACHE)
        const net = fetch(req).then((res) => {
          if (res.ok) cache.put('index', res.clone())
          return res
        })
        try {
          return await Promise.race([net, timeout(3500)])
        } catch {
          const hit = await cache.match('index')
          return hit || net
        }
      })(),
    )
    return
  }

  if (url.pathname.includes('/assets/')) {
    e.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(req)
        if (hit) return hit
        const res = await fetch(req)
        if (res.ok) cache.put(req, res.clone())
        return res
      }),
    )
    return
  }

  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req)
      const net = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone())
          return res
        })
        .catch(() => hit)
      return hit || net
    }),
  )
})
