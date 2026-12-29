// Laboratório de cardápios. Cada modelo mantém sua própria sacola nesta página.
(() => {
  'use strict';

  const stores = new Map();
  const categories = {
    burger: 'Hamburgueria', pizza: 'Pizzaria', acai: 'Açaiteria',
    cafe: 'Cafeteria', sushi: 'Cozinha japonesa', restaurante: 'Restaurante', nuva: 'Açaiteria'
  };
  const icons = {
    back: 'M19 12H4m7-7-7 7 7 7',
    close: 'M6 6l12 12M18 6 6 18',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    check: 'm4 12 5 5L20 6',
    next: 'M5 12h15m-7-7 7 7-7 7',
    bag: 'M4 7h16l1 14H3L4 7Zm4 3V6a4 4 0 0 1 8 0v4',
    shop: 'M4 12v9h16v-9M2 8l2-5h16l2 5v1a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0Zm8 13v-6h4v6',
    switch: 'M3 8h17l-4-4m5 12H4l4 4',
    restart: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    edit: 'M3 21h5L21 8l-5-5L3 16v5Zm10-15 5 5',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    message: 'M21 11.7a9 9 0 0 1-13.2 8L3 21l1.3-4.7A9 9 0 1 1 21 11.7ZM8.5 10h7m-7 4H13',
    tick: 'm2 13 4 4 9-10m-4 9 1 1 10-10'
  };
  const svg = id => `<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`;
  const clean = value => String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const currency = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});
  const money = cents => currency.format(cents / 100);
  const cents = value => Math.round(value * 100);
  let key, brand, basket, draft, editing, dialog, sheet, outside, custom;

  const itemOf = row => brand.items[row.item];
  const chosen = row => row.ids.map(id => itemOf(row).extras[id]);
  const rowTotal = row => row.qty * chosen(row).reduce(
    (value, [, price]) => value + cents(price), cents(itemOf(row).price)
  );
  const total = () => basket.reduce((value, row) => value + rowTotal(row), 0);
  const count = () => basket.reduce((n, row) => n + row.qty, 0);

  function changeShop(model) {
    key = model;
    brand = {...window.CATALOG[key]};
    if (custom?.name) brand.name = custom.name;
    if (custom?.color && /^#[\da-f]{6}$/i.test(custom.color)) {
      dialog.style.setProperty('--um-glow', custom.color);
      dialog.style.setProperty('--um-accent', 'color-mix(in srgb, ' + custom.color + ' 53%, #130804)');
    } else {
      dialog.style.removeProperty('--um-glow');
      dialog.style.removeProperty('--um-accent');
    }
    if (!stores.has(key)) stores.set(key, []);
    basket = stores.get(key);
    dialog.dataset.model = key;
    dialog.toggleAttribute('data-custom-name', Boolean(custom?.name));
    dialog.querySelector('.um-poster').innerHTML = `
      <img src="assets/${key === 'nuva' ? 'acai' : key}.webp" alt="">
      <div class="um-sign">
        <span>${categories[key]}</span>
        <strong>${clean(brand.name)}</strong>
      </div>`;
    show('menu');
  }

  function menu() {
    const other = {acai: 'nuva', nuva: 'acai'}[key];
    const site = key === 'nuva' ? 'acai' : key;
    const siteName = window.UpzenSites.nameFor(site);
    const alternative = site === 'burger' || site === 'acai';
    const action = alternative ? 'Abrir ' + clean(siteName) : 'Abrir site completo';
    const hint = alternative ? 'Outro site de ' + categories[key].toLowerCase() : 'Site completo';
    return `
      <h2 id="um-title" tabindex="-1">Cardápio</h2>
      <div class="um-models">
        ${siteName ? `<button class="um-full" data-cmd="full" data-site="${site}" aria-haspopup="dialog" aria-description="${hint}" title="${hint}">${action} ${svg('next')}</button>` : ''}
        ${other ? `<button class="um-link um-alternate" data-cmd="switch">${svg('switch')}Ver ${clean(window.CATALOG[other].name)}</button>` : ''}
      </div>
      <div class="um-dishes">
        ${brand.items.map((item, index) => `
          <button class="um-dish" data-cmd="choose" data-id="${index}" style="--order:${index}">
            <strong>${clean(item.name)}</strong>
            <span class="um-sub">${clean(item.desc)}</span>
            <b>${money(cents(item.price))}</b>
            <span class="um-add">${svg('plus')}</span>
          </button>`).join('')}
      </div>`;
  }

  function customize() {
    const item = itemOf(draft);
    return `
      <h2 id="um-title" tabindex="-1">${clean(item.name)}</h2>
      <p class="um-sub">${clean(item.desc)}</p>
      <b class="um-price">${money(cents(item.price))}</b>
      <fieldset>
        <legend>Adicionais</legend>
        ${item.extras.map(([label, price], i) => `
          <label class="um-option">
            <input type="checkbox" value="${i}" ${draft.ids.includes(i) ? 'checked' : ''}>
            <span class="um-box">${svg('check')}</span>
            <span>${clean(label)}</span>
            <span class="um-charge">${price ? '+ ' + money(cents(price)) : 'Grátis'}</span>
          </label>`).join('')}
      </fieldset>
      <label class="um-notes">Observações <span>(opcional)</span>
        <textarea rows="2" maxlength="160" placeholder="Algum pedido especial?">${clean(draft.note)}</textarea>
      </label>`;
  }

  function details(row) {
    return `
      <div class="um-row"><strong>${row.qty} × ${clean(itemOf(row).name)}</strong><b>${money(rowTotal(row))}</b></div>
      ${row.ids.length ? `<p>+ ${clean(chosen(row).map(([label]) => label).join(', '))}</p>` : ''}
      ${row.note ? `<p class="um-note">${clean(row.note)}</p>` : ''}`;
  }

  function cart() {
    return `
      <h2 id="um-title" tabindex="-1">Sua sacola</h2>
      ${basket.length ? `
        <div class="um-slot">
          <div class="um-receipt">
            <div class="um-row um-origin">
              <strong>${clean(brand.name)}</strong>
              <span>${count() === 1 ? '1 item' : count() + ' itens'}</span>
            </div>
            ${basket.map((row, i) => `
              <div class="um-line">
                ${details(row)}
                <div class="um-tools">
                  <button data-cmd="edit" data-id="${i}" aria-label="Editar ${clean(itemOf(row).name)}">${svg('edit')}Editar</button>
                  <button data-cmd="remove" data-id="${i}" aria-label="Remover ${clean(itemOf(row).name)}">${svg('trash')}Remover</button>
                </div>
              </div>`).join('')}
            <div class="um-row um-total">
              <strong>Total</strong>
              <strong>${money(total())}</strong>
            </div>
          </div>
        </div>` : '<p class="um-sub">Sua sacola está vazia.</p>'}
      <button class="um-link um-more" data-cmd="menu">${svg('plus')}${basket.length ? 'Adicionar mais itens' : 'Escolher um item'}</button>`;
  }

  function preview() {
    return `
      <h2 id="um-title" tabindex="-1">Prévia do WhatsApp</h2>
      <p class="um-sub">É assim que o pedido chegaria ao restaurante. Esta simulação não envia mensagens.</p>
      <div class="um-bubble">
        <p>Olá, ${clean(brand.name)}! Quero fazer um pedido.</p>
        ${basket.map(row => `<div class="um-line">${details(row)}</div>`).join('')}
        <div class="um-row"><strong>Total</strong><strong>${money(total())}</strong></div>
        ${svg('tick')}
      </div>
      <button class="um-link um-more" data-cmd="reset">${svg('restart')}Recomeçar simulação</button>`;
  }

  function footer(step) {
    if (step === 'preview') {
      return typeof window.openBrief === 'function'
        ? `<button class="um-cta um-brief" data-cmd="brief">Pedir orçamento à Upzen ${svg('next')}</button>`
        : `<button class="um-cta" data-cmd="close">Concluir simulação ${svg('check')}</button>`;
    }
    if (step === 'item') {
      return `
        <div class="um-stepper">
          <button data-cmd="minus" aria-label="Diminuir quantidade" ${draft.qty === 1 ? 'disabled' : ''}>${svg('minus')}</button>
          <output aria-label="Quantidade">${draft.qty}</output>
          <button data-cmd="plus" aria-label="Aumentar quantidade">${svg('plus')}</button>
        </div>
        <button class="um-cta" data-cmd="save">
          ${editing === null ? 'Adicionar' : 'Salvar'}
          <span class="um-amount" aria-live="polite" aria-atomic="true">${money(rowTotal(draft))}</span>
        </button>`;
    }
    if (!basket.length) {
      return step === 'menu' && typeof window.openBrief === 'function'
        ? `<button class="um-link um-quote" data-cmd="brief">Quero um site assim ${svg('next')}</button>` : '';
    }
    return step === 'cart'
      ? `<button class="um-cta" data-cmd="preview"><span>${svg('message')}Simular pedido</span>${money(total())}</button>`
      : `<button class="um-cta" data-cmd="cart"><span>${svg('bag')}Ver sacola (${count()})</span>${money(total())}</button>`;
  }

  function show(step, direction = 'next') {
    const onMenu = step === 'menu';
    dialog.dataset.step = step;
    dialog.dataset.direction = direction;
    const actions = footer(step);
    sheet.innerHTML = `
      <div class="um-top">
        ${onMenu ? svg('shop') : `<button data-cmd="back" aria-label="Voltar">${svg('back')}</button>`}
        <span id="um-status">${onMenu ? 'Demonstração' : clean(brand.name)}</span>
        <button data-cmd="close" aria-label="Fechar demonstração">${svg('close')}</button>
      </div>
      <div class="um-scroll">
        <div class="um-page">${({menu, item: customize, cart, preview})[step]()}</div>
      </div>
      ${actions ? `<div class="um-footer">${actions}</div>` : ''}`;
    if (dialog.open) sheet.querySelector('#um-title').focus({preventScroll: true});
  }

  function updatePrice() {
    sheet.querySelector('output').value = draft.qty;
    sheet.querySelector('[data-cmd="minus"]').disabled = draft.qty === 1;
    sheet.querySelector('.um-amount').textContent = money(rowTotal(draft));
  }

  function dispatch(event) {
    if (event.target === dialog && outside) {
      dialog.close();
      return;
    }
    const button = event.target.closest('button[data-cmd]');
    if (!button) return;
    const index = Number(button.dataset.id);
    switch (button.dataset.cmd) {
      case 'full': window.UpzenSites.open(button.dataset.site); break;
      case 'close': dialog.close(); break;
      case 'brief':
        dialog.close();
        window.openBrief(key, Boolean(custom));
        break;
      case 'switch': changeShop(key === 'acai' ? 'nuva' : 'acai'); break;
      case 'back': {
        const step = dialog.dataset.step;
        show(step === 'preview' || (step === 'item' && editing !== null) ? 'cart' : 'menu', 'back');
        break;
      }
      case 'choose':
        editing = null;
        draft = {item: index, ids: [], qty: 1, note: ''};
        show('item');
        break;
      case 'edit':
        editing = index;
        draft = {...basket[index]};
        show('item');
        break;
      case 'plus': draft.qty++; updatePrice(); break;
      case 'minus': draft.qty = Math.max(1, draft.qty - 1); updatePrice(); break;
      case 'save':
        draft.note = sheet.querySelector('textarea').value.trim();
        basket[editing ?? basket.length] = draft;
        show('cart');
        break;
      case 'remove': {
        const scroll = sheet.querySelector('.um-scroll').scrollTop;
        basket.splice(index, 1);
        show('cart', 'stay');
        sheet.querySelector('.um-scroll').scrollTop = scroll;
        const rows = sheet.querySelectorAll('[data-cmd="edit"]');
        (rows[Math.min(index, rows.length - 1)] || sheet.querySelector('.um-more')).focus();
        break;
      }
      case 'menu': show('menu', 'back'); break;
      case 'cart': show('cart'); break;
      case 'preview': show('preview'); break;
      case 'reset': basket.length = 0; show('menu', 'back'); break;
    }
  }

  function init() {
    dialog = document.createElement('dialog');
    dialog.id = 'up-menu';
    dialog.setAttribute('aria-labelledby', 'um-sign um-title');
    dialog.setAttribute('data-lenis-prevent', '');
    dialog.innerHTML = '<div class="um-poster" id="um-sign"></div><div class="um-sheet"></div>';
    sheet = dialog.querySelector('.um-sheet');
    document.body.append(dialog);
    dialog.addEventListener('pointerdown', event => { outside = event.target === dialog; });
    dialog.addEventListener('click', dispatch);
    dialog.addEventListener('change', event => {
      if (!event.target.matches('input[type="checkbox"]')) return;
      draft.ids = Array.from(sheet.querySelectorAll('input:checked'), input => Number(input.value));
      updatePrice();
    });
  }

  window.openMenu = (model, options) => {
    if (!Object.hasOwn(categories, model) || !window.CATALOG?.[model]) return;
    custom = options;
    if (!dialog) init();
    changeShop(model);
    if (!dialog.open) dialog.showModal();
    if (Number.isInteger(custom?.item) && brand.items[custom.item]) {
      sheet.querySelectorAll('[data-cmd="choose"]')[custom.item].click();
    }
    sheet.querySelector('#um-title').focus({preventScroll: true});
  };
})();
