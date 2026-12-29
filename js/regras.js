/* Regras do jogo: lugares, magias e dificuldade. Comece por aqui para ajustar qualquer número. */
'use strict';

const VERSAO = '1.3.1';

// casas: tamanho | bat: segundos de luz fraca | lacos: chance de abrir becos | gotas: goteiras por casa
// estatuas, falsas: quantidade | cercas: o labirinto muda | vento: rajadas apagam a luz | centro: a saída fica no meio
const LUGARES = [
  {
    id: 'ala',
    nome: 'Ala dos aprendizes',
    dif: 'fácil',
    casas: 60,
    chaves: 0,
    oleos: 1,
    bat: 90,
    lacos: 0.1,
    gotas: 0,
    mariposas: 1,
    det: 'Corredores curtos e vitrais. Bom para aprender a usar a luz.',
    fim: 'Os vitrais se acenderam',
    dica: 'Ache a porta.',
  },
  {
    id: 'galeria',
    nome: 'Galeria das estátuas',
    dif: 'médio',
    casas: 112,
    chaves: 1,
    oleos: 2,
    bat: 85,
    lacos: 0.14,
    gotas: 0,
    mariposas: 2,
    estatuas: 6,
    det: 'As estátuas só andam quando você não está olhando.',
    fim: 'O salão se acendeu',
    dica: 'Ache a chave, depois a porta. Fique de olho nas estátuas.',
  },
  {
    id: 'masmorras',
    nome: 'Masmorras',
    dif: 'difícil',
    casas: 187,
    chaves: 1,
    oleos: 3,
    bat: 80,
    lacos: 0.14,
    gotas: 0.06,
    mariposas: 3,
    carcereiro: true,
    det: 'O Carcereiro fareja quem apaga a luz.',
    fim: 'As tochas se acenderam',
    dica: 'Ache a chave, depois a porta. Escute as correntes.',
  },
  {
    id: 'cripta',
    nome: 'Cripta',
    dif: 'extremo',
    casas: 252,
    chaves: 2,
    oleos: 4,
    bat: 75,
    lacos: 0.16,
    gotas: 0.02,
    mariposas: 4,
    falsas: 22,
    carcereiro: true,
    det: 'Há passagens que não existem. Só a luz forte mostra quais.',
    fim: 'As velas se acenderam',
    dica: 'São 2 chaves. Desconfie dos corredores com névoa.',
  },
  {
    id: 'jardim',
    nome: 'Jardim vivo',
    dif: 'pesadelo',
    casas: 330,
    chaves: 2,
    oleos: 5,
    bat: 75,
    lacos: 0.2,
    gotas: 0,
    mariposas: 4,
    cercas: true,
    vento: true,
    centro: true,
    det: 'As cercas se fecham atrás de você. A chama está no centro.',
    fim: 'A chama voltou',
    dica: 'Leve 2 flores de luz até a chama, no centro do jardim.',
  },
];

const MAGIAS = [
  // segurar OK; cada lugar libera uma nova, até ter as três
  {
    nome: 'Giz encantado',
    det: 'Risca uma seta que brilha no escuro',
    espera: 3,
    ic: '<path d="M5 19L15.500 8.500l3 3L8 22H5z" fill="#eef7f2"/><path d="M17 1.500l1.200 3.300 3.300 1.200-3.300 1.200L17 10.500l-1.200-3.300L12.500 6l3.300-1.200z" fill="#8ff0d8"/>',
  },
  {
    nome: 'Sino',
    det: 'O eco mostra as paredes em volta',
    espera: 18,
    ic: '<path fill="#a9e3ff" d="M12 2.500c1 0 1.700.7 1.700 1.600 2.900.8 4.300 3.200 4.300 6.400 0 3.600.8 5 2.500 6.500h-17C5.200 15.500 6 14.100 6 10.500c0-3.200 1.400-5.600 4.300-6.400 0-.9.7-1.600 1.700-1.600z"/><circle cx="12" cy="19.600" r="2" fill="#a9e3ff"/>',
  },
  {
    nome: 'Fio de luz',
    det: 'Aponta o caminho por alguns segundos',
    espera: 40,
    ic: '<path d="M3 18c4 3 6-3 4-6s1-8 5-5-1 9 3 9 5-6 3-10" fill="none" stroke="#ffcf66" stroke-width="2.600" stroke-linecap="round"/><circle cx="18" cy="5" r="2.600" fill="#fff0ad"/>',
  },
];

const LUZ = [
  { nome: 'Apagada', raio: 0, gasto: 0 },
  { nome: 'Fraca', raio: 1.9, gasto: 1 },
  { nome: 'Forte', raio: 4, gasto: 3 },
];

const RECARGA = 0.4,
  VEL = 5.2;

const GOLE = 0.03; // óleo que cada mariposa bebe por segundo

const CARC = { faro: 14, ronda: 1.3, caca: 2.7, derrama: 0.15 }; // casas que ele fareja, velocidades e óleo que derrama

const SINO = { raio: 6, dura: 2.6 },
  FIO = { dura: 6, alcance: 16 };

const DX = [0, 1, 0, -1],
  DY = [-1, 0, 1, 0];

const PAREDE = 0.32,
  FRENTE = 0.27,
  MARGEM = 0.5; // topo da parede, frente da parede e margem, em casas

// Cores da roupa do aprendiz, escolhidas na tela de ajustes
const ROUPAS = [
  {
    id: 'mar',
    nome: 'Verde-mar',
    base: '#2a9d8a',
    escura: '#176058',
    clara: '#55c4b0',
    sombra: '#123f3b',
    barra: '#e9dcc0',
  },
  {
    id: 'carmim',
    nome: 'Carmim',
    base: '#c23b3b',
    escura: '#7d2026',
    clara: '#e46a5e',
    sombra: '#4d1418',
    barra: '#f0dcc0',
  },
  {
    id: 'azul',
    nome: 'Azul-real',
    base: '#3c6fc0',
    escura: '#234583',
    clara: '#6f9fe4',
    sombra: '#182f5a',
    barra: '#e6e0cc',
  },
  {
    id: 'roxo',
    nome: 'Roxo',
    base: '#7f52b8',
    escura: '#4e2f7a',
    clara: '#a97fdc',
    sombra: '#341f54',
    barra: '#eadcc8',
  },
  {
    id: 'mostarda',
    nome: 'Mostarda',
    base: '#d9a02c',
    escura: '#946514',
    clara: '#f2c65e',
    sombra: '#5c3e0c',
    barra: '#fff1d0',
  },
  {
    id: 'rosa',
    nome: 'Rosa',
    base: '#d9668f',
    escura: '#943a5c',
    clara: '#f197b4',
    sombra: '#5f2239',
    barra: '#fbe6dc',
  },
  {
    id: 'neve',
    nome: 'Neve',
    base: '#dfe6e4',
    escura: '#9aa9a8',
    clara: '#ffffff',
    sombra: '#6b7a7a',
    barra: '#3a6f8f',
  },
  {
    id: 'carvao',
    nome: 'Carvão',
    base: '#4a5560',
    escura: '#2b333b',
    clara: '#74818e',
    sombra: '#1b2127',
    barra: '#e8a24a',
  },
];
