// O que toda tela usa: desenhar sem perder o foco nem a rolagem, ouvir os cliques, soltar tudo ao sair, tela cheia e os quadros de Pausa e Regras.
import { DECKS } from '../content/decks.js';
import { apply } from '../engine/index.js';
import { gravar, guardarPartida, ler } from '../meta/perfil.js';
import { setVol, snd, sound, toggleMute, vol } from '../som/efeitos.js';
import { music, setMusicVol } from '../som/musica.js';
import { t } from '../i18n.js';
import { tempo } from './tempos.js';
import { esc } from '../pecas/esc.js';
import { tampa } from '../pecas/ui.js';
import { quadroPausa, quadroRegras } from '../pecas/quadros.js';
export const ondeVai = run => ({ play: 'partida', shop: 'mascate', map: 'mapa', event: 'evento', lost: 'fim', victory: 'fim' })[run.phase];
// depois de uma parada: com uma só fase possível, entra nela direto; o mapa só aparece quando há o que escolher (PRD §15.7)
export function seguirCaminho(run, ir) {
  if (run.phase === 'map' && run.map.step === 'phase' && run.map.phases[run.blind + 1].length === 1) apply(run, { t: 'go', no: 0 });
  guardarPartida(run);
  ir(ondeVai(run), { run });
}
// o que a parada deu (run.map.res), em texto
export const ganhou = x => (x.k === 'coins' ? t('mp.r.coins', { n: x.n }) : x.k === 'lv' ? t('mp.r.lv', { shape: t('molde.' + x.m), n: x.n }) : x.k === 'card' ? t('mp.r.card', { card: t('card.' + x.e) }) : t('mp.r.disc', { n: x.n > 0 ? '+' + x.n : x.n }));
// o dicionário repete o nome no começo da regra ("<b>Inicial</b>: 4 Famílias…"); onde o nome já está em cima, só a regra
export const semNome = s => { const r = s.replace(/^<b>[^<]*<\/b>:?\s*/, ''); return r.charAt(0).toUpperCase() + r.slice(1); };
export const dizer = s => { document.getElementById('aviso').textContent = s; };

// janela do Ver de perto (html: quadroPerto). Fecha no botão, no Esc e ao tocar no fundo; o showModal devolve o foco a quem abriu
export function verDePerto(html) {
  const d = Object.assign(document.createElement('dialog'), { className: 'perto', innerHTML: html });
  d.setAttribute('aria-labelledby', 't-perto');
  d.addEventListener('click', e => {
    const x = e.target, barra = x.matches('.vp-grade') && e.offsetX >= x.clientWidth; // a barra de rolagem não é fundo
    if (x.closest('button') || !(barra || x.closest('.carta, .verso, h2'))) { snd('sel'); d.close(); }
  });
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  d.querySelector('button').focus();
}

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
    const n = sound.n, r = agir(b.dataset);
    if (sound.n === n) snd('sel'); // a ação (ou a tela que ela abriu) já tocou o próprio som: o toque comum não soa por cima
    if (r !== false && vivo) desenhar(); // `ir` já soltou esta tela
  };
  el.addEventListener('click', clique);
  desenhar();
  dizer(el.querySelector('h1')?.textContent ?? '');
  return { desenhar, soltar: () => { vivo = false; el.removeEventListener('click', clique); } };
}

// o aparelho pede menos movimento (o menu DEV pode ignorar o pedido, para testar)
export const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('com-mov');

// Animação das Opções vale mais que o pedido do aparelho; sem escolha, ninguém força (o menu DEV decide no site de teste)
export function aplicarMov() {
  const a = ler('velhaco.anim');
  if (a !== null) document.documentElement.classList.toggle('com-mov', a === '1' || a === '2');
}
export const animRapida = () => (ler('velhaco.anim') === null ? semMovimento() : leVeloz() < 1);

// Tela acesa nas telas em que se joga olhando; o navegador solta a trava sozinho quando a página se esconde (main.js chama de novo)
const ACESAS = ['partida', 'mascate', 'mapa', 'evento'];
let telaAtual = '', trava = null, pedindo = false;
export const podeAcesa = () => 'wakeLock' in navigator && matchMedia('(pointer: coarse)').matches;
const querAcesa = () => podeAcesa() && ler('velhaco.acesa') !== '0' && ACESAS.includes(telaAtual) && !document.hidden;
const soltarTrava = t => { t?.release().catch(() => {}); };
export function manterAcesa(nome = telaAtual) {
  telaAtual = nome;
  if (!querAcesa()) { soltarTrava(trava); trava = null; return; }
  if (pedindo || (trava && !trava.released)) return;
  pedindo = true;
  navigator.wakeLock.request('screen').then(t => {
    pedindo = false;
    if (querAcesa()) trava = t; else soltarTrava(t); // saiu da partida antes de o pedido voltar
  }, () => { pedindo = false; });
}

// Telas fora da partida na parede de folhetos (Opções, Meu progresso, Sobre o jogo)
// `extra` é HTML pronto no topo, à direita do título (o saldo do Armazém)
export const folhaParede = (titulo, cls, corpo, extra = '') => `<section class="tela parede opx${esc(cls)}"><div class="topo">${tampa('voltar', { a: 'voltar' }, t('back'))}<h1 data-cabe>${esc(titulo)}</h1>${extra}</div><i class="chama" aria-hidden="true"></i><i class="corda"></i><div class="fopx folha-pend"><i class="prende"></i><i class="prende"></i><div class="rola" data-rola>${corpo}</div></div></section>`;
// a letra começa no tamanho do CSS e encolhe (junto com tudo, que é medido nela) até a folha caber; no piso, a folha rola
function caber(el) {
  const f = el.querySelector('.opx .fopx'), r = f?.querySelector('.rola');
  if (!r) return;
  f.style.removeProperty('--e');
  const css = getComputedStyle(f), min = parseFloat(css.getPropertyValue('--min'));
  for (let e = parseFloat(css.fontSize); r.scrollHeight > r.clientHeight && e > min;) f.style.setProperty('--e', (e = Math.max(min, e - .5)) + 'px');
}
export function ligarParede(el, html, agir, depois) {
  const medir = () => caber(el);
  const L = ligar(el, html, agir, x => { depois?.(x); caber(x); });
  addEventListener('resize', medir);
  document.fonts.ready.then(medir);
  return { desenhar: L.desenhar, soltar: () => { removeEventListener('resize', medir); L.soltar(); } };
}

// Troca de tela com a imagem escurecendo: espera a animação de saída, escurece, chama `trocar` e clareia. Toque ou tecla no meio pula para o fim.
// Vale também com movimento reduzido: só muda a luz, nada anda.
export function esmaecer(trocar, { espera = 0, dura }) {
  const tela = document.getElementById('tela'), veu = document.createElement('div');
  veu.className = 'veu';
  document.body.append(veu);
  tela.inert = true; // a tela que sai não recebe mais nada
  const escurece = veu.animate({ opacity: [0, 1] }, { delay: espera, duration: dura, fill: 'both' });
  const pular = e => { e.preventDefault(); e.stopPropagation(); if (!e.repeat) escurece.finish(); };
  veu.addEventListener('click', pular);
  addEventListener('keydown', pular, true);
  escurece.onfinish = () => {
    removeEventListener('keydown', pular, true);
    veu.style.pointerEvents = 'none';
    tela.inert = false;
    trocar();
    veu.animate({ opacity: [1, 0] }, { duration: tempo('clarear'), fill: 'both' }).onfinish = () => veu.remove();
  };
}

// Tela cheia: instalado o app já abre assim ('app'); no navegador vale a Fullscreen API ('api'); no iPhone/iPad só a dica de instalar ('ios').
export const modoTela = () => {
  // a Fullscreen API também liga (display-mode: fullscreen): só conta como app instalado se não foi ela
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone || (matchMedia('(display-mode: fullscreen)').matches && !emTela())) return 'app';
  if (document.fullscreenEnabled || document.webkitFullscreenEnabled) return 'api';
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) return 'ios';
  return null;
};
// celular só em pé; tablet (menor lado com 600 px ou mais) e computador giram à vontade. A trava só vale em tela cheia ou no app instalado
export const travarEmPe = async () => {
  if (!matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) >= 600) return;
  try { await screen.orientation?.lock?.('portrait'); } catch { /* sem permissão: o aviso de girar.js cobre o jogo */ }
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
export const sincronizarTela = () => {
  if (emTela()) document.querySelectorAll('dialog[open]').forEach(reerguer);
  document.querySelectorAll('[data-a="tela"][aria-pressed], [data-a="tela"][role="switch"]').forEach(b => {
    const on = emTela();
    if (b.getAttribute('role') === 'switch') return b.setAttribute('aria-checked', on); // interruptor das Opções: o nome não muda
    b.setAttribute('aria-pressed', on);
    if (b.classList.contains('rotulo')) b.firstChild.textContent = t(on ? 'tc.off' : 'tc.on');
    else b.setAttribute('aria-label', t(on ? 'tc.off' : 'tc.on'));
  });
};
// a tela cheia põe a página inteira por cima da folha que já estava aberta (Pausa, Regras): fechar e abrir de novo a devolve ao topo. O 'close' não chega a quem ouve
function reerguer(d) {
  const foco = d.contains(document.activeElement) ? document.activeElement : null;
  d.addEventListener('close', e => e.stopImmediatePropagation(), { once: true, capture: true });
  d.close();
  d.showModal();
  foco?.focus();
}
// sempre devolve false: o chamador não precisa redesenhar (o balão sumiria)
export const agirTela = botao => {
  const m = modoTela();
  if (m === 'api') {
    const d = document, entra = !emTela(), r = entra ? (d.documentElement.requestFullscreen ?? d.documentElement.webkitRequestFullscreen) : (d.exitFullscreen ?? d.webkitExitFullscreen);
    try {
      Promise.resolve(r?.call(entra ? d.documentElement : d)).then(() => { if (entra) return travarEmPe(); }).catch(() => {});
    } catch { /* sem permissão: segue sem tela cheia */ }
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

// Quadros de Pausa (☰) e Regras (?), dentro e fora da partida (a partida e o Mascate usam os mesmos): cada tela dá os dois <dialog> e o que muda de uma para outra (`info`).
// escala das animações: 1 normal, 0,5 e 0 = rápidas (opção Animações rápidas)
export const leVeloz = () => ({ 1: 1, 2: 0.5, 0: 0 })[ler('velhaco.anim')] ?? 1;
export const comMov = () => leVeloz() === 1 && !semMovimento(); // enfeites fora da partida: só na velocidade normal
export const lerDicas = () => ler('velhaco.dicas') === '1'; // Ajuda de campo: onde a carta cabe, sinais e pontos nas casas vazias; desligada até o jogador ligar na Pausa

// interruptores de Música e Efeitos: desligar zera o volume e guarda o último, ligar volta a ele (padrões do jogo: 5 e 10)
const SOM = { mus: { set: setMusicVol, get: () => music.vol, ult: 5 }, sfx: { set: v => setVol('sfx', v), get: () => vol.sfx, ult: 10 }, voz: { set: v => setVol('voz', v), get: () => vol.voz, ult: 10 } };
function trocarSom(k) {
  const a = SOM[k], junto = k === 'sfx' ? [a, SOM.voz] : [a]; // Efeitos leva a voz do Pitaco junto; o ajuste separado fica nas Opções
  if (!sound.muted && a.get() > 0) return junto.forEach(x => { x.ult = x.get(); x.set(0); });
  if (sound.muted) toggleMute(); // ligar um tira o mudo geral
  junto.forEach(x => x.set(x.get() || x.ult));
}

// info(): { fase, mapa, treino } só do que muda de tela para tela
// mudou(k): depois de 'dicas' ou 'rapido' (a tela relê o que guarda); aoFechar(): os dois quadros fecharam (a tela devolve o foco)
export function criarPausa({ dlg, dlgR, run, ir, info, mudou = () => {}, aoFechar = () => {} }) {
  let voltaPausa = false; // as regras vieram da pausa
  function pintar() { // refaz o quadro e devolve o foco ao mesmo controle
    const k = dlg.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    dlg.innerHTML = quadroPausa({ ...info(), passiva: run.passiva, dicas: lerDicas(), mus: !sound.muted && music.vol > 0, sfx: !sound.muted && vol.sfx > 0, rapido: animRapida(), tela: botaoTela('', true) });
    if (k) dlg.querySelector(`[data-k="${k}"]`)?.focus();
  }
  const abrir = () => { pintar(); dlg.showModal(); };
  const regras = () => { dlgR.innerHTML = quadroRegras({ ...DECKS[run.deckId].rules, contraste: DECKS[run.deckId].comp.cols.length > 2 }); dlgR.showModal(); };
  const fechou = () => queueMicrotask(() => { if (!dlg.open && !dlgR.open) aoFechar(); });
  dlg.addEventListener('close', fechou);
  dlgR.addEventListener('close', () => { if (voltaPausa) { voltaPausa = false; abrir(); } else fechou(); });
  // true se o botão é de um dos quadros (a tela não precisa tratar)
  function agir(b) {
    const a = b.dataset.a;
    if (a === 'fechar') dlg.close();
    else if (a === 'fechar-r') dlgR.close();
    else if (a === 'tela') agirTela(b);
    else if (a === 'regras') { voltaPausa = true; dlg.close(); regras(); }
    else if (a === 'dicas') { gravar('velhaco.dicas', lerDicas() ? '0' : '1'); pintar(); mudou('dicas'); }
    else if (a === 'mus' || a === 'sfx') { trocarSom(a); pintar(); }
    else if (a === 'rapido') { gravar('velhaco.anim', animRapida() ? '1' : '2'); aplicarMov(); pintar(); mudou('rapido'); }
    else return false;
    return true;
  }
  return { abrir, regras, agir, aberto: () => dlg.open || dlgR.open };
}
