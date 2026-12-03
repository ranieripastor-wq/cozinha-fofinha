'use strict';
// Receitas do jogo. Para criar uma nova: escolha 3 ou 4 ingredientes de ARTE.ingredientes,
// um recipiente de ARTE.recipientes e um prato de ARTE.pratos (arte.js).
// A fala do pedido fica em vozes/pedido-<prato>.mp3 (gerada por vozes/gerar.py).

const NOMES = {
  morango: 'morango', banana: 'banana', maca: 'maçã', cenoura: 'cenoura', tomate: 'tomate', batata: 'batata',
  ovo: 'ovo', leite: 'leite', farinha: 'farinha', pao: 'pão', queijo: 'queijo', alface: 'alface',
  laranja: 'laranja', uva: 'uva', cogumelo: 'cogumelo', massa: 'massa',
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
  { nome: 'Festa na cozinha', pratos: RECEITAS.map(r => r.prato), clientes: 6, extras: 4 },
];

const CLIENTES = ['coelho', 'gato', 'urso'];
