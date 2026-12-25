// Little 88x31 web buttons, and looks as a code. No page or database needed.
(() => {
/* ---------- a small GIF writer ---------- */
function lzw(px, bits) {
  const out = []; let cur = 0, n = 0, size = bits + 1, next = (1 << bits) + 2, map = new Map(); const clear = 1 << bits, put = c => { cur |= c << n; n += size; while (n >= 8) { out.push(cur & 255); cur >>>= 8; n -= 8; } };
  put(clear); let p = px[0]; for (let i = 1; i < px.length; i++) { const k = p << 8 | px[i], f = map.get(k); if (f !== undefined) { p = f; continue; } put(p); if (next < 4096) { if (next === 1 << size) size++; map.set(k, next++); } else { put(clear); map = new Map(); size = bits + 1; next = clear + 2; } p = px[i]; }
  put(p); if (next === 1 << size && size < 12) size++; put(clear + 1); if (n) out.push(cur & 255); return out;
}
// frames: [{ d: ImageData, ms }], all the same size
function gif(F) {
  const w = F[0].d.width, h = F[0].d.height; const n = w * h, all = new Map(), key = (D, i) => D[i] << 16 | D[i + 1] << 8 | D[i + 2]; for (const f of F) for (let i = 0; i < n; i++) { const k = key(f.d.data, i * 4); all.set(k, (all.get(k) || 0) + 1); }
  // over 256 colors: group close ones, keep the most used groups, and send the rest to the nearest
  const pal = new Map(), to = new Map(); if (all.size <= 256) for (const k of all.keys()) pal.set(k, pal.size); else { let G, cut = 2; do { G = new Map(); const m = 255 << cut & 255; for (const [k, c] of all) { const q = (k >> 16 & m) << 16 | (k >> 8 & m) << 8 | k & m, g = G.get(q); if (!g) G.set(q, { c, k, top: c }); else { g.c += c; if (c > g.top) { g.top = c; g.k = k; } } } cut++; } while (G.size > 700); for (const g of [...G.values()].sort((a, b) => b.c - a.c).slice(0, 256)) if (!pal.has(g.k)) pal.set(g.k, pal.size); }
  const P = [...pal.keys()], near = k => { let v = pal.get(k) ?? to.get(k); if (v !== undefined) return v; let best = 1e9; for (let i = 0; i < P.length; i++) { const a = (P[i] >> 16) - (k >> 16), b = (P[i] >> 8 & 255) - (k >> 8 & 255), c = (P[i] & 255) - (k & 255), d = a * a * 2 + b * b * 4 + c * c; if (d < best) { best = d; v = i; } } to.set(k, v); return v; }, idx = F.map(f => Uint8Array.from({ length: n }, (_, i) => near(key(f.d.data, i * 4))));
  const s = v => [v & 255, v >> 8 & 255], bits = Math.max(2, Math.ceil(Math.log2(Math.max(2, pal.size)))), b = [...'GIF89a'].map(c => c.charCodeAt()); b.push(...s(w), ...s(h), 128 | 112 | bits - 1, 0, 0); const col = [...pal.keys()]; for (let i = 0; i < 1 << bits; i++) { const c = col[i] || 0; b.push(c >> 16, c >> 8 & 255, c & 255); }
  if (F.length > 1) b.push(33, 255, 11, ...[...'NETSCAPE2.0'].map(c => c.charCodeAt()), 3, 1, 0, 0, 0); F.forEach((f, i) => { b.push(33, 249, 4, 4, ...s(Math.round(f.ms / 10)), 0, 0, 44, 0, 0, 0, 0, ...s(w), ...s(h), 0, bits); const z = lzw(idx[i], bits); for (let p = 0; p < z.length; p += 255) { const q = z.slice(p, p + 255); b.push(q.length, ...q); } b.push(0); }); b.push(59); return new Uint8Array(b);
}
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };

/* ---------- the button maker ---------- */
const W = 88, H = 31, hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d, mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
let memo = {}; document.fonts?.load('600 14px "Barlow Condensed"').then(() => { memo = {}; }).catch(() => {}); function button(o) {
  const key = JSON.stringify(o); if (memo.key === key) return memo.v; const a = hex(o.c1, '#1b2747'), b = hex(o.c2, '#ff9a2e'), t = hex(o.ct, '#ffffff'), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), L = [String(o.a || '').slice(0, 18), String(o.b || '').slice(0, 22)].filter(s => s.trim());
  const fit = (s, max, z) => { do g.font = `600 ${z}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; while (g.measureText(s).width > max && --z > 7); return z; };
  const paint = (i, n) => { const k = i / n; g.globalAlpha = 1; g.fillStyle = a; g.fillRect(0, 0, W, H);
    if (o.st === 'fade') { const q = g.createLinearGradient(0, 0, W, 0); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H); }
    if (o.st === 'gloss') { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, mix(a, '#ffffff', .55)); q.addColorStop(.48, mix(a, '#ffffff', .15)); q.addColorStop(.5, mix(a, '#000000', .25)); q.addColorStop(1, a); g.fillStyle = q; g.fillRect(0, 0, W, H); }
    if (o.st === 'stripes') { g.fillStyle = b; g.globalAlpha = .4; for (let x = -H; x < W + H; x += 10) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.lineTo(x + H + 5, 0); g.lineTo(x + 5, H); g.fill(); } g.globalAlpha = 1; }
    if (o.st === 'stars') for (let s = 0; s < 26; s++) { g.globalAlpha = o.fx === 'twinkle' ? .2 + .8 * Math.abs(Math.sin(k * Math.PI + s)) : .8; g.fillStyle = s % 4 ? '#ffffff' : b; g.fillRect(3 + s * 37 % 82, 3 + s * 17 % 25, s % 5 ? 1 : 2, s % 5 ? 1 : 2); } g.globalAlpha = 1;
    if (o.st === 'check') { g.fillStyle = b; for (const y of [2, H - 6]) for (let x = 0; x < W; x += 4) g.fillRect(x, y + (x / 4 % 2) * 2, 4, 2); }
    let x0 = 4; if (o.e) { g.font = '17px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = t; g.fillText(o.e, 15, H / 2 + 1); x0 = 27; } const mid = (x0 + W - 4) / 2, max = W - x0 - 5; g.textAlign = 'center'; g.textBaseline = 'middle';
    L.forEach((s, j) => { if (o.fx === 'blink' && i && j === L.length - 1) return; const z = fit(s, max, L.length > 1 ? j ? 12 : 14 : 17), y = L.length > 1 ? j ? 22 : 10.5 : H / 2 + .5; g.fillStyle = '#000000'; g.globalAlpha = .45; g.fillText(s, mid + 1, y + 1); g.globalAlpha = 1; g.fillStyle = L.length > 1 && j && o.st !== 'fade' ? mix(b, t, .25) : t; g.fillText(s, mid, y); void z; });
    if (o.fx === 'shine' && i) { const x = -20 + (W + 40) * (i - 1) / (n - 2); const q = g.createLinearGradient(x - 11, 0, x + 11, 6); q.addColorStop(0, '#ffffff00'); q.addColorStop(.5, '#ffffffb0'); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
    const e = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); }; if (o.st === 'line') { g.strokeStyle = b; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2); } else { const hi = mix(a, '#ffffff', .55), lo = mix(a, '#000000', .55); e(0, 0, W, 1, hi); e(0, 0, 1, H, hi); e(0, H - 1, W, 1, lo); e(W - 1, 0, 1, H, lo); } return g.getImageData(0, 0, W, H); };
  const n = { blink: 2, shine: 12, twinkle: 6 }[o.fx] || 1, F = Array.from({ length: n }, (_, i) => ({ d: paint(i, n), ms: o.fx === 'blink' ? 700 : o.fx === 'shine' ? i ? 60 : 1800 : 180 })), u = gif(F); memo = { key, v: { bytes: u, url: 'data:image/gif;base64,' + b64(u) } }; return memo.v;
}
const code = (src, to, alt) => { const e = document.createElement('img'), a = document.createElement('a'); e.src = src; e.width = W; e.height = H; e.alt = alt; e.style.imageRendering = 'pixelated'; if (!to) return e.outerHTML; a.href = to; a.append(e); return a.outerHTML; };
// somebody else's code: only the picture inside it and where it goes. Nothing in it is ever run or loaded
function read(html) { const D = new DOMParser().parseFromString(String(html).slice(0, 200000), 'text/html'), i = D.querySelector('img'); if (!i) return null; return { g: i.getAttribute('src') || '', u: i.closest('a')?.getAttribute('href') || '', t: (i.getAttribute('alt') || '').slice(0, 60) }; }

/* ---------- a look as a code ---------- */
const pipe = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
async function pack(o) { const z = await pipe(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream('deflate-raw')); return 'facade1.' + b64(z).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
async function unpack(s) {
  const m = /facade1\.([A-Za-z0-9_-]{4,40000})/.exec(String(s).replace(/\s+/g, '')); if (!m) return null; try { const q = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt()), r = new Blob([q]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), P = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > 200000) { r.cancel(); return null; } P.push(value); } const o = JSON.parse(await new Blob(P).text()); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; }
}
window.FacadeMore = { gif, button, code, read, pack, unpack, W, H };
})();
