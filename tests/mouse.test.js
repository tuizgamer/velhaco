import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// No toque o :hover fica preso depois que o dedo sai: todo ele mora em @media (hover: hover)
test('nenhum destaque de mouse vale no toque', () => {
  const soltos = readdirSync('src/estilo').filter(f => f.endsWith('.css')).flatMap(f => {
    const css = readFileSync(`src/estilo/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const pilha = [], fora = [];
    for (const [, texto, sinal] of css.matchAll(/([^{};]*)([{};])/g)) {
      if (sinal === '{') { pilha.push(texto.trim()); if (/:hover\b/.test(texto) && !texto.includes('@media') && !pilha.some(p => p.includes('(hover: hover)'))) fora.push(`${f}: ${texto.trim()}`); }
      if (sinal === '}') pilha.pop();
    }
    return fora;
  });
  expect(soltos).toEqual([]);
});
