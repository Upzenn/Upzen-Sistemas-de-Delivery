(() => {
'use strict'
// Valores em centavos. A montagem inclui as três primeiras escolhas, na ordem dos cliques.
const sizes=[['300 ml',1790],['500 ml',2390],['700 ml',2990]]
const tops=[
  ['Morango','assets/morangos.webp'],['Banana','assets/bananas.webp'],
  ['Manga','assets/mangas.webp'],['Kiwi','assets/kiwis.webp'],
  ['Granola','assets/granola.webp'],['Coco','assets/coco.webp'],
  ['Paçoca','assets/pacoca.webp'],['Brownie','assets/brownie.webp']
]
const free=3,limit=5,extra=250,fee=590
const yogurt=['Leite em pó',250],cream=['Leite condensado',200],nuts=['Creme de avelã',450],choc=['Brownie',350],berry=['Morango',300],gran=['Granola',200]
const menu=[
  ['Tigela Ybá','500 ml de açaí com morango, banana, granola e lascas de coco.',2490,'assets/classico.webp',[yogurt,cream,nuts]],
  ['Cacau da Mata','Açaí, brownie, morango e calda de chocolate. 500 ml.',2890,'assets/cacau.webp',[choc,berry,nuts]],
  ['Sol de Manga','Manga, kiwi e coco em lascas sobre 500 ml de açaí.',2590,'assets/manga.webp',[gran,cream,berry]],
  ['Chuva de Paçoca','Banana, paçoca esfarelada e doce de leite. 500 ml.',2490,'assets/ouro.webp',[gran,choc,nuts]],
  ['Nevado','500 ml de açaí com morango e uma camada generosa de leite em pó.',2690,'assets/neve.webp',[yogurt,cream,nuts]],
  ['Açaí puro','Só açaí batido com xarope de guaraná. Tigela de 500 ml.',1990,'assets/puro.webp',[gran,berry,choc]],
  ['Copo Moranguinho','350 ml de açaí em camadas com creme de leite em pó e morango.',2190,'assets/moranguinho.webp',[berry,cream,nuts]],
  ['Copo Avelã','Açaí com banana e creme de avelã. Copo de 350 ml.',2290,'assets/avelas.webp',[yogurt,choc,gran]],
  ['Copo Dourado','Manga e granola entre camadas de açaí. Copo de 350 ml.',1990,'assets/caju.webp',[berry,gran,cream]],
  ['Vitamina Rosa','Morango e banana batidos com leite. Copo de 350 ml.',1490,'assets/rosa.webp',[['Usar leite de aveia',300],yogurt]],
  ['Batida de Açaí','Açaí, banana e água de coco. Copo de 350 ml.',1590,'assets/batida.webp',[['Gengibre',100],['Banana extra',200]]],
  ['Suco Amarelo','Manga com polpa de maracujá e água de coco. 350 ml.',1290,'assets/suco.webp',[['Hortelã',100],['Gengibre',100]]]
].map(([name,desc,price,img,extras],id)=>({id,name,desc,price,img,extras,cat:id<6?1:id<9?2:3}))
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)]
const icon=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`
const currency=new Intl.NumberFormat('pt-BR',{currency:'BRL',style:'currency'})
const money=v=>currency.format(v/100)
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function arrive(el,from,time=580,delay=0){
  if(reduced.matches||!el.animate)return
  el.animate([{opacity:.12,transform:from},{}],{duration:time,delay,fill:'backwards',easing:'cubic-bezier(.2,.77,.2,1)'})
}
const header=$('header'),toggle=$('#toggle')
function nav(open){
  header.classList.toggle('open',open)
  toggle.setAttribute('aria-expanded',open)
  toggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu')
  toggle.innerHTML=icon(open?'close':'toggle')
}
toggle.onclick=()=>nav(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(header.classList.contains('open')&&!e.composedPath().includes(toggle))nav(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){nav(false);toggle.focus()}})
document.addEventListener('focusin',e=>{if(!header.contains(e.target)&&header.classList.contains('open'))nav(false)})
const links=all('nav a')
function track(){
  header.classList.toggle('solid',scrollY>25)
  const current=scrollY>25&&links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.52).pop()
  links.forEach(a=>a.classList.toggle('active',a===current))
}
addEventListener('scroll',track,{passive:true});track()
const bowl=$('.feature'),scene=$('.scene'),fruit=all('.fly'),hero=$('#inicio')
bowl.onclick=$('#special').onclick=()=>product(0)
arrive(bowl,'translate(10%,30%) rotate(24deg) scale(.72)',980)
all('.pitch h1 span,.pitch p,.cta').forEach((el,i)=>arrive(el,'translateY(32px)',620,90+i*90))
fruit.forEach((img,i)=>arrive(img,`translate(${[220,-190,170,-205][i]}%,${[210,205,-190,-80][i]}%) rotate(${125+i*45}deg) scale(.35)`,850,170+i*75))
arrive($('.rays'),'scale(.3)',460,580)
arrive($('#special'),'translateY(16px)',500,600)
if(!reduced.matches&&bowl.animate){
 const stroke=$('h1 path')
 stroke.animate([{strokeDasharray:720,strokeDashoffset:720},{strokeDasharray:720,strokeDashoffset:0}],{duration:800,delay:340,fill:'backwards',easing:'ease-out'})
}
function drift(x,y){
  scene.style.translate=`${x*3}% ${y*3}%`
  fruit.forEach((el,i)=>{const speed=[-34,45,32,-42][i];el.style.translate=`${x*speed}% ${y*speed}%`})
}
hero.onpointermove=e=>{if(!reduced.matches&&e.pointerType==='mouse')drift(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)}
hero.onpointerleave=()=>drift(0,0)
const search=$('.search input'),filters=all('.filters button')
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
let category=0
const photo=p=>`<span class="photo"><img src="${p.img}" alt="" loading="lazy"></span>`
function catalog(){
 const q=norm(search.value.trim())
 filters.forEach((el,i)=>el.setAttribute('aria-pressed',i===category))
 const items=menu.filter(p=>(!category||category===p.cat)&&norm(p.name+' '+p.desc).includes(q))
 $('#matches').textContent=`${items.length} de ${menu.length} itens`
 $('#list').innerHTML=items.map(p=>`<button type="button" class="produto" data-id="${p.id}" aria-haspopup="dialog">
  ${photo(p)}<span class="label">${p.name}</span><span class="desc">${p.desc}</span>
  <span class="price">${money(p.price)}<span class="circle">${icon('add')}</span></span></button>`).join('')||
  `<div class="blank">Nada por aqui com esses filtros.<button class="line" id="all">Ver todo o cardápio</button></div>`
 all('.produto').forEach((el,i)=>arrive(el,'translateY(15px)',350,42*(i%3)))
}
search.oninput=catalog
filters.forEach((b,i)=>b.onclick=()=>{category=i;catalog()})
$('#list').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.id==='all'){category=0;search.value='';catalog();search.focus()}
 else product(+b.dataset.id)
}
catalog()

const fresh=id=>({id,size:1,toppings:[],extras:[],note:'',qty:1})
const own={...fresh(-1),toppings:[0,1,4]}
const isBowl=row=>row.id===-1
const unit=row=>isBowl(row)?sizes[row.size][1]+Math.max(0,row.toppings.length-free)*extra:
 menu[row.id].price+row.extras.reduce((v,i)=>v+menu[row.id].extras[i][1],0)
const total=row=>unit(row)*row.qty
const name=row=>isBowl(row)?'Minha tigela':menu[row.id].name
const summary=row=>isBowl(row)?
 [sizes[row.size][0],row.toppings.map(i=>tops[i][0]).join(', ')||'Sem acompanhamentos'].join(' · '):
 row.extras.map(i=>menu[row.id].extras[i][0]).join(', ')
const options=tops.map(([label,img],i)=>`<button type="button" data-top="${i}"><img src="${img}" alt=""><i>${icon('ok')}</i>${label}</button>`).join('')
const sizesHTML=sizes.map(([label,price],i)=>`<button type="button" data-size="${i}"><b>${label}</b> <span>${money(price)}</span></button>`).join('')
$('#options').innerHTML=options
$('#sizes').innerHTML=sizesHTML
function assemble(holder,parts,reset=false){
 const prev=new Map(reset?[]:[...holder.children].map(el=>[+el.dataset.part,el]))
 const n=parts.length,r=[0,0,20,23,25,27][n],width=[0,61,52,48,44,41][n]
 const contents=parts.map((i,k)=>{
  const angle=k*2*Math.PI/n-(n===2?0:Math.PI/2)+(n===4?Math.PI/4:.19)
  const el=prev.get(i)||new Image()
  if(!prev.has(i)){
   el.src=tops[i][1];el.alt=tops[i][0];el.dataset.part=i
   arrive(el,`translateY(-75%) rotate(${k%2?-34:42}deg) scale(1.45)`,535,reset?k*110:0)
  }
  el.style.left=(50+r*Math.cos(angle))+'%'
  el.style.top=(50+r*Math.sin(angle))+'%'
  el.style.rotate=(k*17-8)+'deg'
  el.style.width=width+'%'
  return el
 })
 for(const child of [...holder.children])if(!contents.includes(child))child.remove()
 for(const el of contents)if(!el.parentElement)holder.append(el)
}
function press(root,row){
 all('[data-size]',root).forEach(b=>b.setAttribute('aria-pressed',row.size===+b.dataset.size))
 all('[data-top]',root).forEach(b=>b.setAttribute('aria-pressed',row.toppings.includes(+b.dataset.top)))
}
function change(target,row,info){
 const b=target.closest('button')
 if(!b)return false
 if('size'in b.dataset)row.size=+b.dataset.size
 else if('top'in b.dataset){
  const i=+b.dataset.top
  if(row.toppings.includes(i))row.toppings=row.toppings.filter(j=>j!==i)
  else if(row.toppings.length<limit)row.toppings.push(i)
  else{info.textContent='Já são cinco! Remova um para trocar.';arrive(info,'translateX(9px)',270);return false}
 }else return false
 return true
}
function infoText(row){
 const n=row.toppings.length
 return n>free?'Adicional de '+money(extra*(n-free))+' por tigela.':'A partir do 4º, + '+money(extra)+' por item.'
}
function refresh(reset=false){
 assemble($('#tops'),own.toppings,reset)
 press($('.compose'),own)
 $('#bowl').style.scale=[.9,1,1.08][own.size]
 $('#selected').textContent=own.toppings.length+' de '+limit
 $('#status').textContent=infoText(own)
 $('#revisar b').textContent=money(unit(own))
}
$('.compose').onclick=e=>{if(change(e.target,own,$('#status')))refresh()}
$('#reset').onclick=()=>{own.toppings=[];refresh()}
$('#sorte').onclick=()=>{
 const pool=tops.map((_,i)=>i).filter(i=>i!==own.toppings[0])
 own.toppings=Array.from({length:free},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 refresh(true)
}
$('#revisar').onclick=()=>product(-1)
refresh()
if('IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){arrive($('.base'),'rotate(52deg) scale(.79)',600);refresh(true);observer.disconnect()}
 }),{threshold:.35})
 observer.observe($('#bowl'))
}

const panel=$('#panel'),dialog=$('dialog'),cart=[]
const count=()=>$('#count').textContent=cart.reduce((n,p)=>n+p.qty,0)
const subtotal=()=>cart.reduce((n,p)=>n+total(p),0)
const close=()=>dialog.close()
$('#close').onclick=close
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)close()}
const heading=t=>`<h2 id="title" tabindex="-1">${t}</h2>`
const submit=(t,i='next')=>`<button type="submit" class="btn violet">${t} ${icon(i)}</button>`
function show(html,actions,accept,back=null){
 $('#back').hidden=!back
 $('#back').onclick=back
 panel.innerHTML=`<form autocomplete="off"><div class="body">${html}</div><div class="bottom row">${actions}</div></form>`
 const form=$('#panel form')
 form.onsubmit=e=>{e.preventDefault();accept()}
 if(!dialog.open)dialog.showModal()
 else arrive(form,'translateX(18px)',310)
 $('#title').focus({preventScroll:true})
 $('.body').scrollTop=0
 return form
}
function product(id,index=-1){
 const row=index<0?(id===-1?{...own,toppings:[...own.toppings]}:fresh(id)):{...cart[index],toppings:[...cart[index].toppings]}
 const p=menu[id],bowl=isBowl(row)
 const hero=bowl?`<div class="mini"><img class="base" src="${$('.base').getAttribute('src')}" alt="Tigela de açaí"><div class="layers"></div></div>`:photo(p)
 const pick=bowl?`<p class="recipe"></p><button type="button" class="line" id="adjust" aria-expanded="false">Alterar montagem</button>
 <div id="mix" hidden><fieldset><legend>Tamanho</legend><div class="sizes">${sizesHTML}</div></fieldset>
 <fieldset><legend>Acompanhamentos</legend><div class="options">${options}</div></fieldset></div><p id="warning" role="status"></p>`:
 `<p>${p.desc}</p><b class="unit">${money(p.price)}</b><fieldset><legend>Extras opcionais</legend>${p.extras.map(([label,price],i)=>
 `<label class="opt"><input type="checkbox" value="${i}" ${row.extras.includes(i)?'checked':''}>${label} <b>+ ${money(price)}</b></label>`).join('')}</fieldset>`
 const actions=`<div class="counter"><button type="button" class="circle" aria-label="Diminuir quantidade">${icon('minus')}</button>
 <b aria-live="polite"></b><button type="button" class="circle" aria-label="Aumentar quantidade">${icon('add')}</button></div>
 <button type="submit" class="btn violet" id="save">${index<0?'Adicionar':'Salvar'} <b aria-live="polite"></b></button>`
 const form=show(hero+heading(name(row))+pick+`<label class="field"><span>Observações (opcional)</span>
 <textarea name="note" maxlength="180" rows="2" placeholder="Ex. Uma colher extra">${safe(row.note)}</textarea></label>`,actions,()=>{
  row.note=form.elements.note.value.trim()
  if(index<0)cart.push(row)
  else cart[index]=row
  if(bowl){own.size=row.size;own.toppings=[...row.toppings];refresh()}
  count();bag()
 },index>=0?bag:null)
 function sync(){
  if(bowl){
   assemble($('.layers'),row.toppings)
   press(form,row)
   $('.recipe').textContent=summary(row)
   $('#warning').textContent=infoText(row)
  }else row.extras=all('input:checked',form).map(el=>+el.value)
  $('.counter b').textContent=row.qty
  $('.counter button:first-child').disabled=row.qty===1
  $('.counter button:last-child').disabled=row.qty===30
  $('#save b').textContent=money(total(row))
 }
 $('.counter button:first-child').onclick=()=>{row.qty--;sync()}
 $('.counter button:last-child').onclick=()=>{row.qty++;sync()}
 form.onchange=sync
 if(bowl){
  $('#adjust').onclick=()=>{
   const active=$('#mix').hidden
   $('#mix').hidden=!active
   $('#adjust').textContent=active?'Fechar opções':'Alterar montagem'
   $('#adjust').setAttribute('aria-expanded',active)
   if(active)$('#adjust').scrollIntoView({block:'start'})
  }
  form.onclick=e=>{if(change(e.target,row,$('#warning')))sync()}
 }
 sync()
}
$('#bag').onclick=()=>bag()
function shop(){close();$('#cardapio').scrollIntoView()}
function bag(){
 if(!cart.length){
  show(heading('Sacola vazia')+'<p>Você pode pedir uma receita da casa ou montar sua tigela.</p>',submit('Ver cardápio'),shop)
  return
 }
 const html=heading('Sua sacola')+cart.map((p,i)=>`<div class="item">${isBowl(p)?`<span class="thumb"><img src="${$('.base').getAttribute('src')}" alt=""><span class="layers" data-recipe="${i}"></span></span>`:`<img src="${menu[p.id].img}" alt="">`}<div>
 <div class="row"><b>${p.qty} × ${name(p)}</b><b>${money(total(p))}</b></div>
 ${summary(p)?`<p>${summary(p)}</p>`:''}${p.note?`<p>${safe(p.note)}</p>`:''}
 <div class="row"><button type="button" data-edit="${i}">Editar</button><button type="button" data-delete="${i}">Remover</button></div>
 </div></div>`).join('')+`<div class="money grand">Subtotal <b>${money(subtotal())}</b></div>
 <button type="button" id="more" class="line">Adicionar mais itens</button>`
 const form=show(html,submit('Continuar'),()=>checkout())
 all('[data-recipe]',form).forEach(el=>assemble(el,cart[+el.dataset.recipe].toppings))
 $('#more').onclick=shop
 form.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if('edit'in b.dataset){const i=+b.dataset.edit;product(cart[i].id,i)}
  if('delete'in b.dataset){cart.splice(+b.dataset.delete,1);count();bag()}
 }
}
function checkout(draft={}){
 const html=heading('Como vai receber?')+`<p>Pedido de demonstração. Use dados fictícios.</p>
 <fieldset><legend>Escolha uma opção</legend>
 <label class="opt"><input type="radio" name="mode" value="Retirada" checked> Retirada <b>Grátis</b></label>
 <label class="opt"><input type="radio" name="mode" value="Entrega"> Entrega <b>+ ${money(fee)}</b></label></fieldset>
 <p id="local">Rua das Mangueiras, 162 · Setor Sul</p>
 <label class="field"><span>Seu nome</span><input name="customer" required placeholder="Ex. Ana" pattern=".*\\S.*" maxlength="58"></label>
 <label class="field" id="address"><span>Endereço</span><input name="address" required placeholder="Rua, número e bairro" maxlength="135" pattern=".*\\S.*"></label>
 <label class="field"><span>Pagamento ao receber</span><select name="pay"><option>Pix</option><option>Cartão</option><option>Dinheiro</option></select></label>
 <div class="money">Subtotal <b>${money(subtotal())}</b></div><div class="money grand">Total <b aria-live="polite"></b></div>`
 const form=show(html,submit('Revisar pedido'),()=>{
  const data=Object.fromEntries(new FormData(form))
  const items=cart.map(row=>[`${row.qty} × ${name(row)} — ${money(total(row))}`,summary(row),row.note&&'Obs. '+row.note].filter(Boolean).join('\n')).join('\n\n')
  const text=['Ybá Açaí · Pedido de demonstração',data.customer.trim()+' · '+data.mode,data.address?.trim(),'\n'+items+'\n',
   delivery()?'Entrega '+money(fee):'Retirada grátis','Total '+money(amount())+' · '+data.pay+' ao receber'].filter(Boolean).join('\n')
  receipt(text,data)
 },bag)
 for(const [k,v] of Object.entries(draft))form.elements.namedItem(k).value=v
 const delivery=()=>form.elements.mode.value==='Entrega'
 const amount=()=>subtotal()+(delivery()?fee:0)
 function sync(){
  $('#local').hidden=delivery()
  $('#address').hidden=!delivery()
  form.elements.address.disabled=!delivery()
  $('.grand b').textContent=money(amount())
 }
 form.onchange=sync;sync()
}
function receipt(text,draft){
 show(heading('Seu pedido')+`<p>Simulação pronta. Não há envio nem cobrança.</p>
 <div tabindex="0" class="message">${safe(text)}</div><button type="button" class="btn" id="copy">${icon('copy')} Copiar resumo</button><p id="feedback" role="status"></p>`,
 submit('Concluir e limpar sacola','ok'),()=>{cart.length=0;count();close()},()=>checkout(draft))
 $('#copy').onclick=async()=>{
  const msg=$('.message'),feedback=$('#feedback')
  let ok=false
  try{await navigator.clipboard.writeText(text);ok=true}
  catch{
   const range=document.createRange(),s=getSelection()
   range.selectNodeContents(msg);s.removeAllRanges();s.addRange(range)
   try{ok=document.execCommand('copy')}catch{}
   if(ok)s.removeAllRanges()
  }
  feedback.textContent=ok?'Resumo copiado.':'Texto selecionado. Use Copiar no navegador.'
 }
}
})()
