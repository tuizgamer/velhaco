// Faixa de abertura da fase: 2 segundos de giz sobre o tabuleiro, com a fase, a meta e a Velha. Só enfeite: tudo o que ela diz fica na tela.
import { t } from '../i18n.js';
import { esc } from './esc.js';

export const faixaFase = ({ fase, meta, velha, dona }) => `<div class="faixa-fase${dona ? ' dona' : ''}" aria-hidden="true"><b data-cabe>${esc(fase)}</b><span data-cabe>${esc(t('mp.meta', { goal: meta }))}</span>${velha ? `<i data-cabe>${esc(velha)}</i>` : ''}</div>`;
