// Abertura: 4 quadros, 1 frase cada. A imagem de cada quadro vem do CSS (.ab-1 a .ab-4).
// Com params.final é o final do jogo (rota `final`, depois de vencer Dona Risca): mesmos 4 quadros (.fi-1 a .fi-4, textos fin.N), as 7 letras de VELHACO no 2º e a escolha no 4º.
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { botao, quadro } from '../pecas/quadro.js';
import { placa } from '../pecas/ui.js';
import { ler, gravar } from '../meta/perfil.js';
import { ligar } from './base.js';
import { snd } from '../som/efeitos.js';

const MAX = 4, NOME = 'VELHACO';

export function montar(el, params, ir) {
  const final = params?.final === true, revisto = final && ['apagar', 'giz'].includes(ler('velhaco.final')), P = final ? 'fin' : 'ab', Q = final ? 'fi' : 'ab';
  let n = 1;
  // a plaquinha de papel no alto da folha: "1 de 4" e quatro bolinhas de latão, a do quadro atual cheia (o h1 do cabeçalho diz o mesmo a quem ouve)
  const plaquinha = () => `<div class="ab-placa" aria-hidden="true"><b>${esc(t('ab.n', { n, max: MAX }))}</b><span class="ab-bol">${Array.from({ length: MAX }, (_, i) => `<i${i === n - 1 ? ' class="on"' : ''}></i>`).join('')}</span></div>`;
  const html = () => quadro({
    cls: final ? 'abertura final' : 'abertura', voltar: false, titulo: t('ab.n', { n, max: MAX }),
    corpo: `<div class="ui-folha ab-folha">${plaquinha()}<${final && n === MAX ? 'div' : 'button type="button" data-cabe data-a="prox" data-k="prox"'} class="bt ab-toque"><div class="ab-q ${Q}-${n}">${final && n === 2 ? `<span class="fi-letras" role="img" aria-label="${NOME}">${[...NOME].map(l => `<i aria-hidden="true">${l}</i>`).join('')}</span>` : ''}</div><span class="bloco">${esc(t(`${P}.${n}`))}</span></${final && n === MAX ? 'div' : 'button'}></div>`,
    pe: final && n === MAX ? (revisto ? botao(t('fin.volta'), { a: 'volta' }) : botao(t('fin.apagar'), { a: 'apagar' }) + botao(t('fin.giz'), { a: 'giz' })) : botao(t('m.skip'), { cls: 'ab-pular', a: 'pular' }) + placa(t(!final && n === MAX ? 'ab.go' : 'ab.next'), '', { a: 'avancar' }, false, 'seg'),
  });
  const fim = () => { gravar('velhaco.abertura', '1'); ir(...(ler('velhaco.tutdone') !== '1' ? ['partida', { tutorial: true }] : ['menu'])); };
  const { soltar } = ligar(el, html, d => {
    snd('page');
    if (d.a === 'volta') ir('caderno', { aba: 'hist' });
    else if (d.a === 'apagar' || d.a === 'giz') { gravar('velhaco.final', d.a); ir('caderno', { aba: 'hist' }); }
    else if (final) n = d.a === 'pular' ? MAX : n + 1;
    else if (d.a !== 'pular' && n < MAX) n++; // o quadro ou a placa PRÓXIMO
    else fim();
  });
  return soltar;
}
