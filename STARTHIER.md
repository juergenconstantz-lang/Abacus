# Magic Page System — Installation

Drei Schritte. Zehn Minuten. Kein Vorwissen nötig.

---

## Schritt 1: Ordner ablegen

Entpacke den Ordner `magic-page-system` an eine Stelle, die du wiederfindest.
Empfehlung: direkt auf den Schreibtisch.

**Wichtig:** Der Ordner muss zusammenbleiben. `.claude` und `templates` gehören
zusammen — wird einer der beiden verschoben, findet der Agent seine Bausteine nicht mehr.

---

## Schritt 2: Claude Code in diesem Ordner öffnen

**Mac:** Terminal öffnen, `cd ` eintippen (mit Leerzeichen am Ende), den Ordner
ins Terminal-Fenster ziehen, Enter drücken. Danach:

    claude

**Windows:** Rechtsklick auf den Ordner -> „In Terminal öffnen" -> dann `claude` eintippen.

Du hast Claude Code noch nicht? Dann zuerst Bauplan 0 durcharbeiten — der setzt bei null an.

---

## Schritt 3: Loslegen

Tippe einfach:

    Bau mir eine Webseite

Der Agent stellt dir ein paar Fragen (für wen, was ist dein Angebot, hast du ein Logo)
und baut dann. Du musst nichts weiter aufrufen.

---

## Prüfen, ob alles da ist

Falls du sichergehen willst, tippe im Terminal in diesem Ordner:

    cd templates/library && node _base/scan-library.mjs

Erwartete Antwort: **`indexed 73 components`** plus die Liste der Kategorien.

Kommt eine Fehlermeldung wie „Cannot find module" oder eine kleinere Zahl,
ist das Paket unvollständig — dann melde dich beim Support.

**Node.js ab Version 22** wird gebraucht. Prüfen mit `node -v`.
Falls nicht vorhanden: https://nodejs.org (LTS-Version).

---

## Bilder (optional)

Die Bausteine bringen eigene Bilder mit — du kannst sofort loslegen.

Wenn der Agent **frische Fotos holen** oder **Bilder erzeugen** soll, braucht er dafür
einen eigenen Schlüssel. Beides ist optional und kostet dich nichts extra:

1. Datei `.env.local.example` in diesem Ordner zu `.env.local` kopieren
2. Schlüssel eintragen, den du brauchst:
   - `PIXABAY_API_KEY` — kostenlose Fotos, kommerziell nutzbar → https://pixabay.com/api/docs/
   - `OPENAI_API_KEY` — Bilder von der KI erzeugen lassen → https://platform.openai.com/api-keys

Ohne Schlüssel sagt dir der Agent Bescheid und arbeitet mit deinen eigenen Bildern
oder denen der Bausteine weiter.

---

## Was drin ist

| Bestandteil | Wo |
|---|---|
| **73 Bausteine** in 30 Kategorien | `templates/library/` |
| **10 Farbwelten** | `templates/library/_base/themes.json` |
| **Der Builder** (Planer, Zusammenbau, Logo-Farben) | `templates/library/_base/*.mjs` |
| **14 Skills** (Website + SEO-Werkzeuge) | `.claude/skills/` |
| **14 Kurzbefehle** | `.claude/commands/` |
| **9 Spezialisten** | `.claude/agents/` |

---

## Die wichtigsten Kurzbefehle

| Befehl | Was er macht |
|---|---|
| `/website` | Neue Seite bauen — der Hauptbefehl |
| `/build` | Bestehende Seite neu zusammenbauen |
| `/qa` | Seite gegen die 18 Punkte prüfen |
| `/seo-check` | Auffindbarkeit prüfen |
| `/seo-aeo` | Optimierung für KI-Antworten |
| `/generate-schema` | Strukturierte Daten erzeugen |

Alle 14 siehst du in Claude Code, wenn du `/` tippst.
