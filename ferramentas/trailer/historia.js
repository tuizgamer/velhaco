// Trailer de história: as gravuras e as pinturas do jogo, o giz riscado por código e as tiras de papel. 60 quadros por segundo.
// Não mostra o final do jogo nem as falas dele.
import * as P from './pincel.js';
const { c, entre, sai, vai, mist, W, H, A, R } = P;

export const EM = { velha: 520, bau: 640, sombra: 880, livro: 1120, sete: 1360, pitaco: 1520, feira: 1800, velhas: [2280, 2480, 2680, 2880, 3080, 3280], risca: 3560, voce: 3800, letras: 3960, limpo: 4310, logo: 4460, fim: 4720, cor2: 640 };
export const FIM = 5000;
// a mesa: 4 riscos [quadro, duração, lado] e um jogo de verdade, jogada por jogada, até dar velha
export const RISCOS = [[60, 20, -0.3], [92, 20, 0.3], [124, 20, -0.2], [156, 20, 0.2]];
export const MARCAS = [['x', 0], ['o', 4], ['x', 8], ['o', 5], ['x', 3], ['o', 6], ['x', 2], ['o', 1], ['x', 7]].map(([k, i], n) => [204 + n * 28, k, i, (i % 3 - 1) * 0.5]);
export const TIRAS = [
  [250, 505, 'Quando ninguém ganha, a gente diz:'],
  [700, 872, 'O que ninguém ganhou tem dona.'],
  [930, 1112, 'Você empatou com ela.'],
  [1170, 1352, 'Agora o seu nome é dela.'],
  [1420, 1514, 'Sete letras. Sete Velhas.'],
  [1552, 1640, 'Quer de volta?'], [1648, 1776, 'Então aprende a trapacear.'],
  [1834, 1916, 'A Feira do Risco.'],
  ...['Zé Barganha', 'Faísca', 'Mestre Amola', 'Seu Domingos'].map((n, i) => [1922 + i * 30, 1950 + i * 30, n, { tam: 72, alt: 1.6 }]),
  [2046, 2156, 'Aqui tudo se troca.'], [2166, 2276, 'Menos o seu nome.'],
  ...[['Velha do Gelo', 'guarda as desculpas que ninguém disse.'], ['Velha Reta', 'guarda as brigas em que os dois tinham razão.'], ['Velha do Eclipse', 'guarda as perguntas sem resposta.'], ['Velha Apressada', 'guarda o que ficou pela metade.'], ['Velha Ladra', 'guarda o que você emprestou.'], ['Velha Desbotada', 'guarda as lembranças que perderam a cor.']]
    .flatMap(([n, g], i) => { const f = EM.velhas[i]; return [[f + 24, f + 196, n, { tam: 84, y: 902, alt: 1.45 }], [f + (i === 3 ? 34 : 50), f + 196, g, { tam: 50, some: i === 4 ? f + 138 : 0 }]]; }),
  [3630, 3778, 'Dona Risca guarda os empates.', { tam: 64 }], [3802, 3948, 'Inclusive você.', { tam: 84, alt: 1.5 }],
  [4500, 4720, 'Jogue no navegador: velhaco.pages.dev', { tam: 60 }],
  [4748, 4842, 'Acontece com os melhores.'], [4850, 4984, 'Aconteceu comigo.'],
];
// o jogo de verdade, em clipes curtos
export const LETRAS = [['V', 'gelo'], ['E', 'reta'], ['L', 'eclipse'], ['H', 'pressa'], ['A', 'ladra'], ['C', 'desbotada'], ['O', 'risca']];
const CLIPES = [
  ...[['mapa', 44, [900, 480, 1.2]], ['mascate', 138, [900, 560, 1.15]], ['quadrado', 92, [800, 501, 1.25]], ['grande', 130, [790, 520, 1.2]]].map(([t, de, cam], i) => ({ em: 2160 + i * 30, ate: 2190 + i * 30, t, de, cam })),
  ...LETRAS.map(([, t], i) => ({ em: EM.letras + i * 50, ate: EM.letras + 50 + i * 50, t, de: t === 'desbotada' ? 216 : 104, vel: 1.1, cam: [820, 430, 1.3] })),
  { em: EM.logo, ate: EM.fim, t: 'titulo', de: 60, vel: 0.62, para: 140, cam: [960, 445, 1.15] },
];
export const sons = async () => [...await P.sonsDe(CLIPES, p => p.t === 'titulo'), [1548, 'fala', 'Quer de volta?', 0], [1646, 'fala', 'Então aprende a trapacear.', 0, 2], [4746, 'fala', 'Acontece com os melhores.', 0, 6], [4848, 'fala', 'Aconteceu comigo.', 0, 4]];

// pinturas e gravuras: [imagem, ponto de interesse em fração, pixels por pixel]; a gravura fica por cima da pintura no mesmo ponto
export const CENAS = {
  bau: { cor: R('v2_abertura_2'), gr: A('ui/gr-2'), fc: [0.505, 0.55], fg: [0.49, 0.6], k: [0.93, 2.16], alvo: [960, 600] },
  livro: { cor: R('v2_abertura_3'), gr: A('ui/gr-3'), fc: [0.505, 0.5], fg: [0.497, 0.43], k: [1.42, 2.16], alvo: [960, 520] },
  pitaco: { cor: R('v2_abertura_4'), gr: A('ui/gr-4'), fc: [0.545, 0.36], fg: [0.46, 0.36], k: [1.24, 2.22], alvo: [960, 470] },
};
export const VELHAS = [['gelo', 'gelo', 0.505, 0.22, 0.495, 0.3], ['reta', 'reta', 0.497, 0.253, 0.44, 0.34], ['eclipse', 'eclipse', 0.54, 0.263, 0.5, 0.24], ['apressada', 'pressa', 0.49, 0.32, 0.5, 0.31], ['ladra', 'ladra', 0.49, 0.285, 0.485, 0.33], ['desbotada', 'desbotada', 0.52, 0.27, 0.46, 0.28]]
  .map(([r, g, a, b, x, y]) => ({ cor: R('v2_velha_' + r), gr: A('ui/gv-' + g), fc: [a, b], fg: [x, y], k: [1.26, 2.2], alvo: [960, 345] }));
export const RISCA = R('v2_risca_retrato'), GV = ['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca'], GENTE = ['troca', 'ourives', 'afiador', 'banco'];
export const FIXAS = [A('mesa/folha'), A('ui/giz-grao'), A('mesa/madeira-pc'), R('v2_abertura_1'), A('mesa/chao-sombra-pc'), A('ui/feira'), A('mesa/titulo-pc'), A('mesa/mascate-pc'), A('mesa/barraca-pc'), A('mesa/gralha-velha'), RISCA, ...GV.map(g => A('ui/gv-' + g)), ...GENTE.map(g => A('mesa/pessoa-' + g)), ...Object.values(CENAS).concat(VELHAS).flatMap(x => [x.cor, x.gr])];

// põe a imagem com o ponto (fx, fy) dela em (x, y) da tela, na escala k; se ela é maior que a tela, nunca mostra a beirada
export function poe(im, [fx, fy], k, [x, y], g = c) {
  const w = im.width * k, h = im.height * k, px = w >= W ? P.trava(x - fx * w, W - w, 0) : x - fx * w, py = h >= H ? P.trava(y - fy * h, H - h, 0) : y - fy * h;
  g.drawImage(im, px, py, w, h);
}
// a gravura aparece batida e a cor toma a imagem; z: quanto a câmera avança
export function enche(s, f, ini, dura, z = 0.12, cor = [14, 50]) {
  const p = entre(f, ini, ini + dura), m = 1 + z * p + 0.05 * (1 - sai(entre(f, ini, ini + 12)));
  poe(P.img(s.cor), s.fc, s.k[0] * m, s.alvo);
  P.mancha(entre(f, ini + cor[0], ini + cor[1]), g => { g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, W, H); poe(P.img(s.gr), s.fg, s.k[1] * m, s.alvo, g); });
}
const cel = i => [960 + (i % 3 - 1) * 196, 470 + (Math.floor(i / 3) - 1) * 196];

export function mesa(f) {
  const z = 1.25 + 0.2 * vai(entre(f, 0, EM.velha));
  P.enquadra(P.img(A('mesa/madeira-pc')), [960, 540, z * 0.9]);
  P.escuro(0.35);
  P.luz(f, 420, 120, 1500, 0.85 * entre(f, 30, 90));
  c.save();
  c.translate(960, 470); c.scale(z / 1.25, z / 1.25); c.translate(-960, -470);
  const [e, d, a, b] = [862, 1058, 178, 762];
  [[[e, a], [e + 4, b]], [[d, a + 6], [d - 3, b]], [[668, 372], [1254, 368]], [[666, 568], [1252, 571]]].forEach((l, i) => P.risco(l, sai(entre(f, RISCOS[i][0], RISCOS[i][0] + RISCOS[i][1])), 17, { semente: i + 1 }));
  MARCAS.forEach(([q, k, i], n) => { const [x, y] = cel(i); k === 'x' ? P.xis(x, y, 58, entre(f, q, q + 13), 15, 20 + n) : P.risco(P.aro(x, y, 60), vai(entre(f, q, q + 13)), 15, { semente: 40 + n }); P.po(f, q + 12, x, y, { n: 14, raio: 90, dura: 30, semente: n }); });
  c.restore();
  P.vinheta(0.9);
  P.escuro(1 - entre(f, 24, 80));
}
export function empate(f) { // DEU VELHA!
  const p = entre(f, EM.velha, EM.bau);
  poe(P.img(R('v2_abertura_1')), [0.51, 0.53], 1.12 - 0.05 * sai(p), [500, 540]);
  P.vinheta(0.7);
  const b = 1 + 0.5 * (1 - sai(entre(f, EM.velha, EM.velha + 8)));
  P.letraGiz('DEU', 1440, 390, 230 * b, 1, { gira: -0.05 });
  if (f >= EM.velha + 14) P.letraGiz('VELHA!', 1450, 630, 230 * (1 + 0.5 * (1 - sai(entre(f, EM.velha + 14, EM.velha + 22)))), 1, { gira: -0.05 });
  P.po(f, EM.velha + 1, 1440, 390, { n: 70, raio: 460 });
  P.po(f, EM.velha + 16, 1450, 630, { n: 90, raio: 560, semente: 4 });
}
function sete(f) { // as sete, em fatias que entram batendo
  c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, W, H);
  const l = W / 7;
  GV.forEach((g, i) => {
    const p = sai(entre(f, EM.sete + i * 15, EM.sete + i * 15 + 9)), im = P.img(A('ui/gv-' + g)), v = VELHAS[i]?.fg ?? [0.56, 0.33], y = (i % 2 ? 1 : -1) * (1 - p) * H, z = 1.5 + 0.06 * entre(f, EM.sete, EM.pitaco);
    if (p <= 0) return;
    c.save();
    c.beginPath(); c.rect(i * l + 5, 0, l - 10, H); c.clip();
    c.drawImage(im, i * l + l / 2 - v[0] * 900 * z, y + 430 - v[1] * 900 * z, 900 * z, 900 * z);
    c.restore();
  });
}
function feira(f) {
  const e = EM.feira, p = entre(f, e, e + 120);
  if (f < e + 120) { // a gravura do menu vira a rua acesa
    poe(P.img(A('mesa/titulo-pc')), [0.5, 0.72], 0.86 + 0.26 * p, [960, 700]);
    P.luz(f, 960, 760, 1100, 0.5);
    P.mancha(entre(f, e + 10, e + 52), g => poe(P.img(A('ui/feira')), [0.5, 0.52], 1.22 + 0.4 * p, [960, 560], g));
  } else if (f < e + 240) { // quem trabalha na Feira
    const i = Math.floor((f - e - 120) / 30), q = entre(f, e + 120 + i * 30, e + 150 + i * 30), im = P.img(A('mesa/pessoa-' + GENTE[i])), k = (1120 / im.height) * (1.04 + 0.05 * q);
    P.enquadra(P.img(A('mesa/barraca-pc')), [480, 520, 2.05]);
    P.escuro(0.25);
    P.luz(f, 700, 260, 1000, 0.8);
    c.save();
    c.shadowColor = 'rgba(8, 6, 14, .7)'; c.shadowBlur = 50;
    c.drawImage(im, 960 - im.width * k / 2 + (1 - sai(entre(q, 0, 0.3))) * (i % 2 ? 260 : -260), 90, im.width * k, im.height * k);
    c.restore();
  } else P.enquadra(P.img(A('mesa/mascate-pc')), P.passeio([[760, 520, 1.2], [640, 440, 1.62]], vai(entre(f, e + 240, e + 360))));
}
// cada Velha mexe na imagem do jeito dela
const EFEITOS = [
  (f, p) => { // Geada: neve e a beirada congelando
    const g = c.createRadialGradient(960, 480, 520 - 160 * p, 960, 540, 1150);
    g.addColorStop(0, 'rgba(214, 236, 246, 0)'); g.addColorStop(1, `rgba(214, 236, 246, ${0.75 * p})`);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff';
    for (let i = 0; i < 130; i++) { c.globalAlpha = 0.25 + 0.6 * P.acaso(i); c.beginPath(); c.arc((P.acaso(i * 3) * W + f * (0.6 + P.acaso(i)) + 40 * Math.sin(f / 40 + i)) % W, (P.acaso(i * 7) * H + f * (1.6 + 2.4 * P.acaso(i * 5))) % H, 1.5 + 4 * P.acaso(i * 11), 0, 7); c.fill(); }
    c.globalAlpha = 1;
  },
  (f, p, ini) => [[[180, 150], [1740, 150]], [[180, 795], [1740, 795]]].forEach((l, i) => { P.risco(l, vai(entre(f, ini + 40 + i * 26, ini + 56 + i * 26)), 9, { semente: 60 + i, forca: 0.9 }); for (let k = 0; k <= 26; k++) P.risco([[180 + k * 60, l[0][1]], [180 + k * 60, l[0][1] + (k % 5 ? 20 : 42) * (i ? -1 : 1)]], entre(f, ini + 40 + i * 26 + k * 0.6, ini + 44 + i * 26 + k * 0.6), 6, { semente: 90 + k }); }), // Régua: mede a tela
  (f, p) => { // Penumbra: o eclipse passa e quase apaga tudo
    const q = Math.sin(Math.PI * entre(p, 0.2, 1)), g = c.createRadialGradient(1010, 420, 210 + 700 * (1 - q), 1010, 420, 520 + 900 * (1 - q));
    g.addColorStop(0, 'rgba(14, 8, 26, 0)'); g.addColorStop(1, 'rgba(14, 8, 26, .97)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  },
  () => {}, // Ligeira: a câmera dela é que anda aos pulos
  () => {}, // Mão-Leve: leva a última palavra da tira
  () => {}, // Anil: a cor vai embora (filtro, em velha())
];
function velha(f, i) {
  const ini = EM.velhas[i], p = entre(f, ini, ini + 200);
  if (i === 5) c.filter = `saturate(${1 - 0.94 * vai(entre(p, 0.35, 0.85))})`;
  enche(VELHAS[i], i === 3 ? ini + Math.floor((f - ini) / 6.25 / 2) * 12.5 * 1.15 : f, ini, 200, i === 3 ? 0.22 : 0.1, [10, 34]);
  c.filter = 'none';
  P.vinheta(0.6);
  EFEITOS[i](f, p, ini);
}
export async function clipe(p, f) {
  const d = await P.fita(p.t), im = await P.foto(p.t, P.fonte(p, f, d.quadros)), z = 1 + 0.08 * (1 - sai(entre(f, p.em, p.em + 9))) + (p.t === 'titulo' ? 0.07 * entre(f, p.em, p.ate) : 0); // o nome chega devagar
  P.enquadra(im, [p.cam[0], p.cam[1], p.cam[2] * z]);
}

export async function quadro(f) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#0b0b0c';
  c.fillRect(0, 0, W, H);
  c.save();
  let dx = 0, dy = 0;
  for (const [em, v] of [[EM.velha, 26], [EM.velha + 14, 30], [EM.sombra, 14], ...GV.map((_, i) => [EM.sete + i * 15, 12]), [EM.feira, 14], ...EM.velhas.map(x => [x, 16]), [EM.voce, 14], ...LETRAS.map((_, i) => [EM.letras + i * 50, 16]), [EM.limpo, 20], [EM.logo, 18]]) { const [a, b] = P.treme(f, em, v, 14); dx += a; dy += b; }
  c.translate(W / 2 + dx, H / 2 + dy); c.scale(1.03, 1.03); c.translate(-W / 2, -H / 2);
  const cl = CLIPES.find(p => f >= p.em && f < p.ate);
  if (f < EM.velha) mesa(f);
  else if (f < EM.bau) empate(f);
  else if (f < EM.sombra) { enche(CENAS.bau, f, EM.bau, 240, 0.2, [36, 90]); P.vinheta(); }
  else if (f < EM.livro) { P.enquadra(P.img(A('mesa/chao-sombra-pc')), P.passeio([[960, 560, 1.05], [960, 480, 1.4]], entre(f, EM.sombra, EM.livro))); P.luz(f, 960, 1000, 900, 0.8); P.vinheta(0.85); }
  else if (f < EM.sete) { enche(CENAS.livro, f, EM.livro, 240, 0.12, [36, 90]); P.vinheta(); }
  else if (f < EM.pitaco) sete(f);
  else if (f < EM.feira) { enche(CENAS.pitaco, f, EM.pitaco, 280, 0.35, [40, 96]); P.vinheta(); }
  else if (cl) { await clipe(cl, f); P.vinheta(cl.t === 'titulo' ? 0.3 : 0.7); }
  else if (f < EM.velhas[0]) { feira(f); P.vinheta(); }
  else if (f < EM.velhas[5] + 200) velha(f, Math.floor((f - EM.velhas[0]) / 200));
  else if (f >= EM.risca && f < EM.letras) { poe(P.img(RISCA), [0.513, 0.3], 1.16 + 0.42 * vai(entre(f, EM.risca, EM.letras)), [960, 430]); P.luz(f, 420, 250, 800, 0.5); P.vinheta(0.85); }
  else if (f >= EM.limpo && f < EM.logo) {
    P.enquadra(P.img(A('mesa/chao-sombra-pc')), [960, 480, 1.4 + 0.1 * entre(f, EM.limpo, EM.logo)]);
    P.escuro(0.55);
    P.letraGiz('NINGUÉM GANHA DELA', 960, 420, 170, vai(entre(f, EM.limpo + 4, EM.limpo + 30)));
    P.letraGiz('JOGANDO LIMPO.', 960, 640, 210, vai(entre(f, EM.limpo + 58, EM.limpo + 84)));
  } else if (f >= EM.fim) { // o segredo do Pitaco
    P.enquadra(P.img(A('mesa/titulo-pc')), [960, 760, 1.5]);
    P.escuro(0.5);
    P.luz(f, 1000, 420, 800, 0.8);
    const g = P.img(A('mesa/gralha-velha')), k = 1.42, q = 1 + 0.008 * Math.sin(f / 17);
    c.save(); c.shadowColor = 'rgba(5, 5, 12, .8)'; c.shadowBlur = 60; c.translate(960, 965); c.scale(1 / q, q); c.drawImage(g, -g.width * k / 2, -g.height * k, g.width * k, g.height * k); c.restore();
    P.vinheta(0.85);
  }
  c.restore();
  // as letras do nome voltam, uma por Velha
  if (f >= EM.letras && f < EM.limpo) {
    const g = c.createLinearGradient(0, 700, 0, H); g.addColorStop(0, 'rgba(10, 9, 18, 0)'); g.addColorStop(0.55, 'rgba(10, 9, 18, .92)'); c.fillStyle = g; c.fillRect(0, 700, W, 380);
    LETRAS.forEach(([l], i) => { const em = EM.letras + i * 50, x = 960 + (i - 3) * 190; P.risco([[x - 62, 1046], [x + 62, 1044]], 1, 9, { semente: 70 + i, forca: 0.75 }); if (f >= em + 4) P.letraGiz(l, x, 925, 250 * (1 + 0.7 * (1 - sai(entre(f, em + 4, em + 13)))), 1, { grosso: 7 }); P.po(f, em + 10, x, 925, { n: 26, raio: 170, semente: i }); });
  }
  TIRAS.forEach(([a, b, txt, o], k) => P.tira(f, a, b, txt, { semente: k + 11, gira: k % 2 ? 0.011 : -0.013, ...o }));
  P.escuro(entre(f, 636, 640) - (f >= 640 ? 1 : 0));
  P.escuro(entre(f, EM.feira - 24, EM.feira - 4) * (f < EM.feira ? 1 : 0), '11, 11, 12');
  if (f >= EM.velhas[5] + 200 && f < EM.risca + 70) P.escuro(1 - entre(f, EM.risca, EM.risca + 70), '11, 11, 12');
  if (f < EM.letras) P.escuro(entre(f, EM.letras - 12, EM.letras - 2), '11, 11, 12');
  if (f >= EM.fim - 16 && f < EM.fim + 24) P.escuro(1 - Math.abs(f - EM.fim) / (f < EM.fim ? 16 : 24));
  P.escuro(entre(f, FIM - 26, FIM - 3));
}
