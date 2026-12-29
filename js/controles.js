/* Controles: teclado, controle remoto e toque. */
'use strict';

const TECLAS = { 38: 0, 39: 1, 40: 2, 37: 3, 87: 0, 68: 1, 83: 2, 65: 3 };

const okDesce = () => {
  if (tela === 'jogo' && !okT) {
    okT = 0.0001;
    okFeito = false;
    okPreso = true;
  }
};

const okSobe = () => {
  if (okT && !okFeito) trocarLuz();
  okT = 0;
};

const principal = () =>
  $(tela).querySelector('.ir') ||
  $(tela).querySelector('[aria-pressed="true"]') ||
  $(tela).querySelector('button');

function focar(d) {
  // anda entre os botões com as setas, como numa TV
  const bs = [].filter.call($(tela).querySelectorAll('button, a'), (b) => b.offsetParent),
    at = document.activeElement;
  if (bs.indexOf(at) < 0) {
    principal().focus();
    return;
  }
  const a = at.getBoundingClientRect(),
    ax = a.left + a.width / 2,
    ay = a.top + a.height / 2;
  let alvo = null,
    nota = 1e9;
  bs.forEach((b) => {
    if (b === at) return;
    const q = b.getBoundingClientRect(),
      x = q.left + q.width / 2 - ax,
      y = q.top + q.height / 2 - ay;
    const frente = x * DX[d] + y * DY[d],
      lado = Math.abs(x * DY[d]) + Math.abs(y * DX[d]);
    if (frente < 8 || (DX[d] && lado > a.height / 2)) return;
    const n = frente + lado * 0.4;
    if (n < nota) {
      nota = n;
      alvo = b;
    }
  });
  // na vertical, rola antes de pular para um botão que ainda está fora da vista
  const p = $('painel'),
    v = p.getBoundingClientRect(),
    r = alvo && alvo.getBoundingClientRect(),
    longe =
      r && tela !== 'magia' && (d === 2 ? r.bottom > v.bottom + 2 : d === 0 ? r.top < v.top - 2 : false);
  if (alvo && !longe) alvo.focus();
  else if (DY[d]) p.scrollTop += DY[d] * p.clientHeight * 0.4;
}

addEventListener('keydown', (e) => {
  const k = e.keyCode,
    d = TECLAS[k];
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (okPreso && tela === 'magia' && (k === 13 || k === 32)) {
    e.preventDefault();
    return;
  } // o mesmo OK que abriu a escolha não confirma nada
  if (d !== undefined || k === 13) {
    setas = true;
    if (!teclado) {
      teclado = true;
      if (tela === 'jogo') mostrar('jogo');
    }
  }
  if (k === 461 || k === 27 || k === 8 || k === 80) {
    // 461 é o botão Voltar da LG
    if (tela === 'magia') {
      e.preventDefault();
      fecharMagia(-1);
    } else if (tela === 'jogo') {
      e.preventDefault();
      mostrar('pausa');
    } else if (tela === 'pausa') {
      e.preventDefault();
      mostrar('jogo');
    } else if (FICHAS.indexOf(tela) >= 0) {
      e.preventDefault();
      mostrar(tela === 'creditos' ? 'ajustes' : voltarPara);
    } else if (tela === 'fim') {
      e.preventDefault();
      irMenu();
    } else if (tela === 'menu' && k === 461) {
      e.preventDefault();
      sairDoApp();
    }
    return;
  }
  if (tela !== 'jogo') {
    if (d !== undefined) {
      e.preventDefault();
      focar(d);
    } else if (k === 13 && !e.repeat && !/^(A|BUTTON)$/.test(document.activeElement.tagName)) {
      e.preventDefault();
      principal().click();
    }
    return;
  }
  if (d !== undefined) {
    e.preventDefault();
    if (!e.repeat) {
      partida.fila = d;
      ultimaBatida = -1;
    }
    if (segurando.indexOf(d) < 0) segurando.push(d);
  } else if (k === 13 || k === 32) {
    e.preventDefault();
    if (!e.repeat) okDesce();
  }
});

addEventListener('keyup', (e) => {
  const i = segurando.indexOf(TECLAS[e.keyCode]);
  if (i >= 0) segurando.splice(i, 1);
  if (e.keyCode === 13 || e.keyCode === 32) {
    if (okPreso) e.preventDefault();
    okPreso = false;
    okSobe();
  }
});

addEventListener('blur', () => {
  segurando.length = 0;
  toque = -1;
  okT = 0;
});

addEventListener('pagehide', guardarPartida);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) guardarPartida();
  if (document.hidden && (tela === 'jogo' || tela === 'magia')) mostrar('pausa');
});

// Dedo na tela, ou o ponteiro do Magic Remote na TV: mostra o direcional
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!teclado || (e.pointerType !== 'touch' && aparelho !== 'tv')) return;
    teclado = setas = false;
    if (tela === 'jogo') mostrar('jogo');
  },
  true
);

function apontar(d) {
  // direção vinda do toque
  if (d !== toque && d >= 0) {
    partida.fila = d;
    ultimaBatida = -1;
  }
  toque = d;
  for (let i = 0; i < 4; i++) $('d' + i).className = i === d ? 'on' : '';
}

const rumo = (x, y) => (Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0);

const anel = $('anel');

let noAnel = false,
  noOk = false;

const lerAnel = (e) => {
  const q = anel.getBoundingClientRect(),
    x = e.clientX - q.left - q.width / 2,
    y = e.clientY - q.top - q.height / 2;
  return Math.sqrt(x * x + y * y) < q.width * 0.21 ? -1 : rumo(x, y);
};

anel.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  try {
    anel.setPointerCapture(e.pointerId);
  } catch (x) {}
  if (tela === 'magia') return fecharMagia(-1);
  const d = lerAnel(e);
  if (d < 0) {
    noOk = true;
    okDesce();
  } else {
    noAnel = true;
    apontar(d);
  }
});

anel.addEventListener('pointermove', (e) => {
  if (noAnel) {
    const d = lerAnel(e);
    if (d >= 0) apontar(d);
  }
});

anel.addEventListener('pointerup', () => {
  okPreso = false;
  if (noOk) okSobe();
  noOk = noAnel = false;
  apontar(-1);
});

anel.addEventListener('pointercancel', () => {
  okT = 0;
  noOk = noAnel = false;
  apontar(-1);
});

let arr = null;

const palco = $('palco');

palco.addEventListener('pointerdown', (e) => {
  if (tela !== 'jogo') return;
  arr = { x: e.clientX, y: e.clientY, andou: false };
  okDesce();
  try {
    palco.setPointerCapture(e.pointerId);
  } catch (x) {}
});

palco.addEventListener('pointermove', (e) => {
  if (!arr || tela !== 'jogo') return;
  const x = e.clientX - arr.x,
    y = e.clientY - arr.y;
  if (x * x + y * y > 400) {
    arr.andou = true;
    okT = 0;
    apontar(rumo(x, y));
    const k = 1 - 20 / Math.sqrt(x * x + y * y);
    arr.x += x * k;
    arr.y += y * k;
  }
});

palco.addEventListener('pointerup', () => {
  okPreso = false;
  if (arr && !arr.andou) okSobe();
  arr = null;
  apontar(-1);
});

palco.addEventListener('pointercancel', () => {
  arr = null;
  okT = 0;
  apontar(-1);
});

document.addEventListener('contextmenu', (e) => e.preventDefault());
