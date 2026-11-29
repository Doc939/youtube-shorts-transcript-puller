# YouTube Shorts Transcript Puller

Paste a YouTube Shorts (or normal video) link and get the full transcript as plain text.

**Live:** https://youtube-shorts-transcript-puller.vercel.app

## How it works
1. The page sends the URL to the API route `app/api/transcript/route.js`.
2. The route extracts the 11-character video ID.
3. It loads the captions with the [`youtube-transcript`](https://www.npmjs.com/package/youtube-transcript) package and returns them as one text.

Only works for videos that have captions (auto-generated captions count).

## Run locally
```bash
git clone https://github.com/Doc939/youtube-shorts-transcript-puller.git
cd youtube-shorts-transcript-puller
npm install
npm run dev
```
Then open http://localhost:3000.

## Tech
Next.js 14 (App Router) · React 18 · Tailwind CSS · youtube-transcript

## License
MIT – see [LICENSE](LICENSE).
