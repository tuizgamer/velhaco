// Menu de desenvolvedor: só carrega com import.meta.env.DEV ou no build de teste (VITE_DEV_MENU=1). Toda partida mexida aqui vira run.dev = true
// (nunca pode ir para o ranking). Mexe direto no estado em memória, sem passar pelo apply.
import * as R from '../content/rules.js';
import { MODS } from '../content/mods.js';
import { apply, openShop, targetOf } from '../engine/index.js';

const CSS = `@media(max-width:899px){body{padding-top:26px}}
#dv-b{position:fixed;top:2px;right:2px;z-index:60;font:9px 'Press Start 2P',monospace;padding:4px 6px;background:#181425;color:#feae34;border:2px solid #feae34;cursor:pointer}
#dv-p{position:fixed;top:26px;right:2px;z-index:60;width:230px;max-height:calc(100dvh - 32px);overflow:auto;background:#181425;border:2px solid #feae34;padding:6px;font:11px ui-monospace,monospace;color:#ead4aa}
#dv-p button,#dv-p select,#dv-p input{font:inherit;background:#262b44;color:#ead4aa;border:2px solid #3a4466;padding:3px 5px;margin:2px 2px 2px 0;max-width:100%}
#dv-p button{cursor:pointer}#dv-p input{width:90px}#dv-p hr{border:0;border-top:1px solid #3a4466;margin:4px 0}`;

export default function initDev({ getRun, render, save, shop, showEnd, newGame }) {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.append(st);
  const p = document.createElement('div');
  p.id = 'dv-p';
  p.hidden = true;
  const opt = (a, f) => a.map(f).join('');
  p.innerHTML = `<button data-a="coin">+T$50</button><button data-a="win">Ganhar fase</button><button data-a="shop">Mascate</button><button data-a="mv">+5 jogadas</button><button data-a="dc">+5 descartes</button><button data-a="clr">Limpar tabuleiro</button><hr>
Fase <select id="dv-ph">${opt(R.TARGETS, (_, i) => `<option>${i + 1}</option>`)}</select><button data-a="ph">Ir</button><hr>
<select id="dv-c">${opt(R.COLORS, c => `<option>${c}</option>`)}</select><select id="dv-s">${opt(R.SYMBOLS, s => `<option value="${s}">${R.SYMBOL_GLYPH[s]}</option>`)}</select><select id="dv-n">${opt([...Array(10).keys()], n => `<option>${n}</option>`)}</select><button data-a="card">Dar carta</button><br>
<select id="dv-a">${opt(Object.keys(R.ACTION_CARDS), a => `<option>${a}</option>`)}</select><button data-a="act">Dar ação</button><button data-a="ouro">Dourada</button><button data-a="vidro">Vidro</button><button data-a="pedra">Pedra</button><button data-a="lv">+Molde</button><hr>
<select id="dv-m">${opt(MODS, m => `<option value="${m.id}">${m.name}</option>`)}</select><button data-a="mod">Dar mod</button><hr>
<input id="dv-sd" placeholder="seed"><button data-a="seed">Nova</button>`;
  const b = document.createElement('button');
  b.id = 'dv-b';
  b.textContent = 'DEV';
  b.onclick = () => (p.hidden = !p.hidden);
  document.body.append(b, p);

  const v = id => p.querySelector('#dv-' + id).value;
  const A = {
    coin: r => (r.coins += 50),
    mv: r => (r.moves += 5),
    dc: r => (r.disc += 5),
    clr: r => r.board.fill(null),
    win(r) {
      if (r.phase !== 'play') return;
      r.score = r.target;
      r.placed ||= 1; // o fim de jogada exige ter jogado; assim o fluxo normal de vitória roda
      apply(r, { t: 'end' });
      document.getElementById('ov').hidden = true;
      showEnd();
    },
    shop(r) {
      r.gain = 0;
      r.gains = { base: 0, moves: 0, interest: 0 };
      openShop(r);
      shop();
    },
    ph(r) {
      const n = +v('ph') - 1;
      r.pboss = null; r.hard = false;
      Object.assign(r, {
        blind: n, target: targetOf(r, n), score: n ? targetOf(r, n - 1) : 0, phase: 'play', placed: 0,
        moves: R.MOVES + (r.mods.some(m => m.id === 'mv') ? 2 : 0), disc: R.DISCARDS + (r.mods.some(m => m.id === 'dc') ? 2 : 0),
      });
      document.getElementById('ov').hidden = true;
    },
    card: r => r.hand.push({ c: v('c'), s: v('s'), n: +v('n') }),
    act: r => r.hand.push({ c: v('a') === 'wild' || v('a') === 'clear' ? 'W' : v('c'), a: v('a') }),
    ouro: r => r.hand.push({ c: v('c'), s: v('s'), n: +v('n'), e: 'ouro' }),
    vidro: r => r.hand.push({ c: v('c'), s: v('s'), n: +v('n'), e: 'vidro' }),
    pedra: r => r.hand.push({ a: 'pedra' }),
    lv: r => R.MOLDES.forEach(k => r.lv[k]++),
    mod: r => r.mods.some(m => m.id === v('m')) || r.mods.push({ id: v('m'), paid: 0, fin: 'base' }),
  };
  p.onclick = e => {
    const a = e.target.dataset.a;
    if (!a) return;
    if (a === 'seed') {
      if (!v('sd').trim()) return;
      newGame(v('sd').trim());
    } else A[a](getRun());
    getRun().dev = true;
    save();
    render();
  };
}
