// Facade for desktop. Shows the same app as the website from files inside this app, saves to real files, and reminds you to post.
const { app, BrowserWindow, Menu, Tray, Notification, ipcMain, protocol, net, shell, dialog, clipboard, nativeImage, safeStorage, session, powerMonitor, systemPreferences } = require('electron');
const fs = require('fs'), fsp = fs.promises, path = require('path');
const { Files } = require('./lib/files'), { Reminders } = require('./lib/reminders'), { Speech } = require('./lib/speech'), { Watch } = require('./lib/watch');
const MAC = process.platform === 'darwin', ORIGIN = 'facade://app', HOME = ORIGIN + '/app/index.html', SITE = 'https://apojidelegraphics.github.io/facade/', REPO = 'apojidelegraphics/facade';
const TEST = !app.isPackaged && process.env.FACADE_TEST_DIR;
if (TEST) { app.setPath('userData', TEST); app.commandLine.appendSwitch('use-fake-device-for-media-stream'); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); }
protocol.registerSchemesAsPrivileged([{ scheme: 'facade', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
let win, floatWin, tray, files, rem, speech, watch, quitting = false, prefs = {}, tellTray = false;

/* ---------- settings ---------- */
const prefFile = () => path.join(app.getPath('userData'), 'settings.json');
const savePrefs = () => { try { fs.writeFileSync(prefFile(), JSON.stringify(prefs)); } catch {} };
const loadPrefs = () => { prefs = { stay: true, login: false, copies: true }; try { Object.assign(prefs, JSON.parse(fs.readFileSync(prefFile(), 'utf8'))); } catch {} };
function setPref(k, v) {
  if (!['stay', 'login', 'copies'].includes(k)) return prefs; prefs[k] = !!v;
  if (k === 'login' && app.isPackaged) app.setLoginItemSettings({ openAtLogin: prefs.login, args: ['--hidden'] });
  savePrefs(); menus(); return prefs;
}

/* ---------- serving the app's own files ---------- */
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', woff2: 'font/woff2', txt: 'text/plain', mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/mp4', webm: 'video/webm', mjs: 'text/javascript; charset=utf-8', wasm: 'application/wasm', json: 'application/json', onnx: 'application/octet-stream', jpeg: 'image/jpeg', gif: 'image/gif', avif: 'image/avif', mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', flac: 'audio/flac' };
const SB = 'https://yzbnxpkuhlxsuwzbjifx.supabase.co';
const CSP = `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: ${SB}; media-src 'self' blob:; connect-src 'self' data: blob: ${SB} ${SB.replace('https', 'wss')}; base-uri 'none'; form-action 'none'; frame-src 'none'`;
const typeOf = f => TYPES[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream';
async function serve(req) {
  const u = new URL(req.url), p = decodeURIComponent(u.pathname);
  const ph = /^\/photo\/(u[a-z0-9]{4,40})$/.exec(p); if (ph) { const b = await files.getPhoto(ph[1]); return new Response(b || '', { status: b ? 200 : 404, headers: { 'content-type': 'image/jpeg' } }); }
  const m = /^\/media\/([uv][a-z0-9]{4,40})$/.exec(p);
  if (m) {
    const f = m[1][0] === 'u' ? files.best(m[1]) : files.find('videos', m[1]); if (!f) return new Response('', { status: 404 });
    const size = (await fsp.stat(f)).size, r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''), a = r ? +r[1] : 0, b = r && r[2] ? Math.min(+r[2], size - 1) : size - 1;
    if (a >= size) return new Response('', { status: 416, headers: { 'content-range': `bytes */${size}` } });
    const { Readable } = require('stream');
    return new Response(Readable.toWeb(fs.createReadStream(f, { start: a, end: b })), { status: r ? 206 : 200, headers: { 'content-type': typeOf(f), 'content-length': String(b - a + 1), 'accept-ranges': 'bytes', ...(r ? { 'content-range': `bytes ${a}-${b}/${size}` } : {}) } });
  }
  const md = /^\/models\/speech\/(.+)$/.exec(p); if (md) { const f = speech.file(md[1]); try { const n = (await fsp.stat(f)).size; return new Response(require('stream').Readable.toWeb(fs.createReadStream(f)), { headers: { 'content-type': typeOf(f), 'content-length': String(n) } }); } catch { return new Response('', { status: 404 }); } }
  const wt = /^\/watched\/([0-9a-f]{18})$/.exec(p); if (wt) { const f = watch.path(wt[1]); try { const n = (await fsp.stat(f)).size; return new Response(require('stream').Readable.toWeb(fs.createReadStream(f)), { headers: { 'content-type': typeOf(f), 'content-length': String(n) } }); } catch { return new Response('', { status: 404 }); } }
  const root = path.join(__dirname, 'web'), f = path.normalize(path.join(root, p));
  if (u.host !== 'app' || !f.startsWith(root + path.sep)) return new Response('', { status: 403 });
  try { return new Response(await fsp.readFile(f), { headers: { 'content-type': typeOf(f), 'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' } }); } catch { return new Response('', { status: 404 }); }
}

/* ---------- window ---------- */
const OPEN = /^https:\/\/((www\.)?(instagram|tiktok|facebook|youtube)\.com|x\.com|web\.snapchat\.com|apojidelegraphics\.github\.io|github\.com\/apojidelegraphics)(\/|$)/;
const openUrl = u => { if (OPEN.test(String(u))) shell.openExternal(u); };
function makeWindow(show = true) {
  let b = {}; try { b = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'window.json'), 'utf8')); const { screen } = require('electron'), d = screen.getDisplayMatching(b).workArea; if (b.x > d.x + d.width - 80 || b.y > d.y + d.height - 80 || b.x + b.width < d.x + 80 || b.y < d.y - 20) b = { width: b.width, height: b.height }; } catch {}
  win = new BrowserWindow({ width: 1480, height: 940, ...b, minWidth: 1040, minHeight: 640, show: false, title: 'Facade', backgroundColor: '#3b4a6e', titleBarStyle: 'hidden', ...(MAC ? { trafficLightPosition: { x: 18, y: 19 } } : { titleBarOverlay: { color: '#3b4a6e', symbolColor: '#ffffff', height: 51 } }), icon: path.join(__dirname, 'assets/icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: true } });
  if (b.max) win.maximize();
  win.once('ready-to-show', () => { if (show) win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => { openUrl(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(HOME)) { e.preventDefault(); openUrl(url); } });
  win.webContents.on('context-menu', (_e, p) => { if (!p.isEditable && !p.selectionText) return; const m = p.dictionarySuggestions.slice(0, 4).map(w => ({ label: w, click: () => win.webContents.replaceMisspelling(w) })); if (m.length) m.push({ type: 'separator' }); Menu.buildFromTemplate([...m, ...(p.isEditable ? [{ role: 'cut' }] : []), { role: 'copy' }, ...(p.isEditable ? [{ role: 'paste' }, { role: 'selectAll' }] : [])]).popup({ window: win }); });
  const full = v => pageUp && win.webContents.send('do', v ? 'fullOn' : 'fullOff'); win.on('enter-full-screen', () => full(true)); win.on('leave-full-screen', () => full(false));
  let ok = false;
  win.on('close', async e => {
    if (ok) return; e.preventDefault();
    try { fs.writeFileSync(path.join(app.getPath('userData'), 'window.json'), JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })); } catch {}
    await flush();
    if (!quitting && prefs.stay && rem.waiting()) { win.hide(); if (!MAC && !tellTray) { tellTray = true; note('Facade is still running', 'So your post reminders work. Quit it from the icon near the clock.'); } return; }
    ok = true; if (win && !win.isDestroyed()) win.close(); if (quitting || !MAC) app.quit();
  });
  win.on('closed', () => { win = null; pageUp = false; if (floatWin) floatWin.destroy(); });
  win.loadURL(HOME);
}
async function flush() { if (!win || win.isDestroyed()) return; try { await Promise.race([win.webContents.executeJavaScript('window.FacadeApp&&FacadeApp.kit.flush().then(()=>1)'), new Promise(r => setTimeout(r, 4000))]); } catch {} await files.idle(); }
function front() { if (!win) makeWindow(); else { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } }
let pageUp = false, waiting = [];
function send(...a) { front(); if (pageUp) win.webContents.send(...a); else waiting.push(a); }

/* ---------- reminders ---------- */
const when = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const notes = new Set();
function note(title, body, click) { if (TEST) { (global.notes ||= []).push({ title, body }); if (click) global.lastClick = click; return; } if (!Notification.isSupported()) return; const n = new Notification({ title, body, icon: MAC ? undefined : path.join(__dirname, 'assets/icon.png') }); notes.add(n); n.on('click', () => { notes.delete(n); (click || front)(); }); n.on('close', () => notes.delete(n)); n.show(); }
function fire(r, many) {
  if (many) return note(`${many.length} posts were due`, 'Open Facade to see them.', () => send('do', 'cal'));
  const late = Date.now() - r.post > 5 * 6e4, soon = r.post - Date.now() > 6e4;
  note(late ? `This was due at ${when(r.post)}` : soon ? `Coming up at ${when(r.post)}` : 'Time to post', [r.title, r.apps].filter(Boolean).join('\n'), () => send('item', r.id));
}

/* ---------- menus ---------- */
function menus() {
  const cmd = (label, k, accelerator) => ({ label, accelerator, click: () => send('do', k) });
  const own = [{ label: 'Keep running for reminders', type: 'checkbox', checked: prefs.stay, click: i => setPref('stay', i.checked) }, { label: 'Open when I sign in to this computer', type: 'checkbox', checked: prefs.login, click: i => setPref('login', i.checked) }];
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(MAC ? [{ label: 'Facade', submenu: [{ role: 'about' }, { label: 'Check for updates…', click: () => updates(true) }, { type: 'separator' }, ...own, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }, { role: 'quit' }] }] : []),
    { label: 'File', submenu: [cmd('New planned post', 'newplan', 'CmdOrCtrl+N'), cmd('New clip', 'newclip', 'CmdOrCtrl+Alt+N'), cmd('New profile', 'new', 'CmdOrCtrl+Shift+N'), { type: 'separator' }, cmd('Save picture…', 'save', 'CmdOrCtrl+S'), cmd('Copy picture', 'copypic', 'CmdOrCtrl+Shift+C'), cmd('Save every app’s picture…', 'every', 'CmdOrCtrl+Shift+S'), cmd('Compare', 'cmp', 'CmdOrCtrl+Shift+D'), { type: 'separator' }, cmd('Save backup file…', 'backup'), { label: 'Go back to a daily backup…', click: restore }, { label: MAC ? 'Show my files in Finder' : 'Show my files', click: () => shell.openPath(files.dir) }, { type: 'separator' }, MAC ? { role: 'close' } : { role: 'quit' }] },
    { label: 'Edit', submenu: [cmd('Undo', 'undo', 'CmdOrCtrl+Z'), cmd('Redo', 'redo', 'CmdOrCtrl+Shift+Z'), { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] },
    { label: 'View', submenu: [cmd('Profile', 'profile', 'CmdOrCtrl+1'), cmd('Calendar', 'cal', 'CmdOrCtrl+2'), cmd('Drafts', 'board', 'CmdOrCtrl+3'), cmd('Captions', 'snips', 'CmdOrCtrl+4'), cmd('Clips', 'clips', 'CmdOrCtrl+5'), cmd('Fonts', 'type', 'CmdOrCtrl+6'), { type: 'separator' }, cmd('Float the phone on top', 'float', 'CmdOrCtrl+Shift+F'), { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }, ...(app.isPackaged ? [] : [{ role: 'toggleDevTools' }])] },
    ...(MAC ? [{ role: 'windowMenu' }] : [{ label: 'Settings', submenu: own }]),
    { label: 'Help', submenu: [{ label: 'Facade website', click: () => openUrl(SITE) }, ...(MAC ? [] : [{ label: 'Check for updates…', click: () => updates(true) }, { label: `Facade ${app.getVersion()}`, enabled: false }])] }]));
  if (tray) { const n = rem.next(); tray.setContextMenu(Menu.buildFromTemplate([{ label: n.length ? 'Coming up' : 'Nothing planned', enabled: false }, ...n.map(r => ({ label: `${new Date(r.post).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}  ${r.title.slice(0, 40)}`, click: () => send('item', r.id) })), { type: 'separator' }, { label: 'New planned post', click: () => send('do', 'newplan') }, { label: 'Open Facade', click: front }, { type: 'separator' }, { label: 'Quit Facade', click: () => app.quit() }])); }
}
async function restore() {
  const r = await dialog.showOpenDialog(win, { title: 'Go back to a daily backup', message: 'Pick the day to go back to', defaultPath: files.at('backups'), filters: [{ name: 'Facade backup', extensions: ['json'] }], properties: ['openFile'] }); if (r.canceled) return;
  const q = await dialog.showMessageBox(win, { type: 'question', message: `Go back to ${path.basename(r.filePaths[0], '.json')}?`, detail: 'Every profile and plan returns to how it was then. What you have now is saved in the same folder first.', buttons: ['Go back', 'Cancel'], defaultId: 1, cancelId: 1 }); if (q.response) return;
  try { await flush(); await files.restore(r.filePaths[0]); pageUp = false; win.webContents.reload(); } catch { dialog.showMessageBox(win, { type: 'error', message: 'That file isn’t a Facade daily backup.' }); }
}

/* ---------- updates: looks for a newer release and opens its page ---------- */
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
async function updates(asked) {
  if (TEST) return; if (!asked && Date.now() - (prefs.checked || 0) < 864e5) return;
  try {
    const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, { headers: { accept: 'application/vnd.github+json' } }); if (!r.ok) throw 0;
    const l = (await r.json()).filter(x => !x.draft && !x.prerelease && /^desktop-v\d+\.\d+\.\d+$/.test(x.tag_name)).map(x => ({ v: x.tag_name.slice(9), url: x.html_url })).sort((a, b) => newer(a.v, b.v) ? -1 : 1)[0];
    prefs.checked = Date.now(); savePrefs();
    if (l && newer(l.v, app.getVersion())) { if (!asked && prefs.skip === l.v) return; const q = await dialog.showMessageBox(win, { message: `Facade ${l.v} is out`, detail: `You have ${app.getVersion()}. Your profiles stay when you install the new one.`, buttons: ['Open download page', 'Later'], defaultId: 0, cancelId: 1 }); if (q.response) { prefs.skip = l.v; savePrefs(); } else openUrl(l.url); }
    else if (asked) dialog.showMessageBox(win, { message: 'You have the newest Facade', detail: `Version ${app.getVersion()}` });
  } catch { if (asked) dialog.showMessageBox(win, { message: 'Couldn’t check for updates', detail: 'Check your connection and try again.' }); }
}

/* ---------- the phone in its own little window, on top of everything ---------- */
function floatPhone(on) {
  if (!on) { floatWin?.close(); return false; } if (floatWin) { floatWin.show(); return true; }
  floatWin = new BrowserWindow({ width: 330, height: 750, minWidth: 220, minHeight: 360, alwaysOnTop: true, fullscreenable: false, maximizable: false, minimizable: false, title: 'Facade phone', titleBarStyle: 'hidden', ...(MAC ? { trafficLightPosition: { x: 9, y: 10 } } : { titleBarOverlay: { color: '#10131c', symbolColor: '#ffffff', height: 34 } }), backgroundColor: '#10131c', webPreferences: { preload: path.join(__dirname, 'preload-float.js'), contextIsolation: true, sandbox: true, nodeIntegration: false } });
  floatWin.setAlwaysOnTop(true, 'floating'); if (MAC) floatWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true }); floatWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); floatWin.webContents.on('will-navigate', e => e.preventDefault());
  floatWin.on('closed', () => { floatWin = null; if (win && pageUp) win.webContents.send('do', 'floatOff'); }); floatWin.loadURL(ORIGIN + '/app/float.html'); return true;
}

/* ---------- writing a finished clip, piece by piece ---------- */
const outs = new Map();
async function outClose(v, keep) { const o = outs.get(v); if (!o) return false; outs.delete(v); await o.h.close(); if (keep) await fsp.rename(o.f, o.f.slice(0, -5)); else await fsp.unlink(o.f).catch(() => {}); return true; }

/* ---------- what the page can ask for ---------- */
const safe = n => String(n).normalize('NFKC').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+/, '').slice(0, 80).trim() || 'facade';
const spare = async (dir, name) => { const e = path.extname(name), b = path.basename(name, e); let f = path.join(dir, name); for (let i = 2; fs.existsSync(f); i++) f = path.join(dir, `${b} ${i}${e}`); return f; };
/* ---------- a plain copy of every picture and video in Pictures/Facade. Facade never deletes anything there ---------- */
const picDir = () => TEST ? path.join(TEST, 'Pictures') : path.join(app.getPath('pictures'), 'Facade'); let nameMap = null, copying = null;
const names = () => { if (!nameMap) { try { nameMap = JSON.parse(fs.readFileSync(files.at('names.json'), 'utf8')); } catch { nameMap = {}; } } return nameMap; }, saveNames = () => { try { fs.writeFileSync(files.at('names.json'), JSON.stringify(nameMap)); } catch {} };
function copyPics() { return copying ||= (async () => {
  const doneF = files.at('copied.json'); let done = {}; try { done = JSON.parse(fs.readFileSync(doneF, 'utf8')); } catch {}
  if (prefs.copies) { const s = await files.getState() || '', seen = new Set(); for (const m of s.matchAll(/\{"id":"(u[a-z0-9]+)"[^{}]*?\}/g)) { const v = /"v":"(v[a-z0-9]+)"/.exec(m[0])?.[1], k = v || m[1]; if (seen.has(k) || done[k]) continue; seen.add(k); const f = files.best(m[1], v); if (!f || (v && !files.find('videos', v))) continue;
    try { fs.mkdirSync(picDir(), { recursive: true }); const n = safe(path.basename(names()[k] || (v ? 'Facade clip' : 'Photo'), path.extname(names()[k] || ''))) + path.extname(f), to = await spare(picDir(), n); await fsp.copyFile(f, to, fs.constants.COPYFILE_FICLONE); done[k] = path.basename(to); } catch { break; } } fs.writeFileSync(doneF, JSON.stringify(done)); }
  return { copies: prefs.copies, copied: Object.keys(done).length };
})().finally(() => { copying = null; }); }
const auth = () => path.join(app.getPath('userData'), 'signin.bin');
let authMem = null;
function readAuth() { if (authMem) return authMem; authMem = {}; try { if (safeStorage.isEncryptionAvailable()) authMem = JSON.parse(safeStorage.decryptString(fs.readFileSync(auth()))); } catch {} return authMem; }
const API = {
  info: () => ({ version: app.getVersion(), mac: MAC, prefs, recovered: files.recovered || null }),
  up: () => { pageUp = true; for (const a of waiting.splice(0)) win.webContents.send(...a); },
  kvGet: async k => k === 'state' ? files.getState() : ['sync', 'versions'].includes(k) ? fsp.readFile(files.at(k + '.json'), 'utf8').catch(() => null) : null,
  kvPut: (k, v) => k === 'state' ? files.putState(String(v)).then(() => { floatWin?.webContents.send('changed'); }) : ['sync', 'versions'].includes(k) ? files.write(k + '.json', String(v)) : null,
  keys: () => files.keys(),
  photo: k => files.getPhoto(k),
  putPhoto: (k, b) => files.putPhoto(k, Buffer.from(b)),
  remove: k => files.remove(k),
  hasVideo: v => !!files.find('videos', v),
  // a path only ever comes from preload, which reads it off a file the person picked or dropped
  keepFile: (dir, k, p, name) => { if (['originals', 'videos'].includes(dir)) { names()[k] = String(name || '').slice(0, 120); saveNames(); } return ['originals', 'videos'].includes(dir) ? files.copyIn(dir, k, typeof p === 'string' ? p : Buffer.from(p), name) : false; },
  // a photo or video that came from the watched folder. The page only ever knows its token, never where it is
  keepWatched: (dir, k, t) => { const p = watch.path(t); if (!p || !['originals', 'videos'].includes(dir)) return false; names()[k] = path.basename(p).slice(0, 120); saveNames(); return files.copyIn(dir, k, p, p); },
  convertWatched: t => { const p = watch.path(t); return p ? API.convert(p) : null; },
  watchInfo: () => watch.s.dir ? path.basename(watch.s.dir) : null,
  watchPick: async () => { const r = TEST ? { filePaths: [path.join(TEST, 'Watched')] } : await dialog.showOpenDialog(win, { title: 'Pick a folder to add photos from', buttonLabel: 'Use this folder', properties: ['openDirectory', 'createDirectory'] }); if (r.canceled || !r.filePaths[0]) return watch.s.dir ? path.basename(watch.s.dir) : null; if (r.filePaths[0] === picDir()) return 'same'; await watch.set(r.filePaths[0]); return path.basename(r.filePaths[0]); },
  watchStop: () => watch.set(null),
  micAsk: async () => { if (!MAC) return true; try { return await systemPreferences.askForMediaAccess('microphone'); } catch { return true; } },
  earReady: () => speech.ready(), earGet: () => speech.fetch(q => { if (win && pageUp) win.webContents.send('ear', q); }), earStop: () => speech.stop(),
  convert: async p => { try { const i = await nativeImage.createThumbnailFromPath(p, { width: 1400, height: 1400 }); return i.isEmpty() ? null : i.toJPEG(90); } catch { return null; } },
  save: async (name, b) => { const r = TEST ? { filePath: path.join(TEST, safe(name)) } : await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('downloads'), safe(name)) }); if (r.canceled || !r.filePath) return false; await fsp.writeFile(r.filePath, Buffer.from(b)); return true; },
  saveAll: async (folder, list) => { const d = await spare(TEST || app.getPath('downloads'), safe(folder)); await fsp.mkdir(d); for (const f of list) await fsp.writeFile(await spare(d, safe(f.name)), Buffer.from(f.data)); if (!TEST) shell.openPath(d); return list.length; },
  saveMedia: async (folder, list, text) => { const d = await spare(TEST || app.getPath('downloads'), safe(folder)); await fsp.mkdir(d); let n = 0; for (const m of list.slice(0, 60)) { const f = files.best(m.id, m.v); if (f) await fsp.copyFile(f, path.join(d, `${String(++n).padStart(2, '0')}${path.extname(f)}`)); } if (text) await fsp.writeFile(path.join(d, 'captions.txt'), String(text)); if (!TEST) shell.openPath(d); return n; },
  copyPic: b => clipboard.writeImage(nativeImage.createFromBuffer(Buffer.from(b))),
  copyText: t => clipboard.writeText(String(t)),
  authGet: k => readAuth()[k] ?? null,
  authSet: (k, v) => { const a = readAuth(); if (v === null) delete a[k]; else a[String(k)] = String(v); if (!safeStorage.isEncryptionAvailable()) return false; fs.writeFileSync(auth(), safeStorage.encryptString(JSON.stringify(a))); return true; },
  reminders: l => { rem.set(l); rem.check(); menus(); },
  pref: (k, v) => setPref(k, v),
  float: on => floatPhone(!!on),
  copies: () => copyPics(), showPics: () => { fs.mkdirSync(picDir(), { recursive: true }); return shell.openPath(picDir()); },
  bar: (c, t) => { if (!MAC && win && /^#[0-9a-f]{6}$/i.test(c)) win.setTitleBarOverlay({ color: c, symbolColor: t === 'dark' ? '#111111' : '#ffffff', height: 51 }); },
  menu: () => Menu.getApplicationMenu().popup({ window: win, x: 10, y: 50 }),
  outOpen: async v => { const f = files.at('videos', files.key(v) + '.mp4.part'); if (v[0] !== 'v' || outs.has(v)) throw new Error('bad name'); outs.set(v, { f, h: await fsp.open(f, 'w') }); return true; },
  outWrite: async (v, pos, b) => { const o = outs.get(v); if (!o) throw new Error('closed'); await o.h.write(Buffer.from(b), 0, b.byteLength, pos); },
  outDone: v => outClose(v, true), outStop: v => outClose(v, false),
  open: u => openUrl(u),
  showFiles: () => shell.openPath(files.dir),
  textUndo: redo => redo ? win.webContents.redo() : win.webContents.undo(),
};

/* ---------- start ---------- */
if (!TEST && !app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => front());
  app.on('before-quit', () => { quitting = true; });
  app.on('activate', () => front());
  app.on('window-all-closed', () => { if (!MAC) app.quit(); });
  app.whenReady().then(async () => {
    app.setAppUserModelId('com.apojidelegraphics.facade'); loadPrefs();
    files = new Files(path.join(app.getPath('userData'), 'library')); files.sweep().catch(() => {});
    rem = new Reminders(path.join(app.getPath('userData'), 'reminders.json'), fire);
    speech = new Speech(app.getPath('userData'), (u, o) => net.fetch(u, o)); watch = new Watch(path.join(app.getPath('userData'), 'watch.json'), L => { if (!win || !pageUp) return false; win.webContents.send('watched', L); return true; });
    protocol.handle('facade', serve);
    // copying text, and the microphone for voiceovers. Never the camera, and only the main window
    const allow = (w, p, kinds) => p === 'clipboard-sanitized-write' || p === 'media' && !!win && w === win.webContents && kinds.length > 0 && kinds.every(k => k === 'audio');
    session.defaultSession.setPermissionRequestHandler((w, p, cb, d) => cb(allow(w, p, d.mediaTypes || []))); session.defaultSession.setPermissionCheckHandler((w, p, _o, d) => allow(w, p, [d.mediaType].filter(Boolean)));
    for (const [k, f] of Object.entries(API)) ipcMain.handle('facade:' + k, (e, ...a) => { if (!e.senderFrame || new URL(e.senderFrame.url).protocol !== 'facade:' || e.sender === floatWin?.webContents) throw new Error('not allowed'); return f(...a); });
    // the floating phone can only look
    const LOOK = { get: () => files.getState(), hasVideo: v => !!files.find('videos', v) }; for (const [k, f] of Object.entries(LOOK)) ipcMain.handle('float:' + k, (e, ...a) => { if (e.sender !== floatWin?.webContents) throw new Error('not allowed'); return f(...a); });
    if (!TEST) { const t = nativeImage.createFromPath(path.join(__dirname, 'assets', MAC ? 'trayTemplate.png' : 'tray-color.png')); if (MAC) t.setTemplateImage(true); tray = new Tray(t); tray.setToolTip('Facade'); if (!MAC) tray.on('click', front); }
    if (MAC) app.setAboutPanelOptions({ applicationName: 'Facade', applicationVersion: app.getVersion(), copyright: 'Made by Apoji Delegraphics and Studios' });
    menus(); makeWindow(!process.argv.includes('--hidden') && !(MAC && app.getLoginItemSettings().wasOpenedAtLogin)); rem.start(); watch.start(); powerMonitor.on('resume', () => rem.check()); setTimeout(() => updates(false), 8000); setInterval(() => updates(false), 6 * 36e5);
    global.facade = { files, rem, watch, speech, send, get win() { return win; } };
  });
}
