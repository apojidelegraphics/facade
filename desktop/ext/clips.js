// Desktop only: the clip editor. A clip is saved inside its profile (p.clips) as a list of parts, words and one song.
// Nothing is changed in the files you add. Making the video draws every frame and writes an MP4 with the computer's own encoder.
(function () {
const A = window.FacadeApp, D = window.FacadeDesk; if (!A || !D) return;
const K = A.kit, N = D.native, { P, edit, esc, uid, toast } = K, $ = i => document.getElementById(i);
const SHAPES = { '9:16': [1080, 1920, 'Stories, Reels, TikTok'], '4:5': [1080, 1350, 'Instagram post'], '1:1': [1080, 1080, 'Square'], '16:9': [1920, 1080, 'YouTube'] };
const LOOKS = { none: ['Normal', ''], warm: ['Warm', 'sepia(.28) saturate(1.25) hue-rotate(-8deg)'], cool: ['Cool', 'saturate(.95) hue-rotate(10deg) brightness(1.03)'], fade: ['Faded', 'contrast(.82) brightness(1.1) saturate(.8)'], vivid: ['Vivid', 'saturate(1.5) contrast(1.1)'], night: ['Night', 'brightness(.8) contrast(1.2) saturate(.75) hue-rotate(12deg)'], bw: ['Black and white', 'grayscale(1) contrast(1.12)'], cam: ['Old camera', 'sepia(.35) contrast(1.15) saturate(1.4) brightness(1.05)'] };
const FADES = [['none', 'Straight cut'], ['black', 'Through black'], ['white', 'Through white']], FADE = .35, FPS = 30, MAXLEN = 600, FONT = '"Barlow",-apple-system,"Segoe UI",sans-serif';
const clips = (p = P()) => p.clips || (p.clips = []), pr = () => clips().find(c => c.id === cur), len = p => Math.max(.05, (p.out - p.in) / p.speed), total = c => c.parts.reduce((a, p) => a + len(p), 0);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}.${Math.floor(t % 1 * 10)}`, r2 = v => Math.round(v * 1000) / 1000;
const isV = p => !!p.img.v;
let cur = null, pick = null, t = 0, playing = false, pps = 0, making = null;
const sel = () => { const c = pr(); return !c || !pick ? null : pick === 'music' ? c.music : c.parts.find(p => p.k === pick) || c.texts.find(x => x.k === pick); };
const kindOf = () => { const c = pr(); return !pick || !sel() ? null : pick === 'music' ? 'music' : c.parts.some(p => p.k === pick) ? 'part' : 'text'; };
const starts = c => { let a = 0; return c.parts.map(p => { const s = a; a += len(p); return s; }); };
function at(c, time) { const S = starts(c); let i = c.parts.length - 1; for (let j = 0; j < c.parts.length; j++) if (time < S[j] + len(c.parts[j])) { i = j; break; } const p = c.parts[i]; return p ? { i, p, s: S[i], lt: clamp(time - S[i], 0, len(p)) } : null; }

/* ---------- one frame, the same for the preview and the finished video ---------- */
const tiny = document.createElement('canvas');
function frame(g, W, H, c, time, src, hold) {
  g.save(); g.filter = 'none'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); const h = at(c, time);
  if (h && src) {
    const { p, i, lt } = h, f = [LOOKS[p.look]?.[1], p.light && `brightness(${1 + p.light / 100})`, p.con && `contrast(${1 + p.con / 100})`, p.sat && `saturate(${1 + p.sat / 100})`].filter(Boolean).join(' ') || 'none', cover = Math.max(W / src.w, H / src.h), fit = Math.min(W / src.w, H / src.h);
    if (p.fit === 'fit' && fit < cover * .995) { tiny.width = 32; tiny.height = Math.max(2, Math.round(32 * H / W)); const q = tiny.getContext('2d'), k = Math.max(32 / src.w, tiny.height / src.h); src.draw(q, (32 - src.w * k) / 2, (tiny.height - src.h * k) / 2, src.w * k, src.h * k); g.imageSmoothingQuality = 'high'; g.filter = `${f === 'none' ? '' : f} blur(${Math.round(W / 40)}px) brightness(.7)`; g.drawImage(tiny, -W * .06, -H * .06, W * 1.12, H * 1.12); }
    const k = (p.fit === 'fit' ? fit : cover) * p.z, w = src.w * k, hh = src.h * k; g.filter = f; src.draw(g, (W - w) / 2 + p.x * W, (H - hh) / 2 + p.y * H, w, hh); g.filter = 'none';
    const n = c.parts[i + 1], half = Math.min(FADE, len(p) / 2), a = p.fade !== 'none' && lt < half ? [p.fade, 1 - lt / half] : n && n.fade !== 'none' && len(p) - lt < half ? [n.fade, 1 - (len(p) - lt) / half] : null;
    if (a) { g.globalAlpha = clamp(a[1], 0, 1); g.fillStyle = a[0] === 'white' ? '#fff' : '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }
  for (const x of c.texts) if (time >= x.from && time < x.to && x.text.trim()) words(g, W, H, x, time, x.k === hold);
  g.restore();
}
function words(g, W, H, x, time, hold) {
  const z = Math.min(W, H) * x.size / 100, inn = hold ? 1 : clamp((time - x.from) / .25, 0, 1), out = hold ? 1 : clamp((x.to - time) / .25, 0, 1); g.save(); g.font = `700 ${z}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const lines = []; for (const para of x.text.split('\n')) { let l = ''; for (const w of para.split(' ')) { const n = l ? l + ' ' + w : w; if (l && g.measureText(n).width > W * .88) { lines.push(l); l = w; } else l = n; } lines.push(l); }
  const lh = z * 1.26, top = -lines.length * lh / 2; g.translate(x.x * W, x.y * H); if (x.anim !== 'none') g.globalAlpha = Math.min(inn, out); if (x.anim === 'pop') { const s = .7 + .3 * (1 - (1 - inn) ** 3); g.scale(s, s); } if (x.anim === 'rise') g.translate(0, (1 - inn) * z * .6);
  lines.forEach((l, i) => { if (!l) return; const y = top + i * lh + z * .98, w = g.measureText(l).width; if (x.look === 'box') { g.fillStyle = x.color2; g.beginPath(); g.roundRect(-w / 2 - z * .32, y - z * 1.02, w + z * .64, lh + 1, z * .2); g.fill(); } if (x.look === 'glow') { g.shadowColor = x.color2; g.shadowBlur = z * .55; } if (x.look === 'plain') { g.shadowColor = '#000b'; g.shadowBlur = z * .24; } if (x.look === 'edge') { g.lineJoin = 'round'; g.lineWidth = z * .2; g.strokeStyle = x.color2; g.strokeText(l, 0, y); } g.fillStyle = x.color; g.fillText(l, 0, y); if (x.look === 'glow') g.fillText(l, 0, y); });
  g.restore();
}

/* ---------- preview ---------- */
const cv = document.createElement('canvas'), G = cv.getContext('2d'); cv.id = 'ccv'; cv.tabIndex = 0; cv.setAttribute('role', 'img');
const els = new Map(), pics = new Map(); let song = null, clockT = 0;
const vid = v => { let e = els.get(v); if (!e) { e = document.createElement('video'); e.preload = 'auto'; e.playsInline = true; e.preservesPitch = false; e.src = '/media/' + v; e.addEventListener('seeked', () => playing || paint()); e.addEventListener('loadeddata', () => playing || paint()); els.set(v, e); } els.delete(v); els.set(v, e); if (els.size > 6) { const [k, o] = els.entries().next().value; o.pause(); o.removeAttribute('src'); o.load(); els.delete(k); } return e; };
const still = id => { let e = pics.get(id); if (!e) { e = new Image(); e.onload = () => paint(); e.onerror = () => { if (!e.t) { e.t = 1; e.src = A.url(id); } }; e.src = '/media/' + id; pics.set(id, e); } return e; };
const elSrc = p => { if (isV(p)) { const e = vid(p.img.v); return e.readyState > 1 ? { w: e.videoWidth, h: e.videoHeight, draw: (g, ...a) => g.drawImage(e, ...a) } : null; } const e = still(p.img.id); return e.complete && e.naturalWidth ? { w: e.naturalWidth, h: e.naturalHeight, draw: (g, ...a) => g.drawImage(e, ...a) } : null; };
function paint() {
  const c = pr(); if (!c || !cv.isConnected) return; const [W, H] = SHAPES[c.shape]; if (cv.width !== W / 2 || cv.height !== H / 2) { cv.width = W / 2; cv.height = H / 2; } const h = at(c, t);
  if (h && isV(h.p) && !playing) { const e = vid(h.p.img.v), w = h.p.in + h.lt * h.p.speed; if (Math.abs(e.currentTime - w) > .02 && !e.seeking) e.currentTime = w; }
  const s = h && elSrc(h.p); if (s || !h || !cv.dataset.ok) { frame(G, W / 2, H / 2, c, t, s, playing ? null : pick); if (s) cv.dataset.ok = 1; else delete cv.dataset.ok; } head();
}
function head() { const c = pr(), e = $('cph'); if (e) e.style.left = LEFT + t * scale(c) + 'px'; const s = $('ctm'); if (s) s.textContent = `${fmt(t)} / ${fmt(total(c))}`; }
function stop() { playing = false; for (const e of els.values()) e.pause(); song?.pause(); const b = $('cplay'); if (b) b.textContent = 'Play'; }
function play() { const c = pr(); if (!c?.parts.length) return; if (t >= total(c) - .05) t = 0; playing = true; clockT = performance.now(); $('cplay').textContent = 'Pause'; requestAnimationFrame(tick); }
function tick(now) {
  if (!playing) return; const c = pr(); if (!c || !cv.isConnected) return stop(); const h = at(c, t), dt = Math.min(.1, (now - clockT) / 1000); clockT = now;
  for (const [v, e] of els) if (!isV(h.p) || v !== h.p.img.v) e.pause();
  if (isV(h.p)) { const e = vid(h.p.img.v), want = h.p.in + h.lt * h.p.speed; e.playbackRate = h.p.speed; e.volume = clamp(h.p.vol, 0, 1); if (Math.abs(e.currentTime - want) > .25 && !e.seeking) e.currentTime = want; else if (e.paused && !e.ended) e.play().catch(() => {}); if (e.readyState > 2 && !e.seeking && !e.paused) t = h.s + Math.max(h.lt, (e.currentTime - h.p.in) / h.p.speed); if (e.ended) t = h.s + len(h.p); const n = c.parts[h.i + 1]; if (n && isV(n) && len(h.p) - h.lt < 1.5 && n.img.v !== h.p.img.v) { const q = vid(n.img.v); if (Math.abs(q.currentTime - n.in) > .05 && !q.seeking) q.currentTime = n.in; } } else t += dt;
  if (c.music) { song ||= new Audio(); const u = '/media/' + c.music.v; if (!song.src.endsWith(u)) song.src = u; const T = total(c), L = c.music.len - c.music.in, w = c.music.in + (L > .2 ? t % L : 0); song.volume = clamp(c.music.vol * (c.music.fade ? clamp((T - t) / 1.5, 0, 1) : 1), 0, 1); if (Math.abs(song.currentTime - w) > .3) song.currentTime = w; if (song.paused) song.play().catch(() => {}); }
  if (t >= total(c) - .001) { t = total(c) - .001; stop(); } const s = elSrc(at(c, t).p); if (s) frame(G, cv.width, cv.height, c, t, s); head(); if (playing) requestAnimationFrame(tick);
}

/* ---------- adding things ---------- */
const probe = (v, tag = 'video') => new Promise(r => { const e = document.createElement(tag); e.preload = 'metadata'; const T = setTimeout(() => r(0), 9000); e.onloadedmetadata = () => { clearTimeout(T); r(Number.isFinite(e.duration) ? e.duration : 0); }; e.onerror = () => { clearTimeout(T); r(0); }; e.src = '/media/' + v; });
async function part(m) { const d = m.v ? await probe(m.v) || m.d || 0 : 0; if (m.v && !d) return null; return { k: 'k' + uid(), img: K.cp(m), len: r2(d), in: 0, out: m.v ? r2(d) : 3, speed: 1, vol: 1, look: 'none', light: 0, con: 0, sat: 0, x: 0, y: 0, z: 1, fit: 'fill', fade: 'none' }; }
async function addParts(ms, id = cur) { const L = []; for (const m of ms) { const p = await part(m); if (p) L.push(p); } if (L.length < ms.length) toast(`${ms.length - L.length} couldn’t be added. They may be on your other device.`); if (!L.length) return; edit(() => { const c = clips().find(c => c.id === id); if (!c) return; const h = kindOf() === 'part' ? c.parts.findIndex(p => p.k === pick) + 1 : c.parts.length; c.parts.splice(h, 0, ...L); pick = L[0].k; }); }
async function addFiles(fs) { const id = cur, ms = []; toast(fs.length > 1 ? `Adding ${fs.length} files…` : 'Adding…'); for (const f of fs) { if (/^audio\//.test(f.type) || /\.(mp3|m4a|wav|aac|flac|ogg)$/i.test(f.name)) { await addSong(f); continue; } const m = await K.addMedia(f); if (m) ms.push(m); else toast(`${f.name} couldn’t be opened.`); } if (ms.length) await addParts(ms, id); }
async function addSong(f) { const v = 'v' + uid(); if (!await D.video(v, f)) return toast('That sound file couldn’t be opened.'); const d = await probe(v, 'audio'); if (!d) { N.remove(v); return toast('That sound file couldn’t be opened.'); } edit(() => { pr().music = { v, name: f.name.replace(/\.\w+$/, ''), len: r2(d), in: 0, vol: .8, fade: true }; pick = 'music'; }); }
function create(ms = [], name) { const c = { id: 'c' + uid(), name: name || `Clip ${clips().length + 1}`, shape: '9:16', parts: [], texts: [], music: null, cover: 0, outs: [] }; edit(() => { clips().unshift(c); }); open(c.id); if (ms.length) addParts(ms, c.id); return c; }
function open(id) { stop(); cur = id; pick = null; t = 0; pps = 0; window.FacadePlanner.go('clip'); }

/* ---------- pages ---------- */
const LEFT = 12, scale = c => pps || clamp((($('ctl')?.clientWidth || 900) - LEFT * 2 - 60) / Math.max(4, total(c)), 12, 140);
const thumb = c => c.parts[0] ? K.th(c.parts[0].img) : '<span class="none">Empty</span>';
function listPage() {
  const L = clips(); return `<section class="cl"><h2 class="bar">Clips</h2><div class="row calh"><h3>Make videos for your posts and stories</h3><button class="go" data-ck="new">New clip</button></div>
  ${L.length ? `<div class="clist">${L.map(c => `<div class="cc"><button class="pic" data-ck="open:${esc(c.id)}" aria-label="Open ${esc(c.name)}">${thumb(c)}<b>${fmt(total(c)).slice(0, -2)}</b></button><h4>${esc(c.name || 'Untitled')}</h4><div class="row"><button data-ck="dup:${esc(c.id)}">Copy</button><button data-ck="drop:${esc(c.id)}">Delete</button></div></div>`).join('')}</div>` : `<div class="cempty"><p>Trim and join videos, add words and a song, then save it in the right shape for each app.</p><p class="hint">You can drop videos and photos anywhere on this page.</p></div>`}</section>`;
}
const RG = (l, p, a, b, s, f) => { const o = sel(), v = o[p]; return `<label class="f rg">${l}<output>${f(v)}</output><input type="range" data-cf="${p}" min="${a}" max="${b}" step="${s}" value="${v}" aria-label="${l}"></label>`; };
const OP = (l, p, L) => `<label class="f">${l}<select data-cf="${p}">${L.map(([v, n]) => `<option value="${v}"${String(sel()[p]) === String(v) ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
const pc = v => Math.round(v * 100) + '%', sg = v => (v > 0 ? '+' : '') + v, sc = v => (+v).toFixed(1) + 's';
function panel() {
  const c = pr(), o = sel(), k = kindOf();
  if (k === 'part') return `<h3 class="sub">${isV(o) ? 'Video' : 'Photo'}</h3>${isV(o) ? '' : RG('Shows for', 'out', .5, 20, .1, sc)}${OP('Speed', 'speed', [[.25, '¼ speed'], [.5, 'Half speed'], [.75, '¾ speed'], [1, 'Normal'], [1.25, '1¼×'], [1.5, '1½×'], [2, '2×'], [4, '4×']]).replace(/^.*$/s, m => isV(o) ? m : '')}${isV(o) ? RG('Volume', 'vol', 0, 1, .05, pc) : ''}
   <h3 class="sub">Frame</h3>${OP('Shape', 'fit', [['fill', 'Fill the screen'], ['fit', 'Show it all, blurred edges']])}${RG('Zoom', 'z', 1, 4, .02, pc)}<p class="hint">Drag the picture to move it. Scroll to zoom.</p><div class="row"><button data-ck="center">Center it</button></div>
   <h3 class="sub">Look</h3>${OP('Look', 'look', Object.entries(LOOKS).map(([v, n]) => [v, n[0]]))}${RG('Brightness', 'light', -60, 60, 1, sg)}${RG('Contrast', 'con', -60, 60, 1, sg)}${RG('Color', 'sat', -100, 100, 1, sg)}${c.parts.length > 1 ? '<div class="row"><button data-ck="lookall">Use this look on every part</button></div>' : ''}
   ${c.parts[0] === o ? '' : `<h3 class="sub">Start of this part</h3>${OP('How it starts', 'fade', FADES)}`}`;
  if (k === 'text') return `<h3 class="sub">Words</h3><label class="f">Text<textarea data-cf="text" id="ctext">${esc(o.text)}</textarea></label>${OP('Style', 'look', [['plain', 'Shadow'], ['box', 'Box'], ['edge', 'Outline'], ['glow', 'Neon']])}${RG('Size', 'size', 3, 22, .5, v => v)}<div class="row"><label class="f">Color<input type="color" data-cf="color" value="${esc(o.color)}"></label>${o.look === 'plain' ? '' : `<label class="f">${o.look === 'box' ? 'Box' : o.look === 'glow' ? 'Glow' : 'Outline'}<input type="color" data-cf="color2" value="${esc(o.color2)}"></label>`}</div>${OP('How it appears', 'anim', [['none', 'Right away'], ['fade', 'Fade'], ['pop', 'Pop'], ['rise', 'Rise']])}<p class="hint">Drag it on the picture to move it. Drag its ends below to change when it shows.</p>`;
  if (k === 'music') return `<h3 class="sub">Song</h3><p class="cname">${esc(o.name)}</p>${RG('Volume', 'vol', 0, 1, .05, pc)}${RG('Start at', 'in', 0, Math.max(0, Math.floor(o.len - 1)), 1, v => fmt(v).slice(0, -2))}<label class="ck"><input type="checkbox" data-cf="fade"${o.fade ? ' checked' : ''}>Fade out at the end</label><p class="hint">Songs on Instagram and TikTok can be muted if you don’t have the rights. Adding the song inside the app is safer for posting.</p>`;
  return `<h3 class="sub">This clip</h3><p class="hint">${c.parts.length ? 'Pick a part, some words or the song below to change it.' : 'Add videos or photos to start.'}</p>${c.parts.length ? `<div class="row"><button data-ck="cover">Use this frame as the cover</button></div><p class="hint">Cover is at ${fmt(c.cover || 0)}.</p>` : ''}${c.outs.length ? `<h3 class="sub">Made</h3>${c.outs.map((x, i) => `<div class="box mo"><div class="th">${K.th(x)}${K.vb(x)}</div><div><b>${esc(x.shape)}</b><small>${esc(fmt(x.d).slice(0, -2))}${x.sig === sig(c, x.shape) ? '' : ', before your last changes'}</small><div class="row"><button data-ck="osave:${i}">Save</button><button data-ck="opost:${i}">Plan a post</button><button data-ck="ostory:${i}">Plan a story</button><button data-ck="olib:${i}">Add to my photos</button></div></div></div>`).join('')}` : ''}`;
}
const sig = (c, shape) => { const s = JSON.stringify([shape, c.parts, c.texts, c.music, c.cover]); let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
function lines(c) {
  const z = scale(c), T = total(c), S = starts(c), step = [.5, 1, 2, 5, 10, 15, 30, 60].find(s => s * z > 58) || 120, W = Math.max(T, 1) * z; let r = ''; for (let s = 0; s <= T + .001; s += step) r += `<i style="left:${LEFT + s * z}px">${s < 60 ? (step < 1 ? s.toFixed(1) : s) + 's' : fmt(s).slice(0, -2)}</i>`;
  const H = '<u class="hl"></u><u class="hr"></u>', on = k => k === pick ? ' on' : '';
  return `<div class="tin" style="width:${W + LEFT * 2 + 60}px"><div class="rul">${r}</div>
  <div class="trk tp">${c.parts.map((p, i) => `<button class="blk${on(p.k)}" data-k="${esc(p.k)}" style="left:${LEFT + S[i] * z}px;width:${len(p) * z - 2}px;background-image:url('${esc(A.url(p.img.id))}')" aria-label="Part ${i + 1}, ${sc(len(p))}" aria-pressed="${p.k === pick}"><span>${sc(len(p))}${p.speed !== 1 ? ` · ${p.speed}×` : ''}${isV(p) && !p.vol ? ' · muted' : ''}</span>${p.fade !== 'none' && i ? `<em class="${p.fade}"></em>` : ''}${H}</button>`).join('')}</div>
  <div class="trk tt">${c.texts.map(x => `<button class="blk tx${on(x.k)}" data-k="${esc(x.k)}" style="left:${LEFT + x.from * z}px;width:${Math.max(10, (x.to - x.from) * z - 2)}px" aria-label="Words: ${esc(x.text)}" aria-pressed="${x.k === pick}"><span>${esc(x.text || 'Words')}</span>${H}</button>`).join('')}</div>
  <div class="trk tm">${c.music ? `<button class="blk mu${on('music')}" data-k="music" style="left:${LEFT}px;width:${T * z - 2}px" aria-pressed="${pick === 'music'}"><span>♪ ${esc(c.music.name)}</span></button>` : ''}</div><div id="cph" style="left:${LEFT + t * z}px"></div></div>`;
}
function clipPage() {
  const c = pr(); if (!c) { K.sec('clips'); return listPage(); } t = clamp(t, 0, Math.max(0, total(c) - .001)); const k = kindOf();
  return `<section class="ce"><div class="ctop"><button data-ck="back">All clips</button><input id="cname" value="${esc(c.name)}" aria-label="Clip name" maxlength="60"><div class="row seg">${Object.keys(SHAPES).map(s => `<button data-ck="shape:${s}" class="${c.shape === s ? 'on' : ''}" aria-pressed="${c.shape === s}" title="${SHAPES[s][2]}">${s}</button>`).join('')}</div><button class="go" data-ck="make"${c.parts.length ? '' : ' disabled'}>Make video</button></div>
  <div class="cmid"><div class="cstage"><div id="cslot"></div>${c.parts.length ? '' : `<label class="up drop">${K.svg('image')}<strong>Add videos and photos</strong><span>Or drop them anywhere here</span><input type="file" id="cadd0" accept="video/*,image/*,audio/*,.heic,.heif" multiple aria-label="Add videos and photos"></label>`}</div><aside class="cins">${panel()}</aside></div>
  <div class="cbar"><button id="cplay" data-ck="play"${c.parts.length ? '' : ' disabled'}>Play</button><span id="ctm">0:00</span><label class="up alt">Add files<input type="file" id="cadd" accept="video/*,image/*,audio/*,.heic,.heif" multiple aria-label="Add videos, photos or a song"></label>${P().photos.length ? '<button data-ck="lib">From my photos</button>' : ''}<button data-ck="text"${c.parts.length ? '' : ' disabled'}>Add words</button><span class="sp"></span><button data-ck="split"${c.parts.length ? '' : ' disabled'}>Split</button><button data-ck="dupsel"${k && k !== 'music' ? '' : ' disabled'}>Copy</button><button data-ck="del"${k ? '' : ' disabled'}>Delete</button><button data-ck="zoom:-1" aria-label="Show more time">−</button><button data-ck="zoom:1" aria-label="Show less time">+</button></div>
  <div id="ctl" tabindex="0" aria-label="Timeline">${lines(c)}</div></section>`;
}
const relines = () => { const e = $('ctl'); if (e) e.innerHTML = lines(pr()); };
let tlx = 0; function after(sec) { if (sec !== 'clip' || !pr()) { if (playing) stop(); return; } const s = $('cslot'); if (s) s.replaceWith(cv); const e = $('ctl'); if (e) { relines(); e.scrollLeft = tlx; e.onscroll = () => { tlx = e.scrollLeft; }; } if (playing) $('cplay').textContent = 'Pause'; size(); delete cv.dataset.ok; paint(); }
function size() { const c = pr(), b = cv.parentElement; if (!c || !b) return; const [W, H] = SHAPES[c.shape], k = Math.min((b.clientWidth - 24) / W, (b.clientHeight - 24) / H); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; cv.hidden = !c.parts.length; }
addEventListener('resize', () => { if (K.sec() === 'clip') { size(); relines(); } });

/* ---------- making the video ---------- */
async function render(c, shape, tellMe, box) {
  const MB = await import('./vendor/mediabunny.mjs'), [W, H] = SHAPES[shape], T = total(c), v = 'v' + uid(), name = p => `Part ${c.parts.indexOf(p) + 1}`;
  const can = document.createElement('canvas'); can.width = W; can.height = H; const g = can.getContext('2d', { alpha: false }), inputs = new Map();
  const load = async p => { let q = inputs.get(p.img.v); if (!q) { if (!await N.hasVideo(p.img.v)) throw Error(`${name(p)} is on your other device.`); const i = new MB.Input({ source: new MB.UrlSource(location.origin + '/media/' + p.img.v), formats: MB.ALL_FORMATS }), vt = await i.getPrimaryVideoTrack(), au = await i.getPrimaryAudioTrack(); if (!vt || !await vt.canDecode()) throw Error(`This computer can’t read the video in ${name(p)}. Convert it to MP4 (H.264) and add it again.`); inputs.set(p.img.v, q = { i, vt, au: au && await au.canDecode() ? au : null }); } return q; };
  /* sound: every part and the song mixed into one track first */
  const RATE = 48000, mix = new OfflineAudioContext(2, Math.max(1, Math.ceil(T * RATE)), RATE), S = starts(c); let loud = false;
  const lay = (buf, when, off, dur, speed, out) => { const n = mix.createBufferSource(); n.buffer = buf; n.playbackRate.value = speed; n.connect(out); if (dur > 0) n.start(Math.max(0, when), Math.max(0, off), dur); };
  for (const [i, p] of c.parts.entries()) { if (!isV(p)) continue; const q = await load(p); if (!q.au || !p.vol) continue; loud = true; const o = mix.createGain(), e = S[i] + len(p); o.connect(mix.destination); o.gain.setValueAtTime(0, S[i]); o.gain.linearRampToValueAtTime(p.vol, S[i] + .012); o.gain.setValueAtTime(p.vol, Math.max(S[i] + .012, e - .012)); o.gain.linearRampToValueAtTime(0, e);
    for await (const { buffer: b, timestamp: ts } of new MB.AudioBufferSink(q.au).buffers(p.in, p.out)) { if (box.stop) throw Error('stopped'); const off = Math.max(0, p.in - ts), end = Math.min(b.duration, p.out - ts); lay(b, S[i] + (ts + off - p.in) / p.speed, off, end - off, p.speed, o); } }
  if (c.music && c.music.vol && await N.hasVideo(c.music.v)) { const i = new MB.Input({ source: new MB.UrlSource(location.origin + '/media/' + c.music.v), formats: MB.ALL_FORMATS }), a = await i.getPrimaryAudioTrack(); if (a && await a.canDecode()) { loud = true; const o = mix.createGain(); o.connect(mix.destination); o.gain.setValueAtTime(c.music.vol, 0); if (c.music.fade) { o.gain.setValueAtTime(c.music.vol, Math.max(0, T - 1.5)); o.gain.linearRampToValueAtTime(0, T); }
    const L = Math.max(.2, c.music.len - c.music.in); for (let z = 0; z < T; z += L) for await (const { buffer: b, timestamp: ts } of new MB.AudioBufferSink(a).buffers(c.music.in, Math.min(c.music.len, c.music.in + T - z))) { if (box.stop) throw Error('stopped'); const off = Math.max(0, c.music.in - ts), when = z + ts + off - c.music.in; if (when < T) lay(b, when, off, b.duration - off, 1, o); } } }
  const sound = loud ? await mix.startRendering() : null;
  /* picture */
  await N.outOpen(v); const out = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart: false }), target: new MB.StreamTarget(new WritableStream({ write: w => N.outWrite(v, w.position, w.data) }), { chunked: true, chunkSize: 4 << 20 }) });
  try {
    const cs = new MB.CanvasSource(can, { codec: 'avc', bitrate: Math.round(W * H * FPS * .14), keyFrameInterval: 2 }); out.addVideoTrack(cs, { frameRate: FPS }); let as = null;
    if (sound) { const codec = await MB.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: RATE, bitrate: 192e3 }) ? 'aac' : 'opus'; as = new MB.AudioBufferSource({ codec, bitrate: 192e3 }); out.addAudioTrack(as); } await out.start();
    const F = Math.max(1, Math.round(T * FPS)), cover = Math.min(F - 1, Math.round((c.cover || 0) * FPS)); let n = 0, slice = 0, pic = null;
    const speak = async to => { while (as && slice < to && slice < sound.length) { const m = Math.min(RATE, sound.length - slice), b = new AudioBuffer({ length: m, numberOfChannels: 2, sampleRate: RATE }); for (const ch of [0, 1]) b.copyToChannel(sound.getChannelData(ch).subarray(slice, slice + m), ch); slice += m; await as.add(b); } };
    const put = async src => { frame(g, W, H, c, n / FPS, src); if (n === cover) { const q = document.createElement('canvas'), k = Math.min(1, 1400 / Math.max(W, H)); q.width = W * k; q.height = H * k; q.getContext('2d').drawImage(can, 0, 0, q.width, q.height); pic = q.toDataURL('image/jpeg', .9); } await speak((n / FPS + 1) * RATE); await cs.add(n / FPS, 1 / FPS); n++; if (n % 6 === 0) { tellMe(n / F); await new Promise(r => setTimeout(r)); } if (box.stop) throw Error('stopped'); };
    for (const [i, p] of c.parts.entries()) {
      const end = i === c.parts.length - 1 ? F : Math.min(F, Math.round((S[i] + len(p)) * FPS));
      if (!isV(p)) { const e = still(p.img.id); if (!e.complete) await new Promise(r => { e.addEventListener('load', r, { once: true }); setTimeout(r, 5000); }); const s = elSrc(p); if (!s) throw Error(`${name(p)} couldn’t be opened.`); while (n < end) await put(s); continue; }
      const q = await load(p), first = await q.vt.getFirstTimestamp(), times = []; for (let j = n; j < end; j++) times.push(clamp(p.in + (j / FPS - S[i]) * p.speed, Math.max(first, p.in), p.out)); let last = null;
      for await (const s of new MB.VideoSampleSink(q.vt).samplesAtTimestamps(times)) { if (s) { last?.close(); last = s; } if (!last) continue; const L = last; await put({ w: L.displayWidth, h: L.displayHeight, draw: (g, ...a) => L.draw(g, ...a) }); } last?.close(); if (n < end && n === 0) throw Error(`${name(p)} has no picture to show.`);
    }
    await speak(Infinity); await out.finalize(); await N.outDone(v); const id = 'u' + uid(); await A.putImg(id, pic); tellMe(1); return { ...K.slot(id), v, d: Math.max(1, Math.round(T)), shape };
  } catch (e) { await out.cancel().catch(() => {}); await N.outStop(v); throw e; } finally { for (const q of inputs.values()) q.i.dispose?.(); }
}
async function makeAll(shapes) {
  const c = structuredClone(pr()), id = c.id, who = P().id; stop(); making = { stop: false }; const box = making; A.open('Making your video', `<p id="mkt">Starting…</p><div class="mb"><i id="mkb" style="width:0"></i></div><div class="row"><button data-ck="cancel">Stop</button></div>`);
  try { for (const [i, s] of shapes.entries()) { const r = await render(c, s, q => { if ($('mkb')) { $('mkb').style.width = q * 100 + '%'; $('mkt').textContent = `${shapes.length > 1 ? `${s} (${i + 1} of ${shapes.length}): ` : ''}${Math.round(q * 100)}%`; } }, box); r.sig = sig(c, s); const p = A.state().sets.find(x => x.id === who), k = p?.clips?.find(x => x.id === id); if (!k) throw Error('stopped'); edit(() => { k.outs = [r, ...k.outs.filter(o => o.shape !== s)]; pick = null; }); }
    making = null; A.close(); if (K.sec() === 'clip') K.form(); toast(shapes.length > 1 ? `${shapes.length} videos ready` : 'Your video is ready'); }
  catch (e) { making = null; if (e.message === 'stopped') { A.close(); toast('Stopped'); } else { console.warn(e); A.open('Couldn’t make the video', `<p>${esc(/[.!]$/.test(e.message || '') ? e.message : 'Something went wrong while making it. Your clip is still saved.')}</p>`); } }
}

/* ---------- buttons ---------- */
const planOut = (i, kind) => { const c = pr(), o = c.outs[i], F = window.FacadePlanner; const n = F.create({ kind, title: c.name, media: [K.cp(o)], apps: o.shape === '16:9' && kind === 'post' ? ['yt'] : ['ig'] }); F.open(n.id); toast(kind === 'story' ? 'Pick a time for your story.' : 'Pick a time for your post.'); };
const DO = {
  new: () => create(), open, back: () => { stop(); window.FacadePlanner.go('clips'); }, dup: v => { const n = structuredClone(clips().find(c => c.id === v)); n.id = 'c' + uid(); n.name += ' copy'; n.outs = []; edit(() => clips().unshift(n)); }, drop: v => { edit(() => { P().clips = clips().filter(c => c.id !== v); }); toast('Deleted. Undo brings it back.'); },
  shape: v => edit(() => { pr().shape = v; }), play: () => playing ? stop() : play(), center: () => edit(() => Object.assign(sel(), { x: 0, y: 0, z: 1 })),
  lookall: () => { edit(() => { const o = sel(); for (const p of pr().parts) Object.assign(p, { look: o.look, light: o.light, con: o.con, sat: o.sat }); }); toast('Every part has this look now'); }, cover: () => { edit(() => { pr().cover = r2(t); }); toast('Cover set'); },
  text: () => { edit(() => { const c = pr(), T = total(c), from = r2(Math.min(t, Math.max(0, T - 1))), x = { k: 'k' + uid(), text: 'Your words', from, to: r2(Math.min(T, from + 3)), x: .5, y: .5, size: 8, look: 'plain', color: '#ffffff', color2: '#1c2744', anim: 'fade' }; c.texts.push(x); pick = x.k; }); $('ctext')?.select(); },
  split: () => { const c = pr(), h = at(c, t); if (!h || h.lt < .1 || len(h.p) - h.lt < .1) return toast('Move the line to the middle of a part first.'); edit(() => { const p = c.parts.find(x => x.k === h.p.k), n = structuredClone(p), m = r2(p.in + h.lt * p.speed); if (isV(p)) { p.out = m; n.in = m; } else { n.out = r2(p.out - m); p.out = m; } n.k = 'k' + uid(); n.fade = 'none'; c.parts.splice(h.i + 1, 0, n); pick = n.k; }); },
  dupsel: () => edit(() => { const c = pr(), o = sel(), n = structuredClone(o); n.k = 'k' + uid(); if (kindOf() === 'part') c.parts.splice(c.parts.indexOf(o) + 1, 0, n); else { n.y = clamp(n.y + .1, 0, 1); c.texts.push(n); } pick = n.k; }),
  del: () => { const k = kindOf(); if (!k) return; stop(); edit(() => { const c = pr(); if (k === 'music') c.music = null; else if (k === 'part') c.parts = c.parts.filter(p => p.k !== pick); else c.texts = c.texts.filter(x => x.k !== pick); pick = null; }); }, zoom: v => { pps = clamp(scale(pr()) * (+v > 0 ? 1.5 : 1 / 1.5), 4, 400); relines(); },
  make: () => { const c = pr(); if (total(c) > MAXLEN) return toast('Clips can be up to 10 minutes. Trim it a little first.'); stop(); A.open('Make video', `<div><p>Pick every shape you need. Each one becomes its own video.</p>${Object.entries(SHAPES).map(([s, x]) => `<label class="ck"><input type="checkbox" name="mks" value="${s}"${s === c.shape ? ' checked' : ''}>${s} for ${x[2]}</label>`).join('')}<div class="row"><button class="go" data-ck="go">Make it</button></div><p class="hint">MP4, ${FPS} frames a second. Other shapes keep your zoom and position, so check that nothing important is cut off.</p></div>`); },
  go: () => { const L = [...document.querySelectorAll('[name=mks]:checked')].map(x => x.value); if (!L.length) return toast('Pick a shape first.'); makeAll(L); }, cancel: () => { if (making) making.stop = true; },
  osave: async i => { const c = pr(), o = c.outs[i]; await N.saveMedia(`${c.name} ${o.shape.replace(':', 'x')}`, [{ id: o.id, v: o.v }], ''); toast('Saved to Downloads'); }, opost: i => planOut(+i, 'post'), ostory: i => planOut(+i, 'story'), olib: i => { edit(() => P().photos.push(K.cp(pr().outs[i]))); toast('Added to my photos'); },
};
// choosing from my photos needs a moment to read each video, so it adds them itself
DO.lib = () => K.pickMany('Add to this clip', 60, m => { const L = m.splice(0); setTimeout(() => addParts(L)); });
document.addEventListener('click', e => { const b = e.target.closest('[data-ck]'); if (!b || b.disabled) return; const v = b.dataset.ck, i = v.indexOf(':'); DO[i < 0 ? v : v.slice(0, i)](v.slice(i + 1)); });
// closing the progress box stops the video
$('dlg').addEventListener('close', () => { if (making) making.stop = true; });
let held = false; const F = $('form');
F.addEventListener('input', e => { const p = e.target.dataset.cf, o = sel(); if (e.target.id === 'cname') { if (!held) { K.commit(true); held = true; } pr().name = e.target.value; K.save(); return; } if (!p || !o) return; if (!held) { K.commit(true); held = true; } const T = e.target; o[p] = T.type === 'checkbox' ? T.checked : T.type === 'range' || p === 'speed' ? +T.value : T.value; if (T.previousElementSibling?.tagName === 'OUTPUT') T.previousElementSibling.textContent = { vol: pc, z: pc, out: sc, in: v => fmt(v).slice(0, -2) }[p]?.(o[p]) ?? (p === 'size' ? o[p] : sg(o[p])); if (['out', 'speed', 'text'].includes(p)) { trim(pr()); relines(); } paint(); K.save(); });
F.addEventListener('change', e => { held = false; const f = [...e.target.files || []]; if (/^cadd/.test(e.target.id) && f.length) addFiles(f); else if (e.target.dataset.cf && e.target.tagName === 'SELECT') K.form(); });
F.addEventListener('focusout', () => { held = false; });
// words can't outlast the clip
const trim = c => { const T = total(c); for (const x of c.texts) { x.to = Math.min(x.to, T); if (x.from > T - .2) x.from = Math.max(0, T - .2); if (x.to < x.from + .2) x.to = x.from + .2; } c.cover = clamp(c.cover || 0, 0, T); };

/* ---------- dragging on the timeline and the picture ---------- */
let g = null;
F.addEventListener('pointerdown', e => {
  if (K.sec() !== 'clip' || e.button) return; const c = pr(), tl = e.target.closest('#ctl');
  if (tl) { const b = e.target.closest('.blk'); if (!b) { stop(); g = { m: 'seek', tl }; seek(e); return; } const k = b.dataset.k; if (pick !== k) { pick = k; stop(); K.form(); } const o = sel(), kind = kindOf(); if (kind === 'music') return; g = { m: e.target.className === 'hl' ? 'l' : e.target.className === 'hr' ? 'r' : 'move', kind, x: e.clientX, o, was: structuredClone(o), i: c.parts.indexOf(o), z: scale(c), on: false }; pps = g.z; e.preventDefault(); }
  else if (e.target === cv && c.parts.length) { e.preventDefault(); cv.focus({ preventScroll: true }); stop(); const r = cv.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height, hit = [...c.texts].reverse().find(x => t >= x.from && t < x.to && Math.abs(fx - x.x) < .42 && Math.abs(fy - x.y) < Math.max(.05, x.size / 100 * 1.1 * Math.min(...SHAPES[c.shape].slice(0, 2)) / SHAPES[c.shape][1])), k = hit ? hit.k : at(c, t).p.k; if (pick !== k) { pick = k; K.form(); } const o = sel(); g = { m: 'pan', x: e.clientX, y: e.clientY, o, was: { x: o.x, y: o.y }, r, on: false }; }
});
const seek = e => { const c = pr(), r = g.tl.getBoundingClientRect(); t = clamp((e.clientX - r.left + g.tl.scrollLeft - LEFT) / scale(c), 0, Math.max(0, total(c) - .001)); paint(); };
addEventListener('pointermove', e => {
  if (!g) return; if (g.m === 'seek') return seek(e); const dx = e.clientX - g.x, c = pr(); if (!g.on) { if (Math.abs(dx) + Math.abs(e.clientY - (g.y ?? e.clientY)) < 4) return; g.on = true; K.commit(true); }
  const o = g.o, w = g.was; if (g.m === 'pan') { o.x = r2(clamp(w.x + dx / g.r.width, -1, 1.5)); o.y = r2(clamp(w.y + (e.clientY - g.y) / g.r.height, -1, 1.5)); if (kindOf() === 'text') for (const a of ['x', 'y']) if (Math.abs(o[a] - .5) < .015) o[a] = .5; return paint(); }
  const s = dx / g.z, T = total(c);
  if (g.kind === 'part') { if (g.m === 'move') { g.to = c.parts.length - 1; const S = starts(c), m = S[g.i] + len(o) / 2 + s; for (let j = 0; j < c.parts.length; j++) if (m < S[j] + len(c.parts[j])) { g.to = j; break; } const b = $('ctl').querySelector(`[data-k="${o.k}"]`); b.style.transform = `translateX(${dx}px)`; b.style.zIndex = 3; $('ctl').querySelectorAll('.tp .blk').forEach((q, j) => q.classList.toggle('aim', j === g.to && j !== g.i)); return; }
    if (g.m === 'l') { if (isV(o)) o.in = r2(clamp(w.in + s * o.speed, 0, o.out - .1 * o.speed)); else o.out = r2(clamp(w.out - s, .2, 60)); t = starts(c)[g.i]; } else { o.out = r2(clamp(w.out + s * o.speed, o.in + .1 * o.speed, isV(o) ? o.len : 60)); t = Math.max(0, starts(c)[g.i] + len(o) - .02); } trim(c); }
  else { const L = w.to - w.from; if (g.m === 'move') { o.from = r2(clamp(w.from + s, 0, Math.max(0, T - L))); o.to = r2(o.from + L); } else if (g.m === 'l') o.from = r2(clamp(w.from + s, 0, o.to - .2)); else o.to = r2(clamp(w.to + s, o.from + .2, T)); }
  relines(); paint();
});
addEventListener('pointerup', () => { if (!g) return; const d = g; g = null; if (!d.on) return; if (d.kind === 'part' && d.m === 'move' && d.to !== undefined) { const L = pr().parts; L.splice(d.to, 0, L.splice(d.i, 1)[0]); } K.all(); });
let wt = 0; F.addEventListener('wheel', e => { if (e.target !== cv) return; e.preventDefault(); const o = sel(); if (!o || kindOf() === 'music') return; if (!wt) K.commit(true); clearTimeout(wt); wt = setTimeout(() => { wt = 0; K.all(); }, 350); const k = Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .002)); if (kindOf() === 'text') o.size = r2(clamp(o.size * k, 3, 22)); else o.z = r2(clamp(o.z * k, 1, 4)); paint(); }, { passive: false });
F.addEventListener('dragover', e => { if (/^clip/.test(K.sec()) && e.dataTransfer.types.includes('Files')) e.preventDefault(); });
F.addEventListener('drop', e => { const f = [...e.dataTransfer.files]; if (!/^clip/.test(K.sec()) || !f.length) return; e.preventDefault(); e.stopPropagation(); if (K.sec() === 'clips') create(); addFiles(f); });
addEventListener('keydown', e => { if (K.sec() !== 'clip' || $('dlg').open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' || e.metaKey || e.ctrlKey || e.altKey) return; const c = pr(); if (!c?.parts.length) return; const go = d => { stop(); t = clamp(t + d, 0, Math.max(0, total(c) - .001)); paint(); };
  if (e.key === ' ') { e.preventDefault(); if (document.activeElement?.tagName === 'BUTTON') document.activeElement.blur(); DO.play(); } else if (e.key === 's' || e.key === 'S') DO.split(); else if ((e.key === 'Delete' || e.key === 'Backspace') && pick) DO.del(); else if (e.key === 'ArrowLeft' && e.target.type !== 'range') { e.preventDefault(); go(e.shiftKey ? -1 : -1 / FPS); } else if (e.key === 'ArrowRight' && e.target.type !== 'range') { e.preventDefault(); go(e.shiftKey ? 1 : 1 / FPS); } });

window.FacadeClips = { pages: { clips: listPage, clip: clipPage }, after, create, open, from: o => create(o.media.map(m => K.cp(m)), o.title || (o.text || '').slice(0, 40) || undefined), seek: v => { t = v; paint(); }, get: () => pr(), test: { at, len, total } };
})();
