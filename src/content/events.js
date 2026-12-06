// Mapa "Caminho da Feira": paradas entre as fases e eventos. Os efeitos estão em engine/run.js (EV); aqui só dados.
// Sem eventos de aposta (o público inclui menores de idade).
export const STOPS = { mascate: 40, evento: 25, banco: 25, tesouro: 10 }; // peso do sorteio das 2 paradas de cada intervalo
export const EVENTS = ['troca', 'ourives', 'afiador'];
export const EV = { troca: 8, ourives: 5, afiador: [4, 8] }; // T$ ganhos / pagos
export const DIFICIL = { up: 0.3, reward: 5 }; // fase difícil: meta +30 % do degrau da fase, +T$5 ao vencer
