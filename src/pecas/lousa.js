// Lousa do tutorial: a cena pintada (Pitaco e a lousa de giz na feira) com capítulo, trilha, título, desenho, texto, balão e botões a giz (CSS em tutorial.css).
// visual, botoes e pular já são HTML pronto (com todo valor escapado); texto aceita <b> e quebra de linha. A classe diz o arranjo.
import { esc, rico } from './esc.js';
import { gralha } from './mesa.js';
import { comSimbolos } from './simbolos.js';

// progresso do treino: um ✓ por capítulo feito, uma barra que enche a cada passo no atual e um anel por capítulo que falta. aria diz tudo em palavras
export const trilha = ({ cap = 0, total = 1, passo, de, aria }) => `<span class="avanco" role="img" aria-label="${esc(aria)}">${Array.from({ length: total }, (_, k) => (k === cap ? `<progress max="${esc(de)}" value="${esc(passo)}"></progress>` : `<i${k < cap ? ' class="feito"' : ''}></i>`)).join('')}</span>`;

export const lousaTopo = (nome, prog, pular = '') => `<header class="lousa-topo">${prog.total > 1 ? `<small aria-hidden="true">${esc(prog.cap + 1)}/${esc(prog.total)}</small>` : ''}<b data-cabe>${esc(nome)}</b>${pular}${trilha(prog)}</header>`;

export const lousa = ({ topo, titulo, visual = '', texto = '', fala, botoes }) => `<section class="lousa ${!visual ? 'so-texto' : texto ? 'misto' : 'so-visual'}">${topo}`
  + `<div class="lousa-folha" data-rola><h1>${esc(titulo)}</h1>${visual}${texto ? `<div class="lousa-texto">${texto.split('\n').map(p => `<p>${comSimbolos(rico(p))}</p>`).join('')}</div>` : ''}</div>`
  + gralha(fala, 'aponta') + `<div class="lousa-pe">${botoes}</div></section>`;
