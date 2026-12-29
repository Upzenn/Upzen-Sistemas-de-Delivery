// A comanda ilustra a mensagem do WhatsApp. O exemplo usa preços do catálogo.
(() => {
  'use strict';
  const section = document.getElementById('como');
  const shop = window.CATALOG?.burger;
  if (!section || !shop?.items?.length) return;
  const product = shop.items[0];
  const extras = product.extras;
  const selected = new Set();
  const round = value => Math.round(value * 100);
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const money = cents => brl.format(cents / 100);
  const escape = value => String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const teeth = Array.from({length: 101}, (_, i) =>
    i + '% ' + (i % 2 ? '99%' : '100%')).join(',');
  const plus = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9h11M9 3.5v11"/><path d="m3 9 4 4 8-8"/></svg>';
  const repeat = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 5v6h6M4 10a8 8 0 1 1 1.3 7"/></svg>';
  section.innerHTML = `
    <div class="pr-step">
      <div class="pr-info">
        <h2>Do cardápio<br>ao WhatsApp<span>.</span></h2>
        <p>Seu cliente escolhe os itens no site e envia o pedido pelo WhatsApp. Você recebe as quantidades, os adicionais e o total em uma só mensagem.</p>
        <fieldset>
          <legend>Teste os adicionais do ${escape(product.name)}</legend>
          <div class="pr-extras">${extras.map(([label, price]) =>
            `<button type="button" aria-pressed="false">
              <span class="pr-extra-icon">${plus}</span>
              <span>${escape(label)}</span>
              <span class="pr-cost">+ ${money(round(price))}</span>
            </button>`).join('')}
          </div>
        </fieldset>
        <span class="pr-announce" role="status" aria-live="polite" aria-atomic="true"></span>
      </div>
      <div class="pr-stage">
        <div class="pr-assembly">
          <div class="pr-deck">
            <div class="pr-back" aria-hidden="true"><div class="pr-ribs"></div></div>
            <div class="pr-case">
              <div class="pr-brand" aria-hidden="true"><img src="assets/upzen.png" loading="lazy" alt="">UPZEN</div>
              <div class="pr-led" aria-hidden="true"></div>
              <button class="pr-replay" type="button" title="Repetir animação do pedido" aria-label="Repetir animação do pedido">${repeat}</button>
              <div class="pr-slot" aria-hidden="true"></div>
            </div>
            <div class="pr-feed" aria-hidden="true"></div>
          </div>
        </div>
      </div>
    </div>`;
  const find = name => section.querySelector('.pr-' + name);
  const feed = find('feed');
  const buttons = [...find('extras').querySelectorAll('button')];
  const machine = find('assembly');
  const led = find('led');
  const message = find('announce');
  let ticket, entered = false;
  const summary = () => {
    const choices = extras.filter((_, i) => selected.has(i));
    const total = choices.reduce((sum, [, price]) => sum + round(price), round(product.price));
    message.textContent = ['Exemplo de pedido', '1 ' + product.name,
      ...choices.map(([name]) => name), 'Sem maionese', 'Total ' + money(total), 'Retirada no local'].join('. ') + '.';
    const paper = document.createElement('div');
    paper.className = 'pr-paper';
    paper.style.clipPath = 'polygon(0 0, ' + teeth + ', 100% 0)';
    paper.innerHTML = `
      <strong class="pr-store">${escape(shop.name)}</strong>
      <div class="pr-ticket-id"><span>Pedido #028</span><span>Retirada</span></div>
      <div class="pr-lines">
        <div><strong>1× ${escape(product.name)}</strong><span>${money(round(product.price))}</span></div>
        ${choices.map(([name, price]) =>
          `<div class="pr-added"><span>+ ${escape(name)}</span><span>${money(round(price))}</span></div>`).join('') ||
          '<div class="pr-added">Sem adicionais</div>'}
        <div class="pr-note">Sem maionese, por favor</div>
      </div>
      <div class="pr-total"><strong>Total</strong><strong>${money(total)}</strong></div>
      <div class="pr-bars"></div>`;
    return paper;
  };

  // A nova via sai com pequenos avanços do rolete. Se o visitante tocar em
  // sequência, apenas a última via e a anterior continuam no palco.
  function print(first = false) {
    entered = true;
    for (const item of feed.querySelectorAll('.pr-old')) item.remove();
    const motion = !reduced.matches && !!feed.animate;
    if (ticket) {
      const old = ticket;
      if (!motion || old.getAnimations().some(a => a.playState === 'running')) old.remove();
      else {
        const from = getComputedStyle(old).transform;
        old.getAnimations().forEach(a => a.cancel());
        old.classList.add('pr-old');
        const slide = old.animate([
          { transform: from === 'none' ? 'translateY(0)' : from, opacity: 1 },
          { transform: 'translate3d(4%,15%,0) rotate(-7deg)', opacity: .97, offset: .38 },
          { transform: 'translate3d(23%,79%,0) rotate(-21deg)', opacity: 0 }
        ], { duration: 445, easing: 'cubic-bezier(.4,.1,.68,.66)', fill: 'forwards' });
        slide.onfinish = () => old.remove();
      }
    }
    ticket = summary();
    feed.append(ticket);
    if (!motion) return;
    const duration = first ? 1080 : 635;
    const delay = first ? 40 : 148;
    const load = {duration, delay, fill: 'backwards'};
    const travel = [[0,-100], [.14,-86], [.18,-86], [.46,-47], [.5,-47], [.72,-20],
      [.76,-20], [.91,1.8], [.96,-.8], [1,0]];
    ticket.animate(travel.map(([offset, y]) => ({
      offset, transform:'translate3d(0,' + y + '%,0)'
    })), load);
    led.getAnimations().forEach(a => a.cancel());
    led.animate([{opacity:1}, {opacity:.28}, {opacity:1}],
      {duration:duration / 5, iterations:5, delay});
    machine.getAnimations().forEach(a => a.cancel());
    machine.animate([{translate:'0 0'}, {translate:'0 -1.2px'}, {translate:'0 0'}],
      {duration:88, delay:delay + duration * .88, iterations:2});
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => {
    if (selected.has(i)) selected.delete(i);
    else selected.add(i);
    button.setAttribute('aria-pressed', String(selected.has(i)));
    print();
  }));
  find('replay').addEventListener('click', () => print());
  const stage = find('stage');
  stage.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    machine.style.setProperty('--pr-x', (8 - y * 9).toFixed(2) + 'deg');
    machine.style.setProperty('--pr-y', (x * 13).toFixed(2) + 'deg');
    machine.style.setProperty('--pr-shine', (-x * 31 + y * 5).toFixed(2) + '%');
  });
  stage.addEventListener('pointerleave', () => {
    machine.style.removeProperty('--pr-x');
    machine.style.removeProperty('--pr-y');
    machine.style.removeProperty('--pr-shine');
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) print(true);
  });
  if (reduced.matches || !('IntersectionObserver' in window)) print(true);
  else {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!entered) print(true);
    }, {threshold: .22});
    // A primeira pintura prepara a impressora. A comanda só sai ao entrar na seção.
    requestAnimationFrame(() => requestAnimationFrame(() => observer.observe(stage)));
  }
})();
