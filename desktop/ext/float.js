// The floating phone: the same preview code as the app, always in "Try it" mode, reading the saved profile.
(function () {
const L = window.facadeLook, R = document.documentElement, $ = i => document.getElementById(i), mac = /Mac/.test(navigator.platform); R.classList.add('float', mac ? 'mac' : 'win');
window.FacadeDesk = { float: true, db: true, store: () => ({ get: async () => null, put: async () => null, delete: async () => null, getAllKeys: async () => [] }), videoUrl: async v => await L.hasVideo(v) ? '/media/' + v : null };
const bar = document.createElement('div'); bar.id = 'fbar'; bar.innerHTML = '<select id="fapp" aria-label="App"></select><button id="fview"></button>'; $('app').prepend(bar);
let app = null, view = null;
async function load() {
  const s = await L.get(); if (!s) return; const j = JSON.parse(s), p = j.sets[j.cur] || j.sets[0], A = window.FacadeApp; app ||= j.app; for (const o of [p, ...Object.values(p.own)]) { if (view) o.view = view; }
  const im = {}; for (const k of new Set((JSON.stringify(p).match(/"id":"u[a-z0-9]+"/g) || []).map(x => x.slice(6, -1)))) im[k] = '/photo/' + k;
  await A.view(p, Object.keys(A.APPS), im, { app, skin: j.skin }); view ||= A.src(p, app).view; $('fapp').innerHTML = Object.entries(A.APPS).map(([k, n]) => `<option value="${k}"${k === app ? ' selected' : ''}>${n}</option>`).join(''); $('fview').textContent = view === 'me' ? 'As you' : 'As visitor'; $('fview').title = 'Switch who is looking';
}
addEventListener('load', () => { window.FacadeApp.ready.then(load); L.onChange(load); $('fapp').onchange = e => { app = e.target.value; $('view').scrollTop = 0; window.FacadeApp.kit.back(); load(); }; $('fview').onclick = () => { view = view === 'me' ? 'them' : 'me'; load(); }; });
})();
