/* Desenho: monta o quadro completo a cada atualização. */
'use strict';

function linhaCaminho(lista, cor, dx, prog) {
  const n = (lista.length - 1) * prog,
    k = Math.floor(n),
    Y = 0.12;
  ctx.strokeStyle = cor;
  ctx.lineWidth = 0.1;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= k; i++)
    ctx.lineTo(meio(lista[i] % mapa.C) + dx, meio((lista[i] / mapa.C) | 0) + Y + dx);
  if (k < lista.length - 1) {
    const a = lista[k],
      b = lista[k + 1],
      f = n - k;
    ctx.lineTo(
      meio((a % mapa.C) + ((b % mapa.C) - (a % mapa.C)) * f) + dx,
      meio(((a / mapa.C) | 0) + (((b / mapa.C) | 0) - ((a / mapa.C) | 0)) * f) + Y + dx
    );
  }
  ctx.stroke();
}

/* A lanterna. O cenário é pintado uma vez só, e a escuridão vai por cima, feita à parte numa
   imagem pequena que é ampliada. Recortar o cenário pelo contorno da luz (clip) daria o mesmo
   resultado, mas o chip de uma TV leva várias vezes mais tempo */
const LADO = 288,
  breu = document.createElement('canvas'),
  bx = breu.getContext('2d');
breu.width = breu.height = LADO;

let tons = { chave: '' };

// Degradês por tamanho de luz: base (longe escurece), brilho (onde a luz bate), sombra (atrás das paredes)
function degrades(R, forte) {
  const chave = R.toFixed(2) + forte;
  if (tons.chave === chave) return tons;
  const faz = (l) => {
    const g = bx.createRadialGradient(0, 0, 0, 0, 0, R);
    l.forEach((q) => g.addColorStop(q[0], 'rgba(' + q[1] + ')'));
    return g;
  };
  const noite = (l) => faz(l.map((q) => [q[0], '7,11,13,' + q[1]]));
  tons = forte
    ? {
        base: noite([
          [0.4, 0],
          [0.75, 0.7],
          [0.96, 1],
        ]),
        brilho: faz([
          [0, '255,190,90,.2'],
          [0.4, '190,100,30,.16'],
          [0.75, '80,38,19,.13'],
          [0.96, '80,38,19,0'],
        ]),
        sombra: noite([
          [0, 0.5],
          [0.4, 0.63],
          [0.6, 0.5],
          [0.75, 0.42],
          [0.96, 0.4],
        ]),
      }
    : {
        base: noite([
          [0, 0],
          [0.4, 0.25],
          [0.75, 0.72],
          [0.96, 1],
        ]),
        brilho: faz([
          [0, '255,150,60,.14'],
          [0.4, '182,90,20,.15'],
          [0.75, '144,63,24,.07'],
          [0.96, '144,63,24,0'],
        ]),
        sombra: noite([
          [0, 0.5],
          [0.4, 0.51],
          [0.6, 0.38],
          [0.75, 0.375],
          [0.96, 0.35],
        ]),
      };
  tons.chave = chave;
  return tons;
}

function desLanterna(R, forte) {
  const q = degrades(R, forte),
    M = areaLuz(partida.x, partida.y, R), // meio lado do quadrado iluminado, em casas
    k = LADO / (2 * M);
  // a escuridão, na imagem pequena
  bx.setTransform(1, 0, 0, 1, 0, 0);
  bx.clearRect(0, 0, LADO, LADO);
  bx.setTransform(k, 0, 0, k, LADO / 2, LADO / 2);
  bx.fillStyle = q.base;
  bx.fillRect(-M, -M, 2 * M, 2 * M);
  bx.beginPath();
  bx.moveTo(area.x[0], area.y[0]);
  for (let i = 1; i < area.n; i++) bx.lineTo(area.x[i], area.y[i]);
  bx.closePath();
  bx.fillStyle = q.brilho;
  bx.fill();
  bx.rect(-M - 1, -M - 1, 2 * M + 2, 2 * M + 2);
  bx.fillStyle = q.sombra;
  bx.fill('evenodd');
  // o cenário em volta do aprendiz, em pontos inteiros da tela, e a escuridão por cima
  const x0 = Math.round((partida.x - M) * escala + ox),
    y0 = Math.round((partida.y - M) * escala + oy),
    n = Math.round(2 * M * escala),
    x = (x0 - ox) / escala,
    y = (y0 - oy) / escala;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.beginPath();
  ctx.rect(x0, y0, n, n);
  ctx.clip();
  ctx.setTransform(escala, 0, 0, escala, ox, oy);
  pedaco(arte, 1, x - 0.1, y - 0.1, x + 2 * M + 0.1, y + 2 * M + 0.1);
  vista(x, y, x + 2 * M, y + 2 * M);
  desObjetos();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(breu, x0, y0, n, n);
  ctx.restore();
}

function desenhar() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#070b0d';
  ctx.fillRect(0, 0, larguraTela, alturaTela);
  if (tela === 'ajustes') desPrevia();
  if (tela === 'menu' || (FICHAS.indexOf(tela) >= 0 && voltarPara === 'menu')) return desCastelo();
  if (!mapa || !partida || tela === 'pausa' || FICHAS.indexOf(tela) >= 0) return;
  ctx.setTransform(escala, 0, 0, escala, ox, oy);
  const X0 = -ox / escala,
    Y0 = -oy / escala,
    X1 = X0 + larguraTela / escala,
    Y1 = Y0 + alturaTela / escala,
    dia = partida.modo === 'dia',
    R0 = partida.raio,
    longe = (q) => Math.sqrt((q.x - partida.x) * (q.x - partida.x) + (q.y - partida.y) * (q.y - partida.y));
  const tudo = (a) => {
    ctx.globalAlpha = a;
    ctx.fillStyle = lugarAtual.id === 'jardim' ? '#10261a' : TEMAS[lugarAtual.id].fora;
    ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    pedaco(arte, 1, X0, Y0, X1, Y1);
    ctx.globalAlpha = 1;
  };
  vista(X0, Y0, X1, Y1);
  if (dia || acende >= 1) {
    tudo(1);
    desObjetos();
    if (lugarAtual.id !== 'jardim') {
      ctx.fillStyle = 'rgba(20,16,10,.08)';
      ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    }
    desTochas(1);
  } else {
    if (R0 > 0.05) {
      const treme = calmo
        ? 1
        : 1 +
          Math.sin(relog * 11) * 0.008 +
          (partida.bat < 0.15 ? Math.sin(relog * 37) * Math.sin(relog * 5) * 0.09 : 0);
      desLanterna(R0 * treme, R0 > 2.6);
      vista(X0, Y0, X1, Y1);
    }
    const guarda = partida.car; // os olhos nas celas denunciam por onde o Carcereiro passa
    if (guarda)
      janelas.forEach((q, i) => {
        if (Math.abs(q[0] - guarda.x) >= 2.3 || Math.abs(q[1] - guarda.y) >= 1.8) return;
        if (longe({ x: q[0], y: q[1] }) < R0) return;
        ctx.fillStyle = 'rgba(214,200,120,' + (((relog * 0.5 + i * 1.7) % 7) % 0.7 < 0.08 ? 0 : 0.75) + ')';
        oval(q[0] - 0.035, q[1], 0.014, 0.018);
        oval(q[0] + 0.035, q[1], 0.014, 0.018);
      });
    if (partida.eco) {
      const e = partida.eco,
        on = Math.min(1, e.t / 0.8),
        r = SINO.raio * on,
        al = Math.max(0, 1 - e.t / SINO.dura); // eco do sino
      ctx.save();
      ctx.beginPath();
      ctx.arc(e.x, e.y, r, 0, 7);
      ctx.clip();
      ctx.globalAlpha = al;
      pedaco(linhas, 0.5, e.x - r, e.y - r, e.x + r, e.y + r);
      ctx.restore();
      if (on < 1)
        [0, 0.35, 0.7].forEach((k) => {
          if (r > k) {
            ctx.strokeStyle = 'rgba(190,235,255,' + (0.8 - k) * (1 - on) + ')';
            ctx.lineWidth = 0.05;
            ctx.beginPath();
            ctx.arc(e.x, e.y, r - k, 0, 7);
            ctx.stroke();
          }
        });
    }
    partida.tatos.forEach((t) => {
      ctx.globalAlpha = Math.max(0, t.v) * 0.75;
      pedaco(arte, 1, t.x, t.y, t.x + t.w, t.y + t.h);
    });
    ctx.globalAlpha = 1;
    if (lugarAtual.centro && !partida.chaves.length && !acende) {
      const b = 0.35 + 0.12 * Math.sin(relog * 2);
      ctx.fillStyle = 'rgba(255,190,90,' + b * 0.3 + ')';
      bola(ctx, meio(mapa.fim % mapa.C), meio((mapa.fim / mapa.C) | 0) - 0.1, 0.8);
      ctx.globalAlpha = b + 0.3;
      desChama(true);
      ctx.globalAlpha = 1;
    } // a chama desperta e brilha de longe
    if (acende) {
      tudo(acende);
      ctx.globalAlpha = acende;
      desObjetos();
      desTochas(acende);
    }
  }
  desGiz();
  desFio();
  if (tela === 'fim' && traco) {
    linhaCaminho(partida.trilha, '#ff8a2b', lugarAtual.cercas ? 0 : -0.08, traco);
    if (!lugarAtual.cercas) linhaCaminho(mapa.menor, '#ffffff', 0.08, traco);
  }
  desVagalumes();
  const cena = [{ y: partida.y, f: () => desPessoa(dia || partida.luz > 0 || acende > 0.5) }],
    lume = (d) => (R0 > 0.3 ? Math.max(0, Math.min(1, 2 - (2 * d) / (R0 + 0.5))) : 0),
    k = partida.car; // quem está mais ao sul aparece na frente
  partida.est.forEach((q) => {
    const x = meio(q.c),
      y = meio(q.r),
      a = dia || acende ? 1 : lume(longe({ x, y })) * (enxerga(x, y, 0.3) ? 1 : 0.35);
    if (a > 0) cena.push({ y, f: () => desEstatua(q, a) });
  });
  if (k && !acende) cena.push({ y: k.y, f: () => desCarcereiro(k, lume(longe(k))) });
  cena.sort((a, b) => a.y - b.y).forEach((c) => c.f());
  if (k && !acende && k.st === 'caca') {
    const x = Math.max(X0 + 0.25, Math.min(X1 - 0.25, k.x)),
      y = Math.max(Y0 + 0.25, Math.min(Y1 - 0.25, k.y - 0.45)); // fora da tela, os olhos espiam pela borda
    if (x !== k.x || y !== k.y - 0.45)
      [-1, 1].forEach((e) => {
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = '#ffd84a';
        oval(x + e * 0.05, y, 0.09, 0.07);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffe98a';
        oval(x + e * 0.05, y, 0.026, 0.017);
      });
  }
  if (!dia && !acende)
    partida.mar.forEach(
      (q) =>
        naVista(q.x, q.y) &&
        desMariposa(
          q,
          R0 > 0.3 ? Math.max(0, Math.min(1, 1.5 - (1.5 * longe(q)) / R0)) : 0,
          q.st === 'caca' || q.st === 'gruda' ? 0.95 : q.st === 'foge' ? 0.3 : 0.16
        )
    );
  faiscas.forEach((f) => {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.v * 2));
    ctx.fillStyle = f.cor;
    bola(ctx, f.x, f.y, f.r);
  });
  ctx.globalAlpha = 1;
  if (tela === 'jogo' || tela === 'magia') {
    // o retrato da Fagulha não precisa de 60 quadros por segundo
    const est = partida.luz + (okT > 0 ? relog : 0);
    if (est !== retratoEst || relog - retratoT > 0.08 || relog < retratoT) {
      retratoEst = est;
      retratoT = relog;
      retrato($('rosto'));
      if (!teclado) retrato($('okc'));
    }
  }
}

let retratoT = 0,
  retratoEst = -1;

function retrato(c) {
  const g = c.getContext('2d'),
    n = c.width;
  g.clearRect(0, 0, n, n);
  const est = partida.modo === 'dia' ? 2 : partida.luz;
  fagulha(g, n / 2, n * (est === 2 ? 0.6 : 0.54), n * (est === 2 ? 0.31 : 0.34), est, relog);
  if (okT > 0.12 && !okFeito) {
    g.strokeStyle = '#a9e3ff';
    g.lineWidth = n * 0.06;
    g.beginPath();
    g.arc(n / 2, n / 2, n * 0.46, -1.57, -1.57 + Math.min(1, okT / 0.45) * 6.28);
    g.stroke();
  }
}

// O aprendiz andando na tela de ajustes, já com a roupa escolhida
function desPrevia() {
  const c = $('previa'),
    g = c.getContext('2d'),
    k = c.width / 1.05;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.setTransform(k, 0, 0, k, c.width / 2 - k * 0.04, c.height * 0.9);
  desAprendiz(g, 0, 0, roupaAtual(), true, {
    dir: [2, 1, 2, 3][((relog / 1.6) | 0) % 4],
    andando: true,
    passo: (relog * 2) % 1,
    luz: 2,
    sono: false,
  });
}
