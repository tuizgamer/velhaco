import './estilo/base.css';
import { ENGINE_VERSION, createRun } from './engine/index.js';

// Página provisória: prova que as regras rodam no navegador. Sai quando entrar a partida em blocos cinza.
const run = createRun('base');
document.getElementById('regras').textContent = `Regras ${ENGINE_VERSION} · mão com ${run.hand.length} cartas`;
