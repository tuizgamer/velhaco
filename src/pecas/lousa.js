// Lousa do tutorial: a cena pintada (Pitaco e a lousa de giz na feira) com capítulo, título, desenho, texto, balão e tábuas (CSS em tutorial.css).
// visual e botoes já são HTML pronto (com todo valor escapado); texto aceita <b> e quebra de linha. A classe diz o arranjo.
import { esc, rico } from './esc.js';
import { gralha } from './mesa.js';
import { comSimbolos } from './simbolos.js';

export const lousaTopo = (nome, i, total) => `<header class="lousa-topo"><b data-cabe>${esc(nome)}</b><span class="lousa-pontos" aria-hidden="true">${Array.from({ length: total }, (_, k) => `<i class="${k < i ? 'on' : k === i ? 'on atual' : ''}"></i>`).join('')}</span></header>`;

export const lousa = ({ topo, titulo, visual = '', texto = '', fala, botoes }) => `<section class="lousa ${!visual ? 'so-texto' : texto ? 'misto' : 'so-visual'}">${topo}`
  + `<div class="lousa-folha" data-rola><h1>${esc(titulo)}</h1>${visual}${texto ? `<div class="lousa-texto">${texto.split('\n').map(p => `<p>${comSimbolos(rico(p))}</p>`).join('')}</div>` : ''}</div>`
  + gralha(fala, 'aponta') + `<div class="lousa-pe">${botoes}</div></section>`;
