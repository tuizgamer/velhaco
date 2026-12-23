// Peças de interface do menu: placa de madeira, cartão de pergaminho, tampinha e selo (CSS em ui.css).
// `dados` vira data-*: { a: 'cont' }. Todo valor passa por esc.
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { giz } from './giz.js';

const atr = d => Object.entries(d).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ') + ` data-k="${esc(Object.values(d).join('-'))}"`;
// botão principal: placa de madeira com o selo de cera à esquerda; `sub` é a 2ª linha (ex.: a fase)
// `off` apaga a placa (aria-disabled): o toque não age e a tela avisa com o som de recusa
export const placa = (texto, sub, dados, off = false, cls = '') => `<button class="ui-placa${cls ? ' ' + esc(cls) : ''}" type="button" ${atr(dados)}${off ? ' aria-disabled="true"' : ''}><span class="ui-tx"><span class="ui-t1" data-cabe>${esc(texto)}</span>${sub ? `<span class="ui-t2" data-cabe>${esc(sub)}</span>` : ''}</span></button>`;
// cartão de pergaminho: `icone` é o nome do desenho (des-velha, des-saco, des-livro, des-regras)
export const cartao = (texto, icone, dados) => `<button class="ui-cartao" type="button" ${atr(dados)}><span class="ui-ic ${esc(icone)}" aria-hidden="true"></span><span class="ui-t1" data-cabe>${esc(texto)}</span></button>`;
// tampinha redonda sem texto: tipo 'opcoes' | 'som' | 'mudo'
export const tampa = (tipo, dados, aria) => `<button class="ui-tampa ${esc(tipo)}" type="button" ${atr(dados)} aria-label="${esc(aria)}"></button>`;
// carimbo de tinta violeta (não é botão)
export const selo = (titulo, sub) => `<div class="ui-selo"><b class="ui-t1" data-cabe>${esc(titulo)}</b>${sub ? `<span class="ui-t2" data-cabe>${esc(sub)}</span>` : ''}</div>`;
// botão quadrado de madeira (topo da partida): `icone` é o nome do desenho (ic-menu) ou `texto` (o "?"), sempre com `aria`
export const botaoQ = ({ icone = '', texto = '', aria, cls = '', ...d }) => `<button class="ui-bq ${esc(cls)}" type="button" ${atr(d)} aria-label="${esc(aria)}">${icone ? `<i class="ui-ic ${esc(icone)}" aria-hidden="true"></i>` : `<i class="ui-q" aria-hidden="true">${esc(texto)}</i>`}</button>`;
// aba do Armazém: tábua de madeira com o ícone solto e o nome; `id` (deck, gold, type, thrift) escolhe o ícone, `on` é a selecionada (com o selo de cera)
export const aba = (id, nome, on) => `<button class="aba" type="button" data-aba="${esc(id)}" data-k="aba-${esc(id)}" aria-pressed="${!!on}"><i class="aba-ic" aria-hidden="true"></i><span data-cabe>${esc(nome)}</span></button>`;
// aba de papel das Regras: `on` é a aberta (couro claro com alfinete); `k` é o id (vira data-aba e o id do botão)
export const abaPapel = (k, nome, on) => `<button class="aba-p" type="button" role="tab" id="rg-${esc(k)}" aria-selected="${!!on}" aria-controls="rg-painel" tabindex="${on ? 0 : -1}" data-aba="${esc(k)}" data-k="aba-${esc(k)}" data-cabe>${esc(nome)}</button>`;
// seta de latão do pedestal: lado 'ant' ou 'prox'; vaz = sem baralho naquele lado (some, mas guarda o lugar)
export const seta = (lado, aria, vaz = false) => `<button class="ped-seta ${lado === 'ant' ? 's-esq' : 's-dir'}${vaz ? ' vaz' : ''}" type="button" data-a="${lado}" data-k="${lado}" aria-label="${esc(aria)}"></button>`;
// linha de ajuste da Pausa: ícone, nome e interruptor de tinta. O desenho (cheio com ✓ ou só o contorno) e o aria-checked dizem o estado, sem palavra
export const troca = ({ icone, nome, on, ...d }) => `<div class="ui-linha"><i class="ui-ic ${esc(icone)}" aria-hidden="true"></i><span class="fr-nome">${esc(nome)}</span><button class="ui-troca" type="button" role="switch" aria-checked="${!!on}" aria-label="${esc(nome)}" ${atr(d)}></button></div>`;
// linha de ação da folha: ícone e texto sublinhado a tinta
export const linhaAcao = (texto, icone, dados) => `<button class="fr-acao" type="button" ${atr(dados)}><i class="ui-ic ${esc(icone)}" aria-hidden="true"></i><span>${esc(texto)}</span></button>`;
// botão principal da folha de papel: faixa de tinta (`claro`: só o contorno, com letra de tinta)
export const botaoTinta = (texto, dados, claro = false) => `<button class="ui-tinta${claro ? ' claro' : ''}" type="button" ${atr(dados)}><span data-cabe>${esc(texto)}</span></button>`;
// botão secundário de pergaminho, com ícone
export const botaoPerg = (texto, icone, dados) => `<button class="ui-perg" type="button" ${atr(dados)}><i class="ui-ic ${esc(icone)}" aria-hidden="true"></i><span data-cabe>${esc(texto)}</span></button>`;
// etiqueta de ligação do quadro de regras: sinal de giz numa chapinha escura, nome e efeito ao lado
export const etiquetaLig = (sinal, nome, efeito) => `<div class="ui-lig"><span class="ui-lg" aria-hidden="true">${giz(sinal)}</span><span class="ui-nome"><b data-cabe>${esc(nome)}</b><small data-cabe>${esc(efeito)}</small></span></div>`;
// barra à tinta: trilho vazio com a hachura por cima, recortada em passos de 5% (classe q0 a q20: a CSP não deixa style no HTML).; o volume usa o mesmo trilho com o input por cima
export const passo = (n, max) => (n > 0 && max > 0 ? Math.min(20, Math.max(1, Math.round((n / max) * 20))) : 0);
export const barra = (n, max, nome) => `<span class="ui-barra q${passo(n, max)}" role="progressbar" aria-valuemin="0" aria-valuemax="${esc(max)}" aria-valuenow="${esc(n)}" aria-label="${esc(nome)}"></span>`;
