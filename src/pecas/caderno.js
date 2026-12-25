// Peças escritas na caderneta: a letra de VELHACO, a figurinha do Compêndio e o afazer das Conquistas.
import { t } from '../i18n.js';
import { esc, rico } from './esc.js';
import { comSimbolos } from './simbolos.js';

// carimbo quando a Velha foi vencida, a lápis quando falta. `aria` só na que falta (a letra sozinha não diz nada).
export const letra = (l, on, aria = '', nova = false) => on ? `<b class="car on${nova ? ' nova' : ''}">${esc(l)}</b>` : `<b class="car" role="img" aria-label="${esc(aria)}">${esc(l)}</b>`;

const vazia = '<span class="mini vazio" aria-hidden="true">?</span>';
// vista: a peça colada (HTML pronto; sem peça, só o texto). `desc` é do dicionário
export const figurinha = ({ peca = '', nome, desc }) => `<div class="cp${peca ? '' : ' sem'}">${peca ? `<span class="mini" aria-hidden="true">${peca}</span>` : ''}<div><b>${esc(nome)}</b><p>${comSimbolos(rico(desc))}</p></div></div>`;
export const trancada = texto => `<div class="cp">${vazia}<div><b>${esc(t('cp.locked'))}</b><p>${esc(texto)}</p></div></div>`;
export const naoVista = (n, dica) => `<div class="nv" title="${esc(t(dica))}">${vazia}<div><b>${esc(t('cp.hidden', { n }))}</b><small>${esc(t('cp.unseen'))}</small></div></div>`;
// quadradinho desenhado à mão, com o ✓ de tinta nas feitas; o estado vai sempre escrito
export const afazer = ({ feita, nome, estado, desc, prog = '', premio }) => `<div class="afz${feita ? ' feita' : ''}"><i class="quad" aria-hidden="true"></i><div><b>${esc(nome)}</b><p>${esc(estado)}</p><p>${esc(desc)}</p>${prog ? `<p>${esc(prog)}</p>` : ''}<p>${esc(premio)}</p></div></div>`;
