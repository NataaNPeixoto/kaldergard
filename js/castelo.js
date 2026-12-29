/* Castelo do menu: cada lugar vencido se acende. */
'use strict';

const ANCORA = [
  [23, 38],
  [50, 25],
  [24, 70],
  [70, 84],
  [93, 50],
];

let fx = 23,
  fy = 38;

const ESTRELAS = (() => {
  const r = sorteio(7),
    l = [];
  for (let i = 0; i < 90; i++) l.push([r() * 320 - 100, r() * 46 - 14, 0.12 + r() * 0.24, r() * 6]);
  return l;
})();

function desCastelo() {
  const k = Math.min(larguraTela / 116, alturaTela / 107),
    g = ctx,
    feito = LUGARES.map((l) => !!pref.feitos[l.id]),
    tudo = feito.every((x) => x);
  g.setTransform(k, 0, 0, k, (larguraTela - 116 * k) / 2, alturaTela - 98 * k);
  const E = -110,
    D = 230,
    topo = -120,
    ret = (c, x, y, w, h) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    poli = (c, p) => {
      g.fillStyle = c;
      g.beginPath();
      p.forEach((q) => g.lineTo(q[0], q[1]));
      g.fill();
    };
  const ceu = g.createLinearGradient(0, -10, 0, 62);
  if (tudo) {
    ceu.addColorStop(0, '#24506a');
    ceu.addColorStop(0.6, '#c9825a');
    ceu.addColorStop(1, '#f7c677');
  } else {
    ceu.addColorStop(0, '#060d14');
    ceu.addColorStop(1, '#1d4a50');
  }
  ret(tudo ? '#24506a' : '#060d14', E, topo, D + 110, -topo - 9);
  g.fillStyle = ceu;
  g.fillRect(E, -10, D + 110, 74);
  if (!tudo) {
    ESTRELAS.forEach((e) => {
      g.globalAlpha = 0.4 + 0.4 * Math.sin(relog * 0.8 + e[3]);
      g.fillStyle = '#e8f2ea';
      bola(g, e[0], e[1], e[2]);
    });
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(239,227,198,.08)';
    bola(g, 88, 14, 13);
    bola(g, 88, 14, 9.5);
    g.fillStyle = '#efe3c6';
    bola(g, 88, 14, 6.5);
    g.fillStyle = '#d6c8a4';
    bola(g, 86, 12.5, 1.3);
    bola(g, 90, 16, 1.7);
    bola(g, 89, 11, 0.8);
  } else {
    g.fillStyle = 'rgba(255,238,190,.35)';
    bola(g, 88, 44, 16);
    g.fillStyle = '#fff0c4';
    bola(g, 88, 44, 8);
  }
  poli(tudo ? '#8a6a5c' : '#17383e', [
    [E, 62],
    [E, 44],
    [-60, 34],
    [-30, 46],
    [-8, 36],
    [14, 48],
    [34, 40],
    [60, 50],
    [82, 38],
    [104, 47],
    [130, 34],
    [160, 46],
    [200, 36],
    [D, 50],
    [D, 62],
  ]);
  // morro cortado ao meio, mostrando o subsolo
  g.fillStyle = tudo ? '#3f6a42' : '#12302a';
  g.beginPath();
  g.moveTo(E, 99);
  g.lineTo(E, 66);
  g.quadraticCurveTo(-20, 66, 2, 60);
  g.lineTo(112, 60);
  g.quadraticCurveTo(140, 66, D, 67);
  g.lineTo(D, 99);
  g.fill();
  g.fillStyle = '#1b1d1f';
  g.beginPath();
  g.moveTo(-14, 99);
  g.quadraticCurveTo(-8, 74, 5, 64.5);
  g.lineTo(110, 64.5);
  g.quadraticCurveTo(122, 76, 128, 99);
  g.fill();
  g.strokeStyle = '#2b2f31';
  g.lineWidth = 0.7;
  g.beginPath();
  [
    [0, 73, 11],
    [48, 70, 14],
    [98, 72, 14],
    [-6, 90, 16],
    [40, 92, 12],
    [100, 92, 14],
  ].forEach((q) => {
    g.moveTo(q[0], q[1]);
    g.quadraticCurveTo(q[0] + q[2] / 2, q[1] + 2, q[0] + q[2], q[1] - 0.5);
  });
  g.stroke();
  const P = tudo ? ['#8f7f74', '#a8978a', '#6c5e58'] : ['#2b3d43', '#364b51', '#1f2d33'],
    TL = tudo ? '#4a5a72' : '#16242c';
  const jan = (x, y, w, h, on, c) => {
    if (on) {
      g.fillStyle = 'rgba(255,190,90,.16)';
      g.beginPath();
      g.ellipse(x, y, w * 1.9, h * 1.1, 0, 0, 7);
      g.fill();
    }
    g.fillStyle = on ? c || '#ffc65c' : '#0b1418';
    g.beginPath();
    g.moveTo(x - w / 2, y + h / 2);
    g.lineTo(x - w / 2, y - h / 2 + w / 2);
    g.arc(x, y - h / 2 + w / 2, w / 2, Math.PI, 0);
    g.lineTo(x + w / 2, y + h / 2);
    g.fill();
  };
  const torre = (x, w, y, base, bico) => {
    ret(P[0], x - w / 2, y, w, base - y);
    ret(P[1], x - w / 2, y, w * 0.28, base - y);
    ret(P[2], x + w * 0.28, y, w * 0.22, base - y);
    ret(P[1], x - w / 2 - 0.8, y - 0.5, w + 1.6, 1.6);
    poli(TL, [
      [x - w / 2 - 1.5, y],
      [x, y - bico],
      [x + w / 2 + 1.5, y],
    ]);
    poli(tudo ? '#5d6f88' : '#1e303a', [
      [x - w / 2 - 1.5, y],
      [x, y - bico],
      [x - w * 0.1, y],
    ]);
  };
  // ala dos aprendizes
  torre(8, 6, 36, 62, 9);
  jan(8, 42, 2, 4, feito[0]);
  ret(P[0], 11, 44, 27, 18);
  ret(P[1], 11, 44, 27, 1);
  poli(TL, [
    [9, 44.5],
    [14, 35],
    [35, 35],
    [40, 44.5],
  ]);
  poli(tudo ? '#5d6f88' : '#1e303a', [
    [9, 44.5],
    [14, 35],
    [17, 35],
    [13, 44.5],
  ]);
  ['#e98f4c', '#ffc65c', '#58b7c9', '#ffc65c', '#8fcf8a'].forEach((c, i) => {
    jan(15 + i * 4.7, 53, 2.7, 9, feito[0], c);
    if (feito[0]) {
      g.strokeStyle = '#3a2c22';
      g.lineWidth = 0.3;
      g.beginPath();
      g.moveTo(15 + i * 4.7, 48.5);
      g.lineTo(15 + i * 4.7, 57.5);
      g.moveTo(13.7 + i * 4.7, 53);
      g.lineTo(16.3 + i * 4.7, 53);
      g.stroke();
    }
  });
  // torre da chama e galeria das estátuas
  torre(41, 6, 28, 62, 13);
  torre(60, 6, 28, 62, 13);
  jan(41, 35, 2, 4, feito[1]);
  jan(60, 35, 2, 4, feito[1]);
  ret(P[2], 47, 13, 7, 24);
  ret(P[0], 47, 13, 5, 24);
  ret(P[1], 47, 13, 2, 24);
  ret(P[1], 45.5, 11.5, 10, 2);
  [45.5, 48.6, 51.7, 54].forEach((x) => ret(P[1], x, 10, 1.5, 2));
  if (feito[4]) {
    g.fillStyle = 'rgba(255,190,90,.14)';
    bola(g, 50.5, 5, 15);
    bola(g, 50.5, 5, 9);
    fagulha(g, 50.5, 6, 4.4, 2, relog + 2);
  } else ret('#0b1418', 47.5, 9.5, 6, 1);
  ret(P[0], 42, 38, 17, 24);
  poli(TL, [
    [40.5, 38.5],
    [50.5, 28],
    [60.5, 38.5],
  ]);
  g.fillStyle = feito[1] ? '#ffc65c' : '#0b1418';
  bola(g, 50.5, 35, 2);
  ret(P[1], 41.5, 38, 18, 1.2);
  ret(feito[1] ? '#e2a44e' : '#0e191d', 44, 42, 13, 20);
  [44, 48, 52, 56].forEach((x) => {
    ret(P[1], x - 0.7, 41, 1.7, 21);
    ret(P[1], x - 1.2, 40.6, 2.7, 1);
  });
  [46.3, 50.3, 54.3].forEach((x) => {
    g.fillStyle = feito[1] ? '#6d4a24' : '#31444a';
    g.beginPath();
    g.moveTo(x - 0.9, 61);
    g.quadraticCurveTo(x - 0.8, 54, x + 0.2, 53);
    g.quadraticCurveTo(x + 1.2, 54, x + 1.3, 61);
    g.fill();
    bola(g, x + 0.2, 52, 0.9);
  });
  // jardim vivo
  ret(P[0], 63, 52, 5, 10);
  const v = feito[4]
    ? ['#3f9a52', '#2c7a40', '#7cc46a']
    : tudo
      ? ['#3f9a52', '#2c7a40', '#7cc46a']
      : ['#1d5433', '#143d25', '#2b6e41'];
  for (let f = 0; f < 4; f++) {
    const y = 50 + f * 3.3,
      x = 73 - f * 1.7,
      w = 33 + f * 3.4;
    ret(feito[4] ? '#d9c68f' : '#2a4038', x, y, w, 3.4);
    for (let c = 0, a = x; a < x + w - 1; c++) {
      const q = Math.min(3.2 + ((c * 7 + f * 5) % 4), x + w - a);
      ret(v[1], a, y + 0.5, q, 2.5);
      ret(v[0], a, y - 0.4, q, 1.3);
      ret(v[2], a + 0.3, y - 0.4, q * 0.4, 0.4);
      a += q + 0.9;
    }
  }
  [70, 107].forEach((x) => {
    [
      [0, 3.2],
      [-3.5, 2.5],
      [-6.2, 1.7],
    ].forEach((q) => {
      g.fillStyle = v[0];
      bola(g, x, 56 + q[0], q[1]);
      g.fillStyle = v[2];
      bola(g, x - q[1] * 0.35, 56 + q[0] - q[1] * 0.35, q[1] * 0.3);
    });
  });
  ret(P[1], 86.5, 49, 1, 13);
  ret(P[1], 93.5, 49, 1, 13);
  g.strokeStyle = P[1];
  g.lineWidth = 1;
  g.beginPath();
  g.arc(90.5, 49, 3.5, Math.PI, 0);
  g.stroke();
  if (feito[4]) {
    g.fillStyle = 'rgba(255,190,90,.25)';
    bola(g, 90.5, 54, 7);
    fagulha(g, 90.5, 54.5, 2, 2, relog);
  }
  // masmorras e cripta, no corte do morro
  const sala = (x, y, w, h, on) => {
    ret('#3b4042', x - 1.2, y - 1.2, w + 2.4, h + 2.4);
    ret(on ? '#7a5a34' : '#0d1113', x, y, w, h);
    if (on) {
      g.fillStyle = 'rgba(255,190,90,.25)';
      bola(g, x + w / 2, y + h / 2, h * 0.8);
    }
  };
  g.fillStyle = '#26292b';
  g.fillRect(44, 62, 4, 9);
  g.fillRect(47, 70, 12, 3);
  g.fillRect(56, 70, 4, 14);
  for (let i = 0; i < 6; i++) ret('#4a5052', 44 + i * 0.5, 63 + i * 1.5, 3, 0.6);
  [0, 1, 2].forEach((i) => {
    const x = 10 + i * 11.5;
    sala(x, 69, 9, 9, feito[2]);
    g.strokeStyle = feito[2] ? '#2a2018' : '#4a5254';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let b = 1; b < 5; b++) {
      g.moveTo(x + b * 1.8, 69);
      g.lineTo(x + b * 1.8, 78);
    }
    g.stroke();
    if (!feito[2] && i === 1) {
      const p = relog % 5 < 0.2;
      g.fillStyle = '#e8c04a';
      [-0.8, 0.8].forEach((d) => {
        g.beginPath();
        g.ellipse(x + 4.5 + d, 72.5, 0.4, p ? 0.05 : 0.35, 0, 0, 7);
        g.fill();
      });
    }
    if (feito[2]) fagulha(g, x + 4.5, 73, 1.3, 2, relog + i);
  });
  g.fillStyle = '#3b4042';
  g.beginPath();
  g.moveTo(57, 93.5);
  g.lineTo(57, 84);
  g.arc(70.5, 84, 13.5, Math.PI, 0);
  g.lineTo(84, 93.5);
  g.fill();
  g.fillStyle = feito[3] ? '#5b5470' : '#0d1015';
  g.beginPath();
  g.moveTo(58.5, 92.5);
  g.lineTo(58.5, 84);
  g.arc(70.5, 84, 12, Math.PI, 0);
  g.lineTo(82.5, 92.5);
  g.fill();
  [62, 74].forEach((x) => {
    ret(feito[3] ? '#a9adb8' : '#2e343d', x, 88.5, 6, 4);
    ret(feito[3] ? '#c6cad3' : '#3a424c', x - 0.5, 87.5, 7, 1.2);
  });
  [60.5, 70.5, 80.5].forEach((x, i) => {
    ret(feito[3] ? '#efe3c6' : '#39404a', x - 0.5, 84 - (i === 1 ? 2 : 0), 1, 3 + (i === 1 ? 2 : 0));
    if (feito[3]) {
      g.fillStyle = 'rgba(255,200,110,.22)';
      bola(g, x, 82 - (i === 1 ? 2 : 0), 3.5);
      fagulha(g, x, 82.5 - (i === 1 ? 2 : 0), 0.9, 2, relog + i * 2);
    }
  });
  // a Fagulha voa até o lugar escolhido
  {
    g.fillStyle = 'rgba(255,190,90,.12)';
    bola(g, fx, fy, 9);
    g.fillStyle = 'rgba(255,200,110,.2)';
    bola(g, fx, fy, 5.5);
    g.fillStyle = 'rgba(7,11,13,.35)';
    bola(g, fx, fy, 3.9);
    fagulha(g, fx, fy + 0.5, 2.9, 2, relog);
  }
}
