/** Zet de rekenmotor voor de stemmen klaar. Hij komt uit het pakket onnxruntime-web en laadt pas als iemand de stemmen gebruikt. */
import { copyFileSync, mkdirSync } from 'node:fs';
const van = new URL('../node_modules/onnxruntime-web/dist/', import.meta.url), naar = new URL('../dist/stem/v1/ort/', import.meta.url); mkdirSync(naar, { recursive: true });
for (const f of ['ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm', 'ort.jspi.min.mjs', 'ort-wasm-simd-threaded.jspi.mjs', 'ort-wasm-simd-threaded.jspi.wasm']) copyFileSync(new URL(f, van), new URL(f, naar));
