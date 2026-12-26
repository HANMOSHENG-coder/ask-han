'use strict';
const progress = document.querySelector('.progress');
const language = document.querySelector('.language');
const photos = [...document.querySelectorAll('.plate, #planets')];
let frame = 0;
function update(){
  frame = 0;
  const height = document.documentElement.scrollHeight-innerHeight;
  const active = photos.find(el=>el.getBoundingClientRect().bottom>innerHeight*.45);
  const hash = active && scrollY>100 ? '#'+active.id : '';
  if(language.hash!==hash) language.hash=hash;
  progress.style.transform='scaleX('+Math.max(0,Math.min(scrollY/Math.max(1,height),1))+')';
}
function schedule(){
  if(!frame) frame=requestAnimationFrame(update);
}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
addEventListener('pageshow',schedule);
update();
