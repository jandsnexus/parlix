# Parlix – dein Sprachlabor

**Parlix** kommt von *parler* – sprechen. Die App bringt dir Sprachen so bei, dass du sie **laut sagen** kannst. Lesen und Schreiben laufen im Hintergrund mit.

Die Oberfläche ist auf Deutsch. Oben wählst du die Sprache, die du lernen willst – jede hat ihr eigenes Farbthema:

| Sprache | Thema |
|---|---|
| Startseite (Deutsch) | Dunkelblau / Navy |
| **Fuṣḥā** (Hocharabisch, MSA) | Waldgrün |
| **Französisch** | Ozeanblau |
| **Darija** (marokkanisches Arabisch) | Dunkles Blutrot |

## Zugang

Beim Start lädt sich die Parlix-Kugel auf und verbindet sich. Danach fragt die App nach einem **Zugangscode**. Im Quelltext steht nur ein PBKDF2-Hash des Codes, nicht der Code selbst. Entsperrt wird nur bis zum nächsten Neuladen: Beim Wechseln zwischen Sprachen und Modulen bleibt Parlix offen, nach Neuladen, erneutem Öffnen oder mehr als einer Minute im Hintergrund ist wieder der Code nötig. Über das Zahnrad → **App sperren** sperrt man sofort.

> Hinweis: Das ist ein Sichtschutz für eine statische Webseite, kein Server-Login. Echte Zugriffskontrolle bräuchte einen Server oder einen Dienst wie Cloudflare Access.

## App auf dem Home-Bildschirm

- **iPhone (Safari):** Teilen → „Zum Home-Bildschirm“
- **Android (Chrome):** Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“

Das Icon ist die Parlix-Kugel. Neu erzeugen: `npm run dev` starten, dann `npm run icons` (braucht Python mit `playwright` und `pillow`).

## Die Module

1. **Vokabeln** – Karteikarten (Flashcards) mit Spaced Repetition (vereinfachtes SM-2), Themen-Decks und persönliche Wortlisten mit eigenen Wörtern.
2. **Grammar Lab** – Regeln, Konjugationstabellen zum Anhören, Bindewörter, Satzbau, Sprechübungen und interaktive Quizze.
3. **Sentence Builder** – Sätze aus Wortkacheln bauen, Person + Verb + Objekt kombinieren und Fehler in Sätzen erkennen.
4. **Progress** – Tagesziel (XP), Serie, Trefferquote, 7-Tage-Verlauf, Wiederholungsplan, Wortschatz pro Thema und Lernziele.
5. **Language Coach** – persönlicher Tagesplan, Gesprächsszenen (Dialoge zum Mitsprechen), Sprech-Challenge, schwierigste Wörter, Tipp des Tages und Erklärungen.
6. **Wurzeln** (nur Fuṣḥā) – 30 Wurzeln mit Wortfamilien, 10 Muster (awzān), die Verbstämme I–X und ein Quiz „Wurzel finden / Muster erkennen“.

### Umfang der Inhalte

| | Fuṣḥā | Französisch | Darija |
|---|---|---|---|
| Wörter (16 Themen, A1–A2) | ~258 | ~258 | ~259 |
| Grammatik-Themen (A1–B1) | 20 | 24 | 19 |
| Sätze bauen / Fehler finden | 24 / 12 | 24 / 12 | 24 / 12 |
| Gesprächsszenen | 5 | 5 | 5 |

Die Inhalte liegen in `src/data/` (`words-*.ts` im Kompaktformat, `extra-*.ts`, `roots.ts`).

## Sprechen

- **Anhören:** Sprachausgabe über die Web Speech API (`ar-SA`, `fr-FR`, `ar-MA`).
- **Nachsprechen:** Spracherkennung im Browser (Chrome / Edge). Parlix vergleicht das Gehörte mit dem Zielsatz und gibt eine Punktzahl.
- In Browsern ohne Spracherkennung bewertest du dich selbst.

Arabische Texte werden immer mit Vokalzeichen (Ḥarakāt) und optionaler Umschrift angezeigt. Die Umschrift lässt sich in den Einstellungen (Zahnrad) ausschalten.

## Starten

```bash
npm install
npm run dev      # Entwicklungsserver
npm run build    # Produktions-Build nach dist/
```

Der Fortschritt wird lokal im Browser gespeichert (`localStorage`), es gibt kein Konto und keinen Server.

## Veröffentlichen

Der Workflow `.github/workflows/deploy.yml` baut die App bei jedem Push auf `main` und veröffentlicht sie über GitHub Pages. Einmalig in den Repo-Einstellungen unter **Settings → Pages → Source** „GitHub Actions“ auswählen.

## Neue Sprache hinzufügen

1. `src/data/<sprache>.ts` nach dem Vorbild von `fr.ts` anlegen (Wörter, Grammatik, Sätze, Fehlersätze, Kombinationen, Erklärungen).
2. In `src/data/types.ts` die `LangId` erweitern und in `src/data/languages.ts` + `src/data/index.ts` eintragen.
3. In `src/index.css` ein Farbthema `[data-theme='<id>']` ergänzen.

## Technik

React 19, TypeScript, Vite – ohne weitere Abhängigkeiten.

## Schule

Parlix startet direkt im Schulbereich – ohne Code. Die Sprachen sind versteckt: Kugel antippen → **Sprachen** → Zugangscode.

Tippe auf die Kugel (oben links oder auf der Startseite) und wähle **Schule** – die Kugel gleitet in die Mitte, wechselt von Blau zu Beige und landet im Schulbereich.

- Schule, Schulart und Klasse eintragen
- Notenarten: Schulaufgabe, Kurzarbeit, Mündlich, Praktikum. Halbjahresergebnis nach § 21 FOBOSO: jede Schulaufgabe zählt so viel wie der Schnitt aller übrigen Noten
- Punkte 0–15 (Standard), Noten 1–6 mit + / −, Kommanoten; Halbjahre; feste Zeugnisnote möglich
- Kalender mit Monatsansicht, Terminen, Praktikumstagen und „Note eintragen“ nach dem Termin
- Praktikum je Halbjahr mit 3 Phasen: Praktikumsbericht als Fotos (Deckblatt + Seiten, zum Durchblättern), Arbeitszeiten pro Tag, Fotos, Dateien, Note und Notizen
- Rechner (Schnitt, Punkte → Note, Punkte-Tabelle, Abi-Schnitt) und Statistik
- Alles bleibt lokal auf dem Gerät; Sicherung als JSON
