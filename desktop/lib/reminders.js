// Post reminders. The page sends the whole list each time something changes; this keeps it on disk and watches the clock.
const fs = require('fs');
const LATE = 24 * 36e5;
class Reminders {
  constructor(file, fire) { this.file = file; this.fire = fire; this.list = []; this.done = {}; try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); this.list = j.list || []; this.done = j.done || {}; } catch {} }
  set(list) {
    const seen = new Set(); this.list = (Array.isArray(list) ? list : []).filter(r => r && typeof r.id === 'string' && Number.isFinite(r.at) && Number.isFinite(r.post) && !seen.has(r.id) && seen.add(r.id)).slice(0, 2000)
      .map(r => ({ id: r.id.slice(0, 40), profile: String(r.profile || '').slice(0, 60), at: r.at, post: r.post, title: String(r.title || '').slice(0, 120), apps: String(r.apps || '').slice(0, 120) }));
    for (const k of Object.keys(this.done)) if (!this.list.some(r => r.id + '@' + r.at === k)) delete this.done[k];
    this.save();
  }
  save() { try { fs.writeFileSync(this.file, JSON.stringify({ list: this.list, done: this.done })); } catch {} }
  next(n = 5) { const t = Date.now(); return this.list.filter(r => r.post > t).sort((a, b) => a.post - b.post).slice(0, n); }
  waiting() { const t = Date.now(); return this.list.some(r => r.at > t); }
  check(now = Date.now()) {
    const due = this.list.filter(r => r.at <= now && !this.done[r.id + '@' + r.at]); if (!due.length) return;
    for (const r of due) this.done[r.id + '@' + r.at] = 1; this.save();
    // anything from the last day still gets a reminder, even if Facade was closed or the computer was asleep
    const ok = due.filter(r => now - r.at < LATE); if (ok.length > 3) this.fire(null, ok); else for (const r of ok) this.fire(r);
  }
  start() { this.check(); this.timer = setInterval(() => this.check(), 15e3); }
}
module.exports = { Reminders };
