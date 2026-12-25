// Tempos de todas as animações do jogo, em milissegundos: é o único lugar com esses números. O JS lê por `tempo(id)`; o CSS, pela variável --t-<id>.
// Animação nova entra aqui (tests/tempos.test.js cobra) e aparece sozinha em DEV > Tempos.
// id: [tela, o que é, valor]
export const TEMPOS = {
  grito: ['Título', 'Pitaco pisca e grita', 1000],
  frase: ['Título', '"Toque para começar" pulsa', 3000],
  sumir: ['Título', 'Escurecer até o menu', 1500],
  espera: ['Menu', 'Câmera anda antes de escurecer', 400],
  entrar: ['Menu', 'Escurecer até o jogo', 1500],
  camera: ['Menu', 'Câmera entra na feira', 1900],
  canto: ['Menu', 'Canto do folheto levanta', 260],
  clarear: ['Todas', 'A tela nova clareia', 500],
  virar: ['Caderno', 'Página vira', 260],
  folha: ['Todas', 'Folha de papel entra (pausa, regras)', 160],
  girar: ['Todas', 'Aviso de virar o celular', 2600],
  pontos: ['Partida', 'Cada forma pontuando: sinais, conta e placar', 900],
  corte: ['Partida', 'O giz corta cada forma', 600],
  fecha: ['Partida', 'O giz corta a forma que fechou a fase', 1100],
  queda: ['Partida', 'Espera das cartas que caem', 300],
  cair: ['Partida', 'Carta caindo', 250],
  gelo: ['Partida', 'Gelo rachando', 350],
  carimbo: ['Partida', 'Carimbo batendo', 180],
  risca: ['Partida', 'Dona Risca chega', 1800],
  faixa: ['Partida', 'Faixa de abertura da fase', 2000],
  chaleira: ['Partida', 'Chaleira da Velha do Gelo treme e solta vapor', 1200],
  leque: ['Armazém', 'Cartas se abrem atrás do escolhido', 220],
  balanca: ['Menu', 'Recompensa balança no bico do Pitaco', 1400],
  lacre: ['Recompensa', 'O lacre bate no cartaz da Velha vencida', 900],
  solta: ['Recompensa', 'A carta escolhida se solta e vira', 1100],
  letra: ['Caderno', 'Letra nova carimbada e foto colada', 1300],
  compra: ['Mascate', 'Tampinha voa até o lugar e a moeda sai', 500],
  pisca: ['Menu e Partida', 'Pitaco pisca e abre o rabo', 900],
  olho: ['Menu e Partida', 'De quanto em quanto tempo o Pitaco pisca sozinho', 6000],
  pula: ['Partida', 'Pitaco pula na jogada grande', 900],
  chama: ['Parede', 'Chama do lampião treme', 3200],
  vento: ['Parede', 'Barbante e folhetos balançam', 3400],
  caminho: ['Mapa', 'O giz risca o caminho até a próxima fase', 1400],
  objeto: ['Partida', 'Objeto da Velha (ou o milho) reage ao toque', 1000],
  campo: ['Partida', 'Objeto do campo comprado reage ao toque', 1800],
  dica: ['Tutorial', 'Carta e casa da dica pulsam', 1000],
};
const mudados = {};
export const tempo = id => mudados[id] ?? TEMPOS[id][2];
const escrever = id => document.documentElement.style.setProperty('--t-' + id, tempo(id) + 'ms');
export const aplicarTempos = () => Object.keys(TEMPOS).forEach(escrever);
// só o menu DEV chama; null volta ao padrão
export function ajustarTempo(id, ms) {
  if (ms === null) delete mudados[id]; else mudados[id] = ms;
  escrever(id);
}
