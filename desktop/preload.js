// The only bridge between the page and the computer. Each name here is one job; the page can't reach anything else.
const { contextBridge, ipcRenderer, webUtils } = require('electron');
const call = (k, ...a) => ipcRenderer.invoke('facade:' + k, ...a);
const api = {};
for (const k of ['info', 'up', 'kvGet', 'kvPut', 'keys', 'photo', 'putPhoto', 'remove', 'hasVideo', 'save', 'saveAll', 'saveMedia', 'copyPic', 'copyText', 'authGet', 'authSet', 'reminders', 'pref', 'open', 'showFiles', 'textUndo', 'float', 'copies', 'showPics', 'bar', 'menu', 'outOpen', 'outWrite', 'outDone', 'outStop', 'keepWatched', 'convertWatched', 'watchInfo', 'watchPick', 'watchStop', 'micAsk', 'earReady', 'earGet', 'earStop']) api[k] = (...a) => call(k, ...a);
const where = f => { try { return webUtils.getPathForFile(f) || null; } catch { return null; } };
// keep the file exactly as it was added. Pasted pictures have no path, so the page passes their contents
api.keepFile = async (dir, k, f, bytes) => call('keepFile', dir, k, where(f) || bytes, f.name);
api.hasPath = f => !!where(f);
api.convert = async f => { const p = where(f); return p ? call('convert', p) : null; };
api.on = (k, fn) => { if (['do', 'item', 'ear', 'watched'].includes(k)) ipcRenderer.on(k, (_e, v) => fn(v)); };
contextBridge.exposeInMainWorld('facadeNative', api);
