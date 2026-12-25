// Desktop only: photos that come in from a folder by themselves.
(function () {
const A = window.FacadeApp, D = window.FacadeDesk; if (!A || !D) return;
const K = A.kit, N = D.native, { P, esc, toast } = K, $ = i => document.getElementById(i), S = () => A.state();
/* ---------- a folder that adds photos by itself ---------- */
let folder = null; async function watchRow() { const e = document.querySelector('.pset'); if (!e || $('wfold')) return; e.insertAdjacentHTML('afterend', `<div id="wfold"><h3 class="sub">Add photos from a folder</h3><p class="hint">${folder ? `New photos and videos in “${esc(folder)}” are added to this profile while Facade is open.` : 'Pick a folder and anything new in it lands in your photos by itself.'}</p><div class="row"><button data-wf="pick">${folder ? 'Change folder' : 'Pick a folder'}</button>${folder ? '<button data-wf="stop">Stop</button>' : ''}</div></div>`); }
const WF = { pick: async () => { const f = await N.watchPick(); if (f === 'same') return toast('That’s where Facade keeps its copies. Pick another folder.'); folder = f; S().watchFor = P().id; K.save(); K.form(); if (f) toast(`Watching ${f}`); }, stop: async () => { await N.watchStop(); folder = null; K.form(); toast('Stopped. Photos you have stay.'); } };
async function incoming(L) {
  const ms = []; for (const f of L) { if (f.size > 1.5e9) continue; try { const b = await (await fetch('/watched/' + f.token)).blob(), file = new File([b], f.name, { type: b.type }); D.token.set(file, f.token); const m = await K.addMedia(file); if (m) ms.push(m); } catch {} }
  const p = S().sets.find(x => x.id === S().watchFor) || P(); if (!ms.length) return; K.commit(true); p.photos.push(...ms.map(m => K.cp(m))); if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '') || K.sec() === 'clip') K.save(); else K.all(); toast(`${ms.length} new from ${folder || 'your folder'}`);
}
N.on('watched', incoming);

document.addEventListener('click', e => { const b = e.target.closest('[data-wf]'); if (b) WF[b.dataset.wf](); });
window.FacadeExtras = { after: sec => { if (sec === 'home') setTimeout(watchRow); }, start: async () => { folder = await N.watchInfo(); if (K.sec() === 'home') K.form(); } };
})();
