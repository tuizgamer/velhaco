// Opções: som, idioma e velocidade da animação, escritos na folha.
import { gravar, ler } from '../meta/perfil.js';
import { t, getLang, aplicarIdioma } from '../i18n.js';
import { LANGS } from '../content/lang/index.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao } from '../pecas/quadro.js';
import { tampa } from '../pecas/ui.js';
import { agirTela, botaoTela, instalar, ligar, podeInstalar } from './base.js';
import { setSfxVol, snd, sound, toggleMute, vol } from '../som/efeitos.js';
import { music, setMusicVol, syncMusic } from '../som/musica.js';

export function montar(el, _, ir) {
  const html = () => {
    const a = ler('velhaco.anim') ?? '1';
    const grupo = (nome, itens) => `<div class="bloco"><b>${esc(nome)}</b><div class="degraus">${itens.map(([k, v, n, on]) => `<button class="bt" type="button" data-cabe data-${k}="${v}" data-k="${k}${v}" aria-pressed="${on}">${on ? '✓ ' : ''}${esc(n)}</button>`).join('')}</div></div>`;
    const volume = (k, nome, v) => `<label class="volume"><span class="vn" data-cabe>${esc(nome)}</span><output>${esc(v * 10)}%</output><span class="ui-barra vol q${v * 2}"><input type="range" min="0" max="10" value="${esc(v)}" data-vol="${k}" data-k="vol-${k}"></span></label>`;
    const som = t(sound.muted ? 'op.som.off' : 'op.som.on');
    return quadro({
      cls: 'balcao so-folha opcoes', titulo: t('m.opt'),
      bq: true,
      corpo: `<div class="bloco"><div class="tampas"><div class="tp">${tampa(sound.muted ? 'mudo' : 'som', { a: 'som' }, som)}<span aria-hidden="true">${esc(som)}</span></div>${botaoTela('', true)}${podeInstalar() ? botao(t('op.instalar'), { a: 'instalar' }) : ''}</div>${volume('sfx', t('cfg.sfx'), vol.sfx)}${volume('mus', t('cfg.mus'), music.vol)}</div>`
        + grupo(t('cfg.lang'), Object.entries(LANGS).map(([l, { nome }]) => ['l', l, nome, l === getLang()]))
        + grupo(t('op.anim'), [['v', '1', '1×', a === '1'], ['v', '2', '2×', a === '2'], ['v', '0', t('m.skip'), a === '0']])
        + `<div class="bloco tabs">${[['aria.rules', 'ajuda'], ['m.tut', 'tut'], ['op.historia', 'abertura']].map(([k, a]) => botao(t(k), { a, cls: 'tabuleta' })).join('')}</div>`,
    });
  };
  const regular = e => { // aplica na hora; o efeito toca para ouvir o nível
    const i = e.target, v = +i.value;
    i.closest('label').querySelector('output').textContent = v * 10 + '%';
    i.parentElement.className = 'ui-barra vol q' + v * 2;
    if (i.dataset.vol === 'sfx') { setSfxVol(v); snd('sel'); } else { setMusicVol(v); syncMusic('feira'); }
  };
  el.addEventListener('input', regular);
  const { soltar } = ligar(el, html, d => {
    if (Object.hasOwn(LANGS, d.l)) { aplicarIdioma(d.l); gravar('velhaco.lang', d.l); }
    else if (d.v) gravar('velhaco.anim', d.v);
    else if (d.a === 'som') { toggleMute(); snd('sel'); }
    else if (d.a === 'tela') return agirTela(el.querySelector('[data-a="tela"]'));
    else if (d.a === 'instalar') instalar();
    else if (d.a === 'ajuda') ir('ajuda', { volta: 'opcoes' });
    else if (d.a === 'tut') ir('partida', { tutorial: true });
    else if (d.a === 'abertura') ir('abertura');
    else ir('menu');
  });
  return () => { soltar(); el.removeEventListener('input', regular); };
}
