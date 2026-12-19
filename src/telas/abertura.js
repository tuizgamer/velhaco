// Abertura: 4 quadros, 1 frase cada. A imagem de cada quadro vem do CSS (.ab-1 a .ab-4).
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { botao, quadro } from '../pecas/quadro.js';
import { ler, gravar } from '../meta/perfil.js';
import { ligar } from './base.js';
import { snd } from '../som/efeitos.js';

const MAX = 4;

export function montar(el, params, ir) {
  let n = 1;
  const html = () => quadro({
    cls: 'abertura', voltar: false, titulo: t('ab.n', { n, max: MAX }),
    corpo: `<button class="bt ab-toque" type="button" data-cabe data-a="prox" data-k="prox"><div class="ab-q ab-${n}"></div><span class="bloco">${esc(t('ab.' + n))}</span></button>`,
    pe: botao(t('m.skip'), { a: 'pular' }),
  });
  const fim = () => { gravar('velhaco.abertura', '1'); ir(...(ler('velhaco.tutdone') !== '1' ? ['partida', { tutorial: true }] : ['menu'])); };
  const { soltar } = ligar(el, html, d => { snd('page'); if (d.a === 'prox' && n < MAX) n++; else fim(); });
  return soltar;
}
