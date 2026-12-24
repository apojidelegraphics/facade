// Everything Facade saves on this computer.
//   profiles.json   every profile, post, story and plan      sync.json   what was last synced
//   photos/         the pictures the preview uses            originals/  the full-size files you added
//   videos/         clips                                    backups/    one copy of profiles.json per day, 7 kept
//   removed/        deleted pictures, kept 8 days so a backup can still find them
const fs = require('fs'), fsp = fs.promises, path = require('path');
const KEY = /^[uv][a-z0-9]{4,40}$/, KEEP = 7, GRACE = 8 * 864e5;
const EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif', 'avif', 'bmp', 'tif', 'tiff', 'mp4', 'mov', 'm4v', 'webm', 'mp3', 'm4a', 'aac', 'wav', 'ogg', 'flac']);
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

class Files {
  constructor(dir) {
    this.dir = dir; this.queue = new Map();
    for (const d of ['photos', 'originals', 'videos', 'backups', 'removed']) fs.mkdirSync(path.join(dir, d), { recursive: true });
    for (const f of fs.readdirSync(path.join(dir, 'videos'))) if (f.endsWith('.part')) fs.unlinkSync(path.join(dir, 'videos', f)); // a clip that was still being made when Facade closed
  }
  at(...p) { return path.join(this.dir, ...p); }
  key(k) { if (!KEY.test(String(k))) throw new Error('bad name'); return String(k); }

  /* ---------- json ---------- */
  // write to a second file, then swap it in, so a crash can't leave half a file. One write at a time per file.
  write(name, data) {
    const go = async () => { const f = this.at(name), t = f + '.new'; const h = await fsp.open(t, 'w'); try { await h.writeFile(data); await h.sync(); } finally { await h.close(); } await fsp.rename(t, f); };
    const p = (this.queue.get(name) || Promise.resolve()).catch(() => {}).then(go); this.queue.set(name, p); return p;
  }
  idle() { return Promise.allSettled([...this.queue.values()]); }
  valid(s) { try { const j = JSON.parse(s); return Array.isArray(j.sets) && j.sets.length > 0; } catch { return false; } }
  async getState() {
    const s = await fsp.readFile(this.at('profiles.json'), 'utf8').catch(e => { if (e.code === 'ENOENT') return null; throw e; });
    if (s !== null && this.valid(s)) return s;
    if (s !== null) await fsp.copyFile(this.at('profiles.json'), this.at(`profiles-damaged-${Date.now()}.json`));
    // damaged or missing: use the newest good backup
    for (const b of this.backups()) { const t = await fsp.readFile(this.at('backups', b), 'utf8').catch(() => ''); if (this.valid(t)) { await this.unremove(); this.recovered = b; return t; } }
    return null;
  }
  async putState(s) {
    if (!this.valid(s)) throw new Error('not a Facade file');
    await this.backup(); await this.write('profiles.json', s);
  }
  backups() { return fs.readdirSync(this.at('backups')).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().reverse(); }
  // before the first save of each day, put away the file as it was
  async backup() {
    const b = this.at('backups', day() + '.json'); if (this.backed === b) return;
    try { if (!fs.existsSync(b)) { const s = await fsp.readFile(this.at('profiles.json'), 'utf8'); if (this.valid(s)) await fsp.writeFile(b, s); } for (const f of this.backups().slice(KEEP)) await fsp.unlink(this.at('backups', f)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    this.backed = b;
  }
  async restore(file) {
    const s = await fsp.readFile(file, 'utf8'); if (!this.valid(s)) throw new Error('not a Facade backup');
    await this.idle(); await fsp.copyFile(this.at('profiles.json'), this.at('backups', `before-restore-${Date.now()}.json`)).catch(() => {});
    await this.unremove(); await this.write('profiles.json', s);
  }

  /* ---------- pictures and clips ---------- */
  find(dir, k) { const f = fs.readdirSync(this.at(dir)).find(n => n.startsWith(this.key(k) + '.')); return f ? this.at(dir, f) : null; }
  keys() { return ['photos', 'videos'].flatMap(d => fs.readdirSync(this.at(d))).map(f => f.split('.')[0]).filter(k => KEY.test(k)); }
  async getPhoto(k) { const f = this.at('photos', this.key(k) + '.jpg'); return fsp.readFile(f).catch(() => null); }
  async putPhoto(k, buf) { if (this.key(k)[0] !== 'u' || buf[0] !== 0xff || buf[1] !== 0xd8) throw new Error('not a jpeg'); await fsp.writeFile(this.at('photos', k + '.jpg'), buf); }
  ext(name) { const e = path.extname(String(name)).slice(1).toLowerCase(); return EXTS.has(e) ? e : null; }
  async copyIn(dir, k, from, name) {
    const e = this.ext(name || from); if (!e) return false; const to = this.at(dir, this.key(k) + '.' + e);
    if (Buffer.isBuffer(from)) await fsp.writeFile(to, from); else await fsp.copyFile(from, to, fs.constants.COPYFILE_FICLONE); return true;
  }
  async remove(k) {
    this.key(k); const now = new Date();
    for (const d of ['photos', 'originals', 'videos']) for (const f of fs.readdirSync(this.at(d))) if (f.startsWith(k + '.')) { const to = this.at('removed', d + '--' + f); await fsp.rename(this.at(d, f), to); await fsp.utimes(to, now, now); }
  }
  async unremove() { for (const f of fs.readdirSync(this.at('removed'))) { const m = /^(photos|originals|videos)--(.+)$/.exec(f); if (m && !fs.existsSync(this.at(m[1], m[2]))) await fsp.rename(this.at('removed', f), this.at(m[1], m[2])); } }
  async sweep() { for (const f of fs.readdirSync(this.at('removed'))) { const p = this.at('removed', f), s = await fsp.stat(p); if (Date.now() - s.mtimeMs > GRACE) await fsp.unlink(p); } }
  // the best copy of a picture or clip, for posting: the file as you added it, or the saved one
  best(id, v) { return (v && this.find('videos', v)) || this.find('originals', id) || this.find('photos', id); }
}
module.exports = { Files, day, KEY };
