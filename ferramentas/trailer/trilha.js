// A trilha dos trailers, 0 KB de arquivos: os temas do jogo (src/som/musica.js) tocados por instrumentos de feira sintetizados, e os efeitos do próprio jogo.
// Todo tempo aqui é em quadros (60 por segundo), para casar com o corte da imagem.
import { SANFONA, FEIRA, BAIXO, FRASES, LEAD } from '/src/som/musica.js';

const SR = 48000, hz = m => 440 * 2 ** ((m - 69) / 12);
let ctx, saida, eco, inicio = 0, semente = 5;
const acaso = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
const s = f => f / 60 - inicio;
let chiado;
// tocar é pôr na fila [quadro, ação, comprida?]: gravar() reparte a fila em janelas curtas, porque milhares de notas num contexto só travam
const fila = [], pede = (toca, longa = 0) => { const eu = (f, ...a) => { fila.push([f, () => { ganho = MIXAGEM.get(eu) ?? 1; toca(f, ...a); }, longa]); }; return eu; };
let ganho = 1;
const MIXAGEM = new Map();

// ---- ferramentas ----
const no = (tipo, props = {}) => { const n = ctx['create' + tipo](); for (const [k, v] of Object.entries(props)) if (n[k] instanceof AudioParam) n[k].value = v; else n[k] = v; return n; };
const liga = (...ns) => { ns.reduce((a, b) => (a.connect(b), b)); return ns.at(-1); };
function env(t, sobe, dura, v, fim = 0.08) { // sobe, segura e solta
  const g = no('Gain');
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + sobe);
  g.gain.setValueAtTime(v, Math.max(t + sobe, t + dura - fim));
  g.gain.linearRampToValueAtTime(0.0001, Math.max(t + sobe, t + dura - fim) + fim);
  return g;
}
function some(t, v, dura) { const g = no('Gain'); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dura); return g; }
function osc(tipo, f, t, d, det = 0) { const o = no('Oscillator', { type: tipo, frequency: f, detune: det }); o.start(t); o.stop(t + d); return o; }
function ruido(t, d) { const b = no('BufferSource', { buffer: chiado, loop: true }); b.start(t, acaso() * 2); b.stop(t + d); return b; }
function sair(n, seco = 1, molhado = 0.15, lado = 0) { const p = no('StereoPanner', { pan: lado }); n.connect(p); const a = no('Gain', { gain: seco * ganho }), b = no('Gain', { gain: molhado * ganho }); liga(p, a, saida); liga(p, b, eco); }

// ---- instrumentos ----
const sanfona = pede((f, notas, d, v = 0.1, { lado = -0.15, brilho = 3200, eco: e = 0.18 } = {}) => {
  const t = s(f), dur = (d / 60), m = no('Gain'), g = env(t, 0.022, dur, v, 0.06);
  for (const n of [].concat(notas)) for (const det of [-9, 0, 8]) liga(osc(det ? 'sawtooth' : 'square', hz(n), t, dur + 0.1, det), no('Gain', { gain: det ? 0.5 : 0.28 }), m);
  sair(liga(m, no('BiquadFilter', { type: 'peaking', frequency: 1050, Q: 0.9, gain: 7 }), no('BiquadFilter', { type: 'highpass', frequency: 220 }), no('BiquadFilter', { type: 'lowpass', frequency: brilho }), g), 1, e, lado);
});
// corda dedilhada (Karplus-Strong), duas cordas por nota como na viola caipira
const cordas = new Map();
function corda(n) {
  if (!cordas.has(n)) {
    const L = SR * 2, b = ctx.createBuffer(1, L, SR), a = b.getChannelData(0), N = SR / hz(n), M = Math.floor(N), x = N - M, perda = 0.9965 - Math.max(0, n - 55) * 0.00006;
    let z = 0;
    for (let i = 0; i < L; i++) {
      if (i <= M) { z = z * 0.35 + (acaso() * 2 - 1) * 0.65; a[i] = z; }
      else { const p = a[i - M] * (1 - x) + a[i - M - 1] * x, q = a[Math.max(0, i - M - 1)] * (1 - x) + a[Math.max(0, i - M - 2)] * x; a[i] = (p * 0.56 + q * 0.44) * perda; }
    }
    cordas.set(n, b);
  }
  return cordas.get(n);
}
const viola = pede((f, n, v = 0.3, { lado = 0.25, eco: e = 0.3, dura = 1.9, oitava = true } = {}) => {
  const t = s(f), m = no('Gain');
  for (const [x, atraso, g, det] of [[n, 0, 1, 0], ...(oitava ? [[n + 12, 0.007, 0.42, 5]] : [])]) { const b = no('BufferSource', { buffer: corda(x), detune: det }); b.start(t + atraso); liga(b, no('Gain', { gain: g }), m); }
  sair(liga(m, no('BiquadFilter', { type: 'peaking', frequency: 240, Q: 1, gain: 4 }), no('BiquadFilter', { type: 'peaking', frequency: 2600, Q: 0.8, gain: 4 }), some(t, v, dura)), 1, e, lado);
});
const rabeca = pede((f, n, d, v = 0.12, { de = n, lado = -0.3, eco: e = 0.45 } = {}) => {
  const t = s(f), dur = (d / 60), o = osc('sawtooth', hz(de), t, dur + 0.3), m = no('Gain'), g = env(t, Math.min(0.12, dur * 0.3), dur, v, 0.14);
  o.frequency.setValueAtTime(hz(de), t);
  o.frequency.exponentialRampToValueAtTime(hz(n), t + 0.09);
  const vib = no('Gain', { gain: 0 });
  vib.gain.setValueAtTime(0, t + 0.12);
  vib.gain.linearRampToValueAtTime(17, t + 0.4);
  liga(osc('sine', 5.6, t, dur + 0.3), vib).connect(o.detune);
  for (const [fr, Q, w] of [[480, 3, 1], [1150, 5, 0.8], [2700, 6, 0.55]]) liga(o, no('BiquadFilter', { type: 'bandpass', frequency: fr, Q }), no('Gain', { gain: w * 2 }), m);
  liga(ruido(t, dur), no('BiquadFilter', { type: 'bandpass', frequency: 3300, Q: 1 }), no('Gain', { gain: 0.035 }), m);
  sair(liga(m, g), 1, e, lado);
});
const baixo = pede((f, n, d, v = 0.34) => {
  const t = s(f), dur = (d / 60), m = no('Gain'), g = env(t, 0.008, dur, v, 0.05);
  liga(osc('triangle', hz(n), t, dur + 0.1), m);
  liga(osc('sine', hz(n), t, dur + 0.1), m);
  sair(liga(m, no('BiquadFilter', { type: 'lowpass', frequency: 620 }), g), 1, 0.02);
});
const cama = pede((f, notas, d, v = 0.05, { sobe = 0.9, corte = 850, eco: e = 0.5 } = {}) => { // acorde comprido, sem ataque
  const t = s(f), dur = (d / 60), m = no('Gain');
  for (const n of notas) for (const [det, tipo] of [[-11, 'sawtooth'], [10, 'sawtooth'], [0, 'triangle']]) liga(osc(tipo, hz(n), t, dur + 0.1, det), m);
  sair(liga(m, no('BiquadFilter', { type: 'lowpass', frequency: corte, Q: 0.6 }), env(t, Math.min(sobe, dur / 2), dur, v, Math.min(0.9, dur / 3))), 1, e);
}, 1);
const zabumba = pede((f, v = 0.9) => {
  const t = s(f), o = osc('sine', 120, t, 0.45);
  o.frequency.setValueAtTime(125, t);
  o.frequency.exponentialRampToValueAtTime(50, t + 0.09);
  sair(liga(o, some(t, v * 0.8, 0.4)), 1, 0.05);
  sair(liga(ruido(t, 0.03), no('BiquadFilter', { type: 'lowpass', frequency: 1200 }), some(t, v * 0.25, 0.03)), 1, 0.03);
});
const bacalhau = pede((f, v = 0.2) => sair(liga(ruido(s(f), 0.07), no('BiquadFilter', { type: 'bandpass', frequency: 2900, Q: 0.8 }), some(s(f), v, 0.06)), 1, 0.12, 0.1));
const triangulo = pede((f, aberto, v = 0.05) => { const t = s(f), d = aberto ? 0.32 : 0.05; for (const [x, w] of [[4310, 0.7], [6120, 1], [8790, 0.7], [11200, 0.4]]) sair(liga(osc('sine', x, t, d), some(t, v * w, d)), 1, 0.12, 0.4); });
const palma = pede((f, v = 0.3) => { for (const [a, w] of [[0, 0.6], [0.011, 0.7], [0.024, 1]]) sair(liga(ruido(s(f) + a, 0.12), no('BiquadFilter', { type: 'bandpass', frequency: 1500, Q: 1.3 }), some(s(f) + a, v * w, a > 0.02 ? 0.12 : 0.02)), 1, 0.3, -0.35); });
const pandeiro = pede((f, v = 0.08) => sair(liga(ruido(s(f), 0.09), no('BiquadFilter', { type: 'highpass', frequency: 6500 }), some(s(f), v, 0.07)), 1, 0.08, 0.3));
const caixa = pede((f, v = 0.2) => sair(liga(ruido(s(f), 0.14), no('BiquadFilter', { type: 'bandpass', frequency: 2100, Q: 0.5 }), some(s(f), v, 0.12)), 1, 0.15));
const estouro = pede((f, v = 1) => { // pancada grande: grave que cai, com pó por cima
  const t = s(f), o = osc('sine', 90, t, 1.9);
  o.frequency.setValueAtTime(95, t);
  o.frequency.exponentialRampToValueAtTime(29, t + 0.6);
  sair(liga(o, some(t, v, 1.7)), 1, 0.2);
  sair(liga(ruido(t, 0.7), no('BiquadFilter', { type: 'lowpass', frequency: 900 }), some(t, v * 0.45, 0.5)), 1, 0.5);
});
const sopro = pede((f, d, v = 0.2, de = 400, ate = 5000) => { // vento que sobe (ou desce, se de > ate)
  const t = s(f), dur = (d / 60), b = no('BiquadFilter', { type: 'bandpass', Q: 1.1 }), g = no('Gain');
  b.frequency.setValueAtTime(de, t);
  b.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + dur * 0.92);
  g.gain.linearRampToValueAtTime(0, t + dur);
  sair(liga(ruido(t, dur), b, g), 1, 0.3);
}, 1);
const giz = pede((f, d, v = 0.3, lado = 0) => { // giz arrastando: chiado que treme
  const t = s(f), dur = (d / 60), g = env(t, 0.01, dur, v, 0.03);
  for (let x = 0.01; x < dur - 0.03; x += 0.012) g.gain.linearRampToValueAtTime(v * (0.35 + 0.65 * acaso()), t + x);
  sair(liga(ruido(t, dur), no('BiquadFilter', { type: 'bandpass', frequency: 3600, Q: 1.6 }), no('BiquadFilter', { type: 'highpass', frequency: 1500 }), g), 1, 0.25, lado);
  sair(liga(ruido(t, 0.04), no('BiquadFilter', { type: 'lowpass', frequency: 700 }), some(t, v * 1.4, 0.04)), 1, 0.15, lado);
});
const papel = pede((f, v = 0.16) => { sair(liga(ruido(s(f), 0.12), no('BiquadFilter', { type: 'bandpass', frequency: 1900, Q: 0.7 }), some(s(f), v, 0.1)), 1, 0.1); sair(liga(osc('triangle', 150, s(f) + 0.05, 0.12), some(s(f) + 0.05, v, 0.11)), 1, 0.05); });
const grilos = pede((f, d, v = 0.012) => {
  const t = s(f);
  for (const [fr, per, lado] of [[4150, 0.61, -0.7], [4480, 0.83, 0.6], [3900, 1.07, 0.1]]) {
    const o = osc('sine', fr, t, (d / 60)), g = no('Gain', { gain: 0 });
    for (let x = acaso() * 0.4; x < (d / 60) - 0.3; x += per) for (let k = 0; k < 4; k++) { g.gain.setValueAtTime(0, t + x + k * 0.045); g.gain.linearRampToValueAtTime(v, t + x + k * 0.045 + 0.012); g.gain.linearRampToValueAtTime(0, t + x + k * 0.045 + 0.034); }
    sair(liga(o, g), 1, 0.3, lado);
  }
}, 1);
const rosna = pede((f, d, n = 38, v = 0.3) => { // o tremor grave da Dona Risca, o mesmo do jogo
  const t = s(f), dur = (d / 60), o = osc('triangle', hz(n), t, dur), q = osc('sawtooth', hz(n - 12), t, dur), l = osc('sine', 8, t, dur), lg = no('Gain', { gain: 0.35 }), am = no('Gain', { gain: 0.6 }), m = no('Gain');
  liga(l, lg).connect(am.gain);
  liga(o, m); liga(q, no('Gain', { gain: 0.35 }), m);
  sair(liga(m, no('BiquadFilter', { type: 'lowpass', frequency: 420 }), am, env(t, dur * 0.35, dur, v, dur * 0.3)), 1, 0.3);
}, 1);
const chave = pede(f => sair(liga(osc('sine', 3100 + 500 * acaso(), s(f), 0.2), some(s(f), 0.05, 0.18)), 1, 0.4));
const relogio = pede((f, v = 0.12) => sair(liga(osc('square', 2100, s(f), 0.02), some(s(f), v, 0.018)), 1, 0.3, 0.3));

for (const [i, v] of [[sanfona, 2.3], [viola, 1.9], [rabeca, 2], [cama, 1.5], [baixo, 0.5], [zabumba, 0.5], [estouro, 0.5], [rosna, 0.6], [triangulo, 1.7], [bacalhau, 1.5], [palma, 1.4], [pandeiro, 1.6], [caixa, 1.3], [giz, 1.5], [papel, 1.4], [grilos, 1.6], [sopro, 0.8]]) MIXAGEM.set(i, v);

// ---- os dois temas do jogo, arranjados ----
const TRIADE = { 43: [55, 59, 62], 41: [53, 57, 60], 48: [55, 60, 64] };
// Forró da Feira: passo = semicolcheia; `ate` passos a partir de s0; camadas ligadas por nome
function forro(f0, passo, ate, { s0 = 0, v = 1, sanf = 1, vio = 0, palmas = 0, terca = 0, base = 1 } = {}) {
  for (let k = 0; k < ate; k++) {
    const x = s0 + k, p = x % 64, i = p & 7, f = f0 + k * passo, r = FEIRA[p >> 3], n = SANFONA[p];
    if (base) {
      if (i === 0) { zabumba(f, 0.95 * v); baixo(f, r, passo * 2.7, 0.36 * v); }
      if (i === 3) { zabumba(f, 0.5 * v); baixo(f, r, passo * 2.2, 0.24 * v); }
      if (i === 6) { zabumba(f, 0.7 * v); baixo(f, r - 5, passo * 1.9, 0.32 * v); bacalhau(f, 0.22 * v); }
      if (i === 4) bacalhau(f, 0.3 * v);
      triangulo(f, i % 4 === 2, (i % 4 === 2 ? 0.05 : 0.026) * v);
      if (i === 2 || i === 5) sanfona(f, TRIADE[r], passo * 0.9, 0.028 * v, { lado: 0.35, brilho: 2400 });
      if (i & 1) pandeiro(f, 0.05 * v);
    }
    if (palmas && i === 4) palma(f, 0.3 * v);
    if (n != null && sanf) {
      let d = 1; while (d < 4 && SANFONA[(p + d) % 64] == null) d++;
      sanfona(f, terca ? [n + 12, n + 12 - (n % 12 === 7 || n % 12 === 0 ? 5 : 3)] : n, passo * d * 0.94, (terca ? 0.058 : 0.085) * sanf * v);
      if (terca) sanfona(f, n, passo * d * 0.94, 0.05 * sanf * v, { lado: 0.2 });
    }
    if (vio) viola(f, TRIADE[r][[0, 2, 1, 2][k & 3]] + (vio > 1 ? 12 : 0), (k & 3 ? 0.13 : 0.2) * v, { dura: 0.6, eco: 0.15 });
  }
}
// Repente da Velha: 128 passos por volta; corpo = quanto da banda toca
function repente(f0, passo, ate, { s0 = 0, v = 1, corpo = 1, canto = 'viola', alto = 0 } = {}) {
  for (let k = 0; k < ate; k++) {
    const x = (s0 + k) % 128, i = x & 15, f = f0 + k * passo;
    if (!(i & 1)) baixo(f, BAIXO[i >> 1] - 12, passo * 1.5, 0.4 * v * corpo);
    if (!(i & 1) && corpo > 0.4) viola(f, BAIXO[i >> 1], 0.2 * v, { dura: 0.4, eco: 0.1, lado: -0.25, oitava: false });
    if (corpo > 0.4) { if (i % 8 === 0) zabumba(f, 0.95 * v); if (i % 8 === 3 || i % 8 === 6) zabumba(f, 0.5 * v); }
    if (i === 4 || i === 12) { bacalhau(f, 0.4 * v); if (corpo > 0.7) palma(f, 0.34 * v); }
    if (i & 1) pandeiro(f, 0.09 * v);
    for (const [p, n, d] of FRASES[x >> 5]) if (p === (x & 31)) {
      const m = n - ((x >> 5) & 1 ? 12 : 0) + alto, dur = passo * d * 1.05, vv = v * (2.4 - 1.4 * corpo); // banda pequena: a melodia vem para a frente
      if (canto.includes('viola')) viola(f, m, 0.34 * vv, { dura: 0.9, eco: 0.22 });
      if (canto.includes('sanfona')) sanfona(f, corpo > 0.9 ? [m, m - 12] : m, dur, 0.075 * vv);
      if (canto.includes('rabeca')) rabeca(f, m, dur * 1.1, 0.13 * vv, { de: m - 1, eco: 0.25 });
    }
  }
}
const rufo = (a, b, v = 0.2) => { for (let f = a, n = 0; f < b; n++) { caixa(f, v * (0.2 + 0.8 * (f - a) / (b - a)) * (n & 1 ? 0.7 : 1)); f += Math.max(3.4, 8 - 5 * (f - a) / (b - a)); } };
const acorde = (f, notas, d, v = 1) => { sanfona(f, notas, d, 0.055 * v, { eco: 0.35 }); notas.forEach((n, i) => viola(f + i * 1.6, n, 0.26 * v)); baixo(f, notas[0] - 12, d * 0.8, 0.34 * v); };

// ---- trailer de jogo ----
function jogo(J) {
  // silêncio da noite; a viola responde a cada carta
  grilos(0, 300);
  cama(0, [45, 52], 300, 0.04, { sobe: 1.4 });
  [[30, 57], [119, 60], [208, 64]].forEach(([f, n], i) => { viola(f, n, 0.42, { eco: 0.5 }); viola(f + 8, n + 7, 0.2, { eco: 0.5 }); zabumba(f, 0.45 + 0.12 * i); });
  for (let f = 208; f < 262; f += 15) zabumba(f, 0.35);
  sopro(255, 45, 0.24);
  // Forró da Feira, 120 BPM: semicolcheia = 7,5 quadros
  estouro(300, 0.8);
  forro(300, 7.5, 64, {});
  forro(780, 7.5, 64, { vio: 1, palmas: 1 });
  forro(1260, 7.5, 64, { vio: 1, palmas: 1, terca: 1 });
  forro(1740, 7.5, 28, { vio: 2, palmas: 1, terca: 1, v: 1.05 });
  rufo(1860, 1950, 0.3);
  sopro(1890, 90, 0.3, 300, 7000);
  estouro(1830, 0.7);
  acorde(1950, [55, 62, 67, 71], 26, 0.9);
  // pausa: a feira tem dona
  estouro(1981, 0.75);
  rosna(1985, 140, 38, 0.3);
  cama(1985, [38, 45, 50, 53], 150, 0.045);
  for (const f of [2030, 2055, 2080, 2105]) zabumba(f, 0.4);
  sopro(2085, 45, 0.25);
  // Repente, 144 BPM: semicolcheia = 6,25 quadros
  estouro(2130, 0.7);
  repente(2130, 6.25, 48, { canto: 'viola' });
  repente(2430, 6.25, 48, { s0: 64, canto: 'viola rabeca' });
  estouro(2730, 0.8);
  rosna(2730, 150, 38, 0.42);
  cama(2730, [38, 44, 50], 150, 0.05);
  for (const f of [2755, 2780, 2805, 2830, 2842, 2855, 2861, 2867, 2873]) zabumba(f, 0.55);
  sopro(2820, 60, 0.3, 200, 6000);
  estouro(2880, 0.7);
  repente(2880, 6.25, 16, { s0: 96, canto: 'sanfona viola' });
  repente(2980, 6.25, 32, { canto: 'sanfona viola rabeca', v: 1.05 });
  rufo(3080, 3178, 0.32);
  sopro(3110, 72, 0.3, 300, 8000);
  // a jogada final: um respiro e a banda inteira
  estouro(3205, 1);
  repente(3205, 6.25, 32, { s0: 64, canto: 'sanfona viola rabeca', v: 1.08 });
  acorde(3405, [50, 57, 62, 66, 69], 70, 1.15);
  estouro(3405, 0.7);
  // cartão final: a feira de novo, e o acorde
  forro(3480, 7.5, 16, { s0: 0, terca: 1, vio: 1, palmas: 1 });
  forro(3600, 7.5, 8, { s0: 48, terca: 1, vio: 1 });
  acorde(3660, [55, 62, 67, 71, 74], 56, 1.1);
  estouro(3660, 0.55);
  zabumba(3480, 1); estouro(3480, 0.6);
  // a piada do fim
  grilos(3730, 220, 0.01);
  [[3790, 64], [3815, 60], [3840, 57], [3900, 52]].forEach(([f, n]) => viola(f, n, 0.26, { eco: 0.5 }));

  J.LEGENDAS.forEach(([a]) => papel(a + 3, 0.14));
  J.PLANOS.forEach(p => {
    if (p.corte) giz(p.em - 6, 13, 0.5);
    if (p.velha) papel(p.em + 8, 0.2);
    else if (p.soco) bacalhau(p.em, 0.2);
  });
}

// ---- trailer de história ----
function historia(H) {
  const E = H.EM;
  // 1. a mesa, o giz e o empate
  grilos(0, E.cor2);
  cama(0, [33, 45, 52], 560, 0.05, { sobe: 2.4, corte: 600 });
  H.RISCOS.forEach(([f, d, lado]) => giz(f, d, 0.34, lado));
  H.MARCAS.forEach(([f, k, , lado], i) => { giz(f, k === 'x' ? 6 : 12, 0.26, lado); if (k === 'x') giz(f + 7, 6, 0.24, lado); viola(f, [57, 60, 64, 60, 57, 55, 60, 64, 62][i], 0.24, { eco: 0.55, lado }); });
  estouro(E.velha, 0.9);
  rosna(E.velha, 110, 33, 0.24);
  // 2 a 4. a rabeca conta
  const V = E.bau;
  const acordes = [[45, 52, 57, 60], [41, 48, 53, 57], [38, 45, 50, 53], [36, 43, 52, 55], [40, 47, 52, 56]];
  [V, E.sombra, E.livro, E.sete, E.pitaco].forEach((f, i, a) => cama(f, acordes[i], (a[i + 1] ?? E.feira - 24) - f + 20, 0.05, { corte: 900 }));
  [[0, 69, 78], [80, 72, 38], [120, 76, 76], [200, 74, 40]].forEach(([d, n, l], i, a) => rabeca(V + d, n, l, 0.12, { de: a[i - 1]?.[1] ?? 67 }));
  [[60, 74, 60], [124, 72, 50], [178, 69, 60]].forEach(([d, n, l]) => rabeca(E.sombra + d, n - 12, l, 0.13, { de: n - 11 }));
  [[0, 72, 76], [80, 76, 38], [120, 79, 76], [200, 76, 40]].forEach(([d, n, l], i, a) => rabeca(E.livro + d, n, l, 0.12, { de: a[i - 1]?.[1] ?? 71 }));
  for (const [f, ns] of [[V, [57, 64, 60, 64]], [E.livro, [60, 67, 64, 67]]]) for (let k = 0; k < 12; k++) viola(f + k * 20, ns[k & 3] - (k & 7 ? 0 : 12), 0.15, { eco: 0.45 });
  estouro(E.sombra, 0.8);
  rosna(E.sombra, 230, 38, 0.26);
  for (let k = 0; k < 7; k++) { estouro(E.sete + k * 15, 0.34); viola(E.sete + k * 15, LEAD.filter(Boolean)[k] - 12, 0.32, { eco: 0.4 }); }
  [[0, 71], [30, 68], [100, 64], [130, 68], [160, 71]].forEach(([d, n]) => viola(E.pitaco + d, n, 0.24, { eco: 0.5 }));
  rufo(E.feira - 110, E.feira - 24, 0.2);
  sopro(E.feira - 90, 68, 0.3, 300, 7000);
  // 5. a feira acende: forró
  estouro(E.feira, 0.8);
  forro(E.feira, 7.5, 32, { vio: 1, terca: 1, palmas: 1 });
  forro(E.feira + 240, 7.5, 30, { s0: 32, vio: 1, terca: 1, palmas: 1 });
  // 6. as seis: o Repente cresce de uma em uma
  E.velhas.forEach((f, i) => {
    estouro(f, 0.55);
    repente(f, 6.25, 32, { s0: (i * 32) % 128, corpo: [0.3, 0.5, 0.5, 0.8, 0.8, 0.5][i], canto: ['viola', 'viola', 'rabeca', 'viola sanfona', 'viola', 'rabeca'][i], v: 0.92 });
  });
  sopro(E.velhas[0] + 4, 180, 0.05, 1800, 2600); // Geada: vento fino
  giz(E.velhas[1] + 40, 16, 0.3, -0.3); giz(E.velhas[1] + 66, 12, 0.3, 0.3); // Régua: dois riscos
  for (let k = 0; k < 32; k++) relogio(E.velhas[3] + k * 6.25, k & 1 ? 0.06 : 0.12); // Ligeira: relógios adiantados
  for (let k = 0; k < 5; k++) chave(E.velhas[4] + 140 + k * 4); // Mão-Leve: as chaves
  // 7. Dona Risca: quase silêncio
  estouro(E.risca - 80, 1);
  sopro(E.risca - 70, 300, 0.05, 300, 500);
  rosna(E.risca, 380, 33, 0.2);
  cama(E.risca, [33, 40, 45], 400, 0.04, { corte: 500 });
  [[20, 69], [60, 72], [100, 76], [180, 74], [220, 69]].forEach(([d, n]) => viola(E.risca + d, n - 12, 0.26, { eco: 0.7 }));
  estouro(E.voce, 0.9);
  for (let f = E.voce + 40; f < E.letras - 20; f += 25) zabumba(f, 0.45);
  sopro(E.letras - 70, 68, 0.32, 250, 8000);
  // 8. as sete letras: Repente inteiro, uma pancada por letra
  repente(E.letras, 6.25, 56, { canto: 'sanfona viola rabeca', v: 1.05 });
  for (let k = 0; k < 7; k++) { estouro(E.letras + k * 50, 0.55); giz(E.letras + k * 50 + 4, 16, 0.4, -0.5 + k / 6); }
  estouro(E.limpo, 1);
  cama(E.limpo, [38, 45, 50, 57], 150, 0.05);
  rosna(E.limpo, 140, 38, 0.3);
  sopro(E.logo - 60, 60, 0.32, 250, 8000);
  // 9. o nome
  estouro(E.logo, 0.9);
  forro(E.logo, 7.5, 24, { terca: 1, vio: 1, palmas: 1 });
  acorde(E.logo + 180, [55, 62, 67, 71, 74], 80, 1.1);
  estouro(E.logo + 180, 0.5);
  // 10. o segredo do Pitaco
  grilos(E.fim, 280, 0.011);
  [[30, 69], [55, 72], [80, 76], [130, 72], [160, 69], [205, 64], [225, 57]].forEach(([d, n]) => viola(E.fim + d, n - 12, 0.24, { eco: 0.6 }));

  H.TIRAS.forEach(([a]) => papel(a + 3, 0.15));
}

// um contexto com 4 canais: seco esquerdo e direito, eco esquerdo e direito
function janela(de, dura) {
  ctx = new OfflineAudioContext(4, Math.ceil(dura * SR), SR);
  inicio = de;
  const junta = ctx.createChannelMerger(4);
  [saida, eco] = [0, 2].map(k => { const g = new GainNode(ctx, { channelCount: 2, channelCountMode: 'explicit' }), d = ctx.createChannelSplitter(2); g.connect(d); d.connect(junta, 0, k); d.connect(junta, 1, k + 1); return g; });
  junta.connect(ctx.destination);
  return ctx;
}
// ---- trailer de história de 30 s: a música é cama para as vozes até a Feira acender ----
function curta(C) {
  const E = C.EM;
  grilos(0, E.bau);
  cama(0, [33, 45, 52], E.velha, 0.05, { sobe: 1.2, corte: 600 });
  C.RISCOS.forEach(([f, d, lado]) => giz(f, d, 0.32, lado));
  C.MARCAS.forEach(([f, k, , lado], i) => { giz(f, k === 'x' ? 4 : 6, 0.22, lado); viola(f, [57, 60, 64, 60, 57, 55, 60, 64, 62][i], 0.24, { eco: 0.5, lado }); });
  estouro(E.velha, 0.9);
  rosna(E.velha, 80, 33, 0.24);
  [[E.bau, E.sombra, [45, 52, 57, 60]], [E.sombra, E.livro, [41, 48, 53, 57]], [E.livro, E.pitaco, [38, 45, 50, 53]], [E.pitaco, E.feira, [40, 47, 52, 56]]].forEach(([a, b, ns]) => cama(a, ns, b - a + 16, 0.055, { corte: 900 }));
  [[E.bau + 4, 69, 62], [E.bau + 68, 72, 62], [E.sombra + 6, 65, 50], [E.sombra + 58, 69, 50], [E.livro + 4, 74, 56], [E.livro + 62, 72, 54]].forEach(([f, n, l], i, a) => rabeca(f, n, l, 0.12, { de: a[i - 1]?.[1] ?? 67 }));
  for (const [f, ns] of [[E.bau, [57, 64, 60, 64]], [E.livro, [50, 57, 53, 57]]]) for (let k = 0; k < 7; k++) viola(f + k * 15, ns[k & 3], 0.16, { eco: 0.4 });
  estouro(E.sombra, 0.8);
  rosna(E.sombra, 110, 38, 0.24);
  [[0, 71], [16, 68], [32, 64], [64, 68], [80, 71], [96, 77]].forEach(([d, n]) => viola(E.pitaco + d, n - 12, 0.26, { eco: 0.5 }));
  rabeca(E.pitaco + 6, 64, 56, 0.1, { de: 63 }); rabeca(E.pitaco + 66, 65, 56, 0.12, { de: 64 });
  rufo(E.feira - 50, E.feira, 0.2);
  sopro(E.feira - 60, 58, 0.26, 300, 7000);
  // a Feira passa correndo, no tema da Velha
  repente(E.feira, 6, 16, { canto: 'viola rabeca' });
  for (let k = 0; k < 4; k++) estouro(E.feira + k * 24, k ? 0.35 : 0.8);
  // as sete: bordão grave, coração batendo e a rabeca descendo devagar; cada uma traz o som dela
  const chao = [[33, 45, 52, 60], [32, 44, 52, 59], [31, 43, 50, 58], [30, 42, 50, 57], [29, 41, 48, 57], [38, 45, 53, 57], [28, 40, 47, 56]], fio = [69, 68, 67, 66, 65, 62, 64];
  C.VEZ.forEach(([f, d], i) => {
    estouro(f, 0.35);
    cama(f, chao[i], d + 24, 0.085, { sobe: 0.15, corte: 700 });
    rabeca(f + 4, fio[i], d + 6, 0.11, { de: fio[i] + 1, eco: 0.6 });
    viola(f, fio[i] - 12, 0.3, { eco: 0.6 });
    for (let k = 0; k < d - 14; k += 46) { zabumba(f + k, 0.75); zabumba(f + k + 12, 0.45); }
    giz(f + 4, 14, 0.36, -0.5 + i / 6);
  });
  const [gelo, reta, eclipse, apressada, ladra] = C.VEZ.map(x => x[0]);
  sopro(gelo, 60, 0.05, 1800, 2600);
  giz(reta + 22, 12, 0.24, 0.4);
  rosna(eclipse, 104, 31, 0.13);
  for (let k = 0; k < 10; k++) relogio(apressada + k * 6, k & 1 ? 0.06 : 0.12);
  for (let k = 0; k < 4; k++) chave(ladra + 6 + k * 5);
  estouro(E.risca, 1);
  cama(E.risca, [33, 40, 45], E.logo - E.risca, 0.075, { corte: 500 });
  rosna(E.risca, E.logo - E.risca - 5, 33, 0.3);
  [[10, 69], [55, 72], [95, 76]].forEach(([d, n]) => viola(E.risca + d, n - 12, 0.24, { eco: 0.7 }));
  zabumba(1541, 0.9);
  sopro(E.logo - 56, 56, 0.3, 250, 8000);
  // o nome chega em ré menor, com o tema da Velha
  estouro(E.logo, 1);
  repente(E.logo, 6, 12, { canto: 'viola rabeca' });
  acorde(E.logo + 72, [50, 57, 62, 65, 69], 80, 1.1);
  rosna(E.logo + 72, 85, 38, 0.16);
  estouro(E.logo + 72, 0.6);
}

export async function gravar(nome) {
  const M = await import(`./${nome}.js`), dur = M.FIM / 60 + 0.4, JAN = 3, CAUDA = 3.2, soma = new AudioBuffer({ numberOfChannels: 4, length: Math.ceil((dur + CAUDA + JAN) * SR), sampleRate: SR }), lista = await M.sons();
  chiado = new AudioBuffer({ length: SR * 3, sampleRate: SR });
  chiado.getChannelData(0).forEach((_, i, a) => { a[i] = acaso() * 2 - 1; });
  ({ jogo, historia, curta })[nome](M);
  const partes = [];
  const render = (de, dura, monta) => { const k = janela(de, dura); monta(); partes.push(k.startRendering().then(b => { for (let ch = 0; ch < 4; ch++) { const a = soma.getChannelData(ch), x = b.getChannelData(ch), o = Math.round(de * SR); for (let i = 0; i < x.length && o + i < a.length; i++) a[o + i] += x[i]; } })); };
  for (let t = 0; t < dur; t += JAN) render(t, JAN + CAUDA, () => fila.filter(([f, , longa]) => !longa && f / 60 >= t && f / 60 < t + JAN).forEach(x => x[1]()));
  render(0, dur, () => fila.filter(x => x[2]).forEach(x => x[1]()));

  // os efeitos são os do jogo: efeitos.js roda aqui com um relógio que marca a hora de cada som
  let efeitos, agora = 0, mesa;
  window.AudioContext = function () { return mesa; };
  const { acordar, snd, falar } = await import('/src/som/efeitos.js');
  render(0, dur, () => {
    ganho = 1;
    efeitos = no('Gain', { gain: 0.9 });
    efeitos.connect(saida); liga(efeitos, no('Gain', { gain: 0.16 }), eco);
    const real = ctx;
    mesa = new Proxy(real, { get: (t, k) => { if (k === 'currentTime') return agora; if (k === 'state') return 'running'; if (k === 'destination') return efeitos; const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; } });
    acordar();
    for (const [f, tipo, ...r] of lista.sort((a, b) => a[0] - b[0])) { agora = Math.max(0, f / 60); if (tipo === 'fala') falar(...r); else snd(...r); }
  });
  await Promise.all(partes);

  // mesa de som: o eco é uma rua de pedra; tudo passa por um compressor leve
  ctx = new OfflineAudioContext(2, Math.ceil(dur * SR), SR);
  const fonte = no('BufferSource', { buffer: soma }), canais = ctx.createChannelSplitter(4), fundo = no('Gain'), seco = ctx.createChannelMerger(2), molhado = ctx.createChannelMerger(2), mestre = no('Gain', { gain: 0.8 }), ir = ctx.createBuffer(2, SR * 2.2, SR);
  liga(fonte, fundo, canais);
  [[0, seco, 0], [1, seco, 1], [2, molhado, 0], [3, molhado, 1]].forEach(([a, n, b]) => canais.connect(n, a, b));
  for (const ch of [0, 1]) ir.getChannelData(ch).forEach((_, i, a) => { a[i] = (acaso() * 2 - 1) * Math.exp(-i / SR * 3.4) * (i < SR * 0.012 ? i / (SR * 0.012) : 1); });
  seco.connect(mestre);
  liga(molhado, no('Convolver', { buffer: ir }), no('BiquadFilter', { type: 'lowpass', frequency: 4200 }), no('BiquadFilter', { type: 'highpass', frequency: 160 }), mestre);
  liga(mestre, no('DynamicsCompressor', { threshold: -16, ratio: 3, attack: 0.006, release: 0.16, knee: 10 }), no('Gain', { gain: M.FUNDO ?? 1 }), ctx.destination);
  fonte.start();
  // as vozes entram por cima, com um pouco da mesma rua; a música abaixa enquanto alguém fala
  for (const [f, arq, lado] of M.VOZES ?? []) {
    const b = await ctx.decodeAudioData(await (await fetch(`/vozes/${arq}.wav`)).arrayBuffer()), v = no('BufferSource', { buffer: b }), p = no('StereoPanner', { pan: lado }), t = f / 60;
    liga(v, no('BiquadFilter', { type: 'highpass', frequency: 90 }), p, no('Gain', { gain: 1.9 }), ctx.destination);
    liga(p, no('Gain', { gain: 0.2 }), molhado);
    v.start(t);
    fundo.gain.setTargetAtTime(0.26, Math.max(0, t - 0.06), 0.04);
    const fim = t + b.duration - 0.1;
    if (!M.VOZES.some(([o]) => o > f && o / 60 < fim + 0.15)) fundo.gain.setTargetAtTime(1, fim, 0.12); // outra fala já vem: a música espera
  }

  const b = await ctx.startRendering(), L = b.getChannelData(0), Rr = b.getChannelData(1), n = b.length, w = new DataView(new ArrayBuffer(44 + n * 4)), esc = (o, t) => [...t].forEach((x, i) => w.setUint8(o + i, x.charCodeAt(0)));
  esc(0, 'RIFF'); w.setUint32(4, 36 + n * 4, true); esc(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 2, true); w.setUint32(24, SR, true); w.setUint32(28, SR * 4, true); w.setUint16(32, 4, true); w.setUint16(34, 16, true); esc(36, 'data'); w.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { w.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); w.setInt16(46 + i * 4, Math.max(-1, Math.min(1, Rr[i])) * 32767, true); }
  const u = new Uint8Array(w.buffer);
  let t = '';
  for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768));
  return btoa(t);
}
