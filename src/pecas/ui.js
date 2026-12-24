// Peças de interface do menu: placa de couro, folheto de cordel e tampinha (CSS em ui.css).
// `dados` vira data-*: { a: 'cont' }. Todo valor passa por esc.
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { giz } from './giz.js';

const atr = d => Object.entries(d).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ') + ` data-k="${esc(Object.values(d).join('-'))}"`;
// botão principal: placa de madeira com o selo de cera à esquerda; `sub` é a 2ª linha (ex.: a fase)
// `off` apaga a placa (aria-disabled): o toque não age e a tela avisa com o som de recusa
export const placa = (texto, sub, dados, off = false, cls = '') => `<button class="ui-placa${cls ? ' ' + esc(cls) : ''}" type="button" ${atr(dados)}${off ? ' aria-disabled="true"' : ''}><span class="ui-tx"><span class="ui-t1" data-cabe>${esc(texto)}</span>${sub ? `<span class="ui-t2" data-cabe>${esc(sub)}</span>` : ''}</span></button>`;
// folheto de cordel do menu, preso ao barbante (o canto levanta com o mouse em cima, com o som de folha, em menu.js): `nome` escolhe a capa (desafios, armazem, caderno, regras)
export const folheto = (texto, nome, dados) => `<button class="ui-folheto fo-${esc(nome)}" type="button" ${atr(dados)}><span class="fo-folha" aria-hidden="true"><i class="fo-capa"></i><i class="fo-canto"></i></span><span class="ui-t1" data-cabe>${esc(texto)}</span></button>`;
// tampinha redonda sem texto: tipo 'opcoes' | 'som' | 'mudo'
export const tampa = (tipo, dados, aria) => `<button class="ui-tampa ${esc(tipo)}" type="button" ${atr(dados)} aria-label="${esc(aria)}"></button>`;
// botão quadrado de madeira (topo da partida): `icone` é o nome do desenho (ic-menu) ou `texto` (o "?"), sempre com `aria`
export const botaoQ = ({ icone = '', texto = '', aria, cls = '', ...d }) => `<button class="ui-bq ${esc(cls)}" type="button" ${atr(d)} aria-label="${esc(aria)}">${icone ? `<i class="ui-ic ${esc(icone)}" aria-hidden="true"></i>` : `<i class="ui-q" aria-hidden="true">${esc(texto)}</i>`}</button>`;
// aba do Armazém: tábua de madeira com o ícone solto e o nome; `id` (deck, gold, type, thrift) escolhe o ícone, `on` é a selecionada (com o selo de cera)
export const aba = (id, nome, on) => `<button class="aba" type="button" data-aba="${esc(id)}" data-k="aba-${esc(id)}" aria-pressed="${!!on}"><i class="aba-ic" aria-hidden="true"></i><span data-cabe>${esc(nome)}</span></button>`;
// aba de papel das Regras: `on` é a aberta (couro claro com alfinete); `k` é o id (vira data-aba e o id do botão)
export const abaPapel = (k, nome, on) => `<button class="aba-p" type="button" role="tab" id="rg-${esc(k)}" aria-selected="${!!on}" aria-controls="rg-painel" tabindex="${on ? 0 : -1}" data-aba="${esc(k)}" data-k="aba-${esc(k)}" data-cabe>${esc(nome)}</button>`;
// linha de ajuste da Pausa: ícone, nome e interruptor de tinta. O desenho (cheio com ✓ ou só o contorno) e o aria-checked dizem o estado, sem palavra
export const troca = ({ icone, nome, on, ...d }) => `<div class="ui-linha"><i class="ui-ic ${esc(icone)}" aria-hidden="true"></i><span class="fr-nome">${esc(nome)}</span><button class="ui-troca" type="button" role="switch" aria-checked="${!!on}" aria-label="${esc(nome)}" ${atr(d)}></button></div>`;
// linha de ação da folha: ícone e texto sublinhado a tinta
export const linhaAcao = (texto, icone, dados) => `<button class="fr-acao" type="button" ${atr(dados)}><i class="ui-ic ${esc(icone)}" aria-hidden="true"></i><span>${esc(texto)}</span></button>`;
// botão principal da folha de papel: faixa de tinta (`claro`: só o contorno, com letra de tinta)
export const botaoTinta = (texto, dados, claro = false) => `<button class="ui-tinta${claro ? ' claro' : ''}" type="button" ${atr(dados)}><span data-cabe>${esc(texto)}</span></button>`;
// botão secundário de pergaminho, com ícone
export const botaoPerg = (texto, icone, dados) => `<button class="ui-perg" type="button" ${atr(dados)}><i class="ui-ic ${esc(icone)}" aria-hidden="true"></i><span data-cabe>${esc(texto)}</span></button>`;
// linha de ligação das Regras em papel: o sinal de giz numa chapinha escura (a cor de giz não se lê no papel), nome e efeito ao lado
export const etiquetaLig = (sinal, nome, efeito) => `<div class="rg-l"><span class="rg-sinal" aria-hidden="true">${giz(sinal)}</span><p><b>${esc(nome)}</b> <span>${esc(efeito)}</span></p></div>`;
// volume (Opções): pincelada com a bolinha; o range cobre a barra toda (toque e teclado). --v (0 a 1) entra por setProperty
export const barraSom = (k, nome, v) => `<label class="l"><span data-cabe>${esc(nome)}</span><span class="va"><i class="tr"></i><i class="ch"></i><input type="range" min="0" max="10" step="0.5" value="${esc(v)}" data-vol="${esc(k)}" data-k="vol-${esc(k)}"><i class="pi"></i></span></label>`;
// barra à tinta: trilho vazio com a hachura por cima, recortada em passos de 5% (classe q0 a q20: a CSP não deixa style no HTML).
export const passo = (n, max) => (n > 0 && max > 0 ? Math.min(20, Math.max(1, Math.round((n / max) * 20))) : 0);
export const barra = (n, max, nome) => `<span class="ui-barra q${passo(n, max)}" role="progressbar" aria-valuemin="0" aria-valuemax="${esc(max)}" aria-valuenow="${esc(n)}" aria-label="${esc(nome)}"></span>`;
