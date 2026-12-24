// Quadros da partida: pausa (☰), regras (?) e extrato da fase em folha de papel (folha-rua.css); a confirmação segue no pergaminho (ui.css, .ui-folha). Só devolvem HTML.
import { shapeName } from '../engine/index.js';
import { FINISHES, RARITY, modById } from '../content/mods.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { FORMAS, ALINHAMENTO, mini } from './formas.js';
import { comSimbolos } from './simbolos.js';
import { botaoPerg, botaoTinta, etiquetaLig, linhaAcao, placa, troca } from './ui.js';

// enfeite de tinta: '' = arabesco (acima do título), 'fino' = divisória com flores, 'trac' = fio fino (a arte está em ui.css, .arabesco)
const arabesco = (cls = '') => `<i class="arabesco ${cls}" aria-hidden="true"></i>`;
// "Limpar: tira uma carta" → nome em negrito e o resto
const nomeEfeito = s => { const [n, ...r] = s.split(': '); return r.length ? `<b>${esc(n)}:</b> ${esc(r.join(': '))}` : esc(s); };

// Pausa: folha de papel (folha-rua.css). o: { fase, dicas, mus, sfx, rapido, tela (HTML do botão de tela cheia ou ''), mapa, treino }. O CONTINUAR fica fora do miolo que rola
export const quadroPausa = o => `<div class="papel"><header class="fr-topo"><h2 id="t-pausa">${esc(t('pa.titulo'))}</h2><p>${esc(o.fase)}</p></header><div class="fr-corpo">`
  + `<div class="fr-ajustes">${troca({ icone: 'ic-dicas', nome: t('pa.dicas'), on: o.dicas, a: 'dicas' })}${troca({ icone: 'ic-musica', nome: t('cfg.mus'), on: o.mus, a: 'mus' })}${troca({ icone: 'ic-som', nome: t('cfg.sfx'), on: o.sfx, a: 'sfx' })}${troca({ icone: 'ic-rapido', nome: t('pa.rapido'), on: o.rapido, a: 'rapido' })}</div>`
  + `<div class="fr-acoes">${linhaAcao(t('pa.regras'), 'ic-livro', { a: 'regras' })}${o.tela}${linhaAcao(t(o.treino ? 'aria.menu' : 'pa.sair'), 'ic-porta', { a: 'menu' })}${o.mapa ? linhaAcao(t('mp.hud'), 'ic-pergaminho', { a: 'mapa' }) : ''}${o.treino ? linhaAcao(t('pa.pular'), 'tinta-pular', { a: 'formar' }) : ''}</div></div></div>`
  + botaoTinta(t('pa.cont'), { a: 'fechar' });

// Regras na mesma folha da Pausa. eq: bônus do "=" no baralho em uso (10, ou 15 no Numerólogo); orbita: o baralho tem o Alinhamento; contraste: falso com menos de 3 Famílias (Monocromo), onde ele é impossível. O ENTENDI fica fora do miolo que rola
export const quadroRegras = ({ eq, orbita, contraste = true }) => `<div class="papel regras-q"><header class="fr-topo"><h2 id="t-regras">${esc(t('rg.titulo'))}</h2></header><div class="rg-corpo">`
  + `<section class="rg-ligs"><h3>${esc(t('rg.s1'))}</h3>${etiquetaLig('+', t('rg.fam'), t('rg.fam.d'))}${etiquetaLig('×', t('rg.tipo'), t('rg.tipo.d'))}${etiquetaLig('=', t('rg.val'), t('rg.val.d', { n: eq }))}</section>`
  + `<section class="rg-formas"><h3>${esc(t('rg.s2'))}</h3>${(orbita ? [...FORMAS, ALINHAMENTO] : FORMAS).filter(([k]) => contraste || k !== 'Contraste').map(([k, c]) => `<div class="ui-forma">${mini(k, c)}<p><b>${esc(shapeName(k))}</b> <span>${esc(t('rg.f.' + (k.startsWith('Linha') ? 'line' : k)))}</span></p></div>`).join('')}</section>`
  + `<section class="rg-acoes"><h3>${esc(t('rg.s3'))}</h3><ul>${[['tinta-limpar', 'cp.d.clear'], ['tinta-pular', 'cp.d.skip'], ['tinta-trocar', 'rg.a.desc']].map(([ic, k]) => `<li><i class="ui-ic ${ic}" aria-hidden="true"></i><span>${nomeEfeito(t(k))}</span></li>`).join('')}</ul></section></div></div>`
  + botaoTinta(t('rg.ok'), { a: 'fechar-r' });

// Extrato da fase: folha estreita, como nota de feira (não é dialog: a partida mostra por cima do jogo escurecido).
// o: { pulo (texto das fases puladas ou ''), pontos, meta, forma ({ nome, pts } ou null), parcelas ([[nome, valor]]), total, cta }
export const quadroExtrato = o => `<div class="fasefim"><section class="folha-rua extrato" aria-labelledby="t-extrato"><div class="papel"><header class="fr-topo"><h2 id="t-extrato">${esc(t('ex.titulo'))}</h2>`
  + `<p class="ui-carimbo" data-cabe>${esc(t('ex.carimbo'))}</p></header>`
  + `${o.pulo ? `<p class="ex-pulo">${esc(o.pulo)}</p>` : ''}<p class="ex-linha">${esc(t('ex.pontos', { score: o.pontos, meta: o.meta }))}</p>${o.forma ? `<p class="ex-linha">${esc(t('ex.forma', { forma: o.forma.nome, pts: o.forma.pts }))}</p>` : ''}`
  + `${o.parcelas.length ? `<ul class="ex-par">${o.parcelas.map(([n, v]) => `<li><span>${esc(n)}</span><i></i><b>+T$${esc(v)}</b></li>`).join('')}</ul>` : ''}`
  + `<p class="ex-tot"><span>${esc(t('ex.total'))}</span><b><i class="ex-moeda" aria-hidden="true"></i>+<span class="ex-ts">T$</span>${esc(o.total)}</b></p></div>${botaoTinta(o.cta, { a: 'prox' })}</section></div>`;

// a partida salva é de outra versão das regras (main.js mostra ao chegar no menu). coins = T$ que foram para o Banco (0 = nenhum)
export const quadroVersao = coins => `<div class="papel versao-q"><header class="fr-topo"><h2 id="t-versao">${esc(t('av.t'))}</h2></header><p>${esc(t('av.d'))}</p>${coins ? `<p><b>${esc(t('av.ts', { n: coins }))}</b></p>` : ''}</div>${botaoTinta(t('deck.ok'), { a: 'fechar' })}`;

// confirmação de uma ação sem volta (ex.: apagar a partida salva): o fundo escurece a tela e a folha pergunta. `nao` é o botão seguro (data-a="nao"), `sim` a placa de couro (data-a="sim")
export const quadroConfirma = ({ titulo, texto, sim, nao }) => `<div class="conf-fundo"><section class="ui-folha confirma" role="alertdialog" aria-modal="true" aria-labelledby="t-conf" aria-describedby="d-conf"><div class="papel">${arabesco()}<h2 class="ui-titulo" id="t-conf">${esc(titulo)}</h2>${arabesco('fino')}`
  + `<p class="conf-d" id="d-conf">${esc(texto)}</p>${botaoPerg(nao, 'ic-voltar', { a: 'nao' })}</div>${placa(sim, '', { a: 'sim' })}</section></div>`;

// balão de pergaminho da Trapaça equipada (abre logo abaixo da tampinha na partida): m = { id, fin } de run.mods
export const balaoTampa = m => {
  const d = modById(m.id), fin = m.fin && m.fin !== 'base' ? FINISHES[m.fin] : null;
  return `<div class="balao" id="balao-tamp" role="group" aria-label="${esc(d.name)}"><p class="bl-n"><b>${esc(d.name)}</b> <span class="bl-r">&bull; ${esc(RARITY[d.rarity].name)}</span></p>`
    + `<p class="bl-d">${comSimbolos(esc(d.desc))}</p>${fin ? `<p class="bl-d"><b>&#10022; ${esc(fin.name)}:</b> ${comSimbolos(esc(fin.desc))}</p>` : ''}</div>`;
};
