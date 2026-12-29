
'use strict';
(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const money = n => (n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const icon = name => `<svg class="i" aria-hidden="true"><use href="#${name}"/></svg>`;
  const escape = str => str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const clean = str => str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const animate = (el, frames, duration = 350) => {
    if (!reduced.matches) el.animate(frames, {duration, easing:'cubic-bezier(.22,.84,.23,1)'});
  };
  const catalog = ['Todos','Combinados','Entradas','Niguiris e sashimis','Rolls e temakis','Bebida e sobremesa'];
  const sides = [['Gengibre',0],['Wasabi',0],['Molho tarê',150]];
  const extras = [['Gengibre',0],['Wasabi',0],['Sashimi extra (2 peças)',1150]];
  // Preços em centavos. As receitas e as opções da demonstração são editáveis aqui.
  const dishes = [
    {cat:1,name:'Combinado Nami',img:'assets/nami.webp',price:6890,desc:'16 peças de salmão. São 4 sashimis, 4 niguiris e 8 uramakis com cebolinha.',extras},
    {cat:1,name:'Dupla do mar',img:'assets/duo.webp',price:9890,desc:'24 peças de salmão e atum. São 8 niguiris, 8 sashimis e 8 uramakis.',extras},
    {cat:1,name:'Festival da casa',img:'assets/festival.webp',price:13290,desc:'32 peças para dividir. São 8 sashimis, 8 niguiris, 8 rolls e 8 hossomakis.',extras},
    {cat:2,name:'Tartare de salmão',img:'assets/tartare.webp',price:3190,desc:'Salmão na ponta da faca, ovas e cebolinha com molho cítrico. Porção de 120 g.',extras:[['Molho à parte',0],['Couve crocante',250]]},
    {cat:2,name:'Edamame',img:'assets/edamame.webp',price:1790,desc:'Vagens de soja verde no vapor, servidas com flor de sal. Porção de 150 g.',extras:[['Sem sal',0],['Limão',0]]},
    {cat:2,name:'Guioza na chapa',img:'assets/guioza.webp',price:2590,desc:'5 pastéis japoneses com recheio de porco, repolho e gengibre, dourados na chapa.',extras:[['Shoyu',0],['Óleo de pimenta',150]]},
    {cat:3,name:'Niguiri de salmão',img:'assets/salmao.webp',price:1990,desc:'2 peças com fatias de salmão sobre arroz temperado, ovas e cebolinha.',extras:sides},
    {cat:3,name:'Niguiri de atum',img:'assets/atum.webp',price:2090,desc:'2 peças com lombo de atum sobre arroz temperado e um toque de shoyu.',extras:sides},
    {cat:3,name:'Sashimi de salmão',img:'assets/sashimi.webp',price:3290,desc:'5 fatias espessas de salmão cru, cortadas na hora.',extras:sides},
    {cat:4,name:'Uramaki de salmão',img:'assets/uramaki.webp',price:2990,desc:'8 peças com arroz por fora, gergelim, salmão e cream cheese.',extras:sides},
    {cat:4,name:'Kappa maki',img:'assets/kappa.webp',price:1990,desc:'8 rolinhos de pepino japonês crocante, arroz e alga nori.',extras:sides},
    {cat:4,name:'Hot roll',img:'assets/hot.webp',price:2890,desc:'8 peças empanadas em panko, recheadas com salmão e cream cheese.',extras:[['Molho tarê',150],['Gergelim',0],['Cebolinha',0]]},
    {cat:4,name:'Temaki de salmão',img:'assets/temaki.webp',price:3290,desc:'Cone de alga nori com arroz, cubos de salmão fresco e cebolinha.',extras:[['Cream cheese',300],['Couve crocante',250],['Molho tarê',150]]},
    {cat:5,name:'Limonada de yuzu',img:'assets/yuzu.webp',price:1290,desc:'Suco de yuzu com limão, água com gás e gelo. Copo de 350 ml.',extras:[['Sem açúcar',0],['Sem gelo',0]]},
    {cat:5,name:'Mochi de matcha',img:'assets/mochi.webp',price:1690,desc:'2 bolinhos de massa de arroz recheados com sorvete de chá verde.',extras:[['Calda de chocolate',250],['Gergelim preto',0]]}
  ];
  const pieces = [
    {name:'Niguiri de salmão',img:'assets/peca-salmao.webp',price:795},
    {name:'Niguiri de atum',img:'assets/peca-atum.webp',price:845},
    {name:'Sashimi de salmão',img:'assets/peca-sashimi.webp',price:585},
    {name:'Uramaki',img:'assets/peca-uramaki.webp',price:375},
    {name:'Kappa maki',img:'assets/peca-kappa.webp',price:245},
    {name:'Hot roll',img:'assets/peca-hot.webp',price:360}
  ];
  const header = one('.header');
  const menu = one('#menu');
  const hero = one('.hero');
  const photo = one('.scene img');
  const nav = open => {
    header.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Fechar navegação':'Abrir navegação');
  };
  menu.onclick = () => nav(!header.classList.contains('open'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))nav(false)});
  document.addEventListener('focusin',e=>{if(!header.contains(e.target))nav(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&header.classList.contains('open')){nav(false);menu.focus()}
  });
  const links = all('nav a').map(a=>[a,one(a.hash)]);
  const updateHeader = () => {
    header.classList.toggle('scrolled',scrollY>16);
    const active = links.filter(([,s])=>s.getBoundingClientRect().top<innerHeight*.42).pop();
    links.forEach(([a])=>active?.[0]===a?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    if (!reduced.matches&&scrollY<hero.offsetHeight+100) photo.style.setProperty('--dy',Math.min(scrollY*.14,110)+'px');
  };
  addEventListener('scroll',updateHeader,{passive:true});
  updateHeader();
  hero.addEventListener('pointermove',e=>{
    if(reduced.matches||e.pointerType!=='mouse')return;
    const x=e.clientX/innerWidth-.5;
    photo.style.setProperty('--dx',`${x*-23}px`);
    photo.style.setProperty('--tilt',`${(e.clientY/innerHeight-.5)*3}deg`);
  });
  hero.addEventListener('pointerleave',()=>{
    photo.style.removeProperty('--dx');photo.style.removeProperty('--tilt');
  });
  const reveal = new IntersectionObserver(entries=>{
    entries.forEach(({isIntersecting,target})=>{
      if(!isIntersecting)return;
      animate(target,[{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],780);
      reveal.unobserve(target);
    });
  },{threshold:.1});
  all('.catalog-top,.builder-title,.left-tray,.right-tray,.house>div').forEach(el=>reveal.observe(el));

  const search = one('.search input');
  let category = 0;
  function renderMenu(){
    const query=clean(search.value);
    const list=dishes.map((d,id)=>({...d,id})).filter(d=>
      (!category||d.cat===category) && clean([d.name,d.desc,catalog[d.cat]].join(' ')).includes(query)
    );
    all('[data-filter]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===category)));
    one('#results').textContent=list.length===1?'Um resultado':`${list.length} resultados`;
    one('#dishes').innerHTML=list.map((d,i)=>`
      <button class="dish" data-item="${d.id}" aria-haspopup="dialog" style="--delay:${Math.min(i,5)*42}ms">
        <span class="plate"><img loading="lazy" src="${d.img}" alt="" width="354" height="263"></span>
        <strong>${d.name}</strong><small>${d.desc}</small>
        <span class="row">${money(d.price)}<span class="add">${icon('plus')}</span></span>
      </button>`).join('')||'<div class="empty"><h3>Nenhum prato encontrado</h3><button class="line-link" id="reset-filters">Limpar filtros</button></div>';
  }
  one('#categories').innerHTML=catalog.map((cat,i)=>`<button data-filter="${i}">${cat}</button>`).join('');
  search.oninput=renderMenu;
  renderMenu();

  const counter = (type,id,name,qty,minus,plus) => `
    <div class="counter">
      <button type="button" data-${type}="${id}" data-step="-1" aria-label="Diminuir ${name}" ${minus?'disabled':''}>${icon('minus')}</button>
      <span aria-live="polite">${qty}</span>
      <button type="button" data-${type}="${id}" data-step="1" aria-label="Aumentar ${name}" ${plus?'disabled':''}>${icon('plus')}</button>
    </div>`;
  const focus = selector => one(selector)?.focus({preventScroll:true});
  const suggestion = [0,0,1,1,2,2,3,3,4,4,5,5,0,0,3,3];
  let capacity = 12;
  let box = suggestion.slice(0,8);
  let editingBox = null;
  const boxPrice = () => box.reduce((sum,i)=>sum+pieces[i].price,0);
  const count = (ids,n) => ids.filter(i=>i===n).length;
  function renderBox(start=capacity){
    all('[data-size]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.size===capacity)));
    one('#tray').innerHTML=Array.from({length:capacity},(_,i)=>{
      const piece=pieces[box[i]];
      return piece?`<button class="seat" data-seat="${i}" aria-label="Retirar ${piece.name} da posição ${i+1}"><img width="224" height="224" alt="" src="${piece.img}"></button>`:'<span class="seat"></span>';
    }).join('');
    all('[data-seat]').slice(start).forEach((seat,i)=>animate(seat.querySelector('img'),[
      {opacity:0,transform:'translate(70%,-90%) scale(1.4) rotate(12deg)',offset:0},
      {opacity:0,transform:'translate(70%,-90%) scale(1.4) rotate(12deg)',offset:i/(i+5)},
      {opacity:1,transform:'translateY(2%) scale(.94)',offset:.91},
      {opacity:1,transform:'none'}
    ],435+i*42));
    one('#fill').textContent=`${box.length} de ${capacity} peças`;
    const full=capacity===box.length;
    one('#pieces').innerHTML=pieces.map((p,i)=>{
      const n=count(box,i);
      return `<div class="piece"><img src="${p.img}" width="64" height="64" alt="">
        <div><strong>${p.name}</strong><small>${money(p.price)} por peça</small></div>
        ${counter('piece',i,p.name,n,!n,full)}</div>`;
    }).join('');
    const missing=capacity-box.length;
    one('#clear').disabled=!box.length;
    one('#suggest').disabled=full;
    one('#confirm-box').disabled=!full;
    one('#box-sum').textContent=money(boxPrice());
    if(start!==capacity || full)animate(one('#box-sum'),[{transform:'translateY(-5px)',opacity:.45},{transform:'none',opacity:1}]);
    one('#box-hint').textContent=full?'Caixa completa. Para trocar, retire uma peça.':missing===1?'Falta uma peça para fechar a caixa.':`Faltam ${missing} peças para fechar a caixa.`;
    const old=one('.tray-edit');
    if(editingBox&&!old) {
      const note=document.createElement('div');
      note.className='row tray-edit';
      note.innerHTML='Editando sua caixa <button id="cancel-edit" class="line-link">Cancelar edição</button>';
      one('.worktable').before(note);
    } else if(!editingBox) old?.remove();
  }
  function build(action,el){
    const {piece,seat,size,step} = el.dataset;
    const len = box.length;
    if(action==='clear')box=[];
    if(action==='suggest'){
      while(box.length<capacity) box.push(suggestion[box.length]);
    }
    if(size){
      capacity=+size;
      box=box.slice(0,capacity);
    }
    if(piece!==undefined){
      if(+step>0&&len<capacity)box.push(+piece);
      if(+step<0&&box.includes(+piece))box.splice(box.lastIndexOf(+piece),1);
    }
    if(seat!==undefined)box.splice(+seat,1);
    renderBox(len);
    if(piece!==undefined){
      const button=one(`[data-piece="${piece}"][data-step="${step}"]`);
      if(!button.disabled)button.focus({preventScroll:true});
      else focus(`[data-piece="${piece}"]:enabled`);
    }
    if(seat!==undefined)focus(box.length?`[data-seat="${Math.min(+seat,box.length-1)}"]`:'#suggest');
    if(action==='suggest')focus('#clear');
    if(action==='clear')focus('#suggest');
  }
  renderBox();
  function customDish(){
    return {
      name:`Meu combinado · ${capacity} peças`,price:boxPrice(),img:pieces[box[0]].img,extras,box:[...box],
      desc:pieces.map((p,i)=>count(box,i)?`${count(box,i)}× ${p.name}`:'').filter(Boolean).join(', ')
    };
  }
  function resetBox(){
    editingBox=null; capacity=12; box=suggestion.slice(0,8);renderBox();
  }

  // Diálogo e sacola

  const dialog=one('#order');
  const sheet=one('#sheet');
  const demo='<p class="demo">Demonstração da UPZEN. Nenhum pedido será enviado ou cobrado.</p>';
  let cart=[], draft=null, delivery=true, address='Rua Exemplo, 120 · Setor Central, Goiânia';
  function show(title,body,back=''){
    sheet.innerHTML=`<div class="toolbar">
      ${back?`<button data-action="${back}" class="back" aria-label="Voltar">${icon('back')}</button>`:''}
      <h2 id="dialog-title" tabindex="-1">${title}</h2>
      <button class="close" data-action="close" aria-label="Fechar">${icon('close')}</button>
    </div>${body}`;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    focus('#dialog-title');
  }
  dialog.addEventListener('click',e=>{
    if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close();
  });
  const lineSum = line => line.qty*(line.dish.price+line.add.reduce((sum,i)=>sum+line.dish.extras[i][1],0));
  const subtotal = () => cart.reduce((sum,line)=>sum+lineSum(line),0);
  const details = line => [
    line.dish.box?line.dish.desc:'',
    line.add.map(i=>line.dish.extras[i][0]).join(', '),
    line.note?'Obs. '+line.note:''
  ].filter(Boolean).join(' · ');
  function updateCount(){
    const c=one('#count');
    const total=cart.reduce((sum,line)=>sum+line.qty,0);
    c.textContent=total;
    c.classList.toggle('filled',total>0);
    animate(c,[{transform:'scale(1.48)'},{transform:'none'}]);
  }

  function product(dish,original=null,saved=original){
    draft={dish,original,qty:saved?.qty||1,note:saved?.note||'',add:[...(saved?.add||[])]};
    const photo=dish.box?`<div class="bento">${dish.box.map(i=>`<div class="seat"><img src="${pieces[i].img}" width="224" height="224" alt=""></div>`).join('')}</div>`:
      `<img class="sheet-image" src="${dish.img}" alt="">`;
    show(original?'Editar item':'Seu prato',`
      <div class="detail">
        ${photo}
        <h3>${dish.name}</h3>
        <p>${dish.desc}</p>
        ${dish.box?'<button class="line-link" data-action="composition">Trocar peças</button>':''}
        <strong class="base">${money(dish.price)}</strong>
        <h4>Opções por unidade</h4>
        ${dish.extras.map(([name,value],i)=>`
          <label class="check"><input type="checkbox" value="${i}" ${draft.add.includes(i)?'checked':''}>${name}
            <small>${value?'+ '+money(value):'Sem custo'}</small></label>`).join('')}
        <label class="field">Observações <textarea id="note" rows="2" maxlength="180" placeholder="Algum pedido especial?">${escape(draft.note)}</textarea></label>
        <div class="product-row">
          ${counter('qty',0,dish.name,draft.qty,draft.qty<=1,draft.qty>=99)}
          <button class="primary" data-action="save">${original?'Salvar':'Adicionar'} <span id="line-price">${money(lineSum(draft))}</span></button>
        </div>
      </div>${demo}`,original?'cart':'');
    one('#note').oninput=e=>draft.note=e.target.value;
    all('.check input').forEach(input=>input.onchange=()=>{
      draft.add=all('.check input:checked').map(el=>+el.value);
      one('#line-price').textContent=money(lineSum(draft));
    });
  }
  function save(){
    const {original,...line}=draft;
    line.note=line.note.trim();
    if(original && cart.includes(original))cart[cart.indexOf(original)]=line;
    else cart.push(line);
    if(line.dish.box)resetBox();
    updateCount();bag();
  }
  function bag(){
    if(!cart.length){
      show('Sua sacola',`<div class="empty"><h3>Ainda vazia</h3><p>Escolha um prato da casa ou monte um combinado.</p><button class="primary" data-action="browse">Ver cardápio ${icon('go')}</button></div>`+demo);
      return;
    }
    show('Sua sacola',cart.map((line,i)=>`
      <article class="cart-line">
        <div class="row">
          <img src="${line.dish.img}" alt="">
          <div><strong class="cart-name">${line.dish.name}</strong><small>${escape(details(line))}</small></div>
          <b>${money(lineSum(line))}</b>
        </div>
        <div class="cart-actions">
          ${counter('cart',i,line.dish.name,line.qty,line.qty<=1,line.qty>=99)}
          <button class="line-link" data-edit="${i}">Editar</button>
          <button class="line-link" data-remove="${i}">Remover</button>
        </div>
      </article>`).join('')+`
      <div class="totals"><div class="row total">Subtotal <span>${money(subtotal())}</span></div>
        <small>Entrega ou retirada na próxima etapa</small></div>
      <button class="primary" data-action="checkout">Continuar ${icon('go')}</button>
      <button class="line-link" data-action="browse">Adicionar outros pratos</button>${demo}`);
  }
  const fee=()=>delivery?790:0;
  const pickup='Rua das Ondas, 52 · Goiânia, GO';
  function checkout(){
    show('Finalizar pedido',`
      <form class="checkout">
        <h4>Como quer receber?</h4>
        <div class="choices">
          <button type="button" class="choice" data-action="deliver" aria-pressed="${delivery}">Entrega</button>
          <button type="button" class="choice" data-action="pickup" aria-pressed="${!delivery}">Retirada</button>
        </div>
        ${delivery?`<label class="field">Endereço de entrega
          <input id="address" type="text" required pattern=".*\\S.*" autocomplete="off" maxlength="180" value="${escape(address)}" placeholder="Rua, número e bairro"></label>
          <small>Use um endereço fictício nesta demonstração.</small>`:
          `<p>Balcão Nami<br>${pickup}</p><small>Terça a domingo, das 18h às 23h</small>`}
        <h4>Resumo da sacola</h4>
        ${cart.map(line=>`<div class="row"><span>${line.qty}× ${line.dish.name}</span><span>${money(lineSum(line))}</span></div>`).join('')}
        <div class="totals">
          <div class="row">Subtotal <span>${money(subtotal())}</span></div>
          <div class="row">${delivery?'Taxa de entrega':'Retirada'} <span>${fee()?money(fee()):'Sem taxa'}</span></div>
          <div class="row total">Total <span>${money(fee()+subtotal())}</span></div>
        </div>
        <button class="primary">Gerar mensagem ${icon('go')}</button>
        ${demo}
      </form>`,'cart');
    if(delivery)one('#address').oninput=e=>address=e.target.value;
    one('.checkout').onsubmit=e=>{e.preventDefault();summary()};
  }
  function summary(){
    const text=[
      'NAMI · Pedido de demonstração',
      ...cart.map(line=>`${line.qty}× ${line.dish.name} — ${money(lineSum(line))}`+(details(line)?'\n   '+details(line):'')),
      '',
      delivery?'Entrega em '+address.trim():'Retirada em '+pickup,
      'Subtotal '+money(subtotal()),
      'Taxa '+money(fee()),
      'Total '+money(subtotal()+fee()),
      '',
      'Simulação da UPZEN. Nenhum pedido enviado.'
    ].join('\n');
    show('Resumo do pedido',`
      <div class="final">
        <h3>Mensagem pronta</h3>
        <p>Veja como o pedido ficaria no WhatsApp. Esta simulação termina aqui. Nada foi enviado.</p>
        <textarea readonly id="summary" aria-label="Mensagem de demonstração">${escape(text)}</textarea>
        <button class="primary" data-action="copy">${icon('copy')} Copiar mensagem</button>
        <small id="copy-status" role="status"></small>
        <button class="line-link" data-action="new">Recomeçar</button>
      </div>`,'checkout');
  }
  async function copy(){
    const el=one('#summary');
    const status=one('#copy-status');
    try{
      await navigator.clipboard.writeText(el.value);
      status.textContent='Mensagem copiada.';
    }catch{
      el.focus();el.select();
      status.textContent='Texto selecionado. Use a opção Copiar do seu dispositivo.';
    }
  }
  function moveTo(id){
    dialog.close();
    const section=one(id);
    section.tabIndex=-1;
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start'});
  }
  const actions={
    close:()=>dialog.close(),
    cart:bag,save,checkout,copy,
    browse:()=>moveTo('#cardapio'),
    deliver:()=>{delivery=true;checkout();focus('[data-action="deliver"]')},
    pickup:()=>{delivery=false;checkout();focus('[data-action="pickup"]')},
    composition:()=>{
      box=[...draft.dish.box];
      capacity=box.length;
      editingBox=draft;renderBox();
      moveTo('#combinado');
    },
    new:()=>{
      cart=[];draft=null;delivery=true;address='Rua Exemplo, 120 · Setor Central, Goiânia';
      category=0;search.value='';renderMenu();resetBox();updateCount();moveTo('#inicio');
    }
  };
  document.addEventListener('click',event=>{
    const el=event.target.closest('button');
    if(!el||el.disabled)return;
    const {filter,item,piece,size,seat,bag:open,qty,cart:index,step,edit,remove,action}=el.dataset;
    if(action){actions[action]();return}
    if(filter!==undefined){category=+filter;renderMenu()}
    if(el.id==='reset-filters'){category=0;search.value='';renderMenu();search.focus()}
    if(open!==undefined)bag();
    if(item!==undefined)product(dishes[+item]);
    if(piece!==undefined||seat!==undefined||size||el.id==='clear'||el.id==='suggest')build(el.id,el);
    if(el.id==='confirm-box')product(customDish(),editingBox?.original,editingBox);
    if(el.id==='cancel-edit'){resetBox();bag()}
    if(qty!==undefined){
      draft.qty+=+step;
      const holder=el.closest('.counter');
      holder.querySelector('span').textContent=draft.qty;
      holder.firstElementChild.disabled=draft.qty<=1;
      holder.lastElementChild.disabled=draft.qty>=99;
      one('#line-price').textContent=money(lineSum(draft));
      if(el.disabled)holder.querySelector('button:enabled').focus();
    }
    if(index!==undefined){
      const y=dialog.scrollTop;
      cart[index].qty+=+step;
      updateCount();bag();
      dialog.scrollTop=y;
      const selector=`[data-cart="${index}"]`;
      focus(one(selector+`[data-step="${step}"]`).disabled?selector+':enabled':selector+`[data-step="${step}"]`);
    }
    if(remove!==undefined){
      if(editingBox?.original===cart[remove])resetBox();
      cart.splice(+remove,1);updateCount();bag();
      one(`[data-remove="${Math.min(+remove,cart.length-1)}"]`)?.focus();
    }
    if(edit!==undefined){
      const target=cart[edit];
      if(editingBox?.original===target && box.length===capacity){
        product(customDish(),target,editingBox);
      }else if(editingBox?.original===target){
        moveTo('#combinado');
      }else product(target.dish,target);
    }
  });
})();
