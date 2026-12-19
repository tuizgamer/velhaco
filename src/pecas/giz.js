// Números e sinais (+ × = ≠) escritos a giz, um desenho por caractere (src/arte/mesa/giz.webp). Quem usa já tem aria-label.
import { esc } from './esc.js';

const NOME = { '+': 'mais', '×': 'vezes', '=': 'igual', '≠': 'dif' };
// `mao` escolhe entre as 3 versões de cada sinal, para dois vizinhos não saírem iguais
export const giz = (texto, mao = 0) => [...String(texto)].map((c, k) => (/\d/.test(c) || NOME[c] ? `<i class="gz g-${NOME[c] ?? c} r${(mao + k) % 3}"></i>` : esc(c))).join('');
