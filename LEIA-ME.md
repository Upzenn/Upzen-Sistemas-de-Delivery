# UPZEN • Seu delivery. Sua marca.

## Abrir o projeto

Extraia o ZIP inteiro e abra `index.html` no navegador. O arquivo avulso `UPZEN.html` contém uma cópia portátil da mesma experiência. Ele funciona sozinho. A conexão só é necessária para abrir os destinos externos.

## Interações

- Mova o cursor sobre o painel para mudar a perspectiva. Use os números de 1 a 6, clique ou toque em uma tecla para abrir um cardápio. O seletor redondo e o controle inferior ligam e desligam o som.
- Role até **Personalizar**. Escolha um segmento, digite um nome e teste uma cor. Toque no produto para personalizá-lo. A loja que você montou aparece no exemplo de pedido.
- Em **Sites**, abra Dobra Smash, Ybá Açaí, Véspera, Nami, Bruma Café ou À Mesa. As teclas 1 e 4 mantêm os exemplos Brasa Alta, Açaí Space e NUVÁ. Use **Abrir Dobra Smash** ou **Abrir Ybá Açaí** dentro deles para testar as novas lojas. As outras teclas têm o atalho **Abrir site completo**. Cada site tem a própria identidade e sacola. As escolhas no simulador rápido ficam separadas das lojas completas.
- **Como funciona** imprime uma comanda de exemplo para mostrar os dados que o restaurante recebe pelo WhatsApp. Você pode mudar os adicionais e imprimir outra via. A impressora é uma ilustração.
- Em **Quero meu site**, o visitante prepara uma conversa de orçamento. O botão abre o WhatsApp e a pessoa decide se envia a mensagem. Os pedidos de exemplo ficam no navegador e não são encaminhados.
- Nos cardápios rápidos, os pedidos e as escolhas duram até o recarregamento da página. Esc fecha a janela aberta. A preferência de movimento reduzido mantém as seções em sequência simples. Em telas muito baixas, as seções também ficam em sequência. Sem WebGL 2, o painel usa superfícies em CSS.

## Seis lojas independentes

Cada subpasta de `modelos` funciona sozinha. Abra o respectivo `index.html` ou use o HTML portátil avulso da loja. Nas versões editáveis, mantenha a pasta `assets` de cada loja junto dos arquivos de código. Os valores nos scripts dos seis modelos usam centavos. Os preços em `catalog.js` da página principal usam reais.

| Loja e arquivo avulso | Pasta e arquivos de edição | Regras de demonstração |
| --- | --- | --- |
| Dobra Smash · `Dobra.html` | `modelos/burger/menu.js`, `dobra.js` e `pedido.js` | 12 itens. Toque no lanche para abrir as camadas. Cada carne de 90 g inclui cheddar. Valores de R$ 28,90, R$ 36,90 e R$ 44,90 para 1, 2 ou 3 carnes. Entrega por R$ 6,90. |
| Ybá Açaí · `Yba.html` | `modelos/acai/yba.js` | 12 itens. Tigelas de 300, 500 ou 700 ml a R$ 17,90, R$ 23,90 ou R$ 29,90. Oito opções de cobertura, três inclusas, até duas adicionais por R$ 2,50 cada. Entrega por R$ 5,90. |
| Véspera · `Vespera.html` | `modelos/pizza/menu.js` e `app.js` | 13 itens. Sete sabores combináveis. A média custa R$ 10 a menos que a grande. A meio a meio usa o valor do sabor mais caro. Entrega por R$ 6,90. |
| Nami · `Nami.html` | `modelos/sushi/nami.js` | 15 itens. Combinados de 8, 12 ou 16 peças com sugestão para completar a bandeja. Entrega por R$ 7,90. |
| Bruma Café · `Bruma.html` | `modelos/cafe/cafe.js` | 12 itens. A bebida muda conforme a base, temperatura, leite e extras. Entrega por R$ 7,50. |
| À Mesa · `A-Mesa.html` | `modelos/restaurante/casa.js` | 12 itens. Um principal com dois acompanhamentos. Entrega por R$ 6,90. Simulação de reserva entre amanhã e os próximos 30 dias, exceto segundas. |

Os seis modelos permitem retirada gratuita, revisão do pedido e cópia do resumo. Use dados fictícios nos testes. Os endereços, horários, fotos geradas, valores e estabelecimentos são ilustrativos. As lojas não enviam pedidos nem processam pagamentos. A reserva do À Mesa não consulta a disponibilidade do salão. Antes de usar comercialmente, cadastre os dados reais, confirme as regras e conecte os serviços de atendimento e reservas.

Ao recarregar Dobra, Ybá, Véspera, Nami ou Bruma, a sacola é limpa. No À Mesa, os itens e as observações ficam salvos quando o navegador permite armazenamento local. Para limpar, remova os itens ou conclua a demonstração. Nome, endereço e dados da reserva ficam somente na tela durante a simulação.

## Edição e publicação

A pasta funciona em hospedagem estática. Para servir localmente, abra um terminal nesta pasta, rode `python -m http.server 8000 --bind 127.0.0.1` e acesse http://127.0.0.1:8000/.

| Arquivo | Função |
| --- | --- |
| `config.js` | Contatos comerciais e texto inicial da conversa |
| `catalog.js` | Sete cardápios de demonstração, preços e adicionais |
| `index.html`, `style.css`, `site.js` | Conteúdo, personalização, transição de rolagem e controles |
| `demo.css`, `demo.js` | Configuração dos itens, sacolas e prévia local |
| `vitrine.css`, `vitrine.js`, `assets/show-*.webp` | Galeria, abertura das lojas e capturas das páginas |
| `edicao/modelos.cjs`, `edicao/portatil.cjs` | Geração dos HTMLs com fotos, fontes, estilos e código embutidos |
| `processo.css`, `processo.js` | Impressora e comanda |
| `edicao/device.js` | Geometria do painel, materiais, iluminação e interação 3D |
| `assets/painel.js` | Versão empacotada do painel com Three.js |
| `assets/upzen.png`, `assets/icon.png` | Logo original da Upzen e ícone de aba |
| `edicao/metal.cjs`, `assets/metal.webp` | Gerador da textura e imagem pronta |
| `assets/capa.jpg` | Imagem de compartilhamento |

Apenas para recompilar o painel, abra `edicao`, execute `npm ci` e `npm run build` com Node.js instalado. A textura já está pronta. Para redesenhar as lâminas do fundo, na pasta `edicao` instale a dependência opcional com `npm install --no-save sharp@0.35.6` e rode `node metal.cjs`.

Para renovar os sete HTMLs portáteis, execute `node edicao/portatil.cjs` na pasta do site. Isso substitui **UPZEN.html** e os seis arquivos avulsos ao lado da pasta. Para gerar apenas as lojas, rode `node edicao/modelos.cjs`. A geração funciona com Node.js sem instalar dependências. Edite os arquivos da pasta original. Se mudar a capa de uma loja, atualize também sua captura na galeria em `assets/show-*.webp`.

Antes de publicar, confira o WhatsApp (64) 99933-1758 e o Instagram @uppzen, herdados da configuração anterior. Se houver alteração, ajuste também os endereços estáticos de contingência em `index.html`. Defina o URL público absoluto de `og:image` quando o domínio for conhecido. Os valores de exemplo são de produtos dos restaurantes fictícios. O orçamento da Upzen é feito por conversa.

## Materiais e testes

A logo e o ícone de aba são os originais da Upzen. O fundo de metal e os materiais em prata foram desenhados para esta versão do site. O catálogo e as imagens de alimentos vieram da versão local anterior, com fotos e miniaturas geradas para a UPZEN. As lojas incluem imagens geradas para cada cardápio. Na Dobra, as camadas recortadas do sanduíche e o letreiro em SVG são independentes. Na Ybá, cada cobertura tem sua própria imagem. Consulte as licenças de fontes em cada pasta de recursos. NUVÁ continua disponível como alternativa na prévia rápida de açaiteria. Nenhum modelo representa anúncio de cliente ou resultado comercial.

As fontes Manrope e Bricolage Grotesque e o Three.js têm licenças incluídas em `assets`. O GSAP mantém o aviso original no arquivo. O som de tecla é sintetizado localmente depois de ativado.

Validação no Chrome para Windows com larguras de desktop e emulação de toque e telas compactas. A conferência incluiu atalhos, teclado, troca rápida de segmentos, preços, sacola, orçamento com abertura externa interceptada e movimento reduzido. A demonstração em vídeo é uma captura silenciosa do navegador, com ponteiro de apresentação. Não houve publicação, envio de mensagens ou teste em aparelhos físicos.
