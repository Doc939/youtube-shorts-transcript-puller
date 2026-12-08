# Shorts Transcript Puller

**Transcripts for YouTube Shorts – in one click.** A Chrome extension that shows the full transcript right next to the
Short you are watching, follows you as you swipe, and lets you copy it or save it as TXT. Works on regular videos, too.

![Transcript panel next to a YouTube Short](store/screenshots/en/1-shorts.png)

## Features
- **Built for Shorts** – the panel opens on every Short and loads the next transcript as you swipe.
- **Regular videos, too** – open it from the toolbar icon.
- **Original language by default**, hand-made captions before auto-generated ones; every other caption language is one click away.
- **Timestamps** on or off; click one to jump there. The spoken line is highlighted and stays in view.
- **Copy** or **save as TXT** (with title, link and language).
- Light and dark theme like YouTube · interface in English and German.
- **Private:** no account, no server, no tracking – see [PRIVACY.md](extension/PRIVACY.md).

| Every caption language | Copy or save as TXT | Regular videos |
|---|---|---|
| ![Switching to German captions](store/screenshots/en/2-languages.png) | ![Plain text mode](store/screenshots/en/3-copy-txt.png) | ![Panel on a regular video](store/screenshots/en/4-regular-video.png) |

## Install
- **Chrome Web Store:** [Add to Chrome](https://chromewebstore.google.com/detail/shorts-transcript-puller/dfnjdkemndhapofljjlpokbacgdgljla).
- **From source:** open `chrome://extensions`, turn on *Developer mode*, click *Load unpacked* and pick the
  [`extension/`](extension/) folder. Reload YouTube tabs that were already open.

## Troubleshooting
| Message or problem | What to do |
|---|---|
| No panel or button after installing | Reload YouTube tabs that were already open before the install. |
| "Open a YouTube video or a Short first." | The toolbar icon only works on a video or Short page. |
| "The YouTube player is not ready yet." | Wait until the video plays, then try again. |
| "This video has no captions, so there is no transcript." | Nothing to fix: the video has no captions at all. |
| "YouTube did not load the captions." | Play the video for a second, then try again. |
| "The captions of this video are empty." | Pick another language in the dropdown, if there is one. |

Still stuck? [Open an issue](https://github.com/Doc939/youtube-shorts-transcript-puller/issues) with the video link and your Chrome version.

## How it works

```mermaid
flowchart LR
  subgraph YouTube tab
    P[YouTube player] -- loads captions --> Y[(YouTube)]
    PJ["page.js<br/>(page world)"] -. reads caption responses .-> P
    PJ -- "turns captions on via player API<br/>(only if not loaded yet)" --> P
    CJ["content.js<br/>(isolated world, Shadow DOM UI)"] <-- postMessage --> PJ
  end
  BG["background.js<br/>(toolbar icon)"] -- toggle --> CJ
```

- **No own requests.** YouTube blocks transcript downloads from server IPs and protects its internal transcript API.
  So instead of fetching anything, `page.js` runs in the page and *listens* to the caption responses the YouTube player
  loads itself (`fetch`/`XMLHttpRequest` to `/api/timedtext`). If the captions are not loaded yet, it switches them on
  briefly through the player API and restores the previous state afterwards.
- **Two worlds.** Only the page world can see the player; only the isolated world can use extension APIs (`chrome.i18n`,
  messaging). The two scripts talk via `window.postMessage`. Errors cross that bridge as short codes and are translated in `content.js`.
- **UI in Shadow DOM.** The panel cannot be broken by YouTube's CSS and does not leak styles into the page. It is built
  without `innerHTML`, because YouTube enforces Trusted Types.
- **Shorts navigation.** YouTube is a single-page app. The extension listens to `yt-navigate-finish` and only lets the
  newest request update the panel, so fast swipes never show the transcript of the previous Short.

### Finding the original language
"Show the original language by default" sounds simple, but caption lists are messy:

| Case | Problem | Solution |
|---|---|---|
| AI-dubbed videos | One audio track per language and auto-captions for each one, listed alphabetically → the first track was *Afrikaans* | Use the audio track that is **not auto-dubbed** and take its language |
| Dubbed video, German viewer | YouTube plays the German dub and recommends German captions | Same rule – the original track wins over the viewer's language |
| Single audio track | YouTube's recommended track follows the viewer's language | The one auto-generated track is made from the spoken audio → use its language |
| Music-only Short | Speech detection guessed *Russian* although the creator uploaded English captions | If hand-made captions exist but none in the detected language, trust YouTube's recommended track |

Tested on 9 videos in an English and a German browser profile. Code: [`extension/src/page.js`](extension/src/page.js).

## Project structure
```
extension/            Chrome extension (Manifest V3, plain JavaScript, no build step)
  manifest.json
  src/page.js         reads captions in the page world
  src/content.js      panel UI (Shadow DOM), talks to page.js
  src/background.js   toolbar icon
  _locales/en|de/     UI texts
  PRIVACY.md          privacy policy
store/                Chrome Web Store listing: texts, screenshots, promo tiles
app/                  legacy Next.js web app (see below)
```

## Legacy web app
The first version was a Next.js web app (paste a link, get the transcript), deployed on Vercel. It stopped working
because YouTube blocks transcript requests from server IPs – which is why the extension reads the captions inside the
user's own browser instead. The code is kept in `app/` for reference (`npm install && npm run dev`).

## Tech
Manifest V3 · plain JavaScript · Shadow DOM · `chrome.i18n` · no dependencies, no build step.

## License
MIT – see [LICENSE](LICENSE). Not affiliated with YouTube or Google.
