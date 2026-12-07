// Isolated content script: draws the button and the panel, talks to page.js.
(() => {
  if (window.__ytspUi) return;
  window.__ytspUi = true;

  // ---------- texts (from _locales/<lang>/messages.json, follows the browser language) ----------
  const tr = (key, ...subs) => chrome.i18n.getMessage(key, subs.map(String)) || key;

  // ---------- messaging with page.js ----------
  let reqId = 0;
  const pending = new Map();
  window.addEventListener('message', e => {
    if (e.source !== window || !e.data || e.data.__ytsp !== 'response') return;
    const p = pending.get(e.data.id);
    if (!p) return;
    pending.delete(e.data.id);
    // page.js sends error codes; unknown errors are shown as they are.
    e.data.ok ? p.resolve(e.data.result) : p.reject(new Error(chrome.i18n.getMessage('err_' + e.data.error) || e.data.error));
  });
  function request(track) {
    const id = ++reqId;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      window.postMessage({ __ytsp: 'request', id, track }, location.origin);
      // page.js may wait up to ~19 s (player 8 s + captions 5 s + 6 s): give it room.
      setTimeout(() => { if (pending.delete(id)) reject(new Error(tr('noResponse'))); }, 25000);
    });
  }

  // ---------- styles ----------
  const css = `
    :host { all: initial; }
    :host {
      --bg: rgba(255,255,255,.97); --fg: #0f0f0f; --muted: #606060; --line: rgba(0,0,0,.08);
      --chip: #f2f2f2; --chip-fg: #065fd4; --hover: rgba(0,0,0,.05); --active: rgba(6,95,212,.10);
      --accent: #e01b24; --btn: #0f0f0f; --btn-fg: #fff; --ok: #1e8e3e; --err: #c5221f; --shadow: 0 12px 40px rgba(0,0,0,.28);
    }
    :host-context(html[dark]) {
      --bg: rgba(33,33,33,.97); --fg: #f1f1f1; --muted: #aaa; --line: rgba(255,255,255,.10);
      --chip: rgba(255,255,255,.10); --chip-fg: #3ea6ff; --hover: rgba(255,255,255,.06); --active: rgba(62,166,255,.16);
      --btn: #f1f1f1; --btn-fg: #0f0f0f; --ok: #81c995; --err: #f28b82; --shadow: 0 12px 40px rgba(0,0,0,.6);
    }
    * { box-sizing: border-box; font-family: "YouTube Sans", Roboto, Arial, sans-serif; }
    button { font: inherit; }

    .fab { position: fixed; right: 20px; bottom: 24px; z-index: 2147483646; display: flex; align-items: center; gap: 8px;
      border: 0; border-radius: 999px; padding: 7px 16px 7px 8px; background: var(--bg); color: var(--fg);
      font-size: 14px; font-weight: 600; cursor: pointer; box-shadow: var(--shadow); backdrop-filter: blur(12px); }
    .fab:hover { transform: translateY(-1px); }
    .fab[hidden] { display: none; }

    .panel { position: fixed; right: 20px; bottom: 76px; z-index: 2147483647; width: min(400px, calc(100vw - 40px));
      height: min(72vh, 620px); display: flex; flex-direction: column; background: var(--bg); color: var(--fg);
      border: 1px solid var(--line); border-radius: 16px; box-shadow: var(--shadow); overflow: hidden;
      backdrop-filter: blur(16px); animation: pop .16s ease-out; }
    .panel[hidden] { display: none; }
    @keyframes pop { from { opacity: 0; transform: translateY(8px) scale(.98); } to { opacity: 1; transform: none; } }

    header { display: flex; align-items: flex-start; gap: 10px; padding: 14px 10px 10px 14px; border-bottom: 1px solid var(--line); }
    header svg.logo { flex: none; margin-top: 1px; }
    .head { flex: 1; min-width: 0; }
    .title { margin: 0; font-size: 14px; font-weight: 600; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2;
      -webkit-box-orient: vertical; overflow: hidden; }
    .meta { margin-top: 3px; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .meta.err { color: var(--err); }
    .icon { flex: none; width: 32px; height: 32px; display: grid; place-items: center; border: 0; border-radius: 50%;
      background: transparent; color: var(--fg); cursor: pointer; }
    .icon:hover { background: var(--hover); }
    .icon:disabled { opacity: .35; cursor: default; background: transparent; }
    .icon.done { color: var(--ok); }

    .toolbar { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--line); }
    select { flex: 1; min-width: 0; height: 32px; padding: 0 10px; border: 0; border-radius: 8px; background: var(--chip);
      color: var(--fg); font-size: 13px; cursor: pointer; }
    select:disabled { opacity: .5; }
    select option { color: #0f0f0f; }
    .switch { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); cursor: pointer; user-select: none; }
    .switch input { position: absolute; opacity: 0; pointer-events: none; }
    .track { width: 32px; height: 18px; border-radius: 999px; background: var(--chip); position: relative; transition: background .15s; }
    .track::after { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%;
      background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3); transition: transform .15s; }
    .switch input:checked + .track { background: var(--chip-fg); }
    .switch input:checked + .track::after { transform: translateX(14px); }
    .switch input:focus-visible + .track { outline: 2px solid var(--chip-fg); outline-offset: 2px; }

    .list { flex: 1; overflow-y: auto; padding: 6px 6px 10px; scroll-behavior: smooth; overscroll-behavior: contain; }
    .list::-webkit-scrollbar { width: 8px; }
    .list::-webkit-scrollbar-thumb { background: var(--line); border-radius: 8px; }
    .seg { display: flex; gap: 10px; align-items: baseline; padding: 6px 8px; border-radius: 8px; font-size: 14px; line-height: 1.5; }
    .seg:hover { background: var(--hover); }
    .seg.active { background: var(--active); }
    .time { flex: none; min-width: 44px; padding: 1px 8px; border: 0; border-radius: 6px; background: var(--chip);
      color: var(--chip-fg); font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; text-align: center; cursor: pointer; }
    .time:hover { filter: brightness(.95); text-decoration: underline; }
    .list.plain { padding: 12px 16px; }
    .list.plain .seg { display: inline; padding: 0; background: none; }
    .list.plain .seg.active .text { background: var(--active); border-radius: 4px; }
    .list.plain .time { display: none; }
    .text { word-break: break-word; }

    .empty { height: 100%; display: grid; place-items: center; text-align: center; padding: 24px; color: var(--muted); font-size: 14px; line-height: 1.5; }
    .empty.err { color: var(--err); }
    .skel { height: 14px; margin: 12px 10px; border-radius: 6px; background: linear-gradient(90deg, var(--chip) 25%, var(--hover) 50%, var(--chip) 75%);
      background-size: 200% 100%; animation: shimmer 1.2s infinite; }
    @keyframes shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }

    footer { padding: 10px 14px 14px; border-top: 1px solid var(--line); }
    .save { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; height: 38px; border: 0;
      border-radius: 999px; background: var(--btn); color: var(--btn-fg); font-size: 14px; font-weight: 600; cursor: pointer; }
    .save:hover { opacity: .9; }
    .save:disabled { opacity: .4; cursor: default; }
  `;

  // ---------- DOM helpers (no innerHTML: YouTube enforces Trusted Types) ----------
  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
    el.append(...kids);
    return el;
  }
  function svg(size, parts, cls) {
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    if (cls) s.setAttribute('class', cls);
    for (const [tag, attrs] of parts) {
      const el = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      s.appendChild(el);
    }
    return s;
  }
  const logo = size => svg(size, [
    ['rect', { x: 1, y: 1, width: 22, height: 22, rx: 5.5, fill: '#e01b24' }],
    ['rect', { x: 6.5, y: 7, width: 11, height: 2.2, rx: 1.1, fill: '#fff' }],
    ['rect', { x: 6.5, y: 10.9, width: 11, height: 2.2, rx: 1.1, fill: '#fff' }],
    ['rect', { x: 6.5, y: 14.8, width: 7.5, height: 2.2, rx: 1.1, fill: '#fff' }],
  ], 'logo');
  const st = { fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const clipboardIcon = () => svg(18, [
    ['rect', { x: 9, y: 9, width: 13, height: 13, rx: 2, ...st }],
    ['path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1', ...st }],
  ]);
  const checkIcon = () => svg(18, [['path', { d: 'M20 6 9 17l-5-5', ...st }]]);
  const closeIcon = () => svg(18, [['path', { d: 'M18 6 6 18M6 6l12 12', ...st }]]);
  const downloadIcon = () => svg(18, [['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3', ...st }]]);

  // ---------- layout ----------
  const host = document.createElement('div');
  host.id = 'ytsp-root';
  const root = host.attachShadow({ mode: 'open' });
  root.append(
    h('style', { text: css }),
    h('button', { class: 'fab', hidden: true, title: tr('toggleTitle') }, logo(22), h('span', { text: tr('transcript') })),
    h('section', { class: 'panel', hidden: true, role: 'dialog', 'aria-label': tr('transcript') },
      h('header', {},
        logo(24),
        h('div', { class: 'head' }, h('h2', { class: 'title', text: tr('transcript') }), h('div', { class: 'meta', 'aria-live': 'polite' })),
        h('button', { class: 'icon copy', title: tr('copy'), 'aria-label': tr('copy') }, clipboardIcon()),
        h('button', { class: 'icon x', title: tr('collapse'), 'aria-label': tr('collapse') }, closeIcon())),
      h('div', { class: 'toolbar' },
        h('select', { 'aria-label': tr('language') }),
        h('label', { class: 'switch' }, h('input', { type: 'checkbox', class: 'ts' }), h('span', { class: 'track' }), h('span', { text: tr('timestamps') }))),
      h('div', { class: 'list', role: 'list' }),
      h('footer', {}, h('button', { class: 'save' }, downloadIcon(), h('span', { text: tr('saveTxt') })))));

  const $ = s => root.querySelector(s);
  const fab = $('.fab'), panel = $('.panel'), title = $('.title'), meta = $('.meta'), select = $('select'), ts = $('.ts');
  const list = $('.list'), copyBtn = $('.copy'), saveBtn = $('.save');
  let last = null;          // current transcript result from page.js
  let rows = [];            // one DOM row per segment
  let activeIndex = -1;     // row of the line being spoken
  let lastUserScroll = 0;   // time of the last manual scroll in the list

  // Timestamps on by default; the choice is remembered on youtube.com.
  const TS_KEY = 'ytsp-timestamps';
  try { ts.checked = localStorage.getItem(TS_KEY) !== '0'; } catch (_) { ts.checked = true; }
  // Open by default on Shorts; once folded in, it stays folded in this tab until reopened.
  const FOLD_KEY = 'ytsp-folded';
  const isFolded = () => { try { return sessionStorage.getItem(FOLD_KEY) === '1'; } catch (_) { return false; } };
  const setFolded = v => { try { v ? sessionStorage.setItem(FOLD_KEY, '1') : sessionStorage.removeItem(FOLD_KEY); } catch (_) {} };

  // ---------- rendering ----------
  const fmtTime = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const asText = () => !last ? '' : ts.checked
    ? last.segments.map(s => `[${fmtTime(s.t)}] ${s.text}`).join('\n')
    : last.segments.map(s => s.text).join(' ');

  function setMeta(msg, err) { meta.textContent = msg || ''; meta.classList.toggle('err', !!err); }
  function setBusy(b) { copyBtn.disabled = saveBtn.disabled = select.disabled = b || !last; }

  function showLoading() {
    list.classList.remove('plain');
    list.replaceChildren(...[78, 92, 64, 85, 70, 88].map(w => { const d = h('div', { class: 'skel' }); d.style.width = w + '%'; return d; }));
  }
  function showEmpty(msg, err) { list.classList.remove('plain'); list.replaceChildren(h('div', { class: 'empty' + (err ? ' err' : ''), text: msg })); }

  function renderList() {
    if (!last) return;
    list.classList.toggle('plain', !ts.checked);
    rows = last.segments.map(s => {
      const row = h('div', { class: 'seg', role: 'listitem' },
        h('button', { class: 'time', title: tr('jumpHere'), text: fmtTime(s.t) }),
        h('span', { class: 'text', text: s.text + (ts.checked ? '' : ' ') }));
      row.firstChild.addEventListener('click', () => seek(s.t));
      return row;
    });
    list.replaceChildren(...rows);
    activeIndex = -1;
    syncActive(true);
  }

  // ---------- follow the video ----------
  function currentVideo() {
    // Shorts pages also contain an empty hidden #movie_player video: only take videos with a source.
    const vids = [...document.querySelectorAll('video')].filter(v => v.currentSrc || v.src);
    const inside = sel => vids.find(v => v.closest(sel));
    return (location.pathname.startsWith('/shorts/') ? inside('#shorts-player') : inside('#movie_player')) || vids[0] || null;
  }
  function seek(t) {
    const v = currentVideo();
    if (v) { v.currentTime = t; v.play?.().catch(() => {}); }
  }
  function syncActive(jump) {
    if (!last || panel.hidden || !rows.length) return;
    const v = currentVideo();
    if (!v) return;
    const now = v.currentTime;
    let i = -1;
    for (let k = 0; k < last.segments.length && last.segments[k].t <= now + 0.2; k++) i = k;
    if (i === activeIndex) return;
    rows[activeIndex]?.classList.remove('active');
    activeIndex = i;
    const row = rows[i];
    if (!row) return;
    row.classList.add('active');
    // Keep the spoken line in view unless the user scrolled away on purpose.
    const top = row.offsetTop - list.offsetTop, bottom = top + row.offsetHeight;
    if (jump || top < list.scrollTop || bottom > list.scrollTop + list.clientHeight) {
      if (Date.now() - lastUserScroll > 2500 || jump) list.scrollTop = Math.max(0, top - list.clientHeight / 3);
    }
  }
  list.addEventListener('wheel', () => { lastUserScroll = Date.now(); }, { passive: true });
  list.addEventListener('touchmove', () => { lastUserScroll = Date.now(); }, { passive: true });
  setInterval(() => syncActive(false), 400);

  // ---------- loading ----------
  let loadSeq = 0;
  async function load(track) {
    const seq = ++loadSeq; // fast swipes: only the newest request may update the panel
    last = null; rows = []; setBusy(true); setMeta(tr('loading')); showLoading();
    try {
      const result = await request(track);
      if (seq !== loadSeq) return;
      last = result;
      title.textContent = last.title || tr('transcript');
      title.title = last.title || '';
      select.replaceChildren(...last.tracks.map((t, i) => {
        const o = h('option', { value: String(i), text: t.name + (t.kind === 'asr' && !/auto/i.test(t.name) ? ` (${tr('autoGenerated')})` : '') });
        if (t.languageCode === last.track.languageCode && t.kind === last.track.kind) o.selected = true;
        return o;
      }));
      setMeta(tr('segments', last.segments.length, last.track.name));
      renderList();
    } catch (e) {
      if (seq !== loadSeq) return;
      setMeta(tr('noTranscript'), true);
      showEmpty(e.message, true);
    }
    setBusy(false);
  }

  // ---------- actions ----------
  function open() { setFolded(false); panel.hidden = false; load(); }
  function close() { setFolded(true); panel.hidden = true; }
  function toggle() { panel.hidden ? open() : close(); }

  fab.addEventListener('click', toggle);
  $('.x').addEventListener('click', close);
  ts.addEventListener('change', () => { try { localStorage.setItem(TS_KEY, ts.checked ? '1' : '0'); } catch (_) {} renderList(); });
  select.addEventListener('change', () => { if (last) load(last.tracks[Number(select.value)]); });

  let copyTimer;
  copyBtn.addEventListener('click', async () => {
    const text = asText();
    try { await navigator.clipboard.writeText(text); }
    catch (_) {
      const tmp = h('textarea'); tmp.value = text; root.appendChild(tmp); tmp.select(); document.execCommand('copy'); tmp.remove();
    }
    copyBtn.replaceChildren(checkIcon()); copyBtn.classList.add('done'); copyBtn.title = tr('copied');
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyBtn.replaceChildren(clipboardIcon()); copyBtn.classList.remove('done'); copyBtn.title = tr('copy');
    }, 1500);
  });

  saveBtn.addEventListener('click', () => {
    if (!last) return;
    const name = (last.title || '').replace(/[\\/:*?"<>|#]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || tr('fileName');
    const head = `${last.title}\nhttps://www.youtube.com/watch?v=${last.videoId}\n${tr('language')}: ${last.track.name}\n\n`;
    const url = URL.createObjectURL(new Blob([head + asText() + '\n'], { type: 'text/plain;charset=utf-8' }));
    const a = h('a', { href: url, download: `${name} (${last.videoId}).txt` });
    root.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMeta(tr('saved'));
  });

  // ---------- navigation ----------
  let lastHref = '';
  function onNavigate() {
    if (location.href === lastHref) return;
    lastHref = location.href;
    const onShorts = location.pathname.startsWith('/shorts/');
    fab.hidden = !onShorts;
    if (onShorts && panel.hidden && !isFolded()) panel.hidden = false; // open by default on Shorts
    if (!panel.hidden) load(); // new video: refresh open panel
  }
  document.addEventListener('yt-navigate-finish', onNavigate);
  window.addEventListener('popstate', onNavigate);

  function mount() { if (!host.isConnected) document.documentElement.appendChild(host); onNavigate(); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  chrome.runtime.onMessage.addListener(msg => { if (msg && msg.type === 'ytsp-toggle') { mount(); toggle(); } });
})();
