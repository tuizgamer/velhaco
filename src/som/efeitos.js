// Sons sintetizados com WebAudio (0 KB de arquivos).
import { gravar, ler } from '../meta/perfil.js';

let AC = null;
export const sound = { muted: ler('velhaco.mute') === '1' };

// volume 0–10 (efeitos e música), salvo em localStorage
export const getVol = (k, def) => { const v = ler('velhaco.vol.' + k); return v === null ? def : Math.max(0, Math.min(10, +v || 0)); };
export const vol = { sfx: getVol('sfx', 10) };
export function setSfxVol(v) {
  vol.sfx = v;
  gravar('velhaco.vol.sfx', v);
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

function tone(f, d, ty, at) {
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at;
  o.type = ty;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.204 * vol.sfx / 10, t); // 1,7× o volume da v0.15.0
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(AC.destination);
  o.start(t);
  o.stop(t + d);
}

// folha virando: chiado de papel que sobe quando ela levanta e desce quando assenta; uma nova corta a que ainda soa
let chiado, calar;
function folha() {
  if (AC.state !== 'running') return; // passar o mouse não libera o áudio: sem isto as folhas se acumulariam até o 1º toque
  calar?.();
  if (!chiado) {
    chiado = AC.createBuffer(1, AC.sampleRate * 0.3, AC.sampleRate);
    chiado.getChannelData(0).forEach((_, i, a) => { a[i] = Math.random() * 2 - 1; });
  }
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), corta = AC.createGain(), t = AC.currentTime, v = 0.0107 * vol.sfx / 10; // 35% da música da feira, medido com os volumes de fábrica
  s.buffer = chiado;
  f.type = 'bandpass';
  f.Q.value = 0.6;
  f.frequency.setValueAtTime(600, t);
  f.frequency.linearRampToValueAtTime(2200, t + 0.13);
  f.frequency.linearRampToValueAtTime(800, t + 0.3);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.1);
  g.gain.linearRampToValueAtTime(v * 0.45, t + 0.18);
  g.gain.linearRampToValueAtTime(0, t + 0.3);
  s.connect(f).connect(g).connect(corta).connect(AC.destination);
  s.start(t);
  calar = () => { corta.gain.setTargetAtTime(0, AC.currentTime, 0.005); s.stop(AC.currentTime + 0.03); }; // some em 30 ms, sem estalo
}

const SFX = {
  page: [[196, 0.04, 'triangle'], [131, 0.08, 'triangle']], // toque grave: Título, abertura e abas do Caderno
  sel: [[440, 0.05, 'sine']],
  place: [[220, 0.09, 'triangle'], [330, 0.07, 'triangle']],
  bad: [[140, 0.15, 'sawtooth']],
  coin: [[988, 0.08, 'square'], [1319, 0.14, 'square']],
  buy: [[660, 0.08, 'square'], [880, 0.1, 'square']],
  win: [[523, 0.12, 'triangle'], [659, 0.12, 'triangle'], [784, 0.12, 'triangle'], [1047, 0.3, 'triangle']],
  lose: [[392, 0.18, 'sawtooth'], [330, 0.18, 'sawtooth'], [262, 0.35, 'sawtooth']],
  beat: [[110, 0.12, 'sine'], [95, 0.16, 'sine']],
  lacre: [[155, 0.13, 'triangle']], // batida seca e baixa: o lacre e o carimbo da letra
  contraste: [[523, 0.1, 'triangle'], [659, 0.1, 'triangle'], [880, 0.2, 'triangle']],
  tick: [[523, 0.07, 'square']],
  score: [[523, 0.09, 'triangle'], [659, 0.09, 'triangle'], [784, 0.14, 'triangle']],
};

// vibração curta só nos momentos do jogo, nunca no toque comum; vale mesmo com o som desligado
const VIBRA = { place: 10, score: 20, bad: 30, win: [40, 60, 80] };
function vibrar(k) {
  if (Object.hasOwn(VIBRA, k) && ler('velhaco.vibra') !== '0' && globalThis.matchMedia?.('(pointer: coarse)').matches) navigator.vibrate?.(VIBRA[k]);
}

// lvl sobe o tom (cascata ou passo da conta)
export function snd(k, lvl = 0) {
  vibrar(k);
  if (sound.muted || !vol.sfx || !AC) return;
  try {
    if (k === 'folha') return folha();
    (SFX[k] || []).forEach((n, i) => tone(n[0] * (k === 'score' || k === 'tick' ? 1 + 0.12 * lvl : 1), n[1], n[2], i * 0.08));
  } catch (e) { /* áudio indisponível: segue sem som */ }
}

// Vozes da gralha, tiradas do canto da gralha-cancã: notas que escorregam, com a 2ª e a 3ª harmônicas mais fortes.
// Uma oitava abaixo da ave e na pentatônica de lá menor da música (semitons a partir de lá4 = 440 Hz: 0, 3, 5, 7, 10 e oitavas).
// nota = semitom ou [semitom, duração, escorregão]; passo = tempo entre notas; esc > 1 desce, < 1 sobe; fim = duração da última;
// filtro = corte do passa-baixa; vol = ajuste de volume; trem = tremido em centésimos de semitom.
export const VOZES = [
  { nome: 'Conversa', pool: [0, -2, 0], final: 3, passo: 0.145, dur: 0.1, fim: 0.16 }, // a de hoje: o motivo sai das letras
  { nome: 'Pergunta', notas: [-2, 0, 3, 7, 10], passo: 0.13, dur: 0.1, fim: 0.24, esc: 0.94 },
  { nome: 'Afirmação', notas: [7, 5, 3, 0, -12], passo: 0.16, dur: 0.11, fim: 0.3 },
  { nome: 'Risada', notas: [12, 10, 7, 5, 3, 0], passo: 0.08, dur: 0.06, fim: 0.12 },
  { nome: 'Cochicho', notas: [-12, -9, -12, -7, -12], passo: 0.15, dur: 0.1, fim: 0.2, filtro: 900, vol: 0.7 },
  { nome: 'Espanto', notas: [[-2, 0.28, 0.82], [10, 0.1], [12, 0.14]], passo: 0.25, dur: 0.1 },
  { nome: 'Resmungo', notas: [-12, -14, -12, -17], passo: 0.22, dur: 0.2, fim: 0.3, filtro: 1200, trem: 30, vol: 0.95 },
  { nome: 'Cantoria', notas: [0, 3, 7, 12], passo: 0.14, dur: 0.1, fim: 0.35 },
  { nome: 'Pressa', notas: [0, 0, 0, 0, 3, 10], passo: 0.07, dur: 0.05, fim: 0.16 },
  { nome: 'Pregão', notas: [0, 5, 7, 12], passo: 0.16, dur: 0.12, fim: 0.55 },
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
  if (sound.muted || !vol.sfx || !AC || !texto) return;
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
    voz.gain.value = 0.17 * (v.vol ?? 1) * vol.sfx / 10;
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
