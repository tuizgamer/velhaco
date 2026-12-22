// Cartões de escolha da folha (Evento, Banco e Recompensa): tocar seleciona (borda dourada e ✓), um botão à parte confirma. CSS em evento.css.
// Todo valor passa por esc; `icone` e `arte` já são HTML pronto das peças da casa.
import { t } from '../i18n.js';
import { esc } from './esc.js';

// opção de evento: ícone à esquerda e texto; sem saldo, o selo (texto) diz por quê
export const opcaoEv = ({ icone, texto, i, sel = false, off = false, motivo = '' }) => `<button class="bt parada ev-op" type="button" role="radio" data-cabe data-o="${i}" data-k="o${i}" aria-checked="${sel}" aria-disabled="${off}">${icone}<span class="ev-t">${esc(texto)}</span>${off ? `<em class="ev-falta">${esc(motivo)}</em>` : '<i class="ev-ck" aria-hidden="true"></i>'}</button>`;
// carta da recompensa: a carta à esquerda, nome em negrito e o efeito
export const opcaoRw = ({ id, arte, sel = false }) => `<button class="bt opcao ev-op" type="button" role="radio" data-cabe data-a="sel" data-id="${esc(id)}" data-k="r${esc(id)}" aria-checked="${sel}">${arte}<b>${esc(t('card.' + id))}</b><span>${esc(t('hint.' + id).replace(/<[^>]+>/g, ''))}</span><i class="ev-ck" aria-hidden="true"></i></button>`;
