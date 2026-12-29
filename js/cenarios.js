/* Cenários: pinta cada lugar do castelo e os objetos do chão. */
'use strict';

const cv = $('cv'),
  ctx = cv.getContext('2d', { alpha: false }),
  arte = document.createElement('canvas'),
  linhas = document.createElement('canvas');

let escala = 1,
  ox = 0,
  oy = 0,
  larguraTela = 1,
  alturaTela = 1,
  camx = null,
  camy = 0,
  pintado = '',
  tochas = [],
  janelas = [];

/* Pontos desenhados para cada ponto da tela. A TV tem tela grande e chip fraco: o cenário é
   desenhado com 1280 de largura e ampliado (textos e botões continuam na resolução cheia).
   Se mesmo assim faltar velocidade, medirRitmo() baixa mais um degrau, em qualquer aparelho */
const DEGRAUS = [1, 0.75, 0.6];
let degrau = aparelho === 'tv' ? Math.min(2, pref.degrau | 0) : 0,
  somaRitmo = 0,
  nRitmo = 0;

function nitidez(largura) {
  const d = Math.min(window.devicePixelRatio || 1, 2);
  return (aparelho === 'tv' ? Math.min(d, 1280 / Math.max(1280, largura)) : d) * DEGRAUS[degrau];
}

function medirRitmo(ms) {
  if (tela !== 'jogo' || ms > 250) return (somaRitmo = nRitmo = 0);
  somaRitmo += ms;
  if (++nRitmo < 60) return;
  const media = somaRitmo / nRitmo;
  somaRitmo = nRitmo = 0;
  if (media < 27 || degrau === 2) return; // menos de 37 quadros por segundo
  degrau++;
  if (aparelho === 'tv') {
    pref.degrau = degrau;
    salvar();
  }
  ajustar();
}

function ajustar() {
  area.chave = '';
  const q = $('palco').getBoundingClientRect(),
    dpr = nitidez(q.width);
  larguraTela = Math.max(1, Math.round(q.width * dpr));
  alturaTela = Math.max(1, Math.round(q.height * dpr));
  if (cv.width !== larguraTela || cv.height !== alturaTela) {
    cv.width = larguraTela;
    cv.height = alturaTela;
  }
  if (!mapa || tela === 'menu' || FICHAS.indexOf(tela) >= 0) return;
  const cabe = Math.min(larguraTela / (mapa.larg + 0.5), alturaTela / (mapa.alt + 0.5)); // tudo na tela, ou perto com a câmera seguindo
  // número redondo: o cenário é copiado ponto a ponto, sem recalcular a imagem a cada quadro
  escala = Math.max(4, Math.floor(tela === 'fim' ? cabe : Math.max(cabe, (teclado ? 40 : 56) * dpr)));
  const id = [lugarAtual.id, mapa.sem, mapa.C, mapa.R, escala.toFixed(2)].join();
  if (id !== pintado) {
    pintado = id;
    pintarArte();
  }
  camx = null;
}

function camera(dt) {
  const eixo = (pos, tam, v) => {
    const t = tam * escala,
      f = 0.25 * escala;
    return t + 2 * f <= v ? (t - v) / 2 : Math.max(-f, Math.min(t - v + f, pos * escala - v / 2));
  };
  const ax = eixo(partida.x, mapa.larg, larguraTela),
    ay = eixo(partida.y, mapa.alt, alturaTela);
  if (camx === null) {
    camx = ax;
    camy = ay;
  } else {
    const k = Math.min(1, dt * 7);
    camx += (ax - camx) * k;
    camy += (ay - camy) * k;
  }
  ox = -camx;
  oy = -camy;
  if (partida.abalo > 0) {
    partida.abalo -= dt;
    ox += Math.sin(relog * 70) * partida.abalo * escala * 0.12;
    oy += Math.cos(relog * 61) * partida.abalo * escala * 0.09;
  }
  const m = MARGEM * escala; // o canto da imagem do cenário cai sempre em ponto inteiro
  ox = Math.round(ox - m) + m;
  oy = Math.round(oy - m) + m;
}

function bola(g, x, y, r) {
  g.beginPath();
  g.arc(x, y, Math.max(0, r), 0, 7);
  g.fill();
}

const oval = (x, y, a, b, g) => {
  g = g || ctx;
  g.beginPath();
  g.ellipse(x, y, a, b, 0, 0, 7);
  g.fill();
};

const TEMAS = {
  ala: {
    fora: '#1b1715',
    junta: '#5c4d3b',
    lajes: ['#97876b', '#a08f72', '#8c7d64', '#a69678'],
    tij: ['#b9aa8a', '#ad9e80', '#c2b595', '#a59778'],
    arg: '#6f614b',
    topoB: '#352d27',
    topo: ['#463c34', '#41372f', '#4d433a'],
    lado: '#80715d',
    cima: '#5f5347',
    labio: '#e6d9b6',
    musgo: 0,
  },
  galeria: {
    fora: '#151a1c',
    xadrez: ['#b4bab0', '#c0c5ba', '#667572', '#5c6a68'],
    tij: ['#c7c4b2', '#bcb9a8', '#d0cdbb', '#b4b2a1'],
    arg: '#85847a',
    topoB: '#2b3236',
    topo: ['#3b4449', '#364045', '#424c51'],
    lado: '#7c8783',
    cima: '#566064',
    labio: '#ece8d4',
    musgo: 0,
  },
  masmorras: {
    fora: '#171d1f',
    junta: '#3c403d',
    lajes: ['#686b64', '#70726a', '#62655f', '#777970', '#6b6c62'],
    tij: ['#98968a', '#8b8a7f', '#a19e90', '#7f8078', '#918d7e'],
    arg: '#4c4f49',
    topoB: '#2e3638',
    topo: ['#3a4345', '#343d3f', '#404a4b', '#384042'],
    lado: '#69726e',
    cima: '#505a58',
    labio: '#c3c0ac',
    musgo: 0.34,
  },
  cripta: {
    fora: '#0f1218',
    junta: '#262a33',
    lajes: ['#4d5260', '#474c59', '#545a68', '#434854'],
    tij: ['#767a86', '#6c707c', '#80848f', '#666a76'],
    arg: '#363a45',
    topoB: '#1f232c',
    topo: ['#2b303a', '#272b35', '#313641'],
    lado: '#535a68',
    cima: '#3d4350',
    labio: '#a3a9b3',
    musgo: 0.12,
  },
};

let paredeEm = null;

function pintarArte() {
  arte.width = Math.ceil((mapa.larg + 2 * MARGEM) * escala);
  arte.height = Math.ceil((mapa.alt + 2 * MARGEM) * escala);
  const g = arte.getContext('2d', { alpha: false }),
    rnd = sorteio(mapa.sem + 9),
    um = (l) => l[(rnd() * l.length) | 0],
    C = mapa.C,
    R = mapa.R;
  const S = (paredeEm = (i, j) =>
    i < 0 || j < 0 || i >= mapa.GW || j >= mapa.GH || mapa.solido[j * mapa.GW + i] === 1);
  tochas = [];
  janelas = [];
  viradas = [];
  g.scale(escala, escala);
  g.translate(MARGEM, MARGEM);
  if (lugarAtual.id === 'jardim') {
    g.fillStyle = '#10261a';
    g.fillRect(-MARGEM, -MARGEM, mapa.larg + 2 * MARGEM, mapa.alt + 2 * MARGEM);
    pintarJardim(g, 0, mapa.GW - 1, 0, mapa.GH - 1);
    pintarContorno();
    return;
  }
  const T = TEMAS[lugarAtual.id];
  g.fillStyle = T.fora;
  g.fillRect(-MARGEM, -MARGEM, mapa.larg + 2 * MARGEM, mapa.alt + 2 * MARGEM);
  g.save();
  g.beginPath();
  g.rect(0, 0, mapa.larg, mapa.alt);
  g.clip();
  if (T.xadrez) {
    // mármore em xadrez
    for (let y = 0, b = 0; y < mapa.alt; y += 0.5, b++)
      for (let x = 0, a = 0; x < mapa.larg; x += 0.5, a++) {
        const e = (a + b) & 1 ? 2 : 0;
        g.fillStyle = T.xadrez[e + ((rnd() * 2) | 0)];
        g.fillRect(x, y, 0.5, 0.5);
        g.strokeStyle = e ? 'rgba(190,205,200,.2)' : 'rgba(110,120,112,.35)';
        g.lineWidth = 0.012;
        if (rnd() < 0.5) {
          const q = x + rnd() * 0.4,
            z = y + rnd() * 0.3;
          g.beginPath();
          g.moveTo(q, z);
          g.quadraticCurveTo(q + 0.1, z + 0.02, q + 0.06 + rnd() * 0.1, z + 0.2);
          g.stroke();
        }
        g.fillStyle = 'rgba(20,28,28,.35)';
        g.fillRect(x, y, 0.5, 0.01);
        g.fillRect(x, y, 0.01, 0.5);
      }
  } else {
    g.fillStyle = T.junta;
    g.fillRect(0, 0, mapa.larg, mapa.alt);
    for (let y = 0; y < mapa.alt; y += 0.46)
      for (let x = -rnd() * 0.4; x < mapa.larg;) {
        const w = 0.38 + rnd() * 0.36;
        g.fillStyle = um(T.lajes);
        g.fillRect(x + 0.012, y + 0.012, w - 0.024, 0.436);
        g.fillStyle = 'rgba(235,232,205,.13)';
        g.fillRect(x + 0.012, y + 0.012, w - 0.024, 0.02);
        g.fillRect(x + 0.012, y + 0.012, 0.018, 0.436);
        g.fillStyle = 'rgba(0,0,0,.14)';
        g.fillRect(x + 0.012, y + 0.425, w - 0.024, 0.024);
        if (rnd() < (lugarAtual.id === 'ala' ? 0.04 : 0.13)) {
          g.strokeStyle = 'rgba(20,22,22,.6)';
          g.lineWidth = 0.014;
          g.beginPath();
          let a = x + w * 0.3,
            b = y + 0.04;
          g.moveTo(a, b);
          for (let k = 0; k < 4; k++) {
            a += (rnd() - 0.35) * 0.1;
            b += 0.09;
            g.lineTo(a, b);
          }
          g.stroke();
        }
        x += w;
      }
  }
  for (let i = C * R * 5; i--;) {
    g.fillStyle = um(['rgba(30,32,30,.4)', 'rgba(210,208,186,.22)']);
    bola(g, rnd() * mapa.larg, rnd() * mapa.alt, 0.008 + rnd() * 0.014);
  }
  if (lugarAtual.id === 'ala') {
    // tapete que acompanha os corredores
    [
      ['#e0cd99', 0.2, 0],
      ['#275a72', 0.165, 0],
      ['#3a7690', 0.06, 1],
    ].forEach((f) => {
      g.fillStyle = f[0];
      for (let a = 0; a < C * R; a++) {
        const c = a % C,
          r = (a / C) | 0,
          x = meio(c),
          y = meio(r) + 0.13,
          w = f[1];
        if (f[2]) {
          g.save();
          g.translate(x, y);
          g.rotate(0.785);
          g.fillRect(-w, -w, 2 * w, 2 * w);
          g.fillStyle = '#e0cd99';
          g.fillRect(-w * 0.4, -w * 0.4, w * 0.8, w * 0.8);
          g.restore();
          g.fillStyle = f[0];
          continue;
        }
        g.fillRect(x - w, y - w, 2 * w, 2 * w);
        if (mapa.livre(c, r, 1)) g.fillRect(x, y - w, 1, 2 * w);
        if (mapa.livre(c, r, 2)) g.fillRect(x - w, y, 2 * w, 1);
      }
    });
  }
  g.restore();
  // miudezas do chão, só em casas vazias
  const ocupado = {};
  [0, mapa.fim]
    .concat(
      mapa.chaves,
      mapa.oleos,
      mapa.gotas.map((q) => q.a)
    )
    .forEach((a) => {
      ocupado[a] = 1;
    });
  for (let a = 0; a < C * R; a++) {
    const x = meio(a % C),
      y = meio((a / C) | 0),
      lado = rnd() < 0.5 ? -1 : 1;
    if (rnd() < T.musgo) {
      const n = 7 + rnd() * 9;
      g.fillStyle = um(['rgba(96,122,48,.5)', 'rgba(80,106,46,.55)']);
      for (let k = 0; k < n; k++)
        bola(g, x + lado * 0.28 + (rnd() - 0.5) * 0.26, y + 0.22 + (rnd() - 0.5) * 0.2, 0.02 + rnd() * 0.035);
    }
    const s = rnd();
    if (ocupado[a]) continue;
    const lx = x + lado * 0.22,
      ly = y + 0.2;
    if (lugarAtual.id === 'ala') {
      if (s < 0.1) {
        for (let k = 0; k < 3; k++) {
          g.fillStyle = um(['#8c3f35', '#2f6d63', '#c08a35', '#4a5a86']);
          g.fillRect(lx - 0.09 + k * 0.012 * lado, ly - k * 0.045, 0.18, 0.042);
          g.fillStyle = '#efe3c6';
          g.fillRect(lx - 0.075, ly + 0.012 - k * 0.045, 0.15, 0.012);
        }
      } // livros
      else if (s < 0.15) {
        g.fillStyle = '#efe3c6';
        g.fillRect(lx - 0.08, ly - 0.03, 0.16, 0.1);
        g.fillStyle = '#8a7a58';
        [0, 1, 2].forEach((k) => g.fillRect(lx - 0.06, ly - 0.01 + k * 0.025, 0.11, 0.008));
        g.fillStyle = '#cbb98c';
        g.fillRect(lx - 0.1, ly - 0.04, 0.025, 0.12);
        g.fillRect(lx + 0.075, ly - 0.04, 0.025, 0.12);
      } // pergaminho
    } else if (lugarAtual.id === 'galeria') {
      if (s < 0.09) {
        g.fillStyle = 'rgba(20,28,28,.4)';
        oval(lx + 0.02, ly + 0.06, 0.12, 0.04, g);
        g.fillStyle = '#275a72';
        g.beginPath();
        g.moveTo(lx - 0.05, ly - 0.16);
        g.lineTo(lx + 0.05, ly - 0.16);
        g.quadraticCurveTo(lx + 0.13, ly - 0.06, lx + 0.045, ly + 0.06);
        g.lineTo(lx - 0.045, ly + 0.06);
        g.quadraticCurveTo(lx - 0.13, ly - 0.06, lx - 0.05, ly - 0.16);
        g.fill();
        g.fillStyle = '#e0cd99';
        g.fillRect(lx - 0.085, ly - 0.07, 0.17, 0.02);
        g.fillRect(lx - 0.06, ly - 0.18, 0.12, 0.025);
      } // vaso
      else if (s < 0.16) {
        g.fillStyle = '#a7ada3';
        for (let k = 0; k < 6; k++) {
          const q = lx + (rnd() - 0.5) * 0.26,
            z = ly + (rnd() - 0.5) * 0.14,
            w = 0.02 + rnd() * 0.04;
          g.fillRect(q, z, w * 1.5, w);
        }
      } // lascas de mármore: algo andou por aqui
    } else if (lugarAtual.id === 'cripta') {
      if (s < 0.1) {
        g.fillStyle = '#2d313b';
        g.fillRect(x - 0.2, y - 0.02, 0.4, 0.24);
        g.fillStyle = '#6b707c';
        g.fillRect(x - 0.18, y, 0.36, 0.2);
        g.strokeStyle = '#3a3f4a';
        g.lineWidth = 0.018;
        g.beginPath();
        g.moveTo(x - 0.06, y + 0.06);
        g.lineTo(x + 0.1, y + 0.06);
        g.moveTo(x - 0.06, y + 0.11);
        g.lineTo(x + 0.07, y + 0.11);
        g.stroke();
        bola(g, x - 0.115, y + 0.085, 0.032);
      } // lápide no piso
      else if (s < 0.2) {
        [
          [0, 0, 0.05],
          [-0.08, 0.04, 0.035],
          [0.07, 0.05, 0.03],
        ].forEach((k) => {
          g.fillStyle = '#d7e8dc';
          g.fillRect(lx + k[0] - 0.01, ly + k[1] - 0.03, 0.02, 0.05);
          g.fillStyle = 'rgba(110,235,200,.18)';
          bola(g, lx + k[0], ly + k[1] - 0.04, k[2] * 2.4);
          g.fillStyle = '#5fd3b4';
          oval(lx + k[0], ly + k[1] - 0.04, k[2], k[2] * 0.6, g);
        });
      } // cogumelos que brilham
      else if (s < 0.3) ossos(g, x, y);
    } else if (s < 0.05) ossos(g, x, y);
    else if (s < 0.1) {
      g.fillStyle = '#101416';
      bola(g, x, y + 0.1, 0.15);
      g.strokeStyle = '#565c5a';
      g.lineWidth = 0.028;
      g.beginPath();
      g.arc(x, y + 0.1, 0.15, 0, 7);
      [-0.07, 0, 0.07].forEach((d) => {
        const k = Math.sqrt(0.0225 - d * d);
        g.moveTo(x + d, y + 0.1 - k);
        g.lineTo(x + d, y + 0.1 + k);
      });
      g.stroke();
    } // ralo
    else if (s < 0.17) {
      g.strokeStyle = '#b99f5c';
      g.lineWidth = 0.014;
      g.beginPath();
      for (let k = 0; k < 16; k++) {
        const p = x + (rnd() - 0.5) * 0.36,
          q = y + 0.1 + (rnd() - 0.5) * 0.24,
          z = rnd() * 3;
        g.moveTo(p, q);
        g.lineTo(p + Math.cos(z) * 0.11, q + Math.sin(z) * 0.07);
      }
      g.stroke();
    }
  } // palha
  mapa.gotas.forEach((q) => {
    const x = meio(q.a % C),
      y = meio((q.a / C) | 0) + 0.14; // poças das goteiras
    g.fillStyle = 'rgba(20,34,38,.75)';
    oval(x, y + 0.01, 0.28, 0.16, g);
    oval(x + 0.13, y + 0.06, 0.15, 0.09, g);
    g.fillStyle = '#2d6470';
    oval(x, y, 0.25, 0.135, g);
    oval(x + 0.13, y + 0.05, 0.125, 0.07, g);
    g.fillStyle = '#4f93a0';
    oval(x - 0.05, y - 0.035, 0.13, 0.05, g);
  });
  // frente das paredes viradas para o sul, com altura
  const px = meio(mapa.fim % C),
    py = borda(2 * ((mapa.fim / C) | 0) + 1);
  for (let j = 0; j < mapa.GH; j++)
    for (let i = 0; i < mapa.GW; i++)
      if (S(i, j) && !S(i, j + 1)) {
        const x = borda(i),
          y = borda(j + 1),
          w = borda(i + 1) - x,
          h = FRENTE / 3;
        g.save();
        g.beginPath();
        g.rect(x, y, w, FRENTE);
        g.clip();
        g.fillStyle = T.arg;
        g.fillRect(x, y, w, FRENTE);
        if (lugarAtual.id === 'galeria') {
          for (let b = Math.floor(x / 0.34) * 0.34; b < x + w; b += 0.34) {
            g.fillStyle = um(T.tij);
            g.fillRect(b + 0.012, y + 0.03, 0.316, FRENTE - 0.06);
            g.fillStyle = 'rgba(255,255,240,.25)';
            g.fillRect(b + 0.012, y + 0.03, 0.316, 0.014);
          }
          g.fillStyle = '#8f9a94';
          g.fillRect(x, y + FRENTE - 0.035, w, 0.035);
          g.fillStyle = '#d8d5c3';
          g.fillRect(x, y, w, 0.026);
        } else
          for (let k = 0; k < 3; k++)
            for (let b = Math.floor(x / 0.23) * 0.23 - (k & 1 ? 0.115 : 0); b < x + w; b += 0.23) {
              g.fillStyle = um(T.tij);
              g.fillRect(b + 0.009, y + k * h + 0.008, 0.212, h - 0.016);
              g.fillStyle = 'rgba(255,250,225,.18)';
              g.fillRect(b + 0.009, y + k * h + 0.008, 0.212, 0.014);
            }
        if (rnd() < T.musgo) {
          g.fillStyle = 'rgba(92,120,46,.6)';
          const n = 3 + rnd() * 5,
            bx = x + rnd() * w;
          for (let k = 0; k < n; k++) g.fillRect(bx + k * 0.035, y, 0.03, 0.05 + rnd() * 0.2);
        }
        g.restore();
        const s = g.createLinearGradient(0, y + FRENTE, 0, y + FRENTE + 0.2);
        s.addColorStop(0, 'rgba(8,12,12,.58)');
        s.addColorStop(1, 'rgba(8,12,12,0)');
        g.fillStyle = s;
        g.fillRect(x, y + FRENTE, w, 0.2);
        const cx = x + w / 2;
        if (w < 0.5 || (Math.abs(cx - px) < 0.3 && Math.abs(y - py) < 0.2)) continue;
        enfeite(g, cx, y, rnd(), rnd, um);
      }
  // topo das paredes
  for (let j = 0; j < mapa.GH; j++)
    for (let i = 0; i < mapa.GW; i++)
      if (mapa.solido[j * mapa.GW + i]) {
        const x = borda(i),
          y = borda(j),
          w = borda(i + 1) - x,
          h = borda(j + 1) - y;
        if (!S(i + 1, j)) {
          g.fillStyle = 'rgba(8,12,12,.33)';
          g.fillRect(x + w, y, 0.07, h + (S(i, j + 1) ? 0 : FRENTE));
        }
        g.fillStyle = T.topoB;
        g.fillRect(x, y, w, h);
        const n = Math.max(1, Math.round(w / 0.26)),
          k = Math.max(1, Math.round(h / 0.26));
        for (let a = 0; a < n; a++)
          for (let b = 0; b < k; b++) {
            g.fillStyle = um(T.topo);
            g.fillRect(x + (a * w) / n + 0.012, y + (b * h) / k + 0.012, w / n - 0.024, h / k - 0.024);
          }
        g.fillStyle = T.lado;
        if (!S(i - 1, j)) g.fillRect(x, y, 0.025, h);
        if (!S(i + 1, j)) g.fillRect(x + w - 0.025, y, 0.025, h);
        if (!S(i, j - 1)) {
          g.fillStyle = T.cima;
          g.fillRect(x, y, w, 0.025);
        }
        if (!S(i, j + 1)) {
          g.fillStyle = T.labio;
          g.fillRect(x, y + h - 0.035, w, 0.035);
          g.fillStyle = 'rgba(30,34,32,.6)';
          if (rnd() < 0.3) g.fillRect(x + rnd() * w * 0.8, y + h - 0.035, 0.04, 0.035);
        }
        if (rnd() < T.musgo * 0.36) {
          g.fillStyle = 'rgba(92,120,46,.7)';
          for (let q = 0; q < 7; q++) bola(g, x + rnd() * w, y + rnd() * h, 0.02 + rnd() * 0.025);
        }
      }
  pintarContorno();
}

function ossos(g, x, y) {
  g.strokeStyle = '#d9d2b6';
  g.lineWidth = 0.035;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 0.14, y + 0.12);
  g.lineTo(x + 0.06, y + 0.2);
  g.moveTo(x - 0.1, y + 0.22);
  g.lineTo(x + 0.08, y + 0.1);
  g.stroke();
  g.fillStyle = '#d9d2b6';
  [
    [-0.15, 0.1],
    [-0.13, 0.14],
    [0.07, 0.19],
    [0.06, 0.22],
    [-0.11, 0.24],
    [0.09, 0.09],
  ].forEach((p) => bola(g, x + p[0], y + p[1], 0.024));
}

function enfeite(g, cx, y, t, rnd, um) {
  // o que fica pendurado nas paredes de cada lugar
  const fogo = () => {
    g.fillStyle = '#23282a';
    g.fillRect(cx - 0.02, y + 0.09, 0.04, 0.15);
    g.beginPath();
    g.moveTo(cx - 0.065, y + 0.03);
    g.lineTo(cx + 0.065, y + 0.03);
    g.lineTo(cx + 0.035, y + 0.12);
    g.lineTo(cx - 0.035, y + 0.12);
    g.fill();
    g.fillStyle = '#5a3c22';
    g.fillRect(cx - 0.035, y - 0.005, 0.07, 0.045);
    tochas.push([cx, y, 1]);
  };
  const estandarte = (a, b) => {
    g.fillStyle = a;
    g.beginPath();
    g.moveTo(cx - 0.1, y - 0.02);
    g.lineTo(cx + 0.1, y - 0.02);
    g.lineTo(cx + 0.1, y + 0.27);
    g.lineTo(cx + 0.04, y + 0.2);
    g.lineTo(cx - 0.01, y + 0.3);
    g.lineTo(cx - 0.06, y + 0.22);
    g.lineTo(cx - 0.1, y + 0.25);
    g.fill();
    g.fillStyle = b;
    g.beginPath();
    g.moveTo(cx, y + 0.03);
    g.quadraticCurveTo(cx + 0.06, y + 0.1, cx, y + 0.15);
    g.quadraticCurveTo(cx - 0.06, y + 0.1, cx, y + 0.03);
    g.fill();
    g.fillStyle = '#23282a';
    g.fillRect(cx - 0.13, y - 0.035, 0.26, 0.025);
  };
  if (lugarAtual.id === 'ala') {
    if (t < 0.34) {
      // vitral e a mancha colorida que ele joga no chão
      const cor = ['#d9574a', '#e8b23c', '#3f9fb5', '#5aa469', '#e98f4c', '#6f86c9'],
        v = [0, 1, 2, 3, 4, 5].map(() => um(cor));
      g.fillStyle = '#4a4038';
      g.beginPath();
      g.moveTo(cx - 0.15, y + 0.25);
      g.lineTo(cx - 0.15, y + 0.02);
      g.arc(cx, y + 0.02, 0.15, Math.PI, 0);
      g.lineTo(cx + 0.15, y + 0.25);
      g.fill();
      g.save();
      g.beginPath();
      g.moveTo(cx - 0.12, y + 0.23);
      g.lineTo(cx - 0.12, y + 0.02);
      g.arc(cx, y + 0.02, 0.12, Math.PI, 0);
      g.lineTo(cx + 0.12, y + 0.23);
      g.clip();
      v.forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(cx - 0.12 + (i % 2) * 0.12, y - 0.11 + ((i / 2) | 0) * 0.115, 0.12, 0.115);
      });
      g.fillStyle = '#fff0c0';
      bola(g, cx, y + 0.055, 0.042);
      g.strokeStyle = '#2b2420';
      g.lineWidth = 0.014;
      g.beginPath();
      g.moveTo(cx, y - 0.12);
      g.lineTo(cx, y + 0.24);
      [0, 1].forEach((k) => {
        g.moveTo(cx - 0.12, y + 0.005 + k * 0.115);
        g.lineTo(cx + 0.12, y + 0.005 + k * 0.115);
      });
      g.stroke();
      g.restore();
      g.globalAlpha = 0.3;
      v.forEach((c, i) => {
        const k = (i / 2) | 0,
          a = cx + 0.03 + (i % 2) * 0.13 + k * 0.035,
          b = y + FRENTE + 0.06 + k * 0.1;
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(a + 0.12, b);
        g.lineTo(a + 0.155, b + 0.09);
        g.lineTo(a + 0.035, b + 0.09);
        g.fill();
      });
      g.globalAlpha = 1;
    } else if (t < 0.52) {
      // estante
      g.fillStyle = '#4b3423';
      g.fillRect(cx - 0.2, y - 0.03, 0.4, 0.29);
      g.fillStyle = '#251a12';
      g.fillRect(cx - 0.18, y - 0.01, 0.36, 0.115);
      g.fillRect(cx - 0.18, y + 0.125, 0.36, 0.115);
      [0, 1].forEach((k) => {
        for (let x = cx - 0.175; x < cx + 0.15;) {
          const w = 0.02 + rnd() * 0.022,
            h = 0.07 + rnd() * 0.035;
          g.fillStyle = um(['#8c3f35', '#2f6d63', '#c08a35', '#4a5a86', '#d8c9a0', '#6b4a6a']);
          g.fillRect(x, y + 0.105 - h + k * 0.135, w, h);
          x += w + 0.003;
        }
      });
    } else if (t < 0.72) fogo();
    else if (t < 0.82) estandarte('#275a72', '#ffb52e');
  } else if (lugarAtual.id === 'galeria') {
    if (t < 0.26) {
      g.fillStyle = '#6f7b77';
      g.beginPath();
      g.moveTo(cx - 0.14, y + 0.24);
      g.lineTo(cx - 0.14, y + 0.06);
      g.arc(cx, y + 0.06, 0.14, Math.PI, 0);
      g.lineTo(cx + 0.14, y + 0.24);
      g.fill();
      g.fillStyle = '#39454a';
      g.beginPath();
      g.moveTo(cx - 0.11, y + 0.24);
      g.lineTo(cx - 0.11, y + 0.06);
      g.arc(cx, y + 0.06, 0.11, Math.PI, 0);
      g.lineTo(cx + 0.11, y + 0.24);
      g.fill();
      if (t < 0.13) {
        g.fillStyle = '#d5d8ce';
        bola(g, cx, y + 0.09, 0.042);
        g.beginPath();
        g.moveTo(cx - 0.075, y + 0.24);
        g.quadraticCurveTo(cx - 0.06, y + 0.135, cx, y + 0.13);
        g.quadraticCurveTo(cx + 0.06, y + 0.135, cx + 0.075, y + 0.24);
        g.fill();
      }
    } // nicho com busto, ou vazio
    else if (t < 0.46) fogo();
    else if (t < 0.64) {
      [-1, 1].forEach((k) => {
        g.fillStyle = '#74323a';
        g.beginPath();
        g.moveTo(cx, y - 0.02);
        g.lineTo(cx + k * 0.2, y - 0.02);
        g.lineTo(cx + k * 0.2, y + 0.28);
        g.lineTo(cx + k * 0.13, y + 0.28);
        g.quadraticCurveTo(cx + k * 0.15, y + 0.1, cx, y + 0.03);
        g.fill();
        g.strokeStyle = '#a14d54';
        g.lineWidth = 0.014;
        g.beginPath();
        g.moveTo(cx + k * 0.17, y);
        g.lineTo(cx + k * 0.175, y + 0.27);
        g.stroke();
      });
      g.fillStyle = '#c9a24a';
      g.fillRect(cx - 0.22, y - 0.035, 0.44, 0.022);
    } // cortina
  } else if (lugarAtual.id === 'cripta') {
    if (t < 0.24) {
      g.fillStyle = '#171a21';
      g.beginPath();
      g.moveTo(cx - 0.12, y + 0.22);
      g.lineTo(cx - 0.12, y + 0.1);
      g.arc(cx, y + 0.1, 0.12, Math.PI, 0);
      g.lineTo(cx + 0.12, y + 0.22);
      g.fill();
      g.fillStyle = '#d9d2b6';
      bola(g, cx, y + 0.115, 0.062);
      g.fillRect(cx - 0.036, y + 0.15, 0.072, 0.05);
      g.fillStyle = '#171a21';
      bola(g, cx - 0.025, y + 0.12, 0.017);
      bola(g, cx + 0.025, y + 0.12, 0.017);
      g.fillRect(cx - 0.006, y + 0.15, 0.012, 0.02);
    } // nicho com crânio
    else if (t < 0.42) {
      g.fillStyle = '#4b505c';
      g.fillRect(cx - 0.12, y + 0.15, 0.24, 0.03);
      [
        [-0.07, 0.07],
        [0, 0.1],
        [0.07, 0.055],
      ].forEach((k) => {
        g.fillStyle = '#e6dcc0';
        g.fillRect(cx + k[0] - 0.018, y + 0.15 - k[1], 0.036, k[1]);
        tochas.push([cx + k[0], y + 0.16 - k[1], 0.45]);
      });
    } // velas
    else if (t < 0.54) {
      g.strokeStyle = '#6fe0c2';
      g.lineWidth = 0.02;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(cx, y + 0.13, 0.055, 0.6, 5.6);
      g.moveTo(cx, y + 0.05);
      g.lineTo(cx, y + 0.21);
      g.moveTo(cx - 0.05, y + 0.13);
      g.lineTo(cx + 0.05, y + 0.13);
      g.stroke();
      g.fillStyle = 'rgba(110,235,200,.13)';
      bola(g, cx, y + 0.13, 0.15);
    } // runa
    else if (t < 0.68) {
      g.strokeStyle = '#4a3b2e';
      g.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        g.lineWidth = 0.014 + rnd() * 0.018;
        let a = cx - 0.15 + k * 0.1,
          b = y - 0.02;
        g.beginPath();
        g.moveTo(a, b);
        for (let e = 0; e < 4; e++) {
          a += (rnd() - 0.5) * 0.08;
          b += 0.07;
          g.lineTo(a, b);
        }
        g.stroke();
      }
    } // raízes
  } else {
    if (t < 0.2) fogo();
    else if (t < 0.33) {
      g.fillStyle = '#5f6159';
      g.fillRect(cx - 0.16, y + 0.02, 0.32, 0.2);
      g.fillStyle = '#05080a';
      g.fillRect(cx - 0.13, y + 0.045, 0.26, 0.155);
      g.strokeStyle = '#6d7472';
      g.lineWidth = 0.022;
      g.beginPath();
      [-0.075, 0, 0.075].forEach((d) => {
        g.moveTo(cx + d, y + 0.045);
        g.lineTo(cx + d, y + 0.2);
      });
      g.stroke();
      janelas.push([cx, y + 0.12]);
    } else if (t < 0.47) {
      g.strokeStyle = '#2a3032';
      g.lineWidth = 0.022;
      [-0.1, 0.1].forEach((d) => {
        const n = 4 + ((rnd() * 3) | 0);
        for (let e = 0; e < n; e++) {
          g.beginPath();
          g.ellipse(cx + d, y + 0.05 + e * 0.05, e & 1 ? 0.008 : 0.02, 0.03, 0, 0, 7);
          g.stroke();
        }
        g.beginPath();
        g.arc(cx + d, y + 0.07 + n * 0.05, 0.042, 0, 7);
        g.stroke();
      });
    } else if (t < 0.54) estandarte('#23635d', '#ffb52e');
  }
}

function pintarJardim(g, i0, i1, j0, j1) {
  // por pedaços: quando uma cerca muda, só aquele trecho é repintado
  const S = paredeEm,
    cada = (f) => {
      for (let j = Math.max(0, j0); j <= Math.min(mapa.GH - 1, j1); j++)
        for (let i = Math.max(0, i0); i <= Math.min(mapa.GW - 1, i1); i++)
          f(
            i,
            j,
            borda(i),
            borda(j),
            borda(i + 1) - borda(i),
            borda(j + 1) - borda(j),
            sorteio(mapa.sem + (j * mapa.GW + i) * 977)
          );
    };
  cada((i, j, x, y, w, h, r) => {
    g.fillStyle = '#d8c999';
    g.fillRect(x - 0.005, y - 0.005, w + 0.01, h + 0.01);
    const n = 34 * w * h;
    for (let k = 0; k < n; k++) {
      g.fillStyle = ['#c0ad7b', '#ebdfb8', '#ab9a6a'][(r() * 3) | 0];
      bola(g, x + r() * w, y + r() * h, 0.01 + r() * 0.018);
    }
    if (!S(i, j) && r() < 0.2) {
      g.fillStyle = 'rgba(86,128,58,.6)';
      for (let k = 0; k < 6; k++) bola(g, x + r() * w, y + r() * h, 0.012 + r() * 0.02);
    }
  });
  const so = (f) =>
    cada((i, j, x, y, w, h, r) => {
      if (S(i, j)) f(i, j, x, y, w, h, r);
    });
  const pontos = (x, y, w, h) => {
    const n = Math.max(1, Math.round(Math.max(w, h) / 0.17)),
      l = [];
    for (let k = 0; k < n; k++)
      l.push([
        x + (w > PAREDE ? ((k + 0.5) / n) * w : PAREDE / 2),
        y + (h > PAREDE ? ((k + 0.5) / n) * h : PAREDE / 2),
      ]);
    return l;
  };
  so((i, j, x, y, w, h) => {
    g.fillStyle = 'rgba(50,50,16,.4)';
    g.fillRect(x + 0.06, y + 0.1, w + 0.04, h + (S(i, j + 1) ? 0 : FRENTE));
  });
  so((i, j, x, y, w, h, r) => {
    if (S(i, j + 1)) return;
    g.fillStyle = '#123b22';
    g.fillRect(x, y + h - 0.02, w, FRENTE * 0.75);
    for (let k = 0; k < w * 16; k++) {
      g.fillStyle = ['#1a4f2c', '#0f3320', '#23623a'][(r() * 3) | 0];
      bola(g, x + r() * w, y + h + r() * FRENTE * 0.72, 0.035 + r() * 0.025);
    }
  });
  so((i, j, x, y, w, h, r) => {
    g.fillStyle = '#1b5631';
    g.fillRect(x, y, w, h);
    pontos(x, y, w, h).forEach((f) =>
      bola(g, f[0] + (r() - 0.5) * 0.05, f[1] + (r() - 0.5) * 0.05, 0.17 + r() * 0.04)
    );
  });
  so((i, j, x, y, w, h, r) => {
    r();
    g.fillStyle = '#2f7d45';
    pontos(x, y, w, h).forEach((f) =>
      bola(g, f[0] - 0.03 + (r() - 0.5) * 0.07, f[1] - 0.04 + (r() - 0.5) * 0.07, 0.1 + r() * 0.04)
    );
    g.fillStyle = '#6bb560';
    pontos(x, y, w, h).forEach((f) => {
      if (r() < 0.6)
        bola(g, f[0] - 0.06 + (r() - 0.5) * 0.1, f[1] - 0.07 + (r() - 0.5) * 0.08, 0.03 + r() * 0.03);
    });
    pontos(x, y, w, h).forEach((f) => {
      if (r() < 0.05) {
        g.fillStyle = r() < 0.5 ? '#fff6e6' : '#f4a3b4';
        const a = f[0] + (r() - 0.5) * 0.12,
          b = f[1] + (r() - 0.5) * 0.12;
        for (let k = 0; k < 5; k++)
          bola(g, a + Math.cos(k * 1.257) * 0.035, b + Math.sin(k * 1.257) * 0.035, 0.027);
        g.fillStyle = '#f3c63a';
        bola(g, a, b, 0.02);
      }
    });
  });
}

function pintarContorno(i0, i1, j0, j1) {
  // linhas que o eco do sino mostra
  const S = paredeEm,
    l = linhas.getContext('2d'),
    todo = i0 === undefined;
  if (todo) {
    linhas.width = Math.ceil(arte.width / 2);
    linhas.height = Math.ceil(arte.height / 2);
    i0 = j0 = 0;
    i1 = mapa.GW - 1;
    j1 = mapa.GH - 1;
  }
  l.save();
  l.setTransform(escala / 2, 0, 0, escala / 2, (MARGEM * escala) / 2, (MARGEM * escala) / 2);
  if (!todo) {
    const x = borda(i0) - 0.1,
      y = borda(j0) - 0.1,
      w = borda(i1 + 1) - x + 0.1,
      h = borda(j1 + 1) - y + 0.1;
    l.beginPath();
    l.rect(x, y, w, h);
    l.clip();
    l.clearRect(x, y, w, h);
    i0--;
    j0--;
    i1++;
    j1++;
  }
  l.beginPath();
  for (let j = Math.max(0, j0); j <= Math.min(mapa.GH - 1, j1); j++)
    for (let i = Math.max(0, i0); i <= Math.min(mapa.GW - 1, i1); i++)
      if (mapa.solido[j * mapa.GW + i]) {
        const x = borda(i),
          y = borda(j),
          X = borda(i + 1),
          Y = borda(j + 1);
        if (!S(i, j - 1)) {
          l.moveTo(x, y);
          l.lineTo(X, y);
        }
        if (!S(i, j + 1)) {
          l.moveTo(x, Y);
          l.lineTo(X, Y);
        }
        if (!S(i - 1, j)) {
          l.moveTo(x, y);
          l.lineTo(x, Y);
        }
        if (!S(i + 1, j)) {
          l.moveTo(X, y);
          l.lineTo(X, Y);
        }
      }
  l.lineCap = 'round';
  l.strokeStyle = 'rgba(110,190,230,.3)';
  l.lineWidth = 0.13;
  l.stroke();
  l.strokeStyle = '#c9efff';
  l.lineWidth = 0.035;
  l.stroke();
  l.restore();
}

function virarCerca(u, fecha) {
  // fecha ou abre um trecho de cerca e guarda como era, para a transição
  const i = u % mapa.GW,
    j = (u / mapa.GW) | 0,
    f = 0.32,
    x = borda(i) - f,
    y = borda(j) - f,
    w = borda(i + 1) + f - x,
    h = borda(j + 1) + f - y;
  const a = document.createElement('canvas'),
    k = Math.ceil;
  a.width = k(w * escala);
  a.height = k(h * escala);
  a.getContext('2d').drawImage(arte, -(x + MARGEM) * escala, -(y + MARGEM) * escala);
  mapa.solido[u] = fecha ? 1 : 0;
  area.chave = '';
  viradas.push({ x, y, w, h, a, t: 0 });
  const g = arte.getContext('2d');
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  pintarJardim(g, i - 2, i + 2, j - 2, j + 2);
  g.restore();
  pintarContorno(i - 1, i + 1, j - 1, j + 1);
}

function pedaco(img, k, x0, y0, x1, y1) {
  // copia só o trecho pedido (em casas), sempre em pontos inteiros da imagem
  const e = escala * k,
    sx = Math.max(0, Math.floor((x0 + MARGEM) * e)),
    sy = Math.max(0, Math.floor((y0 + MARGEM) * e)),
    w = Math.min(img.width, Math.ceil((x1 + MARGEM) * e)) - sx,
    h = Math.min(img.height, Math.ceil((y1 + MARGEM) * e)) - sy;
  if (w > 0 && h > 0) ctx.drawImage(img, sx, sy, w, h, sx / e - MARGEM, sy / e - MARGEM, w / e, h / e);
}

function desPorta(aberta) {
  const x = meio(mapa.fim % mapa.C),
    y = borda(2 * ((mapa.fim / mapa.C) | 0) + 1) + FRENTE;
  const arco = (r, a) => {
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x - r, y - a);
    ctx.arc(x, y - a, r, Math.PI, 0);
    ctx.lineTo(x + r, y);
  };
  ctx.fillStyle = '#b8b4a0';
  arco(0.29, 0.27);
  ctx.fill();
  ctx.strokeStyle = '#6a6b62';
  ctx.lineWidth = 0.018;
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i * Math.PI) / 6;
    ctx.moveTo(x + Math.cos(a) * 0.215, y - 0.27 + Math.sin(a) * 0.215);
    ctx.lineTo(x + Math.cos(a) * 0.29, y - 0.27 + Math.sin(a) * 0.29);
  }
  [0.09, 0.18].forEach((h) => {
    [-1, 1].forEach((l) => {
      ctx.moveTo(x + l * 0.215, y - h);
      ctx.lineTo(x + l * 0.29, y - h);
    });
  });
  ctx.stroke();
  ctx.fillStyle = aberta ? '#ffd98a' : '#0a0d0e';
  arco(0.215, 0.27);
  ctx.fill();
  if (aberta) {
    ['#e8b45e', '#cf9546', '#b07a38'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(x - 0.2 + i * 0.02, y - 0.06 - i * 0.06, 0.4 - i * 0.04, 0.05);
    });
  }
  ctx.save();
  arco(0.215, 0.27);
  ctx.clip();
  ctx.strokeStyle = '#5b6463';
  ctx.lineWidth = 0.03;
  ctx.beginPath();
  const s = aberta ? -0.36 : 0;
  [-0.14, -0.047, 0.047, 0.14].forEach((d) => {
    ctx.moveTo(x + d, y - 0.5 + s);
    ctx.lineTo(x + d, y + s);
  });
  [-0.08, -0.2, -0.32].forEach((h) => {
    ctx.moveTo(x - 0.22, y + h + s);
    ctx.lineTo(x + 0.22, y + h + s);
  });
  ctx.stroke();
  ctx.restore();
  if (!aberta) {
    ctx.fillStyle = '#c9973a';
    ctx.fillRect(x - 0.07, y - 0.21, 0.14, 0.13);
    ctx.strokeStyle = '#c9973a';
    ctx.lineWidth = 0.025;
    ctx.beginPath();
    ctx.arc(x, y - 0.21, 0.045, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#2b1c08';
    bola(ctx, x, y - 0.155, 0.02);
    ctx.fillRect(x - 0.008, y - 0.15, 0.016, 0.045);
  }
}

function desChama(acesa) {
  // a chama antiga, no centro do jardim
  const x = meio(mapa.fim % mapa.C),
    y = meio((mapa.fim / mapa.C) | 0) + 0.16;
  if (acesa) {
    ctx.fillStyle = 'rgba(255,190,90,.16)';
    bola(ctx, x, y - 0.3, 0.62);
  }
  ctx.fillStyle = 'rgba(8,12,12,.45)';
  oval(x, y + 0.06, 0.26, 0.08);
  ctx.fillStyle = '#8f9288';
  ctx.fillRect(x - 0.15, y - 0.02, 0.3, 0.07);
  ctx.fillStyle = '#74786f';
  ctx.fillRect(x - 0.08, y - 0.2, 0.16, 0.19);
  ctx.fillStyle = '#b5b7aa';
  ctx.beginPath();
  ctx.moveTo(x - 0.23, y - 0.27);
  ctx.lineTo(x + 0.23, y - 0.27);
  ctx.quadraticCurveTo(x + 0.17, y - 0.13, x, y - 0.13);
  ctx.quadraticCurveTo(x - 0.17, y - 0.13, x - 0.23, y - 0.27);
  ctx.fill();
  ctx.fillStyle = '#2a2420';
  oval(x, y - 0.27, 0.2, 0.045);
  if (acesa) fagulha(ctx, x, y - 0.42, 0.22, 2, relog + 1);
  else {
    ctx.fillStyle = 'rgba(90,150,220,' + (0.45 + 0.2 * Math.sin(relog * 2)) + ')';
    oval(x, y - 0.285, 0.1, 0.035);
  }
}

function desFlor(a) {
  const x = meio(a % mapa.C),
    y = meio((a / mapa.C) | 0) + 0.1,
    b = calmo ? 0 : Math.sin(relog * 2) * 0.015;
  ctx.fillStyle = 'rgba(8,12,12,.35)';
  oval(x, y + 0.15, 0.13, 0.035);
  ctx.strokeStyle = '#3f8a4c';
  ctx.lineWidth = 0.028;
  ctx.beginPath();
  ctx.moveTo(x, y + 0.15);
  ctx.quadraticCurveTo(x + 0.03, y + 0.03, x + b, y - 0.05);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,236,160,.22)';
  bola(ctx, x + b, y - 0.09, 0.2);
  ctx.fillStyle = '#fff0ad';
  for (let k = 0; k < 6; k++)
    bola(ctx, x + b + Math.cos(k * 1.047 + 0.5) * 0.068, y - 0.09 + Math.sin(k * 1.047 + 0.5) * 0.06, 0.046);
  ctx.fillStyle = '#f2802b';
  bola(ctx, x + b, y - 0.09, 0.045);
}

function desFalsas() {
  // corredores falsos: névoa denuncia, luz forte revela a parede
  Object.keys(mapa.trava).forEach((u) => {
    const q = mapa.trava[u],
      i = u % mapa.GW,
      j = (u / mapa.GW) | 0,
      x = borda(i),
      y = borda(j),
      w = borda(i + 1) - x,
      h = borda(j + 1) - y,
      deitada = i & 1;
    if (!naVista(x + w / 2, y + h / 2)) return;
    if (q.rev < 1) {
      ctx.fillStyle = 'rgba(160,232,210,' + 0.1 * (1 - q.rev) + ')';
      for (let k = 0; k < 3; k++) {
        const z = relog * 0.5 + k * 2 + i;
        oval(x + w / 2 + Math.sin(z) * 0.14, y + h / 2 + Math.cos(z * 1.3) * 0.1 + 0.05, 0.22, 0.1);
      }
    }
    if (q.rev <= 0) return;
    const antes = ctx.globalAlpha;
    ctx.globalAlpha = antes * Math.min(1, q.rev);
    if (deitada) {
      ctx.fillStyle = '#4e5968';
      ctx.fillRect(x, y + h, w, FRENTE);
      ctx.fillStyle = '#5f6b7b';
      for (let k = 0; k < 3; k++)
        (ctx.fillRect(x + 0.02 + (k * w) / 3, y + h + 0.02, w / 3 - 0.03, FRENTE * 0.4),
          ctx.fillRect(x + 0.02 + (k * w) / 3, y + h + 0.02 + FRENTE * 0.48, w / 3 - 0.03, FRENTE * 0.38));
      ctx.strokeStyle = '#8ff0d8';
      ctx.lineWidth = 0.02;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h + 0.13, 0.05, 0.6, 5.6);
      ctx.moveTo(x + w / 2, y + h + 0.06);
      ctx.lineTo(x + w / 2, y + h + 0.2);
      ctx.stroke();
    }
    ctx.fillStyle = '#2c3440';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#394352';
    const n = deitada ? 3 : 1,
      c = deitada ? 1 : 3;
    for (let a = 0; a < n; a++)
      for (let b = 0; b < c; b++)
        ctx.fillRect(x + (a * w) / n + 0.015, y + (b * h) / c + 0.015, w / n - 0.03, h / c - 0.03);
    ctx.strokeStyle = 'rgba(143,240,216,' + (0.45 + 0.2 * Math.sin(relog * 2 + i)) + ')';
    ctx.lineWidth = 0.025;
    ctx.strokeRect(x + 0.012, y + 0.012, w - 0.024, h - 0.024);
    ctx.globalAlpha = antes;
  });
}

function desChave(a) {
  ctx.save();
  ctx.translate(meio(a % mapa.C), meio((a / mapa.C) | 0) + 0.08 + (calmo ? 0 : Math.sin(relog * 3) * 0.02));
  ctx.fillStyle = 'rgba(8,12,12,.4)';
  oval(0, 0.16, 0.16, 0.04);
  ctx.rotate(-0.7);
  ctx.lineCap = 'round';
  ['#4a3208', '#edbd4c'].forEach((cor, i) => {
    ctx.strokeStyle = cor;
    ctx.lineWidth = i ? 0.05 : 0.1;
    ctx.beginPath();
    [0, 2.09, 4.19].forEach((t) => {
      const x = -0.15 + Math.cos(t + Math.PI) * 0.055,
        y = Math.sin(t + Math.PI) * 0.055;
      ctx.moveTo(x + 0.05, y);
      ctx.arc(x, y, 0.05, 0, 7);
    });
    ctx.moveTo(-0.05, 0);
    ctx.lineTo(0.23, 0);
    ctx.moveTo(0.14, 0);
    ctx.lineTo(0.14, 0.09);
    ctx.moveTo(0.22, 0);
    ctx.lineTo(0.22, 0.08);
    ctx.stroke();
  });
  const p = relog % 2.4;
  if (p < 0.5) {
    ctx.fillStyle = '#fff8dc';
    const e = Math.sin(p * 6.28) * 0.06;
    ctx.fillRect(-0.2 - e, -0.075, 2 * e, 0.012);
    ctx.fillRect(-0.206, -0.069 - e, 0.012, 2 * e);
  }
  ctx.restore();
}

function desOleo(a) {
  ctx.save();
  ctx.translate(meio(a % mapa.C), meio((a / mapa.C) | 0) + 0.1);
  ctx.fillStyle = 'rgba(8,12,12,.45)';
  oval(0.02, 0.13, 0.14, 0.04);
  ctx.fillStyle = '#cfe0d6';
  ctx.fillRect(-0.04, -0.17, 0.08, 0.12);
  bola(ctx, 0, 0.02, 0.125);
  ctx.fillStyle = '#f0982b';
  ctx.beginPath();
  ctx.arc(0, 0.02, 0.1, -0.25, Math.PI + 0.25);
  ctx.fill();
  ctx.fillStyle = '#ffcf66';
  oval(0, -0.005, 0.096, 0.022);
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  oval(-0.055, -0.02, 0.016, 0.04);
  ctx.fillStyle = '#7a4f2b';
  ctx.fillRect(-0.034, -0.215, 0.068, 0.06);
  ctx.restore();
}

function desGotas() {
  mapa.gotas.forEach((q) => {
    if (!casaVista(q.a)) return;
    const x = meio(q.a % mapa.C),
      y = meio((q.a / mapa.C) | 0) + 0.12,
      t = (relog + q.ini) % q.per,
      f = q.per - t;
    if (f < 0.32) {
      const h = f / 0.32;
      ctx.fillStyle = '#c4ecf5';
      oval(x, y - h * h * 1.1, 0.016, 0.05);
    }
    if (t < 0.5) {
      ctx.strokeStyle = 'rgba(196,236,245,' + (1 - t * 2) + ')';
      ctx.lineWidth = 0.016;
      ctx.beginPath();
      ctx.ellipse(x, y, 0.05 + t * 0.36, 0.026 + t * 0.19, 0, 0, 7);
      ctx.stroke();
      if (t < 0.22) {
        ctx.fillStyle = '#c4ecf5';
        [-1, 1].forEach((l) => bola(ctx, x + l * t * 0.55, y - 0.02 - Math.sin(t * 14) * 0.12, 0.014));
      }
    }
  });
}

// Trecho do castelo que aparece neste quadro: o que está fora dele nem é desenhado
const quadroVista = [0, 0, 0, 0];

function vista(x0, y0, x1, y1) {
  quadroVista[0] = x0;
  quadroVista[1] = y0;
  quadroVista[2] = x1;
  quadroVista[3] = y1;
}

const naVista = (x, y) =>
    x > quadroVista[0] - 0.7 &&
    x < quadroVista[2] + 0.7 &&
    y > quadroVista[1] - 0.7 &&
    y < quadroVista[3] + 0.7,
  casaVista = (a) => naVista(meio(a % mapa.C), meio((a / mapa.C) | 0));

function desObjetos() {
  ctx.fillStyle = 'rgba(28,32,30,.42)';
  const c0 = Math.max(0, Math.floor(quadroVista[0]) - 1),
    c1 = Math.min(mapa.C - 1, Math.ceil(quadroVista[2])),
    r0 = Math.max(0, Math.floor(quadroVista[1]) - 1),
    r1 = Math.min(mapa.R - 1, Math.ceil(quadroVista[3]));
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) {
      if (!partida.pisado[r * mapa.C + c]) continue;
      oval(meio(c) - 0.055, meio(r) + 0.15, 0.028, 0.04);
      oval(meio(c) + 0.055, meio(r) + 0.08, 0.028, 0.04);
    }
  (partida.manchas || []).forEach((q) => {
    if (!naVista(q[0], q[1])) return;
    ctx.fillStyle = 'rgba(74,44,10,.6)';
    oval(q[0], q[1], 0.24, 0.13);
    oval(q[0] + 0.17, q[1] + 0.06, 0.1, 0.05);
    ctx.fillStyle = 'rgba(240,160,50,.45)';
    oval(q[0] - 0.05, q[1] - 0.03, 0.1, 0.035);
  });
  if (lugarAtual.id === 'cripta') desFalsas();
  if (casaVista(mapa.fim)) (lugarAtual.centro ? desChama : desPorta)(!partida.chaves.length);
  partida.oleos.forEach((a) => casaVista(a) && desOleo(a));
  partida.chaves.forEach((a) => casaVista(a) && (lugarAtual.centro ? desFlor : desChave)(a));
  desGotas();
  viradas.forEach((q) => {
    const cx = q.x + q.w / 2,
      cy = q.y + q.h / 2;
    if (!naVista(cx, cy)) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(q.x, q.y, q.w, q.h);
    ctx.arc(cx, cy, q.t * 0.95, 0, 7);
    ctx.clip('evenodd');
    ctx.drawImage(q.a, q.x, q.y, q.w, q.h);
    ctx.restore();
  });
}

function desTochas(alfa) {
  tochas.forEach((q, i) => {
    if (!naVista(q[0], q[1])) return;
    const t = relog * 8 + i * 2,
      b = calmo ? 0 : Math.sin(t) * 0.02;
    const z = q[2];
    ctx.globalAlpha = alfa;
    ctx.fillStyle = 'rgba(255,170,70,' + 0.09 * z + ')';
    bola(ctx, q[0], q[1] + 0.1, 0.95 + b * 3);
    ctx.fillStyle = 'rgba(255,190,90,' + 0.14 * z + ')';
    bola(ctx, q[0], q[1] + 0.05, 0.5 + b * 2);
    [
      ['#f2702b', 0.1 * z, 0.24 * z],
      ['#ffb52e', 0.068 * z, 0.17 * z],
      ['#fff0ad', 0.036 * z, 0.1 * z],
    ].forEach((f) => {
      ctx.fillStyle = f[0];
      ctx.beginPath();
      ctx.moveTo(q[0] + b, q[1] - f[2] - b);
      ctx.quadraticCurveTo(q[0] + f[1] * 1.3, q[1] - 0.04, q[0], q[1] + 0.02);
      ctx.quadraticCurveTo(q[0] - f[1] * 1.3, q[1] - 0.04, q[0] + b, q[1] - f[2] - b);
      ctx.fill();
    });
  });
  ctx.globalAlpha = 1;
}
