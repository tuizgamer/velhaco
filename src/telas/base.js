// O que toda tela usa: desenhar sem perder o foco nem a rolagem, ouvir os cliques e soltar tudo ao sair.
import { snd } from '../som/efeitos.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
export const ondeVai = run => ({ play: 'partida', shop: 'mascate', map: 'mapa', event: 'evento', lost: 'fim', victory: 'fim' })[run.phase];
export const dizer = s => { document.getElementById('aviso').textContent = s; };

// html() devolve a tela inteira; agir(dataset do botão) muda o estado. Devolver false evita redesenhar.
// Botão com aria-disabled não age. `data-k` identifica o controle para devolver o foco. `depois(el)` roda a cada desenho (medidas que o HTML não pode levar).
export function ligar(el, html, agir, depois) {
  let vivo = true;
  const desenhar = () => {
    const k = el.contains(document.activeElement) ? document.activeElement.dataset.k : null, rolou = [...el.querySelectorAll('.corpo, [data-rola]')].map(x => x.scrollTop);
    el.innerHTML = html();
    el.querySelectorAll('.corpo, [data-rola]').forEach((x, i) => rolou[i] && x.scrollTo(0, rolou[i]));
    if (k) el.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
    depois?.(el);
  };
  const clique = e => {
    const b = e.target.closest('button');
    if (!el.contains(b)) return; // o toque que trouxe até aqui ainda está subindo da tela anterior
    if (b.getAttribute('aria-disabled') === 'true') return snd('bad');
    snd('sel');
    if (agir(b.dataset) !== false && vivo) desenhar(); // `ir` já soltou esta tela
  };
  el.addEventListener('click', clique);
  desenhar();
  dizer(el.querySelector('h1')?.textContent ?? '');
  return { desenhar, soltar: () => { vivo = false; el.removeEventListener('click', clique); } };
}

// Tela cheia: instalado o app já abre assim ('app'); no navegador vale a Fullscreen API ('api'); no iPhone/iPad só a dica de instalar ('ios').
export const modoTela = () => {
  // a Fullscreen API também liga (display-mode: fullscreen): só conta como app instalado se não foi ela
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone || (matchMedia('(display-mode: fullscreen)').matches && !emTela())) return 'app';
  if (document.fullscreenEnabled || document.webkitFullscreenEnabled) return 'api';
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) return 'ios';
  return null;
};
const emTela = () => !!(document.fullscreenElement ?? document.webkitFullscreenElement);
// rotulo: escreve o nome ao lado do ícone (Opções, menu da partida); sem ele, só o ícone (canto do menu)
export const botaoTela = (cls = '', rotulo = false) => {
  const m = modoTela();
  if (m !== 'api' && m !== 'ios') return '';
  const on = m === 'api' && emTela(), nome = esc(t(on ? 'tc.off' : 'tc.on'));
  return `<button class="bt tela-cheia${rotulo ? ' rotulo' : ''} ${esc(cls)}" type="button" data-a="tela" data-k="tela"${rotulo ? '' : ` aria-label="${nome}"`}${m === 'api' ? ` aria-pressed="${on}"` : ''}>${rotulo ? `<span>${nome}</span>` : ''}</button>`;
};
// atualiza todos os botões de tela cheia da página (main.js chama a cada fullscreenchange)
export const sincronizarTela = () => document.querySelectorAll('[data-a="tela"][aria-pressed]').forEach(b => {
  const on = emTela();
  b.setAttribute('aria-pressed', on);
  if (b.classList.contains('rotulo')) b.firstChild.textContent = t(on ? 'tc.off' : 'tc.on');
  else b.setAttribute('aria-label', t(on ? 'tc.off' : 'tc.on'));
});
// sempre devolve false: o chamador não precisa redesenhar (o balão sumiria)
export const agirTela = botao => {
  const m = modoTela();
  if (m === 'api') {
    const d = document, r = emTela() ? (d.exitFullscreen ?? d.webkitExitFullscreen) : (d.documentElement.requestFullscreen ?? d.documentElement.webkitRequestFullscreen);
    try { Promise.resolve(r?.call(emTela() ? d : d.documentElement)).catch(() => {}); } catch { /* sem permissão: segue sem tela cheia */ }
  } else if (m === 'ios' && botao) {
    const velho = botao.nextElementSibling?.matches('.dica-tela') ? botao.nextElementSibling : null;
    if (velho) return velho.remove(), false;
    botao.insertAdjacentHTML('afterend', `<p class="dica-tela" role="status">${esc(t('tc.ios'))}</p>`);
    const p = botao.nextElementSibling, fim = () => { p.remove(); document.removeEventListener('click', fim); };
    setTimeout(() => { if (p.isConnected) document.addEventListener('click', fim); }, 0);
    setTimeout(fim, 6000);
  }
  return false;
};

// Instalar o jogo: o navegador avisa quando oferece (beforeinstallprompt); main.js guarda o evento aqui.
let oferta = null;
export const guardarInstalacao = e => { oferta = e; };
export const podeInstalar = () => !!oferta && modoTela() !== 'app';
export const instalar = () => { const e = oferta; oferta = null; e?.prompt().catch(() => {}); };
