import {openEncoder, createSearch} from './encoder.mjs';

async function asset(name) {
  const response = await fetch(new URL(name, import.meta.url), {
    mode: 'same-origin', credentials: 'omit', referrerPolicy: 'no-referrer',
    redirect: 'error', cache: 'force-cache'
  });
  if (!response.ok) throw new Error('Asset unavailable');
  return response;
}

async function gunzip(name) {
  const packed = await asset(name);
  const stream = packed.body.pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function initialize() {
  const [wasm, model, vocab, rows, bytes] = await Promise.all([
    gunzip('ort-wasm.bin'), gunzip('bge-q8.bin'), asset('vocab.txt').then(r => r.text()),
    asset('facts-1.json').then(r => r.json()), asset('facts-1.bin').then(r => r.arrayBuffer())
  ]);
  const encode = await openEncoder(wasm, model, vocab);
  const search = createSearch(encode, rows, new Float32Array(bytes));
  // Run a first forward pass. Ready means the browser can actually infer.
  await encode('韩享');
  let queue = Promise.resolve();
  self.onmessage = ({data: {request, text}}) => {
    queue = queue.then(async () => {
      try {
        self.postMessage({request, hits: await search(text)});
      } catch {
        self.postMessage({request, error: 'Semantic inference failed'});
      }
    });
  };
  self.postMessage({ready: true});
}
initialize().catch(() => self.postMessage({error: 'Semantic engine unavailable'}));
