'use strict';
// Arte do jogo: imagens geradas na placa de vídeo (arte_ia/gerar.py) e recortadas, em img/.
// Cada imagem vira uma camada separada que o jogo.js mexe.

const img = nome => `<img src="img/${nome}.webp" alt="" draggable="false">`;
const lista = nomes => Object.fromEntries(nomes.map(n => [n, img(n)]));

const ARTE = {
  fundo: img('fundo'),
  // Raios de sol entrando pela janela (camada de luz).
  luz: '<div class="raio"></div><div class="raio r2"></div><div class="raio r3"></div>',
  vaso: img('vaso'),
  colher: img('colher'),
  anel: `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="#fffaf3" stroke="#f3dcc6" stroke-width="6"/>
<circle class="progresso" cx="30" cy="30" r="24" fill="none" stroke="#ff8fa8" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 30 30)"/></svg><span>🥄</span>`,
  ingredientes: lista(['morango', 'banana', 'maca', 'cenoura', 'tomate', 'batata', 'ovo', 'leite', 'farinha', 'pao', 'queijo', 'alface',
    'laranja', 'uva', 'cogumelo', 'massa']),
  // "tras" fica atrás dos ingredientes que caem no recipiente, "frente" fica na frente deles.
  recipientes: Object.fromEntries(['tigela', 'panela', 'frigideira', 'tabua', 'liquidificador'].map(n => [n, { tras: '', frente: img(n) }])),
  pratos: lista(['salada', 'sopa', 'panqueca', 'sanduiche', 'suco', 'omelete', 'salada-verde', 'milkshake', 'espetinho', 'pizza', 'cupcake']),
  clientes: lista(['coelho', 'gato', 'urso']),
};
