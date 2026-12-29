(() => {
  'use strict'
  const {items, brl, icon} = window.Dobra
  const deliveryFee = 690
  const pickup = 'Rua 8, 42 · Setor Oeste, Goiânia'
  const cart = []
  const maxQuantity = 99
  const money = n => brl(n)
  const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const unit = row => row.item.price + row.extras.reduce((s,i) => s + row.item.extras[i][1], 0)
  const line = row => row.qty * unit(row)
  const subtotal = () => cart.reduce((s,row) => s + line(row), 0)
  const count = () => cart.reduce((s,row) => s + row.qty, 0)
  const options = row => row.extras.map(i => row.item.extras[i][0]).join(', ')
  const clone = value => typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value))
  const isCustom = item => item.recipe != null
  const photo = item => isCustom(item) && window.Dobra.thumbnail
    ? window.Dobra.thumbnail(item.recipe)
    : `<img src="${escape(item.img)}" alt="">`
  const signal = () => window.dispatchEvent(new CustomEvent('sacola', {detail:{count:count(), total:subtotal()}}))

  const dialog = document.createElement('dialog')
  dialog.id = 'pedido'
  dialog.setAttribute('aria-labelledby','pd-title')
  dialog.innerHTML = `<div class="pd-bar">
    <button type="button" data-action="back" aria-label="Voltar">${icon('back')}</button>
    <div class="pd-brand"><svg role="img" aria-label="Dobra" viewBox="0 0 1014 250"><use href="#brand"/></svg><span></span></div>
    <button type="button" data-action="close" aria-label="Fechar pedido">${icon('close')}</button>
  </div><div class="pd-content"></div>`
  document.body.appendChild(dialog)
  const $ = s => dialog.querySelector(s)
  const area = $('.pd-content')
  const back = $('[data-action="back"]')
  let clickedOutside = false
  const outside = e => e.clientX < dialog.getBoundingClientRect().left
  dialog.addEventListener('pointerdown', e => { clickedOutside = outside(e) })
  dialog.addEventListener('click', e => {
    if (e.target === dialog && clickedOutside && outside(e)) dialog.close()
  })
  $('[data-action="close"]').onclick = () => dialog.close()
  dialog.addEventListener('close', () => {
    if (dialog.open) return
    area.replaceChildren()
    back.onclick = null
  })
  const heading = name => `<h2 id="pd-title" tabindex="-1">${escape(name)}</h2>`
  const next = (text, sum, action) => `<button type="submit" class="pd-main" data-action="${action}">
    <span>${text}</span>${sum !== null ? `<b aria-live="polite">${money(sum)}</b>` : icon('arrow')}</button>`
  function show(screen, title, body, actions, submit, returnTo = null){
    const alreadyOpen = dialog.open
    back.hidden = !returnTo
    back.onclick = returnTo
    $('.pd-brand span').textContent = title
    dialog.dataset.view = screen
    area.innerHTML = `<form autocomplete="off"><div class="pd-scroll">${body}</div><div class="pd-foot">${actions}</div></form>`
    const form = $('form')
    form.onsubmit = event => {event.preventDefault(); submit(form)}
    if (!alreadyOpen) dialog.showModal()
    $('#pd-title').focus({preventScroll:true})
    $('.pd-scroll').scrollTop = 0
    if (alreadyOpen && !matchMedia('(prefers-reduced-motion: reduce)').matches && form.animate) {
      form.animate([{opacity:.4, transform:'translateX(13px)'},{}],{duration:220,easing:'cubic-bezier(.22,.75,.19,1)'})
    }
    return form
  }

  function stepper(qty, name){
    return `<div class="pd-step">
      <button type="button" data-action="minus" aria-label="Diminuir quantidade de ${escape(name)}" ${qty<=1?'disabled':''}>${icon('minus')}</button>
      <b aria-live="polite">${qty}</b>
      <button type="button" data-action="plus" aria-label="Aumentar quantidade de ${escape(name)}" ${qty>=maxQuantity?'disabled':''}>${icon('plus')}</button>
    </div>`
  }
  function bindStepper(container, row, update){
    const less = container.querySelector('[data-action="minus"]')
    const more = container.querySelector('[data-action="plus"]')
    const change = diff => {
      row.qty = Math.max(1,Math.min(maxQuantity,row.qty + diff))
      container.querySelector('b').textContent = row.qty
      less.disabled = row.qty <= 1
      more.disabled = row.qty >= maxQuantity
      update()
    }
    less.onclick = () => change(-1)
    more.onclick = () => change(1)
  }

  function product(item, original = null, fromCart = false, saved = original){
    if (!item) return
    const row = {item, extras:[...(saved?.extras || [])], qty:saved?.qty || 1, note:saved?.note || ''}
    const canEditLayers = isCustom(item) && typeof window.sacola.noEditRecipe === 'function'
    const addOns = isCustom(item) ? [] : (item.extras || [])
    const body = `<div class="pd-feature">
        ${photo(item)}
        <div>${heading(item.name)}<strong class="pd-price">${money(item.price)}</strong></div>
      </div>
      <p class="pd-desc">${escape(item.desc)}</p>
      ${canEditLayers?'<button type="button" data-action="layers" class="pd-inline">Alterar camadas</button>':''}
      ${addOns.length?`<fieldset class="pd-addons">
        <legend>Extras <small>Opcional</small></legend>
        ${addOns.map(([name,price],i)=>`<label>
          <input type="checkbox" name="extra" value="${i}" ${row.extras.includes(i)?'checked':''}>
          <span class="pd-check">${icon('check')}</span><span>${escape(name)}</span>
          <b>${price?'+ '+money(price):'Grátis'}</b>
        </label>`).join('')}
      </fieldset>`:''}
      <label class="pd-field"><span>Observações <small>Opcional</small></span>
      <textarea name="obs" maxlength="180" rows="2" placeholder="${isCustom(item)||item.cat===1?'Ex. Cortar ao meio':item.cat===2?'Ex. Molho à parte':'Ex. Sem canudo'}">${escape(row.note)}</textarea></label>`
    const button = next(original?'Salvar':'Adicionar',line(row),'save')
    const form = show('item', original?'Editar item':'Seu pedido', body, stepper(row.qty,item.name)+button, () => {
      row.note = form.elements.obs.value.trim()
      const position = cart.indexOf(original)
      if (position < 0) cart.push(row)
      else cart[position] = row
      signal()
      showCart()
    }, fromCart ? showCart : null)
    const update = () => {
      const amount = $('.pd-main b')
      amount.textContent = money(line(row))
      if (amount.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        amount.animate([{transform:'translateY(3px)',opacity:.5},{}],{duration:180,easing:'ease-out'})
      }
    }
    bindStepper($('.pd-step'),row,update)
    form.onchange = () => {
      row.extras = Array.from(form.querySelectorAll('input[name="extra"]:checked'), el => +el.value)
      update()
    }
    if (canEditLayers) $('[data-action="layers"]').onclick = () => {
      row.note = form.elements.obs.value
      dialog.close()
      window.sacola.noEditRecipe(clone(item.recipe), updated => {
        // Ao cancelar o montador, retoma o item sem descartar a observação ou a quantidade.
        product(updated ? clone(updated) : item,original,fromCart,row)
      })
    }
  }

  function browse(){
    dialog.close()
    const menu = document.querySelector('#cardapio')
    if (!menu) return
    const target = menu.querySelector('h2') || menu
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex','-1')
    target.focus({preventScroll:true})
    menu.scrollIntoView({block:'start'})
  }
  function suggestions(){
    if (!cart.some(row => isCustom(row.item) || row.item.cat === 1)) return ''
    const choices = [2,3].filter(cat => !cart.some(row => row.item.cat === cat))
      .map(cat => items.find(item => item.cat === cat)).filter(Boolean)
    if (!choices.length) return ''
    return `<div class="pd-side"><h3>Pra acompanhar</h3>${choices.map(item =>
      `<button type="button" data-action="suggest" data-id="${item.id}">
        ${photo(item)}<span>${escape(item.name)}</span><b>${money(item.price)}</b>${icon('plus')}
      </button>`).join('')}</div>`
  }
  function showCart(){
    if (!cart.length){
      show('cart','Seu pedido',`<div class="pd-empty">
        ${icon('bag')}${heading('Sacola vazia')}<p>Escolha seu primeiro item no cardápio.</p>
        </div>`,next('Ver cardápio',null,'browse'),browse)
      return
    }
    const entries = cart.map((row,i) => `<li class="pd-item" data-line="${i}">
      ${photo(row.item)}<div class="pd-text">
        <div class="pd-row"><h3>${escape(row.item.name)}</h3><b class="pd-line">${money(line(row))}</b></div>
        ${isCustom(row.item)?`<p>${escape(row.item.desc)}</p>`:''}
        ${row.extras.length?`<p>Com ${escape(options(row))}</p>`:''}
        ${row.note?`<p>${escape(row.note)}</p>`:''}
      </div>
      <div class="pd-controls">
        <button type="button" class="pd-inline" data-action="edit" aria-label="Editar ${escape(row.item.name)}">Editar</button>
        <button type="button" class="pd-inline" data-action="remove" aria-label="Remover ${escape(row.item.name)}">Remover</button>
        ${stepper(row.qty,row.item.name)}
      </div>
    </li>`).join('')
    const body = heading('Sua sacola') + `<ul class="pd-list">${entries}</ul>
      <div class="pd-row pd-sum"><span>Subtotal</span><b>${money(subtotal())}</b></div>
      <button type="button" class="pd-more" data-action="browse">${icon('plus')}Escolher mais itens</button>
      ${suggestions()}`
    const form = show('cart','Seu pedido',body,next('Continuar',subtotal(),'checkout'),() => checkout())
    form.querySelectorAll('[data-line]').forEach(el => {
      const index = +el.dataset.line
      const row = cart[index]
      bindStepper(el.querySelector('.pd-step'),row,()=>{
        el.querySelector('.pd-line').textContent = money(line(row))
        $('.pd-sum b').textContent = $('.pd-main b').textContent = money(subtotal())
        signal()
      })
      el.querySelector('[data-action="edit"]').onclick = () => product(row.item,row,true)
      el.querySelector('[data-action="remove"]').onclick = () => {
        cart.splice(index,1)
        signal()
        showCart()
        $(`[data-line="${Math.min(index,cart.length-1)}"] [data-action="edit"]`)?.focus()
      }
    })
    form.querySelector('[data-action="browse"]').onclick = browse
    form.querySelectorAll('[data-action="suggest"]').forEach(button => {
      button.onclick = () => product(items[+button.dataset.id],null,true)
    })
  }

  function checkout(saved = {}){
    const body = heading('Como vai receber?') + `<p class="pd-info">Pedido de teste. Use dados fictícios.</p>
      <fieldset class="pd-delivery"><legend>Recebimento</legend>
        <label><input type="radio" name="mode" value="Retirada" checked><span>Retirada <small>Grátis</small></span></label>
        <label><input type="radio" name="mode" value="Entrega"><span>Entrega <small>+ ${money(deliveryFee)}</small></span></label>
      </fieldset>
      <p class="pd-address">${pickup}</p>
      <label class="pd-field"><span>Nome</span>
        <input type="text" name="customer" required maxlength="48" pattern=".*\\S.*" placeholder="Ex. Alex"></label>
      <label class="pd-field pd-where" hidden><span>Endereço de entrega</span>
        <input type="text" name="address" required maxlength="140" pattern=".*\\S.*" placeholder="Rua, número, bairro e complemento"></label>
      <label class="pd-field"><span>Pagamento ao receber</span>
        <select name="payment"><option>Pix</option><option>Cartão</option><option>Dinheiro</option></select></label>
      <div class="pd-bill">
        <div class="pd-row"><span>Subtotal</span><b>${money(subtotal())}</b></div>
        <div class="pd-row pd-fee"><span>Entrega</span><b>${money(deliveryFee)}</b></div>
        <div class="pd-row pd-sum"><span>Total</span><b></b></div>
      </div>`
    const form = show('checkout','Recebimento',body,next('Revisar pedido',subtotal(),'review'), () => {
      const data = Object.fromEntries(new FormData(form))
      review(data)
    },showCart)
    for (const [key,value] of Object.entries(saved)) form.elements.namedItem(key).value = value
    const change = () => {
      const delivery = form.elements.mode.value === 'Entrega'
      $('.pd-address').hidden = delivery
      $('.pd-where').hidden = !delivery
      $('.pd-fee').hidden = !delivery
      form.elements.address.disabled = !delivery
      $('.pd-sum b').textContent = $('.pd-main b').textContent = money(subtotal()+(delivery?deliveryFee:0))
    }
    form.onchange = change
    change()
  }

  async function copySummary(summary){
    const notice = $('.pd-status')
    let copied = false
    try {
      await navigator.clipboard.writeText(summary)
      copied = true
    } catch {
      const box = $('.pd-receipt')
      if (!box) return
      const selection = window.getSelection()
      const range = document.createRange()
      range.selectNodeContents(box)
      selection.removeAllRanges()
      selection.addRange(range)
      try { copied = document.execCommand('copy') } catch {}
      if (copied) selection.removeAllRanges()
    }
    notice.textContent = copied?'Resumo copiado!':'Selecione e copie o texto do resumo.'
    if (copied) notice.scrollIntoView({block:'nearest'})
  }

  function review(data){
    const delivery = data.mode === 'Entrega'
    const fee = delivery ? deliveryFee : 0
    const lines = cart.map(row => [
      `${row.qty} × ${row.item.name} — ${money(line(row))}`,
      isCustom(row.item)?row.item.desc:'',
      row.extras.length?'Adicionais — '+options(row):'',
      row.note?'Obs. '+row.note:''
    ].filter(Boolean).join('\n'))
    const summary = [
      'DOBRA SMASH • PEDIDO DE TESTE',
      data.customer.trim()+' · '+data.mode,
      delivery?data.address.trim():pickup,
      '',lines.join('\n\n'),'',
      'Subtotal '+money(subtotal()),
      delivery?'Entrega '+money(fee):'Retirada grátis',
      'Total '+money(subtotal()+fee),
      data.payment+' ao receber'
    ].join('\n')
    const body = heading('Confira o pedido') + `<p class="pd-info">Simulação sem envio nem cobrança. Ao concluir, a sacola será esvaziada.</p>
      <div class="pd-receipt" tabindex="0">${escape(summary)}</div>
      <button type="button" class="pd-more" data-action="copy">${icon('copy')}Copiar resumo</button>
      <div class="pd-status" role="status"></div>`
    show('review','Resumo',body,next('Concluir teste',null,'finish'),()=>{
      cart.length = 0
      signal()
      dialog.close()
    },()=>checkout(data))
    $('[data-action="copy"]').onclick = () => copySummary(summary)
  }
  window.sacola = {
    produto(id){ product(items[id]) },
    personalizada(data){ product(clone(data)) },
    abrir:showCart,
    noEditRecipe:null
  }
})()
