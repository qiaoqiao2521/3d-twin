import js from 'three/examples/jsm/libs/basis/basis_transcoder.js?url';
import wasm from 'three/examples/jsm/libs/basis/basis_transcoder.wasm?url';

// Keep asset imports static so Vite serves JavaScript URL exports during dev
// and emits hashed local files in either application's production base path.
export { js, wasm };
