// As tomadas do trailer: cada uma é uma partida real, retomada pela semente e pelas jogadas de partidas.json, e jogada com o mouse.
// node ferramentas/trailer/tomadas.mjs <pasta> [celular] [nomes...]   (sem nomes = todas; 8 navegadores por vez)
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ENGINE_VERSION } from '../../src/engine/index.js';
import { filmar, montarSite, servir } from './camera.mjs';

const P = JSON.parse(readFileSync(new URL('partidas.json', import.meta.url), 'utf8'));
const salva = (s, k) => ({ 'velhaco.partida': { v: ENGINE_VERSION, seed: s, opts: P[s].opts, actions: P[s].actions.slice(0, k), ms: 0, coins: 0 } });
const tem = (C, sel) => C.page.evaluate(q => !!document.querySelector(q), sel);
const ate = async (C, sel, max = 6000) => { for (let t = 0; !(await tem(C, sel)); t += 50) { if (t > max) throw new Error('não apareceu ' + sel); await C.espera(50); } };
const quieto = async C => { while (await tem(C, '.partida.anim')) await C.espera(34); };
// Continuar, no menu, e a tela da partida aparecendo do escuro
const entrar = async (C, sel = '.partida') => { await C.tocar('[data-a="cont"]', 100); await ate(C, sel); };
async function jogar(C, a, { vai = 330, pensa = 90, solta = 60 } = {}) {
  await C.tocar(`.mao [data-h="${a.h}"]`, vai);
  await C.espera(pensa);
  if (a.wc) { await C.tocar(`[data-w="${a.wc}"]`, vai * 0.7); await C.espera(pensa); }
  await C.mover(`.tabuleiro [data-i="${a.i}"]`, vai);
  C.marca('bate' + a.i);
  await C.clica();
  await C.espera(solta);
}
// retoma antes da jogada k, joga n jogadas e segura `fica` ms depois da última
const lance = (s, k, n = 1, { fica = 1700, ritmo, chega = false, fim } = {}) => ({
  guarda: salva(s, k),
  async cena(C) {
    await entrar(C);
    if (!chega) { await C.espera(2600); await C.mover([1010, 800], 200); }
    await C.gravar();
    if (chega) await C.espera(chega);
    for (let i = 0; i < n; i++) { if (i) await quieto(C); await jogar(C, P[s].actions[k + i], ritmo); }
    C.marca('ultima');
    await C.espera(fica);
    if (fim) await fim(C);
  },
});
const rapido = { vai: 230, pensa: 40, solta: 40 }, calmo = { vai: 520, pensa: 180, solta: 260 };
const evento = (s, k, o) => ({ guarda: salva(s, k), async cena(C) { await entrar(C, '.evento'); await C.espera(600); await C.mover([1300, 900], 100); await C.gravar(); await C.espera(350); await C.tocar(`.evento [data-o="${o}"]`, 420); await C.espera(1100); } });
const velhas = v => ({ 'velhaco.bosses': v });
const col = x => ({ 'velhaco.col': { v: 1, cards: { ouro: 3, vidro: 3, pedra: 2, 'ouro+': 1 }, decks: { inicial: { slots: ['ouro', 'vidro', 'pedra'] }, mono: { slots: [] }, num: { slots: [] }, caos: { slots: [] } }, sel: 'inicial', backs: { own: [], eq: '' }, nw: 3, lad: {}, ...x } });

export const TOMADAS = {
  titulo: { titulo: true, async cena(C) { await C.mover([1240, 1000], 60); await C.gravar(); await C.espera(1500); C.marca('grito'); await C.clica(); await C.espera(1500); } },
  menu: { async cena(C) { await C.mover([1500, 900], 60); await C.gravar(); for (const a of ['caderno', 'armazem']) await C.mover(`[data-a="${a}"]`, 450); await C.tocar('[data-a="baralhos"]', 450); await C.espera(1900); } },
  baralhos: { guarda: { ...col({}), ...velhas(['gelo', 'reta', 'ladra']) }, async cena(C) { await C.tocar('[data-a="baralhos"]', 60); await ate(C, '.baralhos'); await C.espera(700); await C.gravar(); for (const d of ['mono', 'num', 'caos']) { await C.tocar(C.cel ? '.baralhos .prox' : `[data-id="${d}"]`, 300); C.marca(d); await C.espera(420); } await C.espera(300); } },
  abre: lance('TR100', 0, 3, { ritmo: calmo, fica: 2900 }),
  te: lance('TR4669', 3, 2, { ritmo: rapido }),
  quadrado: lance('TR5104', 3, 2, { ritmo: rapido }),
  ze: lance('TR2524', 10, 2, { ritmo: rapido }),
  contraste: lance('TR2696', 11, 1, { ritmo: rapido }),
  cascata: lance('TR3356', 69, 2, { ritmo: rapido, fica: 4200 }),
  mono: lance('TR671', 46, 1, { ritmo: rapido, fica: 2200 }),
  caos: lance('TR4246', 11, 2, { ritmo: rapido }),
  grande: lance('TR1237', 28, 3, { ritmo: rapido, fica: 2600 }),
  mapa: { guarda: salva('TR25', 29), async cena(C) { await C.tocar('[data-a="cont"]', 100); await ate(C, '.mapa'); await C.gravar(); await C.espera(1500); await C.tocar('.parada[data-no="0"]', 420); await C.espera(260); await C.tocar('.mapa [data-a="ok"]', 380); await C.espera(1500); } },
  mascate: { guarda: salva('TR29', 25), async cena(C) { await entrar(C, '.mascate'); await C.espera(700); await C.mover([1250, 560], 100); await C.gravar(); await C.espera(300); for (const o of [1, 0]) { await C.tocar(`.oferta[data-o="${o}"]`, 420); await C.espera(480); } await C.mover('.ms-acao', 420); C.marca('compra'); await C.clica(); await C.espera(1500); } },
  troca: evento('TR109', 36, 1), ourives: evento('TR76', 25, 0), afiador: evento('TR133', 47, 1), banco: evento('TR16', 16, 2),
  gelo: lance('TR4265', 32, 2, { ritmo: rapido }),
  reta: lance('TR1049', 68, 2, { ritmo: rapido }),
  eclipse: lance('TR932', 56, 2, { ritmo: rapido }),
  ladra: lance('TR4884', 36, 2, { ritmo: rapido }),
  desbotada: lance('TR981', 26, 2, { ritmo: rapido }),
  pressa: lance('TR3556', 31, 2, { ritmo: rapido, fica: 3000, fim: async C => { if (!(await tem(C, '.fim'))) await ate(C, '.fim'); C.marca('fim'); await C.espera(2600); } }),
  chegada: { ...lance('TR354', 0, 1, { chega: 3600, fica: 500 }) },
  risca: lance('TR354', 42, 2, { ritmo: rapido, fica: 2600 }),
  derrota: { guarda: salva('TR20', P.TR20.actions.length - 1), async cena(C) { await entrar(C); await C.espera(2600); await C.gravar(); await jogar(C, P.TR20.actions.at(-1)); await ate(C, '.fim'); C.marca('fim'); await C.espera(3800); } },
  caderno: { guarda: { ...velhas(['gelo', 'reta', 'eclipse', 'pressa', 'ladra']), 'velhaco.letras': 'gelo,reta,eclipse,pressa' }, async cena(C) { await C.mover([1700, 1000], 60); await C.tocar('[data-a="caderno"]', 60); await C.gravar(); await C.espera(2600); } },
  desafios: { guarda: velhas(['gelo']), async cena(C) { await C.tocar('[data-a="desafios"]', 60); await C.espera(400); await C.gravar(); for (let i = 0; i < 3; i++) { await C.tocar('.desafios .prox', 260); C.marca('v' + i); await C.espera(480); } } },
  recompensa: { guarda: { ...velhas(['gelo', 'ladra']), ...col({ pend: { boss: 'ladra', seed: 'TR4884' } }) }, async cena(C) { await C.tocar('[data-a="recompensa"]', 60); await C.gravar(); await C.espera(1300); await C.tocar('.recompensa [role="radio"]:nth-child(2)', 380); await C.espera(400); await C.tocar('.recompensa [data-a="levar"]', 380); await C.espera(1200); } },
};

if (process.argv[1]?.endsWith('tomadas.mjs')) {
  const cel = process.argv[3] === 'celular', pedidas = process.argv.slice(cel ? 4 : 3), pasta = resolve(process.argv[2]), site = pasta + '/site', nomes = pedidas.length ? pedidas : Object.keys(TOMADAS), porta = 4190;
  await montarSite(site);
  await servir(site, porta);
  const fila = [...nomes], falhas = [];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let n; (n = fila.shift());) try { console.log(n, await filmar(n, TOMADAS[n], { site, saida: pasta + (cel ? '/tomadas-celular' : '/tomadas'), url: `http://localhost:${porta}/`, cel }), 'quadros'); } catch (e) { falhas.push(n); console.log('FALHOU', n, e.message.split('\n')[0]); }
  }));
  process.exit(falhas.length ? 1 : 0);
}
