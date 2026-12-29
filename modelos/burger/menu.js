(() => {
 'use strict'
 // Preços em centavos. Os acompanhamentos e bebidas são itens distintos.
 const bacon=['Bacon crocante',400], pickles=['Mais picles',200], onion=['Cebola na chapa',250], sauce=['Molho Dobra à parte',250], smash=['Smash com cheddar',800], extra=['Chantilly extra',200]
 const items=[
   ['Duplo da casa','Dois smash de 90 g, cheddar em dobro, cebola na chapa, picles e molho Dobra no pão de brioche.',3690,'assets/duplo.webp',[bacon,smash,pickles,sauce]],
   ['Salada de rua','Um smash de 90 g, cheddar, alface americana, tomate e molho Dobra no pão de brioche.',2790,'assets/salada.webp',[bacon,smash,onion,sauce]],
   ['Bacon em dobro','Dois smash de 90 g com cheddar e tiras de bacon crocante no pão de brioche.',4190,'assets/bacon.webp',[smash,bacon,onion,sauce]],
   ['Oklahoma','Um smash de 90 g prensado com cebola, cheddar e picles no pão de brioche.',2890,'assets/cebola.webp',[smash,bacon,pickles,sauce]],
   ['Frango crocante','Sobrecoxa empanada, salada cremosa de repolho e molho Dobra no pão de brioche.',3290,'assets/frango.webp',[bacon,pickles,sauce]],
   ['Portobello','Cogumelo empanado recheado de queijo, rúcula e molho Dobra no pão de brioche.',3190,'assets/cogumelo.webp',[pickles,onion,sauce]],
   ['Fritas da casa','Batata fininha com páprica e maionese da casa. Porção de 180 g.',1490,'assets/fritas.webp',[sauce,['Creme de cheddar',350]]],
   ['Fritas carregadas','Batata fininha com creme de cheddar e bacon picado. Porção de 250 g.',2190,'assets/cheddar.webp',[sauce,bacon]],
   ['Anéis de cebola','Oito anéis empanados e fritos na hora. Acompanha molho Dobra.',1890,'assets/aneis.webp',[sauce,['Creme de cheddar',350]]],
   ['Shake de morango','Morango batido com sorvete de creme, calda de fruta e chantilly. Copo de 400 ml.',1990,'assets/morango.webp',[extra,['Calda extra',150]]],
   ['Shake de chocolate','Sorvete e calda de chocolate, cookies triturados e chantilly. Copo de 400 ml.',2190,'assets/chocolate.webp',[extra,['Mais cookies',250]]],
   ['Limonada gelada','Limão espremido na hora, hortelã fresca e muito gelo. Copo de 400 ml.',990,'assets/limao.webp',[['Sem açúcar',0],['Sem gelo',0]]]
 ].map(([name,desc,price,img,extras],id)=>({id,name,desc,price,img,extras,cat:id<6?1:id<9?2:3}))
 const fmt=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})
 const icon=id=>`<svg aria-hidden="true" class="ic"><use href="#i-${id}"/></svg>`
 window.Dobra={items,icon,brl:n=>fmt.format(n/100)}
})()
