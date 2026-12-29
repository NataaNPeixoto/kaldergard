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
  if (dia || acende >= 1) {
    tudo(1);
    desObjetos();
    if (lugarAtual.id !== 'jardim') {
      ctx.fillStyle = 'rgba(20,16,10,.08)';
      ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    }
    desTochas(1);
  } else {
    janelas.forEach((q, i) => {
      const t = (relog * 0.5 + i * 1.7) % 7,
        k = partida.car; // os olhos nas celas denunciam por onde o Carcereiro passa
      if (k && Math.abs(q[0] - k.x) < 2.3 && Math.abs(q[1] - k.y) < 1.8) {
        ctx.fillStyle = 'rgba(214,200,120,' + (t % 0.7 < 0.08 ? 0 : 0.75) + ')';
        oval(q[0] - 0.035, q[1], 0.014, 0.018);
        oval(q[0] + 0.035, q[1], 0.014, 0.018);
      }
    });
    if (R0 > 0.05) {
      const treme = calmo
        ? 1
        : 1 +
          Math.sin(relog * 11) * 0.008 +
          (partida.bat < 0.15 ? Math.sin(relog * 37) * Math.sin(relog * 5) * 0.09 : 0);
      const R = R0 * treme,
        x0 = partida.x - R,
        y0 = partida.y - R,
        D = 2 * R,
        forte = R0 > 2.6;
      ctx.save();
      ctx.beginPath();
      ctx.arc(partida.x, partida.y, R, 0, 7);
      ctx.clip();
      pedaco(arte, 1, x0, y0, x0 + D, y0 + D);
      desObjetos(); // clarão ao redor: contorno das paredes próximas
      const h = ctx.createRadialGradient(partida.x, partida.y, 0, partida.x, partida.y, R);
      h.addColorStop(0, 'rgba(7,11,13,.5)');
      h.addColorStop(0.6, 'rgba(7,11,13,.7)');
      h.addColorStop(0.96, 'rgba(7,11,13,1)');
      ctx.fillStyle = h;
      ctx.fillRect(x0, y0, D, D);
      ctx.restore();
      ctx.strokeStyle = '#070b0d';
      ctx.lineWidth = 0.05;
      ctx.beginPath();
      ctx.arc(partida.x, partida.y, R, 0, 7);
      ctx.stroke();
      ctx.save();
      areaLuz(partida.x, partida.y, R);
      ctx.clip();
      pedaco(arte, 1, x0, y0, x0 + D, y0 + D);
      desObjetos(); // facho direto: não atravessa paredes
      const g = ctx.createRadialGradient(partida.x, partida.y - 0.1, 0, partida.x, partida.y, R);
      g.addColorStop(0, forte ? 'rgba(255,190,90,.2)' : 'rgba(255,150,60,.14)');
      g.addColorStop(0.4, forte ? 'rgba(190,100,30,.16)' : 'rgba(80,44,16,.36)');
      g.addColorStop(0.75, 'rgba(20,16,14,.74)');
      g.addColorStop(0.96, 'rgba(7,11,13,1)');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, D, D);
      ctx.restore();
    }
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
    partida.mar.forEach((q) =>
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
    retrato($('rosto'));
    if (!teclado) retrato($('okc'));
  }
}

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
