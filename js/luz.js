/* Luz: calcula com raios o que a lanterna alcança, sem atravessar paredes. */
'use strict';

function feixe(px, py, a, max) {
  const dx = Math.cos(a),
    dy = Math.sin(a),
    ext = PAREDE * 0.9;
  let i = faixa(px),
    j = faixa(py),
    bateu = -1;
  for (let n = 0; n < 60; n++) {
    const tx = dx > 1e-9 ? (borda(i + 1) - px) / dx : dx < -1e-9 ? (borda(i) - px) / dx : 1e9;
    const ty = dy > 1e-9 ? (borda(j + 1) - py) / dy : dy < -1e-9 ? (borda(j) - py) / dy : 1e9;
    const d = Math.min(tx, ty),
      lim = bateu < 0 ? max : Math.min(max, bateu + ext);
    if (d >= lim) return lim;
    if (tx < ty) i += dx > 0 ? 1 : -1;
    else j += dy > 0 ? 1 : -1;
    if (i < 0 || j < 0 || i >= mapa.GW || j >= mapa.GH) return d;
    const u = j * mapa.GW + i,
      s = mapa.solido[u] || (mapa.trava[u] && mapa.trava[u].rev > 0.5);
    if (bateu < 0) {
      if (s) bateu = d;
    } else if (!s) return d;
  }
  return max;
}

// Contorno do que a luz alcança. Só é refeito quando o aprendiz anda ou uma parede muda
const area = { n: 0, x: new Float32Array(1200), y: new Float32Array(1200), chave: '' },
  angulos = new Float64Array(1200);

function areaLuz(px, py, raio) {
  raio = Math.ceil(raio * 4 + 0.4) / 4;
  const chave = px + ',' + py + ',' + raio;
  if (chave === area.chave) return raio;
  area.chave = lugarAtual.id === 'cripta' ? '' : chave; // na cripta há paredes que surgem aos poucos
  const cheio = (i, j) =>
    i >= 0 && j >= 0 && i < mapa.GW && j < mapa.GH && mapa.solido[j * mapa.GW + i] === 1;
  let n = 0;
  for (; n < 72; n++) angulos[n] = -Math.PI + (n * Math.PI) / 36;
  const k0 = Math.max(0, Math.floor(px - raio) - 1),
    k1 = Math.min(mapa.C, Math.ceil(px + raio)),
    l0 = Math.max(0, Math.floor(py - raio) - 1),
    l1 = Math.min(mapa.R, Math.ceil(py + raio));
  for (let l = l0; l <= l1; l++)
    for (let k = k0; k <= k1; k++) {
      const e = cheio(2 * k - 1, 2 * l),
        d = cheio(2 * k + 1, 2 * l),
        c = cheio(2 * k, 2 * l - 1),
        b = cheio(2 * k, 2 * l + 1);
      for (let q = 0; q < 4; q++) {
        const h = q & 1 ? d : e,
          v = q & 2 ? b : c;
        if (h !== v) continue; // no meio de uma parede reta não há quina
        const x = k + (q & 1 ? PAREDE : 0) - px,
          y = l + (q & 2 ? PAREDE : 0) - py;
        if (x * x + y * y >= raio * raio || n > 1190) continue;
        const a = Math.atan2(y, x);
        angulos[n++] = a - 0.0007;
        angulos[n++] = a + 0.0007;
      }
    }
  const ordem = angulos.subarray(0, n).sort();
  for (let i = 0; i < n; i++) {
    const d = feixe(px, py, ordem[i], raio);
    area.x[i] = Math.cos(ordem[i]) * d;
    area.y[i] = Math.sin(ordem[i]) * d;
  }
  area.n = n;
  return raio;
}

function enxerga(x, y, folga) {
  const dx = x - partida.x,
    dy = y - partida.y,
    d = Math.sqrt(dx * dx + dy * dy);
  return (
    partida.luz > 0 &&
    d < partida.raio + (folga || 0) &&
    feixe(partida.x, partida.y, Math.atan2(dy, dx), d + 0.1) >= d - 0.4
  );
}
