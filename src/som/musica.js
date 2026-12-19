// Música chiptune procedural (0 KB de arquivos): lead quadrada, baixo triangular, chimbal de ruído.
import { sound, audioCtx, getVol } from './efeitos.js';

// volume 0–10; sem velhaco.vol.mus salvo, o antigo velhaco.music === '0' (desligada) vira 0
export const music = { vol: getVol('mus', localStorage.getItem('velhaco.music') === '0' ? 0 : 5), lvl: 0, near: false };
const gain = () => 0.03 * music.vol / 10;
export function setMusicVol(v) {
  music.vol = v;
  localStorage.setItem('velhaco.vol.mus', v);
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
const BASE_BPM = 100, hz = m => 440 * 2 ** ((m - 69) / 12);

let master, noise, timer = 0, step = 0, next = 0, bpm = BASE_BPM, mode = null; // mode: 'play' | 'shop' | null

function osc(type, f, t, d, v) {
  const o = master.context.createOscillator(), g = master.context.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + d);
}
function hat(t, v) {
  const s = master.context.createBufferSource(), g = master.context.createGain();
  s.buffer = noise;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
  s.connect(g);
  g.connect(master);
  s.start(t);
  s.stop(t + 0.05);
}

function playStep(t, dur) {
  const s = step % 32, bar = s >> 3, i = s & 7, shop = mode === 'shop';
  if (shop ? i % 4 === 0 : i % 2 === 0) osc('triangle', hz(ROOTS[bar]), t, dur * (shop ? 3 : 1.6), 0.9);
  if (shop) {
    if (i % 2 === 0) osc('square', hz(ROOTS[bar] + 24 + ARP[bar][(i >> 1) % 3]), t, dur * 1.5, 0.15);
    return;
  }
  if (LEAD[s] != null) osc('square', hz(LEAD[s]), t, dur * 1.7, 0.35);
  hat(t, 0.25);
  if (music.near) hat(t + dur / 2, 0.18); // quase lá: chimbal dobra
}

function tick() {
  const ac = master.context;
  // tempo-alvo: +10 % por nível de cascata (máx. +40 %), +8 % em "quase lá"; suaviza a subida e a volta
  const target = BASE_BPM * (1 + Math.min(music.lvl, 4) * 0.1 + (music.near ? 0.08 : 0));
  bpm += (target - bpm) * 0.05;
  while (next < ac.currentTime + 0.1) {
    const dur = 30 / bpm; // colcheia
    playStep(next, dur);
    next += dur;
    step++;
  }
}

function stop() {
  clearInterval(timer);
  timer = 0;
  mode = null;
}

// Chamado a cada render: liga/desliga conforme gesto, mute, toggle, aba e fase. Só toca se o contexto já existe (criado num gesto).
export function syncMusic(phase) {
  if (phase === 'map' || phase === 'event') phase = 'shop'; // mapa e eventos tocam o tema do Mascate
  const ac = audioCtx();
  const want = ac && music.vol > 0 && !sound.muted && !document.hidden && (phase === 'play' || phase === 'shop') ? phase : null;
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
    if (ac.state === 'suspended') ac.resume();
    next = ac.currentTime + 0.05;
    timer = setInterval(tick, 25);
  }
}
