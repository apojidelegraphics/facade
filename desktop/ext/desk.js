// Desktop only. Gives app.js real files to save to instead of the browser's storage.
(function () {
const N = window.facadeNative; if (!N) return;
const enc = b => new Promise((r, j) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = j; f.readAsDataURL(new Blob([b], { type: 'image/jpeg' })); });
const dec = u => Uint8Array.from(atob(u.slice(u.indexOf(',') + 1)), c => c.charCodeAt(0));
let broken = false;
const kv = {
  // if the saved file can't be read, never write an empty profile over it
  get: async k => { try { return await N.kvGet(k); } catch (e) { if (k === 'state') { broken = true; setTimeout(() => window.FacadeApp?.toast('Couldn’t open your saved profiles, so nothing will be saved. Restart Facade.'), 600); } throw e; } },
  put: async (v, k) => { if (broken) return null; await N.kvPut(k, v); if (k === 'state') D.saved?.(); },
};
const img = {
  get: async k => { const b = await N.photo(k); return b ? enc(b) : null; },
  put: (u, k) => N.putPhoto(k, dec(u)),
  delete: k => N.remove(k),
  getAllKeys: () => N.keys(),
};
const token = new WeakMap(); // files from the watched folder
const D = window.FacadeDesk = {
  token,
  db: true, native: N, saved: null,
  store: s => s === 'kv' ? kv : img,
  original: async (id, f) => token.has(f) ? N.keepWatched('originals', id, token.get(f)) : N.keepFile('originals', id, f, N.hasPath(f) ? null : new Uint8Array(await f.arrayBuffer())).catch(() => {}),
  video: async (v, f) => token.has(f) ? N.keepWatched('videos', v, token.get(f)) : N.keepFile('videos', v, f, N.hasPath(f) ? null : new Uint8Array(await f.arrayBuffer())),
  videoUrl: async v => await N.hasVideo(v) ? '/media/' + v : null,
  convert: async f => { const b = await (token.has(f) ? N.convertWatched(token.get(f)) : N.convert(f)); return b ? new File([b], 'photo.jpg', { type: 'image/jpeg' }) : null; },
  save: async (n, b) => N.save(n, new Uint8Array(await b.arrayBuffer())),
  copyPic: c => new Promise(r => c.toBlob(async b => { await N.copyPic(new Uint8Array(await b.arrayBuffer())); r(); }, 'image/png')),
  auth: { getItem: k => N.authGet(k), setItem: (k, v) => N.authSet(k, v), removeItem: k => N.authSet(k, null) },
};
const R = document.documentElement, $ = i => document.getElementById(i), mac = /Mac/.test(navigator.platform); R.classList.add('desk', mac ? 'mac' : 'win'); R.dataset.mode = 'profile';
// the window's own top bar and the app's header are one bar, the light beams sit behind everything, and photos get a tray that is always there
const side = document.createElement('div'); side.id = 'side'; $('stage').before(side); side.append($('nav')); const tray = document.createElement('div'); tray.id = 'tray'; side.append(tray);
const back = document.createElement('div'); back.id = 'back'; back.setAttribute('aria-hidden', 'true'); back.append($('wall'), $('art'), $('tint'), $('glit')); $('app').prepend(back);
const modes = document.createElement('div'); modes.id = 'modes'; modes.setAttribute('role', 'group'); modes.setAttribute('aria-label', 'Workspace'); modes.innerHTML = '<button data-mode="profile">Profile</button><button data-mode="plan">Planner</button><button data-mode="clips">Clips</button>'; document.querySelector('header h1').after(modes);
if (!mac) { const b = document.createElement('button'); b.id = 'mbtn'; b.setAttribute('aria-label', 'Menu'); b.textContent = '☰'; b.onclick = () => N.menu(); document.querySelector('header').prepend(b); }
})();
