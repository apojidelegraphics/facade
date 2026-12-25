// Desktop only: everything the clip editor hears. Reading sound files, finding the beat, recording your voice, mixing, and turning speech into words.
(function () {
const N = window.facadeNative; if (!N) return; const RATE = 22050, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r3 = v => Math.round(v * 1000) / 1000;
const files = new Map(), waves = new Map();
// a whole sound file, turned into one channel at a low rate. Good enough to draw and to find beats in
async function load(v) {
  if (files.has(v)) return files.get(v); const p = (async () => { const r = await fetch('/media/' + v, { headers: { range: 'bytes=0-1' } }).catch(() => null), size = +(/\/(\d+)$/.exec(r?.headers.get('content-range') || '')?.[1] || 0); if (!r?.ok || size > 260e6) return null; const b = await (await fetch('/media/' + v)).arrayBuffer(), a = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(b), o = new Float32Array(a.length), n = a.numberOfChannels; for (let c = 0; c < n; c++) { const d = a.getChannelData(c); for (let i = 0; i < o.length; i++) o[i] += d[i] / n; } return o; })().catch(() => null);
  files.set(v, p); if (files.size > 4) files.delete(files.keys().next().value); return p;
}
/* loudness, 40 a second, for the wave on the timeline */
const PER = 40; function wave(v, done) { if (waves.has(v)) return waves.get(v); waves.set(v, null); load(v).then(d => { if (!d) return; const n = Math.ceil(d.length / RATE * PER), w = new Float32Array(n), s = RATE / PER; let top = .01; for (let i = 0; i < n; i++) { let m = 0; for (let j = Math.floor(i * s), e = Math.min(d.length, Math.floor((i + 1) * s)); j < e; j += 3) m = Math.max(m, Math.abs(d[j])); w[i] = m; top = Math.max(top, m); } for (let i = 0; i < n; i++) w[i] /= top; waves.set(v, w); done?.(); }); return null; }

/* the beat: how suddenly the sound gets louder, how often that repeats, then the best chain of moments that keeps that pace */
async function beats(v) { const d = await load(v); return d ? track(d, RATE) : null; }
function track(d, rate) {
  const hop = 256, fps = rate / hop, n = Math.floor(d.length / hop) - 1; if (n < fps * 3) return null; const E = new Float32Array(n), B = new Float32Array(n); let lp = 0; const k = 1 - Math.exp(-2 * Math.PI * 160 / rate); for (let i = 0; i < n; i++) { let e = 0, b = 0; for (let j = i * hop, z = j + hop; j < z; j++) { lp += k * (d[j] - lp); e += d[j] * d[j]; b += lp * lp; } E[i] = Math.log(1e-5 + e / hop); B[i] = Math.log(1e-5 + b / hop); }
  const F = new Float32Array(n); for (let i = 2; i < n; i++) F[i] = Math.max(0, E[i] - E[i - 2]) + 1.5 * Math.max(0, B[i] - B[i - 2]); const w = Math.round(fps * .4), O = new Float32Array(n); let run = 0; for (let i = 0; i < n + w; i++) { if (i < n) run += F[i]; if (i >= 2 * w) run -= F[i - 2 * w]; const m = i - w; if (m >= 0 && m < n) O[m] = Math.max(0, F[m] - run / (2 * w)); }
  let sd = 0; for (const x of O) sd += x * x; sd = Math.sqrt(sd / n); if (sd < .02) return null; for (let i = 0; i < n; i++) O[i] /= sd;
  let best = 0, P = 0; for (let lag = Math.round(fps * 60 / 190); lag <= Math.round(fps * 60 / 58); lag++) { let s = 0; for (let i = lag; i < n; i++) s += O[i] * O[i - lag]; for (let i = 2 * lag; i < n; i++) s += .5 * O[i] * O[i - 2 * lag]; const oct = Math.log2(fps * 60 / lag / 115); s = s / n * Math.exp(-.5 * (oct / .85) ** 2); if (s > best) { best = s; P = lag; } } if (!P) return null;
  const S = new Float32Array(n), from = new Int32Array(n).fill(-1); for (let i = 0; i < n; i++) { let m = 0, q = -1; for (let j = Math.max(0, i - 2 * P); j <= i - Math.round(P / 2); j++) { const g = Math.log((i - j) / P), s = S[j] - 90 * g * g; if (s > m) { m = s; q = j; } } S[i] = O[i] + m; from[i] = q; }
  let e = n - 1; for (let i = Math.max(0, n - 1 - P); i < n; i++) if (S[i] > S[e]) e = i; const T = []; for (; e >= 0; e = from[e]) T.push(e); T.reverse(); if (T.length < 4) return null; const at = T.map(i => r3((i + 1) * hop / rate)), gaps = at.slice(1).map((x, i) => x - at[i]).sort((a, b) => a - b); return { bpm: Math.round(60 / gaps[gaps.length >> 1]), beats: at };
}

/* ---------- your voice ---------- */
function wav(ch, rate) { const n = ch.length, b = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt())); s(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, rate, true); b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, clamp(ch[i], -1, 1) * 32767, true); return new Blob([b], { type: 'audio/wav' }); }
async function record(level) {
  if (!await N.micAsk()) throw Error('mic'); const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }), rec = new MediaRecorder(st), bits = [], ctx = new AudioContext(), an = ctx.createAnalyser(); an.fftSize = 512; ctx.createMediaStreamSource(st).connect(an); const d = new Float32Array(512); let on = true; (function f() { if (!on) return; an.getFloatTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); level?.(m); requestAnimationFrame(f); })();
  rec.ondataavailable = e => bits.push(e.data); await new Promise(r => { rec.onstart = r; rec.start(250); });
  return { stop: async keep => { on = false; await new Promise(r => { rec.onstop = r; rec.stop(); }); st.getTracks().forEach(t => t.stop()); ctx.close(); if (!keep) return null; const a = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(await new Blob(bits).arrayBuffer()), c = a.getChannelData(0); return { file: new File([wav(c, 48000)], 'Voice.wav', { type: 'audio/wav' }), len: a.duration }; } };
}

/* ---------- mixing ---------- */
const D = () => window.FacadeDraw;
// how loud a part, a voice or the song is at a moment. The preview uses the same numbers
const partVol = (p, lt) => { const L = D().len(p); return p.vol * (p.fi ? clamp(lt / p.fi, 0, 1) : 1) * (p.fo ? clamp((L - lt) / p.fo, 0, 1) : 1); };
const talking = (c, t) => { let d = 9; for (const v of c.voices || []) { const e = v.from + (v.out - v.in) / (v.speed || 1); d = Math.min(d, t < v.from ? v.from - t : t > e ? t - e : 0); } return d; };
const songVol = (c, t) => { const m = c.music, T = D().total(c); return m.vol * (m.fade ? clamp((T - t) / 1.5, 0, 1) : 1) * (m.fin ? clamp(t / 1.5, 0, 1) : 1) * (m.duck ? .22 + .78 * clamp(talking(c, t) / .35, 0, 1) : 1); };
async function mix(MB, c, { rate = 48000, chans = 2, music = true, box = {} } = {}) {
  const { len, total, starts } = D(), T = total(c), ctx = new OfflineAudioContext(chans, Math.max(1, Math.ceil(T * rate)), rate), S = starts(c), open = new Map(); let loud = false;
  const get = async v => { if (open.has(v)) return open.get(v); let r = null; if (await N.hasVideo(v)) { const i = new MB.Input({ source: new MB.UrlSource(location.origin + '/media/' + v), formats: MB.ALL_FORMATS }), a = await i.getPrimaryAudioTrack().catch(() => null); r = { i, a: a && await a.canDecode() ? a : null }; } open.set(v, r); return r; };
  // one stretch of a file, laid down at a moment, with its loudness followed 20 times a second
  const lay = async (v, when, a, b, speed, vol) => { const q = await get(v); if (!q?.a) return; loud = true; const g = ctx.createGain(), dur = (b - a) / speed; g.connect(ctx.destination); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol(.012), when + .012); for (let t = .05; t < dur - .012; t += .05) g.gain.linearRampToValueAtTime(vol(t), when + t); g.gain.linearRampToValueAtTime(vol(Math.max(0, dur - .012)), when + Math.max(.013, dur - .012)); g.gain.linearRampToValueAtTime(0, when + dur);
    for await (const { buffer, timestamp: ts } of new MB.AudioBufferSink(q.a).buffers(a, b)) { if (box.stop) throw Error('stopped'); const off = Math.max(0, a - ts), end = Math.min(buffer.duration, b - ts); if (end <= off) continue; const n = ctx.createBufferSource(); n.buffer = buffer; n.playbackRate.value = speed; n.connect(g); n.start(Math.max(0, when + (ts + off - a) / speed), off, end - off); } };
  for (const [i, p] of c.parts.entries()) if (p.img.v && p.vol) await lay(p.img.v, S[i], p.in, p.out, p.speed, t => partVol(p, t));
  for (const o of c.overs || []) if (o.kind === 'img' && o.img?.v && o.vol) await lay(o.img.v, o.from, o.in || 0, Math.min(o.len, (o.in || 0) + Math.min(o.to, T) - o.from), 1, () => o.vol);
  for (const v of c.voices || []) if (v.from < T) { const s = v.speed || 1, e = Math.min(v.out, v.in + (T - v.from) * s); await lay(v.v, v.from, v.in, e, s, () => v.vol); }
  if (music && c.music?.vol) { const m = c.music, L = Math.max(.2, m.len - m.in); for (let z = 0; z < T; z += L) await lay(m.v, z, m.in, Math.min(m.len, m.in + T - z), 1, t => songVol(c, z + t)); }
  const out = loud ? await ctx.startRendering() : null; for (const q of open.values()) q?.i.dispose?.(); return out;
}

/* ---------- speech to words, on this computer ---------- */
let ear = null, wait = null; function hear(pcm, tell) { ear ||= Object.assign(new Worker('hear.js', { type: 'module' }), { onmessage: e => { const m = e.data; if (m.p !== undefined) wait?.tell(m.p); else if (m.words) { wait?.ok(m.words); wait = null; } else { wait?.no(Error(m.err || 'speech')); wait = null; } }, onerror: e => { wait?.no(Error(e.message || 'speech')); wait = null; ear = null; } }); return new Promise((ok, no) => { wait = { ok, no, tell }; ear.postMessage({ pcm }, [pcm.buffer]); }); }
const quiet = () => { ear?.terminate(); ear = null; wait?.no(Error('stopped')); wait = null; };
async function listen(MB, c, tell, box) { const b = await mix(MB, c, { rate: 16000, chans: 1, music: false, box }); if (!b) return null; const d = b.getChannelData(0).slice(); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); if (m < .004) return []; if (m < .5) for (let i = 0; i < d.length; i++) d[i] *= Math.min(12, .7 / m); return hear(d, tell); }
// short lines that break where you pause: [{from,to,text,w:[[start,end]…]}]
function lines(words, most = 5) { const L = []; let n = null; const W = words.map(w => ({ t: w.text.trim(), a: w.timestamp[0] ?? 0, b: w.timestamp[1] ?? (w.timestamp[0] ?? 0) + .3 })).filter(w => w.t && !/^[[(♪*]/.test(w.t)); for (const w of W) { if (n && (n.w.length >= most || w.a - n.to > .6 || n.text.length + w.t.length > 30 || /[.!?]$/.test(n.text))) n = null; if (!n) L.push(n = { from: r3(w.a), to: w.b, text: '', w: [] }); n.text += (n.text ? ' ' : '') + w.t; n.to = r3(Math.max(w.b, w.a + .15)); n.w.push([r3(w.a), r3(w.b)]); } L.forEach((l, i) => { const nx = L[i + 1]; l.to = r3(Math.max(l.from + .4, nx ? Math.min(nx.from, l.to + .5) : l.to + .5)); if (nx) l.to = Math.min(l.to, nx.from); }); return L; }
const stamp = t => { const p = (n, k = 2) => String(Math.floor(n)).padStart(k, '0'); return `${p(t / 3600)}:${p(t / 60 % 60)}:${p(t % 60)},${p(Math.round(t % 1 * 1000) % 1000, 3)}`; };
const toSrt = L => L.map((x, i) => `${i + 1}\n${stamp(x.from)} --> ${stamp(x.to)}\n${x.text}\n`).join('\n');
const fromSrt = s => { const T = q => { const m = /(?:(\d+):)?(\d+):(\d+)[,.](\d+)/.exec(q); return m ? (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3] + +`.${m[4]}` : null; }; return s.replace(/\r/g, '').split(/\n\s*\n/).map(b => { const L = b.split('\n'), i = L.findIndex(l => l.includes('-->')); if (i < 0) return null; const [a, z] = L[i].split('-->').map(T), text = L.slice(i + 1).join('\n').replace(/<[^>]+>/g, '').trim(); return a !== null && z > a && text ? { from: a, to: z, text } : null; }).filter(Boolean); };
window.FacadeSound = { PER, load, wave, beats, track, record, wav, partVol, songVol, mix, listen, quiet, lines, toSrt, fromSrt };
})();
