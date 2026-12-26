'use strict';
(() => {
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');

// The gallery's DOM order is also its swipe order. The homepage cover is a single image.
const collections = all('.album').map(album => ({
  name:album.dataset.collection,
  items:[...album.querySelectorAll('button[data-photo]')].map(btn=>[
    btn.dataset.photo, btn.closest('figure').querySelector('figcaption').firstChild.textContent.trim(), btn.querySelector('img').alt
  ])
}));
const sleeves = all('.sleeve');
if (sleeves.length) {
  collections.push(
    {name:'HAN XIANG',items:[['touch','触摸星辰','张开双臂的人和蓝色的昴星团']]},
    {name:'DELTA STUDIO　/　2023',items:sleeves.map(item => [
      item.dataset.photo, item.dataset.title, item.querySelector('img').alt
    ])}
  );
} else {
  collections.push({name:'2025 · 韩享',items:[
    ['planets-2025','星球研究所合作摄影师','韩享的星球研究所合作摄影师证书，认证期至 2025 年 12 月 31 日']
  ]});
}
const viewer = $('#viewer');
let currentPhoto=0, collection=collections[0];
function showImage(index){
  const {name,items}=collection;
  currentPhoto=(index+items.length)%items.length;
  const [id,title,alt]=items[currentPhoto];
  const product=id.startsWith('cuktech-');
  viewer.classList.toggle('product-gallery',product);
  viewer.classList.toggle('single',items.length===1);
  $('#fullImage').alt=alt;
  $('#fullImage').src='images/'+id+(product?'.jpg':'.webp');
  $('#photoIndex').textContent=items.length===1?name:name+'   /   '+pad(currentPhoto+1)+' — '+pad(items.length);
  $('#photoTitle').textContent=title;
  if(!viewer.open) viewer.showModal();
  else if (sleeves.some(item=>item.dataset.photo===id)) viewer.dispatchEvent(new CustomEvent('posterchange',{detail:id}));
}
all('[data-photo]').forEach(btn=>btn.onclick=()=>{
  const selected=btn.dataset.photo;
  collection=collections.find(album=>album.items.some(([id])=>id===selected));
  showImage(collection.items.findIndex(([id])=>id===selected));
});
all('[data-step]').forEach(btn=>btn.onclick=()=>showImage(currentPhoto+Number(btn.dataset.step)));
viewer.addEventListener('keydown',event=>{
  if(collection.items.length===1)return;
  if(event.key==='ArrowLeft') showImage(currentPhoto-1);
  if(event.key==='ArrowRight') showImage(currentPhoto+1);
});
function swipe(el,change){
  let start;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchcancel',()=>{start=null},{passive:true});
  el.addEventListener('touchmove',e=>{if(e.touches.length!==1)start=null},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start || window.visualViewport?.scale>1) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>65 && Math.abs(dx)>Math.abs(dy)*1.7) change(dx<0?1:-1);
    start=null;
  },{passive:true});
}
swipe($('.canvas'),dir=>{if(collection.items.length>1)showImage(currentPhoto+dir)});
all('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
all('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d) return;
  const b=d.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();
}));
})();
