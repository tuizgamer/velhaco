// Menu DEV: só no `pnpm dev`, no build de teste e nas prévias do Cloudflare (vite.config.js). Nunca na main.
const CHAVE = 'velhaco.dev.carimbo';
let tem = true;
try { tem = localStorage.getItem(CHAVE) !== '0'; } catch { /* armazenamento bloqueado */ }

const b = document.createElement('button');
b.type = 'button';
b.className = 'dev';
const pintar = () => {
  document.documentElement.classList.toggle('sem-carimbo', !tem);
  b.textContent = `DEV carimbo: ${tem ? 'sim' : 'não'}`;
  b.setAttribute('aria-pressed', tem);
};
b.addEventListener('click', () => {
  tem = !tem;
  try { localStorage.setItem(CHAVE, tem ? '1' : '0'); } catch { /* vale só até recarregar */ }
  pintar();
});
pintar();
document.body.append(b);
