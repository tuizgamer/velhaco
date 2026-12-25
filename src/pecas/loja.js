// Peças do Armazém e da Mesa de montagem (folheto na parede): produto na grade, folheto de detalhe e os avisos de preço. CSS em loja.css.
// `arte`, `estado`, `txt` e `acao` já são HTML pronto (peças da casa, com tudo escapado); o resto passa por esc.
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { verso } from './amostra.js';

export const moeda = n => `<span class="tm"><i></i><span class="sr">T$ </span>${esc(n)}</span>`;
export const faltam = (n, custa) => `<p class="faltam">${esc(t('falta.tostoes', { n }))}</p><p class="nota">${esc(t('arm.price', { n: custa }))}</p>`;
export const motivo = texto => `<p class="motivo">${esc(texto)}</p>`;
// capa do livrinho com o verso do baralho saindo por trás
export const par = id => `<span class="par">${verso(id)}<span class="cpx cp-${esc(id)}" aria-hidden="true"></span></span>`;
// nome com palavra comprida ganha letra menor (.longo), para não encostar no vizinho
const longo = nome => nome.split(' ').some(p => p.length > 9);
// produto: arte, nome e estado. `sel` é o escolhido (contorno), `fora` o trancado (arte apagada e cadeado)
export const produto = ({ k, a = 'ver', id, arte, nome, estado = '', sel = false, fora = false }) => `<button class="sl${sel ? ' sel' : ''}${fora ? ' fora' : ''}" type="button" data-a="${esc(a)}" data-id="${esc(id)}" data-k="${esc(k)}" aria-pressed="${!!sel}"><span class="arte">${arte}${fora ? '<i class="cad" aria-hidden="true"></i>' : ''}</span><span class="nm${longo(nome) ? ' longo' : ''}">${esc(nome)}</span>${estado && `<small>${estado}</small>`}</button>`;
// folheto do escolhido: arte grande, nome, o que faz e o botão (ou o aviso no lugar dele)
// `perto` ({ id, aria }): a arte vira o botão que abre o Ver de perto
export const painel = ({ arte = '', nome, txt = '', acao = '', perto }) => `<div class="painel${arte ? '' : ' vazio'}">${arte && (perto ? `<button class="gde" type="button" data-a="perto" data-k="perto" data-id="${esc(perto.id)}" aria-label="${esc(perto.aria)}">${arte}</button>` : `<span class="gde">${arte}</span>`)}<div class="sobre"><h3>${esc(nome)}</h3>${txt && `<p>${txt}</p>`}</div><i class="rd" aria-hidden="true"></i>${acao}</div>`;
