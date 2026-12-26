// Menu DEV: só no `pnpm dev`, no build de teste e nas prévias do Cloudflare (vite.config.js). Nunca na main.
import { TARGETS } from './content/rules.js';
import { DECK_IDS } from './content/decks.js';
import { ECO } from './content/economy.js';
import { PASSIVAS } from './content/passivas.js';
import { BOSSES, VELHAS } from './content/bosses.js';
import { SPECIALS, createRun, endTurn } from './engine/index.js';
import { grantCard, grantDeck, levarPresente } from './meta/colecao.js';
import { setPending } from './meta/armazem.js';
import { acordar, falar, SFX, snd, VOZES } from './som/efeitos.js';
import { TEMPOS, ajustarTempo, tempo } from './telas/tempos.js';
import { aplicarMov } from './telas/base.js';
import { colecao, guardarColecao, guardarBanco, gravar, guardarNumeros, ler, numeros, velhas } from './meta/perfil.js';

// opção → [texto, classe no <html> quando desligada (ou ligada, com o 4º valor), valor sem escolha guardada]; o carimbo nasce desligado (19/12/2026)
// anim: o site de teste mostra as animações mesmo com o Windows ou o celular pedindo menos movimento; nos testes automáticos nasce desligada
const OPCOES = { anim: ['Animações sempre', 'com-mov', navigator.webdriver ? '0' : '1', true], carimbo: ['Carimbo', 'sem-carimbo', '0'], maos: ['Mãos da Velha', 'sem-maos', '1'] };
// atalhos "ir para": nome da tela e, nas que pedem partida, uma partida de teste já no ponto (dev: não salva nem conta no progresso)
const fechada = (o, b = 0) => { const r = Object.assign(createRun('TESTE', o), { dev: true, blind: b }); r.score = r.target; endTurn(r, true); r.coins = 30; return r; };
const TELAS = {
  titulo: ['Título'], menu: ['Menu'], abertura: ['Abertura'], final: ['Final'],
  mapa: ['Mapa', () => fechada({ map: true })], mascate: ['Mascate', () => fechada({})],
  evento: ['Evento', () => Object.assign(fechada({ map: true }), { phase: 'event', ev: 'ourives' })],
  vitoria: ['Vitória', () => fechada({}, TARGETS.length - 1), 'fim'], derrota: ['Derrota', () => Object.assign(createRun('TESTE', {}), { dev: true, phase: 'lost' }), 'fim'],
  partida: ['Partida', null, 'partida', {}], risca: ['Dona Risca', null, 'partida', { velha: 'risca' }],
  treino: ['Tutorial', null, 'partida', { tutorial: true }],
};
export const atalhos = ir => d.querySelectorAll('[data-ir]').forEach(b => b.addEventListener('click', () => {
  const [, run, tela = b.dataset.ir, params = {}] = TELAS[b.dataset.ir];
  d.open = false;
  ir(tela, run ? { run: run() } : params);
}));
const chave = k => 'velhaco.dev.' + k, d = document.createElement('details');
d.className = 'dev';
d.innerHTML = `<summary>DEV</summary><details class="dev-t"><summary>Tempos das animações</summary>${Object.entries(TEMPOS).map(([id, [tela, nome]]) => `<label><span><b>${tela}</b> ${nome}</span><input type="number" min="0" max="20" step="0.05" data-t="${id}"></label>`).join('')}<button type="button" data-dev="copiar">Copiar os tempos</button><button type="button" data-dev="padrao">Voltar aos padrões</button></details><div class="dev-ir" role="group" aria-label="Ir para a tela">${Object.entries(TELAS).map(([k, [nome]]) => `<button type="button" data-ir="${k}">${nome}</button>`).join('')}</div>${Object.keys(OPCOES).map(k => `<button type="button" data-dev="${k}"></button>`).join('')}<div class="vozes" role="group" aria-label="Voz da gralha">${VOZES.map((v, k) => `<button type="button" data-voz="${k}" title="${v.nome}">${k + 1}</button>`).join('')}</div><div class="dev-ir" role="group" aria-label="Sons">${[...Object.keys(SFX), 'folha'].map(k => `<button type="button" data-sfx="${k}">${k}</button>`).join('')}</div><button type="button" data-dev="tudo">Liberar tudo e T$500</button><button type="button" data-dev="risca">Vencer Dona Risca</button><button type="button" data-dev="zero">Apagar tudo (1ª visita)</button>`;
for (const [k, [nome, classe, pad, liga = false]] of Object.entries(OPCOES)) {
  const b = d.querySelector(`[data-dev="${k}"]`);
  const pintar = () => {
    const tem = (ler(chave(k)) ?? pad) !== '0';
    document.documentElement.classList.toggle(classe, tem === liga);
    if (k === 'anim') aplicarMov(); // a escolha do jogador nas Opções vale mais
    b.textContent = `${nome}: ${tem ? 'sim' : 'não'}`;
    b.setAttribute('aria-pressed', tem);
  };
  b.addEventListener('click', () => { gravar(chave(k), (ler(chave(k)) ?? pad) === '0' ? '1' : '0'); pintar(); });
  pintar();
}
// Tempos, em segundos na tela e em ms guardados: valem na hora e ficam neste aparelho
const campos = [...d.querySelectorAll('[data-t]')];
const pintarTempo = i => { i.value = tempo(i.dataset.t) / 1000; i.classList.toggle('mudou', tempo(i.dataset.t) !== TEMPOS[i.dataset.t][2]); };
const guardarTempo = (i, ms) => { gravar(chave('t.' + i.dataset.t), ms === null ? null : String(ms)); ajustarTempo(i.dataset.t, ms); pintarTempo(i); };
const vale = ms => Number.isFinite(ms) && ms >= 0 && ms <= 20000;
for (const i of campos) {
  const g = ler(chave('t.' + i.dataset.t)), ms = Number(g);
  if (g !== null && vale(ms)) ajustarTempo(i.dataset.t, ms);
  pintarTempo(i);
  i.addEventListener('change', () => { const n = Math.round(i.valueAsNumber * 1000); guardarTempo(i, vale(n) ? n : null); }); // vazio ou inválido volta ao padrão
}
d.addEventListener('keydown', e => { if (e.target.matches('[data-t]')) e.stopPropagation(); }); // as teclas do campo não jogam a partida
d.querySelector('[data-dev="padrao"]').addEventListener('click', () => campos.forEach(i => guardarTempo(i, null)));
d.querySelector('[data-dev="copiar"]').addEventListener('click', async e => { // para colar na conversa
  const b = e.currentTarget, txt = campos.map(i => `${i.dataset.t}: ${tempo(i.dataset.t) / 1000}s${i.matches('.mudou') ? ' (mudou)' : ''}`).join('\n');
  try { await navigator.clipboard.writeText(txt); b.textContent = 'Copiado'; } catch { prompt('Copie os tempos:', txt); }
  setTimeout(() => { b.textContent = 'Copiar os tempos'; }, 1500);
});
d.querySelectorAll('[data-voz]').forEach(b => b.addEventListener('click', () => { acordar(); falar('Olá, freguês, o que vai ser hoje?', 0.05, +b.dataset.voz); })); // para ouvir e escolher
d.querySelectorAll('[data-sfx]').forEach(b => b.addEventListener('click', () => { acordar(); snd(b.dataset.sfx, b.dataset.sfx === 'folha' ? 1 : 0); }));
d.querySelector('[data-dev="tudo"]').addEventListener('click', () => { // baralhos, Ladeira, Feira sem fim, especiais, passivas e mapa
  let c = DECK_IDS.reduce(grantDeck, levarPresente(colecao()));
  for (const id of SPECIALS) c = grantCard(c, id, 3);
  guardarColecao({ ...c, nw: Math.max(1, c.nw), campos: [...Object.keys(ECO.FIELD_PRICE), 'fe'], ach: [...new Set([...c.ach, ...Object.values(PASSIVAS).map(p => p.ach)])] });
  guardarBanco(500);
  gravar('velhaco.played', '1');
  gravar('velhaco.bosses', JSON.stringify([...new Set([...BOSSES.map(b => b.id), ...velhas()])])); // sem perder Dona Risca, se já ganhou
  location.reload();
});
d.querySelector('[data-dev="risca"]').addEventListener('click', () => { // as 7 Velhas, os capítulos, as conquistas e os versos delas
  gravar('velhaco.bosses', JSON.stringify(VELHAS.map(b => b.id)));
  guardarNumeros({ ...numeros(), bosses: Object.fromEntries(VELHAS.map(b => [b.id, { a: 3, w: 3, h: 3, d: ['inicial', 'caos'] }])) });
  const c = colecao(), ach = [...new Set([...c.ach, 'velhas6', 'risca'])], own = [...new Set([...c.backs.own, 'luto', 'risco'])];
  guardarColecao(setPending({ ...c, ach, backs: { ...c.backs, own }, pend: null }, 'risca', Date.now())); // e a escolha do verso grátis
  location.reload();
});
d.querySelector('[data-dev="zero"]').addEventListener('click', () => { // as escolhas deste menu ficam
  if (!confirm('Apagar todo o progresso deste site de teste, neste aparelho?')) return;
  for (const k of Object.keys(localStorage)) if (k.startsWith('velhaco.') && !k.startsWith('velhaco.dev.')) localStorage.removeItem(k);
  sessionStorage.removeItem('velhaco.titulo');
  location.reload();
});
document.body.append(d);
