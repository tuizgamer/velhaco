import { describe, expect, it } from 'vitest';
import { setLang } from '../src/i18n.js';
import { comSimbolos } from '../src/pecas/simbolos.js';

const marca = s => comSimbolos(s).replace(/<span class="simbn"><i class="simb (bola|xis)" aria-hidden="true"><\/i>([^<]*)<\/span>/g, '[$1 $2]');

describe('símbolos de Bola e Xis nos textos', () => {
  it('põe o símbolo antes da palavra, sem tocar nas tags nem no artigo "Os" do português', () => {
    setLang('pt');
    expect(marca('Os <b>pontos</b> são <b data-x="Xis">Bolas × Xis</b>, 1 Bola')).toBe('Os <b>pontos</b> são <b data-x="Xis">[bola Bolas] × [xis Xis]</b>, 1 [bola Bola]');
    setLang('en');
    expect(marca('11 Os × 3 Xs, +1 X')).toBe('11 [bola Os] × 3 [xis Xs], +1 [xis X]');
    setLang('es');
    expect(marca('24 Bolas × 3 Equis')).toBe('24 [bola Bolas] × 3 [xis Equis]');
    setLang('pt');
  });
});
