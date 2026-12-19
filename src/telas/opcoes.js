// Opções: idioma e velocidade da animação. O som volta quando for ligado às telas.
import { gravar, ler } from '../meta/perfil.js';
import { t, getLang, setLang } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao } from '../pecas/quadro.js';
import { ligar } from './base.js';

const NOMES = { pt: 'Português', en: 'English', es: 'Español' };
export function montar(el, _, ir) {
  const html = () => {
    const a = ler('velhaco.anim') ?? '1';
    const grupo = (nome, itens) => `<div class="bloco"><b>${esc(nome)}</b><div class="degraus">${itens.map(([k, v, n, on]) => `<button class="bt" type="button" data-cabe data-${k}="${v}" data-k="${k}${v}" aria-pressed="${on}">${on ? '✓ ' : ''}${esc(n)}</button>`).join('')}</div></div>`;
    return quadro({
      cls: 'opcoes', titulo: t('m.opt'),
      corpo: grupo(t('cfg.lang'), Object.entries(NOMES).map(([l, n]) => ['l', l, n, l === getLang()]))
        + grupo(t('op.anim'), [['v', '1', '1×', a === '1'], ['v', '2', '2×', a === '2'], ['v', '0', t('m.skip'), a === '0']])
        + botao(t('aria.rules'), { a: 'ajuda' }) + botao(t('m.tut'), { a: 'tut' }) + botao(t('op.historia'), { a: 'abertura' }),
    });
  };
  return ligar(el, html, d => {
    if (NOMES[d.l]) { setLang(d.l); gravar('velhaco.lang', d.l); document.documentElement.lang = d.l; }
    else if (d.v) gravar('velhaco.anim', d.v);
    else if (d.a === 'ajuda') ir('ajuda', { volta: 'opcoes' });
    else if (d.a === 'tut') ir('partida', { tutorial: true });
    else if (d.a === 'abertura') ir('abertura');
    else ir('menu');
  }).soltar;
}
