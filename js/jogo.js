/* Jogo: regras da partida e laço principal. É o último arquivo a carregar. */
'use strict';

function trocarLuz() {
  if (tela !== 'jogo' || partida.modo !== 'noite') return;
  if (partida.bat <= 0) {
    avisar('Sem óleo. Procure um frasco ou siga no tato.');
    som('tranca');
    return;
  }
  partida.luz = partida.luz === 1 ? 2 : partida.luz === 2 ? 0 : 1;
  som('clique');
  falar(['apagada', 'fraca', 'forte'][partida.luz]);
  if (partida.luz === 2)
    for (let i = 0; i < 8; i++)
      solta(partida.x + (partida.dir === 3 ? -0.33 : 0.33), partida.y - 0.2, '#ffb52e', 1.1);
  hud();
}

function solta(x, y, cor, v) {
  if (!calmo)
    faiscas.push({
      x,
      y,
      vx: (Math.random() - 0.5) * v,
      vy: -Math.random() * v,
      v: 0.5 + Math.random() * 0.4,
      r: 0.012 + Math.random() * 0.016,
      cor,
    });
}

function chegou() {
  const a = partida.r * mapa.C + partida.c;
  partida.passos++;
  partida.trilha.push(a);
  partida.pisado[a] = 1;
  som('passo');
  let i = partida.oleos.indexOf(a);
  if (i >= 0 && partida.modo === 'noite') {
    partida.oleos.splice(i, 1);
    const vazia = partida.bat <= 0;
    partida.bat = Math.min(1, partida.bat + RECARGA);
    if (vazia) partida.luz = 1;
    som('oleo');
    falar('oleo', true);
  }
  i = partida.chaves.indexOf(a);
  if (i >= 0) {
    partida.chaves.splice(i, 1);
    som('chave');
    const f = partida.chaves.length;
    avisar(
      lugarAtual.centro
        ? f
          ? 'Uma flor de luz! Falta 1.'
          : 'As flores acordaram a chama! Vá ao centro do jardim.'
        : f
          ? 'Uma chave! Falta 1.'
          : 'A chave! Agora ache a porta.',
      3
    );
  }
  if (a === mapa.fim) {
    if (!partida.chaves.length) return vencer();
    som('tranca');
    avisar(
      lugarAtual.centro
        ? 'A chama dorme. Traga as flores de luz para acordá-la.'
        : 'A porta está trancada. Siga os vaga-lumes até a chave.',
      3
    );
  }
  if (lugarAtual.cercas && --partida.cerca <= 0) cercaViva();
  hud();
}

const passa = (c, r, d) => mapa.livre(c, r, d) && !estatuaEm(c + DX[d], r + DY[d]);

function cercaViva() {
  // fecha uma passagem atrás de você e, se isolar algo, abre outra: sempre sobra caminho
  partida.cerca = (8 + Math.random() * 6) | 0;
  const l = partida.trilha,
    n = l.length;
  for (let k = n - 2; k > Math.max(0, n - 7); k--) {
    const a = l[k],
      b = l[k - 1],
      c = a % mapa.C,
      r = (a / mapa.C) | 0,
      eu = partida.r * mapa.C + partida.c;
    if (a === eu || b === eu) continue;
    const d = [0, 1, 2, 3].filter((e) => (r + DY[e]) * mapa.C + c + DX[e] === b)[0];
    if (d === undefined || !mapa.livre(c, r, d)) continue;
    const u = mapa.entre(c, r, d);
    virarCerca(u, true);
    const dist = mapa.busca(eu).dist,
      op = [];
    if (dist.some((v) => v < 0)) {
      for (let q = 0; q < dist.length; q++)
        if (dist[q] >= 0)
          for (let e = 0; e < 4; e++) {
            const x = (q % mapa.C) + DX[e],
              y = ((q / mapa.C) | 0) + DY[e];
            if (x < 0 || y < 0 || x >= mapa.C || y >= mapa.R || dist[y * mapa.C + x] >= 0) continue;
            const w = mapa.entre(q % mapa.C, (q / mapa.C) | 0, e);
            if (w !== u)
              op.push([w, Math.abs((q % mapa.C) - partida.c) + Math.abs(((q / mapa.C) | 0) - partida.r)]);
          }
      if (!op.length) {
        virarCerca(u, false);
        return;
      }
      const longe = op.filter((o) => o[1] > 2),
        lista = longe.length ? longe : op;
      virarCerca(lista[(Math.random() * lista.length) | 0][0], false);
    }
    som('folhas');
    falar('cerca', !partida.viu.cerca);
    partida.viu.cerca = 1;
    const x = borda(u % mapa.GW) + 0.2,
      y = borda((u / mapa.GW) | 0) + 0.2;
    for (let e = 0; e < 14; e++)
      solta(x + Math.random() * 0.5, y + Math.random() * 0.3, ['#6bb560', '#2f7d45', '#a8d68f'][e % 3], 1.4);
    if (partida.fio) tecerFio();
    return;
  }
}

function falsas(dt) {
  // luz forte e à vista desmascara o corredor falso; esbarrar nele também
  Object.keys(mapa.trava).forEach((u) => {
    const q = mapa.trava[u];
    if (q.rev >= 1) return;
    if (partida.modo === 'dia') {
      q.rev = 1;
      return;
    }
    if (!q.vai && partida.luz === 2) {
      const i = u % mapa.GW,
        j = (u / mapa.GW) | 0;
      if (enxerga((borda(i) + borda(i + 1)) / 2, (borda(j) + borda(j + 1)) / 2, -0.2)) {
        q.vai = 1;
        som('sussurro');
        falar('falsa', !partida.viu.falsa);
        partida.viu.falsa = 1;
      }
    }
    if (q.vai) q.rev = Math.min(1, q.rev + dt * 2.2);
  });
}

function tato(d) {
  const falso = mapa.trava[mapa.entre(partida.c, partida.r, d)];
  if (mapa.livre(partida.c, partida.r, d)) {
    som('pedra', 0.5);
    avisar('Uma estátua no caminho. Apague a luz por um instante.', 2.8);
    return;
  }
  if (falso && !falso.vai) {
    falso.vai = 1;
    som('sussurro');
    falar('falsa', true);
    partida.viu.falsa = 1;
    return;
  }
  som('parede');
  if (partida.modo !== 'noite') return;
  const i = 2 * partida.c + 1 + DX[d],
    j = 2 * partida.r + 1 + DY[d],
    f = 0.04,
    x = borda(i) - f,
    y = borda(j) - f;
  partida.tatos.push({ x, y, w: borda(i + 1) + f - x, h: borda(j + 1) + (d === 0 ? FRENTE : f) - y, v: 1 });
}

let ultimaBatida = -1;

function mover(dt, escolhe) {
  if (partida.para < 0) {
    const d = escolhe();
    if (d >= 0) {
      partida.dir = d;
      if (passa(partida.c, partida.r, d)) {
        partida.para = d;
        partida.p = 0;
        ultimaBatida = -1;
      }
    }
  }
  if (partida.para >= 0) {
    partida.p += dt * VEL;
    const d = partida.para,
      k = Math.min(1, partida.p);
    partida.x = meio(partida.c) + DX[d] * k;
    partida.y = meio(partida.r) + DY[d] * k;
    if (partida.p >= 1) {
      partida.c += DX[d];
      partida.r += DY[d];
      partida.para = -1;
      return true;
    }
  }
  return false;
}

function direcao() {
  const lista = toque >= 0 ? segurando.concat(toque) : segurando;
  let d = partida.fila;
  partida.fila = -1;
  if (d >= 0 && passa(partida.c, partida.r, d)) return d;
  for (let i = lista.length; i--;) if (passa(partida.c, partida.r, lista[i])) return lista[i];
  if (d < 0 && lista.length) d = lista[lista.length - 1];
  if (d >= 0 && ultimaBatida !== d) {
    ultimaBatida = d;
    tato(d);
  }
  return d;
}

function goteiras(dt) {
  mapa.gotas.forEach((q) => {
    const t = (relog + q.ini) % q.per;
    if (t >= dt) return; // caiu agora
    const x = meio(q.a % mapa.C),
      y = meio((q.a / mapa.C) | 0),
      d = Math.sqrt((x - partida.x) * (x - partida.x) + (y - partida.y) * (y - partida.y));
    som('gota', Math.max(0, 1 - d / 5));
    if (d < 0.5 && partida.modo === 'noite' && partida.luz) {
      partida.molhado = 2.2;
      partida.bat = Math.max(0.001, partida.bat - 0.05);
      if (partida.luz === 2) partida.luz = 1;
      som('tss');
      falar('agua', true);
      for (let i = 0; i < 14; i++)
        solta(partida.x + (partida.dir === 3 ? -0.33 : 0.33), partida.y - 0.2, '#dfe9e6', 1.2);
    }
  });
}

function vencer() {
  const ch = lugarAtual.id + '-' + partida.modo,
    ant = pref.rec[ch],
    novo = !ant || partida.tempo < ant,
    i = LUGARES.indexOf(lugarAtual);
  if (novo) pref.rec[ch] = Math.round(partida.tempo * 10) / 10;
  pref.feitos[lugarAtual.id] = 1;
  salvar();
  apagarPartida();
  som('fim');
  acende = calmo ? 1 : 0.001;
  traco = calmo ? 1 : 0;
  partida.mar = [];
  partida.car = null;
  partida.eco = partida.fio = null;
  if (partida.modo === 'noite') partida.luz = 2;
  $('fimT').textContent = lugarAtual.fim;
  $('fTempo').textContent = relogio(partida.tempo);
  $('fRec').textContent = novo ? 'novo recorde' : 'recorde: ' + relogio(ant);
  $('fPassos').textContent = partida.passos;
  $('fMin').textContent = mapa.menor.length - 1;
  $('fMin').hidden = $('fMinT').hidden = !!lugarAtual.cercas;
  $('fBat').textContent = Math.ceil(partida.bat * 100) + '%';
  $('fBat').hidden = $('fBatT').hidden = partida.modo === 'dia';
  $('bProx').textContent = i < 4 ? 'Próximo lugar' : 'Ver o castelo';
  mostrar('fim');
}

function jogar(sem, dim) {
  lugarAtual = LUGARES[pref.lugar];
  acende = 0;
  traco = 0;
  hudAntes = '';
  ultimaBatida = -1;
  faiscas = [];
  tFala = 6;
  prepararSom();
  partida = null;
  mapa = null;
  mostrar('jogo');
  const d = dim || medidas(lugarAtual.casas),
    noite = pref.modo === 'noite';
  mapa = gerar(d[0], d[1], sem === undefined ? novaSemente() : sem, lugarAtual);
  partida = jogador(pref.modo, noite ? lugarAtual.mariposas : 0);
  if (noite && lugarAtual.carcereiro) soltarCarcereiro();
  if (lugarAtual.estatuas) {
    const dist = mapa.busca(0).dist,
      l = [];
    dist.forEach((v, a) => {
      if (v > 3 && a !== mapa.fim && mapa.chaves.indexOf(a) < 0 && mapa.oleos.indexOf(a) < 0) l.push(a);
    });
    for (let i = 0; i < lugarAtual.estatuas; i++) {
      const a = l.splice((Math.random() * l.length) | 0, 1)[0];
      partida.est.push({
        c: a % mapa.C,
        r: (a / mapa.C) | 0,
        t: 2 + Math.random() * 3,
        pose: (Math.random() * 4) | 0,
        tipo: i % 3,
        andou: 0,
      });
    }
  }
  ajustar();
  camera(1);
  hud();
  const como = INSTRUCOES[teclado ? aparelho : 'celular'].dica;
  avisar(pref.lugar === 0 ? lugarAtual.dica + ' ' + como : lugarAtual.dica, 4.5);
}

function atualizar(dt) {
  if (tela === 'magia') return;
  relog += dt;
  tFala -= dt;
  if (tela === 'menu' || FICHAS.indexOf(tela) >= 0) {
    const a = ANCORA[pref.lugar],
      k = calmo ? 1 : Math.min(1, dt * 5);
    fx += (a[0] - fx) * k;
    fy += (a[1] + (calmo ? 0 : Math.sin(relog * 2) * 0.8) - fy) * k;
    return;
  }
  if (tAviso > 0 && (tAviso -= dt) <= 0) $('aviso').className = '';
  let presas = 0;
  if (tela === 'jogo') {
    partida.tempo += dt;
    // guarda a partida de tempos em tempos, de preferência com o aprendiz parado
    proxGuarda -= dt;
    if (proxGuarda < -20 || (proxGuarda < 0 && partida.para < 0 && !segurando.length)) {
      proxGuarda = 6;
      guardarPartida();
    }
    partida.esp = partida.esp.map((e) => Math.max(0, e - dt));
    if (okT) {
      okT += dt;
      if (okT > 0.45 && !okFeito) {
        okFeito = true;
        magia();
        if (tela !== 'jogo') return;
      }
    }
    if (partida.modo === 'noite') {
      const antes = partida.bat;
      if (partida.luz) partida.bat -= (LUZ[partida.luz].gasto * dt) / lugarAtual.bat;
      presas = mariposas(dt);
      carcereiro(dt);
      if (partida.est.length) estatuas(dt);
      if (lugarAtual.vento && partida.luz && (partida.vento -= dt) <= 0) {
        partida.vento = 26 + Math.random() * 20;
        partida.luz = 0;
        som('vento');
        falar('vento', true);
        for (let i = 0; i < 12; i++) solta(partida.x - 1 + Math.random() * 2, partida.y, '#a8d68f', 2.4);
      }
      if (partida.molhado > 0) partida.molhado -= dt;
      if (antes >= 0.15 && partida.bat < 0.15) falar('pouco', true);
      if (partida.bat <= 0 && partida.luz) {
        partida.bat = 0;
        partida.luz = 0;
        som('tss');
        falar('fim0', true);
      }
      if (partida.luz === 2 && Math.random() < dt * 5)
        solta(partida.x + (partida.dir === 3 ? -0.33 : 0.33), partida.y - 0.28, '#ffb52e', 0.5);
    }
    goteiras(dt);
    if (lugarAtual.id === 'cripta') falsas(dt);
    if (mover(dt, direcao)) chegou();
    if (tela === 'jogo') hud();
  } else if (tela === 'fim') {
    acende = Math.min(1, acende + dt * 0.7);
    if (acende > 0.6) traco = Math.min(1, traco + dt * 0.45);
  }
  const alvo = LUZ[partida.luz].raio * Math.pow(0.78, presas) * (partida.molhado > 0 ? 0.6 : 1);
  partida.raio += (alvo - partida.raio) * Math.min(1, dt * 11);
  if (partida.eco && (partida.eco.t += dt) > SINO.dura) partida.eco = null;
  if (partida.fio && (partida.fio.t += dt) > FIO.dura) partida.fio = null;
  if (viradas.length) viradas = viradas.filter((q) => (q.t += dt * 1.6) < 1);
  if (partida.tatos.length) partida.tatos = partida.tatos.filter((t) => (t.v -= dt * 1.1) > 0);
  if (faiscas.length)
    faiscas = faiscas.filter((f) => {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy -= 0.3 * dt;
      return (f.v -= dt) > 0;
    });
  camera(dt);
}

let antes = 0,
  proxGuarda = 5;

function quadro(t) {
  const dt = Math.min(0.05, (t - antes) / 1000 || 0);
  medirRitmo(t - antes);
  antes = t;
  if (tela !== 'pausa') atualizar(dt);
  desenhar();
  requestAnimationFrame(quadro);
}

function comecar() {
  opcoes();
  mostrar('menu');
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(ajustar);
    ro.observe($('palco'));
  } else addEventListener('resize', ajustar);
  requestAnimationFrame(quadro);
}

// Continua a partida guardada, com o labirinto do jeito que estava
function retomarPartida() {
  const g = lerPartida();
  if (!g) return;
  try {
    pref.modo = g.partida.modo;
    pref.lugar = g.lugar;
    jogar(g.semente, g.tamanho);
    for (let i = 0; i < g.solido.length; i++) mapa.solido[i] = +g.solido[i];
    Object.keys(mapa.trava).forEach((u) => {
      if (g.reveladas.indexOf(u) >= 0) {
        mapa.trava[u].vai = 1;
        mapa.trava[u].rev = 1;
      }
    });
    partida = Object.assign(partida, g.partida, { eco: null, fio: null, tatos: [] });
    pintado = '';
    hudAntes = '';
    ajustar();
    hud();
    avisar('Continuando de onde você parou');
  } catch (e) {
    apagarPartida();
    irMenu();
  }
}

comecar();
