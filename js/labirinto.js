/* Labirinto: geração (busca em profundidade) e distâncias (busca em largura). */
'use strict';

function sorteio(s) {
  // gerador com semente: a mesma semente refaz a mesma masmorra
  s = s >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const borda = (i) => (i >> 1) + (i & 1 ? PAREDE : 0);

const faixa = (v) => {
  const k = Math.floor(v);
  return 2 * k + (v - k >= PAREDE ? 1 : 0);
};

const meio = (c) => c + (1 + PAREDE) / 2;

function gerar(C, R, sem, nv) {
  const rnd = sorteio(sem),
    GW = 2 * C + 1,
    GH = 2 * R + 1,
    solido = new Uint8Array(GW * GH).fill(1);
  const m = { C, R, GW, GH, solido, sem, larg: C + PAREDE, alt: R + PAREDE };
  const dentro = (c, r) => c >= 0 && r >= 0 && c < C && r < R;
  m.trava = {}; // corredores falsos: parecem abertos, mas são parede
  m.entre = (c, r, d) => (2 * r + 1 + DY[d]) * GW + 2 * c + 1 + DX[d];
  m.livre = (c, r, d) => {
    const t = m.entre(c, r, d);
    return !solido[t] && !m.trava[t];
  };
  const abrir = (c, r, d) => {
    solido[(2 * r + 1 + DY[d]) * GW + 2 * c + 1 + DX[d]] = 0;
  };
  const visto = new Uint8Array(C * R),
    pilha = [0];
  visto[0] = 1;
  solido[GW + 1] = 0;
  while (pilha.length) {
    // busca em profundidade com volta
    const a = pilha[pilha.length - 1],
      c = a % C,
      r = (a / C) | 0;
    const op = [0, 1, 2, 3].filter(
      (d) => dentro(c + DX[d], r + DY[d]) && !visto[(r + DY[d]) * C + c + DX[d]]
    );
    if (!op.length) {
      pilha.pop();
      continue;
    }
    const d = op[(rnd() * op.length) | 0],
      nc = c + DX[d],
      nr = r + DY[d];
    abrir(c, r, d);
    solido[(2 * nr + 1) * GW + 2 * nc + 1] = 0;
    visto[nr * C + nc] = 1;
    pilha.push(nr * C + nc);
  }
  const saidas = (c, r) => [0, 1, 2, 3].filter((d) => m.livre(c, r, d)).length;
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      if (saidas(c, r) === 1 && rnd() < nv.lacos) {
        const op = [0, 1, 2, 3].filter((d) => dentro(c + DX[d], r + DY[d]) && !m.livre(c, r, d));
        if (op.length) abrir(c, r, op[(rnd() * op.length) | 0]);
      }
  m.busca = (ini) => {
    // distância de uma casa até todas as outras
    const dist = new Int32Array(C * R).fill(-1),
      ant = new Int32Array(C * R).fill(-1),
      f = [ini];
    dist[ini] = 0;
    for (let i = 0; i < f.length; i++) {
      const a = f[i],
        c = a % C,
        r = (a / C) | 0;
      for (let d = 0; d < 4; d++)
        if (m.livre(c, r, d)) {
          const b = (r + DY[d]) * C + c + DX[d];
          if (dist[b] < 0) {
            dist[b] = dist[a] + 1;
            ant[b] = a;
            f.push(b);
          }
        }
    }
    return { dist, ant };
  };
  const b0 = m.busca(0);
  let fim = 0; // porta: casa da borda mais distante que tenha parede ao norte, onde a porta aparece
  for (let a = 0; a < C * R; a++) {
    const c = a % C,
      r = (a / C) | 0;
    if ((c === 0 || r === 0 || c === C - 1 || r === R - 1) && !m.livre(c, r, 0) && b0.dist[a] > b0.dist[fim])
      fim = a;
  }
  if (nv.centro) fim = (R >> 1) * C + (C >> 1);
  m.fim = fim;
  const usados = [0, fim],
    becos = [],
    resto = [];
  for (let a = 1; a < C * R; a++) if (a !== fim) (saidas(a % C, (a / C) | 0) === 1 ? becos : resto).push(a);
  const longe = (lista) => {
    // sorteia sempre longe do que já foi colocado
    let melhor = 0,
      nota = -1;
    for (let i = 0; i < lista.length; i++) {
      const c = lista[i] % C,
        r = (lista[i] / C) | 0;
      let n = 1e9;
      usados.forEach((u) => {
        n = Math.min(n, Math.abs((u % C) - c) + Math.abs(((u / C) | 0) - r));
      });
      n += rnd() * 3;
      if (n > nota) {
        nota = n;
        melhor = i;
      }
    }
    const a = lista.splice(melhor, 1)[0];
    usados.push(a);
    return a;
  };
  m.chaves = [];
  m.oleos = [];
  m.gotas = [];
  for (let i = 0; i < nv.chaves; i++) m.chaves.push(longe(becos.length ? becos : resto));
  for (let i = 0; i < nv.oleos; i++) m.oleos.push(longe(becos.length ? becos : resto));
  for (let i = Math.round(C * R * nv.gotas); i-- && resto.length;)
    m.gotas.push({ a: longe(resto), per: 2 + rnd() * 1.1, ini: rnd() * 3 });
  for (let i = 0, k = 0; i < (nv.falsas || 0) && k < 900; k++) {
    const c = (rnd() * C) | 0,
      r = (rnd() * R) | 0,
      d = 1 + ((rnd() * 2) | 0),
      t = m.entre(c, r, d),
      b = (r + DY[d]) * C + c + DX[d];
    if (dentro(c + DX[d], r + DY[d]) && solido[t] && b !== fim && r * C + c !== fim) {
      solido[t] = 0;
      m.trava[t] = { rev: 0, vai: 0 };
      i++;
    }
  }
  // menor caminho passando por todas as chaves, na melhor ordem
  const bs = {};
  [0].concat(m.chaves).forEach((a) => {
    bs[a] = m.busca(a);
  });
  let otimo = null,
    custo = 1e9;
  (function perm(feito, falta, soma) {
    if (!falta.length) {
      const t = soma + bs[feito[feito.length - 1]].dist[fim];
      if (t < custo) {
        custo = t;
        otimo = feito.concat(fim);
      }
      return;
    }
    falta.forEach((k, i) =>
      perm(
        feito.concat(k),
        falta.filter((_, j) => j !== i),
        soma + bs[feito[feito.length - 1]].dist[k]
      )
    );
  })([0], m.chaves, 0);
  m.menor = [0];
  for (let i = 1; i < otimo.length; i++) {
    const t = [];
    let a = otimo[i];
    while (a !== otimo[i - 1]) {
      t.push(a);
      a = bs[otimo[i - 1]].ant[a];
    }
    m.menor = m.menor.concat(t.reverse());
  }
  return m;
}

function medidas(casas) {
  // o mapa se molda à tela: deitado na TV, em pé no celular
  const q = $('palco').getBoundingClientRect(),
    pr = Math.max(0.55, Math.min(2, q.width / Math.max(1, q.height)));
  const R = Math.max(4, Math.round(Math.sqrt(casas / pr)));
  return [Math.max(4, Math.round(casas / R)), R];
}

const novaSemente = () => (Math.random() * 4294967296) >>> 0;
