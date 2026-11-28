'use strict';
// Receitas do jogo. Para criar uma nova: escolha 3 ingredientes de ARTE.ingredientes,
// um recipiente de ARTE.recipientes e um prato de ARTE.pratos (arte.js).
// A fala do pedido fica em vozes/pedido-<prato>.mp3 (gerada por vozes/gerar.py).

const NOMES = {
  morango: 'morango', banana: 'banana', maca: 'maçã', cenoura: 'cenoura', tomate: 'tomate', batata: 'batata',
  ovo: 'ovo', leite: 'leite', farinha: 'farinha', pao: 'pão', queijo: 'queijo', alface: 'alface',
};

const RECEITAS = [
  { titulo: 'Salada de frutas', recipiente: 'tigela', ingredientes: ['morango', 'banana', 'maca'], prato: 'salada', quente: false },
  { titulo: 'Sopinha', recipiente: 'panela', ingredientes: ['cenoura', 'tomate', 'batata'], prato: 'sopa', quente: true },
  { titulo: 'Panquecas', recipiente: 'frigideira', ingredientes: ['ovo', 'leite', 'farinha'], prato: 'panqueca', quente: true },
  { titulo: 'Sanduíche', recipiente: 'tabua', ingredientes: ['pao', 'queijo', 'alface'], prato: 'sanduiche', quente: false },
];

const CLIENTES = ['coelho', 'gato', 'urso'];
