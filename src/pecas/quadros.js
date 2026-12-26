// Quadros da partida: pausa (☰), regras (?), extrato da fase e avisos em folha de papel (folha-rua.css). Só devolvem HTML.
import { shapeName } from '../engine/index.js';
import { FINISHES, RARITY, modById } from '../content/mods.js';
import { MOLDES, MOLDE_BONUS } from '../content/rules.js';
import { PASSIVAS } from '../content/passivas.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { carta, nomeCarta, nomeCor } from './carta.js';
import { FORMAS, ALINHAMENTO, mini } from './formas.js';
import { comSimbolos } from './simbolos.js';
import { botaoTinta, etiquetaLig, linhaAcao, troca } from './ui.js';
import { verso } from './amostra.js';

// "Limpar: tira uma carta" → nome em negrito e o resto
const nomeEfeito = s => { const [n, ...r] = s.split(': '); return r.length ? `<b>${esc(n)}:</b> ${esc(r.join(': '))}` : esc(s); };

// Pausa: folha de papel (folha-rua.css). o: { fase, dicas, mus, sfx, rapido, tela (HTML do botão de tela cheia ou ''), mapa, treino, passiva (id ou null) }. O CONTINUAR fica fora do miolo que rola
export const quadroPausa = o => `<div class="papel"><header class="fr-topo"><h2 id="t-pausa">${esc(t('pa.titulo'))}</h2><p>${esc(o.fase)}</p>${o.passiva ? `<p class="fr-pas"><b>${esc(t(`pas.${o.passiva}.n`))}:</b> ${esc(t(`pas.${o.passiva}.d`, PASSIVAS[o.passiva]))}</p>` : ''}</header><div class="fr-corpo">`
  + `<div class="fr-ajustes">${troca({ icone: 'ic-dicas', nome: t('pa.dicas'), on: o.dicas, a: 'dicas' })}${troca({ icone: 'ic-musica', nome: t('cfg.mus'), on: o.mus, a: 'mus' })}${troca({ icone: 'ic-som', nome: t('cfg.sfx'), on: o.sfx, a: 'sfx' })}${troca({ icone: 'ic-rapido', nome: t('pa.rapido'), on: o.rapido, a: 'rapido' })}</div>`
  + `<div class="fr-acoes">${linhaAcao(t('pa.regras'), 'ic-livro', { a: 'regras' })}${o.tela}${linhaAcao(t(o.treino ? 'aria.menu' : 'pa.sair'), 'ic-porta', { a: 'menu' })}${o.mapa ? linhaAcao(t('mp.hud'), 'ic-pergaminho', { a: 'mapa' }) : ''}${o.treino ? linhaAcao(t('pa.pular'), 'tinta-pular', { a: 'formar' }) : ''}</div></div></div>`
  + botaoTinta(t('pa.cont'), { a: 'fechar' });

// Regras na mesma folha da Pausa. eq: bônus do "=" no baralho em uso (10, ou 15 no Numerólogo); orbita, cadeia e vela: o baralho tem o Alinhamento, a Cadeia alimentar ou a Vela acesa; contraste: falso com menos de 3 Famílias (Monocromo), onde ele é impossível. O ENTENDI fica fora do miolo que rola
export const quadroRegras = ({ eq, orbita, cadeia, vela, contraste = true }) => `<div class="papel regras-q"><header class="fr-topo"><h2 id="t-regras">${esc(t('rg.titulo'))}</h2></header><div class="rg-corpo">`
  + `<section class="rg-ligs"><h3>${esc(t('rg.s1'))}</h3>${etiquetaLig('+', t('rg.fam'), t('rg.fam.d'))}${etiquetaLig('×', t('rg.tipo'), t('rg.tipo.d'))}${etiquetaLig('=', t('rg.val'), t('rg.val.d', { n: eq }))}</section>`
  + `<section class="rg-formas"><h3>${esc(t('rg.s2'))}</h3>${(orbita ? [...FORMAS, ALINHAMENTO] : FORMAS).filter(([k]) => contraste || k !== 'Contraste').map(([k, c]) => `<div class="ui-forma">${mini(k, c)}<p><b>${esc(shapeName(k))}</b> <span>${esc(t('rg.f.' + (k.startsWith('Linha') ? 'line' : k)))}</span></p></div>`).join('')}${[cadeia && 'rg.cadeia', vela && 'rg.vela'].filter(Boolean).map(k => `<p class="rg-cadeia"><b>${esc(t(k))}</b> ${comSimbolos(esc(t(k + '.d')))}</p>`).join('')}</section>`
  + `<section class="rg-acoes"><h3>${esc(t('rg.s3'))}</h3><ul>${[['tinta-limpar', 'cp.d.clear'], ['tinta-pular', 'cp.d.skip'], ['tinta-trocar', 'rg.a.desc']].map(([ic, k]) => `<li><i class="ui-ic ${ic}" aria-hidden="true"></i><span>${nomeEfeito(t(k))}</span></li>`).join('')}</ul></section></div></div>`
  + botaoTinta(t('rg.ok'), { a: 'fechar-r' });

// Ver o baralho (ver-baralho.css). cartas: cartasDaPartida(run), já ordenada. As duas abas são o mesmo HTML (mesmas posições):
// data-aba decide o que se apaga e o que se lê. --t (cartas por linha) entra pela tela, por setProperty
export function quadroBaralho(cartas) {
  const max = cartas.length, n = cartas.filter(x => x.monte).length;
  const grupos = [...new Set(cartas.filter(x => !x.c.a).map(x => x.c.c))].map(f => [nomeCor(f), cartas.filter(x => !x.c.a && x.c.c === f), f]);
  const acoes = cartas.filter(x => x.c.a);
  if (acoes.length) grupos.push([t('vb.acoes'), acoes]);
  const aba = (k, on) => `<button type="button" role="tab" id="vb-${k}" aria-controls="vb-painel" aria-selected="${on}" tabindex="${on ? 0 : -1}" data-a="vb-aba" data-aba="${k}">${esc(t('vb.' + k))}</button>`;
  const linha = (cls, nome, l, qtd) => `<div class="vb-nome ${cls}"><h3>${esc(t('vb.linha.aria', { name: nome, n: qtd }))}</h3><p class="sr">${esc(l.map(x => nomeCarta(x.c)).join('; '))}</p></div>`;
  return `<div class="papel vb" data-aba="tudo"><header class="fr-topo"><h2 id="t-baralho">${esc(t('vb.titulo'))}</h2></header>`
    + `<div class="vb-abas" role="tablist" aria-labelledby="t-baralho">${aba('tudo', true)}${aba('monte', false)}</div>`
    + `<div class="vb-painel" role="tabpanel" id="vb-painel" aria-labelledby="vb-tudo" tabindex="0"><p class="vb-tudo">${esc(t('vb.tudo.n', { n: max }))}</p>`
    + `<p class="vb-monte">${esc(t('vb.monte.n', { n, max }))} <small>${esc(t('vb.volta'))}</small></p>`
    + grupos.map(([nome, l, f]) => {
      const falta = l.filter(x => x.monte);
      return `<section class="vb-f">${f ? `<i class="fam f${esc(f)}" aria-hidden="true"></i>` : ''}${linha('vb-tudo', nome, l, l.length)}${linha('vb-monte', nome, falta, `${falta.length}/${l.length}`)}`
        + `<div class="vb-leque" data-n="${l.length}"${f ? '' : ' data-acoes'} aria-hidden="true">${l.map(x => `<i${x.monte ? '' : ' class="fora"'}>${carta(x.c)}</i>`).join('')}</div></section>`;
    }).join('')
    + `</div></div>${botaoTinta(t('vb.ok'), { a: 'fechar-b' })}`;
}

// Ver de perto (perto.css): com `cartas` (todasDe), a grade do baralho `id`; sem elas, o verso `id` grande
export const quadroPerto = ({ id, nome, cartas }) => `<h2 id="t-perto">${esc(nome)}</h2>`
  + (cartas ? `<p class="vp-n">${esc(t('vp.n', { n: cartas.length }))}</p><div class="vp-grade d-${esc(id)}" tabindex="0" role="list" aria-labelledby="t-perto">${cartas.map(c => `<span role="listitem" aria-label="${esc(nomeCarta(c, id))}"><span aria-hidden="true">${carta(c)}</span></span>`).join('')}</div>`
    : `<div class="vp-verso">${verso(id)}</div>`)
  + botaoTinta(t('vb.ok'), { a: 'fechar' }, true);

// Extrato da fase: folha estreita, como nota de feira (não é dialog: a partida mostra por cima do jogo escurecido).
// o: { pulo (texto das fases puladas ou ''), pontos, meta, forma ({ nome, pts } ou null), parcelas ([[nome, valor]]), total, cta }
export const quadroExtrato = o => `<div class="fasefim"><section class="folha-rua extrato" aria-labelledby="t-extrato"><div class="papel"><header class="fr-topo"><h2 id="t-extrato">${esc(t('ex.titulo'))}</h2>`
  + `<p class="ui-carimbo" data-cabe>${esc(t('ex.carimbo'))}</p></header>`
  + `${o.pulo ? `<p class="ex-pulo">${esc(o.pulo)}</p>` : ''}<p class="ex-linha">${esc(t('ex.pontos', { score: o.pontos, meta: o.meta }))}</p>${o.forma ? `<p class="ex-linha">${esc(t('ex.forma', { forma: o.forma.nome, pts: o.forma.pts }))}</p>` : ''}`
  + `${o.parcelas.length ? `<ul class="ex-par">${o.parcelas.map(([n, v]) => `<li><span>${esc(n)}</span><i></i><b>+T$${esc(v)}</b></li>`).join('')}</ul>` : ''}`
  + `<p class="ex-tot"><span>${esc(t('ex.total'))}</span><b><i class="ex-moeda" aria-hidden="true"></i>+<span class="ex-ts">T$</span>${esc(o.total)}</b></p></div>${botaoTinta(o.cta, { a: 'prox' })}</section></div>`;

// a partida salva é de outra versão das regras (main.js mostra ao chegar no menu). coins = T$ que foram para o Banco (0 = nenhum)
export const quadroVersao = coins => `<div class="papel aviso-q"><header class="fr-topo"><h2 id="t-versao">${esc(t('av.t'))}</h2></header><p>${esc(t('av.d'))}</p>${coins ? `<p><b>${esc(t('av.ts', { n: coins }))}</b></p>` : ''}</div>${botaoTinta(t('deck.ok'), { a: 'fechar' })}`;

// confirmação de uma ação sem volta (ex.: apagar a partida salva): o fundo escurece a tela e a folha pergunta. `nao` é o botão seguro (data-a="nao", contorno), `sim` age (data-a="sim", cheio)
export const quadroConfirma = ({ titulo, texto, sim, nao }) => `<div class="conf-fundo"><section class="folha-rua extrato aviso" role="alertdialog" aria-modal="true" aria-labelledby="t-conf" aria-describedby="d-conf"><div class="papel aviso-q"><header class="fr-topo"><h2 id="t-conf">${esc(titulo)}</h2></header>`
  + `<p id="d-conf">${esc(texto)}</p></div><div class="aviso-pe">${botaoTinta(nao, { a: 'nao' }, true)}${botaoTinta(sim, { a: 'sim' })}</div></section></div>`;

// balão de pergaminho da Trapaça equipada (abre logo abaixo da tampinha na partida): m = { id, fin } de run.mods
export const balaoTampa = m => {
  const d = modById(m.id), fin = m.fin && m.fin !== 'base' ? FINISHES[m.fin] : null;
  return `<div class="balao" id="balao-tamp" role="group" aria-label="${esc(d.name)}"><p class="bl-n"><b>${esc(d.name)}</b> <span class="bl-r">&bull; ${esc(RARITY[d.rarity].name)}</span></p>`
    + `<p class="bl-d">${comSimbolos(esc(d.desc))}</p>${fin ? `<p class="bl-d"><b>&#10022; ${esc(fin.name)}:</b> ${comSimbolos(esc(fin.desc))}</p>` : ''}</div>`;
};

// o mesmo balão para a tampinha azul: uma linha por Molde que já tem nível. lv = run.lv
export const linhasMoldes = lv => MOLDES.filter(k => lv[k]).map(k => t('molde.linha', { shape: t('molde.' + k), lv: lv[k], chips: MOLDE_BONUS[k][0] * lv[k], xis: MOLDE_BONUS[k][1] * lv[k] }));
export const balaoMoldes = lv => `<div class="balao lista" id="balao-tamp" role="group" aria-label="${esc(t('s.moldes'))}"><p class="bl-n"><b>${esc(t('s.moldes'))}</b></p>${linhasMoldes(lv).map(l => `<p class="bl-d">${comSimbolos(esc(l))}</p>`).join('')}</div>`;
