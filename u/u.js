// A public link page: facade/u/?name. It can only read one page by its name, and shows nothing else.
(async () => {
  const URL_ = 'https://yzbnxpkuhlxsuwzbjifx.supabase.co', KEY = 'sb_publishable_LY-EZORCvEQqW6AeQC5a8w_Z7wmeyjn', box = document.getElementById('p'), name = decodeURIComponent(location.search.slice(1).split('&')[0].replace(/=.*$/, '')).toLowerCase();
  const say = (t, s) => { const m = document.createElement('div'), h = document.createElement('h1'), p = document.createElement('p'), a = document.createElement('a'); m.className = 'm'; h.textContent = t; p.textContent = s; a.href = '../'; a.textContent = 'Make your own with Facade'; m.append(h, p, a); box.replaceChildren(m); };
  if (!/^[a-z0-9][a-z0-9_-]{1,23}$/.test(name)) return say('No page here', 'That address isn’t a page name.');
  try {
    // one view for each person each day
    let first = true; try { const k = 'facade-seen-' + name, t = new Date().toDateString(); first = localStorage.getItem(k) !== t; localStorage.setItem(k, t); } catch {}
    const r = await fetch(URL_ + '/rest/v1/rpc/facade_page_get', { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify({ p_name: name, p_count: first }) }); if (!r.ok) throw 0; const q = await r.json(); if (!q) return say('No page here', `Nobody is using “${name}” right now.`);
    const d = q.data || {}, img = v => typeof v === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '', m = d.im || {}; const li = {}; for (const [k, v] of Object.entries(m.im || {}).slice(0, 60)) if (/^\w{1,30}$/.test(k)) li[k] = typeof v === 'string' && v.length < 60000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v) ? v : img(v); document.title = String(d.title || name).slice(0, 60);
    const call = async (f, b, keep) => { const r = await fetch(URL_ + '/rest/v1/rpc/' + f, { method: 'POST', keepalive: !!keep, headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(b) }); if (!r.ok) throw 0; const t = await r.text(); return t ? JSON.parse(t) : null; };
    // each link counts once for each person each day
    const hit = k => { try { const s = `facade-tap-${name}-${k}`, t = new Date().toDateString(); if (localStorage.getItem(s) === t) return; localStorage.setItem(s, t); } catch {} call('facade_page_hit', { p_name: name, p_link: k }, true).catch(() => {}); };
    facadeLinkPage(box, d, { hit, base: new URL('./', location.href.split(/[?#]/)[0]).href, more: () => call('facade_page_more', { p_name: name }).catch(() => ({ closed: true })), sign: (w, t, m) => call('facade_page_sign', { p_name: name, p_who: w, p_words: t, p_mark: m }), pic: img(m.pic), bg: img(m.bg), banner: img(m.banner), dpic: img(m.dpic), pol: (Array.isArray(m.pol) ? m.pol : []).slice(0, 12).map(img), im: li, views: q.views, tab: 1, foot: [['Made with Facade', '../'], ['Report', 'https://github.com/apojidelegraphics/facade/issues/new?title=' + encodeURIComponent('Report page: ' + name)]] });
  } catch { say('Couldn’t open this page', 'Check your connection and reload.'); }
})();
