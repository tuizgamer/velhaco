// Opções: som, jogo e as portas para o Tutorial, Meu progresso e Sobre o jogo, num folheto na parede.
import { gravar, ler } from '../meta/perfil.js';
import { t, getLang, aplicarIdioma } from '../i18n.js';
import { LANGS } from '../content/lang/index.js';
import { esc } from '../pecas/esc.js';
import { barraSom } from '../pecas/ui.js';
import { agirTela, aplicarMov, folhaParede, ligarParede, lerDicas, modoTela, podeAcesa, semMovimento } from './base.js';
import { falar, setVol, snd, sound, toggleMute, vol } from '../som/efeitos.js';
import { music, setMusicVol, syncMusic } from '../som/musica.js';

const nivel = k => (sound.muted ? 0 : k === 'mus' ? music.vol : vol[k]); // no mudo geral as barras aparecem em 0
const ligada = k => ler(k) !== '0'; // Vibração e Tela acesa nascem ligadas

export function montar(el, _, ir) {
  const secao = (s, titulo, corpo) => `<section class="s ${s}"><h2>${esc(t(titulo))}</h2>${corpo}</section>`;
  const grupo = (nome, itens) => `<div class="g"><span>${esc(t(nome))}</span><div class="seg" role="group" aria-label="${esc(t(nome))}">${itens.map(([k, v, n, on]) => `<button type="button" data-cabe data-${k}="${esc(v)}" data-k="${esc(k + v)}" aria-pressed="${on}">${esc(n)}</button>`).join('')}</div></div>`;
  const chave = (nome, on, a) => `<div class="l"><span data-cabe>${esc(t(nome))}</span><button class="ui-troca" type="button" role="switch" aria-checked="${!!on}" aria-label="${esc(t(nome))}" data-a="${a}" data-k="${a}"></button></div>`;
  const vai = (nome, a) => `<button class="l" type="button" data-a="${a}" data-k="${a}"><span data-cabe>${esc(t(nome))}</span><i class="vai" aria-hidden="true"></i></button>`;
  const html = () => {
    const a = ler('velhaco.anim') ?? (semMovimento() ? '0' : '1'), tela = modoTela(), toque = matchMedia('(pointer: coarse)').matches;
    const jogo = grupo('cfg.lang', Object.entries(LANGS).map(([l, { nome }]) => ['l', l, nome, l === getLang()]))
      + grupo('op.anim', [['v', '1', '1×', a === '1'], ['v', '2', '2×', a === '2'], ['v', '0', t('op.pular'), a === '0']])
      + chave('pa.dicas', lerDicas(), 'dicas')
      + (navigator.vibrate && toque ? chave('op.vibra', ligada('velhaco.vibra'), 'vibra') : '')
      + (podeAcesa() ? chave('op.acesa', ligada('velhaco.acesa'), 'acesa') : '')
      + (tela === 'api' || tela === 'ios' ? chave('tc.on', tela === 'api' && !!(document.fullscreenElement ?? document.webkitFullscreenElement), 'tela') : '');
    return folhaParede(t('m.opt'), ' opcoes3',
      secao('s1', 'cfg.snd', barraSom('sfx', t('cfg.sfx'), nivel('sfx')) + barraSom('voz', t('cfg.voz'), nivel('voz')) + barraSom('mus', t('cfg.mus'), nivel('mus')))
      + secao('s2', 'op.jogo', jogo)
      + secao('s3', 'op.mais', vai('op.tut', 'tut') + vai('op.prog', 'progresso') + vai('op.sobre', 'sobre')));
  };
  const barras = () => el.querySelectorAll('[data-vol]').forEach(i => { i.value = nivel(i.dataset.vol); i.parentElement.style.setProperty('--v', i.value / 10); });
  const regular = e => { // aplica na hora; o efeito ou a voz toca para ouvir o nível
    const i = e.target, k = i.dataset.vol, v = +i.value;
    if (!k) return;
    if (sound.muted) { if (!v) return; toggleMute(); } // mexer tira o mudo; o outro volta com o volume guardado
    if (k === 'mus') setMusicVol(v);
    else { setVol(k, v); if (k === 'voz') falar(t('cfg.voz'), 0.02, 0); else snd('sel'); }
    syncMusic('feira');
    barras();
  };
  el.addEventListener('input', regular);
  const { soltar } = ligarParede(el, html, d => {
    if (Object.hasOwn(LANGS, d.l ?? '')) { aplicarIdioma(d.l); gravar('velhaco.lang', d.l); }
    else if (d.v) { gravar('velhaco.anim', d.v); aplicarMov(); }
    else if (d.a === 'dicas') gravar('velhaco.dicas', lerDicas() ? '0' : '1');
    else if (d.a === 'vibra' || d.a === 'acesa') gravar('velhaco.' + d.a, ligada('velhaco.' + d.a) ? '0' : '1');
    else if (d.a === 'tela') return agirTela(el.querySelector('[data-a="tela"]'));
    else if (d.a === 'tut') ir('partida', { tutorial: true });
    else if (d.a === 'progresso' || d.a === 'sobre') ir(d.a);
    else ir('menu');
  }, barras);
  return () => { soltar(); el.removeEventListener('input', regular); };
}
