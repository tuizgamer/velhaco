// Desenho dos trailers num canvas de 1920 × 1080, ou de 1080 × 1920 com ?celular. Tudo é função do número do quadro: o mesmo quadro sai sempre igual, em qualquer ordem.
export const CEL = location.search === '?celular', W = CEL ? 1080 : 1920, H = CEL ? 1920 : 1080;
export const TINTA = '#17131F', GIZ = '#F7F1E3', NOITE = '#0d0f1c';
export const trava = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const entre = (f, a, b) => trava((f - a) / (b - a)); // 0 em a, 1 em b
export const mist = (a, b, p) => a + (b - a) * p;
export const sai = p => 1 - (1 - p) ** 3; // chega freando
export const vai = p => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
export const quica = p => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2; // passa um pouco do alvo e volta
export const acaso = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // sorteio fixo por número

export const tela = document.getElementById('tela'), c = tela.getContext('2d', { alpha: false });
tela.width = W; tela.height = H;
c.imageSmoothingQuality = 'high';

const guardadas = new Map();
export function img(src) { // carrega uma vez; as fixas são pedidas antes por preparar()
  if (!guardadas.has(src)) { const i = new Image(); i.src = src; guardadas.set(src, { i, pronta: i.decode() }); }
  return guardadas.get(src).i;
}
export const preparar = srcs => Promise.all(srcs.map(s => (img(s), guardadas.get(s).pronta)));
export const A = n => `/src/arte/${n}.webp`, R = n => `/referencias-design/${n}.jpg`;

// quadros das tomadas: só os últimos ficam na memória
const FITAS = CEL ? '/tomadas-celular' : '/tomadas', fitas = {}, vivos = new Map();
export async function fita(nome) { return (fitas[nome] ??= await (await fetch(`${FITAS}/${nome}/tomada.json`)).json()); }
export async function foto(nome, k) {
  const url = `${FITAS}/${nome}/${String(k).padStart(5, '0')}.jpg`;
  if (!vivos.has(url)) {
    vivos.set(url, await createImageBitmap(await (await fetch(url)).blob()));
    if (vivos.size > 12) { const [v, b] = vivos.entries().next().value; b.close(); vivos.delete(v); }
  }
  return vivos.get(url);
}

// o quadro da tomada que aparece no quadro f do trailer (p = { em, de, vel, para })
export const fonte = (p, f, n) => trava(Math.floor(p.de + (f - p.em) * (p.vel ?? 1) + 1e-6), 0, Math.min(p.para ?? n - 1, n - 1));
// os sons que o jogo tocou em cada tomada, na hora em que o quadro deles aparece; fala(p, f) diz se a voz do Pitaco entra
export async function sonsDe(planos, fala) {
  const out = [];
  for (const p of planos) for (const [ms, tipo, ...r] of (await fita(p.t)).sons) {
    const k = ms * 0.06, f = p.em + (k - p.de) / (p.vel ?? 1);
    if (k < p.de - 1 || f >= p.ate || (p.para && k > p.para) || (tipo === 'fala' && !fala(p, f))) continue;
    out.push([Math.max(p.em, f), tipo, ...r]);
  }
  return out;
}

// câmera: [x, y, zoom] no espaço da imagem de w × h; nunca mostra fora dela
export function enquadra(im, [x, y, z], w = W, h = H, k = c) {
  const esc = im.width / w, lw = W / z, lh = H / z, sx = trava(x - lw / 2, 0, Math.max(0, w - lw)), sy = trava(y - lh / 2, 0, Math.max(0, h - lh));
  k.drawImage(im, sx * esc, sy * esc, lw * esc, lh * esc, 0, 0, W, H);
  return [sx, sy, z];
}
export const passeio = (cam, p) => cam[0].map((v, i) => mist(v, cam[1]?.[i] ?? v, p));

export function escuro(v, cor = '13, 15, 28') { if (v > 0) { c.fillStyle = `rgba(${cor}, ${trava(v)})`; c.fillRect(0, 0, W, H); } }
export function vinheta(v = 0.55) {
  const g = c.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.62);
  g.addColorStop(0, 'rgba(8, 8, 18, 0)');
  g.addColorStop(1, `rgba(8, 8, 18, ${v})`);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}
// luz do lampião, com a chama tremendo
export function luz(f, x, y, r, v = 0.5) {
  const t = 1 + 0.05 * Math.sin(f * 0.31) + 0.035 * Math.sin(f * 0.83 + 1), g = c.createRadialGradient(x, y, 0, x, y, r * t);
  g.addColorStop(0, `rgba(255, 198, 92, ${v})`);
  g.addColorStop(1, 'rgba(255, 150, 60, 0)');
  c.save();
  c.globalCompositeOperation = 'soft-light';
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
}
// tremor que morre em `dura` quadros depois da batida
export function treme(f, em, forca = 14, dura = 18) {
  const p = (f - em) / dura;
  if (p < 0 || p > 1) return [0, 0];
  const v = forca * (1 - p) ** 2;
  return [(acaso(f) - 0.5) * 2 * v, (acaso(f + 99) - 0.5) * 2 * v];
}

// ---- giz ----
const folhaGiz = new OffscreenCanvas(W, H), g = folhaGiz.getContext('2d');
let grao;
// um risco de giz por pontos [[x, y], ...] até a fração p; o grão come a borda e o meio
export function risco(pontos, p, larg = 16, { semente = 1, forca = 1, k = c } = {}) {
  if (p <= 0) return;
  const total = pontos.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - pontos[i][0], q[1] - pontos[i][1]), 0);
  let falta = total * trava(p), n = 0;
  k.save();
  k.strokeStyle = GIZ;
  k.lineCap = 'round';
  for (let i = 1; i < pontos.length && falta > 0; i++) {
    const [ax, ay] = pontos[i - 1], [bx, by] = pontos[i], L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L;
    for (let d = 0; d < Math.min(L, falta); d += 5, n++) {
      for (let j = 0; j < 7; j++) { // fiapos paralelos: o giz não encosta por igual
        const s = semente * 997 + n * 7 + j, a = acaso(s);
        if (a < 0.22) continue;
        const o = (j / 6 - 0.5) * larg + (acaso(s + 0.5) - 0.5) * larg * 0.35, q = d / L;
        k.globalAlpha = forca * (0.35 + 0.6 * a);
        k.lineWidth = larg * (0.1 + 0.13 * acaso(s + 0.7));
        k.beginPath();
        k.moveTo(ax + (bx - ax) * q + nx * o, ay + (by - ay) * q + ny * o);
        k.lineTo(ax + (bx - ax) * q + nx * o + (bx - ax) / L * 7, ay + (by - ay) * q + ny * o + (by - ay) / L * 7);
        k.stroke();
      }
    }
    falta -= L;
  }
  k.restore();
}
export const aro = (x, y, r, giro = -1.9) => Array.from({ length: 41 }, (_, i) => { const a = giro + i / 38 * Math.PI * 2, s = 1 + 0.03 * Math.sin(i * 0.5); return [x + Math.cos(a) * r * s, y + Math.sin(a) * r * 1.06 * s]; });
export function xis(x, y, r, p, larg, semente) {
  risco([[x - r, y - r], [x + r, y + r * 0.96]], p * 2, larg, { semente });
  risco([[x + r * 0.96, y - r], [x - r, y + r]], p * 2 - 1, larg, { semente: semente + 5 });
}
// poeira de giz: sai do ponto na batida `em`
export function po(f, em, x, y, { n = 40, raio = 260, dura = 45, semente = 1, larg = 0 } = {}) {
  const p = (f - em) / dura;
  if (p < 0 || p > 1) return;
  c.save();
  c.fillStyle = GIZ;
  for (let i = 0; i < n; i++) {
    const a = acaso(semente * 31 + i) * Math.PI * 2, r = raio * (0.2 + acaso(semente * 57 + i)) * sai(p), ox = (acaso(semente * 11 + i) - 0.5) * larg;
    c.globalAlpha = (1 - p) ** 1.5 * (0.3 + 0.6 * acaso(i + semente));
    c.beginPath();
    c.arc(x + ox + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 + 90 * p * p - 40 * p, 1.5 + 4.5 * acaso(i * 3 + semente), 0, 7);
    c.fill();
  }
  c.restore();
}
// texto escrito a giz, com a letra do jogo; p revela da esquerda para a direita
export function letraGiz(txt, x, y, tam, p = 1, { alinha = 'center', forca = 1, gira = 0, grosso = 0 } = {}) {
  if (p <= 0 || forca <= 0) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  g.font = `${tam}px Scapholene`;
  g.textAlign = alinha;
  g.textBaseline = 'middle';
  const larg = g.measureText(txt).width, x0 = alinha === 'center' ? x - larg / 2 : x;
  g.save();
  g.translate(x, y); g.rotate(gira); g.translate(-x, -y);
  g.beginPath();
  g.rect(x0 - 40, y - tam, (larg + 80) * p, tam * 2);
  g.clip();
  g.fillStyle = GIZ;
  g.fillText(txt, x, y);
  if (grosso) { g.strokeStyle = GIZ; g.lineWidth = grosso; g.lineJoin = 'round'; g.strokeText(txt, x, y); }
  grao ??= g.createPattern(img(A('ui/giz-grao')), 'repeat');
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = grao;
  g.fillRect(0, 0, W, H);
  g.restore();
  c.save();
  c.globalAlpha = forca;
  c.shadowColor = 'rgba(12, 9, 14, .9)';
  c.shadowBlur = tam * 0.09;
  c.shadowOffsetY = tam * 0.03;
  c.drawImage(folhaGiz, 0, 0);
  c.restore();
}

// ---- papel ----
// tira de papel rasgado com letra de tinta: a voz do trailer. ini e fim em quadros; entra batendo e sai caindo
export function tira(f, ini, fim, txt, { y = CEL ? 1610 : 1022, x = W / 2, tam = CEL ? 68 : 58, gira = -0.012, semente = 1, alt = 1.75, peso = 700, some = 0, mao = false } = {}) {
  if (f < ini || f >= fim) return;
  const e = quica(entre(f, ini, ini + 9)), s = entre(f, fim - 7, fim), fonte = () => (mao ? `700 ${tam}px Kalam` : `${peso} ${tam}px Fraunces`);
  c.save();
  c.font = fonte();
  tam = Math.min(tam, tam * (W - 70) / (c.measureText(txt).width + tam * 1.7)); // frase longa encolhe para caber
  c.font = fonte();
  const w = c.measureText(txt).width + tam * 1.7, h = tam * alt;
  c.translate(x, y + (1 - e) * 150 + s * s * 170);
  c.rotate(gira * (1 + 4 * (1 - e)) + s * 0.05);
  c.globalAlpha = Math.min(1, entre(f, ini, ini + 4) * 1.2) * (1 - s * s);
  c.beginPath();
  const lados = [[-w / 2, -h / 2, w / 2, -h / 2], [w / 2, -h / 2, w / 2, h / 2], [w / 2, h / 2, -w / 2, h / 2], [-w / 2, h / 2, -w / 2, -h / 2]];
  lados.forEach(([ax, ay, bx, by], l) => {
    const L = Math.hypot(bx - ax, by - ay), n = Math.round(L / (l % 2 ? 9 : 26)), j = l % 2 ? 9 : 3.2; // as pontas são rasgadas; em cima e embaixo é corte de faca
    for (let i = 0; i < n; i++) { const q = i / n, d = (acaso(semente * 71 + l * 13 + i) - 0.5) * 2 * j; c.lineTo(ax + (bx - ax) * q + (l % 2 ? d : 0), ay + (by - ay) * q + (l % 2 ? 0 : d)); }
  });
  c.closePath();
  c.shadowColor = 'rgba(8, 6, 14, .75)';
  c.shadowBlur = 26;
  c.shadowOffsetY = 12;
  c.fillStyle = '#F3E3C3';
  c.fill();
  c.shadowColor = 'transparent';
  c.save();
  c.clip();
  c.drawImage(img(A('mesa/folha')), 60, 60, 1080, 640, -w / 2 - 20, -h, w + 40, h * 2);
  c.restore();
  c.strokeStyle = 'rgba(23, 19, 31, .8)';
  c.lineWidth = 2.5;
  c.stroke();
  c.fillStyle = TINTA;
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  // some: a última palavra vai embora (a Velha Ladra)
  const corte = some && f > some ? txt.lastIndexOf(' ') + 1 : txt.length, x0 = -w / 2 + tam * 0.85;
  c.fillText(txt.slice(0, corte), x0, tam * 0.05);
  if (corte < txt.length) { const q = entre(f, some, some + 16); c.globalAlpha *= 1 - q; c.fillText(txt.slice(corte), x0 + c.measureText(txt.slice(0, corte)).width + 420 * q * q, tam * 0.05 - 40 * q); }
  c.restore();
}

// ---- gravura que enche de cor ----
const mapaT = new OffscreenCanvas(240, 135), mt = mapaT.getContext('2d'), camada = new OffscreenCanvas(W, H), cm = camada.getContext('2d');
const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, h = (a, b) => acaso(a * 17.3 + b * 91.7), s = t => t * t * (3 - 2 * t); return mist(mist(h(i, j), h(i + 1, j), s(u)), mist(h(i, j + 1), h(i + 1, j + 1), s(u)), s(v)); };
const campo = new Float32Array(240 * 135);
for (let y = 0; y < 135; y++) for (let x = 0; x < 240; x++) campo[y * 240 + x] = 0.55 * Math.hypot((x - 120) / 120, (y - 66) / 80) + 0.3 * ruido(x / 16, y / 16) + 0.2 * ruido(x / 5, y / 5);
// desenha `pinta` (função) só onde a tinta ainda não passou (p de 0 a 1; inverte: só onde já passou)
export function mancha(p, pinta, inverte = false) {
  if (inverte ? p <= 0 : p >= 1) return;
  if (inverte ? p >= 1 : p <= 0) return pinta(c);
  const d = mt.createImageData(240, 135), lim = p * 1.35 - 0.1;
  for (let i = 0; i < campo.length; i++) { const a = trava((campo[i] - lim) * 14); d.data[i * 4 + 3] = 255 * (inverte ? 1 - a : a); }
  mt.putImageData(d, 0, 0);
  cm.globalCompositeOperation = 'source-over';
  cm.clearRect(0, 0, W, H);
  pinta(cm);
  cm.globalCompositeOperation = 'destination-in';
  cm.drawImage(mapaT, 0, 0, W, H);
  c.drawImage(camada, 0, 0);
}

// ---- o giz corta a tela ----
// a imagem anterior se parte na diagonal e as metades se afastam; p de 0 a 1
export function partida(p, desenhaAntes) {
  if (p >= 1) return;
  const [x1, y1, x2, y2] = [-80, H * 0.84, W + 80, H * 0.16], L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, d = p ** 2.2 * (CEL ? 1150 : 900);
  for (const s of [-1, 1]) {
    c.save();
    c.translate(nx * d * s, ny * d * s);
    c.beginPath();
    c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.lineTo(x2 + nx * 2400 * s, y2 + ny * 2400 * s); c.lineTo(x1 + nx * 2400 * s, y1 + ny * 2400 * s);
    c.closePath();
    c.clip();
    desenhaAntes(c);
    c.restore();
    c.save();
    c.translate(nx * d * s, ny * d * s);
    risco([[x1, y1], [x2, y2]], 1, 26 * (1 - p * 0.6), { semente: 3 + s, forca: 1 - p });
    c.restore();
  }
}
export const cortando = p => risco([[-80, H * 0.84], [W + 80, H * 0.16]], p, 34, { semente: 3 });

// seta do mouse, desenhada: a captura não traz a do sistema
export function seta(x, y, aperta) {
  c.save();
  c.translate(x, y);
  c.scale(aperta ? 1.35 : 1.6, aperta ? 1.35 : 1.6);
  c.beginPath();
  for (const [a, b] of [[0, 0], [0, 21], [5, 16.5], [8.4, 24], [12, 22.4], [8.7, 15.2], [15, 15]]) c.lineTo(a, b);
  c.closePath();
  c.shadowColor = 'rgba(0, 0, 0, .6)'; c.shadowBlur = 6; c.shadowOffsetY = 3;
  c.fillStyle = GIZ;
  c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = TINTA; c.lineWidth = 1.8; c.lineJoin = 'round';
  c.stroke();
  c.restore();
}
// toque do dedo: um anel de giz que abre e some; q de 0 a 1
export function toque(x, y, q) {
  c.save();
  c.fillStyle = `rgba(247, 241, 227, ${0.42 * (1 - q)})`;
  c.beginPath(); c.arc(x, y, 46 * (1 - 0.35 * q), 0, 7); c.fill();
  c.restore();
  risco(aro(x, y, 44 + 62 * sai(q)), 1, 13, { semente: 9, forca: (1 - q) ** 1.3 });
}
