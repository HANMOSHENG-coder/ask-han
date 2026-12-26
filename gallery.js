'use strict';
const modes = [...document.querySelectorAll('[data-mode]')];
const links = [...document.querySelectorAll('.jump a')];
const progress = document.querySelector('.progress');
const toolbar = document.querySelector('.galleryTools');
const plates = [...document.querySelectorAll('.plate')];

// Keep the first visible photograph in view when changing display density.
function switchLayout(mode) {
  const current = document.querySelector('[data-mode][aria-pressed=true]');
  if (current.dataset.mode === mode) return;
  const top = toolbar.getBoundingClientRect().bottom;
  const anchor = plates.find(plate => plate.getBoundingClientRect().bottom > top);
  const before = anchor?.getBoundingClientRect().top;
  document.body.classList.toggle('large', mode === 'large');
  modes.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
  if (anchor && before < innerHeight) {
    const offset = anchor.getBoundingClientRect().top - Math.max(before,top+8);
    window.scrollBy({top:offset,behavior:'instant'});
  }
  update();
}
modes.forEach(button => button.onclick = () => switchLayout(button.dataset.mode));
let frame = 0;
function update(){
  frame = 0;
  const height = document.documentElement.scrollHeight-innerHeight;
  progress.style.transform='scaleX('+Math.max(0,Math.min(scrollY/Math.max(1,height),1))+')';
  const active = document.querySelector('#brand').getBoundingClientRect().top < innerHeight*.42 ? 1 : 0;
  links.forEach((link,i) => {
    if (active === i) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function schedule(){
  if(!frame) frame=requestAnimationFrame(update);
}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
addEventListener('pageshow',schedule);
update();
