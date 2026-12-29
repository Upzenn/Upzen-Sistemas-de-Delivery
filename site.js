(() => {
'use strict'
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s))
const clamp=v=>Math.min(1,Math.max(0,v)),smooth=v=>(v=clamp(v),v*v*(3-2*v))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const narrow=matchMedia('(max-width:820px)')
const short=matchMedia('(max-height:710px) and (max-width:820px), (max-height:580px) and (min-width:821px)')
const hdr=$('.mast'),nav=$('#links'),hamb=$('.hamb'),pitch=$('.pitch'),studio=$('.studio'),machine=$('.machine'),stage=$('.stage'),metal=$('.alloy'),hud=$('.hud')
const padKeys=$$('.key'),picks=$$('.switch'),type=$('#type'),keyNames=picks.map(el=>el.dataset.key)
const segment=k=>type.querySelector('[value="'+(k==='nuva'?'acai':k)+'"]').textContent
const names=$('#shop'),paints=$$('.paints button'),image=$('.shop-cover img'),phone=$('.handset'),brief=$('#brief')
const builder=$('.builder'),curtain=$('.curtain'),switches=$('.switches'),opening=$('.opening')
let current='burger',tone=0,userColor=false,selected=false,isFlat=false,offset=0
const price=n=>n.toLocaleString('pt-BR',{currency:'BRL',style:'currency'})
function run(el,anim){
  if(reduced.matches||!window.gsap)return
  for(const tween of gsap.getTweensOf(el))tween.progress(1)
  gsap.from(el,{overwrite:'auto',ease:'power3.out',...anim})
}
function menuOpen(open){
  hdr.classList.toggle('expanded',open)
  hamb.setAttribute('aria-expanded',open);hamb.setAttribute('aria-label',open?'Fechar menu':'Abrir menu')
}
hamb.addEventListener('click',()=>{
  menuOpen(!hdr.classList.contains('expanded'))
  if(hdr.classList.contains('expanded'))requestAnimationFrame(()=>nav.querySelector('a').focus({preventScroll:true}))
})
document.addEventListener('focusin',e=>{if(hdr.classList.contains('expanded')&&!hdr.contains(e.target))menuOpen(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hdr.classList.contains('expanded')){menuOpen(false);hamb.focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('.hamb'))menuOpen(false)})
const sections=['inicio','modelos','como','sites','duvidas'].map(k=>$('#'+k))
const links=$$('a',nav)
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return
  ev.preventDefault()
  const id=a.getAttribute('href'),target=$(id)
  if(location.hash!==id)history.pushState(null,'',id)
  target.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'})
  if(ev.detail===0){
    const next=id==='#modelos'&&isFlat?studio:target
    next.setAttribute('tabindex','-1')
    next.focus({preventScroll:true})
  }
}))
function setPaint(i){
  tone=i
  $('.preview').style.setProperty('--accent',paints[i].dataset.color)
  paints.forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
}
paints.forEach((el,i)=>el.onclick=()=>{userColor=true;setPaint(i);run('.test-menu',{scale:.96,duration:.36})})
function textName(){
  const el=$('.business h3'),val=names.value.trim()||CATALOG[current].name
  el.textContent=val
  el.style.fontSize=val.length>22?'1.18em':val.length>13?'1.45em':''
}
names.addEventListener('input',textName)
function choose(k,play=true){
  if(k==='nuva')k='acai'
  if(k!==current)image.src='assets/'+k+'.webp'
  current=k
  const i=keyNames.indexOf(k),brand=CATALOG[k]
  picks.forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
  names.placeholder=brand.name
  $('#segment').textContent=segment(k)
  textName()
  if(!userColor)setPaint([0,4,2,6,3,5][i])
  $('.dishes').replaceChildren(...brand.items.map((item,j)=>{
    const b=document.createElement('button')
    b.innerHTML='<span><b></b></span><i><svg class="ic" aria-hidden="true"><use href="#plus"/></svg></i>'
    $('span',b).prepend(item.name);$('b',b).textContent=price(item.price)
    b.addEventListener('click',()=>tryPreview(j))
    return b
  }))
  if(play){
    run(image,{scale:1.25,rotate:4,opacity:.35,duration:.69})
    run('.dishes button',{y:13,opacity:0,stagger:.047,duration:.47})
    run('.business',{y:17,opacity:0,duration:.48})
    run('.preview',{rotationY:-11,rotationZ:1.65,duration:.75})
  }
}
picks.forEach(el=>el.onclick=()=>{selected=true;choose(el.dataset.key);sound('tap')})
choose(current,false)
image.decode?.().catch(()=>{})
function tryPreview(j){
  const brand=names.value.trim()
  window.openMenu(current,{name:brand,color:paints[tone].dataset.color,item:j})
}
$('.test-menu').onclick=()=>tryPreview()
$$('[data-contact]').forEach(a=>a.href=UPZEN.whatsapp+'?text='+encodeURIComponent(UPZEN.greeting))
$('[data-ig]').href=UPZEN.instagram
let sourceKey='',useColor=false
window.openBrief=(k='',custom=false)=>{
  sourceKey=k;useColor=custom
  type.value=k==='nuva'?'acai':k
  if(names.value.trim())$('#business').value=names.value.trim()
  if(!brief.open)brief.showModal()
  $('.close-brief').focus({preventScroll:true})
  run(brief,{scale:.89,y:36,opacity:0,duration:.46})
}
$$('[data-brief]').forEach(el=>el.onclick=()=>openBrief(selected?current:'',selected))
$('#mine').onclick=()=>openBrief(current,true)
$('.close-brief').onclick=()=>brief.close()
brief.addEventListener('click',e=>{if(e.target===brief)brief.close()})
$('form',brief).onsubmit=e=>{
  e.preventDefault()
  const lines=[UPZEN.greeting],k=type.value
  const name=$('#business').value.trim(),note=$('#note').value.trim()
  if(k)lines.push('Segmento: '+segment(k)+'.')
  if(name)lines.push('Loja: '+name+'.')
  if(sourceKey&&k===(sourceKey==='nuva'?'acai':sourceKey))lines.push('Gostei do modelo '+CATALOG[sourceKey].name+'.')
  if(useColor)lines.push('Escolhi a cor '+paints[tone].getAttribute('aria-label').toLowerCase()+' ('+paints[tone].dataset.color+') na prévia.')
  if(note)lines.push(note)
  window.open(UPZEN.whatsapp+'?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener,noreferrer')
}

// Short, mechanical transients only. No audio context exists until opted in.
let ac,enabled=false,noise
function sound(kind){
  if(!enabled||!ac)return
  const t=ac.currentTime,down=kind==='tap'
  const src=ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter()
  src.buffer=noise;filter.type='bandpass';filter.frequency.value=down?1200:3100;filter.Q.value=1.8
  gain.gain.setValueAtTime(down?.28:.075,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.045)
  src.connect(filter).connect(gain).connect(ac.destination);src.start(t)
  if(down){
    const body=ac.createOscillator(),vol=ac.createGain()
    body.frequency.setValueAtTime(316,t);body.frequency.exponentialRampToValueAtTime(74,t+.054)
    vol.gain.setValueAtTime(.067,t);vol.gain.exponentialRampToValueAtTime(.0001,t+.08)
    body.connect(vol).connect(ac.destination);body.start(t);body.stop(t+.085)
  }
}
function toggle(){
  try{
    ac??=new (window.AudioContext||window.webkitAudioContext)()
    ac.resume()
    if(!noise){
      noise=ac.createBuffer(1,ac.sampleRate*.055,ac.sampleRate)
      const data=noise.getChannelData(0)
      for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
    }
  }catch{ $('.audio-text').textContent='Som indisponível';return }
  enabled=!enabled
  $('.audio-text').textContent=enabled?'Som ligado':'Som desligado'
  $('.dial').ariaLabel=enabled?'Desativar som das teclas':'Ativar som das teclas'
  for(const b of [$('.audio'),$('.dial')])b.setAttribute('aria-pressed',enabled)
  window.padMotion?.sound(enabled);sound('tap')
}
$('.audio').onclick=$('.dial').onclick=toggle
const display=$('.readout span'),tip=$('.hover-info')
let hover=-1,down=-1,firing=false
function point(i,d=-1,tooltip=false){
  hover=i;down=d
  window.padMotion?.change(i,d)
  const k=keyNames[i]
  const s=k?segment(k):'Teste os modelos'
  if(display.textContent!==s){display.textContent=s;run(display,{y:'-75%',duration:.27})}
  tip.style.opacity=tooltip&&i>=0?'1':'0'
  if(i>=0&&tooltip){
    tip.innerHTML=CATALOG[k].name+'<span>Abrir ↗</span>'
    const target=padKeys[i].getBoundingClientRect(),box=machine.getBoundingClientRect()
    tip.style.transform='translate(-50%,-100%) translate('+(target.x-box.x+target.width/2)+'px,'+(target.top-box.top-12)+'px)'
  }
}
function open(i){
  if(firing||$('dialog[open]'))return
  firing=true
  if(down!==i)sound('tap')
  point(i,i)
  const key=keyNames[i]
  setTimeout(()=>{
    point(-1);firing=false
    if($('dialog[open]'))return
    selected=true;choose(key,false);openMenu(key)
  },reduced.matches?0:138)
}
padKeys.forEach((el,i)=>{
  el.addEventListener('pointerenter',e=>{if(!firing&&e.pointerType!=='touch'){point(i,-1,true);sound('over')}})
  el.addEventListener('pointerleave',()=>{if(!firing)point(-1)})
  el.addEventListener('pointerdown',()=>{if(!firing){point(i,i);sound('tap')}})
  el.addEventListener('pointercancel',()=>point(-1))
  el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))point(i,-1,true)})
  el.addEventListener('blur',()=>{if(!firing)point(-1)})
  el.addEventListener('click',()=>open(i))
})
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target.matches('input,textarea,select,[contenteditable]')||$('dialog[open]')||hdr.classList.contains('expanded'))return
  const i=Number(e.key)-1
  if(!keyNames[i])return
  if(!machine.inert&&machine.getBoundingClientRect().bottom>90&&machine.getBoundingClientRect().top<innerHeight)open(i)
  else if(!studio.inert&&studio.getBoundingClientRect().bottom>90&&studio.getBoundingClientRect().top<innerHeight*.6)picks[i].click()
})

// A luz da chapa acompanha o movimento sem escutar o mouse fora da abertura.
const shine=$('.reflection')
let pointerX=0,pointerY=0,aimX=0,aimY=0,lightFrame=0
function light(){
  lightFrame=0
  pointerX+=(aimX-pointerX)*.11
  pointerY+=(aimY-pointerY)*.11
  if(reduced.matches)return
  shine.style.transform='translate3d('+(pointerX*21)+'%, '+(pointerY*13)+'%,0)'
  metal.style.translate=(-pointerX*1.18)+'% '+(-pointerY*1.4)+'%'
  if(Math.abs(aimX-pointerX)+Math.abs(aimY-pointerY)>.002)lightFrame=requestAnimationFrame(light)
}
function reflect(x,y){
  aimX=x;aimY=y
  if(!lightFrame)lightFrame=requestAnimationFrame(light)
}
window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced.matches||offset>1)return
  reflect(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>reflect(0,0))
let range,ys=[],ticking=0,prev=-1,lastIndex=-1,tickTime=0
function measureSections(){
  if(!document.body.classList.contains('preparing'))ys=sections.map(el=>el.getBoundingClientRect().top+scrollY)
}
// O conteúdo permanece parado. Apenas a borda que o revela atravessa a tela.
function reveal(enter){
  const active=enter>0&&enter<1,gap=(1-enter)*100
  const slide=active&&!narrow.matches
  curtain.classList.toggle('revealing',slide)
  curtain.style.transform=slide?'translate3d(0,-'+gap+'%,0)':''
  builder.style.transform=slide?'translate3d(0,'+gap+'%,0)':''
  builder.style.clipPath=active&&!slide?'inset(0 0 '+gap+'% 0)':''
}
function onScroll(now=performance.now()){
  ticking=0
  const y=window.scrollY
  const k=ys.reduce((a,t,i)=>y+innerHeight*.33>=t?i:a,0)
  hdr.classList.toggle('compact',y>38)
  if(k!==lastIndex){links.forEach((a,i)=>i===k?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));lastIndex=k}
  if(isFlat){window.padMotion?.scroll(0);return}
  const raw=y/range
  offset=raw
  const goal=clamp(raw),elapsed=now-tickTime,dt=elapsed>64?16.7:Math.max(0,elapsed)
  tickTime=now
  let p=prev<0||Math.abs(goal-prev)<.0015||Math.abs(goal-prev)>.78?goal:prev+(goal-prev)*(1-Math.exp(-dt*.016))
  if(p!==goal&&!ticking)ticking=requestAnimationFrame(onScroll)
  if(p===prev)return
  const old=prev
  prev=p
  const fade=smooth(p/.39),exit=smooth((p-.02)/.52),enter=smooth((p-.37)/.52),landing=smooth((p-.84)/.156)
  const canPlay=p<.18,canEdit=p>.83
  if(!canPlay&&hover!==-1)point(-1)
  if(machine.inert===canPlay)pitch.inert=machine.inert=hud.inert=!canPlay
  if(studio.inert===canEdit)studio.inert=!canEdit
  if(old<.39||p<.39){
    pitch.style.transform='translate3d('+(-22*fade)+'%, '+(-12*fade)+'%,0) scale('+(1-.17*fade)+')'
    pitch.style.opacity=1-fade;hud.style.opacity=1-smooth(p/.21)
  }
  if(old<.54||p<.54){
    metal.style.transform='translate3d('+(-13*exit)+'%,'+(29*exit)+'%,0) scale('+(1+exit*.58)+')'
    metal.style.opacity=1-.84*exit
  }
  if(old<0||Math.max(old,p)>.37){
    studio.style.opacity=enter
    reveal(enter)
    switches.style.opacity=landing
    phone.style.transform='translate3d('+(100-enter*100)+'%,'+(15-enter*15)+'%,0) rotateY('+(52-enter*61)+'deg) rotateZ('+(-24+enter*27)+'deg) scale('+(0.55+enter*.45)+')'
  }
  window.padMotion?.scroll(p)
}
function measure(){
  if(ticking)cancelAnimationFrame(ticking)
  isFlat=reduced.matches||short.matches
  document.body.classList.toggle('linear',isFlat)
  if(isFlat){
    reveal(0)
    for(const el of [pitch,studio,machine,hud,phone,metal,shine,switches,builder]){el.removeAttribute('style');el.inert=false}
    offset=0
  }
  range=Math.max(1,(opening.offsetHeight-stage.clientHeight)*.85)
  measureSections()
  lastIndex=prev=-1
  onScroll();window.padMotion?.measure()
}
window.addEventListener('scroll',()=>{if(!ticking)ticking=requestAnimationFrame(onScroll)},{passive:true})
window.addEventListener('resize',measure);window.addEventListener('padready',measure)
window.addEventListener('load',measure);reduced.addEventListener('change',measure)
new ResizeObserver(measureSections).observe(document.body)
measure()
// Prepara as superfícies da primeira transição uma única vez, antes do movimento.
if(!isFlat&&!scrollY&&!location.hash){
  document.body.classList.add('preparing')
  const finish=()=>{
    if(!document.body.classList.contains('preparing'))return
    document.body.classList.remove('preparing')
    window.removeEventListener('scroll',finish)
    measureSections()
  }
  window.addEventListener('scroll',finish,{passive:true,once:true})
  requestAnimationFrame(()=>requestAnimationFrame(finish))
}
if(!reduced.matches&&window.gsap&&scrollY<12){
  gsap.timeline({defaults:{ease:'power4.out'}})
    .from('.navline',{opacity:0,y:-14,duration:.82},0)
    .from('h1>span>span',{yPercent:120,rotate:4,duration:1.05,stagger:.105},.055)
    .from('.pitch p,.buttons',{opacity:0,y:22,duration:.82,stagger:.088},.34)
    .from('.hud>*',{opacity:0,y:13,duration:.7},.7)
}
$$('.answers details').forEach(el=>el.addEventListener('toggle',()=>{
  if(el.open)run($('div',el),{y:-8,opacity:0,duration:.34})
}))
if(!reduced.matches&&window.gsap){
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){
      if(e.target.matches('.questions'))run('.answers details',{x:40,opacity:0,duration:.67,stagger:.062})
      run($('h2',e.target),{clipPath:'inset(0 0 100% 0)',duration:.82,y:22});io.unobserve(e.target)
    }
  }),{threshold:.14})
  io.observe($('.questions'));io.observe($('.finale'))
}
})()
