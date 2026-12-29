/* Criaturas: Fagulha, aprendiz, mariposas, estátuas, Carcereiro e vaga-lumes. */
'use strict';

function soltarCarcereiro() {
  // começa longe do jogador
  const d = mapa.busca(0).dist,
    l = [];
  for (let a = 0; a < d.length; a++) if (d[a] > 12 && a !== mapa.fim) l.push(a);
  const a = l[(Math.random() * l.length) | 0];
  partida.car = {
    perto: 99,
    c: a % mapa.C,
    r: (a / mapa.C) | 0,
    x: meio(a % mapa.C),
    y: meio((a / mapa.C) | 0),
    para: -1,
    p: 0,
    dir: 2,
    st: 'ronda',
    alvo: a,
    chamado: 0,
    foge: 0,
  };
}

function fagulha(g, x, y, s, est, t) {
  // est: 0 escondida, 1 cochilando, 2 acordada
  const v = calmo ? 0 : 1,
    b = v * Math.sin(t * (est === 2 ? 9 : 2.4)),
    q = v * Math.sin(t * 6.3 + 1);
  const alt = est === 2 ? 1.5 + b * 0.1 : est === 1 ? 0.95 + b * 0.05 : 0.5,
    lar = est === 2 ? 0.86 : est === 1 ? 0.82 : 0.7;
  const gota = (k, cor, dy) => {
    g.fillStyle = cor;
    g.beginPath();
    g.moveTo(q * 0.16 * k, -alt * k + dy);
    g.bezierCurveTo(
      lar * 0.35 * k,
      -alt * 0.45 * k + dy,
      lar * k,
      -0.1 * k + dy,
      lar * 0.8 * k,
      0.38 * k + dy
    );
    g.quadraticCurveTo(0, 0.86 * k + dy, -lar * 0.8 * k, 0.38 * k + dy);
    g.bezierCurveTo(
      -lar * k,
      -0.1 * k + dy,
      -lar * 0.45 * k,
      -alt * 0.35 * k + dy,
      q * 0.16 * k,
      -alt * k + dy
    );
    g.fill();
  };
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  if (est === 0) {
    gota(0.9, '#6b2a14', 0.1);
    gota(0.6, '#a8461c', 0.18);
  } else {
    gota(1, est === 2 ? '#f2702b' : '#d9661f', 0);
    gota(0.76, est === 2 ? '#ffab2e' : '#f2932b', 0.1);
    gota(0.48, est === 2 ? '#fff0ad' : '#ffcf66', 0.2);
    if (est === 2) {
      g.fillStyle = '#f2702b';
      bola(g, -0.62, -0.62 + b * 0.16, 0.11);
      bola(g, 0.66, -0.8 - b * 0.16, 0.08);
    }
  }
  const ink = '#3a1608';
  g.fillStyle = g.strokeStyle = ink;
  g.lineWidth = 0.085;
  g.lineCap = 'round';
  if (est === 2) {
    const p = t % 3.1 < 0.12 ? 0.12 : 1;
    [-0.26, 0.26].forEach((d) => {
      g.fillStyle = ink;
      g.beginPath();
      g.ellipse(d, 0.08, 0.11, 0.17 * p, 0, 0, 7);
      g.fill();
      g.fillStyle = '#fff';
      if (p === 1) bola(g, d + 0.035, 0.02, 0.045);
    });
    g.fillStyle = ink;
    g.beginPath();
    g.arc(0, 0.3, 0.14, 0, Math.PI);
    g.fill();
  } else {
    g.beginPath();
    [-0.27, 0.27].forEach((d) => {
      g.moveTo(d - 0.12, 0.16);
      g.quadraticCurveTo(d, 0.27, d + 0.12, 0.16);
    });
    g.stroke();
    if (est === 1) {
      g.beginPath();
      g.ellipse(0, 0.4, 0.05, 0.04 + 0.03 * b, 0, 0, 7);
      g.fill();
    }
  }
  g.restore();
}

function desPessoa(aceso) {
  const dia = partida.modo === 'dia';
  desAprendiz(ctx, partida.x, partida.y + 0.235, roupaAtual(), aceso, {
    dir: partida.dir,
    andando: partida.para >= 0,
    passo: partida.p,
    luz: dia ? 1 : partida.luz,
    sono: !dia,
  });
}

// O aprendiz, em qualquer tela: no labirinto e na prévia dos ajustes
function desAprendiz(g, x, y, roupa, aceso, q) {
  const d = q.dir,
    b = q.andando && !calmo ? Math.sin(q.passo * Math.PI * 2) : 0,
    lado = d === 3 ? -1 : 1;
  const k = (c) => (aceso ? c : '#1c282b'),
    est = q.luz;
  g.save();
  g.translate(x, y);
  if (aceso) {
    g.fillStyle = 'rgba(8,12,12,.5)';
    oval(0.02, 0.015, 0.22, 0.075, g);
  }
  g.fillStyle = k('#2b211c');
  oval(-0.075, -0.005 + b * 0.02, 0.06, 0.038, g);
  oval(0.075, -0.005 - b * 0.02, 0.06, 0.038, g);
  const by = -Math.abs(b) * 0.02;
  g.translate(0, by);
  // capa
  g.fillStyle = k(roupa.escura);
  g.beginPath();
  g.moveTo(-0.09, -0.33);
  g.quadraticCurveTo(-0.2, -0.18, -0.215, -0.02);
  g.quadraticCurveTo(0, 0.055, 0.215, -0.02);
  g.quadraticCurveTo(0.2, -0.18, 0.09, -0.33);
  g.fill();
  if (aceso) {
    g.fillStyle = roupa.base;
    g.beginPath();
    g.moveTo(-0.07 + lado * 0.02, -0.33);
    g.quadraticCurveTo(-0.13 + lado * 0.05, -0.18, -0.13 + lado * 0.06, -0.005);
    g.quadraticCurveTo(lado * 0.1, 0.035, 0.13 + lado * 0.06, -0.005);
    g.quadraticCurveTo(0.12 + lado * 0.05, -0.18, 0.07 + lado * 0.02, -0.33);
    g.fill();
    g.strokeStyle = roupa.barra;
    g.lineWidth = 0.02;
    g.beginPath();
    g.moveTo(-0.205, -0.045);
    g.quadraticCurveTo(0, 0.03, 0.205, -0.045);
    g.stroke();
  }
  // capuz com ponta caída
  g.fillStyle = k(roupa.escura);
  g.beginPath();
  g.moveTo(-lado * 0.02, -0.6);
  g.quadraticCurveTo(-lado * 0.2, -0.62, -lado * 0.27, -0.44);
  g.quadraticCurveTo(-lado * 0.2, -0.46, -lado * 0.12, -0.36);
  g.fill();
  g.fillStyle = k(roupa.base);
  bola(g, 0, -0.42, 0.175);
  if (aceso) {
    g.fillStyle = roupa.clara;
    g.beginPath();
    g.ellipse(-0.05, -0.53, 0.075, 0.035, -0.4, 0, 7);
    g.fill();
  }
  if (d !== 0) {
    const fx = DX[d] * 0.055;
    if (aceso) {
      g.fillStyle = roupa.sombra;
      oval(fx, -0.4, 0.125, 0.125, g);
      g.fillStyle = '#f0c69a';
      oval(fx, -0.385, 0.105, 0.1, g);
      g.fillStyle = '#4b2a1a';
      g.beginPath();
      g.moveTo(fx - 0.105, -0.39);
      g.quadraticCurveTo(fx - 0.09, -0.5, fx, -0.5);
      g.quadraticCurveTo(fx + 0.09, -0.5, fx + 0.105, -0.39);
      g.quadraticCurveTo(fx + 0.05, -0.45, fx + 0.01, -0.425);
      g.quadraticCurveTo(fx - 0.05, -0.455, fx - 0.105, -0.39);
      g.fill();
      g.fillStyle = 'rgba(226,110,80,.5)';
      oval(fx - 0.062, -0.345, 0.022, 0.014, g);
      oval(fx + 0.062, -0.345, 0.022, 0.014, g);
    }
    const pisca = relog % 3.7 < 0.12;
    g.fillStyle = aceso ? '#241812' : '#e9dcc0';
    [-1, 1].forEach((l) => oval(fx + DX[d] * 0.02 + l * 0.042, -0.378, 0.015, pisca ? 0.004 : 0.025, g));
  }
  // vara de acendedor com a lanterna
  const vx = lado * 0.215,
    lx = lado * 0.335,
    ly = -0.42 + (calmo ? 0 : Math.sin(relog * 3) * 0.008) + b * 0.012;
  g.strokeStyle = k('#7a4f2b');
  g.lineWidth = 0.034;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(vx, 0.02);
  g.lineTo(vx, -0.6);
  g.quadraticCurveTo(vx + lado * 0.02, -0.67, lx, -0.63);
  g.stroke();
  g.lineWidth = 0.012;
  g.strokeStyle = k('#c9a24a');
  g.beginPath();
  g.moveTo(lx, -0.63);
  g.lineTo(lx, ly - 0.1);
  g.stroke();
  if (aceso) {
    g.fillStyle = '#f0c69a';
    bola(g, vx, -0.2, 0.034);
  }
  if (est && aceso) {
    g.fillStyle = est === 2 ? 'rgba(255,200,90,.34)' : 'rgba(255,170,70,.22)';
    bola(g, lx, ly, est === 2 ? 0.2 : 0.13);
  }
  g.fillStyle = k('#8a6a26');
  g.fillRect(lx - 0.062, ly + 0.075, 0.124, 0.025);
  g.beginPath();
  g.moveTo(lx - 0.068, ly - 0.075);
  g.lineTo(lx, ly - 0.125);
  g.lineTo(lx + 0.068, ly - 0.075);
  g.fill();
  if (est === 2) fagulha(g, lx, ly + 0.01, 0.088, 2, relog);
  else fagulha(g, lx, ly + 0.025, 0.052, est, relog);
  if (est < 2) {
    g.strokeStyle = k('#c9a24a');
    g.lineWidth = 0.012;
    g.beginPath();
    g.moveTo(lx - 0.055, ly - 0.075);
    g.lineTo(lx - 0.055, ly + 0.08);
    g.moveTo(lx + 0.055, ly - 0.075);
    g.lineTo(lx + 0.055, ly + 0.08);
    g.stroke();
  }
  if (est === 1 && !calmo && q.sono) {
    g.fillStyle = 'rgba(255,225,160,.8)';
    const z = (relog % 2) / 2;
    g.font = '600 .11px Grenze';
    g.globalAlpha = (1 - z) * (aceso ? 1 : 0);
    g.fillText('z', lx + 0.06 + z * 0.08, ly - 0.12 - z * 0.2);
    g.globalAlpha = 1;
  }
  g.restore();
}

function desEstatua(q, alfa) {
  // só anda quando ninguém vê
  const claro = '#cdd1c6',
    meia = '#a4aba3',
    sombra = '#7b8480',
    x = meio(q.c) + (partida.modo === 'dia' ? 0.2 : 0),
    y = meio(q.r) + 0.24,
    l = partida.x < x ? -1 : 1,
    p = q.pose;
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(8,12,12,.5)';
  oval(0.02, 0.02, 0.27, 0.08);
  ctx.fillStyle = sombra;
  ctx.fillRect(-0.2, -0.08, 0.4, 0.12);
  ctx.fillStyle = meia;
  ctx.fillRect(-0.22, -0.11, 0.44, 0.045);
  if (q.tipo === 2) {
    ctx.fillStyle = sombra;
    [-1, 1].forEach((k) => {
      ctx.beginPath();
      ctx.moveTo(k * 0.08, -0.5);
      ctx.quadraticCurveTo(k * 0.34, -0.78, k * 0.36, -0.42);
      ctx.quadraticCurveTo(k * 0.26, -0.44, k * 0.24, -0.32);
      ctx.quadraticCurveTo(k * 0.16, -0.36, k * 0.08, -0.26);
      ctx.fill();
    });
  } // asas
  ctx.fillStyle = claro;
  ctx.beginPath();
  ctx.moveTo(-0.09, -0.56);
  ctx.quadraticCurveTo(-0.17, -0.36, -0.16, -0.11);
  ctx.lineTo(0.16, -0.11);
  ctx.quadraticCurveTo(0.17, -0.36, 0.09, -0.56);
  ctx.fill();
  ctx.strokeStyle = meia;
  ctx.lineWidth = 0.022;
  ctx.beginPath();
  [-0.09, -0.02, 0.06].forEach((k) => {
    ctx.moveTo(k * 0.7, -0.42);
    ctx.quadraticCurveTo(k * 1.3, -0.28, k * 1.2, -0.12);
  });
  ctx.stroke();
  ctx.fillStyle = 'rgba(60,72,70,.35)';
  ctx.beginPath();
  ctx.moveTo(0.04, -0.56);
  ctx.quadraticCurveTo(0.17, -0.36, 0.16, -0.11);
  ctx.lineTo(0.09, -0.11);
  ctx.quadraticCurveTo(0.1, -0.36, 0.04, -0.56);
  ctx.fill();
  const braco = (a, b, c, d) => {
    ctx.strokeStyle = meia;
    ctx.lineWidth = 0.065;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(a < 0 || (a === 0 && c < 0) ? -0.1 : 0.1, -0.5);
    ctx.lineTo(a, b);
    ctx.lineTo(c, d);
    ctx.stroke();
    ctx.fillStyle = claro;
    bola(ctx, c, d, 0.038);
  };
  const cab = () => {
    ctx.fillStyle = claro;
    bola(ctx, l * 0.015, -0.67, 0.098);
    ctx.fillStyle = meia;
    if (q.tipo === 0) {
      ctx.beginPath();
      ctx.moveTo(-0.1, -0.72);
      ctx.lineTo(-0.11, -0.86);
      ctx.lineTo(-0.05, -0.79);
      ctx.lineTo(0, -0.88);
      ctx.lineTo(0.05, -0.79);
      ctx.lineTo(0.11, -0.86);
      ctx.lineTo(0.1, -0.72);
      ctx.fill();
    } else if (q.tipo === 1) {
      bola(ctx, -l * 0.07, -0.76, 0.055);
      ctx.beginPath();
      ctx.arc(l * 0.015, -0.69, 0.105, Math.PI, 0);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-0.08, -0.73);
      ctx.lineTo(-0.12, -0.86);
      ctx.lineTo(-0.02, -0.77);
      ctx.lineTo(0.06, -0.77);
      ctx.lineTo(0.14, -0.86);
      ctx.lineTo(0.1, -0.71);
      ctx.fill();
    }
    ctx.fillStyle = '#59635f';
    [-1, 1].forEach((k) => oval(l * 0.035 + k * 0.034, -0.665, 0.016, 0.02));
    ctx.fillRect(l * 0.035 - 0.02, -0.615, 0.04, 0.01);
  };
  cab();
  if (p === 0) {
    braco(-0.17, -0.38, 0.04, -0.36);
    braco(0.17, -0.38, -0.04, -0.33);
  } // braços cruzados
  else if (p === 1) {
    braco(l * 0.24, -0.5, l * 0.37, -0.52);
    braco(-l * 0.18, -0.36, -l * 0.15, -0.24);
  } // apontando para você
  else if (p === 2) {
    braco(-0.17, -0.5, -0.045, -0.665);
    braco(0.17, -0.5, 0.06, -0.665);
  } // cobrindo os olhos
  else {
    braco(-0.2, -0.62, -0.22, -0.8);
    braco(0.2, -0.62, 0.22, -0.8);
  } // braços erguidos
  ctx.strokeStyle = 'rgba(70,82,80,.6)';
  ctx.lineWidth = 0.011;
  ctx.beginPath();
  ctx.moveTo(-0.05, -0.5);
  ctx.lineTo(-0.02, -0.43);
  ctx.lineTo(-0.06, -0.37);
  ctx.stroke();
  ctx.restore();
}

function desMariposa(q, corpo, olhos) {
  const f = calmo ? 0.8 : 0.3 + 0.7 * Math.abs(Math.sin(relog * (q.st === 'vaga' ? 7 : 13) + q.f));
  ctx.save();
  ctx.translate(q.x, q.y);
  ctx.rotate(Math.max(-0.6, Math.min(0.6, q.vx * 0.25)));
  if (corpo > 0) {
    ctx.globalAlpha = corpo;
    [-1, 1].forEach((l) => {
      ctx.save();
      ctx.scale(l * f, 1);
      ctx.fillStyle = '#1d1724';
      ctx.strokeStyle = '#8276a0';
      ctx.lineWidth = 0.016;
      ctx.beginPath();
      ctx.moveTo(0, 0.02);
      ctx.bezierCurveTo(0.1, 0.06, 0.27, 0.1, 0.22, 0.26);
      ctx.bezierCurveTo(0.13, 0.28, 0.04, 0.18, 0, 0.1);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -0.06);
      ctx.bezierCurveTo(0.1, -0.26, 0.3, -0.33, 0.4, -0.2);
      ctx.bezierCurveTo(0.37, -0.04, 0.2, 0.07, 0, 0.05);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(130,118,160,.55)';
      ctx.beginPath();
      ctx.moveTo(0.02, -0.02);
      ctx.lineTo(0.3, -0.2);
      ctx.moveTo(0.02, 0);
      ctx.lineTo(0.3, -0.08);
      ctx.stroke();
      ctx.restore();
    });
    ctx.fillStyle = '#2e2638';
    oval(0, 0.03, 0.035, 0.13);
    bola(ctx, 0, -0.11, 0.04);
    ctx.strokeStyle = '#8276a0';
    ctx.lineWidth = 0.013;
    ctx.beginPath();
    ctx.moveTo(-0.01, -0.14);
    ctx.quadraticCurveTo(-0.06, -0.24, -0.12, -0.24);
    ctx.moveTo(0.01, -0.14);
    ctx.quadraticCurveTo(0.06, -0.24, 0.12, -0.24);
    ctx.stroke();
  }
  if (olhos > 0)
    [-1, 1].forEach((l) => {
      ctx.globalAlpha = olhos * 0.25;
      ctx.fillStyle = '#cdbcff';
      oval(l * f * 0.24, -0.16, 0.1 * f, 0.1);
      ctx.globalAlpha = olhos;
      oval(l * f * 0.24, -0.16, 0.042 * f, 0.042);
    });
  ctx.restore();
}

function desCarcereiro(q, luz) {
  // armadura vazia que arrasta correntes
  const anda = q.para >= 0 && q.st !== 'pedra',
    b = anda && !calmo ? Math.sin(q.p * Math.PI * 2) : 0,
    d = q.dir,
    l = d === 3 ? -1 : 1,
    fuga = q.st === 'recua';
  ctx.save();
  ctx.translate(q.x, q.y + 0.25);
  ctx.scale(1.13, 1.13);
  if (luz > 0) {
    ctx.globalAlpha = luz;
    ctx.fillStyle = 'rgba(8,12,12,.55)';
    oval(0, 0.01, 0.28, 0.085);
    ctx.strokeStyle = '#3a4244';
    ctx.lineWidth = 0.022;
    [-1, 1].forEach((k) => {
      for (let i = 0; i < 6; i++) {
        const e = i / 6;
        ctx.beginPath();
        ctx.ellipse(
          k * 0.24 - DX[d] * e * 0.3,
          -0.2 + Math.min(0.23, e * 0.5) - DY[d] * e * 0.12,
          i & 1 ? 0.012 : 0.026,
          0.022,
          0,
          0,
          7
        );
        ctx.stroke();
      }
    });
    ctx.fillStyle = '#3d474a';
    oval(-0.09, -0.01 + b * 0.025, 0.075, 0.05);
    oval(0.09, -0.01 - b * 0.025, 0.075, 0.05);
    ctx.fillStyle = '#556266';
    ctx.fillRect(-0.14, -0.17 + b * 0.02, 0.1, 0.15);
    ctx.fillRect(0.04, -0.17 - b * 0.02, 0.1, 0.15);
    ctx.translate(0, -Math.abs(b) * 0.018);
    ctx.fillStyle = '#5b2f28';
    ctx.beginPath();
    ctx.moveTo(-0.16, -0.3);
    ctx.lineTo(0.16, -0.3);
    ctx.lineTo(0.18, -0.1);
    ctx.lineTo(0.1, -0.14);
    ctx.lineTo(0.05, -0.07);
    ctx.lineTo(-0.03, -0.13);
    ctx.lineTo(-0.1, -0.07);
    ctx.lineTo(-0.18, -0.12);
    ctx.fill(); // saiote rasgado
    ctx.fillStyle = '#66747a';
    ctx.beginPath();
    ctx.moveTo(-0.2, -0.52);
    ctx.lineTo(0.2, -0.52);
    ctx.quadraticCurveTo(0.21, -0.34, 0.14, -0.26);
    ctx.lineTo(-0.14, -0.26);
    ctx.quadraticCurveTo(-0.21, -0.34, -0.2, -0.52);
    ctx.fill();
    ctx.fillStyle = '#8d9b9d';
    ctx.fillRect(-0.02, -0.51, 0.035, 0.24);
    ctx.fillStyle = '#9a5a34';
    oval(0.1, -0.35, 0.045, 0.03);
    oval(-0.13, -0.44, 0.03, 0.04);
    ctx.fillStyle = '#3d474a';
    ctx.fillRect(-0.15, -0.3, 0.3, 0.035);
    [-1, 1].forEach((k) => {
      const alto = fuga && k === l;
      ctx.strokeStyle = '#525f62';
      ctx.lineWidth = 0.075;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(k * 0.22, -0.46);
      if (alto) {
        ctx.lineTo(k * 0.27, -0.56);
        ctx.lineTo(k * 0.1, -0.7);
      } else ctx.lineTo(k * 0.25, -0.24 + k * b * 0.03);
      ctx.stroke();
      ctx.fillStyle = '#78868a';
      oval(k * 0.22, -0.49, 0.085, 0.065);
      ctx.fillStyle = '#4b5658';
      if (alto) bola(ctx, k * 0.1, -0.7, 0.05);
      else bola(ctx, k * 0.25, -0.22 + k * b * 0.03, 0.05);
    });
    ctx.fillStyle = '#0a0d0e';
    oval(0, -0.53, 0.1, 0.035); // vazio por dentro
    ctx.fillStyle = '#66747a';
    ctx.beginPath();
    ctx.moveTo(-0.135, -0.56);
    ctx.lineTo(-0.14, -0.72);
    ctx.quadraticCurveTo(-0.13, -0.83, 0, -0.85);
    ctx.quadraticCurveTo(0.13, -0.83, 0.14, -0.72);
    ctx.lineTo(0.135, -0.56);
    ctx.quadraticCurveTo(0, -0.52, -0.135, -0.56);
    ctx.fill();
    ctx.fillStyle = '#8d9b9d';
    ctx.beginPath();
    ctx.ellipse(-0.055, -0.785, 0.05, 0.022, -0.5, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#9a5a34';
    oval(0.09, -0.59, 0.035, 0.02);
    if (d !== 0) {
      ctx.fillStyle = '#0a0d0e';
      ctx.fillRect(-0.11 + DX[d] * 0.02, -0.735, 0.22, 0.055);
      ctx.fillStyle = '#4b5658';
      [-0.05, 0, 0.05].forEach((k) => ctx.fillRect(k - 0.008 + DX[d] * 0.02, -0.65, 0.016, 0.07));
    }
  } else ctx.translate(0, -Math.abs(b) * 0.018);
  if (d !== 0 || q.st === 'caca') {
    const f = q.st === 'caca' ? 1 : q.st === 'pedra' ? 0.35 : 0.55,
      pis = q.st !== 'caca' && relog % 4.3 < 0.15 ? 0.1 : 1; // olhos na fenda do elmo
    [-1, 1].forEach((k) => {
      const x = k * 0.05 + DX[d] * 0.03;
      ctx.globalAlpha = f * 0.2;
      ctx.fillStyle = '#ffd84a';
      oval(x, -0.708, 0.09, 0.07);
      ctx.globalAlpha = f;
      ctx.fillStyle = q.st === 'caca' ? '#ffe98a' : '#e8b83a';
      oval(x, -0.708, 0.026, 0.017 * pis);
    });
  }
  ctx.restore();
}

function desVagalumes() {
  if (partida.modo !== 'noite' || acende) return;
  const forca = [1, 0.35, 0.1][partida.luz],
    bx = (v, a, b) => Math.max(a, Math.min(b, v));
  const x0 = -ox / escala + 0.3,
    x1 = (larguraTela - ox) / escala - 0.3,
    y0 = -oy / escala + 0.3,
    y1 = (alturaTela - oy) / escala - 0.3;
  (partida.chaves.length ? partida.chaves : [mapa.fim]).forEach((a, k) => {
    const x = meio(a % mapa.C),
      y = meio((a / mapa.C) | 0);
    for (let i = 0; i < 4; i++) {
      const t = relog * (calmo ? 0.2 : 1) + i * 2.1 + k * 5,
        br = forca * (0.5 + 0.5 * Math.sin(t * 2.2));
      const fx = bx(x + Math.cos(t * 0.9 + i) * 0.3, x0, x1),
        fy = bx(y + Math.sin(t * 1.3 + i * 2) * 0.26, y0, y1); // fora da tela, brilham na borda
      ctx.fillStyle = 'rgba(214,255,120,' + br * 0.22 + ')';
      bola(ctx, fx, fy, 0.13);
      ctx.fillStyle = 'rgba(240,255,180,' + br + ')';
      bola(ctx, fx, fy, 0.034);
    }
  });
}

const estatuaEm = (c, r) => partida.modo === 'noite' && partida.est.some((q) => q.c === c && q.r === r);

function estatuas(dt) {
  // quem está na luz e à vista congela; no escuro, elas trocam de lugar
  partida.est.forEach((q) => {
    const x = meio(q.c),
      y = meio(q.r),
      perto = Math.abs(q.c - partida.c) + Math.abs(q.r - partida.r);
    if (enxerga(x, y, 0.2)) {
      q.t = Math.max(q.t, 0.5);
      if (q.andou && partida.tempo > 4) {
        q.andou = 0;
        falar('estatua');
      }
      return;
    }
    q.t -= dt * (partida.luz ? 0.7 : 1.5);
    if (perto < 2 && !partida.luz) q.t -= dt * 1.5;
    if (q.t > 0) return;
    q.t = 1.2 + Math.random() * 1.8;
    const eu = partida.r * mapa.C + partida.c,
      vou = partida.para < 0 ? eu : (partida.r + DY[partida.para]) * mapa.C + partida.c + DX[partida.para],
      dist = mapa.busca(q.r * mapa.C + q.c).dist,
      op = [];
    dist.forEach((v, a) => {
      if (
        v > 0 &&
        v < 4 &&
        a !== eu &&
        a !== vou &&
        a !== mapa.fim &&
        a !== 0 &&
        partida.chaves.indexOf(a) < 0 &&
        partida.oleos.indexOf(a) < 0 &&
        !estatuaEm(a % mapa.C, (a / mapa.C) | 0)
      )
        op.push(a);
    });
    if (!op.length) return;
    let a = op[(Math.random() * op.length) | 0];
    if (Math.random() < 0.3)
      a = op.reduce((i, j) =>
        Math.abs((j % mapa.C) - partida.c) + Math.abs(((j / mapa.C) | 0) - partida.r) <
        Math.abs((i % mapa.C) - partida.c) + Math.abs(((i / mapa.C) | 0) - partida.r)
          ? j
          : i
      );
    q.c = a % mapa.C;
    q.r = (a / mapa.C) | 0;
    q.pose = (Math.random() * 4) | 0;
    q.andou = 1;
    som('pedra', Math.max(0, 1 - perto / 7));
  });
}

function mariposas(dt) {
  // vagam sozinhas, caçam a luz, grudam na lanterna e se perdem no escuro
  let presas = 0;
  partida.mar.forEach((q) => {
    const lx = partida.x + (partida.dir === 3 ? -0.33 : 0.33),
      ly = partida.y - 0.2,
      dx = lx - q.x,
      dy = ly - q.y,
      d = Math.sqrt(dx * dx + dy * dy) || 0.001;
    const ve = partida.luz === 2 ? d < 7 : partida.luz === 1 ? d < 1.6 : false;
    let vx = 0,
      vy = 0;
    if (q.st === 'vaga') {
      const ax = q.ax - q.x,
        ay = q.ay - q.y,
        n = Math.sqrt(ax * ax + ay * ay);
      if (n < 0.4) {
        q.ax = Math.random() * mapa.C + 0.3;
        q.ay = Math.random() * mapa.R + 0.3;
      } else {
        vx = (ax / n) * 0.9;
        vy = (ay / n) * 0.9;
      }
      if (ve) {
        q.st = 'caca';
        if (!partida.viu.caca && tela === 'jogo') {
          partida.viu.caca = 1;
          avisar('Olhos lilás no escuro: uma mariposa viu a luz forte', 3);
        }
      }
    } else if (q.st === 'caca') {
      if (!ve) {
        q.st = 'vaga';
        q.ax = Math.random() * mapa.C + 0.3;
        q.ay = Math.random() * mapa.R + 0.3;
      } else {
        const s = partida.luz === 2 ? 2.5 : 1.5;
        vx = (dx / d) * s;
        vy = (dy / d) * s;
        if (d < 0.3) {
          q.st = 'gruda';
          q.t = 0;
          som('asas');
          falar('gole', !partida.viu.gole);
          partida.viu.gole = 1;
        }
      }
    } else if (q.st === 'gruda') {
      if (!partida.luz) {
        q.t += dt;
        if (q.t > 0.45) {
          q.st = 'foge';
          q.t = 2.6;
          falar('fuga', true);
        }
      } else {
        q.t = 0;
        presas++;
        partida.bat -= GOLE * dt;
      }
      q.x += (lx + Math.sin(relog * 5 + q.f) * 0.13 - q.x) * Math.min(1, dt * 9);
      q.y += (ly - 0.05 + Math.cos(relog * 4 + q.f) * 0.09 - q.y) * Math.min(1, dt * 9);
      q.vx = 0;
      return;
    } else {
      q.t -= dt;
      vx = (-dx / d) * 2.8;
      vy = (-dy / d) * 2.8;
      if (q.t <= 0) {
        q.st = 'vaga';
        q.ax = q.x;
        q.ay = q.y;
      }
    }
    q.vx += (vx - q.vx) * Math.min(1, dt * 3);
    q.vy += (vy - q.vy) * Math.min(1, dt * 3);
    q.x = Math.max(-0.2, Math.min(mapa.larg + 0.2, q.x + (q.vx + Math.sin(relog * 3 + q.f) * 0.5) * dt));
    q.y = Math.max(-0.2, Math.min(mapa.alt + 0.2, q.y + (q.vy + Math.cos(relog * 3.7 + q.f) * 0.5) * dt));
  });
  return presas;
}

function carcereiro(dt) {
  // fareja óleo no escuro; a luz fraca o congela, a forte o espanta, o sino o chama
  const k = partida.car;
  if (!k) return;
  if (partida.folga > 0) partida.folga -= dt;
  if (k.chamado > 0) k.chamado -= dt;
  if (k.foge > 0) k.foge -= dt;
  const dx = k.x - partida.x,
    dy = k.y - partida.y,
    d = Math.sqrt(dx * dx + dy * dy),
    eu = partida.r * mapa.C + partida.c,
    antes = k.st;
  const visto =
    partida.luz &&
    d < partida.raio + 0.5 &&
    feixe(partida.x, partida.y, Math.atan2(dy, dx), d + 0.1) >= d - 0.35;
  const cheiro = !partida.luz && partida.bat > 0 && partida.folga <= 0;
  if (k.foge > 0 || (visto && partida.luz === 2)) k.st = 'recua';
  else if (visto) k.st = 'pedra';
  else if (cheiro && k.perto <= CARC.faro) k.st = 'caca';
  else k.st = 'ronda';
  if (k.st !== antes) {
    if (k.st === 'caca' && !partida.viu.car) {
      partida.viu.car = 1;
      avisar('Correntes se arrastando. Alguém farejou seu óleo no escuro.', 3.2);
    }
    if (k.st === 'pedra') (falar('parou', !partida.viu.parou), (partida.viu.parou = 1));
    if (k.st === 'recua' && k.foge <= 0) (falar('corre', !partida.viu.corre), (partida.viu.corre = 1));
    if (k.st === 'recua' && k.para >= 0 && DX[k.para] * -dx + DY[k.para] * -dy > 0) {
      k.c += DX[k.para];
      k.r += DY[k.para];
      k.para = (k.para + 2) % 4;
      k.p = 1 - k.p;
    } // dá meia-volta no meio do passo
  }
  if (visto && partida.luz === 2) k.foge = Math.max(k.foge, 1.6);
  if (k.st === 'pedra') {
    k.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 1) : 2;
    return;
  } // congela encarando você
  if (k.para < 0) {
    const a = k.r * mapa.C + k.c,
      b = mapa.busca(eu);
    k.perto = b.dist[a];
    let vai = -1;
    if (k.st === 'recua') {
      let n = b.dist[a];
      for (let e = 0; e < 4; e++)
        if (mapa.livre(k.c, k.r, e)) {
          const v = b.dist[(k.r + DY[e]) * mapa.C + k.c + DX[e]];
          if (v > n) {
            n = v;
            vai = e;
          }
        }
    } else {
      let alvo = eu,
        ant = b.ant;
      if (k.st === 'ronda') {
        if (k.alvo === a) {
          k.alvo = (Math.random() * mapa.C * mapa.R) | 0;
          k.chamado = 0;
        }
        alvo = k.alvo;
        ant = mapa.busca(alvo).ant;
      }
      const n = a === alvo ? -1 : ant[a];
      if (n >= 0)
        for (let e = 0; e < 4; e++)
          if ((k.r + DY[e]) * mapa.C + k.c + DX[e] === n && mapa.livre(k.c, k.r, e)) vai = e;
    }
    if (vai >= 0) {
      k.para = vai;
      k.dir = vai;
      k.p = 0;
      som('corrente', Math.max(0, 1 - d / 9) * (k.st === 'caca' ? 1 : 0.55));
    }
  }
  if (k.para >= 0) {
    k.p += dt * (k.st === 'ronda' && k.chamado <= 0 ? CARC.ronda : CARC.caca);
    const f = Math.min(1, k.p);
    k.x = meio(k.c) + DX[k.para] * f;
    k.y = meio(k.r) + DY[k.para] * f;
    if (k.p >= 1) {
      k.c += DX[k.para];
      k.r += DY[k.para];
      k.para = -1;
    }
  }
  if (cheiro && d < 0.5) {
    // alcançou: derruba a lanterna e derrama óleo, mas não tira vida
    partida.bat = Math.max(0.02, partida.bat - CARC.derrama);
    partida.luz = 1;
    partida.folga = 6;
    k.foge = 4;
    partida.abalo = calmo ? 0 : 0.5;
    partida.manchas.push([partida.x, partida.y + 0.16]);
    som('queda');
    falar('queda', true);
    for (let i = 0; i < 16; i++) solta(partida.x, partida.y, '#f0982b', 1.6);
  }
}
