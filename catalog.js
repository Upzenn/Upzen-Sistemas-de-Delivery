// Recortes dos cardápios de demonstração da Upzen. Valores em reais por unidade.
window.CATALOG = {
  burger: {
    name: 'Brasa Alta',
    items: [
      {
        name: 'Duplo da Casa', price: 36.90,
        desc: 'Dois hambúrgueres, queijo em dobro, cebola crispy e maionese da casa.',
        extras: [['Bacon', 4], ['Cebola crispy', 2.50]]
      },
      {
        name: 'Brasa Clássico', price: 27.90,
        desc: 'Hambúrguer artesanal, queijo, alface, tomate e molho da casa.',
        extras: [['Ovo', 3], ['Bacon', 4], ['Picles extra', 2]]
      },
      {
        name: 'Supreme BBQ', price: 33.90,
        desc: 'Hambúrguer artesanal com bacon, queijo e molho barbecue.',
        extras: [['Cebola crispy', 2.50], ['Picles extra', 2], ['Batata da casa', 8]]
      }
    ]
  },
  // Véspera usa preços diferentes por tamanho. Aqui todas são grandes, de oito fatias.
  pizza: {
    name: 'Véspera',
    items: [
      {
        name: 'Margherita da Casa', price: 52.90,
        desc: '8 fatias de pizza com molho de tomate, muçarela fresca e manjericão.',
        extras: [['Queijo extra', 6.50], ['Azeitonas', 3.50], ['Borda de catupiry', 9]]
      },
      {
        name: 'Calabresa Nostra', price: 55.90,
        desc: '8 fatias de pizza com calabresa curada, cebola roxa e muçarela.',
        extras: [['Bacon', 7.50], ['Azeitonas', 3.50], ['Borda de cheddar', 9]]
      },
      {
        name: 'Bosco Funghi', price: 69.90,
        desc: '8 fatias de pizza com cogumelos, creme de trufas e tomilho.',
        extras: [['Cebola roxa', 3.50], ['Queijo extra', 6.50], ['Tomate confit', 5.50]]
      }
    ]
  },
  // O modelo original só personaliza o Turbinado. Esta prévia também oferece
  // ingredientes desse montador no Copo Simples e no Shake, com os mesmos preços.
  acai: {
    name: 'Açaí Space',
    items: [
      {
        name: 'Copo Turbinado', price: 22,
        desc: '500 ml de açaí cremoso com leite Ninho e morango fresco.',
        extras: [['Granola crocante', 0], ['Leite condensado', 2], ['Banana', 0]]
      },
      {
        name: 'Copo Simples', price: 15,
        desc: '300 ml de açaí com banana e dois complementos básicos.',
        extras: [['Leite em pó', 0], ['Granola crocante', 0], ['Morango', 3]]
      },
      {
        name: 'Shake Cremoso', price: 18,
        desc: 'Açaí batido com leite condensado e banana.',
        extras: [['Morango', 3], ['Leite em pó', 0]]
      }
    ]
  },
  cafe: {
    name: 'Bruma Café',
    items: [
      {
        name: 'Cappuccino Artesanal', price: 16.90,
        desc: '220 ml de espresso com leite vaporizado e espuma sedosa.',
        extras: [['Canela em pó', 1], ['Chantilly', 3], ['Calda de chocolate', 2.50]]
      },
      {
        name: 'Mocha Intenso', price: 21.90,
        desc: '220 ml de café especial com chocolate belga e leite cremoso.',
        extras: [['Chantilly', 3], ['Espuma extra', 1.80], ['Cobertura de caramelo', 2.50]]
      },
      {
        name: 'Iced Latte', price: 18.90,
        desc: '300 ml de espresso sobre leite gelado e cubos de gelo.',
        extras: [['Calda de chocolate', 2.50], ['Cobertura de caramelo', 2.50]]
      }
    ]
  },
  // Nami é um modelo fictício. Itens, opções e valores são ilustrativos.
  sushi: {
    name: 'Nami',
    items: [
      {
        name: 'Combinado Nami', price: 68.90,
        desc: '16 peças de salmão. São 4 sashimis, 4 niguiris e 8 uramakis com cebolinha.',
        extras: [['Gengibre', 0], ['Wasabi', 0], ['Sashimi extra (2 peças)', 11.50]]
      },
      {
        name: 'Temaki de salmão', price: 32.90,
        desc: 'Cone de alga nori com arroz, cubos de salmão fresco e cebolinha.',
        extras: [['Cream cheese', 3], ['Couve crocante', 2.50], ['Molho tarê', 1.50]]
      },
      {
        name: 'Hot roll', price: 28.90,
        desc: '8 peças empanadas em panko, recheadas com salmão e cream cheese.',
        extras: [['Molho tarê', 1.50], ['Gergelim', 0], ['Cebolinha', 0]]
      }
    ]
  },
  // À mesa era um conceito sem catálogo. Pratos e valores criados para esta demonstração.
  restaurante: {
    name: 'À mesa',
    items: [
      {
        name: 'Peixe grelhado', price: 48.90,
        desc: 'Filé de peixe com legumes grelhados e molho de ervas.',
        extras: [['Arroz de limão', 7], ['Batatas rústicas', 9], ['Salada verde', 6]]
      },
      {
        name: 'Risoto de cogumelos', price: 41.90,
        desc: 'Arroz arbóreo, cogumelos salteados, parmesão e tomilho.',
        extras: [['Parmesão extra', 4], ['Cogumelos extras', 8]]
      },
      {
        name: 'Nhoque de abóbora', price: 38.90,
        desc: 'Nhoque dourado na manteiga com sálvia e castanhas.',
        extras: [['Queijo de cabra', 7], ['Tomates assados', 5], ['Salada verde', 6]]
      }
    ]
  },
  // O montador da NUVÁ inclui coberturas básicas. Cada grupo abaixo cabe na franquia.
  nuva: {
    name: 'NUVÁ Açaí',
    items: [
      {
        name: 'Açaí do seu jeito 500 ml', price: 19.90,
        desc: 'Açaí tradicional com granola opcional e frutas à escolha.',
        extras: [['Granola', 0], ['Morango', 3.50], ['Banana', 2]]
      },
      {
        name: 'Açaí do seu jeito 300 ml', price: 14.90,
        desc: 'Copo pequeno de açaí tradicional para montar.',
        extras: [['Paçoca', 0], ['Leite em pó', 0], ['Creme de avelã', 4.50]]
      },
      {
        name: 'Açaí do seu jeito 700 ml', price: 25.90,
        desc: 'Copo grande de açaí tradicional com espaço para mais camadas.',
        extras: [['Coco ralado', 0], ['Creme de cupuaçu', 2.50], ['Brownie em cubos', 5.50]]
      }
    ]
  }
};
