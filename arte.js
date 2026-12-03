'use strict';
// Arte do jogo: imagens geradas na placa de vídeo (arte_ia/gerar.py) e recortadas, em img/.
// Cada imagem vira uma camada separada que o jogo.js mexe.

const img = nome => `<img src="img/${nome}.webp" alt="" draggable="false">`;
const lista = nomes => Object.fromEntries(nomes.map(n => [n, img(n)]));

// Pálpebras: uma camada por cima da arte de IA, no mesmo tamanho da imagem (largura x altura em px),
// com cada olho em [x0, y0, x1, y1, cor da pele em volta]. Medidas com PIL nos arquivos de img/.
const OLHOS = {
  coelho: { tam: [387, 512], olhos: [[109, 150, 149, 187, '#fafbf8'], [243, 149, 285, 186, '#e6ddd4']] },
  gato: { tam: [305, 512], olhos: [[61, 123, 123, 174, '#fac066'], [179, 120, 244, 174, '#e89a4c']] },
  urso: { tam: [342, 512], olhos: [[88, 118, 130, 162, '#f1b990'], [214, 118, 256, 162, '#e2a87e']] },
};
function palpebras({ tam: [w, h], olhos }) {
  return `<svg class="palpebras" viewBox="0 0 ${w} ${h}">${olhos.map(([x0, y0, x1, y1, cor]) => {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + 4, ry = (y1 - y0) / 2 + 4;
    return `<g class="palpebra"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${cor}"/>` +
      `<path d="M${cx - rx * .75} ${cy + 2}Q${cx} ${cy + ry * .6} ${cx + rx * .75} ${cy + 2}" fill="none" stroke="#3a2418" stroke-width="5" stroke-linecap="round"/></g>`;
  }).join('')}</svg>`;
}

const ARTE = {
  fundo: img('fundo'),
  // Raios de sol entrando pela janela (camada de luz).
  luz: '<div class="raio"></div><div class="raio r2"></div><div class="raio r3"></div>',
  vaso: img('vaso'),
  colher: img('colher'),
  anel: `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="#fffaf3" stroke="#f3dcc6" stroke-width="6"/>
<circle class="progresso" cx="30" cy="30" r="24" fill="none" stroke="#ff8fa8" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 30 30)"/></svg><span>🥄</span>`,
  ingredientes: lista(['morango', 'banana', 'maca', 'cenoura', 'tomate', 'batata', 'ovo', 'leite', 'farinha', 'pao', 'queijo', 'alface',
    'laranja', 'uva', 'cogumelo', 'massa', 'arroz', 'feijao', 'chocolate', 'milho', 'acucar']),
  // "tras" fica atrás dos ingredientes que caem no recipiente, "frente" fica na frente deles.
  recipientes: Object.fromEntries(['tigela', 'panela', 'frigideira', 'tabua', 'liquidificador'].map(n => [n, { tras: '', frente: img(n) }])),
  pia: lista(['pia', 'torneira', 'esponja', 'prato-vazio', 'escorredor']),
  pratos: lista(['salada', 'sopa', 'panqueca', 'sanduiche', 'suco', 'omelete', 'salada-verde', 'milkshake', 'espetinho', 'pizza', 'cupcake', 'macarrao', 'pure', 'misto', 'bolo', 'torta', 'arroz-feijao', 'brigadeiro', 'pipoca', 'bolo-chocolate']),
  clientes: Object.fromEntries(Object.entries(OLHOS).map(([n, o]) => [n, img(n) + palpebras(o)])),
};
