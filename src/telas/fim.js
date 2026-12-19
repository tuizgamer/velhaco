// Fim da partida em blocos cinza: vitória ou derrota, pontos e meta, dica e jogar de novo.
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';

export function montar(el, p, ir) {
  const falta = Math.max(0, p.target - p.score);
  const linhas = p.venceu
    ? [t('end.won', { n: p.fase }), t('end.total', { score: p.score, target: p.target })]
    : [t('end.lost.s', { score: p.score, target: p.target, n: p.fase }), falta === 1 ? t('end.miss1') : t('end.miss', { n: falta }), p.dica];
  el.innerHTML = `<section class="fim ${p.venceu ? 'venceu' : 'perdeu'}"><h1>${esc(t(p.venceu ? 'end.vic' : 'end.lost'))}</h1>${linhas.map(l => `<p>${esc(l)}</p>`).join('')}<button class="bt" type="button">${esc(t(p.venceu ? 'end.new' : 'end.retry'))}</button></section>`;
  const b = el.querySelector('button');
  b.addEventListener('click', () => ir('partida', p.volta));
  b.focus();
  document.getElementById('aviso').textContent = p.venceu ? t('live.win') : t('live.lost', { score: p.score, target: p.target });
}
