# Chrome Web Store – listing texts

Copy these into the developer dashboard. English is the default language, German is the second language
(the dashboard shows a language switch because the extension has `_locales/en` and `_locales/de`).

- **Name and summary** come from the extension itself (`extension/_locales/*/messages.json`: `extName`, `extDescription`).
- **Screenshots:** `store/screenshots/en/*.png` for English, `store/screenshots/de/*.png` for German, in the order 1–5.
- **Small promo tile:** `store/promo/small-promo-tile-440x280.png` (one for all languages).
- **Marquee (optional):** `store/promo/marquee-1400x560.png`.

---

## Store listing tab

### Category
Productivity → **Tools**

### Description – English

```
Transcripts for YouTube Shorts – in one click.

Many transcript tools are made for regular YouTube videos. Shorts Transcript Puller is built for Shorts: open a Short and the full transcript appears right next to it. Swipe to the next Short and the transcript follows automatically.

WHAT YOU GET
• Built for Shorts: the panel opens on every Short and updates as you swipe
• Regular videos, too: open it from the toolbar icon
• Original language by default (hand-made captions before auto-generated ones); every other caption language is one click away
• Timestamps on or off – click a timestamp to jump to that moment
• The spoken line is highlighted and stays in view
• Copy the transcript or save it as a TXT file (with title, link and language)
• Light and dark theme, matching YouTube
• Interface in English and German

PRIVATE BY DESIGN
• No account, no server, no tracking, no ads
• No requests of its own: it only reads the captions the YouTube player already loads for the video you are watching
• Runs only on youtube.com

GOOD TO KNOW
• Videos without any captions (not even auto-generated ones) have no transcript – the panel tells you so.
• Open source (MIT): https://github.com/Doc939/youtube-shorts-transcript-puller

Not affiliated with, endorsed or sponsored by YouTube or Google.
```

### Description – German

```
Transkripte für YouTube Shorts – mit einem Klick.

Viele Transkript-Tools sind für normale YouTube-Videos gemacht. Shorts Transcript Puller ist für Shorts gebaut: Öffne einen Short und das ganze Transkript erscheint direkt daneben. Wischst du zum nächsten Short, zieht das Transkript automatisch mit.

DAS BEKOMMST DU
• Für Shorts gebaut: Das Panel öffnet sich bei jedem Short und aktualisiert sich beim Wischen
• Auch für normale Videos: über das Erweiterungs-Symbol öffnen
• Standardmäßig die Originalsprache (echte Untertitel vor automatischen); jede andere Untertitel-Sprache mit einem Klick
• Zeitstempel ein oder aus – ein Klick auf einen Zeitstempel springt an diese Stelle
• Die gesprochene Zeile wird markiert und bleibt im Blick
• Transkript kopieren oder als TXT speichern (mit Titel, Link und Sprache)
• Helles und dunkles Design, passend zu YouTube
• Oberfläche auf Deutsch und Englisch

PRIVAT VON GRUND AUF
• Kein Konto, kein Server, kein Tracking, keine Werbung
• Keine eigenen Anfragen: Die Erweiterung liest nur die Untertitel, die der YouTube-Player für das gerade laufende Video ohnehin lädt
• Läuft nur auf youtube.com

GUT ZU WISSEN
• Videos ganz ohne Untertitel (auch ohne automatische) haben kein Transkript – das Panel sagt dir das.
• Open Source (MIT): https://github.com/Doc939/youtube-shorts-transcript-puller

Keine Verbindung zu YouTube oder Google; nicht von ihnen unterstützt oder gesponsert.
```

### Additional fields
- **Homepage URL:** https://github.com/Doc939/youtube-shorts-transcript-puller
- **Support URL:** https://github.com/Doc939/youtube-shorts-transcript-puller/issues
- **Mature content:** No

---

## Privacy practices tab

### Single purpose
```
Show the transcript (the captions as text) of the YouTube Short or video that is currently open, so the user can read along, copy it or save it as a TXT file.
```

### Permission justification
The extension requests no API permissions. It only has host access through its content scripts:

**Host permission – `https://www.youtube.com/*`, `https://m.youtube.com/*`**
```
Needed to show the transcript panel on YouTube pages and to read the captions that the YouTube player itself loads for the video being watched. The extension does not run on any other website and sends no requests of its own.
```

### Remote code
**No, I am not using remote code.** (All JavaScript is inside the package.)

### Data usage
Tick **none** of the data types. Then tick all three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

### Privacy policy URL
```
https://github.com/Doc939/youtube-shorts-transcript-puller/blob/main/extension/PRIVACY.md
```

---

## Package
Upload `dist/shorts-transcript-puller-<version>.zip` (build it with the command in `store/README.md`).
