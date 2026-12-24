// the main window calls this each time the picture changes; the scroll position stays put
let n = 0; function show() { document.getElementById('p').src = '/float.png?' + (++n); }
