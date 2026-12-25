// Sons sintetizados com WebAudio (0 KB de arquivos).
import { gravar, ler } from '../meta/perfil.js';

let AC = null;
export const sound = { muted: ler('velhaco.mute') === '1', n: 0 }; // n: quantos efeitos já foram pedidos (o toque comum só soa se a ação não tocou nada)

// volume 0–10 (efeitos e música), salvo em localStorage
export const getVol = (k, def) => { const v = ler('velhaco.vol.' + k); return v === null ? def : Math.max(0, Math.min(10, +v || 0)); };
export const vol = { sfx: getVol('sfx', 10) };
vol.voz = getVol('voz', vol.sfx); // a voz do Pitaco nasce no volume dos efeitos: quem já os tinha calado não passa a ouvi-la
export function setVol(k, v) { // k: 'sfx' ou 'voz'
  vol[k] = v;
  gravar('velhaco.vol.' + k, v);
}

export function toggleMute() {
  sound.muted = !sound.muted;
  gravar('velhaco.mute', sound.muted ? '1' : '0');
}

// contexto compartilhado; null até o primeiro toque, porque o navegador só libera áudio num gesto
export const audioCtx = () => AC;
export function acordar() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state !== 'running') AC.resume().catch(() => { /* ainda bloqueado: o próximo toque tenta de novo */ });
  } catch { /* áudio indisponível: segue sem som */ }
}

// chiado branco de 1 s, matéria de papel, giz e pancada; cada uso começa num ponto sorteado
let branco;
function chiado() {
  if (!branco) {
    branco = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    branco.getChannelData(0).forEach((_, i, a) => { a[i] = Math.random() * 2 - 1; });
  }
  const s = AC.createBufferSource();
  s.buffer = branco;
  s.loop = true;
  return s;
}

// uma camada de efeito. tipo: forma de onda, ou 'po' (chiado filtrado em f); g: volume dentro do efeito; f1: tom em que termina
function camada(v, afina, [tipo, f, d, at = 0, g = 1, f1 = f]) {
  const t = AC.currentTime + at, env = AC.createGain(), po = tipo === 'po', o = po ? chiado() : AC.createOscillator();
  let tom = o.frequency;
  if (po) {
    const filtro = AC.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.Q.value = 1.2;
    tom = filtro.frequency;
    o.connect(filtro).connect(env);
  } else {
    o.type = tipo;
    o.connect(env);
  }
  tom.setValueAtTime(f * afina, t);
  tom.exponentialRampToValueAtTime(f1 * afina, t + d);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(v * g, t + 0.004); // 4 ms de subida: sem estalo
  env.gain.exponentialRampToValueAtTime(0.0001, t + d);
  env.connect(AC.destination);
  if (po) o.start(t, Math.random() * 0.9); else o.start(t);
  o.stop(t + d);
}

// folha virando: chiado de papel que sobe quando ela levanta e desce quando assenta; uma nova corta a que ainda soa.
// forte: página virada por querer (Caderno); sem ele, é o sopro de passar o mouse no menu
let calar;
function folha(forte) {
  if (AC.state !== 'running') return; // passar o mouse não libera o áudio: sem isto as folhas se acumulariam até o 1º toque
  calar?.();
  const s = chiado(), f = AC.createBiquadFilter(), g = AC.createGain(), corta = AC.createGain(), t = AC.currentTime;
  const v = (forte ? 0.032 : 0.0107) * vol.sfx / 10, papel = 0.8 + Math.random() * 0.4, dura = 0.26 + Math.random() * 0.08; // cada folha tem outro peso
  f.type = 'bandpass';
  f.Q.value = 0.6;
  f.frequency.setValueAtTime(600 * papel, t);
  f.frequency.linearRampToValueAtTime(2200 * papel, t + dura * 0.43);
  f.frequency.linearRampToValueAtTime(800 * papel, t + dura);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + dura * 0.33);
  g.gain.linearRampToValueAtTime(v * 0.45, t + dura * 0.6);
  g.gain.linearRampToValueAtTime(0, t + dura);
  s.connect(f).connect(g).connect(corta).connect(AC.destination);
  s.start(t, Math.random() * 0.9);
  s.stop(t + dura);
  calar = () => { corta.gain.setTargetAtTime(0, AC.currentTime, 0.005); s.stop(AC.currentTime + 0.03); }; // some em 30 ms, sem estalo
}

// n-ésimo grau da pentatônica de dó, a mesma da música da partida: a cascata sobe sem desafinar
const grau = n => 523.25 * 2 ** ((12 * Math.floor(n / 5) + [0, 2, 4, 7, 9][n % 5]) / 12);
const sobe = (tipo, notas, passo, d, fim) => notas.map((f, i) => [tipo, f, i === notas.length - 1 ? fim : d, i * passo]);
const sino = (f, d, at) => [['triangle', f, d, at], ['sine', f * 2.76, d * 0.5, at, 0.3]]; // metal: o parcial 2,76 não é harmônico

// v: volume, medido para cada efeito soar na altura da sua importância (tabela no PRD §15.9; ao mexer num timbre, medir de novo).
// afinado: melodia, não muda de tom; os outros variam até 4% a cada toque. jeitos: variações, nunca a mesma duas vezes seguidas.
// Celular quase não toca abaixo de 300 Hz: todo som grave leva uma camada acima disso
export const SFX = {
  sel: { v: 0.173, jeitos: [[['sine', 620, 0.045, 0, 1, 440], ['po', 2600, 0.015, 0, 0.5]]] }, // toque comum: madeirinha
  page: { v: 0.127, jeitos: [[['triangle', 196, 0.05], ['triangle', 392, 0.05, 0, 0.9], ['triangle', 131, 0.09, 0.08], ['triangle', 330, 0.08, 0.08, 0.9]]] }, // Título e Abertura
  carta: { v: 0.298, jeitos: [[['po', 3200, 0.04, 0, 1, 4200], ['sine', 520, 0.05, 0.01, 0.5, 640]], [['po', 2700, 0.045, 0, 1, 3800], ['sine', 580, 0.05, 0.01, 0.5, 700]]] }, // escolher na mão
  place: { v: 0.244, jeitos: [[330, 210], [360, 220], [300, 200]].map(([a, b]) => [['po', 1500, 0.035, 0, 1.2], ['triangle', a, 0.1, 0, 1, b], ['triangle', b * 3, 0.06, 0.01, 0.5]]) }, // carta na pedra
  descarte: { v: 0.473, jeitos: [[['po', 1100, 0.13, 0, 1, 3000], ['po', 1800, 0.08, 0.1, 0.6, 900]], [['po', 1400, 0.15, 0, 1, 2600], ['po', 1500, 0.08, 0.12, 0.6, 700]]] },
  bad: { v: 0.172, jeitos: [[330, 262], [311, 233]].map(ns => ns.flatMap((f, i) => [['triangle', f, 0.08 + i * 0.04, i * 0.09, 1, f * 0.75], ['triangle', f * 2.4, 0.05, i * 0.09, 0.45, f * 1.9]])) }, // duas batidas ocas, que descem
  giz: { v: 0.207, jeitos: [[['po', 3400, 0.13, 0, 1, 2600], ['po', 2800, 0.09, 0.11, 0.6, 3600]], [['po', 2900, 0.16, 0, 1, 3800]], [['po', 3800, 0.1, 0, 1, 2900], ['po', 3000, 0.12, 0.08, 0.8, 2300]]] }, // o risco que corta a forma
  caminho: { v: 0.154, jeitos: [[0, 0.21, 0.4, 0.63, 0.82, 1.05].map((at, i) => ['po', 2700 + i % 3 * 450, 0.17, 0.3 + at, 1 - i * 0.08, 3400])] }, // o giz no mapa, que começa a andar em 0,3 s
  coin: { v: 0.158, jeitos: [[988, 1319], [1047, 1397], [1175, 1480]].map(([a, b]) => [...sino(a, 0.09, 0), ...sino(b, 0.2, 0.08)]) },
  buy: { v: 0.176, jeitos: [[[660, 880]], [[587, 880]]].map(([[a, b]]) => [['po', 1800, 0.03, 0, 0.8], ...sino(a, 0.09, 0), ...sino(b, 0.14, 0.08)]) },
  beat: { v: 0.118, jeitos: [[['sine', 110, 0.12], ['triangle', 440, 0.07, 0, 0.7, 330], ['sine', 95, 0.16, 0.14], ['triangle', 392, 0.08, 0.14, 0.7, 290]]] }, // quase na meta
  lacre: { v: 0.24, jeitos: [[['triangle', 155, 0.13], ['po', 900, 0.05, 0, 1.2], ['triangle', 520, 0.06, 0, 0.9, 360]]] }, // o lacre e o carimbo da letra
  score: { v: 0.215, afinado: true, jeitos: [[0, 2, 3], [0, 3, 4], [2, 3, 5]], notas: (g, lvl) => sobe('triangle', g.map(n => grau(n + Math.min(lvl, 6))), 0.08, 0.09, 0.14) },
  contraste: { v: 0.151, afinado: true, jeitos: [[880, 1047, 1319], [1319, 1047, 1568]].map(ns => ns.flatMap((f, i) => sino(f, i === 2 ? 0.26 : 0.1, 0.26 + i * 0.08))) }, // espera as notas dos pontos
  win: { v: 0.226, afinado: true, jeitos: [[523, 659, 784, 1047], [659, 523, 784, 1047], [523, 784, 880, 1047]].map(n => sobe('triangle', n, 0.08, 0.12, 0.3)) }, // fase fechada
  vitoria: { v: 0.135, afinado: true, jeitos: [[...sobe('triangle', [523, 659, 784, 659, 784, 1047, 1319], 0.12, 0.16, 0.7), ['triangle', 784, 0.7, 0.72, 0.6], ['triangle', 262, 0.7, 0.72, 0.6]]] }, // partida vencida
  lose: { v: 0.164, afinado: true, jeitos: [[392, 330, 262], [440, 330, 247]].map(n => n.flatMap((f, i) => [['triangle', f, i === 2 ? 0.5 : 0.2, i * 0.16], ['triangle', f * 2, i === 2 ? 0.3 : 0.12, i * 0.16, 0.5]])) },
};
const ultimo = {};
export function variar(k) { // qual jeito tocar: sorteado, menos o da última vez
  const n = SFX[k].jeitos.length, de = ultimo[k] ?? -1;
  return (ultimo[k] = de < 0 ? Math.floor(Math.random() * n) : n < 2 ? 0 : (de + 1 + Math.floor(Math.random() * (n - 1))) % n);
}

// vibração curta só nos momentos do jogo, nunca no toque comum; vale mesmo com o som desligado
const VIBRA = { place: 10, score: 20, bad: 30, win: [40, 60, 80], vitoria: [40, 60, 80] };
function vibrar(k) {
  if (Object.hasOwn(VIBRA, k) && ler('velhaco.vibra') !== '0' && globalThis.matchMedia?.('(pointer: coarse)').matches) navigator.vibrate?.(VIBRA[k]);
}

// lvl: passo da cascata, que sobe o tom dos pontos; na folha, 1 = página virada por querer
export function snd(k, lvl = 0) {
  sound.n++;
  vibrar(k);
  if (sound.muted || !vol.sfx || !AC) return;
  try {
    if (k === 'folha') return folha(lvl);
    const x = SFX[k], jeito = x.jeitos[variar(k)], solto = x.afinado ? 0 : 1;
    const v = x.v * vol.sfx / 10 * (1 - solto * Math.random() * 0.12), afina = 1 + solto * (Math.random() - 0.5) * 0.08;
    for (const c of x.notas?.(jeito, lvl) ?? jeito) camada(v, afina, c);
  } catch (e) { /* áudio indisponível: segue sem som */ }
}

// Vozes da gralha, tiradas do canto da gralha-cancã: notas que escorregam, com a 2ª e a 3ª harmônicas mais fortes.
// Uma oitava abaixo da ave e na pentatônica de lá menor da música (semitons a partir de lá4 = 440 Hz: 0, 3, 5, 7, 10 e oitavas).
// nota = semitom ou [semitom, duração, escorregão]; passo = tempo entre notas; esc > 1 desce, < 1 sobe; fim = duração da última;
// filtro = corte do passa-baixa; vol = medido para todas soarem na mesma altura (Cochicho e Resmungo, um pouco abaixo); trem = tremido em centésimos de semitom.
export const VOZES = [
  { nome: 'Conversa', pool: [0, -2, 0], final: 3, passo: 0.145, dur: 0.1, fim: 0.16, vol: 0.91 }, // a de hoje: o motivo sai das letras
  { nome: 'Pergunta', notas: [-2, 0, 3, 7, 10], passo: 0.13, dur: 0.1, fim: 0.24, esc: 0.94, vol: 0.72 },
  { nome: 'Afirmação', notas: [7, 5, 3, 0, -12], passo: 0.16, dur: 0.11, fim: 0.3, vol: 0.83 },
  { nome: 'Risada', notas: [12, 10, 7, 5, 3, 0], passo: 0.08, dur: 0.06, fim: 0.12, vol: 0.84 },
  { nome: 'Cochicho', notas: [-12, -9, -12, -7, -12], passo: 0.15, dur: 0.1, fim: 0.2, filtro: 900, vol: 0.67 },
  { nome: 'Espanto', notas: [[-2, 0.28, 0.82], [10, 0.1], [12, 0.14]], passo: 0.25, dur: 0.1, vol: 0.88 },
  { nome: 'Resmungo', notas: [-12, -14, -12, -17], passo: 0.22, dur: 0.2, fim: 0.3, filtro: 1200, trem: 30, vol: 0.75 },
  { nome: 'Cantoria', notas: [0, 3, 7, 12], passo: 0.14, dur: 0.1, fim: 0.35, vol: 0.61 },
  { nome: 'Pressa', notas: [0, 0, 0, 0, 3, 10], passo: 0.07, dur: 0.05, fim: 0.16, vol: 0.79 },
  { nome: 'Pregão', notas: [0, 5, 7, 12], passo: 0.16, dur: 0.12, fim: 0.55, vol: 0.52 },
];
const ANIMADAS = [3, 5, 7, 8], CALMAS = [0, 2, 4, 6, 9];
// a mesma frase soa sempre igual: "?" pergunta, "!" uma das animadas, o resto uma das calmas
export function vozDe(texto) {
  const t = texto.trim(), soma = [...t].reduce((a, c) => a + c.charCodeAt(0), 0);
  return t.endsWith('?') ? 1 : t.includes('!') ? ANIMADAS[soma % 4] : CALMAS[soma % 5];
}
const PARCIAIS = [0, 0.35, 1, 0.55, 0.12, 0.2];
let onda, voz;
export function falar(texto, espera = 0.1, k) {
  if (sound.muted || !vol.voz || !AC || !texto) return;
  try {
    const v = VOZES[k ?? vozDe(texto)], t0 = AC.currentTime + espera;
    let ns = v.notas;
    if (v.pool) { // Conversa: de 3 a 6 notas, conforme o tamanho do texto
      const n = Math.max(2, Math.min(5, Math.round(texto.length / 20) + 1));
      ns = Array.from({ length: n }, (_, i) => v.pool[texto.charCodeAt(i * 3 % texto.length) % 3]).concat(v.final);
    }
    const dura = l => (l - 1) * v.passo + (v.fim ?? v.dur);
    if (texto.length > 60 && dura(2 * ns.length - 1) <= 1.2) ns = ns.slice(0, -1).concat(ns); // texto longo: o motivo repete
    voz?.gain.setTargetAtTime(0, AC.currentTime, 0.015); // uma fala por vez
    onda ??= AC.createPeriodicWave(new Float32Array(PARCIAIS.length), new Float32Array(PARCIAIS));
    voz = AC.createGain();
    voz.gain.value = 0.17 * v.vol * vol.voz / 10;
    const filtro = AC.createBiquadFilter(); // tira a aspereza do alto
    filtro.type = 'lowpass';
    filtro.frequency.value = v.filtro ?? 2400;
    voz.connect(filtro).connect(AC.destination);
    ns.forEach((x, i) => {
      const [semi, d = i === ns.length - 1 ? v.fim ?? v.dur : v.dur, esc = v.esc ?? 1.05] = [].concat(x);
      const f = 440 * 2 ** (semi / 12), o = AC.createOscillator(), g = AC.createGain(), t = t0 + i * v.passo;
      o.setPeriodicWave(onda);
      o.frequency.setValueAtTime(f * esc, t);
      o.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.06, d * 0.6));
      if (v.trem) { // tremido: um oscilador lento mexe no tom
        const l = AC.createOscillator(), lg = AC.createGain();
        l.frequency.value = 7;
        lg.gain.value = v.trem;
        l.connect(lg).connect(o.detune);
        l.start(t);
        l.stop(t + d + 0.01);
      }
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(1, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(voz);
      o.start(t);
      o.stop(t + d + 0.01);
    });
  } catch { /* áudio indisponível: segue sem som */ }
}
