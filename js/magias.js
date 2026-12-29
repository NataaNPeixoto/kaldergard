/* Magias: giz encantado, sino e fio de luz. */
'use strict';

const icone = (i) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + MAGIAS[i].ic + '</svg>';

function desGiz() {
  partida.giz.forEach((q) => {
    ctx.save();
    ctx.translate(meio(q.a % mapa.C), meio((q.a / mapa.C) | 0) + 0.12);
    ctx.rotate((q.d * Math.PI) / 2);
    ctx.lineCap = ctx.lineJoin = 'round';
    [
      ['rgba(143,240,216,.22)', 0.12],
      ['#a9ffe9', 0.04],
    ].forEach((f) => {
      ctx.strokeStyle = f[0];
      ctx.lineWidth = f[1];
      ctx.beginPath();
      ctx.moveTo(0, 0.14);
      ctx.lineTo(0, -0.13);
      ctx.moveTo(-0.1, -0.03);
      ctx.lineTo(0, -0.14);
      ctx.lineTo(0.1, -0.03);
      ctx.stroke();
    });
    ctx.restore();
  });
}

function desFio() {
  const f = partida.fio;
  if (!f) return;
  const l = f.l,
    n = Math.min(l.length - 1, f.t * 14),
    al = Math.min(1, (FIO.dura - f.t) * 1.2);
  if (n <= 0) return;
  ctx.lineCap = ctx.lineJoin = 'round';
  [
    ['rgba(255,200,90,.22)', 0.17],
    ['#ffe9a8', 0.035],
  ].forEach((e) => {
    ctx.globalAlpha = al;
    ctx.strokeStyle = e[0];
    ctx.lineWidth = e[1];
    ctx.beginPath();
    ctx.moveTo(partida.x, partida.y + 0.1);
    for (let i = l[0] === partida.r * mapa.C + partida.c ? 1 : 0; i <= n; i++) {
      const o = calmo ? 0 : Math.sin(relog * 4 + i * 1.3) * 0.05;
      ctx.lineTo(meio(l[i] % mapa.C) + o, meio((l[i] / mapa.C) | 0) + 0.1 + o);
    }
    ctx.stroke();
  });
  const k = l[Math.floor(n)];
  ctx.fillStyle = '#fff6d5';
  bola(ctx, meio(k % mapa.C), meio((k / mapa.C) | 0) + 0.1, 0.06 + (calmo ? 0 : Math.sin(relog * 9) * 0.015));
  ctx.globalAlpha = 1;
}

function usarMagia(i) {
  if (partida.esp[i] > 0) {
    avisar(MAGIAS[i].nome + ' ainda descansa: ' + Math.ceil(partida.esp[i]) + ' s');
    return;
  }
  partida.esp[i] = MAGIAS[i].espera;
  if (i === 0) {
    const a = partida.r * mapa.C + partida.c;
    partida.giz = partida.giz.filter((q) => q.a !== a);
    partida.giz.push({ a, d: partida.dir });
    if (partida.giz.length > 14) partida.giz.shift();
    som('giz');
  }
  if (i === 1) {
    partida.eco = { x: partida.x, y: partida.y, t: 0 };
    som('sino');
    partida.mar.forEach((q) => {
      const dx = q.x - partida.x,
        dy = q.y - partida.y;
      if (dx * dx + dy * dy < SINO.raio * SINO.raio) {
        q.st = 'foge';
        q.t = 3.5;
      }
    });
    if (partida.car) {
      partida.car.alvo = partida.r * mapa.C + partida.c;
      partida.car.chamado = 9;
    }
  }
  if (i === 2) {
    tecerFio();
    som('fio');
  }
  hud();
}

function tecerFio() {
  // caminho até o objetivo mais próximo
  const eu = partida.r * mapa.C + partida.c,
    b = mapa.busca(eu);
  let alvo = mapa.fim;
  if (partida.chaves.length) alvo = partida.chaves.reduce((x, y) => (b.dist[y] < b.dist[x] ? y : x));
  const l = [];
  for (let a = alvo; a >= 0; a = b.ant[a]) l.push(a);
  l.reverse();
  partida.fio = { l: l.slice(0, FIO.alcance), t: partida.fio ? partida.fio.t : 0 };
}

function magia() {
  // segurar OK: uma magia só, usa direto; mais de uma, abre a escolha
  if (tela !== 'jogo') return;
  const n = quantas(pref.lugar);
  if (n === 1) return usarMagia(0);
  tela = 'magia';
  segurando.length = 0;
  apontar(-1);
  $('aviso').className = '';
  $('magia').innerHTML = MAGIAS.slice(0, n)
    .map(
      (q, i) =>
        '<button data-i="' +
        i +
        '"' +
        (partida.esp[i] > 0 ? ' class="descansa"' : '') +
        '>' +
        icone(i) +
        '<b>' +
        q.nome +
        '</b><small>' +
        (partida.esp[i] > 0 ? 'Descansa mais ' + Math.ceil(partida.esp[i]) + ' s' : q.det) +
        '</small></button>'
    )
    .join('');
  $('magia').hidden = false;
  const f = $('magia').querySelector('button:not(.descansa)') || $('magia').firstElementChild;
  if (teclado) f.focus();
}

function fecharMagia(i) {
  if (tela !== 'magia') return;
  $('magia').hidden = true;
  tela = 'jogo';
  if (document.activeElement) document.activeElement.blur();
  if (i >= 0) usarMagia(i);
}

$('magia').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  fecharMagia(b ? +b.getAttribute('data-i') : -1);
});
