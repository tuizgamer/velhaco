// Trailer de jogo: só imagens do jogo rodando, no computador ou no celular (?celular), cortadas na batida. 60 quadros por segundo.
// Até o quadro 2130 a música anda a 120 BPM (30 quadros por tempo); dali em diante, a 144 (25 quadros por tempo).
import * as P from './pincel.js';
const { c, entre, sai, vai, mist, W, H } = P;

export const FIM = 3960;
const MESA = [800, 501, 1.25], PERTO = [775, 484, 1.32]; // placar, tabuleiro e a conta, sem a tira de papel por cima
// em/ate: quadros do trailer; de: 1º quadro da tomada; vel: velocidade; cam: de onde para onde; corte: a tela anterior é cortada pelo giz
export const PLANOS = [
  { em: 0, ate: 300, t: 'abre', de: 43, cam: [[960, 560, 1.12], [960, 430, 1.42]] },
  { em: 300, ate: 420, t: 'titulo', de: 60, cam: [[960, 420, 1.3], [960, 440, 1.14]], corte: 1, treme: [300], semSeta: 1 },
  { em: 420, ate: 510, t: 'menu', de: 82, cam: [[960, 540, 1], [960, 540, 1]] },
  { em: 510, ate: 630, t: 'te', de: 32, cam: [MESA, PERTO], treme: [540, 594] },
  { em: 630, ate: 720, t: 'quadrado', de: 32, vel: 1.334, cam: [PERTO, MESA], treme: [694] },
  { em: 720, ate: 810, t: 'contraste', de: 10, vel: 1.334, cam: [MESA, PERTO], treme: [776] },
  { em: 810, ate: 900, t: 'ze', de: 32, vel: 1.334, cam: [PERTO, MESA], treme: [874] },
  { em: 900, ate: 1080, t: 'cascata', de: 50, vel: 1.334, cam: [MESA, PERTO], treme: [950, 1056], corte: 1 },
  { em: 1080, ate: 1200, t: 'mapa', de: 14, cam: [[760, 420, 1.35], [1120, 520, 1.12]], semSeta: 1 },
  { em: 1200, ate: 1230, t: 'troca', de: 30, cam: [[600, 520, 1.5], [640, 520, 1.6]], soco: 1 },
  { em: 1230, ate: 1260, t: 'ourives', de: 30, cam: [[600, 520, 1.5], [640, 520, 1.6]], soco: 1 },
  { em: 1260, ate: 1290, t: 'afiador', de: 30, cam: [[600, 520, 1.5], [640, 520, 1.6]], soco: 1 },
  { em: 1290, ate: 1320, t: 'banco', de: 30, cam: [[600, 520, 1.5], [640, 520, 1.6]], soco: 1 },
  { em: 1320, ate: 1500, t: 'mascate', de: 61, cam: [[760, 560, 1.16], [1060, 560, 1.16]], treme: [1410] },
  { em: 1500, ate: 1590, t: 'baralhos', de: 14, vel: 1.4, cam: [[1000, 540, 1.04], [1100, 520, 1.16]], corte: 1 },
  { em: 1590, ate: 1680, t: 'mono', de: 10, vel: 1.334, cam: [MESA, PERTO], treme: [1605, 1646] },
  { em: 1680, ate: 1770, t: 'caos', de: 32, vel: 1.334, cam: [PERTO, MESA], treme: [1744] },
  { em: 1770, ate: 1980, t: 'grande', de: 34, cam: [[790, 520, 1.15], [700, 440, 1.42]], treme: [1830, 1872, 1884] },
  { em: 1980, ate: 2130, t: 'desafios', de: 0, vel: 0.89, cam: [[700, 540, 1.02], [660, 560, 1.22]], semSeta: 1, sombra: 1 },
  ...['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada'].map((t, i) => {
    const em = 2130 + i * 100, bate = { desbotada: 168 }[t] ?? 62;
    return { em, ate: em + 100, t, de: bate - 16, vel: 1.28, velha: t, cam: i % 2 ? [PERTO, MESA] : [MESA, PERTO], treme: [em, em + 55], corte: i === 0 };
  }),
  { em: 2730, ate: 2880, t: 'chegada', de: 12, vel: 0.9, cam: [[960, 440, 1.5], [960, 425, 1.72]], semSeta: 1, sombra: 1 },
  { em: 2880, ate: 2980, t: 'risca', de: 46, vel: 1.28, cam: [PERTO, PERTO], treme: [2892, 2935], corte: 1 },
  ...[['caderno', 22, 1.15, [900, 520]], ['recompensa', 100, 1.3, [900, 560]], ['mono', 78, 1.5, [900, 420]], ['mascate', 150, 1.25, [900, 560]], ['cascata', 236, 1.5, [900, 440]], ['baralhos', 100, 1.3, [1250, 520]], ['ladra', 110, 1.5, [900, 440]], ['grande', 140, 1.6, [560, 420]]]
    .map(([t, de, z, [x, y]], i) => ({ em: 2980 + i * 25, ate: 3005 + i * 25, t, de, cam: [[x, y, z], [x, y, z * 1.05]], soco: 1, semSeta: 1 })),
  { em: 3180, ate: 3480, t: 'pressa', de: 37, cam: [[860, 470, 1.18], [960, 540, 1]], zoomAte: 0.62, treme: [3205, 3259, 3275] },
  { em: 3480, ate: 3720, t: 'titulo', de: 0, vel: 0.35, cam: [[960, 440, 1.2], [960, 450, 1.13]], corte: 1, treme: [3480], semSeta: 1, para: 88 },
  { em: 3720, ate: 3960, t: 'derrota', de: 40, cam: [[760, 520, 1.12], [900, 540, 1.04]], semSeta: 1, treme: [3729] },
];
// no celular o jogo já enche a tela em pé: os mesmos cortes, com a câmera quase parada
const IN = [540, 960, 1], AQUI = [540, 900, 1.05], GENTE = [[540, 660, 1.16], [540, 700, 1.24]];
const EM_PE = { abre: [IN, AQUI], titulo: [[540, 1000, 1.14], IN], menu: [IN, IN], mapa: [[540, 640, 1.16], IN], troca: GENTE, ourives: GENTE, afiador: GENTE, banco: GENTE, mascate: [[540, 860, 1.06], IN], baralhos: [IN, [540, 800, 1.08]], desafios: [IN, [540, 800, 1.14]], chegada: [[540, 760, 1.12], [540, 720, 1.26]], pressa: [AQUI, IN], derrota: [[540, 760, 1.14], IN], caderno: [IN, AQUI], recompensa: [IN, AQUI] };
if (P.CEL) PLANOS.forEach((p, i) => { p.cam = EM_PE[p.t] ?? (i % 2 ? [AQUI, IN] : [IN, AQUI]); });
export const LEGENDAS = [
  [36, 178, 'Três em linha.'], [184, 292, 'Isso você já sabe fazer.'],
  [424, 506, 'A Feira do Risco abriu.'],
  [516, 628, 'Aqui, cada casa é uma carta.'], [636, 896, 'Forme. Ligue. Multiplique.'],
  [910, 1076, 'Deixa cair. Deixa cair.'],
  [1090, 1196, 'Escolha o seu caminho.'], [1204, 1318, 'Negocie com os feirantes.'],
  [1326, 1498, 'Compre umas trapaças.'],
  [1506, 1766, 'Troque de baralho.'], [1780, 1974, 'E passe da conta.', P.CEL ? {} : { x: 560 }],
  ...(P.CEL ? [[1990, 2060, 'Só que a feira tem dona.'], [2064, 2122, 'Aliás, sete.']] : [[1990, 2122, 'Só que a feira tem dona. Aliás, sete.']]),
  [2745, 2874, 'E, no fim da rua, Dona Risca.'],
  [3388, 3474, 'Ninguém ganha jogando limpo.'],
  ...(P.CEL ? [[3500, 3720, 'Jogue no navegador:', { y: 1460, tam: 72 }], [3512, 3720, 'velhaco.pages.dev', { tam: 94 }]] : [[3500, 3720, 'Jogue no navegador: velhaco.pages.dev', { tam: 60 }]]),
  [3780, 3956, 'Acontece com os melhores.'],
];
const VELHAS = { gelo: 'Velha do Gelo', reta: 'Velha Reta', eclipse: 'Velha do Eclipse', pressa: 'Velha Apressada', ladra: 'Velha Ladra', desbotada: 'Velha Desbotada' };
export const FIXAS = [P.A('mesa/folha'), P.A('ui/giz-grao')];

const plano = f => PLANOS.findLast(p => p.em <= f);

async function cena(p, f) {
  const d = await P.fita(p.t), k = P.fonte(p, f, d.quadros), im = await P.foto(p.t, k), q = entre(f, p.em, p.zoomAte ? mist(p.em, p.ate, p.zoomAte) : p.ate);
  const cam = P.passeio(p.cam, vai(q));
  if (p.soco) cam[2] *= 1 + 0.12 * (1 - sai(entre(f, p.em, p.em + 9)));
  let q0 = 0; // quadros desde o último toque
  while (q0 < 20 && !(d.mouse[k - q0]?.[2] && !d.mouse[k - q0 - 1]?.[2])) q0++;
  return { im, cam, mouse: P.CEL ? d.mouse[k - q0] ?? d.mouse[k] : d.mouse[k], q: q0 / 20 };
}
export async function quadro(f) {
  const p = plano(f), { im, cam, mouse, q: dedo } = await cena(p, f), i = PLANOS.indexOf(p), prox = PLANOS[i + 1];
  let sx = 0, sy = 0;
  for (const em of p.treme ?? []) { const [a, b] = P.treme(f, em, em === p.em ? 18 : 11); sx += a; sy += b; }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = P.NOITE;
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(W / 2 + sx, H / 2 + sy);
  c.scale(1.02, 1.02); // folga para o tremor não mostrar a beirada
  c.translate(-W / 2, -H / 2);
  const [x0, y0, z] = P.enquadra(im, cam);
  const mx = (mouse[0] - x0) * z, my = (mouse[1] - y0) * z;
  if (P.CEL) { if (dedo < 1 && !p.soco) P.toque(mx, my, dedo); } else if (!p.semSeta) P.seta(mx, my, mouse[2]);
  c.restore();
  P.vinheta(p.sombra ? 0.8 : 0.5);
  if (p.corte) {
    const q = entre(f, p.em, p.em + 20), a = PLANOS[i - 1];
    if (q < 1) { const antes = await cena(a, p.em - 1); P.partida(q, k => P.enquadra(antes.im, antes.cam, W, H, k)); P.po(f, p.em, W / 2, H / 2, { n: 90, raio: 420, larg: 1700, dura: 40, semente: i }); }
  }
  if (prox?.corte && f >= prox.em - 5) P.cortando(entre(f, prox.em - 6, prox.em - 1));
  if (p.velha) P.tira(f, p.em + 5, p.ate - 2, VELHAS[p.velha], { ...(P.CEL ? { tam: 84 } : { tam: 64, alt: 1.5, y: 1026 }), gira: i % 2 ? 0.014 : -0.016, semente: i });
  LEGENDAS.forEach(([a, b, txt, o], k) => P.tira(f, a, b, txt, { semente: k + 3, gira: k % 2 ? 0.01 : -0.012, ...o }));
  // da escuridão, no começo; silêncio e escuro antes da batida grande; o fim apaga
  P.escuro(1 - entre(f, 0, 26));
  if (f >= 1974 && f < 1996) P.escuro(1 - Math.abs(f - 1981) / 15);
  if (f >= 2700 && f < 2752) P.escuro(f < 2730 ? 0 : 1 - entre(f, 2730, 2750));
  P.escuro(entre(f, 3706, 3719) * (f < 3720 ? 1 : 0));
  P.escuro(entre(f, 3936, 3958));
}
// só as falas do Pitaco que se veem
export const sons = () => P.sonsDe(PLANOS, (p, f) => p.t === 'titulo' || p.t === 'derrota' || (p.t === 'pressa' && f > 3300));
