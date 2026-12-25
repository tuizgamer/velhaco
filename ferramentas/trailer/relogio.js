// Roda na página antes do jogo: troca o relógio do navegador por um que só anda quando a câmera manda (__passo), para nenhum quadro se perder.
(() => {
  let agora = 0, id = 0, s = 7;
  const fila = new Map(), quadros = new Map(), vistas = new WeakSet(), T0 = 1766600000000;
  performance.now = () => agora;
  Date.now = () => T0 + agora;
  Math.random = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  crypto.getRandomValues = a => a.map(() => Math.random() * 256);
  window.setTimeout = (f, ms = 0, ...a) => { fila.set(++id, { em: agora + Math.max(0, +ms || 0), f: () => f(...a) }); return id; };
  window.setInterval = (f, ms = 0, ...a) => { const d = Math.max(1, +ms || 1); fila.set(++id, { em: agora + d, cada: d, f: () => f(...a) }); return id; };
  window.clearTimeout = window.clearInterval = i => { fila.delete(i); };
  window.requestAnimationFrame = f => { quadros.set(++id, f); return id; };
  window.cancelAnimationFrame = i => { quadros.delete(i); };
  window.__sons = [];
  window.__toca = (...x) => window.__sons.push([agora, ...x]);
  const animar = dt => {
    for (const a of document.getAnimations()) {
      if (!vistas.has(a)) { if (a.playState === 'paused') continue; vistas.add(a); a.pause(); a.currentTime = 0; continue; }
      const t = (a.currentTime ?? 0) + dt;
      if (t >= a.effect.getComputedTiming().endTime) a.finish(); else a.currentTime = t;
    }
  };
  window.__passo = dt => {
    const fim = agora + dt;
    animar(dt);
    for (;;) {
      let k = null, m = null;
      for (const [i, x] of fila) if (x.em <= fim && (!m || x.em < m.em)) { m = x; k = i; }
      if (!m) break;
      agora = Math.max(agora, m.em);
      if (m.cada) m.em += m.cada; else fila.delete(k);
      m.f();
    }
    agora = fim;
    const q = [...quadros.values()];
    quadros.clear();
    for (const f of q) f(agora);
    animar(0);
  };
  window.__agora = () => agora;
})();
// o botão de tela cheia é do navegador, não do filme
document.addEventListener('DOMContentLoaded', () => { const s = new CSSStyleSheet(); s.replaceSync('.titulo .tela-cheia { display: none }'); document.adoptedStyleSheets = [s]; });
