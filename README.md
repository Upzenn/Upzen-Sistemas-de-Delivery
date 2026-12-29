# UPZEN

Site de apresentação da Upzen com painel 3D, personalização de cardápio e seis modelos interativos.

## Abrir e editar

Abra `index.html` no navegador. Os contatos ficam em `config.js` e o catálogo de prévias em `catalog.js`. Veja as [instruções de edição](LEIA-ME.md) para alterar as lojas, o painel e as versões portáteis.

## Publicar

O Render acompanha a branch `upzen-render`. O comando `node edicao/publicar.cjs` copia os arquivos do site para `dist/` e usa o endereço público do Render na imagem de compartilhamento. Essa etapa usa apenas a biblioteca padrão do Node.js.

Os pedidos nos modelos são simulações. O formulário de orçamento abre a conversa no WhatsApp para revisão antes do envio.
