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

function areaLuz(px, py, raio) {
  const an = [];
  for (let i = 0; i < 72; i++) an.push(-Math.PI + (i * Math.PI) / 36);
  const k0 = Math.max(0, Math.floor(px - raio) - 1),
    k1 = Math.min(mapa.C, Math.ceil(px + raio));
  const l0 = Math.max(0, Math.floor(py - raio) - 1),
    l1 = Math.min(mapa.R, Math.ceil(py + raio));
  for (let l = l0; l <= l1; l++)
    for (let k = k0; k <= k1; k++)
      for (let q = 0; q < 4; q++) {
        const x = k + (q & 1 ? PAREDE : 0) - px,
          y = l + (q & 2 ? PAREDE : 0) - py;
        if (x * x + y * y < raio * raio) {
          const a = Math.atan2(y, x);
          an.push(a - 0.0007, a + 0.0007);
        }
      }
  an.sort((a, b) => a - b);
  ctx.beginPath();
  for (let i = 0; i < an.length; i++) {
    const d = feixe(px, py, an[i], raio);
    ctx.lineTo(px + Math.cos(an[i]) * d, py + Math.sin(an[i]) * d);
  }
  ctx.closePath();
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
