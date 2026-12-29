/* Telas: avisos, falas da Fagulha, barra do topo e painéis. */
'use strict';

let tAviso = 0,
  tFala = 0;

function avisar(t, s, fala) {
  const a = $('aviso');
  a.textContent = t;
  a.className =
    'on' + (fala ? ' fala' : '') + (partida && partida.y * escala + oy > alturaTela * 0.55 ? ' alto' : '');
  tAviso = s || 2.4;
}

const FALAS = {
  forte: [
    'Acordei! Olha só isso tudo!',
    'Luz no máximo! Só não conta pras mariposas.',
    'Tô acesa, tô acesa!',
  ],
  fraca: ['Vou cochilar um pouquinho...', 'Zzz... me chama se precisar.'],
  apagada: ['Shhh. Ninguém me viu.', 'Tá escuro aqui dentro também, viu?'],
  agua: ['Água! Água não!', 'Tsss... isso foi maldade.'],
  gole: ['Tira ela daqui! Apaga, apaga!', 'Ela está me bebendo! Apaga a luz!'],
  fuga: ['Ela perdeu a gente.', 'Ufa. Foi embora.'],
  parou: ['Ele parou! Não gosta nem de mim cochilando.', 'Isso, fica aí paradinho.'],
  corre: ['Corre, lata velha! Corre!', 'Ha! Ele tem medo de mim!'],
  queda: ['Ai! Meu óleo! Ele derrubou a gente!', 'Eu avisei que tinha alguém aí!'],
  estatua: ['Aquela estátua não estava ali.', 'Eu juro que ela se mexeu.'],
  falsa: ['Ahá! Isso aí é parede.', 'Corredor de mentira. Nem tente.'],
  cerca: ['A cerca se fechou atrás da gente!', 'O jardim está mudando de lugar...'],
  vento: ['Brrr! O vento me apagou!', 'Me acende de novo, vai!'],
  pouco: ['Tô ficando com sono... de verdade.'],
  oleo: ['Hmm, óleo! Estava com fome.'],
  fim0: ['Eu descanso um pouco. Vai no tato, eu confio.'],
};

function falar(q, sempre) {
  if (!sempre && tFala > 0) return;
  const l = FALAS[q];
  tFala = 9;
  avisar(l[(Math.random() * l.length) | 0], 2.6, true);
}

const relogio = (s) => ((s / 60) | 0) + ':' + ('0' + ((s % 60) | 0)).slice(-2);

let hudAntes = '';

const escreve = (id, v) => {
  if ($(id).textContent !== v) $(id).textContent = v;
};

function hud() {
  const noite = partida.modo === 'noite',
    tot = mapa.chaves.length;
  const chave = [
    partida.luz,
    Math.ceil(partida.bat * 60),
    partida.chaves.length,
    partida.tempo | 0,
    partida.modo,
  ]
    .concat(partida.esp.map((e) => e > 0))
    .join();
  if (chave === hudAntes) return;
  hudAntes = chave;
  const o = $('oleo');
  escreve('nv', lugarAtual.nome);
  escreve('tmp', relogio(partida.tempo));
  escreve('luz', noite ? (partida.bat <= 0 ? 'Sem óleo' : LUZ[partida.luz].nome) : 'De folga');
  escreve('chn', tot - partida.chaves.length + '/' + tot);
  o.className = partida.bat < 0.2 ? 'baixa' : '';
  o.querySelector('div').hidden = !noite;
  o.querySelector('i').style.transform = 'scaleX(' + Math.max(0, partida.bat).toFixed(3) + ')';
  $('chv').hidden = !tot;
  $('icChave').style.display = lugarAtual.centro ? 'none' : '';
  $('icFlor').style.display = lugarAtual.centro ? '' : 'none';
  const n = quantas(pref.lugar),
    g = $('mag');
  if (g.childElementCount !== n)
    g.innerHTML = MAGIAS.slice(0, n)
      .map((q, i) => icone(i))
      .join('');
  for (let i = 0; i < n; i++) g.children[i].style.opacity = partida.esp[i] > 0 ? 0.22 : 1;
  $('ok').className = 'l' + partida.luz;
}

function mostrar(t) {
  tela = t;
  document.body.setAttribute('data-tela', t);
  ['menu', 'pausa', 'fim'].concat(FICHAS).forEach((i) => {
    $(i).hidden = i !== t;
  });
  $('hud').hidden = t !== 'jogo' && t !== 'pausa';
  $('pad').hidden = t !== 'jogo' || teclado;
  $('painel').hidden = t === 'jogo' && teclado;
  document.body.setAttribute('data-painel', $('painel').hidden ? 'nao' : 'sim');
  if (t === 'pausa') guardarPartida();
  $('painel').scrollTop = 0;
  okT = 0;
  $('magia').hidden = true;
  if (document.activeElement) document.activeElement.blur();
  if (t !== 'jogo') {
    segurando.length = 0;
    toque = -1;
    $('aviso').className = '';
    if (setas) principal().focus({ preventScroll: true });
  }
  ajustar();
}

function irMenu() {
  opcoes();
  mostrar('menu');
}

// Ajuda e ajustes abrem do menu ou da pausa, e voltam para onde estavam
function abrir(t) {
  if (tela === 'menu' || tela === 'pausa') voltarPara = tela;
  opcoes();
  if (t === 'ajuda') mostrarInstrucoes(teclado ? aparelho : 'celular');
  mostrar(t);
}

// Voltar no menu: a TV pergunta se quer sair (webOS 6 ou mais novo) ou mostra a tela inicial
function sairDoApp() {
  const tv = window.webOSSystem || window.PalmSystem;
  if (tv && tv.platformBack) tv.platformBack();
  else window.close();
}

function opcoes() {
  const i = pref.lugar,
    l = LUGARES[i],
    r = pref.rec[l.id + '-' + pref.modo],
    n = LUGARES.filter((q) => pref.feitos[q.id]).length;
  [].forEach.call($('jans').children, (b, k) => {
    b.setAttribute('aria-pressed', k === i);
    b.className = pref.feitos[LUGARES[k].id] ? 'feito' : '';
  });
  $('hist').textContent =
    n === 5
      ? 'Kaldergard está quente outra vez. Obrigada, acendedor. Assinado: Fagulha.'
      : 'A chama de Kaldergard sumiu e a fortaleza gelou. Só a Fagulha, na sua lanterna, ainda está acesa.';
  $('lugar').textContent = l.nome;
  $('det').textContent = 'Nível ' + (i + 1) + ', ' + l.dif + '. ' + l.det;
  $('rec').textContent = r ? 'Recorde ' + relogio(r) : '';
  $('mNoite').setAttribute('aria-pressed', pref.modo === 'noite');
  $('mDia').setAttribute('aria-pressed', pref.modo === 'dia');
  const g = lerPartida(); // há uma partida guardada: continuar vira o botão principal
  $('bContinuar').hidden = !g;
  $('bContinuar').className = g ? 'ir' : '';
  $('bContinuar').textContent = g ? 'Continuar: ' + LUGARES[g.lugar].nome : '';
  $('bJogar').className = g ? '' : 'ir';
  $('bJogar').textContent = g ? 'Começar outro labirinto' : 'Entrar';
  // ajustes
  $('bSom').textContent = pref.som ? 'Som ligado' : 'Som desligado';
  $('corNome').textContent = roupaAtual().nome;
  [].forEach.call($('cores').children, (b, k) =>
    b.setAttribute('aria-pressed', ROUPAS[k].id === roupaAtual().id)
  );
  $('bApagar').textContent = 'Apagar progresso';
  $('guardado').textContent = podeGuardar
    ? 'Seu progresso, a partida em andamento e estes ajustes ficam guardados neste aparelho.'
    : 'Este navegador não está deixando guardar o progresso. Costuma ser janela anônima.';
}

$('jans').innerHTML = LUGARES.map(
  (l, i) => '<button id="jan' + i + '" aria-label="' + l.nome + '">' + (i + 1) + '</button>'
).join('');

LUGARES.forEach((l, i) => {
  $('jan' + i).onclick = () => {
    pref.lugar = i;
    salvar();
    opcoes();
  };
});

$('mNoite').onclick = () => {
  pref.modo = 'noite';
  salvar();
  opcoes();
};

$('mDia').onclick = () => {
  pref.modo = 'dia';
  salvar();
  opcoes();
};

$('bJogar').onclick = $('bOutro').onclick = () => jogar();

$('bProx').onclick = () => {
  if (pref.lugar < 4) {
    pref.lugar++;
    salvar();
    jogar();
  } else irMenu();
};

$('bContinuar').onclick = () => retomarPartida();

$('bAjuda').onclick = $('pAjuda').onclick = () => abrir('ajuda');

$('bAjustes').onclick = $('pAjustes').onclick = () => abrir('ajustes');

$('bCreditos').onclick = () => {
  const tv = aparelho === 'tv';
  $('github').hidden = tv;
  $('qr').hidden = !tv;
  $('versao').textContent = 'versão ' + VERSAO;
  mostrar('creditos');
};

$('cVoltar').onclick = () => mostrar('ajustes');

$('bVoltar').onclick = $('bFechar').onclick = () => mostrar(voltarPara);

$('cores').innerHTML = ROUPAS.map(
  (q) =>
    '<button aria-label="' +
    q.nome +
    '"><i style="background:' +
    q.base +
    ';border-color:' +
    q.escura +
    '"></i></button>'
).join('');

[].forEach.call($('cores').children, (b, k) => {
  b.onclick = () => {
    pref.roupa = ROUPAS[k].id;
    salvar();
    opcoes();
  };
});

// Apagar pede confirmação: o segundo toque é que apaga
let confirmaApagar = 0;

$('bApagar').onclick = () => {
  if (Date.now() - confirmaApagar > 5000) {
    confirmaApagar = Date.now();
    $('bApagar').textContent = 'Aperte de novo para apagar tudo';
    return;
  }
  confirmaApagar = 0;
  pref.rec = {};
  pref.feitos = {};
  pref.lugar = 0;
  apagarPartida();
  salvar();
  voltarPara = 'menu';
  opcoes();
  $('bApagar').textContent = 'Progresso apagado';
};

$('bPausa').onclick = () => {
  if (tela === 'magia') fecharMagia(-1);
  mostrar('pausa');
};

$('bCont').onclick = () => mostrar('jogo');

$('bRec').onclick = () => jogar(mapa.sem, [mapa.C, mapa.R]);

$('bSom').onclick = () => {
  pref.som = !pref.som;
  salvar();
  opcoes();
};

$('bSair').onclick = $('bMenu').onclick = irMenu;
