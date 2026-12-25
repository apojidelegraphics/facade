// The Fonts page: fancy text, symbols, combos, dot art from your photos, and a maker for your own fonts.
// Everything here is ordinary Unicode text, so it pastes into any app that shows it.
(function () {
const A = () => window.FacadeApp, K = () => A().kit, $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => '&#' + m.charCodeAt() + ';'), AZ = 'abcdefghijklmnopqrstuvwxyz';

/* ---------- letters ---------- */
// an offset font: [capital A, small a, digit 0], with the few letters Unicode keeps somewhere else
const U = (A_, a_, d_, fix = {}) => c => { if (fix[c]) return fix[c]; const o = c.charCodeAt(0); if (o > 64 && o < 91 && A_) return String.fromCodePoint(A_ + o - 65); if (o > 96 && o < 123 && a_) return String.fromCodePoint(a_ + o - 97); if (o > 47 && o < 58 && d_) return String.fromCodePoint(d_ + o - 48); return c; };
// a listed font: 26 letters, and maybe capitals and digits
const L = (low, up, dig) => { const l = [...low], u = up ? [...up] : null, d = dig ? [...dig] : null; const f = c => { const o = c.charCodeAt(0); if (o > 96 && o < 123) return l[o - 97]; if (o > 64 && o < 91) return u ? u[o - 65] : l[o - 65]; if (d && o > 47 && o < 58) return d[o - 48]; return c; }; f.n = l.length; f.u = u?.length; return f; };
const circ = c => c === '0' ? '⓪' : /[1-9]/.test(c) ? String.fromCodePoint(0x245F + +c) : U(0x24B6, 0x24D0)(c), low = f => c => f(c.toUpperCase());
const LET = {
  plain: ['Plain', c => c, ''], script: ['Script', U(0x1D4D0, 0x1D4EA), 'cute fancy'], thin: ['Thin script', U(0x1D49C, 0x1D4B6, 0x1D7E2, { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' }), 'cute fancy'],
  gothic: ['Gothic', U(0x1D56C, 0x1D586), 'cool old'], black: ['Thin gothic', U(0x1D504, 0x1D51E, 0, { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' }), 'cool old'], hollow: ['Hollow', U(0x1D538, 0x1D552, 0x1D7D8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }), 'fancy'],
  type: ['Typewriter', U(0x1D670, 0x1D68A, 0x1D7F6), 'clean old'], bold: ['Bold', U(0x1D5D4, 0x1D5EE, 0x1D7EC), 'clean'], slant: ['Slanted', U(0x1D608, 0x1D622), 'clean'], boldslant: ['Bold slanted', U(0x1D63C, 0x1D656), 'clean'], sans: ['Clean', U(0x1D5A0, 0x1D5BA, 0x1D7E2), 'clean'],
  serif: ['Bold serif', U(0x1D400, 0x1D41A, 0x1D7CE), 'clean old'], italic: ['Italic serif', U(0x1D434, 0x1D44E, 0, { h: 'ℎ' }), 'clean fancy'], boldital: ['Bold italic serif', U(0x1D468, 0x1D482), 'clean fancy'],
  caps: ['Small caps', c => /[a-z]/.test(c) ? [...'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ'][c.charCodeAt(0) - 97] : c, 'small clean'],
  tiny: ['Tiny', L('ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ', 'ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᑫᴿˢᵀᵁⱽᵂˣʸᶻ', '⁰¹²³⁴⁵⁶⁷⁸⁹'), 'small cute'], under: ['Low', L('ₐbcdₑfgₕᵢⱼₖₗₘₙₒₚqᵣₛₜᵤᵥwₓyz', null, '₀₁₂₃₄₅₆₇₈₉'), 'small'],
  wide: ['Wide', U(0xFF21, 0xFF41, 0xFF10), 'cool old'], bubble: ['Bubbles', circ, 'cute'], dark: ['Dark bubbles', low(U(0x1F150)), 'cute'], box: ['Boxes', low(U(0x1F130)), 'cool'], darkbox: ['Dark boxes', low(U(0x1F170)), 'cool'], paren: ['Brackets', c => /[a-z]/i.test(c) ? String.fromCodePoint(0x249C + c.toLowerCase().charCodeAt(0) - 97) : c, 'cool'],
  curl: ['Curly', L('αႦƈԃҽϝɠԋιʝƙʅɱɳσρϙɾʂƚυʋɯxყȥ'), 'cute fancy'], hook: ['Hooks', L('ąҍçժҽƒցհìʝҟӀʍղօքզɾʂէմѵաxվՀ'), 'fancy cool'], greek: ['Greek', L('αв¢∂єƒgнιנкℓмησρqяѕтυνωχуz'), 'old cool'], block: ['Cut paper', L('ᗩᗷᑕᗪEᖴGᕼIᒍKᒪᗰᑎOᑭᑫᖇᔕTᑌᐯᗯ᙭Yᘔ'), 'cool'],
  ink: ['Brush', L('卂乃匚ᗪ乇千Ꮆ卄丨ﾌҜㄥ爪几ㄖ卩Ɋ尺丂ㄒㄩᐯ山乂ㄚ乙'), 'cool'], ruin: ['Ruins', L('ꍏꌃꉓꀸꍟꎇꁅꃅꀤꀭꀘ꒒ꎭꈤꂦᖘꆰꋪꌗ꓄ꀎꃴꅏꊼꌩꁴ'), 'cool glitch'], cash: ['Money', L('₳฿₵ĐɆ₣₲ⱧłJ₭Ⱡ₥₦Ø₱QⱤ₴₮ɄV₩ӾɎⱫ'), 'cool'], serifcut: ['Carved', L('ᎪᏴᏟᎠᎬFᎶᎻᏆᎫᏦᏞᎷNᎾᏢQᏒᏚᎢUᏙᎳXᎩᏃ'), 'old'], rune: ['Runes', L('ᚨᛒᚲᛞᛖᚠᚷᚺᛁᛃᚴᛚᛗᚾᛟᛈᛩᚱᛋᛏᚢᚡᚹᛪᚤᛉ'), 'old cool'],
  dots: ['Dotted', L('äḅċḋëḟġḧïjḳḷṁṅöṗqṛṡẗüṿẅẍÿż', 'ÄḄĊḊËḞĠḦÏJḲḶṀṄÖṖQṚṠṬÜṾẄẌŸŻ'), 'cute'], flip: ['Upside down', null, 'glitch'], braille: ['Braille dots', L('⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵'), 'small'], flag: ['Letter tiles', c => /[a-z]/i.test(c) ? String.fromCodePoint(0x1F1E6 + c.toLowerCase().charCodeAt(0) - 97) + '\u200a' : c, 'cute'],
};
const FLIP = L('ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz', '∀ꓭƆꓷƎℲ⅁HIſꓘ⅂WNOԀტꓤSꓕ∩ΛMX⅄Z', '0ƖᄅƐㄣϛ9ㄥ86'), TURN = { '.': '˙', ',': "'", '?': '¿', '!': '¡', "'": ',', '(': ')', ')': '(', '_': '‾', '&': '⅋' };
/* lines drawn on every letter, with combining marks */
const LINE = { none: ['No line', ''], strike: ['Crossed out', '\u0336'], slash: ['Slashed', '\u0337'], under: ['Underline', '\u0332'], under2: ['Double underline', '\u0333'], over: ['Line above', '\u0305'], wave: ['Wavy', '\u0330'], tilde: ['Wave through', '\u0334'], dot: ['Dots below', '\u0323'], x: ['X below', '\u0353'], star: ['Stars below', '\u0359'], ring: ['Rings above', '\u030a'], box: ['Boxed', '\u20de'], glitch: ['Glitch', 1], mess: ['Big glitch', 3] };
const UPM = '\u0300\u0301\u0306\u030b\u0311\u0313\u033d\u0346\u034b\u0350\u0357\u035b\u0363\u036b', DNM = '\u0316\u0317\u031c\u0320\u0324\u0329\u032d\u0331\u0339\u0347\u034d\u0355';
// the same text always glitches the same way, so what you see is what you copy
const mess = (s, n) => { let h = 7; const r = m => { h = Math.imul(h ^ (h >>> 13), 1274126177) + 12345 | 0; return (h >>> 8) % m; }; return s.map((c, i) => { if (/\s/.test(c)) return c; h ^= c.codePointAt(0) * (i + 3); let o = c; for (let k = 0; k < n * 2; k++) o += [...UPM][r([...UPM].length)]; for (let k = 0; k < n; k++) o += [...DNM][r([...DNM].length)]; return o; }).join(''); };
const split = s => window.Intl?.Segmenter ? [...new Intl.Segmenter().segment(s)].map(x => x.segment) : [...s];
// what a font is: which letters, what goes between them, a line, and what goes around
function style(text, f) {
  const base = LET[f.f] || LET.plain, own = f.map || {}; return String(text).split('\n').map(row => { if (!row.trim()) return row; let s = split(row);
    s = f.f === 'flip' ? s.reverse().map(c => own[c.toLowerCase()] || TURN[c] || FLIP(c)) : s.map(c => own[c.toLowerCase()] || base[1](c));
    const ln = LINE[f.line]?.[1]; if (typeof ln === 'number') s = [mess(s, ln)]; else if (ln) s = s.map(c => /\s/.test(c) ? c : c + ln);
    return (f.l || '') + (f.mid && s.length > 1 ? s.join(f.mid) : s.join('')) + (f.r || ''); }).join('\n');
}
/* ready-made mixes */
const MIX = [['Porch light', { f: 'script', l: '⋆｡˚ ', r: ' ˚｡⋆' }, 'cute framed'], ['Wings', { f: 'gothic', l: '𓆩 ', r: ' 𓆪' }, 'cool framed'], ['Ribbon', { f: 'thin', l: '୨୧ ', r: ' ୨୧' }, 'cute framed'], ['Royal', { f: 'boldital', l: '꧁ ', r: ' ꧂' }, 'fancy framed'], ['Daisy chain', { f: 'curl', mid: '✿' }, 'cute'], ['Heartbeat', { f: 'sans', mid: '♡' }, 'cute'], ['Night sky', { f: 'thin', l: '☾ ', r: ' ⋆⁺₊' }, 'cute framed'], ['Static', { f: 'type', line: 'glitch' }, 'glitch'], ['Broken signal', { f: 'plain', line: 'mess' }, 'glitch'], ['Crossed out', { f: 'plain', line: 'strike' }, 'lines clean'], ['Underlined', { f: 'plain', line: 'under' }, 'lines clean'], ['Double line', { f: 'sans', line: 'under2' }, 'lines'], ['Slashed', { f: 'plain', line: 'slash' }, 'lines glitch'], ['Wavy', { f: 'plain', line: 'wave' }, 'lines cute'], ['Marked', { f: 'plain', line: 'x' }, 'lines cool'], ['Away message', { f: 'plain', l: 'xX_', r: '_Xx', mid: '' }, 'old framed'], ['Screen name', { f: 'greek', l: '~*', r: '*~' }, 'old framed'], ['Loading', { f: 'wide', l: '░▒▓ ', r: ' ▓▒░' }, 'old cool framed'], ['Night Drive', { f: 'boldslant', l: '▁▂▃ ', r: ' ▃▂▁' }, 'cool framed'], ['Quoted', { f: 'plain', l: '『 ', r: ' 』' }, 'framed clean'], ['Chained', { f: 'gothic', l: '⛓ ', r: ' ⛓' }, 'cool framed'], ['Whisper', { f: 'tiny', l: '˗ˏˋ ', r: ' ˎˊ˗' }, 'small framed'], ['Spaced', { f: 'caps', mid: ' ' }, 'clean small'], ['Hyphens', { f: 'plain', mid: '-' }, 'clean'], ['Daggers', { f: 'black', l: '† ', r: ' †' }, 'cool old framed']];
const FONTS = [...Object.entries(LET).filter(([k]) => k !== 'plain').map(([k, v]) => ({ id: k, n: v[0], s: { f: k }, t: v[2] })), ...MIX.map(([n, s, t], i) => ({ id: 'm' + i, n, s, t }))];
const TAGS = [['all', 'All'], ['fav', 'Favorites'], ['cute', 'Cute'], ['cool', 'Cool'], ['fancy', 'Fancy'], ['clean', 'Clean'], ['old', 'Old web'], ['small', 'Small'], ['lines', 'Lines'], ['framed', 'Framed'], ['glitch', 'Glitch']];

/* ---------- symbols ---------- */
const SYM = [
  ['Little marks', 'exclamation bang tick accent tiny cute small single', '! !! !!! ! ‼︎ ⁉︎ !? ?! !¡! ¡! !¡ ᎒ ‼ .ᐟ .ᐟ.ᐟ .ᐟ.ᐟ.ᐟ .ᐣ ᐟ ᐣ ᐟ.ᐣ ⸝⸝ ⸝⸝⸝ .ᐟ‎ !! 〃 ″ ‶ ՛ ՜ ՝ ՞ ˎˊ˗ ˗ˏˋ ˋˏ ˎˊ ´ˎ˗ -ˋˏ ˋ ˊ ˖ ˗ ˙ ˚ ˓ ˒ ⌇ ⌁ ⌗ # ♯ ⁺ ₊ ⁺₊ ₊⁺ ⁎ ⁑ ༝ ﹆ ﹅ ✎ ✐ ᝰ ᝰ.ᐟ ✎ᝰ. ꩜ ꩜.ᐟ ᯤ ⏱︎ ⌖ ⊹ ⟢ ⟣ ⟡ ✦ ✧'],
  ['Bows and wings', 'ribbon coquette angel fairy cute single', '୨୧ ୨ৎ ୨୧. ૮ ა ʚ ɞ ʚɞ ʚ♡ɞ ʚ𐙚ɞ 𐙚 𐙚⋆ .𐙚 𐙚˙⋆ ⋆˙𐙚 ⋆.𐙚̊ ꔛ ꔛ♡ ᥫ᭡ ᥫ᭡. ꨄ ꨄ︎ 𓆩 𓆪 𓆩♡𓆪 𓆩⟡𓆪 𓆩⚝𓆪 𓆩ꨄ︎𓆪 ᢉ𐭩 𐔌 𐦯 𐔌. .𐦯 ౨ৎ ౨ৎ˚ ₊˚౨ৎ ও ৎ ꒰ ꒱ ꒰ঌ ໒꒱ ꒰ঌ໒꒱ 🎀 🩰 🪽 🐇 🦢'],
  ['Shooting and trailing', 'star comet dash speed arrow cute single', 'ᯓ ᯓ★ ᯓ✦ ᯓ➤ ᯓᡣ𐭩 ᯓ♡ ⋆✴︎ ☄︎ ☄ 💫 ⌯⌲ ➶ ➴ ➷ ➹ ➘ ➚ ⤷ ⤶ ⤿ ⤾ ↳ ↴ ꜜ ꜛ ⋆⭒ ⭒⋆ ⋆✦ ⋆✮ ˙⋆✮ ✮⋆˙ ⋆★ ★彡 彡★ 彡 ミ ☆彡 ミ★ ─── ⟡ ⎯⟡ ➳❥ ➵♡ ➸ ➼❥ 𓍯 𓂃 𓂃⋆ ༄ ༄. ࿐ ࿔ ࿐ྂ ๛ ೀ ೃ ೃ࿔ ⋆˚࿔ ˚ʚ'],
  ['Small sparkle bits', 'glitter dust tiny dots cute single', ['⋆˚', '˚⋆', '₊˚', '˚₊', '⋆.˚', '˚.⋆', '⋆｡˚', '˚｡⋆', '₊⊹', '⊹₊', '⊹ ࣪ ˖', '˖ ࣪ ⊹', '݁ ˖', '. ݁₊ ⊹', '⋆ ˚｡', '｡𖦹°', '𖦹 ׂ', '. ݁˖', '‧₊˚', '˚₊‧', '‧˚₊', '｡ﾟ•', '•ﾟ｡', '⁺‧₊', '₊‧⁺', '⋆⭒˚', '˚⭒⋆', '✶⋆.˚', '⟢ ˚', '˙✧˖°', '°˖✧˙', '✩‧₊˚', '˚₊✩', '₊˚✧', '✧˚₊', '⭑.ᐟ', '⋆ ִֶָ', 'ׂ╰┈➤', '. . .', '· · ·', '˚ ༘', '༘⋆', '⋆ ༘', '𓈒', '𓈒 ⟡', '𓏲', '𓏲ּ', '⊹ ۪ ࣪']],
  ['Swirls and scribbles', 'spiral wave squiggle doodle dizzy single', '꩜ 𖦹 ៙ ᰔ ᰔᩚ ᘛ ᘚ ᘛᘚ ᵕ ᵔ ᴗ ◡ ◠ ⌒ ⏝ ⏜ ⏝⏝ ◡◡ ﹏ ﹏﹏ 〰︎ ∿ ∿∿ ～ ≋ ≈ ෴ ෴෴ ︵ ︶ ⁐ ‿ ‿‿ ⁀ 𖥦 𖡡 𖡼 𖤣 𖥧 ⚚ ∾ ⏦ ⌇⌇ ⸙ ϟ Ϟ ʓ'],
  ['Hanging stars', 'dangle charm string vertical cute', ['⋆⁺₊⋆ ☾', '┊', '┊ ┊', '┊ ┊ ┊', '┊ ⋆ ┊', '┊ ♡ ┊', '┊ ✧ ┊ ⋆ ┊', '│ ☆ │', '╎ ✦', '┆ ┆ ⋆', '┊ ˚➶', '┊ ⋆ ┊ . ┊ ┊', '₊˚ʚ ┊ ɞ˚₊', '*̩̩̥͙ ✩', '✩*̣̩⋆̩', '⋆̩ ☆ ⋆̩', '˚̩̥̩̥✧', '✧̩̥̩̥˚', '♡̩͙ ♡̩̩̥͙ ♡̩̥̩', '⁺˚*•̩̩͙✩•̩̩͙*˚⁺']],
  ['Corners and boxes', 'frame border edge bracket top bottom', '╔ ╗ ╚ ╝ ┌ ┐ └ ┘ ╭ ╮ ╰ ╯ ┏ ┓ ┗ ┛ ╒ ╕ ╘ ╛ ╓ ╖ ╙ ╜ ⌜ ⌝ ⌞ ⌟ ⌌ ⌍ ⌎ ⌏ ◜ ◝ ◞ ◟ ⎡ ⎤ ⎣ ⎦ ⸢ ⸣ ⸤ ⸥ ﹁ ﹂ ﹃ ﹄ ─ ━ ═ │ ┃ ║ ┄ ┅ ┈ ┉ ╌ ╍ ┊ ┋ ├ ┤ ┬ ┴ ┼ ╬ ╳'],
  ['Signs and tech', 'warning barcode glasses target computer symbol single', '⚠︎ ⚠ ☣︎ ☢︎ ⌖ ⊕ ⊗ ⊙ ⊚ ⌬ ⏣ ⎔ ⌘ ⏻ ⏼ ⭘ ⏾ ⚙︎ ⛭ ⌕ ⌫ ⎙ ⎗ ▚ ▞ ▚▚▚ ▞▞▞ ▰▰▱ ıllıllı ▌│█║▌║▌ ||||| 𝄃𝄃𝄂𝄂𝄀𝄁𝄃𝄂 ⌐■-■ ㅤ 01:23 ᴏɴ ᴏꜰꜰ ⓘ ⓧ Ⓐ 🅴 ♻︎ ⚝ ☮︎ ☯︎ ⚢ ⚣ ⚤ ⚥ ♾︎ ㋡ ツ ッ ヅ シ ジ ㋛ ☻ ☺︎ ☹︎ 〠 〄 ※ 〆 々'],
  ['Sparkles', 'shine glitter magic', '✦ ✧ ✨ ⟡ ⊹ ₊ ˚ ⋆ ⁺ ˖ ✩ ✶ ✷ ✸ ✹ ❈ ❉ ❊ ❋ ✺ ⁕ ※ ⁂ 𖤐 𖥔 ༄ ₊˚⊹ ⋆˚࿔ ✧˖° ⊹₊⟡⋆ ｡ﾟ☆'], ['Stars', 'space night', '★ ☆ ⭐ 🌟 ✪ ✫ ✬ ✭ ✮ ✯ ✰ ⍟ ⛤ ⛥ ⛦ ⛧ ☄ 💫 🌠 ⋆ ✡ 𖦹 ᯓ★ ⭑ ⭒'],
  ['Hearts', 'love cute', '♡ ♥ ❤︎ ❥ ❣ ღ დ ও ۵ ᡣ𐭩 ❦ ❧ 💗 💜 💙 💚 💛 🧡 🖤 🤍 🤎 💔 💘 💝 💞 💕 🫀 ʚɞ <3 ‹𝟹'], ['Flowers', 'plants nature garden', '✿ ❀ ❁ ✾ ❃ ❊ ✽ ⚘ ❦ 🌸 🌷 🌹 🥀 🌺 🌻 🌼 💐 🪻 🌿 🍀 🍃 🍂 🍄 ꕤ ꕥ 𓇢𓆸 𓍢ִ໋ 𖤣'],
  ['Moon and sky', 'night weather sun cloud', '☾ ☽ ☼ ☀︎ ☁︎ ☂︎ ☔︎ ☃︎ ❄︎ ❅ ❆ ⚡︎ 🌙 🌑 🌒 🌓 🌔 🌕 🌖 🌗 🌘 🪐 🌌 🌧 🌫 ⛅ 𖤓 ⏾'], ['Music', 'song playlist now playing', '♪ ♫ ♩ ♬ ♭ ♮ ♯ 𝄞 𝄢 🎧 🎵 🎶 🎸 🎹 🎤 💿 📼 📻 ılıılıılı ▶︎ ⏸︎ ⏭︎ ⏮︎ ⏯︎ ↻ ◁ ❚❚ ▷'],
  ['Arrows', 'point direction link', '→ ← ↑ ↓ ↔ ↳ ↲ ⇢ ⇠ ➳ ➵ ➺ ➻ ➼ ➽ ➤ ⤷ ⤴ ⤵ ⟶ ⟵ ⇒ ⇐ ↯ ↻ ↺ ⇄ ⌲ 𓂃 ⏎ ▸ ◂ » « › ‹'], ['Dots and bullets', 'list point', '• · ‧ ∙ ● ○ ◦ ◉ ◎ ⦿ ⚬ ⋅ ⋯ ⋮ ⁘ ⁙ ⁚ ⁛ ⁖ ᨒ ᯓ ჻ ❖ ◈ ◇ ◆ ⬩ ⬥'],
  ['Lines and shapes', 'square circle triangle rectangle', '■ □ ▪ ▫ ◼ ◻ ▬ ▭ ▮ ▯ ▲ △ ▼ ▽ ◢ ◣ ◤ ◥ ◐ ◑ ◒ ◓ ◖ ◗ ⬒ ⬓ ▰ ▱ █ ▓ ▒ ░ ▄ ▀ ▌ ▐ ╱ ╲ ╳'], ['Brackets', 'frame quote corner', '「 」 『 』 【 】 〔 〕 〖 〗 ⟦ ⟧ ⟨ ⟩ ⟪ ⟫ ❨ ❩ ❴ ❵ ⌈ ⌉ ⌊ ⌋ ⌜ ⌝ ⌞ ⌟ ❝ ❞ ❛ ❜ „ ‟ ༺ ༻ ꧁ ꧂'],
  ['Goth', 'dark cross grave chain spider bat', '† ‡ ✝ ☨ ☥ ♱ ♰ ☠︎ ⚰︎ ⚱︎ 🕸 🕷 🦇 🥀 🩸 ⛓ 🗝 🕯 🗡 ⚔︎ 𖤐 ⛧ 𓆩𓆪 𓆩♱𓆪 𓄧 𖦹 ☣︎ ☢︎'], ['Animals', 'cat dog bird fish butterfly', '𓃠 𓃟 𓃗 𓃱 𓆉 𓆈 𓆏 𓆟 𓆝 𓆞 𓅓 𓅪 𓅰 𓆣 𓆦 ʚɞ 🐈‍⬛ 🐇 🦋 🐚 🐍 🕊 🦢 🪽 🐾 ૮₍˶ᵔᵕᵔ˶₎ა'],
  ['Old web', 'retro computer y2k nostalgia', '☎︎ ✆ ✉︎ ⌨︎ 🖥 💾 💿 📀 📟 📺 📷 🖱 ⌘ ⌥ ⌫ ⏏︎ ⎋ ⌚︎ ⧗ ⧖ ⏱ ☑︎ ☒ ☐ ✓ ✔︎ ✕ ✖︎ ™ © ® ⓘ ⚠︎'], ['Games and cards', 'chess dice suits controller', '♠ ♣ ♥ ♦ ♤ ♧ ♡ ♢ ♔ ♕ ♖ ♗ ♘ ♙ ♚ ♛ ♜ ♝ ♞ ♟︎ ⚀ ⚁ ⚂ ⚃ ⚄ ⚅ 🎮 🕹 👾 🎲 🎱 △ ○ ✕ □'],
  ['Zodiac', 'star sign astrology', '♈︎ ♉︎ ♊︎ ♋︎ ♌︎ ♍︎ ♎︎ ♏︎ ♐︎ ♑︎ ♒︎ ♓︎ ⛎︎ ☉ ☽ ☿ ♀ ♁ ♂ ♃ ♄ ♅ ♆ ♇'], ['Numbers and money', 'math currency', '① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩ ❶ ❷ ❸ ❹ ❺ № ½ ¼ ¾ ⅓ ∞ ≈ ≠ ± × ÷ √ ° % ‰ $ € £ ¥ ¢ ₩ ₿'],
  ['Hidden and spaces', 'blank empty invisible', '\u2800 \u3164'],
];
const COMBO = [
  ['Dividers', 'line border separator', ['⋆⁺₊⋆ ☾ ⋆⁺₊⋆', '────── ⋆⋅☆⋅⋆ ──────', '✦ ─────────── ✦', '┈┈┈┈ ⋆ ✦ ⋆ ┈┈┈┈', '▬▬▬▬▬ ♪ ▬▬▬▬▬', '♡ ─── ♡ ─── ♡', '◈ ━━━━━━━━━ ◈', '⊱ ────── {⋆⌘⋆} ────── ⊰', '· · ─ ·✶· ─ · ·', '░▒▓█████████▓▒░', '⛓ ════════ ⛓', '✧･ﾟ: *✧･ﾟ:* *:･ﾟ✧*:･ﾟ✧', '﹌﹌﹌﹌﹌﹌﹌﹌', '─ ⋅ 𖥔 ⋅ ─ ⋅ 𖥔 ⋅ ─', '♰ ┄┄┄┄┄┄┄ ♰', '━━━━━━ ⏮︎ ❚❚ ⏭︎ ━━━━━━']],
  ['Borders', 'frame box top bottom corners', ['╔══ ⋆⋅☆⋅⋆ ══╗\n╚══ ⋆⋅☆⋅⋆ ══╝', '┌── ⋆ ✦ ⋆ ──┐\n└── ⋆ ✦ ⋆ ──┘', '╭── ⋅ ☾ ⋅ ──╮\n╰── ⋅ ☾ ⋅ ──╯', '┏━━ ♱ ━━┓\n┗━━ ♱ ━━┛', '╭┈┈ ୨୧ ┈┈╮\n╰┈┈ ୨୧ ┈┈╯', '╔═.✾. ════╗\n╚════ .✾.═╝', '┌─── ･ ｡ﾟ☆: *.☽ .* :☆ﾟ. ───┐\n└─── ･ ｡ﾟ☆: *.☽ .* :☆ﾟ. ───┘', '⊱✿⊰ ───── ⊱✿⊰', '▛▀▀▀▀▀▀▜\n▙▄▄▄▄▄▄▟', '▞▚▞▚▞▚▞▚▞▚', '◤◢◤◢◤◢◤◢', '⛓ ─── ✧ ─── ⛓']],
  ['Name frames', 'username around text cute', ['⋆˚𝜗𝜚 name 𝜗𝜚˚⋆', '˗ˏˋ name ˎˊ˗', '⊹ ࣪ ˖ name ˖ ࣪ ⊹', '𓆩 name 𓆪', 'ʚ name ɞ', '꒰ name ꒱', '୨୧ name ୨୧', '★ name .ᐟ', 'ᯓ★ name', '⌗ name', '⤷ name !!', '.𐙚 ̊ name', '✎ᝰ. name', '⟡ name ⟡', '⋆.˚ name ᡣ𐭩']],
  ['Hanging stars', 'night top of bio', ['│　│　│\n│　│　★\n│　☾\n✦', '┊　┊　┊\n┊　┊　✧\n┊　♡\n⋆', '╵　╵　╵\n✦　╵　⋆\n　　☾']],
  ['Bio lines', 'instagram discord profile', ['⋆ ˚｡ out after dark ｡˚ ⋆', '♫ now playing : ————', '📍 somewhere with bad signal', '☾ up late, sorry', '✉︎ dms closed', '♱ do not disturb ♱', '⟡ film · tape · static', '☼ mostly outside', '↳ links below', '🖤 est. 2000-something', '✎ drawing instead of replying', '⌨︎ away from keyboard']],
  ['Emoji sets', 'aesthetic theme combo', ['🌙⛓️🖤🕸️', '🚗🌃📼🎧', '🌲🌫️🕯️🪵', '🌸🎀🐇🍓', '🌊🐚🪼🫧', '💿📟🛼🫐', '🍂☕📖🧣', '🩵❄️🪽🤍', '🦇🥀🍷🗝️', '🍄🌿🐸🪨', '🌅🌾🧡🎞️', '🎱🃏🎲♠️', '🪐🛸👾💜', '🍒💋🎸🔥', '🧸🍼☁️🤎']],
  ['Now playing', 'music player song', ['0:00 ─〇───── 3:45\n⇄　◁◁　❚❚　▷▷　↻', '♪ ılıılıılıılıılı ♪', '1:47 ━━━━●───── 4:12', '◁◁ ❚❚ ▷▷ · volume ▮▮▮▮▯▯']],
  ['Loading', 'progress download bar', ['Loading… ▓▓▓▓▓▓░░░░ 60%', '[▰▰▰▰▰▱▱▱] 62%', '⬇ downloading personality.exe', '▒▒▒▒▒▒▒▒▒▒ 0%', '█▒▒▒▒▒▒▒▒▒ 10%\n█████▒▒▒▒▒ 50%\n██████████ 100%']],
  ['Happy faces', 'smile kaomoji joy', ['(◕‿◕)', '(｡◕‿◕｡)', '(✿◠‿◠)', '(≧▽≦)', '(＾▽＾)', '(•‿•)', '٩(◕‿◕)۶', '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧', '(◠‿◠✿)', '=)', 'ヽ(・∀・)ﾉ', '(*^▽^*)']],
  ['Love faces', 'heart kaomoji kiss', ['(♡°▽°♡)', '(´｡• ᵕ •｡`) ♡', '(づ｡◕‿‿◕｡)づ', '♡(˃͈ દ ˂͈ ༶ )', '( ˘ ³˘)♥', '(っ˘з(˘⌣˘ )', '(≧◡≦) ♡', '(灬º‿º灬)♡']],
  ['Sad and tired faces', 'cry sleepy kaomoji', ['(╥﹏╥)', '(ಥ﹏ಥ)', '(｡•́︿•̀｡)', '(っ˘̩╭╮˘̩)っ', '(－_－) zzZ', '(︶︹︶)', '( ˘ω˘ )ｽﾔｧ', '(；′⌒`)', '(´-﹏-`；)']],
  ['Angry and shrug faces', 'mad whatever kaomoji table', ['(╯°□°)╯︵ ┻━┻', '┬─┬ノ( º _ ºノ)', '¯\\_(ツ)_/¯', '(ಠ_ಠ)', '(¬_¬)', '(╬ Ò﹏Ó)', 'щ(ಠ益ಠщ)', '(눈_눈)', '┐(´～｀)┌']],
  ['Animal faces', 'cat dog bear bunny kaomoji', ['(=^･ω･^=)', 'ʕ•ᴥ•ʔ', '(ᵔᴥᵔ)', '(\\(\\\n( -.-)\no_(")(")', '/ᐠ｡ꞈ｡ᐟ\\', '₍ᐢ..ᐢ₎', '(•ㅅ•)', '~(˘▾˘~)', '<コ:彡', '>゜))))彡']],
];
let list = null; const sym = () => list ||= SYM.map(([n, k, s]) => ({ n, k, L: [...new Set(Array.isArray(s) ? s : s.split(' '))].filter(Boolean) }));

/* ---------- this page ---------- */
const T = { tab: 'fonts', text: '', tag: 'all', find: '', cols: 34, light: 0, inv: false, pic: 0, to: 'bio', add: false, edit: null, art: '' };
const st = () => { const s = A().state(); const t = s.type ||= {}; t.fav ||= []; t.mine ||= []; t.last ||= []; return t; };
const sample = () => T.text || 'your text here';
const fonts = () => [...st().mine.map(m => ({ id: m.id, n: m.n || 'My font', s: m, t: '', mine: 1 })), ...FONTS];
// where text can go on the app that is open
const SPOTS = () => { const a = A().state().app, o = [['name', 'Name'], ['bio', 'Bio']]; if (a === 'ig') o.push(['ig.note', 'Note']); if (a === 'tt') o.push(['tt.note', 'Thought bubble']); if (a === 'dc') o.push(['dc.status', 'Custom status']); return o; };
const path = k => /\./.test(k) ? k : (K().P().own[A().state().app]?.on ? `own.${A().state().app}.` : '') + k;
const APP = () => K().APPS[A().state().app];
async function copy(s, quiet) { try { await navigator.clipboard.writeText(s); } catch { try { await window.FacadeDesk.native.copyText(s); } catch { return A().toast('Copying isn’t allowed here. Select it and copy it instead.'); } } const t = st(); if (s.length < 60) { t.last = [s, ...t.last.filter(x => x !== s)].slice(0, 24); K().save(); lasts(); } if (!quiet) A().toast('Copied'); }
function put(s) { if (!SPOTS().some(x => x[0] === T.to)) T.to = 'bio'; const p = path(T.to); K().edit(() => K().put(p, s)); A().toast(`Your ${APP()} ${SPOTS().find(x => x[0] === T.to)[1].toLowerCase()} is set`); }
const row = f => { const s = style(sample(), f.s), on = st().fav.includes(f.id); return `<div class="tyr"><button class="tyb" data-ty="copy" data-s="${esc(s)}" aria-label="Copy ${esc(f.n)}"><span>${esc(s)}</span><small>${esc(f.n)}</small></button><button data-ty="fav:${esc(f.id)}" class="${on ? 'on' : ''}" aria-pressed="${on}" aria-label="Favorite ${esc(f.n)}">${on ? '★' : '☆'}</button><button data-ty="use" data-s="${esc(s)}"${T.text ? '' : ' disabled'}>Use</button>${f.mine ? `<button data-ty="edit:${esc(f.id)}">Edit</button>` : ''}</div>`; };
const rows = () => { const L = fonts().filter(f => T.tag === 'all' || (T.tag === 'fav' ? st().fav.includes(f.id) : f.t.split(' ').includes(T.tag))); return L.map(row).join('') || '<p class="hint">Tap a star to keep a font here.</p>'; };
const tile = (s, big) => `<button class="tys${big ? ' big' : ''}" data-ty="sym" data-s="${esc(s)}"${/^[\u2800\u3164]$/.test(s) ? ' title="Blank"' : ''}>${/^[\u2800\u3164]$/.test(s) ? '<i>blank</i>' : esc(s)}</button>`;
function found() { const q = T.find.trim().toLowerCase(), hit = x => !q || (x.n + ' ' + x.k).toLowerCase().includes(q) || x.L.includes(T.find.trim()); const S_ = T.tab === 'sym' ? sym() : COMBO.map(([n, k, L]) => ({ n, k, L })); const L = S_.filter(hit); return L.map(x => `<h3 class="sub" id="sy-${esc(x.n).replace(/\W/g, '')}">${esc(x.n)}</h3><div class="tyg${T.tab === 'sym' ? '' : ' wide'}">${x.L.map(s => tile(s, T.tab !== 'sym')).join('')}</div>`).join('') || `<p class="hint">Nothing called “${esc(T.find)}”. Try heart, night, music or cat.</p>`; }
const pickBox = () => `<div class="row tyto"><label class="f">Use puts it in<select id="ty-to">${SPOTS().map(([k, n]) => `<option value="${k}"${T.to === k ? ' selected' : ''}>My ${esc(APP())} ${n.toLowerCase()}</option>`).join('')}</select></label></div>`;
const lastHtml = () => { const l = st().last; return l.length ? `<h3 class="sub">Used lately</h3><div class="tyg">${l.map(s => tile(s, s.length > 4)).join('')}</div>` : ''; };
function lasts() { const e = $('ty-last'); if (e) e.innerHTML = lastHtml(); }
function maker() {
  const m = T.edit ||= { id: 'f' + Date.now().toString(36), n: '', f: 'script', mid: '', l: '', r: '', line: 'none', map: {} }, base = LET[m.f][1], own = st().mine.some(x => x.id === m.id);
  const F = (l, k, ph) => `<label class="f">${l}<input data-tm="${k}" value="${esc(m[k] || '')}" placeholder="${esc(ph)}" maxlength="24" autocomplete="off"></label>`;
  return `<p class="hint">Start from some letters, then add to them. You can swap any letter for one of your own.</p><div class="tyout" id="tm-out">${esc(style(sample(), m))}</div>
  <div class="tbl"><label class="f">Letters<select data-tm="f">${Object.entries(LET).map(([k, v]) => `<option value="${k}"${m.f === k ? ' selected' : ''}>${esc(v[0])}</option>`).join('')}</select></label><label class="f">Line<select data-tm="line">${Object.entries(LINE).map(([k, v]) => `<option value="${k}"${m.line === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>${F('Before', 'l', '⋆｡˚ ')}${F('After', 'r', ' ˚｡⋆')}${F('Between letters', 'mid', '♡')}${F('Font name', 'n', 'Porch light')}</div>
  <div class="tyg">${[['⋆｡˚ ', ' ˚｡⋆'], ['୨୧ ', ' ୨୧'], ['𓆩 ', ' 𓆪'], ['꧁ ', ' ꧂'], ['『 ', ' 』'], ['† ', ' †'], ['~*', '*~'], ['xX_', '_Xx'], ['☾ ', ' ☽'], ['♫ ', ' ♫'], ['▓▒░ ', ' ░▒▓']].map(([l, r], i) => `<button class="tys big" data-ty="around" data-l="${esc(l)}" data-r="${esc(r)}">${esc(l)}a${esc(r)}</button>`).join('')}</div>
  <details${Object.keys(m.map).length ? ' open' : ''}><summary>Change single letters</summary><div class="tyaz">${[...AZ].map(c => `<label>${c}<input data-tl="${c}" value="${esc(m.map[c] || '')}" placeholder="${esc(m.f === 'flip' ? FLIP(c) : base(c))}" maxlength="8" autocomplete="off" aria-label="Letter ${c}"></label>`).join('')}</div></details>
  <div class="row"><button class="go" data-ty="keep">${own ? 'Save changes' : 'Save my font'}</button><button data-ty="copyout">Copy the text</button>${own ? `<button data-ty="gone">Delete</button>` : ''}<button data-ty="fresh">Start over</button></div>`;
}
function artTab() {
  const L = K().P().photos; return `<p class="hint">Turns a photo into dots you can paste. Good in Discord, comments and messages. It’s too long for most bios.</p>${L.length ? `<div class="pics">${L.map((m, i) => `<button class="pic${T.pic === i ? ' sel' : ''}" data-ty="pic:${i}" aria-pressed="${T.pic === i}" aria-label="Photo ${i + 1}">${K().th(m)}</button>`).join('')}</div>
  <label class="f rg">Width<output>${T.cols} letters</output><input type="range" id="ty-cols" min="12" max="70" value="${T.cols}"></label><label class="f rg">Light<output>${T.light}</output><input type="range" id="ty-light" min="-80" max="80" value="${T.light}"></label><label class="ck"><input type="checkbox" id="ty-inv"${T.inv ? ' checked' : ''}>Swap light and dark</label>
  <pre class="tyart" id="ty-art" tabindex="0" aria-label="Dot art"></pre><div class="row"><button class="go" data-ty="copyart">Copy dot art</button><span class="hint" id="ty-n"></span></div>` : '<p>Add a photo on Home first.</p>'}`;
}
async function art() {
  const m = K().P().photos[T.pic] || K().P().photos[0], e = $('ty-art'); if (!m || !e) return; const u = A().url(m.id); if (!u) { e.textContent = 'That photo is on your other device.'; return; } const i = new Image(); i.src = u; await i.decode().catch(() => {}); if (!i.naturalWidth || !$('ty-art')) return;
  const w = T.cols * 2, h = Math.max(4, Math.round(w * i.naturalHeight / i.naturalWidth / 4) * 4), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, l = new Float32Array(w * h); let lo = 255, hi = 0; for (let k = 0; k < l.length; k++) { l[k] = d[k * 4] * .299 + d[k * 4 + 1] * .587 + d[k * 4 + 2] * .114; lo = Math.min(lo, l[k]); hi = Math.max(hi, l[k]); }
  for (let k = 0; k < l.length; k++) l[k] = (l[k] - lo) / Math.max(1, hi - lo) * 255 + T.light; const on = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, v = l[k] > 127 ? 255 : 0, q = l[k] - v; on[k] = (v > 0) !== T.inv ? 1 : 0; if (x + 1 < w) l[k + 1] += q * 7 / 16; if (y + 1 < h) { if (x) l[k + w - 1] += q * 3 / 16; l[k + w] += q * 5 / 16; if (x + 1 < w) l[k + w + 1] += q / 16; } }
  const BIT = [[0, 0, 1], [0, 1, 2], [0, 2, 4], [1, 0, 8], [1, 1, 16], [1, 2, 32], [0, 3, 64], [1, 3, 128]], R = []; for (let y = 0; y < h; y += 4) { let s = ''; for (let x = 0; x < w; x += 2) { let b = 0; for (const [dx, dy, v] of BIT) if (on[(y + dy) * w + x + dx]) b |= v; s += String.fromCharCode(0x2800 + b); } R.push(s); }
  T.art = R.join('\n'); e.textContent = T.art; const n = $('ty-n'); if (n) n.textContent = `${[...T.art].length} characters`;
}
const TABS = [['fonts', 'Fonts'], ['sym', 'Symbols'], ['combo', 'Combos'], ['art', 'Dot art'], ['make', 'Make a font']];
function page() {
  const box = `<label class="f">Your text<textarea id="ty-text" placeholder="Type something" rows="2">${esc(T.text)}</textarea></label>`;
  return `<section class="ty"><h2 class="bar">Fonts</h2><div class="row seg tyseg">${TABS.map(([k, n]) => `<button data-ty="tab:${k}" class="${T.tab === k ? 'on' : ''}" aria-pressed="${T.tab === k}">${n}</button>`).join('')}</div>
  ${T.tab === 'art' ? artTab() : T.tab === 'make' ? box + maker() : `${box}<div class="row"><button data-ty="mine">Use my name</button><button data-ty="copytext"${T.text ? '' : ' disabled'}>Copy</button><button data-ty="puttext"${T.text ? '' : ' disabled'}>Use it</button><button data-ty="clear"${T.text ? '' : ' disabled'}>Clear</button></div>${pickBox()}
  ${T.tab === 'fonts' ? `<div class="row tytags">${TAGS.map(([k, n]) => `<button data-ty="tag:${k}" class="${T.tag === k ? 'on' : ''}" aria-pressed="${T.tag === k}">${n}</button>`).join('')}</div><p class="hint">Tap one to copy it.</p><div id="ty-rows">${rows()}</div><p class="hint">These are symbols that look like letters. Some apps leave a few out, and screen readers can’t always read them, so keep your username plain.</p>`
    : `<label class="ck"><input type="checkbox" id="ty-add"${T.add ? ' checked' : ''}>Tapping adds it to my text</label><label class="f">Find<input id="ty-find" value="${esc(T.find)}" placeholder="heart, night, music" autocomplete="off"></label>${T.tab === 'sym' ? `<div class="row tytags">${SYM.map(([n], i) => `<button data-ty="to:${i}">${n}</button>`).join('')}</div>` : ''}<div id="ty-last">${lastHtml()}</div><div id="ty-found">${found()}</div>`}`}</section>`;
}
const again = () => K().form();
const DO = {
  tab: v => { T.tab = v; again(); if (v === 'art') art(); }, tag: v => { T.tag = v; again(); }, copy: (v, b) => copy(b.dataset.s), use: (v, b) => put(b.dataset.s), copytext: () => copy(T.text), puttext: () => put(T.text), clear: () => { T.text = ''; again(); $('ty-text')?.focus(); },
  to: i => { T.find = ''; const e = $('ty-find'); if (e) e.value = ''; $('ty-found').innerHTML = found(); $('sy-' + SYM[+i][0].replace(/\W/g, ''))?.scrollIntoView({ block: 'start' }); },
  mine: () => { const s = K().un(K().V(K().P(), A().state().app)('name')); T.text = s === 'Your name' ? '' : s; again(); if (!T.text) A().toast('Add your name on the Profile page first.'); },
  fav: v => { const f = st().fav, i = f.indexOf(v); i < 0 ? f.push(v) : f.splice(i, 1); K().save(); $('ty-rows').innerHTML = rows(); document.querySelector(`[data-ty="fav:${v}"]`)?.focus({ preventScroll: true }); },
  sym: (v, b) => { const s = b.dataset.s; if (T.add) { const e = $('ty-text'), a = e.selectionStart ?? T.text.length, z = e.selectionEnd ?? a; T.text = T.text.slice(0, a) + s + T.text.slice(z); e.value = T.text; e.setSelectionRange(a + s.length, a + s.length); document.querySelectorAll('[data-ty=copytext],[data-ty=puttext],[data-ty=clear]').forEach(x => { x.disabled = false; }); copy(s, true); A().toast('Added'); } else copy(s); },
  around: (v, b) => { T.edit.l = b.dataset.l; T.edit.r = b.dataset.r; again(); }, copyout: () => copy(style(sample(), T.edit)), fresh: () => { T.edit = null; again(); },
  keep: () => { const m = T.edit; if (!m.n.trim()) m.n = LET[m.f][0] + ' mix'; const L = st().mine, i = L.findIndex(x => x.id === m.id); K().edit(() => { i < 0 ? st().mine.unshift(structuredClone(m)) : (st().mine[i] = structuredClone(m)); T.tab = 'fonts'; T.tag = 'all'; }); T.edit = null; A().toast(i < 0 ? 'Your font is at the top of the list' : 'Saved'); },
  edit: v => { T.edit = structuredClone(st().mine.find(x => x.id === v)); T.tab = 'make'; again(); $('edit').scrollTop = 0; }, gone: () => { const id = T.edit.id; K().edit(() => { const t = st(); t.mine = t.mine.filter(x => x.id !== id); T.tab = 'fonts'; }); T.edit = null; again(); A().toast('Deleted. Undo brings it back.'); },
  pic: v => { T.pic = +v; again(); art(); }, copyart: () => { if (T.art) copy(T.art); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-ty]'); if (!b || b.disabled) return; const v = b.dataset.ty, i = v.indexOf(':'); DO[i < 0 ? v : v.slice(0, i)](v.slice(i + 1), b); });
document.addEventListener('input', e => { const t = e.target;
  if (t.id === 'ty-text') { const was = !!T.text; T.text = t.value; if (was !== !!T.text) document.querySelectorAll('[data-ty=copytext],[data-ty=puttext],[data-ty=clear]').forEach(x => { x.disabled = !T.text; }); if ($('ty-rows')) $('ty-rows').innerHTML = rows(); if ($('tm-out')) $('tm-out').textContent = style(sample(), T.edit); }
  else if (t.id === 'ty-find') { T.find = t.value; $('ty-found').innerHTML = found(); }
  else if (t.id === 'ty-cols' || t.id === 'ty-light') { T[t.id.slice(3)] = +t.value; t.previousElementSibling.textContent = t.id === 'ty-cols' ? t.value + ' letters' : t.value; art(); }
  else if (t.dataset?.tm && t.tagName === 'INPUT') { T.edit[t.dataset.tm] = t.value; $('tm-out').textContent = style(sample(), T.edit); } else if (t.dataset?.tl) { if (t.value) T.edit.map[t.dataset.tl] = t.value; else delete T.edit.map[t.dataset.tl]; $('tm-out').textContent = style(sample(), T.edit); } });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'ty-to') T.to = t.value; else if (t.id === 'ty-add') T.add = t.checked; else if (t.id === 'ty-inv') { T.inv = t.checked; art(); } else if (t.dataset?.tm && t.tagName === 'SELECT') { T.edit[t.dataset.tm] = t.value; again(); } });
window.FacadeType = { page, style, FONTS, LET, SYM, COMBO, after: () => { if (T.tab === 'art' && $('ty-art') && !$('ty-art').textContent) art(); } };
})();
