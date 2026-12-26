// Shared by the offline indexer and browser worker. No provider, proxy or CDN.
import * as ort from './ort.wasm.bundle.min.mjs';

export const dimension = 512;

// BGE's Chinese BERT vocabulary uses single Han characters and WordPiece for
// other words. Fold Latin acronyms (e.g. PDF) to match the lowercase vocabulary.
function tokenizer(vocabulary) {
  const vocab = new Map(vocabulary.split(/\r?\n/).map((token, i) => [token, i]));
  const cls = vocab.get('[CLS]'), sep = vocab.get('[SEP]'), unk = vocab.get('[UNK]');
  if (cls !== 101 || sep !== 102 || unk !== 100 || vocab.get('a') !== 143)
    throw new Error('Invalid vocabulary');
  const boundaries = /([\p{Script=Han}\p{P}!-/:-@\[-`{-~])/gu;
  return text => {
    const words = text.normalize('NFKC').toLowerCase().replace(/[\p{C}\uFFFD]/gu, ' ')
      .replace(boundaries, ' $1 ').trim().split(/\s+/);
    const tokens = [cls];
    for (const word of words) {
      if (tokens.length >= 255) break;
      if (vocab.has(word)) {
        tokens.push(vocab.get(word));
        continue;
      }
      const chars = Array.from(word), parts = [];
      let start = 0;
      while (start < chars.length && chars.length <= 100) {
        let end = chars.length, id;
        for (; end > start; --end) {
          id = vocab.get((start ? '##' : '') + chars.slice(start, end).join(''));
          if (id !== undefined) break;
        }
        if (end === start) break;
        parts.push(id);
        start = end;
      }
      if (start === chars.length) tokens.push(...parts);
      else tokens.push(unk);
    }
    return [...tokens.slice(0, 255), sep];
  };
}

export async function openEncoder(wasmBytes, modelBytes, vocabulary) {
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
  ort.env.wasm.wasmPaths = {mjs: new URL('./ort-wasm-simd-threaded.mjs', import.meta.url)};
  ort.env.wasm.wasmBinary = wasmBytes;
  const tokenize = tokenizer(vocabulary);
  const session = await ort.InferenceSession.create(modelBytes, {
    executionProviders: ['wasm'], enableProfiling: false
  });
  return async text => {
    const ids = tokenize(text);
    const tensor = values => new ort.Tensor('int64', values, [1, ids.length]);
    const result = await session.run({
      input_ids: tensor(BigInt64Array.from(ids, BigInt)),
      attention_mask: tensor(new BigInt64Array(ids.length).fill(1n)),
      token_type_ids: tensor(new BigInt64Array(ids.length))
    });
    const output = result.last_hidden_state;
    // BGE dense embedding = first token, normalized before cosine comparison.
    const vector = output.data.slice(0, dimension);
    output.dispose();
    const length = Math.hypot(...vector);
    if (!Number.isFinite(length) || !length) throw new Error('Invalid embedding');
    for (let j = 0; j < dimension; ++j) vector[j] /= length;
    return vector;
  };
}

export function createSearch(encode, rows, vectors) {
  const expected = rows.reduce((count, row) => count + row.count, 0) * dimension;
  if (!rows.length || vectors.length !== expected) throw new Error('Index size mismatch');
  return async text => {
    const vector = await encode(text);
    let offset = 0;
    const hits = rows.map(({id, index, count}) => {
      // Answer and paraphrases all point at the same fact. Return it just once.
      let score = -1;
      for (let i = 0; i < count; ++i) {
        let similarity = 0;
        for (let j = 0; j < dimension; ++j) similarity += vector[j] * vectors[offset++];
        score = Math.max(score, similarity);
      }
      return {id, index, score: Math.min(score, 1)};
    });
    return hits.sort((a, b) => b.score - a.score);
  };
}
