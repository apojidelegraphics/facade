// Desktop only: calendar, drafts, saved captions and reminders. A plan is saved inside its profile (p.plan), so it syncs, undoes and backs up with it.
(function () {
const A = window.FacadeApp, D = window.FacadeDesk; if (!A || !D) return;
const K = A.kit, N = D.native, { P, edit, esc, uid, toast, APPS, HLA, POSTS } = K, $ = i => document.getElementById(i);
const SITES = { ig: 'https://www.instagram.com/', tt: 'https://www.tiktok.com/upload', sc: 'https://web.snapchat.com/', x: 'https://x.com/compose/post', yt: 'https://www.youtube.com/upload', fb: 'https://www.facebook.com/' };
const MAX = { x: 280, yt: 100, ig: 2200 }, LEAD = [['0', 'When it’s time'], ['15', '15 minutes before'], ['60', '1 hour before'], ['1440', '1 day before'], ['off', 'No reminder']];
const STAT = { idea: 'Idea', ready: 'Ready', posted: 'Posted' }, PAGES = ['cal', 'board', 'snips', 'item'], MODE = s => PAGES.includes(s) ? 'plan' : /^clip/.test(s) ? 'clips' : 'profile', at = { profile: 'home', plan: 'cal', clips: 'clips' };
const plan = (p = P()) => p.plan || (p.plan = []), S = () => A.state();
const can = o => o.kind === 'story' ? [...HLA, 'sc'] : Object.keys(POSTS).filter(a => a !== 'sc');
const on = o => can(o).filter(a => (o.apps || []).includes(a));
const pad = n => String(n).padStart(2, '0'), dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ms = o => { const t = o.at ? new Date(o.at).getTime() : NaN; return Number.isFinite(t) ? t : null; };
const cap = (o, a) => (o.caps?.[a] || (a === 'yt' && o.title) || o.text || '').trim();
const name = o => o.title || (o.text || '').split('\n')[0].slice(0, 80) || (o.kind === 'story' ? 'Untitled story' : 'Untitled post');
const late = o => o.status !== 'posted' && ms(o) !== null && ms(o) < Date.now();
const when = o => { const t = ms(o); if (t === null) return 'No date'; const d = new Date(t), n = new Date(), y = new Date(n); y.setDate(n.getDate() + 1); const day = dkey(d) === dkey(n) ? 'Today' : dkey(d) === dkey(y) ? 'Tomorrow' : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }); return `${day}, ${clock(d)}`; };
const clock = d => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
let mac = true, cur = null, mon = new Date(new Date().getFullYear(), new Date().getMonth(), 1), back = 'cal';
const sunday = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d; }; let wk = sunday();
const item = () => plan().find(o => o.id === cur), idx = () => plan().findIndex(o => o.id === cur);
const pic = o => { const m = (o.media || [])[0]; return m ? K.th(m) + K.vb(m) : `<span class="none">${o.kind === 'story' ? 'Story' : 'Text'}</span>`; };

/* ---------- making and opening ---------- */
const slotTime = day => { const n = new Date(), t = S().planTime || '18:00'; let d = new Date(`${day}T${t}`); if (dkey(n) === day && d < n) { d = new Date(n.getTime() + 36e5); d.setMinutes(0); if (dkey(d) !== day) d = new Date(`${day}T23:45`); } return `${dkey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const blank = o => ({ id: 'p' + uid(), kind: 'post', status: 'idea', title: '', text: '', note: '', caps: {}, apps: [POSTS[S().app] && S().app !== 'sc' ? S().app : 'ig'], media: [], at: '', lead: '0', hl: '', done: {}, ...o });
function create(o) { const n = blank(o); edit(() => { plan().push(n); }); return n; }
function go(sec) { if (PAGES.includes(K.sec()) && K.sec() !== 'item') back = K.sec(); K.sec(sec); $('dlg').open && A.close(); K.form(); K.draw(); $('edit').scrollTop = 0; }
function open(id) { const i = S().sets.findIndex(p => (p.plan || []).some(o => o.id === id)); if (i < 0) return toast('That post isn’t in your plan anymore.'); if (S().sets[i] !== P()) { K.goto(i); K.save(); } cur = id; K.field(`plan.${idx()}.text`); go('item'); }
async function addTo(o, files) { toast(files.length > 1 ? `Adding ${files.length} files…` : 'Adding…'); const who = P().id, got = []; for (const f of files) { const m = await K.addMedia(f); if (m) got.push(m); } if (!got.length) return toast('That file couldn’t be opened.'); if (P().id !== who) return; edit(() => { const t = plan().find(x => x.id === o.id); if (!t) return; t.media.push(...got.map(m => K.cp(m))); const L = P().photos; for (const m of got) L.push(K.cp(m)); }); toast(got.length < files.length ? `${files.length - got.length} couldn’t be opened. The rest are in.` : got.length > 1 ? `${got.length} added` : 'Added'); }

/* ---------- marking posted puts it on the profile ---------- */
function posted(o, a, yes) {
  const p = P(); o.done ||= {};
  if (yes && !o.done[a]) {
    const M = o.media.map(m => K.cp(m)), t = cap(o, a);
    if (o.kind === 'story' && a !== 'sc') { let id = '1'; for (const m of M.length ? M : [null]) { const s = K.mkS(m, { text: m === M[0] || !m ? t : '' }); p.stories[a].push(s); id = s.sid; if (o.hl.trim()) { const L = A.src(p, a).hl, l = o.hl.trim(); let h = L.find(h => h.label === l); if (!h) L.push(h = { label: l, img: null, s: [] }); h.s.push(s.sid); } } o.done[a] = id; }
    else { const n = K.mk(M[0] || null, { text: t, ...(a === 'x' || a === 'fb' || a === 'yt' ? { date: 'now' } : {}) }); if (M.length > 1) n.more = M.slice(1, K.LIMIT[a]); K.list(a).unshift(n); o.done[a] = n.pid; }
  } else if (!yes && o.done[a]) {
    const id = o.done[a]; delete o.done[a];
    if (o.kind === 'story' && a !== 'sc') p.stories[a] = p.stories[a].filter(s => s.sid !== id); else { const L = K.list(a), i = L.findIndex(q => q.pid === id); if (i >= 0) L.splice(i, 1); }
  }
  const L = on(o); if (L.length && L.every(k => o.done[k])) o.status = 'posted'; else if (o.status === 'posted') o.status = 'ready';
}
function setStatus(o, st) { if (st === 'posted') { if (!on(o).length) return toast('Pick an app first.'); for (const a of on(o)) posted(o, a, true); o.status = 'posted'; toast('Posted. It’s on your profile now.'); } else { if (o.status === 'posted') for (const a of Object.keys(o.done || {})) posted(o, a, false); o.status = st; } }

/* ---------- pages ---------- */
const row = o => `<button class="pic prow pl${late(o) ? ' late' : ''}" data-pl="open:${esc(o.id)}"><span class="mini">${pic(o)}</span><span class="tx">${esc(name(o))}<small>${esc([when(o), on(o).map(a => APPS[a]).join(', ')].filter(Boolean).join(' · '))}</small></span></button>`;
const chip = o => `<button class="chip ${esc(o.status)}${late(o) ? ' late' : ''}" draggable="true" data-pid="${esc(o.id)}" data-pl="open:${esc(o.id)}" title="${esc(name(o))}" aria-label="${esc(`${name(o)}, ${when(o)}, ${STAT[o.status]}`)}"><i>${(o.media || [])[0] ? K.th(o.media[0]) : ''}</i><span>${esc(clock(new Date(ms(o))).replace(/:00|\s/g, ''))}</span></button>`;
function calPage() {
  const L = plan().filter(o => ms(o) !== null).sort((a, b) => ms(a) - ms(b)), by = {}; for (const o of L) (by[o.at.slice(0, 10)] ||= []).push(o);
  const d = new Date(mon); d.setDate(1 - d.getDay()); const today = dkey(new Date()), cells = [], weeks = Math.ceil((mon.getDay() + new Date(mon.getFullYear(), mon.getMonth() + 1, 0).getDate()) / 7);
  for (let i = 0; i < weeks * 7; i++, d.setDate(d.getDate() + 1)) { const k = dkey(d), T = by[k] || [], more = T.length > 3 ? T.length - 2 : 0; cells.push(`<div class="day${d.getMonth() !== mon.getMonth() ? ' out' : ''}${k === today ? ' now' : ''}" data-day="${k}"><button class="dn" data-pl="day:${k}" aria-label="Plan a post on ${esc(d.toLocaleDateString([], { month: 'long', day: 'numeric' }))}"${k === today ? ' aria-current="date"' : ''}>${d.getDate()}</button>${(more ? T.slice(0, 2) : T).map(chip).join('')}${more ? `<button class="chip more" data-pl="list:${k}">+${more} more</button>` : ''}</div>`); }
  const lt = L.filter(late), up = L.filter(o => o.status !== 'posted' && !late(o)).slice(0, 8);
  if (S().calWeek) return weekPage(by, today, L);
  return `<section><h2 class="bar">Calendar</h2><div class="row calh"><h3>${esc(mon.toLocaleDateString([], { month: 'long', year: 'numeric' }))}</h3><div class="row">${seg()}<button data-pl="mon:-1" aria-label="Previous month">‹</button><button data-pl="mon:0">Today</button><button data-pl="mon:1" aria-label="Next month">›</button><button class="go" data-pl="new">New post</button></div></div>
  <div class="cal"><div class="dow">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(x => `<span>${x}</span>`).join('')}</div><div class="days">${cells.join('')}</div></div>
  <p class="hint">Click a day to plan a post. Drag a post to move it, or drop photos from ${mac ? 'Finder' : 'a folder'} onto a day.</p>
  ${lt.length ? `<h3 class="sub">Overdue (${lt.length})</h3><div class="rows">${lt.map(row).join('')}</div>` : ''}
  ${up.length ? `<h3 class="sub">Coming up</h3><div class="rows">${up.map(row).join('')}</div>` : ''}
  <label class="ck"><input type="checkbox" id="pl-show"${S().noPlan ? '' : ' checked'}>Show planned posts on the phone</label><div class="row"><button data-pl="prefs">Reminder settings</button></div></section>`;
}
const seg = () => `<div class="row seg"><button data-pl="view:month" class="${S().calWeek ? '' : 'on'}" aria-pressed="${!S().calWeek}">Month</button><button data-pl="view:week" class="${S().calWeek ? 'on' : ''}" aria-pressed="${!!S().calWeek}">Week</button></div>`;
// a week, with every post and story of the day in order
function weekPage(by, today) {
  const a = new Date(wk), b = new Date(wk); b.setDate(b.getDate() + 6); const f = (d, o) => d.toLocaleDateString([], o), cols = [];
  for (let i = 0; i < 7; i++) { const d = new Date(wk); d.setDate(d.getDate() + i); const k = dkey(d); cols.push(`<div class="day wd${k === today ? ' now' : ''}" data-day="${k}"><button class="dn" data-pl="day:${k}" aria-label="Plan a post on ${esc(f(d, { weekday: 'long', month: 'long', day: 'numeric' }))}">${f(d, { weekday: 'short' })} ${d.getDate()}</button>${(by[k] || []).map(o => `<button class="wc ${esc(o.status)}${late(o) ? ' late' : ''}" draggable="true" data-pid="${esc(o.id)}" data-pl="open:${esc(o.id)}">${(o.media || [])[0] ? `<i class="${o.kind === 'story' ? 'st' : ''}">${K.th(o.media[0])}${K.vb(o.media[0])}</i>` : ''}<b>${esc(clock(new Date(ms(o))))}</b><span>${esc(name(o))}</span><small>${esc((o.kind === 'story' ? 'Story · ' : '') + on(o).map(x => APPS[x]).join(', '))}</small></button>`).join('')}</div>`); }
  return `<section><h2 class="bar">Calendar</h2><div class="row calh"><h3>${esc(f(a, { month: 'short', day: 'numeric' }) + ' to ' + f(b, { month: 'short', day: 'numeric', year: 'numeric' }))}</h3><div class="row">${seg()}<button data-pl="mon:-1" aria-label="Previous week">‹</button><button data-pl="mon:0">Today</button><button data-pl="mon:1" aria-label="Next week">›</button><button class="go" data-pl="new">New post</button></div></div><div class="cal"><div class="days week">${cols.join('')}</div></div><p class="hint">Good for lining up a day of stories: give each one a time and a highlight.</p></section>`;
}
const card = o => `<button class="pic prow pl${late(o) ? ' late' : ''}" draggable="true" data-pid="${esc(o.id)}" data-pl="open:${esc(o.id)}"><span class="mini">${pic(o)}</span><span class="tx">${esc(name(o))}<small>${esc([ms(o) !== null && when(o), on(o).map(a => APPS[a]).join(', ')].filter(Boolean).join(' · '))}</small></span></button>`;
function boardPage() {
  const by = st => plan().filter(o => o.status === st).sort((a, b) => st === 'posted' ? (ms(b) || 0) - (ms(a) || 0) : (ms(a) ?? 9e15) - (ms(b) ?? 9e15));
  return `<section><h2 class="bar">Drafts</h2><form class="row quick" id="pl-idea"><input id="pl-new" aria-label="New idea" placeholder="Write down an idea" autocomplete="off"><button class="go">Add</button></form>
  <div class="board">${Object.entries(STAT).map(([k, n]) => { const L = by(k); return `<div class="col" data-col="${k}"><h3 class="sub">${n} (${L.length})</h3>${L.slice(0, k === 'posted' ? 20 : 200).map(card).join('') || `<p class="hint">${k === 'idea' ? 'Nothing here yet.' : 'Drag a card here.'}</p>`}</div>`; }).join('')}</div></section>`;
}
function snipPage() {
  const L = P().snips || [];
  return `<section><h2 class="bar">Captions</h2><p class="hint">Save captions and hashtags you use a lot, then add them to any planned post.</p><div class="row"><button class="go" data-pl="snew">New caption</button></div>${L.map((s, i) => `<div class="box">${K.F('Name', `snips.${i}.name`, { ph: 'Hashtags for music' })}${K.F('Text', `snips.${i}.text`, { area: 1 })}<div class="row"><button data-pl="scopy:${i}">Copy</button><button data-pl="sdel:${i}">Delete</button></div></div>`).join('')}${L.length ? K.fxRow() : ''}${tagPage()}</section>`;
}
/* hashtag sets, each for one app or for all of them */
const tags = () => P().tags ||= [], clean = s => [...new Set(String(s).split(/[\s,]+/).map(w => w.replace(/^#*/, '')).filter(Boolean))].map(w => '#' + w);
function tagPage() { const L = tags(); return `<h3 class="sub">Hashtag sets</h3><p class="hint">Make a set for each app. A planned post can take all of it, or a few picked at random so your posts don’t all match.</p><div class="row"><button class="go" data-pl="tnew">New hashtag set</button></div>${L.map((s, i) => { const n = clean(s.text).length; return `<div class="box"><div class="tbl">${K.F('Name', `tags.${i}.name`, { ph: 'Night photos' })}${K.F('For', `tags.${i}.app`, { opts: [['', 'Every app'], ...Object.entries(APPS)] })}${K.F('Use', `tags.${i}.take`, { opts: [['0', 'All of them'], ...[1, 2, 3, 5, 8, 10, 15].map(q => [String(q), `${q} at random`])] })}</div>${K.F('Hashtags', `tags.${i}.text`, { area: 1, ph: 'film nightdrive porchlight' })}<p class="hint"><span data-tn="${i}">${n} hashtag${n === 1 ? '' : 's'}</span>. Spaces or commas both work, and you don’t need to type the #.</p><div class="row"><button data-pl="tcopy:${i}"${n ? '' : ' disabled'}>Copy</button><button data-pl="tdel:${i}">Delete</button></div></div>`; }).join('')}`; }
const takeTags = s => { const L = clean(s.text), n = +s.take || 0; if (!n || n >= L.length) return L.join(' '); for (let i = L.length; i--;) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L.slice(0, n).join(' '); };
const count = (o, a) => { const n = [...cap(o, a)].length, m = MAX[a]; return m ? `<span class="cn${n > m ? ' over' : ''}" data-cn="${a}">${APPS[a]} ${n}/${m}</span>` : ''; };
const tagRow = L => { const T = tags().map((s, j) => [s, j]).filter(([s]) => s.text.trim()), U = L.filter(a => T.some(([s]) => !s.app || s.app === a)); return U.length ? `<div class="row">${U.map(a => `<select class="btn" data-tags="${a}" aria-label="Add hashtags for ${APPS[a]}"><option value="">${APPS[a]} hashtags…</option>${T.filter(([s]) => !s.app || s.app === a).map(([s, j]) => `<option value="${j}">${esc(s.name || s.text.slice(0, 24))}</option>`).join('')}</select>`).join('')}</div>` : ''; };
function itemPage() {
  const o = item(), i = idx(); if (!o) { K.sec('cal'); return calPage(); }
  const q = 'plan.' + i, L = on(o), sn = P().snips || [], few = L.filter(a => o.kind === 'post' && o.media.length > K.LIMIT[a]), txt = L.length && L.every(a => a === 'x' || a === 'fb');
  return `<section><h2 class="bar">Planned ${o.kind}</h2><div class="row" style="justify-content:space-between"><button data-pl="back">Back</button><div class="row seg">${Object.entries(STAT).map(([k, n]) => `<button data-pl="stat:${k}" class="${o.status === k ? 'on' : ''}" aria-pressed="${o.status === k}">${n}</button>`).join('')}</div></div>
  ${late(o) ? `<p class="due">This was due ${esc(when(o))}.</p>` : ''}
  <div class="row"><button data-pl="kind:post" class="${o.kind === 'post' ? 'on' : ''}" aria-pressed="${o.kind === 'post'}">Post</button><button data-pl="kind:story" class="${o.kind === 'story' ? 'on' : ''}" aria-pressed="${o.kind === 'story'}">Story</button></div>
  <h3 class="sub">Apps</h3><div class="row">${can(o).map(a => `<button data-pl="app:${a}" class="${L.includes(a) ? 'on' : ''}" aria-pressed="${L.includes(a)}">${APPS[a]}</button>`).join('')}</div>
  <h3 class="sub">Photos and videos</h3>${o.media.length ? `<div class="pics${o.kind === 'story' ? ' tall' : ''}">${o.media.map((m, j) => `<div class="pm"><div class="pic">${K.th(m)}${K.vb(m)}</div><div class="row"><button data-pl="mv:${j}:-1" aria-label="Move ${j + 1} earlier"${j ? '' : ' disabled'}>‹</button><button data-pl="rm:${j}" aria-label="Remove ${j + 1}">✕</button><button data-pl="mv:${j}:1" aria-label="Move ${j + 1} later"${j < o.media.length - 1 ? '' : ' disabled'}>›</button></div></div>`).join('')}</div>` : ''}
  <div class="row"><label class="up alt">Upload<input type="file" id="pl-up" accept="image/*,video/*,.heic,.heif" multiple aria-label="Upload photos or videos"></label>${P().photos.length ? '<button data-pl="pick">From my photos</button>' : ''}${o.media.length ? '<button data-pl="files">Save files to post</button><button data-pl="toclip">Edit as a clip</button>' : ''}</div>
  ${few.length ? `<p class="hint">${few.map(a => a === 'yt' ? 'YouTube uses the first one.' : `${APPS[a]} uses the first ${K.LIMIT[a]}.`).join(' ')}</p>` : ''}${!o.media.length && L.length && !txt ? '<p class="hint">Add a photo or video before you post it.</p>' : ''}
  <div class="tbl"><h3 class="sub">When</h3>${K.F('Date and time', q + '.at', { type: 'datetime-local' })}${K.F('Reminder', q + '.lead', { opts: LEAD })}${o.kind === 'story' ? K.F('Save to highlight', q + '.hl', { ph: 'Leave empty for none' }) : ''}</div>
  <h3 class="sub">Words</h3>${o.kind === 'post' ? K.F(L.includes('yt') ? 'Title (YouTube uses this)' : 'Title, just for you', q + '.title') : K.F('Title, just for you', q + '.title')}${K.F(o.kind === 'story' ? 'Text on it' : 'Caption', q + '.text', { area: 1 })}<p class="hint cns">${L.map(a => count(o, a)).join('')}</p>
  ${sn.length ? `<div class="row"><select class="btn" id="pl-snip" aria-label="Add a saved caption"><option value="">Add a saved caption…</option>${sn.map((s, j) => `<option value="${j}">${esc(s.name || s.text.slice(0, 30) || 'Untitled')}</option>`).join('')}</select></div>` : ''}${tagRow(L)}${K.fxRow()}
  ${L.length > 1 ? `<details${L.some(a => o.caps?.[a]) ? ' open' : ''}><summary>Different words for one app</summary>${L.map(a => K.F(APPS[a], `${q}.caps.${a}`, { area: 1, ph: 'Same as above' })).join('')}</details>` : ''}
  ${K.F('Notes for yourself', q + '.note', { area: 1 })}
  <h3 class="sub">Post it</h3>${L.length ? `<p class="hint">Facade can’t post for you. Copy the words, save the files, post it in the app, then check it off. It lands on your profile here.</p>${L.map(a => `<div class="box go1"><label class="ck"><input type="checkbox" data-done="${a}"${o.done?.[a] ? ' checked' : ''}>Posted on ${APPS[a]}</label><div class="row"><button data-pl="copy:${a}"${cap(o, a) ? '' : ' disabled'}>Copy words</button><button data-pl="site:${a}">Open ${APPS[a]}</button></div></div>`).join('')}` : '<p class="hint">Pick an app above.</p>'}
  <div class="row"><button data-pl="dup">Duplicate</button><button data-pl="del">Delete</button></div></section>`;
}

/* ---------- the phone shows the profile with planned posts on it ---------- */
function planned(p, a, sec) {
  if (!PAGES.includes(sec) || S().noPlan || !p.plan?.length) return null;
  const now = sec === 'item' && p === P() ? cur : null, kind = a === 'sc' ? 'story' : 'post';
  return p.plan.filter(o => o.kind === kind && (o.apps || []).includes(a) && !o.done?.[a] && o.status !== 'posted' && (ms(o) !== null || o.id === now)).sort((x, y) => (ms(y) ?? 9e15) - (ms(x) ?? 9e15))
    .map(o => { const M = o.media || []; return { ...K.mk(M[0] || null), pid: 'pl-' + o.id, text: cap(o, a), date: a === 'x' || a === 'fb' || a === 'yt' ? 'now' : '', ...(M.length > 1 ? { more: M.slice(1, K.LIMIT[a]) } : {}) }; });
}

/* ---------- clicks ---------- */
const DO = {
  open: v => open(v), back: () => go(back), new: () => { open(create().id); setTimeout(() => $(`f-plan-${idx()}-text`)?.focus(), 60); },
  day: v => open(create({ at: slotTime(v), status: 'ready' }).id),
  list: v => { const L = plan().filter(o => o.at?.startsWith(v)).sort((a, b) => ms(a) - ms(b)); A.open(new Date(v + 'T12:00').toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }), `<div class="rows">${L.map(row).join('')}</div>`); },
  view: v => { S().calWeek = v === 'week'; K.save(); K.form(); },
  mon: v => { if (S().calWeek) { if (+v) wk.setDate(wk.getDate() + 7 * +v); else wk = sunday(); return K.form(); } mon = +v ? new Date(mon.getFullYear(), mon.getMonth() + +v, 1) : new Date(new Date().getFullYear(), new Date().getMonth(), 1); K.form(); },
  stat: v => edit(() => setStatus(item(), v)),
  kind: v => edit(() => { const o = item(); if (o.kind === v) return; for (const a of Object.keys(o.done || {})) posted(o, a, false); o.kind = v; if (o.status === 'posted') o.status = 'ready'; if (!on(o).length) o.apps.push('ig'); }),
  app: v => { edit(() => { const o = item(), i = o.apps.indexOf(v); if (i < 0) o.apps.push(v); else { if (o.done?.[v]) posted(o, v, false); o.apps.splice(i, 1); } }); if (item().apps.includes(v) && S().app !== v) { S().app = v; K.all(); } },
  mv: v => { const [j, d] = v.split(':').map(Number); edit(() => K.move(item().media, j, d)); }, rm: v => edit(() => item().media.splice(+v, 1)),
  pick: () => K.pickMany('Add to this post', 35, m => item().media.push(...m)),
  files: async () => { const o = item(), n = await N.saveMedia(name(o), o.media.map(m => ({ id: m.id, v: m.v })), on(o).map(a => cap(o, a) && `${APPS[a]}\n${cap(o, a)}`).filter(Boolean).join('\n\n')); toast(n < o.media.length ? `${n} saved to Downloads. ${o.media.length - n} are on your other device.` : 'Saved to Downloads, with the words in a text file'); },
  copy: async v => { await N.copyText(cap(item(), v)); toast(`Copied for ${APPS[v]}`); }, site: v => N.open(SITES[v]),
  toclip: () => window.FacadeClips.from(item()),
  dup: () => { const n = structuredClone(item()); n.id = 'p' + uid(); n.done = {}; n.status = 'idea'; n.at = ''; edit(() => plan().push(n)); open(n.id); toast('Copied. You’re editing the copy.'); },
  del: () => { edit(() => { plan().splice(idx(), 1); cur = null; K.sec(back); }); toast('Deleted. Undo brings it back.'); },
  snew: () => { edit(() => { (P().snips ||= []).unshift({ id: 's' + uid(), name: '', text: '' }); }); $('f-snips-0-name')?.focus(); }, scopy: async v => { await N.copyText(P().snips[+v].text); toast('Copied'); }, sdel: v => { edit(() => P().snips.splice(+v, 1)); toast('Deleted. Undo brings it back.'); },
  tnew: () => { edit(() => { tags().unshift({ id: 't' + uid(), name: '', app: '', take: '0', text: '' }); }); $('f-tags-0-name')?.focus(); }, tcopy: async v => { await N.copyText(takeTags(tags()[+v])); toast('Copied'); }, tdel: v => { edit(() => tags().splice(+v, 1)); toast('Deleted. Undo brings it back.'); },
  showpics: () => N.showPics(),
  prefs: async () => { const { prefs } = await N.info(); A.open('Reminder settings', `<div><label class="ck"><input type="checkbox" data-pref="stay"${prefs.stay ? ' checked' : ''}>Keep running when I close the window</label><p class="hint">Reminders only work while Facade is running. It waits in the ${mac ? 'menu bar' : 'corner near the clock'} when something is planned.</p><label class="ck"><input type="checkbox" data-pref="login"${prefs.login ? ' checked' : ''}>Open when I sign in to this computer</label></div>`); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-pl]'); if (b) { const v = b.dataset.pl, i = v.indexOf(':'); return DO[i < 0 ? v : v.slice(0, i)](v.slice(i + 1)); } const d = e.target.closest('.day'); if (d && e.target === d) DO.day(d.dataset.day); });
document.addEventListener('submit', e => { if (e.target.id !== 'pl-idea') return; e.preventDefault(); const t = $('pl-new').value.trim(); if (!t) return; create({ title: t }); $('pl-new')?.focus(); });
document.addEventListener('change', e => { const t = e.target;
  if (t.id === 'tray-add') { const f = [...t.files]; if (f.length) K.intake(f, 'photos'); } else if (t.id === 'ps-copy') { N.pref('copies', t.checked).then(async () => { kept = await N.copies(); K.form(); }); } else if (t.id === 'ps-cloud') { if (!window.FacadeCloud?.set(t.checked)) t.checked = false; else setTimeout(() => K.form(), 300); }
  else if (t.id === 'pl-show') { S().noPlan = !t.checked; K.save(); K.draw(); } else if (t.id === 'pl-up') { const f = [...t.files]; if (f.length) addTo(item(), f); }
  else if (t.id === 'pl-snip' && t.value) { const s = P().snips[+t.value]; edit(() => { const o = item(); o.text = (o.text ? o.text.trimEnd() + '\n\n' : '') + s.text; }); }
  else if (t.dataset.tags && t.value) { const a = t.dataset.tags, s = takeTags(tags()[+t.value]); edit(() => { const o = item(); if (on(o).length > 1) { o.caps ||= {}; o.caps[a] = `${(o.caps[a] || o.text || '').trimEnd()}\n\n${s}`.trim(); } else o.text = `${(o.text || '').trimEnd()}\n\n${s}`.trim(); }); toast(`Added for ${APPS[a]}`); }
  else if (t.dataset.done) edit(() => posted(item(), t.dataset.done, t.checked)); else if (t.dataset.pref) N.pref(t.dataset.pref, t.checked);
  else if (/-at$/.test(t.id) && K.sec() === 'item') { const o = item(); if (o?.at) S().planTime = o.at.slice(11, 16); K.save(); K.form(); K.draw(); } });
document.addEventListener('input', e => { const m = /^tags\.(\d+)\.text$/.exec(e.target.dataset?.b || ''); if (m) { const n = clean(e.target.value).length, s = document.querySelector(`[data-tn="${m[1]}"]`), b = document.querySelector(`[data-pl="tcopy:${m[1]}"]`); if (s) s.textContent = `${n} hashtag${n === 1 ? '' : 's'}`; if (b) b.disabled = !n; } });
document.addEventListener('input', e => { if (K.sec() !== 'item' || !e.target.dataset?.b?.startsWith('plan.')) return; const o = item(); if (o) document.querySelector('.cns').innerHTML = on(o).map(a => count(o, a)).join(''); });

/* ---------- dragging ---------- */
const F = $('form'); let drag = null; const spot = e => e.target.closest?.('.day,.col'), clear = () => document.querySelectorAll('.aim').forEach(x => x.classList.remove('aim'));
F.addEventListener('dragstart', e => { const c = e.target.closest?.('[data-pid]'); if (!c) return; drag = c.dataset.pid; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); });
F.addEventListener('dragend', () => { drag = null; clear(); });
F.addEventListener('dragover', e => { const f = e.dataTransfer.types.includes('Files'), t = spot(e); if (!drag && !(f && (t?.dataset.day || K.sec() === 'item'))) return; e.preventDefault(); clear(); t?.classList.add('aim'); });
F.addEventListener('dragleave', e => { if (!F.contains(e.relatedTarget)) clear(); });
F.addEventListener('drop', e => { const t = spot(e), files = [...e.dataTransfer.files]; clear();
  if (drag) { e.preventDefault(); e.stopPropagation(); const id = drag; drag = null; if (!t) return; edit(() => { const o = plan().find(x => x.id === id); if (t.dataset.day) o.at = o.at ? t.dataset.day + o.at.slice(10) : slotTime(t.dataset.day); else setStatus(o, t.dataset.col); }); return; }
  if (!files.length) return; if (t?.dataset.day) { e.preventDefault(); e.stopPropagation(); const n = create({ at: slotTime(t.dataset.day), status: 'ready' }); open(n.id); addTo(n, files); } else if (K.sec() === 'item' && item()) { e.preventDefault(); e.stopPropagation(); addTo(item(), files); } });

/* ---------- menus, reminders, start ---------- */
K.ACT.every = async () => { A.close(); toast('Saving every app…'); const out = []; for (const [a, n] of Object.entries(APPS)) { const c = K.shot(P(), a, true); const b = await new Promise(r => c.toBlob(r, 'image/png')); out.push({ name: n + '.png', data: new Uint8Array(await b.arrayBuffer()) }); } await N.saveAll(`Facade ${P().label || 'profile'}`, out); toast('Saved to Downloads'); };
const typing = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '') && !/checkbox|file|color/.test(document.activeElement.type);
const MENU = { undo: () => typing() ? N.textUndo(false) : K.undo(), redo: () => typing() ? N.textUndo(true) : K.redo(), newplan: () => DO.new(), copypic: async () => { await D.copyPic(K.shot(P(), S().app, false)); toast('Picture copied'); }, profile: () => go('profile'), cal: () => go('cal'), board: () => go('board'), snips: () => go('snips'), clips: () => go('clips'), type: () => go('type'), newclip: () => window.FacadeClips.create(), float: () => float(!floating), floatOff: () => { floating = false; K.form(); }, fullOn: () => document.documentElement.classList.add('full'), fullOff: () => document.documentElement.classList.remove('full') };
// the floating phone is its own small copy of the app that you can click through. It follows what you save
let floating = false; async function float(on) { floating = on; if (on) await K.flush(); await N.float(on); K.form(); }
/* ---------- photo tray, always in reach ---------- */
let trayK = ''; function tray() { const L = P().photos, k = L.map(m => m.id).join() + K.sec() + document.querySelectorAll('#form .pic.sel').length; if (k === trayK && $('trayg')) return; trayK = k; const y = $('trayg')?.scrollTop || 0; $('tray').innerHTML = `<h3>Photos (${L.length})</h3>${L.length ? '' : '<p>Add photos, then drag them onto the phone.</p>'}<div id="trayg"><label class="up add">${K.svg('plus')}<span>Add</span><input type="file" id="tray-add" accept="image/*,video/*,.heic,.heif" multiple aria-label="Add photos"></label>${L.map((m, i) => `<button class="pic" data-i="${i}" data-grid="lib" aria-label="Photo ${i + 1}">${K.th(m)}${K.vb(m)}</button>`).join('')}</div>`; $('trayg').scrollTop = y; }
/* ---------- where pictures are kept ---------- */
let kept = { copies: true, copied: 0 }; async function pics() {
  const sec = document.querySelector('#form section'); if (!sec) return; const C = window.FacadeCloud, on = !!C?.on();
  sec.insertAdjacentHTML('beforeend', `<h3 class="sub">Where your pictures are saved</h3><div class="pset"><label class="ck"><input type="checkbox" checked disabled>In Facade, on this computer</label><p class="hint">Always on, at full size.</p><label class="ck"><input type="checkbox" id="ps-copy"${kept.copies ? ' checked' : ''}>Also a copy in my Pictures folder</label><p class="hint" id="ps-n">${kept.copies ? `${kept.copied} in Pictures › Facade.` : 'Off. Copies you already have stay there.'}</p><label class="ck"><input type="checkbox" id="ps-cloud"${on ? ' checked' : ''}>Also in my Nexus cloud</label><p class="hint">${esc(C?.note() || 'Sign in to use this.')}</p></div><div class="row"><button data-pl="showpics">Open the Pictures copy</button></div>`);
}
/* ---------- workspaces ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b && b.tagName === 'BUTTON') go(at[b.dataset.mode]); if (e.target.closest('[data-float]')) float(!floating); });
let barC = ''; function after(sec) {
  const m = MODE(sec), R = document.documentElement; R.dataset.mode = m; R.dataset.sec = sec; if (sec !== 'item' && sec !== 'clip') at[m] = sec; for (const b of document.querySelectorAll('#modes button')) { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); }
  $('quick').insertAdjacentHTML('beforeend', `<button data-float class="${floating ? 'on' : ''}" aria-pressed="${floating}">Float</button>`); 
  tray(); if (sec === 'home') pics(); window.FacadeExtras?.after(sec);
  const y = !R.classList.contains('steel'), c = getComputedStyle(document.documentElement).getPropertyValue(y ? '--bar' : '--barc').trim(); if (c + y !== barC) { barC = c + y; N.bar(c, y ? 'dark' : ''); } window.FacadeClips?.after(sec);
}
N.on('do', k => (MENU[k] || K.ACT[k])?.()); N.on('item', id => open(id));
let ct = 0; const copies = async () => { const k = await N.copies(); if (k.copied !== kept.copied) { kept = k; if ($('ps-n') && kept.copies) $('ps-n').textContent = `${kept.copied} in Pictures › Facade.`; } };
let last = ''; D.saved = () => { clearTimeout(ct); ct = setTimeout(copies, 1500); const seen = new Set(), L = []; for (const p of S().sets) for (const o of p.plan || []) { const t = ms(o); if (t === null || o.status === 'posted' || o.lead === 'off' || seen.has(o.id)) continue; seen.add(o.id); L.push({ id: o.id, profile: p.label || '', at: t - (+o.lead || 0) * 6e4, post: t, title: name(o), apps: on(o).map(a => APPS[a]).join(', ') }); } const j = JSON.stringify(L); if (j !== last) { last = j; N.reminders(L); } };
// fill in anything a synced or older plan is missing
const tidy = () => { for (const p of S().sets) for (const o of p.plan || []) { const b = blank({ id: o.id }); for (const k in b) if (o[k] === undefined || o[k] === null) o[k] = k === 'apps' ? [] : b[k]; if (!STAT[o.status]) o.status = 'idea'; if (!Array.isArray(o.media)) o.media = []; o.media = o.media.filter(m => m?.id); if (!Array.isArray(o.apps)) o.apps = []; } };
const safely = f => () => { tidy(); return f(); };
window.FacadePlanner = { create, open, go, blank };
A.ready.then(async () => { const i = await N.info(); mac = i.mac; kept.copies = i.prefs.copies; tidy(); A.kit.ext({ nav: [['cal', 'Calendar', 'cal'], ['board', 'Drafts', 'board'], ['snips', 'Captions', 'quote'], ['clips', 'Clips', 'image']], after, pages: { ...window.FacadeClips.pages, cal: safely(calPage), board: safely(boardPage), snips: safely(snipPage), item: safely(itemPage) }, planned, open }); D.saved(); window.FacadeExtras.start(); if (i.recovered) toast(`Your saved file was damaged, so Facade opened the copy from ${i.recovered.slice(0, 10)}.`); N.up(); setInterval(() => { if (['cal', 'board'].includes(K.sec()) && !typing() && !drag) K.form(); }, 6e4); });
})();
