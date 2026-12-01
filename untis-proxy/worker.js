/**
 * Parlix ⇄ WebUntis – kleiner Verbindungsserver (Cloudflare Worker)
 *
 * Warum? WebUntis nimmt keine Anfragen direkt von fremden Webseiten an (CORS).
 * Dieser Worker reicht die Anfragen von Parlix nur weiter – an genau EINE Schule.
 *
 * Sicherheit:
 *  - leitet ausschließlich an fos-fassbinder.webuntis.com weiter (kein offener Proxy)
 *  - nur erlaubte JSON-RPC-Methoden (Login, Stundenplan, Logout) und die Tagesnachrichten
 *  - antwortet nur der Parlix-Seite (CORS) – andere Webseiten können ihn nicht benutzen
 *  - speichert und protokolliert nichts: keine Passwörter, keine Stundenpläne
 */

const SERVER = 'https://fos-fassbinder.webuntis.com'
const SCHOOL = 'fos-fassbinder'
const SCHOOL_COOKIE = '_' + btoa(SCHOOL) // WebUntis erwartet „_<base64>“

const ALLOWED_ORIGINS = ['https://jandsnexus.github.io']
const ALLOWED_METHODS = new Set(['authenticate', 'logout', 'getTimetable', 'getCurrentSchoolyear', 'getTimegridUnits'])

function cors(origin) {
  const ok = ALLOWED_ORIGINS.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '')
  return ok
    ? {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, X-Untis-Session',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
      }
    : null
}

const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

function cookie(session) {
  // Session-ID nur aus erlaubten Zeichen übernehmen
  const sid = String(session || '').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 128)
  return `${sid ? `JSESSIONID=${sid}; ` : ''}schoolname="${SCHOOL_COOKIE}"`
}

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin')
    const headers = cors(origin)
    if (!headers) return new Response('Nicht erlaubt', { status: 403 })
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })

    const url = new URL(request.url)
    const session = request.headers.get('X-Untis-Session')

    try {
      // JSON-RPC: Login, Stundenplan, Logout
      if (url.pathname === '/rpc' && request.method === 'POST') {
        const body = await request.json()
        if (!body || !ALLOWED_METHODS.has(body.method)) return json({ error: { code: -1, message: 'Methode nicht erlaubt' } }, 400, headers)
        const res = await fetch(`${SERVER}/WebUntis/jsonrpc.do?school=${encodeURIComponent(SCHOOL)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookie(session), 'User-Agent': 'Parlix/1.0' },
          body: JSON.stringify({ id: String(body.id || '1'), method: body.method, params: body.params || {}, jsonrpc: '2.0' }),
        })
        return json(await res.json(), res.status, headers)
      }

      // Nachrichten des Tages (Durchsagen auf der WebUntis-Startseite)
      if (url.pathname === '/news' && request.method === 'GET') {
        const date = (url.searchParams.get('date') || '').replace(/\D/g, '').slice(0, 8)
        const res = await fetch(`${SERVER}/WebUntis/api/public/news/newsWidgetData?date=${date}`, {
          headers: { Cookie: cookie(session), 'User-Agent': 'Parlix/1.0', Accept: 'application/json' },
        })
        const text = await res.text()
        let data = null
        try {
          data = JSON.parse(text)
        } catch {
          /* keine JSON-Antwort */
        }
        return json(data ?? { error: 'keine Daten' }, res.ok ? 200 : res.status, headers)
      }

      return json({ error: 'unbekannt' }, 404, headers)
    } catch {
      return json({ error: { code: -2, message: 'WebUntis nicht erreichbar' } }, 502, headers)
    }
  },
}
