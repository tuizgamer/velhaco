// Música procedural (0 KB de arquivos): lead quadrada, baixo triangular, ruído. Quatro temas: partida, Mascate, Feira (menus) e Repente (Velhas).
import { gravar, ler } from '../meta/perfil.js';
import { sound, audioCtx, getVol } from './efeitos.js';

// volume 0–10; sem velhaco.vol.mus salvo, o antigo velhaco.music === '0' (desligada) vira 0
export const music = { vol: getVol('mus', ler('velhaco.music') === '0' ? 0 : 5), lvl: 0, near: false, boss: 0 }; // boss: 0 sem Velha, 1 Velha, 2 Dona Risca
const gain = () => 0.051 * music.vol / 10; // 1,7× o volume da v0.15.0
export function setMusicVol(v) {
  music.vol = v;
  gravar('velhaco.vol.mus', v);
  if (master) master.gain.value = gain();
}

// Lá menor pentatônica, 4 compassos (Am F C G), colcheias; null = pausa
const LEAD = [
  69, null, 72, null, 76, null, 72, 69,
  69, null, 72, null, 74, null, 72, 69,
  67, null, 72, null, 76, null, 79, 76,
  74, null, 72, null, 69, null, 67, null,
];
const ROOTS = [45, 41, 48, 43];
const ARP = [[0, 3, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7]]; // arpejo da calma (Mascate), sobre a raiz+24
const BASE_BPM = { play: 100, shop: 100, feira: 116, repente: 132 }, hz = m => 440 * 2 ** ((m - 69) / 12);
const LEN = { play: 32, shop: 32, feira: 64, repente: 128 }; // passos por volta (feira e repente andam em semicolcheias)

// Forró da Feira: baião em Sol mixolídio, 8 compassos de 8 semicolcheias (G G F G | C F G G); null = pausa
const SANFONA = [
  67, null, 71, null, 74, null, null, 72,  71, null, null, 69, 67, null, null, null,
  69, null, 72, null, 77, null, 76, null,  null, null, 77, null, 74, null, null, null,
  72, null, null, 76, null, 74, 72, null,  69, null, 72, null, null, 69, null, null,
  71, null, 74, null, 72, null, 71, null,  67, null, null, null, null, null, null, null,
];
const FEIRA = [43, 43, 41, 43, 48, 41, 43, 43]; // raiz de cada compasso; a quinta vem abaixo (raiz − 5)

// Repente da Velha: embolada em Ré lídio com sétima menor; [passo, nota, duração] em 2 compassos de 16 passos
const BAIXO = [50, 50, 45, 50, 48, 50, 45, 43];
const FRASES = [
  [[0, 74, 2], [3, 78, 1], [4, 81, 2], [7, 80, 1], [8, 78, 2], [10, 76, 1], [12, 74, 3], [16, 76, 2], [19, 80, 1], [20, 72, 2], [22, 74, 1], [24, 81, 3], [28, 78, 2]],
  [[0, 78, 2], [2, 76, 1], [4, 74, 2], [8, 72, 2], [10, 80, 1], [12, 78, 3], [16, 76, 2], [18, 74, 2], [20, 72, 2], [24, 74, 6]],
  [[0, 81, 2], [3, 80, 1], [4, 78, 2], [7, 76, 1], [8, 74, 3], [12, 78, 2], [14, 81, 1], [16, 83, 2], [19, 81, 1], [20, 80, 2], [22, 78, 1], [24, 76, 3], [28, 74, 2]],
  [[0, 74, 2], [2, 76, 1], [4, 78, 2], [8, 81, 2], [10, 80, 1], [12, 78, 3], [16, 76, 2], [18, 72, 2], [20, 74, 2], [24, 74, 6]],
];
const REPENTE = []; // passo (0–127) -> [nota, duração em passos, voz]; vozes pares perguntam, ímpares respondem
FRASES.forEach((f, k) => f.forEach(([p, n, d]) => (REPENTE[k * 32 + p] = [n - (k & 1 ? 12 : 0), d, k & 1])));

let master, noise, timer = 0, step = 0, next = 0, bpm = BASE_BPM.play, mode = null, cur = 'play'; // mode: 'play' | 'shop' | 'feira' | null

function osc(type, f, t, d, v, det = 0, f1 = 0) {
  const o = master.context.createOscillator(), g = master.context.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.5);
  o.detune.value = det;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + d);
}
function hat(t, v, d = 0.04, hp = 0) {
  const s = master.context.createBufferSource(), g = master.context.createGain();
  s.buffer = noise;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  if (hp) {
    const f = master.context.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp;
    s.connect(f);
    f.connect(g);
  } else s.connect(g);
  g.connect(master);
  s.start(t);
  s.stop(t + d + 0.01);
}
// nota grave com tremolo (LFO de amplitude ~8 Hz): o rosnado da Dona Risca
function rosna(t, d) {
  const c = master.context, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
  o.type = 'triangle';
  o.frequency.value = hz(38);
  l.frequency.value = 8;
  lg.gain.value = 0.4;
  g.gain.setValueAtTime(0.5, t);
  g.gain.linearRampToValueAtTime(0, t + d);
  l.connect(lg);
  lg.connect(g.gain);
  o.connect(g);
  g.connect(master);
  for (const n of [o, l]) { n.start(t); n.stop(t + d); }
}

function playFeira(t, dur) {
  const s = step % 64, bar = s >> 3, i = s & 7, r = FEIRA[bar];
  if (i === 0) { osc('triangle', hz(r), t, dur * 3, 0.8); osc('sine', 80, t, 0.14, 0.9, 0, 50); } // baixo + zabumba no 1
  if (i === 6) { osc('triangle', hz(r - 5), t, dur * 3, 0.8); osc('sine', 80, t, 0.12, 0.7, 0, 50); hat(t, 0.1, 0.05, 3000); } // antecipação + bacalhau
  hat(t, i & 1 ? 0.14 : 0.06, 0.02, 7000); // triângulo: acento nos contratempos
  if (SANFONA[s] != null) for (const c of [-6, 6]) osc('square', hz(SANFONA[s]), t, dur * 3.5, 0.11, c);
}
function playRepente(t, dur) {
  const s = step % 128, i = s & 15;
  if (!(i & 1)) osc('triangle', hz(BAIXO[i >> 1]), t, dur * 1.4, 0.8); // ostinato staccato
  if (i === 4 || i === 12) hat(t, 0.3, 0.1, 2500); else if (i & 1) hat(t, 0.15, 0.03, 6000); // tchá nos tempos 2 e 4, tchic nas fracas
  const n = REPENTE[s];
  if (n) osc('square', hz(n[0]), t, dur * n[1] * 1.2, n[2] ? 0.34 : 0.46);
  if (music.boss > 1 && s === 124) rosna(t, dur * 4); // Dona Risca: último tempo da volta
}
function playStep(t, dur) {
  if (cur === 'feira') return playFeira(t, dur);
  if (cur === 'repente') return playRepente(t, dur);
  const s = step % 32, bar = s >> 3, i = s & 7, shop = cur === 'shop';
  if (shop ? i % 4 === 0 : i % 2 === 0) osc('triangle', hz(ROOTS[bar]), t, dur * (shop ? 3 : 1.6), 0.9);
  if (shop) {
    if (i % 2 === 0) osc('square', hz(ROOTS[bar] + 24 + ARP[bar][(i >> 1) % 3]), t, dur * 1.5, 0.24);
    return;
  }
  if (LEAD[s] != null) osc('square', hz(LEAD[s]), t, dur * 1.7, 0.35);
  hat(t, 0.25);
  if (music.near) hat(t + dur / 2, 0.18); // quase lá: chimbal dobra
}

function tick() {
  const ac = master.context, want = mode === 'play' && music.boss ? 'repente' : mode;
  if (want !== cur) { cur = want; step = 0; bpm = BASE_BPM[cur]; } // troca de música: recomeça no 1, sem corte (cada nota já tem seu fade)
  // tempo-alvo: +10 % por nível de cascata (máx. +40 %), +8 % em "quase lá"; suaviza a subida e a volta
  const target = BASE_BPM[cur] * (1 + Math.min(music.lvl, 4) * 0.1 + (music.near ? 0.08 : 0));
  bpm += (target - bpm) * 0.05;
  while (next < ac.currentTime + 0.1) {
    const dur = (cur === 'feira' || cur === 'repente' ? 15 : 30) / bpm; // passo: semicolcheia nas novas, colcheia nas antigas
    playStep(next, dur);
    next += dur;
    step = (step + 1) % LEN[cur];
  }
}

function stop() {
  clearInterval(timer);
  timer = 0;
  mode = null;
}

// Chamado a cada toque e troca de tela: liga/desliga conforme gesto, mudo, volume, aba e tema ('play', 'shop', 'feira' ou nenhum).
export function syncMusic(phase) {
  const ac = audioCtx();
  const want = ac && music.vol > 0 && !sound.muted && !document.hidden && (phase === 'play' || phase === 'shop' || phase === 'feira') ? phase : null;
  if (!want) return stop();
  if (!master) {
    master = ac.createGain();
    master.gain.value = gain();
    master.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 0.1, ac.sampleRate);
    noise.getChannelData(0).forEach((_, i, a) => (a[i] = Math.random() * 2 - 1));
  }
  mode = want;
  if (!timer) {
    next = ac.currentTime + 0.05;
    timer = setInterval(tick, 25);
  }
}
