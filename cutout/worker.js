/* Hatty Focus cutout: local inference only. Photo pixels never leave the browser. */
let session;
const side = 320, size = side * side;
async function loadSession() {
    if (session) return session;
    if (!self.ort) importScripts('./ort.wasm.min.js');
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.wasmPaths = new URL('./', self.location.href).href;
    session = await ort.InferenceSession.create(new URL('./u2netp.onnx', self.location.href).href, {
        executionProviders: ['wasm'], graphOptimizationLevel: 'all'
    });
    return session;
}
self.onmessage = async ({data}) => {
    try {
        const pixels = new Uint8ClampedArray(data.rgba);
        if (pixels.length !== size * 4) throw new Error('Invalid photo dimensions.');
        self.postMessage({stage:'loading'});
        const model = await loadSession();
        self.postMessage({stage:'segmenting'});
        const means = [0.485, 0.456, 0.406], deviations = [0.229, 0.224, 0.225];
        const input = new Float32Array(size * 3);
        let max = 1;
        for (let i=0;i<pixels.length;i+=4) max = Math.max(max,pixels[i],pixels[i+1],pixels[i+2]);
        for (let c=0;c<3;c++) for (let i=0;i<size;i++)
            input[c*size+i] = (pixels[i*4+c]/max - means[c])/deviations[c];
        const tensor = new ort.Tensor('float32',input,[1,3,side,side]);
        const results = await model.run({[model.inputNames[0]]:tensor});
        const values = results[model.outputNames[0]].data;
        if (values.length !== size) throw new Error('Unexpected cutout model output.');
        let min=1, peak=0;
        for (const v of values) { min=Math.min(min,v); peak=Math.max(peak,v); }
        if (!Number.isFinite(min) || !Number.isFinite(peak) || peak < 0.5 || peak-min < 0.18) {
            self.postMessage({uncertain:true});
            return;
        }
        const alpha=new Uint8ClampedArray(size);
        for (let i=0;i<size;i++) {
            const v=(values[i]-min)/(peak-min);
            alpha[i]=255*Math.max(0,Math.min(1,(v-0.035)/0.93));
        }
        self.postMessage({alpha:alpha.buffer,side},[alpha.buffer]);
    } catch (error) {
        self.postMessage({error:error?.message || String(error)});
    }
};
