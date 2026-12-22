// Lousa do tutorial: cabeçalho do capítulo, folha de papel (título, desenho, texto) e a gralha (CSS em tutorial.css).
// visual e botoes já são HTML pronto (com todo valor escapado); texto aceita <b> e quebra de linha.
import { esc, rico } from './esc.js';
import { gralha } from './mesa.js';

export const lousaTopo = (nome, i, total, botao = '') => `<header class="lousa-topo"><span><b data-cabe>${esc(nome)}</b><span class="lousa-pontos" aria-hidden="true">${Array.from({ length: total }, (_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span></span>${botao}</header>`;

export const lousa = ({ topo, titulo, visual = '', texto = '', fala, botoes }) => `<section class="lousa">${topo}`
  + `<div class="lousa-folha" data-rola><h1>${esc(titulo)}</h1>${visual}${texto ? texto.split('\n').map(p => `<p>${rico(p)}</p>`).join('') : ''}</div>`
  + gralha(fala, 'aponta') + `<div class="lousa-pe">${botoes}</div></section>`;
