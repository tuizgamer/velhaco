import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { TEMPOS } from '../src/telas/tempos.js';

const ler = pasta => readdirSync(pasta, { recursive: true }).filter(f => /\.(js|css)$/.test(f)).map(f => [f, readFileSync(`${pasta}/${f}`, 'utf8')]);

// toda animação tira o tempo da tabela, para o menu DEV conseguir mudar
describe('tempos das animações', () => {
  it('no CSS, `animation` usa var(--t-id) de um id que existe', () => {
    for (const [f, css] of ler('src/estilo')) for (const [, v] of css.matchAll(/animation(?:-duration)?:\s*([^;}]+)/g)) {
      if (v.startsWith('none')) continue;
      const id = v.match(/var\(--t-([a-z]+)\)/)?.[1];
      expect(TEMPOS, `${f}: ${v}`).toHaveProperty(String(id));
    }
  });
  it('no JS, `duration` e `delay` nunca são números soltos', () => {
    for (const [f, js] of ler('src/telas')) expect(js.match(/\b(duration|delay|espera|dura): *\d*[1-9]\d*/g), f).toBeNull();
  });
});
