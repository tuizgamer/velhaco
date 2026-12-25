// Trailer de história de 30 s, com vozes: quem conta é a Dona Risca, e cada Velha diz o que guarda. O Pitaco não fala: as frases dele ficam só nas tiras. 60 quadros por segundo.
// As vozes vêm de voz.py; aqui ficam a imagem, as legendas e a hora de cada fala.
import * as P from './pincel.js';
import * as H from './historia.js';
const { c, entre, sai, vai, W, A } = P;

export const FIM = 1800, FUNDO = 0.56; // FUNDO: música e efeitos 5 dB abaixo da 1ª versão, a pedido
export const EM = { velha: 195, bau: 285, sombra: 415, livro: 514, pitaco: 662, feira: 790, velhas: 886, risca: 1436, logo: 1640 };
// cada Velha fica na tela o tempo da fala dela (com a respiração ou a risada): começo e duração
const DURA = [58, 46, 104, 62, 130, 86, 64];
export const VEZ = DURA.map((d, i) => [EM.velhas + DURA.slice(0, i).reduce((a, b) => a + b, 0), d]);
// a mesa da outra edição, 2,4 vezes mais rápida
const noOutro = f => 40 + f * 2.4, daqui = g => (g - 40) / 2.4;
export const RISCOS = H.RISCOS.map(([f, d, lado]) => [daqui(f), d / 2.4, lado]), MARCAS = H.MARCAS.map(([f, k, i, lado]) => [daqui(f), k, i, lado]);

// [quadro, arquivo, legenda, até, opções da tira]
const FALAS = [
  [22, 'quando', 'Quando ninguém ganha, a gente diz:', 193],
  [196, 'deu1'], [199, 'deu2'], [202, 'deu3'],
  [290, 'meu', 'O que ninguém ganhou é meu.', 412],
  [420, 'empatou', 'Você empatou comigo.', 511],
  [518, 'nome', 'Agora o seu nome é meu.', 659],
  [668, '', 'Quer de volta?', 720], [724, '', 'Então aprende a trapacear!', 789],
  // o último número é quando a palavra começa, depois da respiração ou da risada
  ...[['gelo', 'Desculpas.', 0], ['reta', 'Brigas.', 0], ['eclipse', 'Perguntas.', 42], ['apressada', 'Metades.', 0], ['ladra', 'Emprestados.', 62], ['desbotada', 'Lembranças.', 21], ['risca', 'Empates.', 0]]
    .flatMap(([n, t, k], i) => [[VEZ[i][0] + 6, n], [VEZ[i][0] + 3 + k, '', t, VEZ[i][0] + VEZ[i][1], { x: i % 2 ? 1500 : 420, y: 250, tam: 88, alt: 1.5 }]]),
  [1441, 'limpo1', 'Ninguém ganha de mim', 1537, { tam: 72 }], [1541, 'limpo2', 'jogando limpo.', 1637, { tam: 92, alt: 1.5 }],
];
const LADO = { deu1: -0.4, deu2: 0.4, gelo: -0.25, reta: 0.25, eclipse: -0.25, apressada: 0.25, ladra: -0.25, desbotada: 0.25 };
export const VOZES = FALAS.filter(x => x[1]).map(([f, n]) => [f, n, LADO[n] ?? 0]);
const CLIPES = [
  ...[['quadrado', 80, [800, 501, 1.25]], ['mapa', 44, [900, 480, 1.2]], ['mascate', 138, [900, 560, 1.15]], ['grande', 130, [790, 520, 1.2]]].map(([t, de, cam], i) => ({ em: EM.feira + i * 24, ate: EM.feira + 24 + i * 24, t, de, cam })),
  { em: EM.logo, ate: FIM, t: 'titulo', de: 60, vel: 0.62, para: 140, cam: [960, 445, 1.15] },
];
export const sons = () => P.sonsDe(CLIPES, () => false);
const SETE = [...H.VELHAS, { cor: H.RISCA, gr: A('ui/gv-risca'), fc: [0.513, 0.3], fg: [0.56, 0.33], k: [1.26, 2.2], alvo: [960, 345] }];
export const FIXAS = H.FIXAS;

export async function quadro(f) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#0b0b0c';
  c.fillRect(0, 0, W, P.H);
  c.save();
  let dx = 0, dy = 0;
  for (const [em, v] of [[EM.velha, 26], [EM.velha + 14, 30], [EM.sombra, 14], ...CLIPES.map(p => [p.em, 14]), ...VEZ.map(([f]) => [f, 16]), [1541, 12]]) { const [a, b] = P.treme(f, em, v, 14); dx += a; dy += b; }
  c.translate(W / 2 + dx, P.H / 2 + dy); c.scale(1.03, 1.03); c.translate(-W / 2, -P.H / 2);
  const cl = CLIPES.find(p => f >= p.em && f < p.ate), i = VEZ.findLastIndex(([a]) => a <= f);
  if (f < EM.velha) H.mesa(noOutro(f));
  else if (f < EM.bau) H.empate(H.EM.velha + f - EM.velha);
  else if (f < EM.sombra) H.enche(H.CENAS.bau, f, EM.bau, EM.sombra - EM.bau, 0.2, [14, 62]);
  else if (f < EM.livro) { P.enquadra(P.img(A('mesa/chao-sombra-pc')), P.passeio([[960, 560, 1.05], [960, 480, 1.4]], entre(f, EM.sombra, EM.livro))); P.luz(f, 960, 1000, 900, 0.8); }
  else if (f < EM.pitaco) H.enche(H.CENAS.livro, f, EM.livro, EM.pitaco - EM.livro, 0.12, [12, 56]);
  else if (f < EM.feira) H.enche(H.CENAS.pitaco, f, EM.pitaco, EM.feira - EM.pitaco, 0.3, [10, 52]);
  else if (cl) await H.clipe(cl, f);
  else if (f < EM.risca) H.enche(SETE[i], f, ...VEZ[i], 0.08, [6, 24]);
  else { H.poe(P.img(H.RISCA), [0.513, 0.3], 1.26 + 0.5 * vai(entre(f, EM.risca, EM.logo)), [960, 400]); P.luz(f, 420, 250, 800, 0.5); }
  P.vinheta(cl?.t === 'titulo' ? 0.3 : 0.75);
  c.restore();
  // as letras do nome, uma por Velha
  if (f >= EM.velhas && f < EM.risca) {
    const g = c.createLinearGradient(0, 700, 0, P.H); g.addColorStop(0, 'rgba(10, 9, 18, 0)'); g.addColorStop(0.55, 'rgba(10, 9, 18, .92)'); c.fillStyle = g; c.fillRect(0, 700, W, 380);
    H.LETRAS.forEach(([l], k) => { const em = VEZ[k][0], x = 960 + (k - 3) * 190; P.risco([[x - 62, 1046], [x + 62, 1044]], 1, 9, { semente: 70 + k, forca: 0.75 }); if (f >= em + 4) P.letraGiz(l, x, 925, 250 * (1 + 0.7 * (1 - sai(entre(f, em + 4, em + 13)))), 1, { grosso: 7 }); P.po(f, em + 10, x, 925, { n: 26, raio: 170, semente: k }); });
  }
  FALAS.forEach(([a, , txt, b, o], k) => { if (txt) P.tira(f, a - 2, b, txt, { semente: k + 11, gira: k % 2 ? 0.011 : -0.013, ...o }); });
  P.tira(f, EM.logo + 12, FIM + 9, 'Jogue no navegador: velhaco.pages.dev', { tam: 60, semente: 5 });
  P.escuro(entre(f, EM.bau - 4, EM.bau) * (f < EM.bau ? 1 : 0));
  if (f > EM.feira - 60) P.escuro(1 - Math.abs(f - EM.risca) / (f < EM.risca ? 5 : 14));
  P.escuro(entre(f, FIM - 22, FIM - 2));
}
