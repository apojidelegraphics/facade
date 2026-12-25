// Turns speech into words with their times. Runs beside the app so the window never freezes, and nothing leaves the computer.
// The model is Whisper by OpenAI (MIT), prepared by onnx-community. The app downloads it once, into /models/.
import { pipeline, env } from './vendor/transformers.mjs';
env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = '/models/'; env.useBrowserCache = false; env.useWasmCache = false;
const at = new URL('./vendor/', import.meta.url).href; env.backends.onnx.wasm.wasmPaths = { mjs: at + 'ort-wasm-simd-threaded.mjs', wasm: at + 'ort-wasm-simd-threaded.wasm' }; env.backends.onnx.wasm.numThreads = 1;
let ear = null;
onmessage = async ({ data: { pcm } }) => {
  try {
    ear ||= await pipeline('automatic-speech-recognition', 'speech', { device: 'wasm', dtype: 'q8' });
    // half a minute at a time, so there is progress to show. Each piece starts a little early and the middle of the overlap decides who keeps a word
    const R = 16000, STEP = 25, EDGE = 2.5, T = pcm.length / R, words = [];
    for (let s = 0; s < T; s += STEP) {
      postMessage({ p: s / T }); const a = Math.max(0, s - EDGE), b = Math.min(T, s + STEP + EDGE), piece = pcm.slice(Math.floor(a * R), Math.floor(b * R)); let top = 0; for (let i = 0; i < piece.length; i += 4) top = Math.max(top, Math.abs(piece[i])); if (top < .01 || piece.length < R / 4) continue;
      const o = await ear(piece, { return_timestamps: 'word', task: 'transcribe' });
      for (const w of o.chunks || []) { const x = (w.timestamp[0] ?? 0) + a, y = (w.timestamp[1] ?? (w.timestamp[0] ?? 0) + .3) + a; if (x >= s - .001 && x < s + STEP) words.push({ text: w.text, timestamp: [x, Math.min(T, y)] }); }
    }
    postMessage({ p: 1 }); postMessage({ words });
  } catch (e) { postMessage({ err: String(e?.message || e).slice(0, 400) }); }
};
