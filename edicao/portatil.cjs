// Executar com Node a partir de qualquer diretório. Sem dependências.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const pages=require('./modelos.cjs')()
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
function data(file){
  const type={'.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'}[path.extname(file)]
  return 'data:'+type+';base64,'+fs.readFileSync(path.join(root,file)).toString('base64')
}
const img=/assets\/[a-zA-Z0-9-]+\.(?:woff2|jpg|png|svg|webp)/g
const pics=Object.fromEntries(['pizza','acai','cafe','sushi','restaurante'].map(k=>[k,data('assets/'+k+'.webp')]))
const scripts=[]
let html=read('index.html').replace(/<link rel="preload"[^>]*>/g,'').replace(/<meta property="og:image"[^>]*>/g,'')
  .replace(/<link rel="stylesheet" href="(.*?)">/g,(_,src)=>'<style>\n'+read(src)+'\n</style>')
  .replace(/<script defer src="(.*?)"><\/script>/g,(_,src)=>{scripts.push(src);return ''})
  .replace(img,data)
let code='window.UPZ_FOTOS='+JSON.stringify(pics)+'; window.UPZ_FOTOS.burger=document.querySelector(".shop-cover img").getAttribute("src");\n'
for(const file of scripts){
  let js=read(file)
    .replace("'assets/'+k+'.webp'", "window.UPZ_FOTOS[k]")
    .replace("assets/${key === 'nuva' ? 'acai' : key}.webp", "${window.UPZ_FOTOS[key === 'nuva' ? 'acai' : key]}")
    .replace(img,data)
  code+=';\n'+js+'\n'
}
// As lojas não fazem parte do JS da abertura. Cada foto ou fonte é guardada uma vez.
const assets=new Map()
const templates=Object.entries(pages).map(([key,page])=>{
  const html=page.replace(/data:[\w+-]+\/[\w+-]+;base64,[A-Za-z0-9+/=]+/g,src=>{
    if(!assets.has(src))assets.set(src,assets.size)
    return '@@upz-'+assets.get(src)+'@@'
  })
  return '<script type="application/json" id="loja-'+key+'">'+JSON.stringify(html).replaceAll('<','\\u003c')+'</script>'
})
for(const [src,id] of assets)templates.push('<script type="text/plain" id="recurso-'+id+'">'+src+'</script>')
const legal=['bricolage','manrope','three'].map(n=>read('assets/'+n+'-LICENSE.txt')).join('\n\n')
html=html.replace('</body>',()=>'<script type="text/plain" id="licencas">'+legal+'</script>\n<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>\n'+templates.join('\n')+'\n</body>')
const output=path.join(root,'..','UPZEN.html')
fs.writeFileSync(output,html)
console.log(output,fs.statSync(output).size)
