// RNG determinístico (mulberry32). O estado fica em run.rng (um número), então a partida
// inteira pode ser salva em JSON e refeita a partir de seed + ações (replay/ranking/PvP).
export function next(run) {
  let t = (run.rng = (run.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const int = (run, n) => Math.floor(next(run) * n);
export function shuffle(run, a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = int(run, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// texto da seed → inteiro de 32 bits
export function hashSeed(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h | 0;
}
