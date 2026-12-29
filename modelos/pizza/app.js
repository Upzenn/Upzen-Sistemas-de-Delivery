(() => {
'use strict'
const $ = s => document.querySelector(s)
const $$ = s => [...document.querySelectorAll(s)]
const money = cents => (cents / 100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const icon = id => '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>'
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const food = window.vespera
const pizzas = food.filter(item => item.cat === 'Pizzas')
const product = id => food.find(item => item.id === id)
const addOns = {'Queijo extra':650,Azeitonas:350,Bacon:750,'Cebola roxa':350,'Tomate confit':550}
const borders = {'Borda tradicional':0,'Borda de catupiry':900,'Borda de cheddar':900}
const sizes = {G:'Grande · 8 fatias',M:'Média · 6 fatias'}
const deliveryFee = 690
const modal = $('#modal')
const featured = ['marga','cala']
const cart = []
let delivery = true
let draft,editing
let previousFocus

function toggleNav(open) {
  $('.toggle').setAttribute('aria-expanded',String(open))
  $('.toggle').setAttribute('aria-label',(open?'Fechar':'Abrir')+' menu')
}

function cycle(side) {
  let i = pizzas.findIndex(p => p.id === featured[side])
  do { i = (i+1)%pizzas.length } while (pizzas[i].id === featured[1-side])
  const next = pizzas[i]
  featured[side] = next.id
  const label = $$('.selectors button')[side]
  label.setAttribute('aria-label','Trocar '+next.short)
  label.querySelector('span').textContent = next.short
  const piece = $$('.spin .piece')[side]
  piece.querySelector('img').src = next.photo
  piece.classList.remove('switch')
  void piece.offsetWidth
  piece.classList.add('switch')
}

const filters = ['Tudo',...new Set(food.map(p => p.cat))]
$('#filters').innerHTML = filters.map(cat => `<button data-filter="${cat}">${cat}</button>`).join('')
function filter(cat) {
  $$('[data-filter]').forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.filter===cat)))
  $('#items').innerHTML = food.filter(p => cat==='Tudo'||p.cat===cat).map((p,index) => `
    <button class="product" data-item="${p.id}" style="--delay:${Math.min(index*45,225)}ms">
      <span class="photo ${p.short?'pizza':''}"><img loading="lazy" src="${p.photo}" alt=""></span>
      <span class="name">${p.name}</span><span class="desc">${p.desc}</span>
      <span class="money"><span>${money(p.price)}${p.short?' · 8 fatias':''}</span>${icon('plus')}</span>
    </button>`).join('')
}
filter('Tudo')

function show(title,body,actions,keep=false) {
  const lastScroll = keep ? $('.body').scrollTop : 0
  const lastControl = keep ? document.activeElement.id : null
  modal.innerHTML = `<div class="head"><h2 id="title" tabindex="-1">${title}</h2><button class="control" data-close aria-label="Fechar">${icon('close')}</button></div>
    <div class="body">${body}</div><div class="bottom">${actions}</div>`
  if (!modal.open) {
    previousFocus = document.activeElement
    modal.showModal()
  }
  const target = lastControl && document.getElementById(lastControl)
  const focus = target && !target.disabled ? target : $('#title')
  focus.focus({preventScroll:true})
  $('.body').scrollTop = lastScroll
}
modal.addEventListener('close',() => {
  if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({preventScroll:true})
})
modal.addEventListener('click',e => {
  if(e.target!==modal)return
  const bounds = modal.getBoundingClientRect()
  if(e.clientX<bounds.left || e.clientX>bounds.right || e.clientY<bounds.top || e.clientY>bounds.bottom)modal.close()
})
document.addEventListener('keydown',e => {
  if (e.key==='Escape' && $('.toggle').getAttribute('aria-expanded')==='true') {
    toggleNav(false)
    $('.toggle').focus()
  }
})

function basePrice(p,size) {return p.price - (size==='M'?1000:0)}
function subtotal(item) {
  const base = Math.max(...item.ids.map(id => basePrice(product(id),item.size)))
  return (base + borders[item.border] + item.extras.reduce((sum,key)=>sum+addOns[key],0))*item.qty
}
function sum() {return cart.reduce((value,item)=>value+subtotal(item),0)}
function fee() {return delivery && cart.length ? deliveryFee : 0}
function titleOf(item) {return item.ids.map(id=>product(id).name).join(' / ')}
function description(item) {
  return item.size ? [sizes[item.size],item.border,...item.extras].join(' · ') : ''
}
function available() {
  return [...new Set(draft.ids.flatMap(id => product(id).extras))]
}
function picture(item) {
  const imgs = item.ids.map(id=>`<img src="${product(id).photo}" alt="">`)
  if(imgs.length===1)return `<div class="preview">${imgs[0]}</div>`
  return `<div class="preview"><div class="pie">${imgs.map(img=>'<span class="piece">'+img+'</span>').join('')}</div></div>`
}
function quantity(item,index='draft') {
  return `<div class="qty">
    <button id="less-${index}" data-qty="${index}" data-by="-1" aria-label="Diminuir quantidade" ${item.qty===1?'disabled':''}>${icon('minus')}</button>
    <b aria-live="polite">${item.qty}</b>
    <button id="more-${index}" data-qty="${index}" data-by="1" aria-label="Aumentar quantidade" ${item.qty===99?'disabled':''}>${icon('plus')}</button>
  </div>`
}
function begin(ids,index=-1) {
  editing = index
  draft = index<0 ? {
    ids:[...ids],qty:1,size:product(ids[0]).short?'G':null,
    border:'Borda tradicional',extras:[],note:''
  } : {...cart[index],ids:[...cart[index].ids],extras:[...cart[index].extras]}
  configure()
}
function pizzaOptions() {
  const split = draft.ids.length===2
  const price = p => money(basePrice(p,draft.size))
  const choices = draft.ids.map((id,i)=>`
    <label class="subtitle" for="flavor-${i}">${split?(i?'Segunda metade':'Primeira metade'):'Sabor'}</label>
    <select id="flavor-${i}" data-flavor="${i}">${pizzas.map(p=>`
      <option value="${p.id}" ${p.id===id?'selected':''} ${p.id===draft.ids[1-i]?'disabled':''}>${p.name} · ${price(p)}</option>
    `).join('')}</select>
    <p class="help">${product(id).desc}</p>`).join('')
  return `${picture(draft)}
    <div class="line"><button id="whole" data-split="1" aria-pressed="${!split}">Inteira</button>
    <button id="split-pizza" data-split="2" aria-pressed="${split}">Meia a meia</button></div>
    ${split?'<p class="help">A pizza leva o preço do sabor mais caro. Os adicionais valem para as duas metades.</p>':''}
    ${choices}
    <p class="subtitle">Tamanho</p>
    <div class="line">${Object.keys(sizes).map(size=>`
      <button id="size-${size}" data-size="${size}" aria-pressed="${size===draft.size}">${sizes[size]}<small>${money(Math.max(...draft.ids.map(id=>basePrice(product(id),size))))}</small></button>
    `).join('')}</div>
    <label class="subtitle" for="border">Borda</label>
    <select id="border">${Object.entries(borders).map(([key,cost])=>`<option ${draft.border===key?'selected':''} value="${key}">${key} · ${cost?'+'+money(cost):'inclusa'}</option>`).join('')}</select>
    <p class="subtitle">Adicionais</p>
    ${available().map((key,i)=>`<label class="option"><input id="extra-${i}" type="checkbox" data-extra="${key}" ${draft.extras.includes(key)?'checked':''}><span>${key}</span>+${money(addOns[key])}</label>`).join('')}`
}
function configure(keep=false) {
  const p = product(draft.ids[0])
  const title = draft.size ? 'Monte sua pizza' : p.name
  const item = draft.size ? pizzaOptions() : `
    <img class="sidephoto" src="${p.photo}" alt="">
    <p>${p.desc}</p><p class="subtitle">${money(p.price)}</p>`
  const note = `<label for="note" class="subtitle">Observação (opcional)</label>
    <textarea id="note" rows="2" maxlength="180" placeholder="${draft.size?'Ex. Sem cebola, por favor':'Como você prefere?'}">${escape(draft.note)}</textarea>`
  const actions = `${quantity(draft)}<button class="btn" data-save>${editing<0?'Adicionar':'Salvar'} <span class="price" aria-live="polite">${money(subtotal(draft))}</span></button>`
  show(title,item+note,actions,keep)
}
modal.addEventListener('input',e => {
  if (e.target.id==='note') draft.note=e.target.value
})
modal.addEventListener('change',e => {
  const target = e.target
  if (target.hasAttribute('data-flavor')) {
    draft.ids[Number(target.dataset.flavor)] = target.value
    draft.extras = draft.extras.filter(key=>available().includes(key))
    configure(true)
    return
  }
  if (target.hasAttribute('data-extra')) {
    const key = target.dataset.extra
    draft.extras = target.checked ? [...draft.extras,key] : draft.extras.filter(k=>k!==key)
  }
  if (target.id==='border') draft.border=target.value
  if ($('[data-save]')) $('[data-save] .price').textContent=money(subtotal(draft))
})

function entries(readonly=false) {
  return cart.map((item,i)=>`
    <div class="entry">
      ${picture(item)}
      <div class="details">
        <div class="row"><strong>${readonly?item.qty+' × ':''}${titleOf(item)}</strong><strong class="price">${money(subtotal(item))}</strong></div>
        ${item.size?'<p>'+description(item)+'</p>':''}
        ${item.note.trim()?'<p>Obs. '+escape(item.note.trim())+'</p>':''}
        ${readonly?'':`<div class="links">${quantity(item,i)}
          <button class="text" data-edit="${i}" aria-label="Editar ${titleOf(item)}">Editar</button>
          <button class="control" data-remove="${i}" aria-label="Remover ${titleOf(item)}">${icon('bin')}</button>
        </div>`}
      </div>
    </div>`).join('')
}
function totals() {
  return `<div class="totals" aria-live="polite">
    <div class="row">Subtotal <span>${money(sum())}</span></div>
    <div class="row">${delivery?'Taxa de entrega':'Retirada na pizzaria'} <span>${money(fee())}</span></div>
    <div class="row total">Total <span>${money(sum()+fee())}</span></div>
  </div>`
}
function basket(keep=false) {
  $('[data-count]').textContent=cart.reduce((n,item)=>n+item.qty,0)
  if(!cart.length){
    show('Minha sacola','<div class="empty"><img src="assets/chef.svg" alt=""><strong>A sacola está vazia.</strong><p>Qual vai ser o primeiro sabor?</p></div>','<button class="btn" data-more>Ver cardápio '+icon('right')+'</button>')
    return
  }
  show('Minha sacola',entries()+`
    <p class="subtitle">Como você quer receber?</p>
    <div class="line"><button id="delivery" data-delivery="yes" aria-pressed="${delivery}">Entrega</button>
      <button id="pickup" data-delivery="no" aria-pressed="${!delivery}">Retirada</button></div>
    ${delivery?'':'<p class="help">Rua do Forno, 48 · Vila Mariana, São Paulo</p>'}
    ${totals()}
    <p class="demo">Demonstração. Nenhum pedido ou pagamento será enviado.</p>`,
    '<button class="text" data-more>Mais itens</button><button class="btn" data-review>Simular pedido '+icon('right')+'</button>',keep)
}
function review() {
  show('Resumo do pedido',
    '<p><strong>Simulação da Véspera</strong></p><p class="help">O resumo fica só neste dispositivo. Nada foi enviado.</p>'+
    entries(true)+totals()+'<div class="row"><button class="text" data-cart>Editar sacola</button><button class="text" data-reset>Recomeçar</button></div><div id="status" role="status"></div>',
    '<button class="btn" data-copy>'+icon('copy')+'Copiar pedido</button>')
}
async function copy() {
  const lines = cart.map(item => [
    item.qty+' × '+titleOf(item)+' · '+money(subtotal(item)),
    description(item),
    item.note.trim() && 'Obs. '+item.note.trim()
  ].filter(Boolean).join('\n'))
  const text = ['Véspera • Simulação de pedido',...lines,
    'Subtotal '+money(sum()),
    delivery?'Taxa de entrega '+money(fee()):'Retirada na pizzaria · Sem taxa',
    'Total '+money(sum()+fee()),'Demonstração. Nada foi enviado.'].join('\n\n')
  const status = $('#status')
  try {
    await navigator.clipboard.writeText(text)
    status.textContent='Pedido copiado!'
  } catch {
    const result=document.createElement('textarea')
    result.readOnly=true
    result.setAttribute('aria-label','Pedido para copiar')
    result.rows=5
    result.value=text
    status.replaceChildren(result)
    result.select()
    let copied=false
    try {copied=document.execCommand('copy')} catch {}
    if (copied) status.textContent='Pedido copiado!'
    else status.prepend('Selecione e copie o resumo abaixo.')
  }
  if (status.isConnected) status.scrollIntoView({block:'nearest'})
}

document.addEventListener('click',e => {
  const button=e.target.closest('button')
  const open=$('.toggle').getAttribute('aria-expanded')==='true'
  if (button?.classList.contains('toggle')) return toggleNav(!open)
  if (open) toggleNav(false)
  if (!button || button.disabled) return
  const d=button.dataset
  if ('cycle' in d) return cycle(Number(d.cycle))
  if ('filter' in d) return filter(d.filter)
  if ('item' in d) return begin([d.item])
  if ('half' in d) return begin(featured)
  if ('close' in d) return modal.close()
  if ('cart' in d) return basket()
  if ('split' in d) {
    if (Number(d.split)===draft.ids.length)return
    if (d.split==='1') draft.ids.pop()
    else draft.ids.push(featured.find(id=>id!==draft.ids[0]))
    draft.extras=draft.extras.filter(key=>available().includes(key))
    return configure(true)
  }
  if ('size' in d) {
    draft.size=d.size
    return configure(true)
  }
  if ('qty' in d) {
    const local = d.qty==='draft'
    const item = local?draft:cart[Number(d.qty)]
    item.qty=Math.min(99,Math.max(1,item.qty+Number(d.by)))
    return local?configure(true):basket(true)
  }
  if ('save' in d) {
    if(editing===-1) cart.push(draft)
    else cart[editing]=draft
    basket()
    if (cart.length>1) $('.body').scrollTop=$('.body').scrollHeight
    return
  }
  if ('edit' in d) return begin([],Number(d.edit))
  if ('remove' in d) {
    cart.splice(Number(d.remove),1)
    return basket(true)
  }
  if ('delivery' in d) {
    delivery=d.delivery==='yes'
    return basket(true)
  }
  if ('review' in d) return review()
  if ('copy' in d) return copy()
  if ('reset' in d) {
    cart.length=0
    delivery=true
    $('[data-count]').textContent='0'
    filter('Tudo')
  }
  if ('more' in d || 'reset' in d) {
    modal.close()
    $('#cardapio').scrollIntoView()
  }
})
})()
