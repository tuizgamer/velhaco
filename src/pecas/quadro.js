// Moldura comum das telas: cabeçalho (voltar, título, saldo), corpo que rola e rodapé de ações.
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { botaoQ } from './ui.js';

export const botao = (texto, { cls = '', off = false, aria = '', ...dados }) => `<button class="bt ${cls}" type="button" data-cabe ${Object.entries(dados).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} data-k="${esc(Object.values(dados).join('-'))}"${off ? ' aria-disabled="true"' : ''}${aria ? ` aria-label="${esc(aria)}"` : ''}>${esc(texto)}</button>`;
// banco de Tostões: o saldo escrito na ardósia da placa. Vai em toda tela em que se gasta
export const saldoT = (n, aria) => `<b class="saldo" data-n="${esc(n)}" aria-label="${esc(aria)}"><span data-cabe>T$${esc(n)}</span></b>`;
// topo (fixo, acima do que rola), corpo e pe já são HTML pronto (com todo valor escapado); titulo e saldo são texto
// bq: o voltar é o botão quadrado de madeira com a seta de latão (as telas novas)
export const quadro = ({ cls = '', titulo, saldo = null, topo = '', corpo, pe = '', voltar = true, bq = false }) => `<section class="tela ${cls}"><header>${voltar ? (bq ? botaoQ({ icone: 'ic-voltar', aria: t('back'), a: 'voltar' }) : botao('←', { a: 'voltar', aria: t('back') })) : ''}<h1 data-cabe>${esc(titulo)}</h1>${saldo === null ? '' : saldoT(saldo, t('arm.bank', { n: saldo }))}</header>${topo}<div class="corpo">${corpo}</div>${pe ? `<footer>${pe}</footer>` : ''}</section>`;
// abas: [[id, nome]]; o botão traz data-aba
export const abas = (lista, atual, nome, cls = '') => `<nav class="abas ${cls}" aria-label="${esc(nome)}">${lista.map(([id, n]) => `<button class="bt" type="button" data-cabe data-aba="${esc(id)}" data-k="aba-${esc(id)}" aria-pressed="${id === atual}">${esc(n)}</button>`).join('')}</nav>`;
