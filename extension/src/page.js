// Runs in the page (MAIN world) at document_start.
// It never sends its own requests to YouTube: it only reads the caption
// responses that the YouTube player itself loads, and uses the official
// player API to switch captions on when the user asks for a transcript.
// Errors are thrown as short codes (e.g. 'noCaptions'): content.js translates them,
// because chrome.i18n is not available in the page world.
(() => {
  if (window.__ytspInstalled) return;
  window.__ytspInstalled = true;

  const captured = new Map(); // key: videoId|lang|kind -> json3 payload
  const waiters = new Set();

  function remember(url, text) {
    try {
      const u = new URL(url, location.origin);
      if (!u.pathname.includes('/api/timedtext')) return;
      const data = JSON.parse(text);
      const key = [u.searchParams.get('v'), u.searchParams.get('lang'), u.searchParams.get('kind') || '', u.searchParams.get('tlang') || ''].join('|');
      captured.set(key, data);
      for (const w of waiters) w(key);
    } catch (_) { /* not JSON or not a caption response */ }
  }

  const origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    if (typeof url === 'string' && url.includes('/api/timedtext')) {
      this.addEventListener('load', () => {
        if (this.responseType === '' || this.responseType === 'text') remember(url, this.responseText);
      });
    }
    return origOpen.call(this, method, url, ...rest);
  };

  const origFetch = window.fetch;
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : input && input.url;
    const p = origFetch.apply(this, arguments);
    if (url && url.includes('/api/timedtext')) {
      p.then(r => r.clone().text()).then(t => remember(url, t)).catch(() => {});
    }
    return p;
  };

  function currentVideoId() {
    const m = location.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{11})/);
    if (m) return m[1];
    return new URLSearchParams(location.search).get('v');
  }

  function findPlayer(videoId) {
    const candidates = [...document.querySelectorAll('#shorts-player, #movie_player, .html5-video-player')];
    return candidates.find(p => typeof p.getVideoData === 'function' && p.getVideoData()?.video_id === videoId) || null;
  }

  function trackName(t) {
    return t.name?.simpleText || (t.name?.runs || []).map(r => r.text).join('') || t.languageCode;
  }

  const baseLang = code => code.split(/[-.]/)[0]; // 'en-US' / 'en-US.4' -> 'en'

  // Videos with AI dubbing have one audio track per language (and automatic captions for each),
  // listed alphabetically; YouTube may even play a dub in the viewer's language.
  // Their original audio track is the one not marked as auto-dubbed.
  // Returns its language, or null for videos without dubs.
  function dubbedOriginalLanguage(response) {
    const audio = (response?.streamingData?.adaptiveFormats || []).map(f => f.audioTrack).filter(Boolean);
    if (!audio.some(a => a.isAutoDubbed)) return null;
    const id = audio.find(a => !a.isAutoDubbed)?.id; // e.g. 'en-US.4'
    return id ? baseLang(id) : null;
  }

  function captionInfo(player) {
    const response = player.getPlayerResponse?.();
    const c = response?.captions?.playerCaptionsTracklistRenderer;
    const tracks = (c?.captionTracks || []).map(t => ({ languageCode: t.languageCode, kind: t.kind || '', name: trackName(t) }));
    // The track YouTube itself would show first. It often follows the viewer's language, not the video's.
    const audio = c?.audioTracks?.[c?.defaultAudioTrackIndex || 0];
    const recommended = tracks[audio?.defaultCaptionTrackIndex ?? audio?.captionTrackIndices?.[0]] || null;
    return { tracks, lang: dubbedOriginalLanguage(response), recommended };
  }

  // Language spoken in a video without dubs: its one automatic track is made from the audio.
  // Exception: hand-made captions exist, but none in that language. Then the automatic detection
  // was probably wrong (e.g. a music-only video), so trust YouTube's recommended track.
  function spokenLanguage(tracks, recommended) {
    const asr = tracks.filter(t => t.kind === 'asr');
    const manual = tracks.filter(t => !t.kind);
    if (asr.length === 1) {
      const lang = baseLang(asr[0].languageCode);
      if (!manual.length || manual.some(t => baseLang(t.languageCode) === lang)) return lang;
    }
    return baseLang((recommended || tracks[0]).languageCode);
  }

  // Default track: the original language, hand-made captions before automatic ones.
  function pickDefault(tracks, lang, recommended) {
    const wantedLang = lang || spokenLanguage(tracks, recommended);
    const same = tracks.filter(t => baseLang(t.languageCode) === wantedLang);
    return same.find(t => !t.kind) || same[0] || recommended || tracks[0];
  }

  function requestCaptions(player, track) {
    try { player.loadModule?.('captions'); } catch (_) {}
    player.setOption('captions', 'track', { languageCode: track.languageCode, kind: track.kind || undefined });
  }

  function findCaptured(videoId, track) {
    for (const [key, data] of captured) {
      const [v, lang, kind, tlang] = key.split('|');
      if (v === videoId && lang === track.languageCode && kind === (track.kind || '') && !tlang) return data;
    }
    return null;
  }

  function toSegments(data) {
    const out = [];
    for (const ev of data?.events || []) {
      if (!ev.segs) continue;
      const text = ev.segs.map(s => s.utf8 || '').join('').replace(/\s+/g, ' ').trim();
      if (text) out.push({ t: Math.round((ev.tStartMs || 0) / 1000), text });
    }
    return out;
  }

  function waitForCapture(videoId, track, ms) {
    return new Promise(resolve => {
      const hit = findCaptured(videoId, track);
      if (hit) return resolve(hit);
      const w = () => { const d = findCaptured(videoId, track); if (d) { done(); resolve(d); } };
      const timer = setTimeout(() => { done(); resolve(null); }, ms);
      function done() { clearTimeout(timer); waiters.delete(w); }
      waiters.add(w);
    });
  }

  async function getTranscript(wanted) {
    const videoId = currentVideoId();
    if (!videoId) throw new Error('openVideo');
    let player = findPlayer(videoId);
    // Right after a page load or a swipe the player may still be switching videos.
    const ready = p => p && p.getPlayerResponse?.()?.videoDetails?.videoId === videoId;
    for (let i = 0; i < 20 && !ready(player); i++) {
      await new Promise(r => setTimeout(r, 400));
      player = findPlayer(videoId);
    }
    // Never fall back to a player that still shows the previous video.
    if (!ready(player)) throw new Error('playerNotReady');
    const { tracks, lang, recommended } = captionInfo(player);
    if (!tracks.length) throw new Error('noCaptions');
    const track = (wanted && tracks.find(t => t.languageCode === wanted.languageCode && t.kind === (wanted.kind || ''))) || pickDefault(tracks, lang, recommended);

    let data = findCaptured(videoId, track);
    if (!data) {
      const before = player.getOption?.('captions', 'track');
      const wasOn = !!(before && before.languageCode);
      requestCaptions(player, track);
      data = await waitForCapture(videoId, track, 5000);
      if (!data) {
        // The player may reuse captions it loaded earlier: reload the module once.
        try { player.unloadModule?.('captions'); } catch (_) {}
        requestCaptions(player, track);
        data = await waitForCapture(videoId, track, 6000);
      }
      try {
        if (wasOn) player.setOption('captions', 'track', before);
        else player.unloadModule?.('captions');
      } catch (_) {}
    }
    if (!data) throw new Error('captionsNotLoaded');

    const segments = toSegments(data);
    if (!segments.length) throw new Error('captionsEmpty');
    const vd = player.getVideoData();
    return { videoId, title: vd?.title || document.title.replace(/ - YouTube$/, ''), track, tracks, segments };
  }

  window.addEventListener('message', async e => {
    if (e.source !== window || !e.data || e.data.__ytsp !== 'request') return;
    const { id, track } = e.data;
    try {
      const result = await getTranscript(track);
      window.postMessage({ __ytsp: 'response', id, ok: true, result }, location.origin);
    } catch (err) {
      window.postMessage({ __ytsp: 'response', id, ok: false, error: String(err && err.message || err) }, location.origin);
    }
  });
})();
