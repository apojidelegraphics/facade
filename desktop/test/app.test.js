// Runs the real desktop app with an empty folder and uses it like a person would. Also runs on Mac and Windows before each release.
const { _electron } = require('playwright-core'), fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const { Reminders } = require('../lib/reminders'), { Files, day } = require('../lib/files');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'facade-')), lib = path.join(dir, 'library'), shots = process.env.SHOTS;
const root = path.join(__dirname, '..'), A = path.join(root, '..', 'assets');
const launch = async () => {
  const app = await _electron.launch({ executablePath: require('electron'), args: [root, ...(process.platform === 'linux' ? ['--no-sandbox'] : [])], env: { ...process.env, FACADE_TEST_DIR: dir } });
  const w = await app.firstWindow(); w.setDefaultTimeout(15000); const errs = [];
  w.on('pageerror', e => errs.push(String(e))); w.on('console', m => { if (m.type() === 'error' && !/ERR_|supabase|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await w.waitForSelector('#nav [data-sec=cal]', { state: 'attached' }); return { app, w, errs };
};
const ok = (n, v) => { assert(v, n); console.log('  ok', n); };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  /* reminders, without a window */
  {
    const got = [], f = path.join(dir, 'r.json'), r = new Reminders(f, (x, many) => got.push(many ? 'many' + many.length : x.id)), t = Date.now(), R = (id, m) => ({ id, at: t + m * 6e4, post: t + m * 6e4 });
    r.set([R('a', -1), R('b', 5), R('old', -3000), R('b', 5)]); r.check(); r.check(); assert.deepEqual(got, ['a']);
    r.check(t + 6 * 6e4); assert.deepEqual(got, ['a', 'b']);
    const again = new Reminders(f, x => got.push(x.id)); again.check(t + 7 * 6e4); assert.equal(got.length, 2);
    again.set([{ ...R('a', -1), at: t - 1 }]); again.check(); assert.equal(got.length, 3);
    const m = new Reminders(path.join(dir, 'm.json'), (x, many) => got.push('many' + many.length)); m.set([1, 2, 3, 4].map(i => R('z' + i, -i))); m.check();
    ok('reminders fire once, survive a restart, move with the date, and group when many are late', got.at(-1) === 'many4');
  }
  /* files, without a window */
  {
    const f = new Files(path.join(dir, 'f')), st = n => JSON.stringify({ sets: [{ id: n }] });
    await f.putState(st('one')); await f.putState(st('two')); fs.writeFileSync(f.at('backups', day() + '.json'), st('safe')); fs.writeFileSync(f.at('profiles.json'), '{"sets":[{"id');
    ok('a damaged file opens the newest backup', (await f.getState()) === st('safe') && fs.readdirSync(f.dir).some(n => n.startsWith('profiles-damaged')));
    await assert.rejects(() => f.putState('{}')); for (const k of ['../x', 'u/../../a', 'x1234', '']) assert.throws(() => f.key(k)); ok('bad saves and bad names are refused', true);
    for (let i = 1; i < 12; i++) fs.writeFileSync(f.at('backups', `2026-01-${String(i).padStart(2, '0')}.json`), st('x')); f.backed = null; await f.backup(); ok('seven daily backups are kept', f.backups().length === 7);
    fs.writeFileSync(f.at('photos', 'uabcde.jpg'), 'x'); await f.remove('uabcde'); ok('a deleted photo leaves', !f.find('photos', 'uabcde')); await f.unremove(); ok('and a backup can bring it back', !!f.find('photos', 'uabcde'));
  }

  let { app, w, errs } = await launch();
  const ev = (f, a) => w.evaluate(f, a), P = e => w.evaluate(`(()=>{const p=FacadeApp.state().sets[FacadeApp.state().cur];return ${e}})()`), nav = async s => { await w.click(`#modes [data-mode=${/^(cal|board|snips)$/.test(s) ? 'plan' : s === 'clips' ? 'clips' : 'profile'}]`); if (s !== 'clips') await w.click(`#nav [data-sec=${s}]`); }, shot = n => shots && w.screenshot({ path: path.join(shots, n + '.png') });
  const menu = (top, re) => app.evaluate(({ Menu }, [t, r]) => Menu.getApplicationMenu().items.find(i => i.label === t).submenu.items.find(i => new RegExp(r).test(i.label)).click(), [top, re]);
  ok('opens on its own files', (await ev(() => location.href)).startsWith('facade://app/') && await ev(() => typeof require === 'undefined' && typeof process === 'undefined'));
  ok('the page cannot run outside scripts', await ev(() => new Promise(r => { const s = document.createElement('script'); s.textContent = 'window.bad=1'; document.head.append(s); setTimeout(() => r(!window.bad), 50); })));
  errs.length = 0;
  const pics = process.env.PICS ? fs.readdirSync(process.env.PICS).filter(f => /^(city|sun|moon|sea|snow|forest|palm|eye2)\.jpg$/.test(f)).map(f => path.join(process.env.PICS, f)) : [path.join(A, 'icon-512.png'), path.join(A, 'icon-180.png')];
  await nav('home'); await w.setInputFiles('#f-photos', pics); await w.waitForFunction(n => FacadeApp.state().sets[0].photos.length === n, pics.length); await wait(1200);
  { const O = fs.readdirSync(path.join(lib, 'originals')), size = n => fs.statSync(n).size; ok('photos and full-size originals are saved as files', fs.readdirSync(path.join(lib, 'photos')).length === pics.length && O.length === pics.length && O.map(f => size(path.join(lib, 'originals', f))).sort().join() === pics.map(size).sort().join()); }
  await nav('profile'); await w.fill('#f-own-ig-name', 'indigo'); await w.fill('#f-own-ig-user', 'indigo.static');
  if (pics.length > 2) await ev(() => { const K = FacadeApp.kit; K.edit(() => { K.P().own.ig.avatar = K.cp(K.P().photos[1], true); }); });

  /* a planned post */
  await nav('cal'); const before = await P('p.posts.ig.length'), d = new Date(); d.setDate(d.getDate() + 1); const k = day(d); if (d.getMonth() !== new Date().getMonth()) await w.click('[data-pl="mon:1"]');
  await w.click(`.day[data-day="${k}"] .dn`); await w.waitForSelector('[data-pl="back"]'); await w.click('[data-pl=pick]'); await w.click('#dlgBody [data-use="1"]'); await w.click('#dlgBody [data-use="0"]'); await w.click('#spGo');
  await w.fill('#f-plan-0-text', 'driving around until the sun gave up'); await w.click('[data-pl="app:x"]'); ok('counts letters for each app', /X 36\/280/.test(await w.innerText('.cns')));
  await w.click('summary:has-text("Different words")'); await w.fill('#f-plan-0-caps-x', 'sun gave up'); ok('one app can have its own words', /X 11\/280/.test(await w.innerText('.cns')));
  ok('the phone shows it before it exists', await ev(() => { const K = FacadeApp.kit, s = FacadeApp.state(), pic = () => K.shot(K.P(), 'x', false).toDataURL(), a = pic(); s.noPlan = true; const b = pic(); s.noPlan = false; return a !== b; }) && (await P('p.posts.ig.length')) === before); await shot('item');
  await w.click('[data-pl="copy:x"]'); ok('copies the right words', (await app.evaluate(({ clipboard }) => clipboard.readText())) === 'sun gave up');
  await w.click('[data-pl=files]'); await wait(600); { const f = fs.readdirSync(dir).find(n => n.startsWith('driving')), l = fs.readdirSync(path.join(dir, f)); ok('saves files ready to post', l.includes('captions.txt') && l.length === 3); }
  await w.click('[data-done=ig]'); await wait(100); ok('checking it off puts it on the profile', (await P('p.posts.ig[0].text')) === 'driving around until the sun gave up' && (await P('p.posts.ig[0].more.length')) === 1 && (await P('p.plan[0].status')) === 'ready');
  await w.click('[data-done=x]'); ok('done everywhere means posted', (await P('p.plan[0].status')) === 'posted'); await w.click('[data-done=x]'); ok('unchecking takes it back off', (await P('p.x.posts.length')) === 0 && (await P('p.plan[0].status')) === 'ready');
  await w.click('[data-pl=back]'); ok('it is on the calendar', await w.locator(`.day[data-day="${k}"] .chip`).count() === 1);

  /* moving it, drafts, captions */
  const other = await ev(k => { const L = [...document.querySelectorAll('.day')], i = L.findIndex(x => x.dataset.day === k); return (L[i % 7 ? i - 1 : i + 1]).dataset.day; }, k); await w.locator(`.day[data-day="${other}"]`).scrollIntoViewIfNeeded(); await w.dragAndDrop(`.day[data-day="${k}"] .chip`, `.day[data-day="${other}"]`); { const at = await P('p.plan[0].at'); ok(`dragging moves the day and keeps the time (${k} to ${other}, now ${at})`, at.startsWith(other) && at.length === 16); }
  await nav('board'); for (const t of ['photo dump from the coast', 'night drive story']) { await w.fill('#pl-new', t); await w.keyboard.press('Enter'); } ok('ideas can be typed in a row', (await w.locator('[data-col=idea] .pl').count()) === 2);
  await w.dragAndDrop('[data-col=idea] .pl >> nth=0', '[data-col=ready]'); ok('dragging changes the column', (await w.locator('[data-col=ready] .pl').count()) === 2);
  await w.click('[data-col=idea] .pl'); await w.click('[data-pl="kind:story"]'); await w.click('[data-pl=pick]'); await w.click('#dlgBody [data-use="0"]'); await w.click('#spGo'); const si = await P(`p.plan.findIndex(o=>o.kind==='story')`);
  await w.fill(`#f-plan-${si}-hl`, 'night'); await w.click('[data-done=ig]'); ok('a story lands in its highlight', (await P('p.stories.ig.length')) === 1 && (await P("p.own.ig.hl.find(h=>h.label==='night').s.length")) === 1);
  await nav('snips'); await w.click('[data-pl=snew]'); await w.fill('#f-snips-0-name', 'Music tags'); await w.fill('#f-snips-0-text', '#nightdrive #film'); await nav('board'); await w.click('[data-col=ready] .pl >> nth=0'); await w.selectOption('#pl-snip', '0'); ok('saved captions drop in', /#nightdrive/.test(await w.inputValue('[id^=f-plan-][id$=-text]')));

  /* the clip editor: make a video from two photos and a sound, then edit that video. Checks this computer's own video and sound encoders */
  {
    const wav = path.join(dir, 'tone.wav'), n = 48000 * 2, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(96000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.sin(i / 17) * 9000, 44 + i * 2); fs.writeFileSync(wav, b);
    const C = e => w.evaluate(`(()=>{const c=FacadeClips.get(),T=FacadeClips.test;return ${e}})()`), made = async k => { await w.click('[data-ck=make]'); await w.click('[data-ck=go]'); await w.waitForFunction(() => !/Making/.test(document.getElementById('dlgT').textContent) || !document.getElementById('dlg').open, null, { timeout: 120000 }); if (await ev(() => document.getElementById('dlg').open)) throw Error(await w.innerText('#dlgBody')); await wait(300); const v = await C('c.outs[0].v'); return fs.readFileSync(path.join(lib, 'videos', v + '.mp4')); };
    await nav('clips'); await w.click('[data-ck=new]'); await w.setInputFiles('#cadd0', [...pics.slice(0, 2), wav]); await w.waitForFunction(() => FacadeClips.get().parts.length === 2 && FacadeClips.get().music); await ev(() => FacadeClips.seek(1)); await w.click('[data-ck=text]'); await w.fill('#ctext', 'leave the porch light on'); await shot('clip');
    const one = await made(); ok('photos, words and a song become an MP4', one.includes('avc1') && one.length > 20000 && one.includes(process.platform === 'linux' ? 'Opus' : 'mp4a') && (await C('c.outs[0].d')) === 6);
    await ev(async () => { const K = FacadeApp.kit, o = K.cp(FacadeClips.get().outs[0]); FacadeClips.from({ media: [o], title: 'second' }); }); await w.waitForFunction(() => FacadeClips.get().name === 'second' && FacadeClips.get().parts.length === 1); await ev(() => FacadeClips.seek(2)); await w.click('[data-ck=split]'); await w.selectOption('[data-cf=speed]', '2'); ok('splits and speeds up', Math.abs(await C('T.total(c)') - 4) < .1);
    const t0 = await w.innerText('#ctm'); await w.click('#cplay'); let at = t0; for (let i = 0; i < 60 && (at === t0 || at.startsWith('0:00.0')); i++) { await wait(200); at = await w.innerText('#ctm'); } if (await w.innerText('#cplay').then(x => /pause/i.test(x))) await w.click('#cplay'); ok(`plays (${t0} to ${at})`, at !== t0 && !at.startsWith('0:00.0'));
    const two = await made(); ok('a video can be edited again, with its sound', two.includes('avc1') && two.includes(process.platform === 'linux' ? 'Opus' : 'mp4a') && (await C('c.outs[0].d')) === 4); await w.click('[data-ck="opost:0"]'); ok('and goes straight into a planned post', (await w.inputValue('[id^=f-plan-][id$=-title]')) === 'second' && (await P('p.plan.at(-1).media[0].v.length')) > 4); await w.click('[data-pl=del]');
  }

  /* the photo tray, picture copies and the floating phone */
  {
    await ev(() => { const K = FacadeApp.kit; K.edit(() => { K.P().own.ig.avatar = null; }); FacadeApp.state().app = 'ig'; K.all(); }); await nav('home'); const t = await w.locator('#trayg .pic').nth(0).boundingBox(), v = await w.locator('#cv').boundingBox(), z = v.width / 1179; await w.mouse.move(t.x + 20, t.y + 20); await w.mouse.down(); await w.mouse.move(t.x + 60, t.y + 40, { steps: 4 }); await w.mouse.move(v.x + 177 * z, v.y + 540 * z, { steps: 8 }); await wait(80); await w.mouse.up(); await wait(200);
    ok('dragging from the tray sets the profile picture', await ev(() => { const p = FacadeApp.state().sets[0]; return p.own.ig.avatar?.id === p.photos[0].id; }));
    const pd = path.join(dir, 'Pictures'), list = () => fs.existsSync(pd) ? fs.readdirSync(pd).filter(n => /\.(jpe?g|png|webp)$/i.test(n)) : []; for (let i = 0; i < 40 && list().length < pics.length; i++) await wait(250); ok('copies of the pictures are in Pictures', list().length >= pics.length);
    const [fl] = await Promise.all([app.waitForEvent('window'), w.click('[data-float]')]); await fl.waitForFunction(() => document.getElementById('fapp')?.options.length === 7); await wait(400);
    ok('the floating phone can only look', (await fl.evaluate(() => typeof window.facadeNative)) === 'undefined'); await ev(() => { const K = FacadeApp.kit; K.edit(() => { K.P().own.ig.name = 'changed live'; }); });
    await fl.waitForFunction(() => FacadeApp.state().sets[0].own.ig.name === 'changed live'); ok('the floating phone follows changes', true); await fl.close(); await ev(() => { const K = FacadeApp.kit; K.edit(() => { K.P().own.ig.name = 'indigo'; }); });
  }

  /* reminders through the real app */
  await ev(() => { const K = FacadeApp.kit; K.edit(() => { const o = K.P().plan[0], t = new Date(Date.now() - 6e4), p = n => String(n).padStart(2, '0'); o.at = `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}T${p(t.getHours())}:${p(t.getMinutes())}`; }); }); await wait(900);
  ok('a due post sends a notification', (await app.evaluate(() => (global.notes || []).map(n => n.body).join())).includes('driving around')); await nav('home'); await app.evaluate(() => global.lastClick()); await wait(400); ok('clicking it opens that post', /driving around/.test(await w.inputValue('#f-plan-0-text')));

  /* signing in, against a pretend Nexus */
  {
    const push = [], u = { id: '11111111-1111-4111-8111-111111111111', email: 'a@b.co', aud: 'authenticated', role: 'authenticated', user_metadata: {}, app_metadata: {} }, b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), exp = Math.floor(Date.now() / 1e3) + 3600;
    await app.context().route('**/*.supabase.co/**', async r => {
      const q = r.request(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, send = j => r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: JSON.stringify(j) });
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: H }); if (/token/.test(q.url())) return send({ access_token: `${b64({ alg: 'HS256' })}.${b64({ sub: u.id, exp })}.x`, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'r', user: u });
      if (/facade_push/.test(q.url())) { push.push(q.postDataJSON()); return send({ ok: true, rev: push.length }); } if (/auth\/v1\/user/.test(q.url())) return send(u); return send([]);
    });
    await w.click('#acct'); await w.fill('#acM', 'a@b.co'); await w.fill('#acP', 'pretend-pass'); await w.click('#acF .go'); for (let i = 0; i < 40 && !push.length; i++) await wait(250);
    ok('signing in syncs the plan with the profile', push[0]?.p_data.plan?.length === 3 && push[0].p_data.snips.length === 1); if (await ev(() => document.getElementById('dlg').open)) await w.click('#dlgX');
  }

  /* menus, sign-in storage, restart */
  const n = await P('p.plan.length'); await w.click('[data-pl=del]'); ok('delete', (await P('p.plan.length')) === n - 1); await menu('Edit', '^Undo'); await wait(300); ok('undo in the menu brings it back', (await P('p.plan.length')) === n);
  await menu('File', 'every app'); for (let i = 0; i < 60 && !fs.existsSync(path.join(dir, 'Facade Profile 1', 'Facebook.png')); i++) await wait(250); ok('saves every app’s picture', fs.readdirSync(path.join(dir, 'Facade Profile 1')).length === 7);
  await nav('cal'); await shot('cal'); await nav('board'); await shot('board'); await wait(700);
  await ev(() => FacadeDesk.auth.setItem('t', 'secret-token')); const enc = await app.evaluate(({ safeStorage }) => safeStorage.isEncryptionAvailable()); ok('the sign-in is never saved readable', enc ? !fs.readFileSync(path.join(dir, 'signin.bin')).includes('secret-token') : !fs.existsSync(path.join(dir, 'signin.bin')));
  await ev(() => { const K = FacadeApp.kit; K.edit(() => { K.P().label = 'typed right before quitting'; }); }); assert.deepEqual(errs, []); await app.close();
  ({ app, w, errs } = await launch()); await wait(500);
  ok('everything is still there after quitting', (await w.evaluate(() => { const p = FacadeApp.state().sets[0]; return p.label + p.plan.length + p.photos.every(x => FacadeApp.has(x.id)); })) === `typed right before quitting${n}true`);
  assert.deepEqual(errs, []); await app.close(); console.log('all good'); process.exit(0);
})().catch(e => { console.error('FAILED', e); process.exit(1); });
