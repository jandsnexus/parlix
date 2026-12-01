# Parlix ⇄ WebUntis – Verbindungsserver

WebUntis nimmt keine Anfragen direkt von Webseiten an. Dieser kleine Cloudflare Worker
reicht die Anfragen von Parlix weiter – nur an `fos-fassbinder.webuntis.com`, nur für die
Parlix-Seite, nur Login/Stundenplan/Logout und die Nachrichten des Tages.
Er speichert und protokolliert nichts.

## Einrichten (einmalig, kostenlos, ca. 5 Minuten)

1. Auf **dash.cloudflare.com** ein kostenloses Konto anlegen und einloggen.
2. Links **Workers & Pages** öffnen → **Erstellen / Create** → **Worker erstellen**
   (Vorlage „Hello World“).
3. Als Namen `parlix-untis` eingeben → **Deploy**.
4. **Code bearbeiten / Edit code** öffnen, den ganzen Inhalt löschen und den Inhalt von
   `worker.js` aus diesem Ordner einfügen → **Deploy**.

Aktuell eingerichtet: `https://parlix-untis.singhsamreen500.workers.dev` (in `src/lib/untis.ts` hinterlegt).
5. Die Adresse kopieren, z. B. `https://parlix-untis.DEIN-NAME.workers.dev`.
6. In Parlix: **Mehr → WebUntis → Verbindungsserver** die Adresse eintragen → Speichern.
   (Oder die Adresse in `src/lib/untis.ts` bei `UNTIS_PROXY_DEFAULT` eintragen – dann
   gilt sie automatisch für alle.)

## Grenzen

- Kostenloser Tarif: 100.000 Anfragen pro Tag. Parlix braucht pro Aktualisierung
  etwa 4 Anfragen und aktualisiert höchstens alle 5–10 Minuten, solange die App offen ist.
- Erlaubte Herkunft: `https://jandsnexus.github.io` (und `localhost` zum Testen).
