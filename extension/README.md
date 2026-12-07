# Shorts Transcript Puller – Chrome-Erweiterung

Zeigt das Transkript eines YouTube Shorts (oder normalen Videos) mit einem Klick an. Du kannst es kopieren oder als TXT speichern.

## Funktionen
- Auf Shorts-Seiten ist das Panel **standardmäßig aufgeklappt**. Klappst du es mit × ein, bleibt es in diesem Tab eingeklappt, bis du es über den Button **Transkript** (mit Logo, unten rechts) wieder öffnest. Auf normalen Videos öffnest du es über das Erweiterungs-Icon.
- Das Transkript erscheint als Liste mit **Zeitstempeln** (standardmäßig an, Schalter merkt sich deine Wahl). Ein Klick auf einen Zeitstempel springt im Video an diese Stelle. Die gerade gesprochene Zeile wird hervorgehoben und bleibt im Blick.
- Standardmäßig wird die **Originalsprache** gewählt (handgemachte Untertitel vor automatischen). Weitere Sprachen findest du im Auswahlfeld.
- **Kopier-Symbol** oben im Kopf (mit Häkchen als Bestätigung) und **Als TXT speichern** (mit Titel, Link und Sprache im Dateikopf). Beides übernimmt die Zeitstempel-Einstellung.
- Wechselst du zum nächsten Short, lädt das offene Panel automatisch das neue Transkript.
- Hell/Dunkel folgt dem YouTube-Design.
- Oberfläche auf **Deutsch oder Englisch**, je nach Browsersprache (Texte in `_locales/`).

## Installieren (ohne Chrome Web Store)
1. `chrome://extensions` öffnen → oben rechts **Entwicklermodus** einschalten.
2. **Entpackte Erweiterung laden** → den Ordner `extension` wählen.
3. Bereits offene YouTube-Tabs einmal neu laden.

## So funktioniert es
- `src/page.js` läuft im Seitenkontext (`world: MAIN`, ab `document_start`). Es liest die Untertitel mit, die der **YouTube-Player selbst lädt**. Fehlen sie noch, schaltet es die Untertitel über die offizielle Player-API kurz ein und danach wieder in den vorherigen Zustand.
- Die Erweiterung sendet **keine eigenen Anfragen** an YouTube oder an andere Server. Sie braucht keinen Server, kein Konto und keine Berechtigungen außer dem Zugriff auf youtube.com.
- `src/content.js` zeichnet Button und Panel (Shadow DOM, ohne `innerHTML`, weil YouTube Trusted Types erzwingt) und spricht über `postMessage` mit `page.js`.
- `src/background.js` öffnet und schließt das Panel bei einem Klick auf das Icon.

Warum keine Web-API: YouTube blockiert Transkript-Abrufe von Server-IPs (z. B. Vercel). Auch die interne Transkript-Schnittstelle verlangt inzwischen einen Sicherheitsnachweis. Im Browser des Nutzers mitzulesen ist der stabile Weg.

## Grenzen
- Videos ohne Untertitel (auch ohne automatische) haben kein Transkript → das Panel zeigt einen Hinweis.
- Wenn YouTube die Player-API ändert, muss `src/page.js` angepasst werden.

## Für den Chrome Web Store packen
```powershell
Compress-Archive -Path extension\manifest.json, extension\_locales, extension\src, extension\icons -DestinationPath shorts-transcript-puller.zip -Force
```
Icons neu erzeugen: `node extension/tools/make-icons.cjs`. Datenschutzhinweis: [PRIVACY.md](PRIVACY.md).
