'use strict';
// Receitas do jogo. Para criar uma nova: escolha 3 ou 4 ingredientes de ARTE.ingredientes,
// um recipiente de ARTE.recipientes e um prato de ARTE.pratos (arte.js).
// A fala do pedido fica em vozes/pedido-<prato>.mp3 (gerada por vozes/gerar.py).

const NOMES = {
  morango: 'morango', banana: 'banana', maca: 'maçã', cenoura: 'cenoura', tomate: 'tomate', batata: 'batata',
  ovo: 'ovo', leite: 'leite', farinha: 'farinha', pao: 'pão', queijo: 'queijo', alface: 'alface',
  laranja: 'laranja', uva: 'uva', cogumelo: 'cogumelo', massa: 'massa',
  arroz: 'arroz', feijao: 'feijão', chocolate: 'chocolate', milho: 'milho', acucar: 'açúcar',
};

const RECEITAS = [
  { titulo: 'Salada de frutas', recipiente: 'tigela', ingredientes: ['morango', 'banana', 'maca'], prato: 'salada', quente: false },
  { titulo: 'Sanduíche', recipiente: 'tabua', ingredientes: ['pao', 'queijo', 'alface'], prato: 'sanduiche', quente: false },
  { titulo: 'Sopinha', recipiente: 'panela', ingredientes: ['cenoura', 'tomate', 'batata'], prato: 'sopa', quente: true },
  { titulo: 'Panquecas', recipiente: 'frigideira', ingredientes: ['ovo', 'leite', 'farinha'], prato: 'panqueca', quente: true },
  { titulo: 'Suco de frutas', recipiente: 'liquidificador', ingredientes: ['laranja', 'maca', 'uva'], prato: 'suco', quente: false },
  { titulo: 'Omelete', recipiente: 'frigideira', ingredientes: ['ovo', 'tomate', 'queijo'], prato: 'omelete', quente: true },
  { titulo: 'Salada verde', recipiente: 'tigela', ingredientes: ['alface', 'tomate', 'cenoura'], prato: 'salada-verde', quente: false },
  { titulo: 'Milkshake', recipiente: 'liquidificador', ingredientes: ['leite', 'morango', 'banana'], prato: 'milkshake', quente: false },
  { titulo: 'Espetinho', recipiente: 'tabua', ingredientes: ['morango', 'uva', 'banana'], prato: 'espetinho', quente: false },
  { titulo: 'Pizza', recipiente: 'tabua', ingredientes: ['massa', 'tomate', 'queijo', 'cogumelo'], prato: 'pizza', quente: true },
  { titulo: 'Cupcake', recipiente: 'tigela', ingredientes: ['farinha', 'ovo', 'leite', 'morango'], prato: 'cupcake', quente: false },
  { titulo: 'Macarrão', recipiente: 'panela', ingredientes: ['massa', 'tomate', 'queijo'], prato: 'macarrao', quente: true },
  { titulo: 'Purê', recipiente: 'panela', ingredientes: ['batata', 'leite', 'queijo'], prato: 'pure', quente: true },
  { titulo: 'Misto quente', recipiente: 'frigideira', ingredientes: ['pao', 'queijo', 'tomate'], prato: 'misto', quente: true },
  { titulo: 'Bolo de cenoura', recipiente: 'tigela', ingredientes: ['cenoura', 'farinha', 'ovo', 'leite'], prato: 'bolo', quente: false },
  { titulo: 'Arroz e feijão', recipiente: 'panela', ingredientes: ['arroz', 'feijao', 'tomate'], prato: 'arroz-feijao', quente: true },
  { titulo: 'Brigadeiro', recipiente: 'panela', ingredientes: ['leite', 'chocolate', 'acucar'], prato: 'brigadeiro', quente: true },
  { titulo: 'Pipoca', recipiente: 'panela', ingredientes: ['milho', 'acucar'], prato: 'pipoca', quente: true },
  { titulo: 'Bolo de chocolate', recipiente: 'tigela', ingredientes: ['farinha', 'ovo', 'leite', 'chocolate'], prato: 'bolo-chocolate', quente: false },
  { titulo: 'Torta de maçã', recipiente: 'tigela', ingredientes: ['maca', 'farinha', 'ovo', 'leite'], prato: 'torta', quente: true },
];

// Fases: quais pratos aparecem, quantos clientes atender e quantos ingredientes "de enfeite" na despensa.
// A última fase se repete para sempre (modo festa).
const FASES = [
  { nome: 'Lanchinho', pratos: ['salada', 'sanduiche'], clientes: 3, extras: 1 },
  { nome: 'Almoço quentinho', pratos: ['sopa', 'panqueca'], clientes: 3, extras: 2 },
  { nome: 'Hora do suco', pratos: ['suco', 'salada', 'omelete'], clientes: 3, extras: 3 },
  { nome: 'Hortinha', pratos: ['salada-verde', 'sopa', 'sanduiche'], clientes: 4, extras: 4 },
  { nome: 'Sobremesas', pratos: ['milkshake', 'espetinho', 'panqueca'], clientes: 4, extras: 5 },
  { nome: 'Pizzaria', pratos: ['pizza', 'omelete', 'suco'], clientes: 4, extras: 4 },
  { nome: 'Confeitaria', pratos: ['cupcake', 'milkshake', 'pizza'], clientes: 4, extras: 4 },
  { nome: 'Café da manhã', pratos: ['misto', 'panqueca', 'suco'], clientes: 4, extras: 4 },
  { nome: 'Cantina', pratos: ['macarrao', 'pizza', 'salada-verde'], clientes: 4, extras: 4 },
  { nome: 'Comidinha da vovó', pratos: ['pure', 'sopa', 'omelete'], clientes: 5, extras: 4 },
  { nome: 'Padaria', pratos: ['bolo', 'cupcake', 'misto'], clientes: 5, extras: 4 },
  { nome: 'Pomar', pratos: ['torta', 'espetinho', 'salada', 'suco'], clientes: 5, extras: 4 },
  { nome: 'Restaurante cheio', pratos: ['macarrao', 'pure', 'bolo', 'torta', 'milkshake'], clientes: 6, extras: 4 },
  { nome: 'Comida brasileira', pratos: ['arroz-feijao', 'pure', 'salada-verde'], clientes: 5, extras: 4 },
  { nome: 'Cinema', pratos: ['pipoca', 'suco', 'milkshake'], clientes: 5, extras: 4 },
  { nome: 'Festa de aniversário', pratos: ['brigadeiro', 'bolo-chocolate', 'cupcake', 'suco'], clientes: 5, extras: 4 },
  { nome: 'Festa junina', pratos: ['pipoca', 'bolo', 'arroz-feijao', 'misto'], clientes: 6, extras: 4 },
  { nome: 'Chocolateria', pratos: ['brigadeiro', 'bolo-chocolate', 'milkshake', 'pipoca'], clientes: 6, extras: 4 },
  { nome: 'Festa na cozinha', pratos: RECEITAS.map(r => r.prato), clientes: 6, extras: 4 },
];

const CLIENTES = ['coelho', 'gato', 'urso'];

// Como cada ingrediente cai na panela: derrama (líquido ou pó), quebra (ovo), picado (pedacinhos) ou inteiro.
// Nos picados, as cores são [miolo, casca] e a forma é disco, cubo ou folha.
const QUEDA = {
  leite: { derrama: '#fffaf2' }, farinha: { derrama: '#fbf1df', po: true },
  ovo: { quebra: true },
  cenoura: { pica: ['#ffb066', '#ff7f1f'], forma: 'disco' }, tomate: { pica: ['#ff8a6e', '#e3372a'], forma: 'disco' },
  batata: { pica: ['#fbe6a8', '#e9c46a'], forma: 'cubo' }, cogumelo: { pica: ['#f6ead9', '#c98a5e'], forma: 'disco' },
  alface: { pica: ['#c4ec9d', '#6cc24a'], forma: 'folha' }, maca: { pica: ['#fbefc4', '#e94b4b'], forma: 'cubo' },
  banana: { pica: ['#fff5cf', '#f7d96b'], forma: 'disco' }, morango: { pica: ['#ff97a3', '#ff4a62'], forma: 'disco' },
  queijo: { pica: ['#ffe88a', '#ffd23a'], forma: 'cubo' }, pao: { pica: ['#f7dca8', '#d9984a'], forma: 'cubo' },
  laranja: { pica: ['#ffd08a', '#ff9a1f'], forma: 'disco' }, uva: { pica: ['#b98ae6', '#7a3fc0'], forma: 'disco' },
  massa: {},
  arroz: { pica: ['#ffffff', '#f1ece2'], forma: 'grao', n: 9 }, feijao: { pica: ['#8a4a2e', '#5a2a18'], forma: 'grao', n: 8 },
  milho: { pica: ['#ffe066', '#f5b82e'], forma: 'grao', n: 8 }, chocolate: { pica: ['#8a5236', '#5e3220'], forma: 'cubo' },
  acucar: { derrama: '#ffffff', po: true },
};
const CHEIO = 8; // porções até a panela encher
