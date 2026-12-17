Hatty Focus local background cutout engine
========================================
The worker runs model inference locally in the browser, single-threaded through
WebAssembly. No photo bytes or masks are transmitted to a network service.
Files are loaded on demand when Auto AI is used, from the preview/site origin.
The payload is about 16 MB unpacked. Use HTTP(S) rather than file://.
The browser needs Web Workers and WebAssembly SIMD. First use takes longer on
cold cache or low-end hardware. If it cannot run, the photo remains unchanged;
the in-app Brush and Color tools are still available.

Model: U²-NetP, original U²-Net project (Apache-2.0), authors Xuebin Qin et al.
  Project revision: ac7e1c817ecab7c7dff5ce6b1abba61cd213ff29
  https://github.com/xuebinqin/U-2-Net/tree/ac7e1c817ecab7c7dff5ce6b1abba61cd213ff29
  ONNX build distributed as u2netp.onnx by the rembg project:
  https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx
  SHA-256 309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8
  LICENSE-U2Net.txt is copied from the original U²-Net project revision above.

Runtime: Microsoft ONNX Runtime Web 1.20.1 (MIT).
  https://www.npmjs.com/package/onnxruntime-web/v/1.20.1
  ort.wasm.min.js, ort-wasm-simd-threaded.mjs, and the corresponding WASM were
  extracted unchanged from that package. LICENSE-onnxruntime.txt and
  THIRD-PARTY-NOTICES-onnxruntime.txt are from Microsoft’s v1.20.1 release.

worker.js is the Hatty Focus integration; no remote engine fallback is used.
