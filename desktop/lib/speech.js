// The speech model that writes captions. Downloaded once from Hugging Face, then used from this computer.
const fs = require('fs'), fsp = fs.promises, path = require('path');
const REPO = 'onnx-community/whisper-base_timestamped', MB = 80;
const LIST = ['config.json', 'generation_config.json', 'preprocessor_config.json', 'tokenizer.json', 'tokenizer_config.json', 'onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx'];
class Speech {
  constructor(dir, get) { this.dir = path.join(dir, 'speech'); this.get = get; this.ctl = null; }
  file(p) { return LIST.includes(p) ? path.join(this.dir, p) : null; }
  ready() { return { mb: MB, ready: LIST.every(f => fs.existsSync(path.join(this.dir, f))) }; }
  // each file is written under another name first, so half a download never looks finished
  async fetch(tell) {
    if (this.ctl) return false; const ctl = this.ctl = new AbortController(); let done = 0; const all = MB * 1e6;
    try {
      await fsp.mkdir(path.join(this.dir, 'onnx'), { recursive: true });
      for (const f of LIST) {
        const to = path.join(this.dir, f); if (fs.existsSync(to)) { done += (await fsp.stat(to)).size; continue; }
        const r = await this.get(`https://huggingface.co/${REPO}/resolve/main/${f}`, { signal: ctl.signal }); if (!r.ok) throw new Error(`${f} ${r.status}`); const h = await fsp.open(to + '.part', 'w'); let got = 0;
        try { for await (const b of r.body) { await h.write(b); got += b.length; done += b.length; tell?.(Math.min(.99, done / all)); } } finally { await h.close(); }
        const want = +r.headers.get('content-length'); if (want && !r.headers.get('content-encoding') && want !== got) throw new Error(f + ' was cut short'); await fsp.rename(to + '.part', to);
      }
      return true;
    } catch (e) { console.warn('speech model:', e.message); return false; } finally { this.ctl = null; }
  }
  stop() { this.ctl?.abort(); }
}
module.exports = { Speech, LIST };
