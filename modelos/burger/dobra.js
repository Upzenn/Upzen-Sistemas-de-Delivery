(() => {
 'use strict'
 const $ = s=>document.querySelector(s)
 const $$ = s=>[...document.querySelectorAll(s)]
 const {items,icon,brl}=window.Dobra
 const cart=window.sacola
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const ease='cubic-bezier(.17,.8,.2,1)'
 const anim=(el,frames,duration=500,delay=0,easing=ease)=>{
   if(reduced.matches||!el.animate)return
   return el.animate(frames,{duration,delay,easing,fill:'backwards'})
 }
 const appear=(el,from,duration=580,delay=0)=>anim(el,[{opacity:0,transform:from},{}],duration,delay)
 const header=$('.header'),bar=$('#bar')
 function nav(open){
   header.classList.toggle('on',open)
   $('#toggle').innerHTML=icon(open?'close':'menu')
   $('#toggle').setAttribute('aria-expanded',String(open))
   $('#toggle').setAttribute('aria-label',open?'Fechar menu':'Abrir menu')
 }
 $('#toggle').onclick=()=>nav(!header.classList.contains('on'))
 document.addEventListener('click',e=>{if(!e.target.closest('#toggle')&&header.classList.contains('on'))nav(false)})
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&header.classList.contains('on')){nav(false);$('#toggle').focus()}
 })
 function scrollState(){
   header.classList.toggle('solid',scrollY>28)
   const y=innerHeight*.48
   const section=$('#casa').getBoundingClientRect().top<y?'#casa':$('#cardapio').getBoundingClientRect().top<y?'#cardapio':''
   $$('#nav a').forEach(a=>a.hash===section?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
   bar.hidden=!document.body.classList.contains('filled')||scrollY<innerHeight*.55
 }
 addEventListener('scroll',scrollState,{passive:true})
 scrollState()
 addEventListener('sacola',({detail:{count,total}})=>{
   $('.my-bag b').textContent=count
   $('#units').textContent=count===1?' item':' itens'
   $('#bar b').textContent=brl(total)
   $('#bar span').textContent='Ver sacola ('+count+')'
   document.body.classList.toggle('filled',count>0)
   anim($('.my-bag b'),[{scale:1},{scale:1.4},{scale:1}],360)
   scrollState()
 })
 $$('[data-bag]').forEach(el=>el.onclick=()=>cart.abrir())
 $$('[data-item]').forEach(el=>el.onclick=()=>cart.produto(+el.dataset.item))
 // Cardápio
 let category=0
 const normalized=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const search=$('.search input')
 function list(){
   const q=normalized(search.value.trim())
   const filtered=items.filter(p=>(category===0||category===p.cat)&&normalized(p.name+' '+p.desc).includes(q))
   $$('[data-cat]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.cat===category)))
   $('#results').textContent=filtered.length+' de '+items.length+' itens'
   $('#products').innerHTML=filtered.map(p=>`<button class="product" aria-haspopup="dialog" data-product="${p.id}">
    <span class="thumb"><img src="${p.img}" loading="lazy" width="500" height="500" alt=""></span>
    <strong>${p.name}</strong><span class="text">${p.desc}</span>
    <span class="purchase">${brl(p.price)} <i>${icon('plus')}</i></span></button>`).join('') ||
    '<div class="zero"><h3>Nada por aqui.</h3><button class="action">Limpar busca e filtros</button></div>'
   $$('.product').forEach((el,i)=>appear(el,'translateY(18px)',390,(i%3)*50))
 }
 search.oninput=list
 $$('[data-cat]').forEach(el=>el.onclick=()=>{category=+el.dataset.cat;list()})
 $('#products').onclick=e=>{
   const btn=e.target.closest('[data-product]')
   if(btn)cart.produto(+btn.dataset.product)
   if(e.target.closest('.zero button')){search.value='';category=0;list();search.focus()}
 }
 list()
 // A altura de cada camada é proporcional à largura da foto recortada.
 const assets={
   tampa:['assets/tampa.webp',337,.92],picles:['assets/picles.webp',128,.88],
   smash:['assets/smash.webp',192,1],pao:['assets/pao.webp',250,.92],
   bacon:['assets/croc.webp',148,1],cebola:['assets/onion.webp',118,.9],
   tomate:['assets/tomate.webp',146,.94],alface:['assets/alface.webp',152,.96]
 }
 const add=[
   ['picles','Picles',0],['cebola','Cebola na chapa',0],['bacon','Bacon crocante',400],['tomate','Tomate',150],['alface','Alface americana',100]
 ]
 const prices=[2890,3690,4490]
 const defaults=()=>({n:2,picles:true,cebola:true})
 const builder=$('#builder'),tower=$('#tower')
 const layers=new Map()
 let recipe=defaults(),callback=null,compressed=false
 function current(){
   const chosen=add.filter(([key])=>recipe[key])
   const price=prices[recipe.n-1]+chosen.reduce((p,[,,cost])=>p+cost,0)
   const desc=['Pão de brioche',recipe.n+' × 90 g com cheddar',...chosen.map(([,name])=>name.toLowerCase()),'molho Dobra'].join(', ')+'.'
   return {name:'Minha Dobra',price,desc,img:recipe.bacon?items[2].img:recipe.alface||recipe.tomate?items[1].img:items[0].img,recipe:{...recipe}}
 }
 const pieces=(r=recipe)=>['tampa',...add.filter(([key])=>r[key]).map(([key])=>key),...Array.from({length:r.n},(_,i)=>'smash'+(r.n-i)),'pao']
 function layout(r,pressed){
   const parts=pieces(r).map(key=>{
     const kind=key.replace(/\d/g,'')
     const [url,h,w]=assets[kind]
     return {key,kind,url,w,h:h*w/720}
   })
   let extent=0
   parts.forEach((part,i)=>{
     part.top=extent
     const overlap={tampa:.82,picles:.73,smash:.675}[part.kind]||.65
     extent+=i===parts.length-1?part.h:pressed?part.h*overlap:part.h+.061
   })
   return {parts,extent}
 }
 // A sacola e a bancada compartilham o mesmo desenho, inclusive quando uma camada é retirada.
 window.Dobra.thumbnail=r=>{
   const {parts,extent}=layout(r,true)
   const size=Math.min(94,94/extent)
   const bottom=(100-size*extent)/2
   return '<span aria-hidden="true" class="recipe-pic">'+parts.map(({key,url,w,top},i)=>
     `<img alt="" src="${url}" style="width:${w*size}%;left:${50-w*size/2}%;top:${bottom+top*size}%;z-index:${20-i};scale:${key==='smash2'?'-1 1':'1'}">`).join('')+'</span>'
 }
 function assemble(entry=false){
   if(!builder.open)return
   const width=tower.clientWidth,height=tower.clientHeight
   if(!width||!height)return
   const {parts,extent}=layout(recipe,compressed)
   const size=Math.min(width*.9,height*.977/extent)
   const start=(height-size*extent)/2
   const active=new Set(parts.map(p=>p.key))
   for(const [key,img] of layers){
     if(!active.has(key)){
       layers.delete(key)
       const leaving=anim(img,[{}, {opacity:0,translate:`${size*.37}px -7px`,rotate:'13deg'}],215)
       if(leaving)leaving.onfinish=()=>img.remove()
       else img.remove()
     }
   }
   parts.forEach(({key,url,w,top},i)=>{
     const added=!layers.has(key)
     if(added){
       const layer=new Image()
       layer.alt='';layer.src=url;layer.style.width='720px';layer.draggable=false
       tower.append(layer);layers.set(key,layer)
     }
     const img=layers.get(key)
     const spread=compressed?0:Math.sin(i*3.85)*size*.026
     const turn=compressed?0:Math.sin(i*4-1)*3
     const transform=`translate3d(${(width-720)*.5+spread}px,${start+top*size}px,0) scale(${w*size/720}) rotate(${turn}deg)${key==='smash2'?' scaleX(-1)':''}`
     img.style.transformOrigin='50% 0'
     img.style.zIndex=String(20-i)
     img.style.transform=transform
     if(added){
       const delay=entry?80+(parts.length-i-1)*28:0
       const prev=entry?`translateY(${(.5-(i+.45)/parts.length)*height*.65}px) scale(.85)`:`translateX(${-size*.5}px) rotate(-14deg) scale(.83)`
       anim(img,[{opacity:0,transform:prev+' '+transform},{opacity:1,transform}],entry?640:455,delay)
     }
   })
 }
 // Controles de receita
 $('#height').innerHTML=prices.map((v,i)=>`<button data-meat="${i+1}">${['Simples','Duplo','Triplo'][i]}<small>${brl(v)}</small></button>`).join('')
 $('#addons').innerHTML=add.map(([key,name,price])=>`<button data-addon="${key}" class="adjust">${name}<small>${price?'+ '+brl(price):'Incluso'}</small><i aria-hidden="true"></i></button>`).join('')
 function sync(entry=false){
   $$('[data-meat]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.meat===recipe.n)))
   $$('[data-addon]').forEach(b=>b.setAttribute('aria-pressed',String(!!recipe[b.dataset.addon])))
   const chosen=current()
   $('#total').textContent=brl(chosen.price)
   tower.setAttribute('aria-label',chosen.desc)
   $('#compress').setAttribute('aria-pressed',String(compressed))
   $('#compress span').textContent=compressed?'Separar camadas':'Juntar camadas'
   assemble(entry)
 }
 $$('[data-meat]').forEach(el=>el.onclick=()=>{recipe.n=+el.dataset.meat;sync()})
 $$('[data-addon]').forEach(el=>el.onclick=()=>{const k=el.dataset.addon;recipe[k]=!recipe[k];sync()})
 $('#compress').onclick=()=>{compressed=!compressed;sync()}
 $('#reset').onclick=()=>{recipe=defaults();compressed=false;sync()}
 $('#shuffle').onclick=()=>{
   const old=pieces().join()
   do{
     recipe={n:1+Math.floor(Math.random()*3)}
     for(const [key] of add)recipe[key]=Math.random()>.48
   }while(old===pieces().join())
   anim($('#shuffle svg'),[{rotate:'0deg'},{rotate:'360deg'}],450)
   compressed=false;sync()
 }
 function open(data,edit=null){
   recipe={...data};callback=edit;compressed=false
   const rect=$('.hero-burger').getBoundingClientRect()
   builder.showModal()
   $('.settings').scrollTop=0
   $('#make-title').focus({preventScroll:true})
   layers.clear();tower.replaceChildren()
   sync(true)
   appear($('.ticket'),'translateY(9%) scale(.975)',510,105)
   const origin=rect.bottom>0&&rect.top<innerHeight&&!edit
   if(!reduced.matches&&origin){
     const x=rect.left+rect.width*.5,y=rect.top+rect.height*.5
     anim(builder,[{clipPath:`circle(5% at ${x}px ${y}px)`},{clipPath:`circle(130% at ${x}px ${y}px)`}],560)
     const flyer=$('.hero-burger img').cloneNode()
     const goal=tower.getBoundingClientRect()
     flyer.alt=''
     flyer.style.cssText=`position:fixed;left:${rect.x}px;top:${rect.y}px;width:${rect.width}px;height:${rect.height}px;pointer-events:none;z-index:4;object-fit:contain`
     builder.append(flyer)
     const motion=anim(flyer,[{opacity:1,transform:'rotate(-7deg)'},{opacity:0,transform:`translate(${goal.x+goal.width/2-x}px,${goal.y+goal.height/2-y}px) scale(.65)`}],415)
     if(motion)motion.onfinish=()=>flyer.remove()
     else flyer.remove()
   }
 }
 function finish(save){
   const update=callback
   callback=null
   builder.close()
   if(save){
     if(update)update(current())
     else cart.personalizada(current())
   }else if(update)update(null)
 }
 $('#review').onclick=()=>finish(true)
 $('.leave').onclick=()=>finish(false)
 builder.oncancel=e=>{e.preventDefault();finish(false)}
 $$('[data-build]').forEach(button=>button.onclick=()=>open(button.closest('.challenge')?{n:1}:defaults()))
 cart.noEditRecipe=(data,update)=>open(data,update)
 new ResizeObserver(()=>assemble()).observe(tower)
 // Movimento do cartaz e das camadas
 $('.stage').onpointermove=e=>{
   if(reduced.matches||e.pointerType!=='mouse')return
   const box=tower.getBoundingClientRect()
   tower.style.transform=`rotateX(${(.5-(e.clientY-box.y)/box.height)*10}deg) rotateY(${((e.clientX-box.x)/box.width-.5)*14}deg)`
 }
 $('.stage').onpointerleave=()=>tower.style.transform=''
 const cover=$('.hero-burger')
 $('.poster').onpointermove=e=>{
   if(reduced.matches||e.pointerType!=='mouse')return
   cover.style.translate=`${(e.clientX/innerWidth-.5)*4}% ${(e.clientY/innerHeight-.5)*3.5}%`
 }
 $('.poster').onpointerleave=()=>cover.style.translate='0 0'
 anim($('.poster h1 svg'),[{clipPath:'inset(0 100% 0 0)',translate:'-11% 0'},{clipPath:'inset(0 0% 0 0)',translate:'0 0'}],820)
 anim(cover,[{opacity:0,transform:'translateY(-38%) rotate(10deg) scale(.74)'},{offset:.76,opacity:1,transform:'translateY(1.3%) rotate(-9deg)'},{transform:'rotate(-7deg)'}],845,120)
 anim($('.cast'),[{opacity:0,scale:.42},{scale:1,opacity:1}],810,125)
 appear($('.seal'),'rotate(-19deg) scale(.26)',440,630)
 appear($('.spark'),'translate(15px,14px) scale(.1)',420,500)
 appear($('.order'),'translateY(25px)',590,350)
 appear($('.invite'),'translateY(25px)',590,490)
 anim($('.curve path'),[{strokeDasharray:'300',strokeDashoffset:300},{strokeDasharray:'300',strokeDashoffset:0}],740,830)
 if('IntersectionObserver'in window){
   const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
     if(!isIntersecting)return
     anim(target,[{transform:'scale(1.12)'},{}],1100)
     observer.unobserve(target)
   }),{threshold:.18})
   observer.observe($('.photo img'))
 }
})()
