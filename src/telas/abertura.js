// Abertura: 4 quadros, 1 frase cada, num folheto pendurado na parede (no computador, o livreto aberto). A gravura de cada quadro vem do CSS (.ab-1 a .ab-4).
// Com params.final é o final do jogo (rota `final`, depois de vencer Dona Risca): o mesmo desenho com as pinturas (.fi-1 a .fi-4, textos fin.N), as 7 letras de VELHACO no 2º e a escolha no 4º.
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { botaoTinta } from '../pecas/ui.js';
import { ler, gravar } from '../meta/perfil.js';
import { agirTela, botaoTela, ligar } from './base.js';
import { snd } from '../som/efeitos.js';

const MAX = 4, NOME = 'VELHACO';

export function montar(el, params, ir) {
  const final = params?.final === true, revisto = final && ['apagar', 'giz'].includes(ler('velhaco.final')), P = final ? 'fin' : 'ab', Q = final ? 'fi' : 'ab';
  let n = 1;
  const vizinho = (k, lado = '') => `<div class="ab-viz${lado}" aria-hidden="true"><i class="ab-g ${Q}-${k}"></i></div>`; // o quadro que já passou espia na esquerda; o próximo, na direita
  const html = () => {
    const ultimo = final && n === MAX, tag = ultimo ? 'div' : 'button';
    const pe = !ultimo ? botaoTinta(t(!final && n === MAX ? 'ab.go' : 'ab.next'), { a: 'avancar' })
      : revisto ? botaoTinta(t('fin.volta'), { a: 'volta' }) : botaoTinta(t('fin.apagar'), { a: 'apagar' }, true) + botaoTinta(t('fin.giz'), { a: 'giz' }, true);
    const letras = final && n === 2 ? `<span class="fi-letras" role="img" aria-label="${NOME}">${[...NOME].map(l => `<i aria-hidden="true">${l}</i>`).join('')}</span>` : '';
    return `<section class="tela parede abertura${final ? ' final' : ''}"><h1>${esc(t('ab.n', { n, max: MAX }))}</h1><i class="chama" aria-hidden="true"></i><div class="corda"></div>${botaoTela('no-canto')}
<div class="ab-folha"><${tag}${ultimo ? '' : ' type="button" data-a="prox" data-k="prox"'} class="ab-toque"><div class="ab-q ab-g ${Q}-${n}">${letras}</div><span class="ab-frase">${esc(t(`${P}.${n}`))}</span></${tag}><div class="ab-pe${ultimo && !revisto ? ' dois' : ''}">${pe}</div><i class="prende"></i><i class="prende"></i></div>
${n > 1 ? vizinho(n - 1, ' ant') : ''}${n < MAX ? vizinho(n + 1) : ''}${ultimo ? '' : `<button class="ab-pular" type="button" data-a="pular" data-k="pular">${esc(t('ab.pular'))}</button>`}</section>`;
  };
  const fim = () => { gravar('velhaco.abertura', '1'); ir(...(ler('velhaco.tutdone') !== '1' ? ['partida', { tutorial: true }] : ['menu'])); };
  const { soltar } = ligar(el, html, d => {
    if (d.a === 'tela') return agirTela(el.querySelector('[data-a="tela"]'));
    snd('page');
    if (d.a === 'volta') ir('caderno', { aba: 'hist' });
    else if (d.a === 'apagar' || d.a === 'giz') { gravar('velhaco.final', d.a); ir('caderno', { aba: 'hist' }); }
    else if (final) n = d.a === 'pular' ? MAX : n + 1;
    else if (d.a !== 'pular' && n < MAX) n++; // o quadro ou o botão PRÓXIMO
    else fim();
  });
  return soltar;
}
