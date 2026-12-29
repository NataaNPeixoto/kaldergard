/* Som: tudo sintetizado na hora com Web Audio, sem arquivos de áudio. */
'use strict';

let ac = null,
  ruido = null; // um chiado só, pronto desde o começo, serve de base para todos os outros

function prepararSom() {
  if (ruido || !pref.som) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ruido = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) {}
}

function som(tipo, vol) {
  if (!pref.som || !partida || tela === 'menu' || tela === 'ajuda') return;
  const v = vol === undefined ? 1 : vol;
  if (v < 0.03) return;
  try {
    prepararSom();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime;
    const nota = (f, ini, dur, vo, forma, ate) => {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = forma || 'triangle';
      o.frequency.setValueAtTime(f, t + ini);
      if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + ini + dur * 0.6);
      g.gain.setValueAtTime(vo * v, t + ini);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ini + dur);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t + ini);
      o.stop(t + ini + dur);
    };
    const chiado = (freq, dur, vo, ini) => {
      const s = ac.createBufferSource(),
        f = ac.createBiquadFilter(),
        g = ac.createGain(),
        t0 = t + (ini || 0);
      s.buffer = ruido;
      f.type = 'bandpass';
      f.frequency.value = freq;
      g.gain.setValueAtTime(0, t0); // sobe e desce como meia onda
      [0.38, 0.71, 0.92, 1, 0.92, 0.71, 0.38, 0].forEach((k, i) =>
        g.gain.linearRampToValueAtTime(k * vo * v, t0 + (dur * (i + 1)) / 8)
      );
      s.connect(f);
      f.connect(g);
      g.connect(ac.destination);
      s.start(t0, Math.random() * (2 - dur), dur);
    };
    if (tipo === 'passo') {
      chiado(420, 0.07, 0.3);
      chiado(1900, 0.03, 0.05);
    }
    if (tipo === 'parede') {
      nota(110, 0, 0.1, 0.25, 'sine');
      chiado(700, 0.08, 0.18);
    }
    if (tipo === 'clique') {
      nota(1500, 0, 0.03, 0.07, 'square');
      chiado(2600, 0.18, 0.1);
    }
    if (tipo === 'gota') nota(820, 0, 0.13, 0.16, 'sine', 1700);
    if (tipo === 'tss') chiado(5200, 0.5, 0.4);
    if (tipo === 'asas') [0, 0.09, 0.18, 0.27].forEach((i) => chiado(520, 0.08, 0.4, i));
    if (tipo === 'corrente') {
      [2300, 3100, 2650].forEach((f, i) => nota(f + Math.random() * 300, i * 0.055, 0.07, 0.035, 'square'));
      chiado(3400, 0.16, 0.12);
      nota(74, 0, 0.12, 0.3, 'sine');
    }
    if (tipo === 'pedra') {
      chiado(210, 0.5, 0.9);
      chiado(900, 0.35, 0.18, 0.05);
      nota(62, 0, 0.3, 0.2, 'sine');
    }
    if (tipo === 'folhas') {
      chiado(3300, 0.7, 0.3);
      chiado(1800, 0.5, 0.25, 0.15);
    }
    if (tipo === 'sussurro') {
      chiado(1500, 0.9, 0.22);
      nota(990, 0.1, 0.8, 0.05, 'sine', 700);
    }
    if (tipo === 'vento') {
      chiado(480, 1.5, 0.8);
      chiado(1200, 0.9, 0.25, 0.3);
    }
    if (tipo === 'giz') {
      chiado(4300, 0.09, 0.35);
      chiado(4700, 0.12, 0.35, 0.13);
      nota(1760, 0.2, 0.4, 0.05, 'sine');
    }
    if (tipo === 'fio') [523, 659, 784, 988, 1319].forEach((f, i) => nota(f, i * 0.07, 0.5, 0.07, 'sine'));
    if (tipo === 'queda') {
      [310, 470, 205].forEach((f, i) => nota(f, i * 0.07, 0.35, 0.16, 'square'));
      chiado(1500, 0.4, 0.5);
    }
    if (tipo === 'sino')
      [
        [523, 0.2, 2.6],
        [1318, 0.11, 1.9],
        [1980, 0.06, 1.3],
        [2794, 0.035, 0.8],
      ].forEach((n) => nota(n[0], 0, n[2], n[1], 'sine'));
    if (tipo === 'oleo') {
      nota(420, 0, 0.14, 0.16, 'sine', 640);
      nota(620, 0.12, 0.2, 0.16, 'sine', 880);
    }
    if (tipo === 'chave') [880, 1175, 1568].forEach((f, i) => nota(f, i * 0.08, 0.3, 0.12));
    if (tipo === 'tranca') {
      nota(150, 0, 0.12, 0.22, 'square');
      nota(120, 0.13, 0.16, 0.22, 'square');
    }
    if (tipo === 'fim') {
      [294, 370, 440, 587, 740].forEach((f, i) => nota(f, i * 0.15, 0.9, 0.14));
      chiado(900, 0.9, 0.25, 0.2);
    }
  } catch (e) {}
}
