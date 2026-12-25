import './estilo/fontes.css';
import './estilo/base.css';
import './estilo/pecas.css';
import './estilo/baralhos.css';
import './estilo/tela.css';
import './estilo/partida.css';
import './estilo/armazem.css';
import './estilo/escolha.css';
import './estilo/caderno.css';
import './estilo/mesa.css';
import './estilo/fim.css';
import './estilo/campo.css';
import './estilo/maos.css';
import './estilo/menu.css';
import './estilo/feira.css';
import './estilo/mapa-rua.css';
import './estilo/cavalete.css';
import './estilo/folha-rua.css'; // depois de ui.css
import './estilo/parede.css';
import './estilo/regras.css';
import './estilo/tutorial.css';
import './estilo/titulo.css';
import './estilo/evento.css';
import './estilo/campo-giz.css';
import './estilo/campo-pe.css';
import './estilo/campo-pc.css';
import './estilo/rua.css';
import './estilo/campo-risca.css';
import './estilo/campo-velhas.css';
import './estilo/campo-loja.css';
import './estilo/barraca.css';
import './estilo/barraca-pc.css';
import './estilo/girar.css';
import { aplicarIdioma, escolherIdioma } from './i18n.js';
import { quadroVersao } from './pecas/quadros.js';
import './estilo/abertura.css';
import './estilo/desafios.css'; // depois de parede.css e abertura.css
import './estilo/loja.css'; // Armazém e Mesa de montagem: depois de parede.css, opcoes.css e escolha.css
import './estilo/opcoes.css';
import './estilo/recompensa.css';
import './estilo/corte.css'; // depois de recompensa.css e campo-*.css
import './estilo/ver-baralho.css';
import './estilo/perto.css';
import './estilo/tablet.css'; // por último
import { fecharPartidaAntiga, ler } from './meta/perfil.js';
import { acordar, snd } from './som/efeitos.js';
import { syncMusic } from './som/musica.js';
import { aplicarMov, guardarInstalacao, manterAcesa, modoTela, sincronizarTela, travarEmPe } from './telas/base.js';
import { aplicarTempos } from './telas/tempos.js';
import { criarRota } from './telas/rota.js';
import { montar as partida } from './telas/partida.js';
import { montar as mascate } from './telas/mascate.js';
import { montar as fim } from './telas/fim.js';
import { montar as menu } from './telas/menu.js';
import { montar as baralhos } from './telas/baralhos.js';
import { montar as desafios } from './telas/desafios.js';
import { montar as opcoes } from './telas/opcoes.js';
import { montar as progresso } from './telas/progresso.js';
import { montar as sobre } from './telas/sobre.js';
import { montar as mapa } from './telas/mapa.js';
import { montar as evento } from './telas/evento.js';
import { montar as armazem } from './telas/armazem.js';
import { montar as mesa } from './telas/mesa.js';
import { montar as recompensa } from './telas/recompensa.js';
import { montar as caderno } from './telas/caderno.js';
import { montar as ajuda } from './telas/ajuda.js';
import { montar as abertura } from './telas/abertura.js';
import { montar as titulo } from './telas/titulo.js';
import { montarGirar } from './girar.js';

montarGirar();
if (modoTela() === 'app') travarEmPe(); // o manifest não trava, para o tablet instalado poder deitar
aplicarTempos();
aplicarMov();
let salvo = null;
try { salvo = localStorage.getItem('velhaco.lang'); } catch { /* armazenamento bloqueado */ }
aplicarIdioma(escolherIdioma(salvo, navigator.languages?.length ? navigator.languages : [navigator.language]));
// música: a da partida, silêncio no fim, a calma no Mascate/mesa/recompensa e o forró da feira nos menus, no mapa e nos eventos
let tela;
const tocar = () => syncMusic(tela === 'partida' ? 'play' : tela === 'fim' ? null : ['mascate', 'mesa', 'recompensa'].includes(tela) ? 'shop' : 'feira');
for (const ev of ['click', 'keydown']) {
  addEventListener(ev, acordar, true); // antes da tela, para o primeiro toque já ter som
  addEventListener(ev, tocar);
}
document.addEventListener('visibilitychange', tocar);
document.addEventListener('visibilitychange', () => manterAcesa());
for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, sincronizarTela);
// partida salva de outra versão das regras: antes de o menu ler o Banco, os Tostões dela entram e uma folha avisa
function avisarVersao() {
  const p = fecharPartidaAntiga();
  if (!p) return;
  const d = Object.assign(document.createElement('dialog'), { className: 'folha-rua extrato aviso', innerHTML: quadroVersao(p.coins) });
  d.setAttribute('aria-labelledby', 't-versao');
  d.addEventListener('click', e => { if (e.target.closest('button')) { snd('sel'); d.close(); } });
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  d.querySelector('button').focus();
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); guardarInstalacao(e); });
addEventListener('appinstalled', () => guardarInstalacao(null));
const ir = criarRota({ partida, mascate, fim, menu, baralhos, desafios, opcoes, progresso, sobre, mapa, evento, armazem, mesa, recompensa, caderno, ajuda, abertura, titulo, final: (el, p, ir) => abertura(el, { ...p, final: true }, ir) }, document.getElementById('tela'), nome => { tela = nome; tocar(); manterAcesa(nome); if (nome === 'menu') avisarVersao(); });
const q = Object.fromEntries(new URLSearchParams(location.search));
if (q.semente || q.velha || q.baralho) ir('partida', q); // partida de teste, que não conta no progresso
else {
  let visto = false;
  try { visto = sessionStorage.getItem('velhaco.titulo') === '1'; } catch { /* armazenamento bloqueado */ }
  ir(!visto ? 'titulo' : ler('velhaco.abertura') === '1' ? 'menu' : 'abertura');
}
if (import.meta.env.DEV || import.meta.env.VITE_DEV_MENU === '1') import('./dev.js').then(d => d.atalhos(ir));
