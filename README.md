# Parlix

Schul-App für die RWF-FOS München: Noten, Stundenplan, Kalender, Praktikum und Bibliothek.

- **Noten:** Punkte 0–15 (Standard), Noten 1–6 mit + / −, Kommanoten; Halbjahre; feste Zeugnisnote möglich. Halbjahresergebnis nach § 21 FOBOSO: jede Schulaufgabe zählt so viel wie der Schnitt aller übrigen Noten
- **Stundenplan:** eintragen, teilen, einfügen; mit WebUntis auch Ausfälle und Vertretungen. In den Ferien steht dort eine große Ferien-Anzeige
- **Kalender:** Termine, Ferien, Feiertage, Praktikumstage
- **Praktikum:** 3 Phasen je Halbjahr mit Bericht als Fotos, Fehltagen, Dateien und Note
- **Galaxy:** Fotos, Dateien und Notizen nach Fächern
- **Rechner und Statistik**

Alle Daten bleiben auf dem Gerät; Übertragen geht per Sicherungsdatei. Der Verbindungsserver für WebUntis liegt in `untis-proxy/`.

## Starten

```bash
npm install
npm run dev      # Entwicklungsserver
npm run build    # Produktions-Build nach dist/
```

## Veröffentlichen

`.github/workflows/deploy.yml` baut und veröffentlicht die App bei jedem Push auf `main` über GitHub Pages.

## App auf dem Home-Bildschirm

- **iPhone (Safari):** Teilen → „Zum Home-Bildschirm“
- **Android (Chrome):** Menü ⋮ → „App installieren“

## Technik

React 19, TypeScript, Vite.
