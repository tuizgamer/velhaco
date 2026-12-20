// Menu DEV: só no `pnpm dev`, no build de teste e nas prévias do Cloudflare (vite.config.js). Nunca na main.
import { DECK_IDS } from './content/decks.js';
import { SPECIALS } from './engine/index.js';
import { grantCard, grantDeck } from './meta/colecao.js';
import { acordar, falar, VOZES } from './som/efeitos.js';
import { colecao, guardarColecao, guardarBanco, gravar, ler } from './meta/perfil.js';

// opção → [texto, classe no <html> quando desligada, valor sem escolha guardada]; o carimbo nasce desligado (19/12/2026)
const OPCOES = { carimbo: ['Carimbo', 'sem-carimbo', '0'], ajuda: ['Ajuda de campo', 'sem-ajuda', '1'], maos: ['Mãos da Velha', 'sem-maos', '1'] };
const chave = k => 'velhaco.dev.' + k, d = document.createElement('details');
d.className = 'dev';
d.innerHTML = `<summary>DEV</summary>${Object.keys(OPCOES).map(k => `<button type="button" data-dev="${k}"></button>`).join('')}<div class="vozes" role="group" aria-label="Voz da gralha">${VOZES.map((v, k) => `<button type="button" data-voz="${k}" title="${v.nome}">${k + 1}</button>`).join('')}</div><button type="button" data-dev="tudo">Liberar tudo e T$500</button>`;
for (const [k, [nome, classe, pad]] of Object.entries(OPCOES)) {
  const b = d.querySelector(`[data-dev="${k}"]`);
  const pintar = () => {
    const tem = (ler(chave(k)) ?? pad) !== '0';
    document.documentElement.classList.toggle(classe, !tem);
    b.textContent = `${nome}: ${tem ? 'sim' : 'não'}`;
    b.setAttribute('aria-pressed', tem);
  };
  b.addEventListener('click', () => { gravar(chave(k), (ler(chave(k)) ?? pad) === '0' ? '1' : '0'); pintar(); });
  pintar();
}
d.querySelectorAll('[data-voz]').forEach(b => b.addEventListener('click', () => { acordar(); falar('Olá, freguês, o que vai ser hoje?', 0.05, +b.dataset.voz); })); // para ouvir e escolher
d.querySelector('[data-dev="tudo"]').addEventListener('click', () => { // baralhos, Ladeira, Feira sem fim, especiais e mapa
  let c = DECK_IDS.reduce(grantDeck, colecao());
  for (const id of SPECIALS) c = grantCard(c, id, 3);
  guardarColecao({ ...c, nw: Math.max(1, c.nw) });
  guardarBanco(500);
  gravar('velhaco.played', '1');
  location.reload();
});
document.body.append(d);
