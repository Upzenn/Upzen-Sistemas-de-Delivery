(() => {
'use strict'
// Valores do cardápio em centavos.
const menu = [
  ['Peixe grelhado',4890,'Filé de peixe com legumes grelhados e molho de ervas.','assets/peixe.webp',false,[['Arroz de limão',700],['Batatas rústicas',900],['Salada verde',600]]],
  ['Risoto de cogumelos',4190,'Arroz arbóreo, cogumelos salteados, parmesão e tomilho.','assets/risoto.webp',true,[['Parmesão extra',400],['Cogumelos extras',800]]],
  ['Nhoque de abóbora',3890,'Nhoque dourado na manteiga com sálvia e castanhas.','assets/nhoque.webp',true,[['Queijo de cabra',700],['Tomates assados',500],['Salada verde',600]]],
  ['Filé ao chimichurri',5290,'Filé na chapa, batatas douradas e tomates na brasa.','assets/file.webp',false,[['Arroz de limão',700],['Chimichurri à parte',300]]],
  ['Frango à parmegiana',3690,'Peito empanado, molho de tomate, muçarela e arroz branco.','assets/parmegiana.webp',false,[['Batatas rústicas',900],['Salada verde',600]]],
  ['Salada da horta',2890,'Folhas frescas, abóbora assada, tomate-cereja e queijo branco.','assets/folhas.webp',true,[['Castanhas tostadas',500],['Queijo extra',500]]],
  ['Bolinhos de risoto',2390,'Quatro bolinhos de arroz cremoso com molho de tomate.','assets/bolinho.webp',true,[['Mais dois bolinhos',900]]],
  ['Bruschettas',1990,'Pão tostado com tomate, azeite de alho e manjericão.','assets/bruschetta.webp',true,[['Queijo de cabra',700]]],
  ['Batatas rústicas',2190,'Batatas com casca, alecrim e maionese de alho.','assets/batata.webp',true,[['Maionese extra',300],['Parmesão ralado',400]]],
  ['Pudim de leite',1290,'Uma fatia de pudim de leite com calda de caramelo.','assets/pudim.webp',true,[['Calda extra',200]]],
  ['Brownie com sorvete',1690,'Chocolate meio amargo com uma bola de sorvete de creme.','assets/brownie.webp',true,[['Outra bola de sorvete',500]]],
  ['Limonada com hortelã',1090,'Limão espremido na hora, gelo e hortelã fresca. Copo de 400 ml.','assets/limonada.webp',true,[['Gengibre fresco',100]]]
].map(([name,price,desc,img,veg,extras], id) => ({name,price,desc,img,veg,extras,id,cat:id<6?1:id<9?2:id<11?3:4}))
const mains = [['Filé na chapa','assets/carne.webp',4390],['Frango grelhado','assets/frango.webp',3290],['Abóbora assada','assets/abobora.webp',2890]]
const sides = [['Arroz branco','assets/arroz.webp'],['Batata rústica','assets/rustica.webp'],['Salada verde','assets/salada.webp']]
const $ = s => document.querySelector(s)
const $$ = s => Array.from(document.querySelectorAll(s))
const icon = id => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`
const currency = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})
const brl = n => currency.format(n/100)
const safe = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
function enter(el, transform, ms=520, delay=0) {
  if (el.animate && !motion.matches) el.animate([{opacity:0,transform},{}],{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.2,.79,.2,1)'})
}
const nav = open => {
  $('header').classList.toggle('on', open)
  $('.toggle').setAttribute('aria-expanded', String(open))
  $('.toggle').setAttribute('aria-label',open?'Fechar navegação':'Abrir navegação')
  $('.toggle').innerHTML=icon(open?'x':'menu')
}
$('.toggle').onclick=()=>nav(!$('header').classList.contains('on'))
document.addEventListener('click',e=>{
  if (!e.target.closest('.toggle') && $('header').classList.contains('on')) nav(false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('header').classList.contains('on')) {nav(false);$('.toggle').focus()}
})
function track(){
  $('header').classList.toggle('scrolled',scrollY>30)
  const links=$$('nav a')
  const where=links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.45).pop()
  links.forEach(a=>a===where?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',track,{passive:true})
track()

// A troca de pratos é manual, pelas setas ou por um arrasto.
let current=0, startX=null, swiped=false
const stage=$('.featured')
function cycle(dx){
  current=(current+dx+3)%3
  const dish=menu[current], old=stage.lastElementChild, fresh=new Image()
  fresh.alt=dish.name
  fresh.src=dish.img
  stage.append(fresh)
  stage.setAttribute('aria-label','Pedir '+dish.name)
  $('.dish-name').textContent=dish.name
  $('.stamp b').textContent=brl(dish.price)
  if(motion.matches||!old.animate)old.remove()
  else{
    old.animate([{}, {opacity:0,transform:`translateX(${-26*dx}%) rotate(${-52*dx}deg) scale(.72)`}],{duration:355,fill:'forwards',easing:'ease-in'}).onfinish=()=>old.remove()
    enter(fresh,`translateX(${37*dx}%) rotate(${65*dx}deg) scale(.72)`,650,95)
    enter($('.stamp'),'rotate(-25deg) scale(.6)',500,175)
    enter($('.dish-name'),`translateX(${26*dx}px)`,430)
  }
}
$('.prev').onclick=()=>cycle(-1)
$('.next').onclick=()=>cycle(1)
stage.onpointerdown=e=>{swiped=false;startX=e.clientX;stage.setPointerCapture(e.pointerId)}
stage.onpointercancel=()=>{startX=null}
stage.onpointerup=e=>{
  if (startX!=null && Math.abs(e.clientX-startX)>42) { swiped=true;cycle(e.clientX<startX?1:-1) }
  startX=null
}
stage.onclick=e=>{ if (!swiped||!e.detail) product(current);swiped=false }
$('.stamp').onclick=$('.dish-name').onclick=()=>product(current)
enter(stage,'rotate(-50deg) scale(.7) translateY(-9%)',1070)
enter($('.stamp'),'rotate(-30deg) scale(.3)',650,410)
$$('.hero-text>*').forEach((el,i)=>enter(el,'translateY(28px)',700,70+i*85))
const cloth=$('.cloth')
$('#inicio').onpointermove=e=>{
  if(!motion.matches && e.pointerType==='mouse') {
    const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5
    cloth.style.translate=`${-1.4*x}% ${-1.6*y}%`
    $('.spin').style.translate=`${2*x}% ${2*y}%`
  }
}
$('#inicio').onpointerleave=()=>{cloth.style.translate=$('.spin').style.translate='0 0'}

let category=0, veg=false
const normalize = s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const search=$('.search input')
const pic = p=>`<span class="dish-pic ${p.id<3?'hero':''}"><img src="${p.img}" alt="" loading="lazy"></span>`
function dishes(){
  const query=normalize(search.value.trim())
  const result=menu.filter(p=>(!category || p.cat===category) && (!veg||p.veg) && normalize(p.name+' '+p.desc).includes(query))
  $('#veggie').setAttribute('aria-pressed',String(veg))
  $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.filter===category)))
  $('#results').textContent=`${result.length} de ${menu.length} itens`
  $('#dishes').innerHTML=result.map(p=>`<button class="card" data-product="${p.id}" aria-haspopup="dialog">${pic(p)}
    <strong>${p.name}</strong><span class="descr">${p.desc}</span><span class="buy">${brl(p.price)}<span class="circle">${icon('plus')}</span></span></button>`).join('') ||
    '<div class="blank"><p>Nenhum item combina com a busca e os filtros.</p><button class="under">Limpar filtros e busca</button></div>'
  $$('.card').forEach((el,i)=>enter(el,'translateY(14px)',340,(i%3)*45))
}
$('#dishes').onclick=e=>{
  const el=e.target.closest('[data-product]')
  if (el) product(+el.dataset.product)
  if(e.target.closest('.blank button')){category=0;veg=false;search.value='';dishes();search.focus()}
}
search.oninput=dishes
$('#veggie').onclick=()=>{veg=!veg;dishes()}
$$('[data-filter]').forEach(b=>b.onclick=()=>{category=+b.dataset.filter;dishes()})
dishes()

const built={id:-1,main:0,sides:[0,1],note:'',qty:1,extras:[]}
const choose=(list,key)=>list.map(([title],i)=>`<button type="button" data-${key}="${i}">${title}</button>`).join('')
const buttons=(el,item)=>{
  el.querySelectorAll('[data-main]').forEach(b=>b.setAttribute('aria-pressed',String(item.main===+b.dataset.main)))
  el.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',String(item.sides.includes(+b.dataset.side))))
}
function changePart(e,item){
  const b=e.target.closest('button')
  if(!b)return false
  if(b.hasAttribute('data-main')) item.main=+b.dataset.main
  else if(b.hasAttribute('data-side')){
    const i=+b.dataset.side
    if(item.sides.includes(i)) item.sides=item.sides.filter(v=>v!==i)
    else item.sides=[...item.sides,i].slice(-2)
  }else return false
  return true
}
const selection = item=>[mains[item.main],...item.sides.map(i=>sides[i])]
const cost=item=>item.id===-1?mains[item.main][2]:menu[item.id].price+item.extras.reduce((v,i)=>v+menu[item.id].extras[i][1],0)
const total=item=>cost(item)*item.qty
const caption=item=>item.id===-1?'Meu prato':menu[item.id].name
const describe=item=>(item.id===-1?selection(item):item.extras.map(i=>menu[item.id].extras[i])).map(([name])=>name).join(', ')
function drawPlate(){
  const holder=$('.ingredients')
  const portions=selection(built)
  const previous=new Map([...holder.children].map(img=>[img.alt,img]))
  holder.replaceChildren(...portions.map(([name,src],i)=>{
    if(previous.has(name))return previous.get(name)
    const img=new Image()
    img.alt=name;img.src=src;img.className='portion'
    enter(img,`translate(${i===2?35:-25}%, -42%) rotate(-17deg) scale(.77)`)
    return img
  }))
  buttons($('.board'),built)
  $('#qty').textContent=built.sides.length+' de 2'
  const needed=2-built.sides.length
  $('#builder-info').textContent=needed?(needed===2?'Escolha dois acompanhamentos.':'Escolha mais um acompanhamento.'):'Toque em outra opção para trocar o acompanhamento.'
  $('.assemble b').textContent=brl(cost(built))
  $('.assemble').disabled=!!needed
}
$('.mains').innerHTML=choose(mains,'main')
$('.sides').innerHTML=choose(sides,'side')
$('.board').onclick=e=>{if(changePart(e,built))drawPlate()}
$('.assemble').onclick=()=>product(-1)
drawPlate()
if('IntersectionObserver' in window) {
  const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return
    enter(target,target.classList.contains('empty')?'rotate(-25deg) scale(.8)':'translateY(24px)',720)
    observer.unobserve(target)
  }),{threshold:.12})
  $$('.menu-top,.filters,.empty,.board h2,.house>div').forEach(el=>observer.observe(el))
}

const panel=$('#panel'),dialog=$('dialog')
let cart=[]
const memory='upz-amesa-1'
function valid(item){
  const index=i=>Number.isInteger(i)&&i>=0
  const okList=(arr,list)=>Array.isArray(arr)&&new Set(arr).size===arr.length&&arr.every(i=>index(i)&&list[i])
  return item&&Number.isInteger(item.qty)&&item.qty>0&&item.qty<=30&&typeof item.note==='string'&&item.note.length<=180&&
    (item.id===-1?index(item.main)&&mains[item.main]&&item.sides.length===2&&okList(item.sides,sides):
     index(item.id)&&menu[item.id]&&okList(item.extras,menu[item.id].extras))
}
try {
  const saved=JSON.parse(localStorage.getItem(memory))
  if(Array.isArray(saved)&&saved.every(valid))cart=saved
} catch {}
function count(){
  $('#count').textContent=cart.reduce((n,item)=>n+item.qty,0)
  try {localStorage.setItem(memory,JSON.stringify(cart))} catch {}
}
count()
const subtotal=()=>cart.reduce((n,item)=>n+total(item),0)
const close=()=>dialog.close()
$('.close').onclick=close
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)close()}
const heading=name=>`<h2 id="title" tabindex="-1">${name}</h2>`
const submit=(title,id='next')=>`<button class="main" type="submit">${title} ${icon(id)}</button>`
function panelView(label,html,bottom,confirm,back=null){
  $('.back').hidden=!back
  $('.back').onclick=back
  $('#label').textContent=label
  panel.innerHTML=`<form autocomplete="off"><div class="scroll">${html}</div><div class="row bottom">${bottom}</div></form>`
  const form=$('#panel form')
  form.onsubmit=e=>{e.preventDefault();confirm()}
  if(!dialog.open)dialog.showModal()
  else enter(form,'translateX(16px)',280)
  $('#title').focus({preventScroll:true})
  $('.scroll').scrollTop=0
  return form
}
function product(id,edit=-1){
  const data=menu[id],custom=id===-1
  const item=edit>=0?{...cart[edit]}:custom?{...built}:{id,qty:1,extras:[],note:''}
  const picker=custom?`<fieldset><legend>Principal</legend><div class="choices">${choose(mains,'main')}</div></fieldset>
    <fieldset><legend>Dois acompanhamentos</legend><div class="choices">${choose(sides,'side')}</div><p role="status" class="notice" id="tip"></p></fieldset>`:
    `<fieldset><legend>Extras opcionais</legend>${data.extras.map(([name,price],i)=>`<label class="option"><input type="checkbox" value="${i}" ${item.extras.includes(i)?'checked':''}><span>${name}</span><b>+ ${brl(price)}</b></label>`).join('')}</fieldset>`
  const content=`${custom?'':pic(data)}${heading(caption(item))}<p>${custom?'Um principal e dois acompanhamentos inclusos.':data.desc}</p>
    <b class="price"></b>${picker}<label class="field"><span>Observações (opcional)</span>
    <textarea name="obs" rows="2" placeholder="${id===11?'Ex. Sem gelo':'Ex. Molho à parte'}" maxlength="180">${safe(item.note)}</textarea></label>`
  const steps=`<div class="step"><button class="circle" aria-label="Diminuir quantidade" type="button">${icon('less')}</button><b aria-live="polite"></b><button class="circle" aria-label="Aumentar quantidade" type="button">${icon('plus')}</button></div>`
  const form=panelView(edit<0?'Personalizar':'Editar item',content,steps+`<button class="main" type="submit">${edit<0?'Adicionar':'Salvar'} <b aria-live="polite"></b></button>`,()=>{
    item.note=form.obs.value.trim()
    if(!valid(item))return
    if(edit>=0)cart[edit]=item
    else cart.push(item)
    count();bag()
  },edit>=0?bag:null)
  function sync(){
    if(custom){
      buttons(form,item)
      $('#tip').textContent=item.sides.length===2?'Para trocar, toque em outra opção.':'Selecione dois acompanhamentos para continuar.'
      $('.bottom .main').disabled=item.sides.length!==2
    } else item.extras=$$('#panel input:checked').map(b=>+b.value)
    $('.price').textContent=brl(cost(item))
    $('.step b').textContent=item.qty
    $('.step button:first-child').disabled=item.qty===1
    $('.step button:last-child').disabled=item.qty===30
    $('.bottom .main b').textContent=brl(total(item))
  }
  $('.step button:first-child').onclick=()=>{item.qty--;sync()}
  $('.step button:last-child').onclick=()=>{item.qty++;sync()}
  form.onchange=sync
  if(custom)form.onclick=e=>{if(changePart(e,item))sync()}
  sync()
}

$('.bag').onclick=()=>bag()
function bag(){
  if(!cart.length){
    panelView('Sacola',heading('Sacola vazia')+'<p>Que tal começar com um prato da casa?</p>',submit('Ver cardápio','down'),()=>{close();$('#cardapio').scrollIntoView()})
    return
  }
  const content=heading('Sua sacola')+cart.map((item,i)=>`<div class="line-item">
    <img src="${item.id===-1?mains[item.main][1]:menu[item.id].img}" alt="">
    <div class="summary"><div class="row"><b>${item.qty} × ${caption(item)}</b><b>${brl(total(item))}</b></div>
    ${describe(item)?`<p>${describe(item)}</p>`:''}${item.note?`<p>${safe(item.note)}</p>`:''}
    <div class="row"><button type="button" class="edit" data-edit="${i}">Editar</button><button type="button" class="edit" data-delete="${i}">Remover</button></div></div></div>`).join('')+
    `<div class="sum grand">Subtotal <b>${brl(subtotal())}</b></div><button type="button" class="under more">Escolher mais itens</button>`
  const form=panelView('À Mesa',content,submit('Continuar'),()=>checkout())
  form.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if('edit' in b.dataset){const i=+b.dataset.edit;product(cart[i].id,i)}
    if('delete' in b.dataset){cart.splice(+b.dataset.delete,1);count();bag()}
    if(b.matches('.more')){close();$('#cardapio').scrollIntoView()}
  }
}
function checkout(draft={}){
  const fee=690
  const content=heading('Como vai receber?')+`<p>Simulação local. Use dados fictícios.</p>
  <fieldset><legend>Escolha uma opção</legend>
  <label class="option"><input type="radio" name="method" value="Retirada" checked> Retirada no salão <b>Grátis</b></label>
  <label class="option"><input type="radio" name="method" value="Entrega"> Entrega <b>+ ${brl(fee)}</b></label></fieldset>
  <p class="pickup">Rua das Jabuticabeiras, 28 · Vila Jardim</p>
  <label class="field"><span>Nome</span><input name="customer" placeholder="Ex. Ana" required maxlength="55" pattern=".*\\S.*"></label>
  <label class="field address"><span>Endereço de entrega</span><input name="address" required pattern=".*\\S.*" maxlength="140" placeholder="Rua, número e bairro"></label>
  <label class="field"><span>Pagamento ao receber</span><select name="payment"><option>Pix</option><option>Cartão</option><option>Dinheiro</option></select></label>
  <div class="sum">Subtotal <b>${brl(subtotal())}</b></div><div class="sum grand">Total <b aria-live="polite"></b></div>`
  const form=panelView('Pedido de demonstração',content,submit('Revisar pedido'),()=>{
    const data=Object.fromEntries(new FormData(form))
    const items=cart.map(p=>[`${p.qty} × ${caption(p)} — ${brl(total(p))}`,describe(p),p.note&&'Obs. '+p.note].filter(Boolean).join('\n')).join('\n\n')
    const summary=['À Mesa · Pedido de demonstração',data.customer.trim()+' · '+data.method,
      data.address?.trim(),'\n'+items+'\n',delivery()?'Entrega '+brl(fee):'Retirada grátis','Total '+brl(amount())+' · '+data.payment+' ao receber'].filter(Boolean).join('\n')
    receipt(summary,()=>checkout(data))
  },bag)
  for(const [key,value] of Object.entries(draft)) form.elements.namedItem(key).value=value
  const delivery=()=>form.elements.namedItem('method').value==='Entrega'
  const amount=()=>subtotal()+(delivery()?fee:0)
  function sync(){
    $('.pickup').hidden=delivery()
    $('.address').style.display=delivery()?'block':'none'
    form.elements.address.disabled=!delivery()
    $('.grand b').textContent=brl(amount())
  }
  form.onchange=sync;sync()
}
function receipt(summary,back,booking=false){
  panelView('Demonstração',heading(booking?'Sua reserva':'Seu pedido')+
    `<p>${booking?'Nenhuma mesa foi reservada.':'O pedido não foi enviado e não há cobrança.'} Você pode copiar o resumo abaixo.</p>
    <div class="message" tabindex="0">${safe(summary)}</div><button type="button" class="main copy">${icon('copy')} Copiar resumo</button><p class="notice" role="status"></p>`,
    submit(booking?'Fechar simulação':'Concluir e esvaziar sacola','check'),()=>{if(!booking){cart=[];count()} close()},back)
  $('.copy').onclick=async()=>{
    const msg=$('.message'),notice=$('.notice')
    let copied=false
    try{await navigator.clipboard.writeText(summary);copied=true}
    catch{
      const range=document.createRange(),s=getSelection()
      range.selectNodeContents(msg);s.removeAllRanges();s.addRange(range)
      try{copied=document.execCommand('copy')}catch{}
      if(copied)s.removeAllRanges()
    }
    notice.textContent=copied?'Resumo copiado.':'Texto selecionado. Use a opção Copiar do seu navegador.'
  }
}
function reserve(draft={}){
  const date=new Date()
  const dates=[]
  for(let i=0;i<30;i++){
    date.setDate(date.getDate()+1)
    if(date.getDay()!==1) dates.push({name:date.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'}),weekend:[6,0].includes(date.getDay())})
  }
  const content=heading('Reservar mesa')+`<p>Escolha um dia a partir de amanhã. O salão fecha às segundas. Esta é uma simulação, use um nome fictício.</p>
    <label class="field"><span>Dia</span><select name="day">${dates.map(({name},i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
    <div class="pair"><label class="field"><span>Horário</span><select name="time"></select></label>
    <label class="field"><span>Pessoas</span><select name="people">${[1,2,3,4,5,6,7,8].map(i=>`<option>${i}</option>`).join('')}</select></label></div>
    <label class="field"><span>Nome para a reserva</span><input name="customer" required pattern=".*\\S.*" placeholder="Ex. Ana" maxlength="55"></label>`
  const form=panelView('Salão · À Mesa',content,submit('Revisar reserva'),()=>{
    const data=Object.fromEntries(new FormData(form))
    const summary=`À Mesa · Simulação de reserva\n${data.customer.trim()} · ${data.people} ${+data.people===1?'pessoa':'pessoas'}\n${dates[data.day].name} às ${data.time}\nRua das Jabuticabeiras, 28 · Vila Jardim`
    receipt(summary,()=>reserve(data),true)
  })
  function times(){
    const hours=dates[form.day.value].weekend?9:7
    form.time.innerHTML=Array.from({length:hours},(_,i)=>`<option>${11+Math.floor(i/2)}:${i%2?'30':'00'}</option>`).join('')
  }
  form.day.value=draft.day||'0'
  form.day.onchange=times;times()
  form.people.value=draft.people||'2'
  form.time.value=draft.time||'12:00'
  form.customer.value=draft.customer||''
}
$$('.reserve').forEach(b=>b.onclick=()=>reserve())
})()
