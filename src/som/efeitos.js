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
  g.gain.setValueAtTime(0.12 * vol.sfx / 10, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(AC.destination);
  o.start(t);
  o.stop(t + d);
}

const SFX = {
  sel: [[440, 0.05, 'sine']],
  place: [[220, 0.09, 'triangle'], [330, 0.07, 'triangle']],
  bad: [[140, 0.15, 'sawtooth']],
  coin: [[988, 0.08, 'square'], [1319, 0.14, 'square']],
  buy: [[660, 0.08, 'square'], [880, 0.1, 'square']],
  win: [[523, 0.12, 'triangle'], [659, 0.12, 'triangle'], [784, 0.12, 'triangle'], [1047, 0.3, 'triangle']],
  lose: [[392, 0.18, 'sawtooth'], [330, 0.18, 'sawtooth'], [262, 0.35, 'sawtooth']],
  beat: [[110, 0.12, 'sine'], [95, 0.16, 'sine']],
  contraste: [[523, 0.1, 'triangle'], [659, 0.1, 'triangle'], [880, 0.2, 'triangle']],
  page: [[196, 0.04, 'triangle'], [131, 0.08, 'triangle']], // papel virando
  tick: [[523, 0.07, 'square']],
  score: [[523, 0.09, 'triangle'], [659, 0.09, 'triangle'], [784, 0.14, 'triangle']],
};

// lvl sobe o tom (cascata ou passo da conta)
export function snd(k, lvl = 0) {
  if (sound.muted || !vol.sfx || !AC) return;
  try {
    (SFX[k] || []).forEach((n, i) => tone(n[0] * (k === 'score' || k === 'tick' ? 1 + 0.12 * lvl : 1), n[1], n[2], i * 0.08));
  } catch (e) { /* áudio indisponível: segue sem som */ }
}
