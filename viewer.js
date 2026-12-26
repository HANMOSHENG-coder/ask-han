'use strict';
(() => {
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');

// Keep the viewer in page order. The photo series has no visible captions.
const collections = [];
const photos = all('.album [data-photo]');
const sleeves = all('.sleeve');
if (photos.length) {
  collections.push({items:photos.map(btn=>[btn.dataset.photo, btn.querySelector('img').alt])});
  collections.push({items:[['planets-2025',$('#planets img').alt]]});
}
if (sleeves.length) {
  collections.push({items:sleeves.map(btn=>[btn.dataset.photo,btn.querySelector('img').alt])});
}
const reports = all('.reports img');
const reportSet = {items:reports.map(img=>[(img.dataset.asset||img.getAttribute('src')).split('/').pop().split('.')[0],img.alt])};
if(reports.length) collections.push(reportSet);
const viewer = $('#viewer');
const originalLabel=viewer.getAttribute('aria-label');
let currentPhoto=0, collection=collections[0];
function showImage(index){
  const {items}=collection;
  currentPhoto=(index+items.length)%items.length;
  const [id,alt]=items[currentPhoto];
  viewer.classList.toggle('single',items.length===1);
  viewer.classList.toggle('report',collection===reportSet);
  viewer.setAttribute('aria-label',collection===reportSet ? alt : originalLabel);
  $('#fullImage').alt=alt;
  $('#fullImage').src='images/'+id+'.webp';
  $('#photoIndex').textContent=items.length>1?(collection===reportSet?alt+'　':'')+pad(currentPhoto+1)+' / '+pad(items.length):'';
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
