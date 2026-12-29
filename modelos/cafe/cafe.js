(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const money = cents => brl.format(cents / 100);
  const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const motionOff = matchMedia('(prefers-reduced-motion: reduce)');
  const cinnamon = ['Canela em pó',100];
  const whipped = ['Chantilly',300];
  const chocolate = ['Calda de chocolate',250];
  const caramel = ['Cobertura de caramelo',250];
  const shot = ['Dose extra de espresso',450];

  // Valores em centavos. As imagens ficam junto deste site, inclusive no modo offline.
  const menu = [
    ['Cappuccino Artesanal',1690,'220 ml de espresso com leite vaporizado e espuma sedosa.','assets/cappuccino.webp',[cinnamon, whipped, chocolate]],
    ['Mocha Intenso',2190,'220 ml de café especial com chocolate belga e leite cremoso.','assets/mocha.webp',[whipped,['Espuma extra',180],caramel]],
    ['Espresso',850,'40 ml de espresso com crema dourada e notas de chocolate.','assets/espresso.webp',[shot]],
    ['Coado da casa',1390,'250 ml de café passado no filtro de papel, com final frutado.','assets/coado.webp',[['Leite à parte',200]]],
    ['Iced Latte',1890,'300 ml de espresso sobre leite gelado e cubos de gelo.','assets/iced.webp',[chocolate,caramel]],
    ['Matcha Latte',2290,'300 ml de chá verde batido com leite fresco e gelo.','assets/matcha.webp',[['Xarope de baunilha',250],whipped]],
    ['Cold Brew Laranja',1990,'300 ml de café extraído a frio com gelo e casca de laranja.','assets/cold.webp',[['Água com gás',200]]],
    ['Shake de morango',2090,'300 ml de morangos batidos com leite e sorvete de creme.','assets/morango.webp',[whipped,chocolate]],
    ['Croissant',1390,'Uma unidade. Massa folhada, amanteigada e dourada no forno.','assets/croissant.webp',[['Manteiga',150],['Geleia de morango',300]]],
    ['Pão de queijo',990,'Porção de três pães de queijo com meia-cura, servidos quentinhos.','assets/pao.webp',[['Requeijão',250]]],
    ['Cheesecake',1890,'Uma fatia de torta de queijo com calda de frutas vermelhas.','assets/cheesecake.webp',[whipped]],
    ['Cookie de chocolate',1090,'Uma unidade. Centro macio, borda crocante e gotas de chocolate.','assets/cookie.webp',[['Aquecer no forno',0]]]
  ].map(([name,price,description,image,extras],id) => ({ id,name,price,description,image,extras,category:1+Math.floor(id/4) }));
  const types = [['Latte',1890,'#8d421a'],['Mocha',2190,'#602a17'],['Matcha',2290,'#78924a']];
  const temperatures = [['Com gelo',0],['Pouco gelo',0],['Quente',0]];
  const milks = [['Integral',0,'#fff0ce'],['Sem lactose',200,'#fff6e3'],['Aveia',400,'#dfbf92']];
  const extras = [cinnamon,whipped,caramel];
  const panel = $('#panel');
  const content = $('#panelContent');
  const basket = [];
  const recipe = $('#recipeForm');
  const blank = (id = -1) => ({id, qty:1, note:'', chosen:[], type:0, temp:0, milk:0});
  const item = line => menu[line.id] || {
    name: types[line.type][0] + ' da sua receita',
    price: types[line.type][1] + temperatures[line.temp][1] + milks[line.milk][1],
    image: menu[[4,1,5][line.type]].image,
    extras
  };
  const summary = line => [
    ...(line.id < 0 ? [line.temp === 2 ? '220 ml' : '300 ml', temperatures[line.temp][0], 'Leite ' + milks[line.milk][0].toLowerCase()] : []),
    ...line.chosen.map(i => item(line).extras[i][0])
  ].join(' · ');
  const price = line => (item(line).price + line.chosen.reduce((sum,i) => sum + item(line).extras[i][1],0)) * line.qty;
  const subtotal = () => basket.reduce((sum,line) => sum + price(line),0);
  const count = () => { $('#count').textContent = basket.reduce((sum,line) => sum + line.qty,0); };
  const choices = (name,label,options,current) => {
    const many = Array.isArray(current);
    const buttons = options.map(([text,cost],i) => {
      const checked = (many ? current.includes(i) : current === i) ? 'checked' : '';
      const amount = cost ? `<small>${name === 'type' ? '' : '+ '}${money(cost)}</small>` : '';
      return `<label class="option"><input type="${many ? 'checkbox' : 'radio'}" name="${name}" value="${i}" ${checked}><span>${text}${amount}</span></label>`;
    }).join('');
    return `<fieldset><legend>${label}</legend><div class="options">${buttons}</div></fieldset>`;
  };
  const quantity = (qty,index = '') => `<div class="qty" role="group" aria-label="Quantidade">
    <button type="button" data-step="-1" data-index="${index}" aria-label="Diminuir quantidade" ${qty <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
    <output aria-live="polite">${qty}</output>
    <button type="button" data-step="1" data-index="${index}" aria-label="Aumentar quantidade" ${qty >= 99 ? 'disabled' : ''}>${icon('plus')}</button>
  </div>`;
  const actions = (line,editing) => `
    <label class="field">Observações <textarea name="note" rows="1" maxlength="150" placeholder="Algum pedido especial?">${escape(line.note)}</textarea></label>
    <div class="controls">${quantity(line.qty)}
      <button class="btn" type="submit">${editing ? 'Salvar' : 'Adicionar'} <span class="amount" aria-live="polite">${money(price(line))}</span></button>
    </div>`;
  const header = $('header');
  const burger = $('#menu');
  function toggleMenu(open) {
    header.classList.toggle('open',open);
    burger.setAttribute('aria-expanded',String(open));
    burger.innerHTML = icon(open ? 'close' : 'lines');
  }
  burger.onclick = () => {
    const open = !header.classList.contains('open');
    toggleMenu(open);
    if (open) $('nav a').focus();
  };
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && header.classList.contains('open')) {
      toggleMenu(false);
      burger.focus();
    }
  });
  document.addEventListener('click',event => {
    if (header.classList.contains('open') && !burger.contains(event.target)) toggleMenu(false);
  },true);
  const scene = $('.scene');
  const stage = $('.stage');
  function scroll() {
    header.classList.toggle('pinned',window.scrollY > 28);
    if (!motionOff.matches) scene.style.setProperty('--progress',Math.min(1,Math.max(0,window.scrollY / stage.clientHeight)));
  }
  addEventListener('scroll',scroll,{passive:true});
  scroll();
  stage.addEventListener('pointermove',event => {
    if (motionOff.matches || event.pointerType !== 'mouse') return;
    const x = event.clientX / innerWidth - .5;
    const y = event.clientY / innerHeight - .5;
    scene.style.setProperty('--x',x * 25 + 'px');
    scene.style.setProperty('--y',y * 20 + 'px');
    scene.style.setProperty('--angle',x * 10 + 'deg');
  });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!motionOff.matches) entry.target.animate([{opacity:0,translate:'0 38px'},{opacity:1,translate:'0 0'}],{duration:750,easing:'cubic-bezier(.2,.75,.2,1)'});
      observer.unobserve(entry.target);
    }
  },{threshold:.12});
  $$('.bar,.recipe,.shots img,.house .kicker').forEach(el => observer.observe(el));
  function list(category = 0) {
    $('#items').innerHTML = menu.filter(product => category === 0 || category === product.category).map(product =>
      `<button class="product" data-product="${product.id}" aria-haspopup="dialog" style="--i:${product.id%4}">
        <span class="photo"><img src="${product.image}" width="358" height="358" loading="lazy" alt=""></span>
        <span class="row"><span><strong>${product.name}</strong><small>${money(product.price)}</small></span><span class="circle">${icon('plus')}</span></span>
      </button>`).join('');
  }
  $$('.filters button').forEach((button,i) => {
    button.onclick = () => {
      $$('.filters button').forEach(option => option.setAttribute('aria-pressed',String(option === button)));
      list(i);
    };
  });
  list();
  document.addEventListener('click',event => {
    const link = event.target.closest('[data-product]');
    if (link) customize(+link.dataset.product);
  });

  function show(title,html) {
    $('#panelTitle').textContent = title;
    content.innerHTML = html;
    if (!panel.open) panel.showModal();
    $('#panelTitle').focus({preventScroll:true});
    panel.scrollTop = 0;
  }
  panel.addEventListener('click',event => {
    if (event.target === panel && event.clientX < panel.getBoundingClientRect().left) panel.close();
  });
  function read(form) {
    const data = new FormData(form);
    return {
      id:+form.dataset.id, qty:Number(form.querySelector('output').textContent),
      note:String(data.get('note') || '').trim(),
      type:+data.get('type'),temp:+data.get('temp'),milk:+data.get('milk'),chosen:data.getAll('extra').map(Number)
    };
  }
  function recalc(form,animate) {
    const line = read(form);
    form.querySelector('.amount').textContent = money(price(line));
    if (form !== recipe) return;
    const glass = $('.glass');
    glass.classList.toggle('hot',line.temp === 2);
    glass.classList.toggle('cream',line.chosen.includes(1));
    glass.classList.toggle('sweet',line.chosen.includes(2));
    glass.classList.toggle('cinnamon',line.chosen.includes(0));
    glass.style.setProperty('--brew',types[line.type][2]);
    $('.milk').style.fill = milks[line.milk][2];
    $('.ice').style.opacity = line.temp === 1 ? .45 : '';
    $('.ice').style.scale = line.temp === 1 ? '.65' : '';
    $('#blend').textContent = types[line.type][0] + ' · ' + (line.temp === 2 ? '220 ml' : '300 ml');
    if (!animate || motionOff.matches) return;
    const layer = {type:'.brew',milk:'.milk',temp:'.special'}[animate];
    if (layer) $(layer).animate(
      animate === 'temp' ? [{rotate:'-4deg'},{rotate:'3deg'},{rotate:'0deg'}] : [{scale:'1 .25'},{scale:'1 1'}],
      {duration:550,easing:'cubic-bezier(.2,.75,.2,1)'}
    );
  }
  function bind(form,id,original) {
    form.dataset.id = id;
    form.onchange = event => recalc(form,event.target.name);
    form.onsubmit = event => {
      event.preventDefault();
      const line = read(form);
      const index = basket.indexOf(original);
      if (index < 0) basket.push(line);
      else basket[index] = line;
      if (form === recipe) build();
      count();
      cart();
    };
    recalc(form);
  }
  let recipeOriginal;
  function build(original) {
    recipeOriginal = original;
    const line = original || blank();
    $('#choices').innerHTML =
      choices('type','<b>01</b> Escolha a base',types,line.type) +
      choices('temp','<b>02</b> Temperatura',temperatures,line.temp) +
      choices('milk','<b>03</b> Leite',milks,line.milk) +
      choices('extra','<b>04</b> Extras opcionais',extras,line.chosen);
    $('#customAction').innerHTML = actions(line,original) + (original ? '<button type="button" class="under" id="cancelEdit">Cancelar edição</button>' : '');
    if (original) $('#cancelEdit').onclick = () => { build(); cart(); };
    bind(recipe,-1,original);
  }
  build();
  function customize(id,original) {
    if (id === -1) {
      panel.close();
      build(original);
      $('#recipe-title').focus({preventScroll:true});
      $('#montar').scrollIntoView();
      return;
    }
    const product = menu[id];
    const line = original || blank(id);
    show(product.name,`
      <div class="product-desc">
        <img src="${product.image}" alt="">
        <div><p>${product.description}</p><strong>${money(product.price)}</strong></div>
      </div>
      <form id="order">
        ${choices('extra','Extras opcionais',product.extras,line.chosen)}
        ${actions(line,original)}
      </form>`);
    bind($('#order'),id,original);
  }

  document.addEventListener('click',event => {
    const button = event.target.closest('[data-step]');
    if (!button) return;
    const step = Number(button.dataset.step);
    const change = value => Math.max(1,Math.min(99,value + step));
    if (button.dataset.index !== '') {
      const line = basket[+button.dataset.index];
      line.qty = change(line.qty);
      if (recipeOriginal === line) build();
      count();
      const top = panel.scrollTop;
      cart();
      panel.scrollTop = top;
      const focus = content.querySelector(`[data-index="${button.dataset.index}"][data-step="${step}"]:enabled`) || content.querySelector(`[data-index="${button.dataset.index}"]:enabled`);
      focus.focus({preventScroll:true});
      return;
    }
    const form = button.form;
    const output = form.querySelector('output');
    const value = change(+output.textContent);
    output.textContent = value;
    form.querySelector('[data-step="-1"]').disabled = value <= 1;
    form.querySelector('[data-step="1"]').disabled = value >= 99;
    if (button.disabled) form.querySelector('[data-step]:enabled').focus();
    recalc(form);
  });
  function cart() {
    const more = '<button class="under wide" data-action="more">Voltar ao cardápio</button>';
    if (!basket.length) {
      show('Sua sacola',`<div class="empty"><svg aria-hidden="true"><use href="#cup"/></svg><h3>Sacola vazia</h3><p>Que tal um café?</p>${more}</div>`);
      return;
    }
    const rows = basket.map((line,index) => {
      const product = item(line);
      return `<article class="cart-item">
        <img src="${product.image}" alt="">
        <div>
          <div class="row"><h3>${product.name}</h3><strong>${money(price(line))}</strong></div>
          <p>${summary(line)}${line.note ? '<br>Obs. ' + escape(line.note) : ''}</p>
          <div class="row">
            ${quantity(line.qty,index)}
            <button class="under" data-action="edit" data-index="${index}">Editar</button>
            <button class="under" data-action="remove" data-index="${index}">Remover</button>
          </div>
        </div>
      </article>`;
    }).join('');
    show('Sua sacola',rows + `
      <div class="row total"><span>Subtotal</span><span>${money(subtotal())}</span></div>
      <p class="demo">Demonstração. Seu pedido será simulado, sem envio ou cobrança.</p>
      <button class="btn wide" data-action="checkout">Continuar ${icon('arrow')}</button>
      ${more}`);
  }
  $('#bag').onclick = cart;
  const shop = 'Rua das Nuvens, 42 · Cambuí, Campinas, SP';
  const deliveryFee = 750;
  let address = '';
  let delivery = false;
  function checkout() {
    show('Como receber?',`
      <form id="checkout">
        ${choices('mode','Forma de recebimento',[['Retirada',0],['Entrega',deliveryFee]],Number(delivery))}
        <div id="where"></div>
        <div class="details">
          <div class="row"><span>Subtotal</span><b>${money(subtotal())}</b></div>
          <div class="row"><span>Entrega</span><b id="fee"></b></div>
          <div class="row total"><span>Total</span><strong id="due"></strong></div>
        </div>
        <p class="demo">Simulação com dados de exemplo. Nada será enviado ou cobrado.</p>
        <button type="submit" class="btn wide">Gerar resumo ${icon('arrow')}</button>
        <button type="button" class="under wide" data-action="cart">Revisar sacola</button>
      </form>`);
    function update() {
      delivery = $('#checkout').elements.mode.value === '1';
      const fee = delivery ? deliveryFee : 0;
      $('#where').innerHTML = delivery ?
        `<label class="field">Endereço fictício para a simulação<input name="place" autocomplete="off" required maxlength="130" pattern=".*\\S.*" value="${escape(address || 'Rua da Brisa, 123 · Cambuí, Campinas, SP')}"></label>` :
        `<p>Retire no balcão da Bruma.<br>${shop} (endereço fictício).</p>`;
      if (delivery) $('#checkout').elements.place.oninput = event => {address = event.target.value;};
      $('#fee').textContent = money(fee);
      $('#due').textContent = money(subtotal() + fee);
    }
    $('#checkout').onchange = event => { if (event.target.name === 'mode') update(); };
    $('#checkout').onsubmit = event => {
      event.preventDefault();
      if (delivery) address = event.target.elements.place.value.trim();
      review();
    };
    update();
  }
  function review() {
    const fee = delivery ? deliveryFee : 0;
    const orderText = [
      '*Bruma Café · pedido de demonstração*','',
      ...basket.map(line => [
        line.qty + ' × ' + item(line).name + ' — ' + money(price(line)),
        summary(line),
        line.note && 'Obs. ' + line.note
      ].filter(Boolean).join('\n')),
      '',(delivery ? 'Entrega em ' + address : 'Retirada em ' + shop),
      'Subtotal ' + money(subtotal()),'Taxa de entrega ' + money(fee),'*Total ' + money(subtotal() + fee) + '*',
      'Simulação sem envio ou cobrança.'
    ].join('\n');
    show('Resumo do pedido',`
      <p class="demo">Pedido simulado. Você pode copiar o texto para o WhatsApp. Nada foi enviado.</p>
      <textarea readonly aria-label="Resumo para o WhatsApp" class="message"></textarea>
      <button class="btn wide" data-action="copy">Copiar para WhatsApp</button>
      <p class="notice" role="status"></p>
      <div class="row"><button class="under" data-action="checkout">Voltar</button><button class="under" data-action="new">Recomeçar</button></div>`);
    $('.message').value = orderText;
  }
  async function copy() {
    const area = $('.message');
    const notice = $('.notice');
    try {
      await navigator.clipboard.writeText(area.value);
      notice.textContent = 'Resumo copiado. Nenhuma mensagem enviada.';
    } catch {
      area.focus();
      area.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      notice.textContent = copied ? 'Resumo copiado. Nenhuma mensagem enviada.' : 'Texto selecionado. Use a opção Copiar do seu dispositivo.';
    }
  }
  panel.addEventListener('click',event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const index = +button.dataset.index;
    const line = basket[index];
    switch (button.dataset.action) {
      case 'close': panel.close(); break;
      case 'edit': customize(line.id,line); break;
      case 'remove':
        if (recipeOriginal === line) build();
        basket.splice(index,1);
        count();
        if (!basket.length) { address = ''; delivery = false; }
        cart();
        break;
      case 'checkout': checkout(); break;
      case 'cart': cart(); break;
      case 'copy': copy(); break;
      case 'new':
        basket.length = 0;
        count();
        address = '';
        delivery = false;
        build();
        $('.filters button').click();
        goToMenu();
        break;
      case 'more': goToMenu(); break;
    }
  });
  function goToMenu() {
    panel.close();
    $('.filters [aria-pressed=true]').focus({preventScroll:true});
    $('#cardapio').scrollIntoView();
  }
})();
