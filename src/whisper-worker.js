/* Site Walk · clean transcript worker.
   Runs OpenAI Whisper (English) on this iPad with transformers.js. The model downloads once (needs signal),
   then it is kept on the iPad (Cache Storage) and works with no signal. */
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
let T = null, asr = null, cfg = null;
const say = m => self.postMessage(m);
async function load(m) {
  if (asr) { say({ type: 'ready', cfg }); return; }
  T = T || await import(LIB);
  T.env.allowLocalModels = false;
  T.env.useBrowserCache = true;
  let last = 0;
  const progress_callback = p => {
    if (p.status !== 'progress') return;
    const now = Date.now(); if (now - last < 300) return; last = now;
    say({ type: 'progress', file: p.file, loaded: p.loaded, total: p.total });
  };
  const tries = [];
  if (m.webgpu) tries.push({ model: 'onnx-community/whisper-small.en', device: 'webgpu', dtype: { encoder_model: 'fp32', decoder_model_merged: 'q4' }, label: 'Whisper small (English) · GPU' });
  tries.push({ model: 'onnx-community/whisper-small.en', device: 'wasm', dtype: 'q8', label: 'Whisper small (English) · CPU' });
  tries.push({ model: 'onnx-community/whisper-base.en', device: 'wasm', dtype: 'q8', label: 'Whisper base (English) · CPU' });
  let err = null;
  for (const t of tries) {
    try {
      say({ type: 'status', text: `Loading ${t.label}…` });
      asr = await T.pipeline('automatic-speech-recognition', t.model, { device: t.device, dtype: t.dtype, progress_callback });
      await asr(new Float32Array(16000));            // warm-up: also pulls every runtime file into the offline cache
      cfg = { model: t.model, device: t.device, label: t.label };
      break;
    } catch (x) { err = x; asr = null; say({ type: 'status', text: `${t.label} didn't load (${String(x && x.message || x).slice(0, 120)}); trying the next option…` }); }
  }
  if (!asr) throw err || new Error('no speech model could load');
  say({ type: 'ready', cfg });
}
self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.type === 'load') await load(m);
    else if (m.type === 'run') {
      const out = await asr(m.audio, { chunk_length_s: 30, stride_length_s: 5, return_timestamps: true });
      say({ type: 'result', id: m.id, text: out.text, chunks: (out.chunks || []).map(c => ({ ts: c.timestamp, text: c.text })) });
    }
  } catch (x) { say({ type: 'error', id: m.id, msg: String(x && x.message || x) }); }
};
