// Local OCR only. Load the worker, one WASM build and LSTM models on demand.
(() => {
  'use strict';
  const assets = new URL('vendor/ocr/', document.currentScript?.src || document.baseURI);
  const errors = {
    type: ['请使用 PNG、JPEG 或 WebP 截图。','Choose a PNG, JPEG or WebP screenshot.'],
    size: ['单张截图请控制在 15 MB、3200 万像素以内。','Keep each image under 15 MB and 32 megapixels.'],
    image: ['无法读取图片，请换一张清晰的截图。','Could not read this image. Try another screenshot.'],
    load: ['本地识图组件加载失败，请检查网络或直接粘贴文字。','The local text reader could not load. Check your connection or paste the text.'],
    empty: ['没有识别出清晰文字，请截取岗位描述或粘贴文字。','No clear text found. Capture the description or paste the text.'],
    timeout: ['识别超时，请截取岗位描述或粘贴文字。','Reading timed out. Capture just the description or paste the text.']
  };
  function error(code) {
    const message = errors[code][document.documentElement.lang === 'en' ? 1 : 0];
    return Object.assign(new Error(message), {code});
  }
  function check(signal) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  }
  async function decode(file) {
    if (!(file instanceof Blob) || !file.size) throw error('image');
    if (file.size > 15 * 1024 * 1024) throw error('size');
    const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const magic = String.fromCharCode(...header);
    if (!(magic.startsWith('\x89PNG\r\n\x1a\n') || magic.startsWith('\xff\xd8\xff') ||
          (magic.startsWith('RIFF') && magic.slice(8) === 'WEBP'))) throw error('type');
    const img = new Image();
    const url = URL.createObjectURL(file);
    try {
      img.src = url;
      await img.decode();
    } catch (_) {
      throw error('image');
    } finally {
      URL.revokeObjectURL(url);
    }
    const {naturalWidth:w,naturalHeight:h} = img;
    if (w*h > 32000000 || Math.max(w,h)>32768) throw error('size');
    if (w<36 || h<16) throw error('image');
    return img;
  }

  // Scan a narrow preview for text height and whitespace. Split long screenshots
  // between lines so words are not dropped or duplicated at page boundaries.
  function layout(img) {
    const w=img.naturalWidth, h=img.naturalHeight;
    const preview = document.createElement('canvas');
    const pw=preview.width=Math.min(w,240), ph=preview.height=Math.min(h,4096);
    const ctx=preview.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,pw,ph);
    ctx.drawImage(img,0,0,pw,ph);
    const pixels=ctx.getImageData(0,0,pw,ph).data;
    let light=0;
    for(let n=1;n<pixels.length;n+=4) if(pixels[n]>128) light++;
    const dark=light<pw*ph/2;
    const energy=[], runs=[];
    let run=0;
    for(let y=0;y<ph;y++){
      let sum=0;
      for(let x=1;x<pw;x++){
        const n=(y*pw+x)*4+1;
        sum+=Math.abs(pixels[n]-pixels[n-4]);
      }
      energy.push(sum);
      if(sum>pw) run++;
      else if(run){
        if(run>=3 && run<ph*.18) runs.push(run*h/ph);
        run=0;
      }
    }
    if (!energy.some(v=>v>pw)) throw error('empty');
    runs.sort((a,b)=>a-b);
    const lineHeight=runs[Math.floor(runs.length*.6)] || Math.min(34,w/32);
    const scale=Math.min(2.5, 2100/w, Math.max(.55,34/lineHeight));
    const step=Math.max(1,Math.floor(Math.min(2400,3300000/(w*scale))/scale));
    const cuts=[0];
    while(h-cuts.at(-1)>step){
      const end=Math.floor((cuts.at(-1)+step)*ph/h);
      let split=end,score=Infinity;
      for(let y=end;y>end-step*ph/h*.22;y--){
        const value=energy[y-1]+2*energy[y]+energy[y+1]+.01*(end-y);
        if(value<score){score=value;split=y}
      }
      cuts.push(Math.max(cuts.at(-1)+1,Math.round(split*h/ph)));
    }
    cuts.push(h);
    return {dark,scale,cuts};
  }
  async function page(img,top,bottom,{dark,scale}) {
    const canvas=document.createElement('canvas');
    const w=Math.round(img.naturalWidth*scale),h=Math.round((bottom-top)*scale);
    canvas.width=w+32;canvas.height=h+32;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,0,top,img.naturalWidth,bottom-top,16,16,w,h);
    if(dark){
      const image=ctx.getImageData(16,16,w,h);
      const pix=image.data;
      for(let i=0;i<pix.length;i+=4)pix[i]=pix[i+1]=pix[i+2]=255-pix[i+1];
      ctx.putImageData(image,16,16);
    }
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    canvas.width=canvas.height=0;
    if(!blob)throw error('image');
    return new Uint8Array(await blob.arrayBuffer());
  }

  // Tesseract.js 7 worker protocol. Owning the worker directly lets us abort
  // model downloads as well as recognition, and discard its whole filesystem.
  function send(worker, action, payload, progress, signal) {
    check(signal);
    let timer, cancel;
    return new Promise((resolve,reject)=>{
      cancel=()=>reject(new DOMException('Aborted','AbortError'));
      timer=setTimeout(()=>reject(error('timeout')),60000);
      signal?.addEventListener('abort',cancel,{once:true});
      worker.onerror=e=>{e.preventDefault();reject(error('load'))};
      worker.onmessage=({data:{status,data}})=>{
        if(status==='progress')progress(data.progress);
        else if(status==='resolve')resolve(data);
        else if(status==='reject')reject(error(action==='recognize'?'image':'load'));
      };
      worker.postMessage({action,payload,workerId:'han',jobId:action},payload.image?[payload.image.buffer]:[]);
    }).finally(()=>{
      clearTimeout(timer);
      signal?.removeEventListener('abort',cancel);
    });
  }

  function normalize(text) {
    return text.replace(/[ \t]+/g,' ')
      .replace(/\bAl(?=GC\b|\b)/g,'AI')
      .replace(/ +(?=[，。！？；：、)）])/g,'')
      .replace(/([\u3400-\u9fff，。！？；：、]) +(?=[\u3400-\u9fff，。！？；：、])/g,'$1')
      .split(/\r?\n/).map(line=>line.trim()).filter(Boolean).join('\n');
  }
  async function read(file,onProgress=()=>{},signal){
    let worker, last=-1;
    function report(n) {
      if(!Number.isFinite(n) || n<=last)return;
      last=Math.min(1,n);
      onProgress(last);
    }
    check(signal);
    report(0);
    const img=await decode(file);
    try {
      check(signal);
      const plan=layout(img);
      report(.04);
      if(!window.Worker || !window.WebAssembly || !/^https?:$/.test(assets.protocol) ||
         assets.origin!==location.origin)throw error('load');
      const simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]));
      const corePath=new URL(simd?'tesseract-core-simd-lstm.js':'tesseract-core-lstm.js',assets).href;
      // Restart for language changes. Reinitializing a live WASM instance
      // after recognition can leave stale dictionary pointers in this build.
      async function start(langs,progress){
        worker?.terminate();
        worker=new Worker(new URL('worker.min.js',assets));
        const options={langPath:assets.href,cachePath:'han-v7.1',lstmOnly:true};
        await send(worker,'load',{options:{lstmOnly:true,corePath}},f=>progress(.35*f),signal);
        await send(worker,'loadLanguage',{langs,options},f=>progress(.35+.5*f),signal);
        await send(worker,'initialize',{langs,oem:1},f=>progress(.85+.15*f),signal);
      }
      await start(['chi_sim'],f=>report(.04+.28*f));
      const parts=[];
      const count=plan.cuts.length-1;
      for(let i=0;i<count;i++){
        check(signal);
        const image=await page(img,plan.cuts[i],plan.cuts[i+1],plan);
        const options={tessedit_pageseg_mode:'6', user_defined_dpi:'240'};
        const recognize=(image,start,end)=>send(worker,'recognize',{image,options,output:{text:true}},
          f=>report(.32+.67*(i+start+(end-start)*f)/count),signal);
        // chi_sim reads mixed Chinese and Latin text. Adding English to a
        // Chinese JD can turn short Chinese phrases into Latin letters.
        let data=await recognize(image,0,i===0 ? .6 : 1);
        if(i===0){
          const latin=(data.text.match(/[a-z]/gi)||[]).length;
          const han=(data.text.match(/[\u3400-\u9fff]/g)||[]).length;
          if(latin>Math.max(20,han*10)){
            await start(['chi_sim','eng'],f=>report(.32+.67*(.6+.1*f)/count));
            data=await recognize(await page(img,plan.cuts[i],plan.cuts[i+1],plan),.7,1);
          }
        }
        parts.push(data.text);
        report(.32+.67*(i+1)/count);
      }
      const text=normalize(parts.join('\n'));
      if((text.match(/[\u3400-\u9fffA-Za-z]/g)||[]).length<3)throw error('empty');
      report(1);
      return text;
    } catch(err) {
      if(err.name==='AbortError'||Object.hasOwn(errors,err.code)) throw err;
      throw error('load');
    } finally {
      worker?.terminate();
      img.removeAttribute('src');
    }
  }
  window.HanOCR=Object.freeze({read});
})();
