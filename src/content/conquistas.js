// Conquistas (docs/E4.md, seção Q): 21. Prêmio único em T$ por degrau (TIERS) e, nas 4 mais difíceis, um verso exclusivo.
// ok(ctx) lê só o estado da partida que terminou (+ Velhas vencidas): ctx = { run, win, bosses }. ok = null: dada por outro evento (fundir no Armazém).
// Texto: ach.<id>.n (nome) e ach.<id>.d (como ganhar). Versos exclusivos não estão à venda no Tipógrafo (ECO.BACK_PRICE).
export const TIERS = { comum: 5, media: 10, dificil: 20 };
const st = c => c.run.st || {};
const sh = (c, k) => st(c).sh?.[k] | 0;
const normalWin = c => c.win && !c.run.boss; // vitória das 8 fases (a Feira sem fim nunca vence)
export const ACH = [
  // Formas (a Linha e o Arco-íris "de 5" do doc não existem: o maior tabuleiro é 4×4)
  { id: 'linha4', tier: 'media', ok: c => sh(c, 'Linha de 4') + sh(c, 'Linha de 5') > 0 },
  { id: 'contraste', tier: 'comum', ok: c => sh(c, 'Contraste') > 0 },
  { id: 'arco', tier: 'media', ok: c => (st(c).rb | 0) > 0 }, // forma com as 4 Famílias
  { id: 'zcasc', tier: 'media', ok: c => (st(c).zc | 0) > 0 },
  // Cascata
  { id: 'casc3', tier: 'comum', ok: c => (st(c).casc | 0) >= 3 },
  { id: 'casc5', tier: 'dificil', ok: c => (st(c).casc | 0) >= 5 },
  // Pontos numa jogada
  { id: 'p1000', tier: 'media', ok: c => (st(c).big | 0) >= 1000 },
  { id: 'p10000', tier: 'dificil', ok: c => (st(c).big | 0) >= 10000 },
  // Partida (vencer com o Inicial = vencer as 8 fases)
  { id: 'win8', tier: 'comum', ok: c => normalWin(c) },
  { id: 'vmono', tier: 'media', ok: c => normalWin(c) && c.run.deckId === 'mono' },
  { id: 'vnum', tier: 'media', ok: c => normalWin(c) && c.run.deckId === 'num' },
  { id: 'vcaos', tier: 'dificil', ok: c => normalWin(c) && c.run.deckId === 'caos' },
  { id: 'semdesc', tier: 'media', ok: c => normalWin(c) && !(st(c).disc | 0) },
  { id: 'semtrap', tier: 'media', ok: c => normalWin(c) && !Object.keys(st(c).mb || {}).length },
  // Velhas (Desafios vencidos, velhaco.bosses)
  { id: 'velhas3', tier: 'media', ok: c => c.bosses >= 3, prog: 3 },
  { id: 'velhas6', tier: 'dificil', ok: c => c.bosses >= 6, prog: 6, verso: 'luto' },
  { id: 'risca', tier: 'dificil', ok: c => c.win && c.run.boss === 'risca', verso: 'risco' },
  // Ladeira (vitória normal naquele degrau)
  { id: 'lad4', tier: 'media', ok: c => normalWin(c) && (c.run.lad | 0) >= 4 },
  { id: 'lad8', tier: 'dificil', ok: c => normalWin(c) && (c.run.lad | 0) >= 8, verso: 'cume' },
  // Feira sem fim
  { id: 'inf12', tier: 'dificil', ok: c => !!c.run.endless && (c.run.blind | 0) + 1 >= 12, verso: 'roda' },
  // Coleção
  { id: 'fundir', tier: 'comum', ok: null },
];
// verso exclusivo -> conquista que o dá
export const EXCL = Object.fromEntries(ACH.filter(a => a.verso).map(a => [a.verso, a.id]));
