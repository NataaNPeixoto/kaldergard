/* Instruções: como jogar em cada aparelho e o que existe em cada lugar. */
'use strict';

const INSTRUCOES = {
  pc: {
    nome: 'PC',
    dica: 'Enter troca a luz. Segure Enter para usar magia.',
    lista: [
      ['Andar', 'Setas do teclado ou W, A, S, D.'],
      ['Trocar a luz', 'Enter ou barra de espaço.'],
      ['Usar magia', 'Segure Enter ou espaço. Com mais de uma, escolha com as setas.'],
      ['Pausar', 'Esc ou P.'],
    ],
  },
  celular: {
    nome: 'Celular',
    dica: 'Toque na Fagulha para trocar a luz. Segure para usar magia.',
    lista: [
      ['Andar', 'Segure as setas da tela, ou arraste o dedo no labirinto.'],
      ['Trocar a luz', 'Toque na Fagulha, no meio das setas.'],
      ['Usar magia', 'Segure o dedo na Fagulha e escolha.'],
      ['Pausar', 'Botão no canto de cima. Funciona em pé ou deitado.'],
    ],
  },
  tv: {
    nome: 'TV',
    dica: 'OK troca a luz. Segure OK para usar magia.',
    lista: [
      ['Andar', 'Setas do controle remoto.'],
      ['Trocar a luz', 'Botão OK.'],
      ['Usar magia', 'Segure o OK. Com mais de uma, escolha com as setas.'],
      ['Pausar', 'Botão Voltar. No menu, ele sai do jogo.'],
      [
        'Magic Remote',
        'Com o ponteiro, aparece um direcional na tela. Aperte uma seta para voltar aos botões.',
      ],
    ],
  },
};

const GUIA = [
  [
    'A Fagulha',
    'Fraca, cochila e gasta pouco. Forte, ilumina longe e gasta 3 vezes mais. Apagada, não gasta nada.',
  ],
  [
    'Magias',
    'O giz risca uma seta que brilha. O sino mostra as paredes e espanta mariposas, mas chama o Carcereiro. O fio de luz aponta o caminho.',
  ],
  ['Vaga-lumes', 'Rondam o que você precisa achar. No escuro você os vê melhor.'],
  ['Mariposas de sombra', 'Vêm atrás da luz forte e bebem seu óleo. Apague para elas te perderem.'],
  ['Estátuas', 'Só andam quando você não olha. Se uma tapar o caminho, apague a luz.'],
  ['Carcereiro', 'Fareja seu óleo no escuro e derruba a lanterna. A luz fraca o congela, a forte o espanta.'],
  ['Goteiras', 'Uma gota enfraquece a Fagulha. Passe entre uma e outra.'],
  ['Corredores falsos', 'Parecem abertos, mas são parede. A luz forte mostra a verdade.'],
  ['Jardim vivo', 'As cercas se fecham atrás de você, e o vento apaga a lanterna. Sempre sobra um caminho.'],
];

const listar = (l) => l.map((q) => '<dt>' + q[0] + '</dt><dd>' + q[1] + '</dd>').join('');

function mostrarInstrucoes(qual) {
  Object.keys(INSTRUCOES).forEach((k) => $('aba-' + k).setAttribute('aria-pressed', k === qual));
  $('comandos').innerHTML = listar(INSTRUCOES[qual].lista);
}

$('guia').innerHTML = listar(GUIA);
Object.keys(INSTRUCOES).forEach((k) => {
  $('aba-' + k).onclick = () => mostrarInstrucoes(k);
});
