(() => {
  'use strict'
  const panel = document.querySelector('#full-site')
  const toolbar = panel.querySelector('.model-tools')
  const shops = new Map()
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  const reveal = motion.matches && 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const el = entry.target
      reveal.unobserve(el)
      if (motion.matches && el.animate) {
        const delay = entry.boundingClientRect.left > innerWidth * .45 ? 100 : 0
        el.animate([{opacity:0, transform:'translateY(34px)'},{}],{duration:710,delay,fill:'backwards',easing:'cubic-bezier(.18,.82,.2,1)'})
      }
    }
  },{threshold:.08})
  for (const button of document.querySelectorAll('[data-store]')) {
    const key = button.dataset.store
    const cover = button.querySelector('.cover')
    shops.set(key,{name:button.querySelector('strong').textContent})
    if (reveal) reveal.observe(button)
    button.addEventListener('click',()=>open(key,cover))
    button.addEventListener('pointermove',e=>{
      if (e.pointerType!=='mouse'||!motion.matches) return
      const box = button.getBoundingClientRect()
      cover.style.setProperty('--lean-x', ((e.clientX-box.left)/box.width-.5)*7+'deg')
      cover.style.setProperty('--lean-y', (.5-(e.clientY-box.top)/box.height)*7+'deg')
    })
    button.addEventListener('pointerleave',()=>{
      cover.style.removeProperty('--lean-x')
      cover.style.removeProperty('--lean-y')
    })
  }

  function open(key,source) {
    const shop=shops.get(key)
    if(!shop||panel.open)return
    // Na versão portátil cada loja ganha uma URL local própria, inclusive para links de âncora.
    if (!shop.url) {
      const template=document.getElementById('loja-'+key)
      const html=template&&JSON.parse(template.textContent).replace(/@@upz-(\d+)@@/g,
        (_,id)=>document.getElementById('recurso-'+id).textContent)
      shop.url=html ? URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})) : 'modelos/'+key+'/index.html'
    }
    const frame=document.createElement('iframe')
    frame.title=shop.name
    frame.src=shop.url
    toolbar.querySelector('strong').textContent=shop.name
    toolbar.querySelector('a').href=shop.url
    panel.append(frame)
    panel.showModal()
    if(panel.animate && motion.matches) {
      const b=(source || document.querySelector('#up-menu')).getBoundingClientRect()
      const inset=[b.top,innerWidth-b.right,innerHeight-b.bottom,b.left].map(px=>Math.max(0,px)+'px').join(' ')
      panel.animate([{clipPath:'inset('+inset+' round 22px)'},{clipPath:'inset(0px 0px 0px 0px round 0px)'}],{duration:550,easing:'cubic-bezier(.22,.8,.16,1)'})
    }
  }
  toolbar.querySelector('button').onclick=()=>panel.close()
  panel.addEventListener('close',()=>panel.querySelector('iframe')?.remove())
  window.UpzenSites={has:key=>shops.has(key),nameFor:key=>shops.get(key)?.name,open}
})()
