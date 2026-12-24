// Copies the website's app into desktop/web and plugs the desktop parts in. The website never loads those.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), out = path.join(__dirname, '..', 'web');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'app'), path.join(out, 'app'), { recursive: true });
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true, filter: f => !/[\\/](screens|readme)([\\/]|$)|share\.png$|home\.(css|js)$/.test(f) });
for (const f of ['desk.js', 'planner.js', 'clips.js', 'desk.css', 'float.js']) fs.copyFileSync(path.join(__dirname, '..', 'ext', f), path.join(out, 'app', f));
fs.mkdirSync(path.join(out, 'app', 'vendor'), { recursive: true });
for (const [a, b] of [['dist/bundles/mediabunny.min.mjs', 'mediabunny.mjs'], ['LICENSE', 'mediabunny-LICENSE.txt']]) fs.copyFileSync(path.join(__dirname, '..', 'node_modules', 'mediabunny', a), path.join(out, 'app', 'vendor', b));
const page = path.join(out, 'app', 'index.html');
let h = fs.readFileSync(page, 'utf8');
const swap = (a, b) => { if (!h.includes(a)) throw new Error('app/index.html changed, could not find: ' + a); h = h.split(a).join(b); };
const v = /app\.js\?v=([\d.]+)/.exec(h)[1];
swap(`<script src="app.js?v=${v}">`, `<script src="desk.js"></script><script src="app.js?v=${v}">`);
swap(`<script src="sync.js?v=${v}"></script>`, `<script src="sync.js?v=${v}"></script><script src="clips.js"></script><script src="planner.js"></script>`);
swap('</head>', '<link rel="stylesheet" href="desk.css"></head>');
swap('<link rel="manifest" href="../manifest.webmanifest">', '');
swap('href="../"', 'href="https://apojidelegraphics.github.io/facade/" target="_blank" rel="noopener"');
swap('<title>Facade app</title>', '<title>Facade</title>');
swap('Profile manager</small>', 'Social media manager</small>');
fs.writeFileSync(page, h);
// the floating phone is the same page with only the preview
fs.writeFileSync(path.join(out, 'app', 'float.html'), h.replace(/<script src="(sync|clips|planner|desk|\.\.\/assets\/(vendor|sound|art))[^>]*><\/script>/g, '').replace('<script src="app.js', '<script src="float.js"></script><script src="app.js').replace('<title>Facade</title>', '<title>Facade phone</title>'));
console.log('desktop/web ready, from website files', v);
