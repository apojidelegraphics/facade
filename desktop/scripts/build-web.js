// Copies the website's app into desktop/web and plugs the desktop parts in. The website never loads those.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), out = path.join(__dirname, '..', 'web');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'app'), path.join(out, 'app'), { recursive: true });
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true, filter: f => !/[\\/](screens|readme)([\\/]|$)|share\.png$|home\.(css|js)$/.test(f) });
for (const f of ['desk.js', 'planner.js', 'clip-draw.js', 'clip-sound.js', 'clips.js', 'extras.js', 'hear.js', 'desk.css', 'float.js']) fs.copyFileSync(path.join(__dirname, '..', 'ext', f), path.join(out, 'app', f));
fs.mkdirSync(path.join(out, 'app', 'vendor'), { recursive: true });
for (const [a, b] of [['dist/bundles/mediabunny.min.mjs', 'mediabunny.mjs'], ['LICENSE', 'mediabunny-LICENSE.txt']]) fs.copyFileSync(path.join(__dirname, '..', 'node_modules', 'mediabunny', a), path.join(out, 'app', 'vendor', b));
// speech to words: the library, with its two imports pointed at the files next to it
const nm = p => path.join(__dirname, '..', 'node_modules', p), ven = p => path.join(out, 'app', 'vendor', p);
{ let s = fs.readFileSync(nm('@huggingface/transformers/dist/transformers.web.min.js'), 'utf8'); for (const [a, b] of [['from"onnxruntime-web/webgpu"', 'from"./ort.mjs"'], ['from"onnxruntime-common"', 'from"./ort.mjs"']]) { if (!s.includes(a)) throw new Error('transformers changed, could not find ' + a); s = s.split(a).join(b); } fs.writeFileSync(ven('transformers.mjs'), s); }
for (const [a, b] of [['onnxruntime-web/dist/ort.wasm.min.mjs', 'ort.mjs'], ['onnxruntime-web/dist/ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.mjs'], ['onnxruntime-web/dist/ort-wasm-simd-threaded.wasm', 'ort-wasm-simd-threaded.wasm'], ['@huggingface/transformers/LICENSE', 'transformers-LICENSE.txt']]) fs.copyFileSync(nm(a), ven(b));
const page = path.join(out, 'app', 'index.html');
let h = fs.readFileSync(page, 'utf8');
const swap = (a, b) => { if (!h.includes(a)) throw new Error('app/index.html changed, could not find: ' + a); h = h.split(a).join(b); };
const v = /app\.js\?v=([\d.]+)/.exec(h)[1];
swap(`<script src="app.js?v=${v}">`, `<script src="desk.js"></script><script src="app.js?v=${v}">`);
swap(`<script src="sync.js?v=${v}"></script>`, `<script src="sync.js?v=${v}"></script><script src="clip-draw.js"></script><script src="clip-sound.js"></script><script src="clips.js"></script><script src="extras.js"></script><script src="planner.js"></script>`);
swap('</head>', '<link rel="stylesheet" href="desk.css"></head>');
swap('<link rel="manifest" href="../manifest.webmanifest">', '');
swap('href="../"', 'href="https://apojidelegraphics.github.io/facade/" target="_blank" rel="noopener"');
swap('<title>Facade app</title>', '<title>Facade</title>');
swap('Profile manager</small>', 'Social media manager</small>');
fs.writeFileSync(page, h);
// the floating phone is the same page with only the preview
fs.writeFileSync(path.join(out, 'app', 'float.html'), h.replace(/<script src="(sync|clips|clip-draw|clip-sound|extras|type|linkpage|design|planner|desk|\.\.\/assets\/(vendor|sound|art))[^>]*><\/script>/g, '').replace('<script src="app.js', '<script src="float.js"></script><script src="app.js').replace('<title>Facade</title>', '<title>Facade phone</title>'));
console.log('desktop/web ready, from website files', v);
