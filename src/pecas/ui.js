// Peças de interface do menu: placa de madeira, cartão de pergaminho, tampinha e selo (CSS em ui.css).
// `dados` vira data-*: { a: 'cont' }. Todo valor passa por esc.
import { esc } from './esc.js';

const atr = d => Object.entries(d).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ') + ` data-k="${esc(Object.values(d).join('-'))}"`;
// botão principal: placa de madeira com o selo de cera à esquerda; `sub` é a 2ª linha (ex.: a fase)
export const placa = (texto, sub, dados) => `<button class="ui-placa" type="button" ${atr(dados)}><span class="ui-cera" aria-hidden="true"></span><span class="ui-tx"><span class="ui-t1" data-cabe>${esc(texto)}</span>${sub ? `<span class="ui-t2" data-cabe>${esc(sub)}</span>` : ''}</span></button>`;
// cartão de pergaminho: `icone` é o nome do desenho (ic-velha, ic-saco, ic-livro, ic-pergaminho)
export const cartao = (texto, icone, dados) => `<button class="ui-cartao" type="button" ${atr(dados)}><span class="ui-ic ${esc(icone)}" aria-hidden="true"></span><span class="ui-t1" data-cabe>${esc(texto)}</span></button>`;
// tampinha redonda sem texto: tipo 'opcoes' | 'som' | 'mudo'
export const tampa = (tipo, dados, aria) => `<button class="ui-tampa ${esc(tipo)}" type="button" ${atr(dados)} aria-label="${esc(aria)}"></button>`;
// carimbo de tinta violeta (não é botão)
export const selo = (titulo, sub) => `<div class="ui-selo"><b class="ui-t1" data-cabe>${esc(titulo)}</b>${sub ? `<span class="ui-t2" data-cabe>${esc(sub)}</span>` : ''}</div>`;
