// Watches one folder and reports new photos and videos once they have finished copying.
const fs = require('fs'), fsp = fs.promises, path = require('path'), crypto = require('crypto');
const KIND = /\.(jpe?g|png|webp|gif|heic|heif|avif|mp4|mov|m4v|webm)$/i;
class Watch {
  constructor(file, found) { this.file = file; this.found = found; this.sizes = new Map(); this.tokens = new Map(); try { this.s = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { this.s = { dir: null, seen: [] }; } this.seen = new Set(this.s.seen); }
  keep() { this.s.seen = [...this.seen].slice(-20000); try { fs.writeFileSync(this.file, JSON.stringify(this.s)); } catch {} }
  async list() { const L = []; for (const e of await fsp.readdir(this.s.dir, { withFileTypes: true })) if (e.isFile() && !e.name.startsWith('.') && KIND.test(e.name)) { const st = await fsp.stat(path.join(this.s.dir, e.name)).catch(() => null); if (st) L.push({ name: e.name, size: st.size, id: `${e.name}|${st.size}|${Math.round(st.mtimeMs)}` }); } return L; }
  // only what comes in after you pick the folder is new
  async set(dir) { this.s.dir = dir; this.seen.clear(); this.sizes.clear(); if (dir) for (const f of await this.list()) this.seen.add(f.id); this.keep(); }
  async check() {
    if (!this.s.dir || this.busy) return; this.busy = true;
    try { const now = new Map(), out = []; for (const f of await this.list()) { if (this.seen.has(f.id)) continue; now.set(f.name, f.id); if (f.size && this.sizes.get(f.name) === f.id && out.length < 30) out.push(f); } this.sizes = now;
      if (out.length) { const L = out.map(f => { const t = crypto.randomBytes(9).toString('hex'); this.tokens.set(t, path.join(this.s.dir, f.name)); return { name: f.name, token: t, size: f.size }; }); if (this.found(L)) { for (const f of out) this.seen.add(f.id); this.keep(); } } }
    catch {} finally { this.busy = false; }
  }
  path(t) { return this.tokens.get(String(t)) || null; }
  start() { this.timer = setInterval(() => this.check(), 4000); this.check(); }
}
module.exports = { Watch };
