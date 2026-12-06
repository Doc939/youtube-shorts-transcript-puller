# YouTube Shorts Transcript Puller

Get the transcript of a YouTube Short (or any video) with one click – copy it or save it as TXT.

## Chrome extension (main product)
The folder [`extension/`](extension/) contains a Manifest V3 Chrome extension: a **📝 Transkript** button on Shorts pages opens a panel with the transcript, language choice, timestamps, copy and TXT download. It reads the captions the YouTube player itself loads – no server, no account, no tracking. Details and install steps: [extension/README.md](extension/README.md).

## Web app (legacy)
**Live:** https://youtube-shorts-transcript-puller.vercel.app – currently **not working** (checked 2026-12-06: the `youtube-transcript` package fails, and YouTube blocks transcript requests from server IPs). Kept for reference; use the extension instead.

## How it works
1. The page sends the URL to the API route `app/api/transcript/route.js`.
2. The route extracts the 11-character video ID.
3. It loads the captions with the [`youtube-transcript`](https://www.npmjs.com/package/youtube-transcript) package and returns them as one text.

Only works for videos that have captions (auto-generated captions count).

## Run the web app locally
```bash
git clone https://github.com/Doc939/youtube-shorts-transcript-puller.git
cd youtube-shorts-transcript-puller
npm install
npm run dev
```
Then open http://localhost:3000.

## Tech
Extension: Manifest V3 · plain JavaScript · Shadow DOM.  
Web app: Next.js 14 (App Router) · React 18 · Tailwind CSS · youtube-transcript

## License
MIT – see [LICENSE](LICENSE).
