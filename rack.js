'use strict';
(() => {
  const english = document.documentElement.lang==='en';
  const rack = document.querySelector('.rack');
  const stage = rack.querySelector('.sleeves');
  const prints = [...stage.children];
  const count = prints.length;
  const indicator = rack.querySelector('.rackPosition');
  const marks = prints.map(()=>indicator.appendChild(document.createElement('i')));
  const motionOff = matchMedia('(prefers-reduced-motion: reduce)');
  const wrap = value => ((value % count) + count) % count;
  const distance = value => wrap(value + count/2) - count/2;
  const clamp = (value, low, high) => Math.max(low, Math.min(value, high));
  let position = 0, target = 0, speed = 0, selected = -1;
  let spacing = 1, size = 1, frame = 0, lastFrame = 0;
  let press = null, ignoreClick = false;

  function render() {
    const active = wrap(Math.round(position));
    prints.forEach((print, i) => {
      const d = distance(i-position), depth = Math.abs(d);
      const lean = Math.min(depth,1);
      const shift = spacing * (d - Math.sign(d)*Math.max(depth-1,0)*.42);
      const angle = Math.sign(d)*(lean*43 + Math.max(depth-1,0)*12);
      const scale = 1 - .16*lean - .15*Math.max(depth-1,0);
      const fade = clamp((count/2-depth)*3.2,0,1);
      print.style.setProperty('--fold',(-shift*.63)+'px');
      print.style.transform = 'translate3d('+shift+'px,0,0) perspective('+(size*3.4)+'px) rotateY('+angle+'deg) scale('+scale+')';
      print.style.opacity = (1 - .23 * depth) * fade;
      print.style.zIndex = Math.round((count-depth)*100);
    });
    if(active === selected) return;
    selected = active;
    prints.forEach((print,i) => {
      marks[i].classList.toggle('current',i===active);
      print.tabIndex = i===active ? 0 : -1;
      print.setAttribute('aria-label',english ? (i===active?'Enlarge poster ':'Show poster ')+(i+1) : (i===active?'放大':'切换到')+'第 '+(i+1)+' 张海报');
      print.setAttribute('aria-current',String(i===active));
    });
  }
  function measure(){
    size = prints[0].offsetWidth;
    spacing = size * (stage.clientWidth < 600 ? .85 : .97);
    render();
  }
  measure();
  new ResizeObserver(measure).observe(stage);

  // Closed-form critically damped spring. A new press can take over any in-flight frame.
  function settle(now) {
    frame = 0;
    const dt = Math.min(.05, Math.max(0, (now-lastFrame)/1000));
    lastFrame = now;
    const omega = 28;
    const x = position-target, c = speed+omega*x;
    const decay = Math.exp(-omega*dt);
    speed = (speed-omega*c*dt)*decay;
    position = target + (x+c*dt)*decay;
    if (Math.abs(target-position)<.0008 && Math.abs(speed)<.04) {
      position=target;
      speed=0;
    } else frame=requestAnimationFrame(settle);
    render();
  }
  function go(to,instant=false) {
    target = to;
    if (instant || motionOff.matches) {
      cancelAnimationFrame(frame);
      frame=0;
      position=target;
      speed=0;
      render();
    } else if (!frame) {
      lastFrame=performance.now();
      frame=requestAnimationFrame(settle);
    }
  }
  function step(direction,instant) {
    if (press) return;
    go(target+direction,instant);
  }
  rack.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    step(e.key==='ArrowLeft'?-1:1,true);
    if(stage.contains(document.activeElement)) prints[selected].focus({preventScroll:true});
  });
  stage.addEventListener('click',e=>{
    const print=e.target.closest('.sleeve');
    if (!print) return;
    if (ignoreClick && e.detail) {
      e.stopPropagation();
      ignoreClick=false;
      return;
    }
    const index=prints.indexOf(print);
    if (index===selected && !frame) return;
    e.stopPropagation();
    go(Math.round(position+distance(index-position)),e.detail===0);
  },true);
  stage.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || press) return;
    ignoreClick=false;
    cancelAnimationFrame(frame);
    frame=0;
    press={id:e.pointerId, x:e.clientX, y:e.clientY, start:position, t:e.timeStamp, dragging:false};
  });
  window.addEventListener('pointermove',e=>{
    if (!press || press.id!==e.pointerId) return;
    const dx=e.clientX-press.x;
    if (!press.dragging) {
      if(Math.abs(dx)<5 || Math.abs(dx)<Math.abs(e.clientY-press.y)) return;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('dragging');
      press.dragging=true;
      ignoreClick=true;
      speed=0;
    }
    const next=press.start-dx/spacing;
    const dt=e.timeStamp-press.t;
    if (dt>0) speed = .35*speed+.65*(next-position)*1000/dt;
    press.t=e.timeStamp;
    position=next;
    render();
  },{passive:true});
  function release(e) {
    if (!press || (e.pointerId!=null && e.pointerId!==press.id)) return;
    const moved=press.dragging;
    if(e.type!=='pointerup' || e.timeStamp-press.t>80) speed=0;
    press=null;
    stage.classList.remove('dragging');
    if(!moved) {
      if (position!==target) go(target);
      return;
    }
    speed=clamp(speed,-11,11);
    const lead=motionOff.matches ? 0 : clamp(speed*.115,-.87,.87);
    go(Math.round(position+lead));
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  window.addEventListener('blur',release);
  // Touch implicitly captures on the pressed child. Ignore its bubbling loss
  // when the stage takes over a horizontal drag.
  stage.addEventListener('lostpointercapture',e=>{if(e.target===stage) release(e)});
  document.querySelector('#viewer').addEventListener('posterchange',e=>{
    const i=prints.findIndex(p=>p.dataset.photo===e.detail);
    if(i!==-1)go(i,true);
  });
})();
