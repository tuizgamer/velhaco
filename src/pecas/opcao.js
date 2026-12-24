// Cartões de escolha (Evento, Banco e Recompensa): tocar seleciona, um botão à parte confirma. CSS em evento.css e recompensa.css.
// Todo valor passa por esc; `icone` e `arte` já são HTML pronto das peças da casa.
import { t } from '../i18n.js';
import { esc } from './esc.js';

// opção de evento: ícone à esquerda e texto; sem saldo, o selo (texto) diz por quê
export const opcaoEv = ({ icone, texto, i, sel = false, off = false, sem = false, motivo = '' }) => `<button class="bt parada ev-op" type="button" role="radio" data-cabe data-o="${i}" data-k="o${i}" aria-checked="${sel}" aria-disabled="${off}">${icone}<span class="ev-t">${esc(texto)}</span>${off ? `<em class="ev-falta${sem ? ' sem' : ''}">${esc(motivo)}</em>` : '<i class="ev-ck" aria-hidden="true"></i>'}</button>`;
// recompensa: a carta (ou o verso) pendurada no barbante; o nome e o efeito aparecem na folha (recompensa.css)
export const premio = ({ id, arte, nome, sel = false }) => `<button class="rw-c" type="button" role="radio" data-a="sel" data-id="${esc(id)}" data-k="r${esc(id)}" aria-checked="${sel}" aria-label="${esc(nome)}">${arte}<i class="prende" aria-hidden="true"></i></button>`;
