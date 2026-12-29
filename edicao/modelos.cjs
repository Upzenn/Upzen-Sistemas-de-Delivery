// Rode "node modelos.cjs" para atualizar os seis modelos portáteis.
const fs = require('node:fs')
const path = require('node:path')
const saida = path.resolve(__dirname, '../..')
const arquivos = {
  burger: 'Dobra.html',
  acai: 'Yba.html',
  pizza: 'Vespera.html',
  sushi: 'Nami.html',
  cafe: 'Bruma.html',
  restaurante: 'A-Mesa.html'
}
const tipos = {
  '.woff2':'font/woff2', '.svg':'image/svg+xml', '.webp':'image/webp',
  '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png'
}

function montar(nome) {
  const pasta = path.resolve(__dirname, '..', 'modelos', nome)
  const ler = arquivo => fs.readFileSync(path.join(pasta, arquivo), 'utf8')
  const cache = new Map()
  function embutir(texto) {
    return texto.replace(/(?:\.\/)?assets\/[\w-]+\.(?:woff2|svg|webp|jpe?g|png)\b/gi, arquivo => {
      if (!cache.has(arquivo)) {
        const tipo = tipos[path.extname(arquivo).toLowerCase()]
        const bytes = fs.readFileSync(path.join(pasta, arquivo))
        cache.set(arquivo, 'data:' + tipo + ';base64,' + bytes.toString('base64'))
      }
      return cache.get(arquivo)
    })
  }

  // Mantenha os scripts clássicos separados e na ordem original, depois do DOM.
  const scripts = []
  const html = ler('index.html')
    .replace(/<link\s+rel=["']preload["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']stylesheet["']\s+href=["']([\w.-]+\.css)["']\s*\/?>/gi,
      (_, arquivo) => '<style>\n' + ler(arquivo) + '\n</style>')
    .replace(/<script\s+(?:defer\s+)?src=["']([\w.-]+\.js)["']\s*>\s*<\/script>/gi, (_, arquivo) => {
      scripts.push(ler(arquivo))
      return ''
    })
  const licencas = fs.readdirSync(path.join(pasta, 'assets'))
    .filter(arquivo => /-LICENSE\.txt$/i.test(arquivo))
    .sort().map(arquivo => ler('assets/' + arquivo)).join('\n\n')
  const proteger = texto => texto.replace(/<\/script/gi, '<\\/script')
  const finais = [
    '<script type="text/plain" id="licencas">\n' + proteger(licencas) + '\n</script>',
    ...scripts.map(js => '<script>\n' + proteger(js) + '\n</script>')
  ].join('\n')
  if (!scripts.length || !licencas || !html.includes('</body>')) {
    throw new Error(nome + ': verifique os scripts, as licenças e o fechamento do body.')
  }

  // A função de substituição preserva $ em templates e expressões JavaScript.
  const pagina = embutir(html.replace('</body>', () => finais + '\n</body>'))
  if (/\bassets\/|<script[^>]+\bsrc\s*=|<link[^>]+\brel=["']stylesheet|\b(?:src|href)=["'](?:https?:)?\/\/|\bfetch\s*\(/i.test(pagina)) {
    throw new Error(nome + ': o modelo ainda tem uma referência não incorporada.')
  }
  return pagina
}

module.exports = function gerar() {
  const paginas = {}
  for (const [nome, arquivo] of Object.entries(arquivos)) {
    paginas[nome] = montar(nome)
    const destino = path.join(saida, arquivo)
    fs.writeFileSync(destino, paginas[nome])
    console.log(destino, fs.statSync(destino).size)
  }
  return paginas
}
if (require.main === module) module.exports()
