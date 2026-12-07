# Shorts Transcript Puller – extension

Manifest V3 Chrome extension. Overview, screenshots and design notes: [main README](../README.md).

## Behaviour
- On Shorts pages the panel is **open by default**. Collapse it with × and it stays collapsed in this tab until you
  reopen it with the **Transcript** button (bottom right). On regular videos, open it with the toolbar icon.
- Transcript as a list with **timestamps** (on by default, the switch remembers your choice). Click a timestamp to jump
  there. The spoken line is highlighted and kept in view unless you scrolled away.
- **Original language** by default (hand-made captions before auto-generated ones). Other languages in the dropdown.
- **Copy** icon in the header (check mark as confirmation) and **Save as TXT** (title, link and language in the file
  header). Both follow the timestamp setting.
- Swipe to the next Short and an open panel loads the new transcript.
- Light/dark follows YouTube. UI language follows the browser (English, German).

## Install from source
1. Open `chrome://extensions` → turn on **Developer mode** (top right).
2. **Load unpacked** → pick this `extension` folder.
3. Reload YouTube tabs that were already open.

## Files
| File | Role |
|---|---|
| `src/page.js` | Runs in the page (`world: MAIN`, `document_start`). Reads the caption responses the YouTube player loads; if needed switches captions on via the player API and restores the previous state. Picks the default track. |
| `src/content.js` | Draws button and panel (Shadow DOM, no `innerHTML` because of Trusted Types), talks to `page.js` via `postMessage`, translates texts with `chrome.i18n`. |
| `src/background.js` | Toolbar icon: opens/closes the panel. |
| `_locales/en`, `_locales/de` | All UI texts. English is the fallback for every other browser language. |
| `tools/make-icons.cjs` | Regenerates `icons/*.png` (`node extension/tools/make-icons.cjs`). |

No API permissions; host access to `youtube.com` only. No own network requests.

## Limits
- Videos without any captions (not even auto-generated) have no transcript – the panel says so.
- If YouTube changes its player API, `src/page.js` must be adapted.

## Package for the Chrome Web Store
See [store/README.md](../store/README.md). Privacy policy: [PRIVACY.md](PRIVACY.md).
