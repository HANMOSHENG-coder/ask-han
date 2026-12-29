// Loading this small entry point does not fetch a model. Only warm/search do.
(() => {
  'use strict';
  const src = document.currentScript?.src || document.baseURI;
  const workerURL = new URL('vendor/semantic/worker.js?v=11', src);
  const jobs = new Map();
  let worker, loading, online = false, sequence = 0;

  async function warm() {
    if (loading) return loading;
    if (!window.Worker || !window.WebAssembly || !window.DecompressionStream ||
        !window.BigInt64Array || workerURL.origin !== location.origin ||
        !['https:', 'http:'].includes(workerURL.protocol)) {
      return Promise.reject(new Error('Local semantic search is unavailable'));
    }
    const instance = new Worker(workerURL, {type: 'module', name: 'han-semantic'});
    worker = instance;
    loading = new Promise((resolve, reject) => {
      function fail() {
        if (instance !== worker) return;
        clearTimeout(deadline);
        instance.terminate();
        worker = loading = null;
        online = false;
        const message = new Error('Local semantic search failed');
        reject(message);
        for (const task of jobs.values()) {
          clearTimeout(task.timer);
          task.reject(message);
        }
        jobs.clear();
      }
      const deadline = setTimeout(fail, 60000);
      instance.onerror = instance.onmessageerror = fail;
      instance.onmessage = ({data}) => {
        if (data.ready) {
          clearTimeout(deadline);
          online = true;
          resolve();
          return;
        }
        if (!online) return fail();
        const task = jobs.get(data.request);
        if (!task) return;
        clearTimeout(task.timer);
        jobs.delete(data.request);
        if (data.error) task.reject(new Error(data.error));
        else task.resolve(data.hits);
      };
    });
    return loading;
  }

  async function search(question) {
    const text = String(question ?? '').trim().slice(0, 1024);
    if (!text) return [];
    await warm();
    return new Promise((resolve, reject) => {
      const request = ++sequence;
      const timer = setTimeout(() => {
        jobs.delete(request);
        reject(new Error('Semantic query timed out'));
      }, 15000);
      jobs.set(request, {resolve, reject, timer});
      worker.postMessage({request, text});
    });
  }
  window.HanSemantic = Object.freeze({ready: () => online, warm, search});
})();
