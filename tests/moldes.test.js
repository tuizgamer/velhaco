// A tampinha dos Moldes na partida: some sem nível, soma os níveis e o balão mostra o ganho já multiplicado.
import { describe, expect, it } from 'vitest';
import { MOLDE_BONUS } from '../src/content/rules.js';
import { linhasMoldes } from '../src/pecas/quadros.js';
import { tampaMoldes } from '../src/pecas/tampinha.js';

const zero = { Linha: 0, T: 0, Quadrado: 0, Z: 0 };
describe('Moldes no campo', () => {
  it('sem nenhum nível, não aparece', () => expect([tampaMoldes(zero), linhasMoldes(zero)]).toEqual(['', []]));
  it('soma os níveis e lista só as formas compradas', () => {
    const lv = { ...zero, Linha: 2, Z: 1 }, [bolas, xis] = MOLDE_BONUS.Linha;
    expect(tampaMoldes(lv)).toContain('>3</b>');
    const l = linhasMoldes(lv);
    expect(l).toHaveLength(2);
    expect(l[0]).toContain(`+${bolas * 2} `);
    expect(l[0]).toContain(`+${xis * 2} `);
  });
});
