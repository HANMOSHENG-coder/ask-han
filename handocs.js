// HanDocs home page, network sequence (art.js, motion.js and flow.js).
// The vector paths, travel curves and 8.4 s timing match the original.
(() => {
  'use strict'
  const gradient = (name, colors, direction='x2="0" y2="1"') =>
    `<linearGradient id="hd-${name}" ${direction}>${colors.split(' ').map((color,i,a) =>
      `<stop offset="${i/(a.length-1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`
  const diagonal='x2=".8" y2="1"', horizontal='x2="1" y2="0"'
  const art=document.createElementNS('http://www.w3.org/2000/svg','svg')
  art.setAttribute('width',0)
  art.setAttribute('height',0)
  art.setAttribute('aria-hidden','true')
  art.setAttribute('class','sprite hdArt')
  art.innerHTML=`<defs>
    ${gradient('sun','edc98e c2854a 784628',diagonal)}
    ${gradient('lip','ffe8b2 eec98a d79e58 b97439',diagonal)}
    ${gradient('pocket','efc180 c98946 854b2b')}
    ${gradient('snow','fffdf8 f6f4ee e9ebee cad2df',diagonal)}
    ${gradient('pearl','e3eaf1 b3c1d2 6b788d')}
    ${gradient('aluminum','73839a c7d0db d6e1ed 8995aa',horizontal)}
    ${gradient('steel','b9c5d6 76869a f0f3f7 99a9be')}
    ${gradient('frame','475369 172236 344053',diagonal)}
    ${gradient('glass','afc6e0 809dbe 597392 34496d',diagonal)}
    ${gradient('glass2','c4d9ea 92afcb 708cac 3f577b',diagonal)}
    ${gradient('jade','99dec9 4eb59e 29796b',diagonal)}
    <radialGradient id="hd-shade"><stop stop-color="#233052" stop-opacity=".29"/><stop offset=".58" stop-color="#4c648d" stop-opacity=".12"/><stop offset="1" stop-color="#536f9f" stop-opacity="0"/></radialGradient>
    <radialGradient id="hd-apricot"><stop stop-color="#d29851" stop-opacity=".38"/><stop offset="1" stop-color="#c2854a" stop-opacity="0"/></radialGradient>
    <radialGradient id="hd-afterglow"><stop stop-color="#5bc1aa" stop-opacity=".3"/><stop offset="1" stop-color="#60b59e" stop-opacity="0"/></radialGradient>
    <linearGradient id="hd-shine" x2="0" y2="1"><stop stop-color="white" stop-opacity=".6"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
    <linearGradient id="hd-light" x2="0" y2="1"><stop stop-color="#71ffe3" stop-opacity="0"/><stop offset="1" stop-color="#8bdbc8" stop-opacity=".8"/></linearGradient>
    <g id="hd-art-star"><path fill="currentColor" d="M0-12C1.7-3 3-1.7 11 0 3 1.7 1.7 3 0 12-1.7 3-3 1.7-11 0-3-1.7-1.7-3 0-12"/></g>
    <g id="hd-art-ok"><circle cy="2" r="22" fill="#087355" opacity=".26"/><circle r="22" fill="url(#hd-jade)" stroke="#fff" stroke-width="3"/><path d="m-9 0 6 6L10-7" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="4.7"/></g>

    <g id="hd-art-folder-back">
      <ellipse cy="82" rx="148" ry="24" fill="url(#hd-apricot)"/>
      <path d="M-95 61-98-44Q-99-62-81-62H-43C-32-62-28-47-17-47H81Q99-47 98-30L94 63Q93 80 77 80H-77Q-94 80-95 61" fill="url(#hd-pocket)" stroke="#e3b26e" stroke-width="2"/>
      <path d="M-94-26H94V59H-94z" fill="#814528" opacity=".5"/>
    </g>
    <g id="hd-art-sheet">
      <rect x="-55" y="-64" width="110" height="129" rx="9" fill="#7998c2" opacity=".21"/>
      <rect x="-54" y="-68" width="108" height="129" rx="8" fill="url(#hd-snow)" stroke="#cdd6e5" stroke-width="1.3"/>
      <g stroke="#b7c8de" stroke-linecap="round" stroke-width="4"><path d="M-40-48h45M-40-36H34M-40-24H25M-40-12H8M-40 0H35"/></g>
    </g>
    <g id="hd-art-stack">
      <use href="#hd-art-sheet" transform="translate(-32 -7) rotate(-18)"/>
      <g transform="translate(29 -13) rotate(16)">
        <use href="#hd-art-sheet"/>
        <rect x="10" y="-56" width="32" height="49" rx="3" fill="#f0f6ff"/>
        <circle cx="26" cy="-39" r="13" fill="none" stroke="#8ba8c9" stroke-width="7"/>
        <path d="M26-52a13 13 0 0 1 13 13" fill="none" stroke="#43638a" stroke-width="7"/>
      </g>
      <g transform="translate(-9 -28) rotate(-6)">
        <rect x="-55" y="-64" width="110" height="129" rx="9" fill="#7599cb" opacity=".32"/>
        <rect x="-54" y="-68" width="108" height="129" rx="8" fill="url(#hd-snow)" stroke="#cfdaea" stroke-width="1.3"/>
        <rect x="-41" y="-54" rx="3" width="40" height="8" fill="#4b6190"/>
        <path d="M-39-34h72M-39-24H-8M-39-12H-4M-39 0H-17" stroke="#bacbe4" stroke-width="4" stroke-linecap="round"/>
        <path d="M10 0v-12M22 0v-22M34 0v-16" stroke="#d39756" stroke-width="7" stroke-linecap="round"/>
      </g>
    </g>
    <g id="hd-art-folder-front">
      <path d="M-93 61-105-14Q-108-31-90-31H-36C-18-31-22-17-5-17H91Q109-17 105 1L93 64Q90 81 73 81H-73Q-91 81-93 61" fill="url(#hd-sun)" stroke="#b4763d" stroke-width="1.5"/>
      <path d="M-93 60-105-15Q-108-31-90-31H-36C-18-31-22-17-5-17H91Q109-17 105 1L93 61Q90 78 73 78H-73Q-91 78-93 60" fill="url(#hd-lip)" stroke="#f2c585" stroke-width="1.3"/>
      <path d="M-104-11Q-108-29-90-29H-36C-18-29-22-15-5-15H90Q107-15 104 1" stroke="#fff4ba" stroke-width="2.5" fill="none" opacity=".79"/>
      <path d="M-102-13Q-105-28-88-28H-36C-18-28-22-14-5-14H90Q106-14 103 1L100 16Q9 7-96 31Z" fill="url(#hd-shine)" opacity=".33"/>
      <g transform="translate(-25 5) scale(1.4)" fill="white">
        <path opacity=".49" d="m2 29.2 9.2 4.9 4.8-2.6v-9.7zM34 7.1 24.8 2.2 20 4.7v9.8z"/>
        <path d="M2 9.4 16 2v10.2L2 19.6zM20 23.8 34 16.4v10.2L20 34zM2 24 34 7.1v5.2L2 29.2z"/>
      </g>
    </g>
    <g id="hd-art-screen">
      <rect x="-37" y="-23" width="74" height="47" rx="4" fill="#234485" opacity=".22"/>
      <rect x="-38" y="-26" width="76" height="47" rx="4" fill="white"/>
      <path d="M-38-16v-6q0-4 4-4h68q4 0 4 4v6" fill="#eff3fa"/>
      <path d="M-32-21h.2m5 0h.2m5 0h.2" stroke="#9cb6dd" stroke-width="3" stroke-linecap="round"/>
      <path d="M-29-7H-6" stroke="#728cb4" stroke-width="4" stroke-linecap="round"/>
      <path d="M-29 1H-1M-29 7H-7M-29 13H-4" stroke="#cad7ee" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M9 11V5m9 6V-7m9 18V-1" stroke="#7795b7" stroke-width="6" stroke-linecap="round"/>
    </g>
    <g id="hd-art-laptop">
      <ellipse cy="43" rx="96" ry="13" fill="url(#hd-shade)"/>
      <rect x="-62" y="-49" width="124" height="82" rx="7" stroke="#98a3bd" stroke-width="1.3" fill="url(#hd-frame)"/>
      <rect x="-58" y="-44" width="116" height="72" rx="3.5" fill="url(#hd-glass2)"/>
      <circle cy="-46.5" r="1.3" fill="#8196b3"/>
      <use href="#hd-art-screen" y="-7"/>
      <path d="M-58 23v-64q0-3 3-3h69L-32 24Z" fill="url(#hd-shine)" opacity=".35"/>
      <path d="M-62 32H62L77 39v3q-1 4-9 4H-68q-8 0-9-4v-3Z" fill="url(#hd-aluminum)" stroke="#a0adc0" stroke-width=".9"/>
      <path d="M-62 32H62L76 39H-76Z" fill="url(#hd-pearl)"/>
      <path d="M-76 39H76" stroke="white" stroke-width="1.1"/>
      <path d="M-13 39H13Q13 42 9 42H-9Q-13 42-13 39" fill="#9eacbf"/>
    </g>
    <g id="hd-art-desktop">
      <ellipse cy="57" rx="68" ry="10" fill="url(#hd-shade)"/>
      <path d="M-12 18H12L16 51H-16Z" fill="url(#hd-steel)" stroke="#b5c3d4"/>
      <path d="M-15 49H15L29 53v3H-29v-3Z" fill="url(#hd-pearl)" stroke="#adbbcd"/>
      <rect x="-72" y="-57" width="144" height="91" rx="8" fill="url(#hd-pearl)" stroke="#a9b9cd"/>
      <path d="M-72 20v-69q0-8 8-8H64q8 0 8 8v69Z" fill="url(#hd-frame)"/>
      <rect x="-68" y="-53" width="136" height="69" rx="4" fill="url(#hd-glass)"/>
      <use href="#hd-art-screen" transform="translate(0 -17) scale(1.1)"/>
      <path d="M-68 13v-61q0-5 5-5H5L-40 16H-65Z" fill="url(#hd-shine)" opacity=".31"/>
      <circle cy="27" r="2.8" fill="#94a6c0"/>
    </g>
    <g id="hd-art-blade">
      <path d="M-64-8-48-23Q-45-26-40-26H41Q46-26 49-23L64-8" fill="url(#hd-snow)" stroke="#b5c4de" stroke-width="1.5"/>
      <rect x="-65" y="-11" width="130" height="27" rx="7" fill="url(#hd-pearl)" stroke="#adbad2" stroke-width="1.2"/>
      <rect x="-58" y="-7" width="116" height="18" rx="3" fill="url(#hd-frame)"/>
      <circle cx="-46" cy="2" r="3.6" fill="#51f3c5"/><circle cx="-35" cy="2" r="2" fill="#b1fff0"/>
      <path d="M-21-2v8m6 0v-8m6 0v8m6 0v-8m6 0v8m6 0v-8m6 0v8m6 0v-8m6 0v8m6 0v-8m6 0v8m6 0v-8" stroke="#72809b" stroke-width="2.3" stroke-linecap="round"/>
    </g>
    <g id="hd-art-server">
      <ellipse cy="44" rx="85" ry="14" fill="url(#hd-shade)"/>
      <use href="#hd-art-blade" y="28"/><use href="#hd-art-blade"/><use href="#hd-art-blade" y="-28"/>
      <path d="M-49-50H48" stroke="white" stroke-width="2.4" stroke-linecap="round"/>
    </g>

    <g id="hd-art-note">
      <rect x="-17" y="-19" width="35" height="42" rx="4" fill="#61789c" opacity=".16"/>
      <path d="M-17 15v-32q0-5 5-5H6L17-11v26q0 5-5 5h-24q-5 0-5-5Z" fill="url(#hd-snow)" stroke="currentColor" stroke-width="1.5"/>
      <path d="M6-22v7q0 4 4 4h7" fill="currentColor"/>
    </g>
    <g id="hd-art-outgoing" color="#edba73">
      <use href="#hd-art-note"/>
      <path d="M-10-12h9" stroke="#cd893c" stroke-width="4" stroke-linecap="round"/>
      <path d="M-10-3h19M-10 3H6M-10 9H1" stroke="#aabbd4" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <g id="hd-art-returning" color="#3bcca2">
      <use href="#hd-art-note"/>
      <use href="#hd-art-ok" transform="translate(0 2) scale(.54)"/>
    </g>
  </defs>`
  document.body.prepend(art)

  const clamp=x=>Math.max(0,Math.min(x,1))
  function ease(t,start,end){
    const x=clamp((t-start)/(end-start))
    return x*x*(3-2*x)
  }
  // A short damped arrival. The endpoint is exact, including on the loop seam.
  function pop(t,start,length,damping=.58){
    const x=clamp((t-start)/length)
    const a=x*10
    return 1-(Math.cos(a)+damping*Math.sin(a))*Math.exp(-a*damping)*(1-ease(x,.68,1))
  }
  function set(el,name,value){
    if(el.getAttribute(name)!==String(value))el.setAttribute(name,value)
  }
  function alpha(el,value){
    const a=clamp(value)
    set(el,'opacity',Math.round(a*1000)/1000)
    return a>0
  }
  const pose=(el,x=0,y=0,k=1,a=0,h=k)=>
    set(el,'transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(2)}) scale(${k.toFixed(4)} ${h.toFixed(4)})`)

  const pi=Math.PI
  const stages=['laptop','desktop','server','server','desktop','laptop']

  // Each pair of paths shares a starting point inside the folder. Using the
  // same cubic for the trail and the moving page keeps them aligned at any size.
  function route(i,small){
    const side=i<3?-1:1, row=i%3-1
    const [w,h]=small?[680,462]:[1120,366]
    const cx=w/2,cy=h/2
    const dx=side*(small?(row?168:261):(row?303:459))
    const dy=row*(small?164:114)
    const d=row?1:0
    const p0=[cx+side*26,cy-18]
    const p1=[cx+dx*(d?.26:.31),cy+(row?dy*.22:-44)]
    const p2=[cx+dx*(d?.52:.69),cy+(row?dy*1.14:26)]
    const p3=[cx+dx,cy+dy]
    const path=`M${p0} C${p1} ${p2} ${p3}`
    function point(u){
      const v=1-u
      const at=j=>v*v*v*p0[j]+3*v*v*u*p1[j]+3*v*u*u*p2[j]+u*u*u*p3[j]
      return [at(0),at(1)]
    }
    return {path,point,x:p3[0],y:p3[1],side,row}
  }

  function device(kind){
    const [x,top,width,height]={
      laptop:[-58,-44,116,72],desktop:[-68,-53,136,69],server:[-61,-41,122,79],
    }[kind]
    return `<g class="unit">
      <ellipse class="glow" rx="113" ry="88" fill="url(#hd-afterglow)"/>
      <use href="#hd-art-${kind}"/>
      <g class="sweep" data-top="${top}" data-height="${height}">
        <rect x="${x}" y="-15" width="${width}" height="15" fill="url(#hd-light)"/>
        <path d="M${x} 0h${width}" stroke="#5dbba7" stroke-width="4" opacity=".66" stroke-linecap="round"/>
        <path d="M${x} 0h${width}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      </g>
      <use class="tick" href="#hd-art-ok"/>
    </g>`
  }

  function build(svg,small){
    const [cx,cy]=small?[340,231]:[560,183]
    const lines=stages.map((_,i)=>route(i,small))
    const glints=[[-130,-67,1],[99,-96,.7],[130,29,1.15],[-104,81,.65]]
    set(svg,'viewBox',`0 0 ${cx*2} ${cy*2}`)
    svg.innerHTML=`<g fill="none" stroke-linecap="round">
      ${lines.map(({path})=>`<g class="rail">
        <path d="${path}" stroke="#727983" stroke-width="2" stroke-dasharray="2 7"/>
        <path d="${path}" pathLength="100" stroke-width="2.2" stroke-dasharray="6 6"/>
      </g>`).join('')}</g>
      <g class="base"><use href="#hd-art-folder-back"/></g>
      <g class="packets">${lines.map(()=>`<g class="lane">
        ${['outgoing','outgoing','outgoing','returning','returning'].map((kind,k)=>
          `<g><use href="#hd-art-${kind}" transform="rotate(8)" opacity=".53" x="4" y="-2" ${k===0||k===3?'':'visibility="hidden"'}/>
           <use href="#hd-art-${kind}"/></g>`).join('')}</g>`).join('')}
      </g>
      <g class="bundle"><use href="#hd-art-stack"/></g>
      <g class="cover"><use href="#hd-art-folder-front"/></g>
      ${stages.map(device).join('')}
      <use class="seal" href="#hd-art-ok"/>
      ${glints.map(()=>'<use class="spark" href="#hd-art-star" color="#ffda9b"/>').join('')}`
    const one=q=>svg.querySelector(q), all=q=>[...svg.querySelectorAll(q)]
    const base=one('.base'), bundle=one('.bundle'), cover=one('.cover'), seal=one('.seal')
    const sparks=all('.spark'), rails=all('.rail'), lanes=all('.lane')
    const units=all('.unit').map((unit,i)=>{
      const sweep=unit.querySelector('.sweep')
      return {...lines[i],unit,sweep,top:+sweep.dataset.top,height:+sweep.dataset.height,
        tick:unit.querySelector('.tick'),glow:unit.querySelector('.glow'),rail:rails[i].lastElementChild,
        packets:[...lanes[i].children],delay:[.08,.36,.24,.31,.02,.18][i]}
    })
    const size=small?.87:1
    return t=>{
      const angle=2*pi*t/8.4
      const launching=pop(t,.13,.9)-ease(t,2.25,3.75)
      const receiving=ease(t,5.28,6.87)-ease(t,7.73,8.4)
      const sealIn=pop(t,6.67,.83)*(1-ease(t,7.86,8.3))
      const fy=cy+4*Math.cos(angle*2)+4*sealIn
      pose(base,cx,fy,size)
      pose(bundle,cx,fy+4-19*launching-7*receiving,size*(1+.035*launching),
        -4*launching+3*Math.sin(angle*3),size*(.94+.08*launching+.04*receiving))
      const flap=size*(1-.12*launching+.09*sealIn)
      pose(cover,cx,fy+(size-flap)*79,size,0,flap)
      if(alpha(seal,sealIn*2))pose(seal,cx+76*size,fy+54*size,size*1.64*sealIn,18*(1-sealIn))
      sparks.forEach((star,i)=>{
        const [x,y,k]=glints[i]
        const v=.58*launching+sealIn
        if(alpha(star,v))pose(star,cx+x*size,fy+y*size-4*v,k*v,20*Math.sin(angle*4+i))
      })
      for(const {side,row,x,y,delay,point,unit,tick,glow,rail,sweep,top,height,packets} of units){
        const local=t-delay
        const out=ease(local,.36,1.03)-ease(local,3.1,3.84)
        const back=ease(local,4.17,4.6)-ease(local,6.23,6.96)
        if(alpha(rail,(out+back)*.78)){
          set(rail,'stroke',back?'#89d3be':'#edca91')
          set(rail,'stroke-dashoffset',((back?1:-1)*local*29%12).toFixed(2))
        }
        for(let j=0;j<packets.length;j++){
          const inbound=j>2
          const f=(local-(inbound?4.3+(j-3)*.54:.34+j*.59))/(inbound?1.84:2.03)
          if(!alpha(packets[j],ease(f,0,.18)-ease(f,.84,1)))continue
          const u=.65*f+.35*ease(f,0,1)
          const [px,py]=point(inbound?1-u:u)
          const r=Math.sin(pi*f)
          const scale=(small?.97:1)*(j===1?.84:1)*(.33+.79*r)
          const tilt=side*(inbound?-1:1)*(12*Math.cos(f*pi)+11*Math.sin(f*5+j))
          pose(packets[j],px,py+Math.sin(2*pi*f+j)*r*7,scale,tilt)
        }
        const work=ease(local,1.72,2.2)-ease(local,4.05,4.55)
        const done=pop(local,3.85,.78)*(1-ease(local,5.27,5.73))
        const bounce=pop(local,1.94,.7)-ease(local,2.17,2.66)
        const k=(small?.865:row?.92:.97)*(1+.074*bounce+.04*done)
        const drift=Math.sin(angle*2+delay*8+row)
        pose(unit,x,y+3.7*drift-5*bounce,k,-side*(row?3:1)+.9*drift)
        alpha(glow,.82*work+.65*done)
        const phase=clamp((local-1.78)/2.15)*2%1
        if(alpha(sweep,work*ease(phase,0,.19)*(1-ease(phase,.91,1)))){
          pose(sweep,0,top+phase*height)
        }
        if(alpha(tick,done*2))pose(tick,side*54,-34,done*.94,-12*(1-done))
      }
    }
  }

  // A player may be mounted again when the tailored portfolio is reordered.
  function play(root){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('aria-hidden','true')
    const button=document.createElement('button')
    button.type='button'
    root.replaceChildren(svg,button)

    const owner=root.closest('dialog')
    const scroller=root.closest('#folioScroll') || document
    const english=document.documentElement.lang==='en'
    const reduce=matchMedia('(prefers-reduced-motion: reduce)')
    const controller=new AbortController()
    const {signal}=controller
    const initial=1.57, poster=1.74
    let paused=reduce.matches, time=paused?poster:initial, frame, last=0
    let visible=false, scrolling=false, timer, compact, draw

    function compose(){
      // In a column use the site's compact composition. A short landscape
      // screen uses its wide one. CSS reserves the space before the first frame.
      const small=root.clientWidth < 2*root.clientHeight
      if(compact===small)return
      compact=small
      draw=build(svg,small)
      draw(time)
    }
    function step(now){
      if(last)time=(time+Math.min((now-last)/1000,.08))%8.4
      last=now
      draw(time)
      frame=requestAnimationFrame(step)
    }
    function sync(){
      cancelAnimationFrame(frame)
      last=0
      if(!visible || scrolling || paused || document.hidden || !root.isConnected)return
      if(owner ? !owner.open || document.querySelector('dialog[open]:not(#folio)') : document.querySelector('dialog[open]'))return
      frame=requestAnimationFrame(step)
    }
    function pause(value){
      paused=value
      button.dataset.paused=String(paused)
      button.setAttribute('aria-label',english ?
        (paused?'Play':'Pause')+' HanDocs animation' : (paused?'播放':'暂停')+' HanDocs 动画')
      sync()
    }
    compose()
    pause(paused)
    button.addEventListener('click',()=>pause(!paused),{signal})
    reduce.addEventListener('change',()=>{
      time=reduce.matches?poster:initial
      draw(time)
      pause(reduce.matches)
    },{signal})

    // Keep a single still frame during native scroll and snap transitions.
    function settled(){
      if(!scrolling)return
      clearTimeout(timer)
      scrolling=false
      sync()
    }
    scroller.addEventListener('scroll',()=>{
      if(!scrolling){scrolling=true;sync()}
      clearTimeout(timer)
      timer=setTimeout(settled,150)
    },{passive:true,signal})
    scroller.addEventListener('scrollend',settled,{signal})
    document.addEventListener('visibilitychange',sync,{signal})
    const dialogs=new MutationObserver(sync)
    document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}))
    const size=new ResizeObserver(compose)
    size.observe(root)
    const view=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting && entry.intersectionRatio>=.12
      sync()
    },{threshold:[0,.12]})
    view.observe(root)
    return ()=>{
      controller.abort()
      view.disconnect()
      size.disconnect()
      dialogs.disconnect()
      clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }

  customElements.define('handocs-flow',class extends HTMLElement {
    connectedCallback(){this.stop=play(this)}
    disconnectedCallback(){this.stop()}
  })
})()
