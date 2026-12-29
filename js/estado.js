/* Estado: preferências, recordes, partida em andamento e o que muda a cada quadro. */
'use strict';

const $ = (id) => document.getElementById(id);

const calmo = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

// Onde o jogo está rodando: muda as instruções, os controles na tela e o tamanho da interface
const aparelho = (() => {
  const ua = navigator.userAgent || '';
  if (
    window.webOSSystem ||
    window.PalmSystem ||
    /web0s|webos|smart-?tv|tizen|netcast|hbbtv|googletv|bravia/i.test(ua)
  )
    return 'tv';
  const dedo = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  return dedo || /android|iphone|ipad|ipod|mobile/i.test(ua) ? 'celular' : 'pc';
})();
document.documentElement.setAttribute('data-aparelho', aparelho);

let lugarAtual = LUGARES[0]; // lugar em jogo

const quantas = (i) =>
  Math.max(Math.min(3, i + 1), Math.min(3, 1 + LUGARES.filter((l) => pref.feitos[l.id]).length));

let pref = { modo: 'noite', som: true, rec: {}, feitos: {}, lugar: 0, roupa: 'mar' };

// O progresso fica no próprio aparelho. Em janela anônima o navegador pode não deixar guardar
const podeGuardar = (() => {
  try {
    localStorage.setItem('kaldergard.teste', '1');
    localStorage.removeItem('kaldergard.teste');
    return true;
  } catch (e) {
    return false;
  }
})();

try {
  pref = Object.assign(pref, JSON.parse(localStorage.getItem('kaldergard.v1') || '{}'));
} catch (e) {}

if (!LUGARES[pref.lugar]) pref.lugar = 0;
if (!pref.rec) pref.rec = {};
if (!pref.feitos) pref.feitos = {};

const roupaAtual = () => ROUPAS.filter((q) => q.id === pref.roupa)[0] || ROUPAS[0];

// A partida em andamento fica guardada para continuar depois de fechar o app
function guardarPartida() {
  if (!mapa || !partida || (tela !== 'jogo' && tela !== 'pausa' && tela !== 'magia')) return;
  const reveladas = Object.keys(mapa.trava).filter((u) => mapa.trava[u].rev >= 1);
  try {
    localStorage.setItem(
      'kaldergard.partida',
      JSON.stringify({
        v: 1,
        lugar: pref.lugar,
        semente: mapa.sem,
        tamanho: [mapa.C, mapa.R],
        solido: mapa.solido.join(''),
        reveladas,
        partida: partida,
      })
    );
  } catch (e) {}
}

function lerPartida() {
  try {
    const g = JSON.parse(localStorage.getItem('kaldergard.partida'));
    return g && g.v === 1 && LUGARES[g.lugar] && g.partida ? g : null;
  } catch (e) {
    return null;
  }
}

function apagarPartida() {
  try {
    localStorage.removeItem('kaldergard.partida');
  } catch (e) {}
}

const salvar = () => {
  try {
    localStorage.setItem('kaldergard.v1', JSON.stringify(pref));
  } catch (e) {}
};

let tela = 'menu',
  mapa = null,
  partida = null,
  relog = 0,
  acende = 0,
  traco = 0;

let setas = aparelho === 'tv'; // já usou setas: os menus mostram o botão em foco
const FICHAS = ['ajuda', 'ajustes', 'creditos']; // telas de leitura, sem jogo rodando
let voltarPara = 'menu'; // de onde a ajuda e os ajustes foram abertos
let teclado = aparelho !== 'celular'; // o direcional da tela some quando há teclado ou controle remoto

const segurando = [];

let toque = -1,
  okT = 0,
  okFeito = false,
  okPreso = false,
  faiscas = [],
  viradas = [];

function jogador(modo, nMar) {
  const mar = [];
  for (let i = 0; i < 60 && mar.length < nMar; i++) {
    const x = Math.random() * mapa.C + 0.3,
      y = Math.random() * mapa.R + 0.3;
    if (Math.sqrt(x * x + y * y) > 5)
      mar.push({ x, y, vx: 0, vy: 0, st: 'vaga', ax: x, ay: y, t: 0, f: Math.random() * 6 });
  }
  return {
    modo,
    c: 0,
    r: 0,
    x: meio(0),
    y: meio(0),
    dir: 2,
    para: -1,
    p: 0,
    fila: -1,
    luz: modo === 'noite' ? 1 : 0,
    bat: 1,
    tempo: 0,
    passos: 0,
    trilha: [0],
    pisado: { 0: 1 },
    chaves: mapa.chaves.slice(),
    oleos: mapa.oleos.slice(),
    tatos: [],
    raio: modo === 'noite' ? 1.9 : 0,
    molhado: 0,
    sino: 0,
    eco: null,
    mar,
    viu: {},
    car: null,
    manchas: [],
    abalo: 0,
    folga: 0,
    est: [],
    esp: [0, 0, 0],
    giz: [],
    fio: null,
    vento: 20,
    cerca: 8,
  };
}
