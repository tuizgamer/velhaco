// Menu DEV: só no `pnpm dev`, no build de teste e nas prévias do Cloudflare (vite.config.js). Nunca na main.
import { DECK_IDS } from './content/decks.js';
import { SPECIALS } from './engine/index.js';
import { grantCard, grantDeck } from './meta/colecao.js';
import { colecao, guardarColecao, guardarBanco, gravar, ler } from './meta/perfil.js';

const CHAVE = 'velhaco.dev.carimbo', d = document.createElement('details');
d.className = 'dev';
d.innerHTML = '<summary>DEV</summary><button type="button" data-dev="carimbo"></button><button type="button" data-dev="tudo">Liberar tudo e T$500</button>';
const b = d.querySelector('[data-dev="carimbo"]');
const pintar = () => {
  const tem = ler(CHAVE) !== '0';
  document.documentElement.classList.toggle('sem-carimbo', !tem);
  b.textContent = `Carimbo: ${tem ? 'sim' : 'não'}`;
  b.setAttribute('aria-pressed', tem);
};
b.addEventListener('click', () => { gravar(CHAVE, ler(CHAVE) === '0' ? '1' : '0'); pintar(); });
d.querySelector('[data-dev="tudo"]').addEventListener('click', () => { // baralhos, Ladeira, Feira sem fim, especiais e mapa
  let c = DECK_IDS.reduce(grantDeck, colecao());
  for (const id of SPECIALS) c = grantCard(c, id, 3);
  guardarColecao({ ...c, nw: Math.max(1, c.nw) });
  guardarBanco(500);
  gravar('velhaco.played', '1');
  location.reload();
});
pintar();
document.body.append(d);
