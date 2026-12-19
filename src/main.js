import './estilo/base.css';
import './estilo/pecas.css';
import './estilo/baralhos.css';
import './estilo/tela.css';
import './estilo/partida.css';
import './estilo/mascate.css';
import { setLang } from './i18n.js';
import { criarRota } from './telas/rota.js';
import { montar as partida } from './telas/partida.js';
import { montar as mascate } from './telas/mascate.js';
import { montar as fim } from './telas/fim.js';

const IDIOMAS = ['pt', 'en', 'es'];
function idioma() {
  let v = null;
  try { v = localStorage.getItem('velhaco.lang'); } catch { /* armazenamento bloqueado */ }
  if (IDIOMAS.includes(v)) return v;
  const n = (navigator.language || '').slice(0, 2).toLowerCase();
  return IDIOMAS.includes(n) ? n : 'en';
}

const lang = idioma();
setLang(lang);
document.documentElement.lang = lang;
const ir = criarRota({ partida, mascate, fim }, document.getElementById('tela'));
ir('partida', Object.fromEntries(new URLSearchParams(location.search)));
if (import.meta.env.DEV || import.meta.env.VITE_DEV_MENU === '1') import('./dev.js');
