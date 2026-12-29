// Publica só o site. Os arquivos editáveis e as instruções ficam no repositório.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const dest = path.join(root, 'dist')
const files = [
  'assets', 'modelos',
  'style.css', 'demo.css', 'vitrine.css', 'processo.css',
  'site.js', 'demo.js', 'catalog.js', 'config.js', 'vitrine.js', 'processo.js'
]
fs.mkdirSync(dest, {recursive:true})
for (const name of files) {
  fs.cpSync(path.join(root, name), path.join(dest, name), {recursive:true})
}
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
if (process.env.RENDER_EXTERNAL_URL) {
  const origin = new URL(process.env.RENDER_EXTERNAL_URL).origin
  html = html.replace('property="og:image" content="assets/capa.jpg"',
    'property="og:image" content="' + origin + '/assets/capa.jpg"')
}
fs.writeFileSync(path.join(dest, 'index.html'), html)
console.log('UPZEN pronta em dist/')
