import { describe, it, expect, afterEach } from 'vitest';
import { t, setLang, getLang, compilar, num, escolherIdioma } from '../src/i18n.js';
import { LANGS } from '../src/content/lang/index.js';

const CODIGOS = Object.keys(LANGS);
const pt = LANGS.pt.textos;

// percorre as partes: devolve as variáveis (inclusive as de dentro do plural) e os plurais encontrados
function analisar(partes, r = { vars: new Set(), plurais: [] }) {
  for (const p of partes) {
    if (typeof p === 'string' || p.hash) continue;
    r.vars.add(p.v);
    if (p.casos) { r.plurais.push(p); for (const c of Object.values(p.casos)) analisar(c, r); }
  }
  return r;
}
const vars = s => [...analisar(compilar(s)).vars].sort().join();
const tags = s => [...s.matchAll(/<[^>]*>|[<>]/g)].map(m => m[0]);
const espacos = (s, f) => s.length - s[f]().length;

afterEach(() => setLang('pt'));

describe.each(CODIGOS)('idioma %s', l => {
  const L = LANGS[l], textos = L.textos;
  it('registro completo', () => {
    expect(L.nome).toBeTruthy();
    expect(['ltr', 'rtl']).toContain(L.dir);
  });
  it('mesmas chaves, na mesma ordem, do pt', () => expect(Object.keys(textos)).toEqual(Object.keys(pt)));
  it('todo texto é string; vazio e espaço nas pontas só onde o pt tem', () => {
    for (const [k, v] of Object.entries(textos)) {
      expect(typeof v, `${l}:${k}`).toBe('string');
      expect(v === '', `${l}:${k} vazio`).toBe(pt[k] === '');
      expect(espacos(v, 'trimStart'), `${l}:${k} espaço no começo`).toBe(espacos(pt[k], 'trimStart'));
      expect(espacos(v, 'trimEnd'), `${l}:${k} espaço no fim`).toBe(espacos(pt[k], 'trimEnd'));
    }
  });
  it('toda mensagem compila e usa as mesmas variáveis do pt', () => {
    for (const [k, v] of Object.entries(textos)) expect(vars(v), `${l}:${k}`).toBe(vars(pt[k]));
  });
  it('todo plural tem other e as categorias que o idioma usa (inteiros de 0 a 1000)', () => {
    const pr = new Intl.PluralRules(l), exigidas = new Set();
    for (let n = 0; n <= 1000; n++) exigidas.add(pr.select(n));
    for (const [k, v] of Object.entries(textos))
      for (const p of analisar(compilar(v)).plurais) {
        expect(p.casos.other, `${l}:${k} sem other`).toBeDefined();
        for (const c of exigidas) expect(p.casos[c], `${l}:${k} sem ${c}`).toBeDefined();
      }
  });
  it('só <b> e </b>, balanceados', () => {
    for (const [k, v] of Object.entries(textos)) {
      let aberto = 0;
      for (const x of tags(v)) {
        expect(['<b>', '</b>'], `${l}:${k} ${x}`).toContain(x);
        aberto += x === '<b>' ? 1 : -1;
        expect(aberto, `${l}:${k}`).toBeGreaterThanOrEqual(0);
      }
      expect(aberto, `${l}:${k}`).toBe(0);
    }
  });
  it('plural em 0, 1 e 2 sai sem sobra de sintaxe', () => {
    setLang(l);
    for (const n of [0, 1, 2]) {
      const s = t('pile.aria', { n });
      expect(s).toContain(String(n));
      expect(s).not.toMatch(/[{}#]/);
    }
  });
  it('número com milhar segue o idioma', () => {
    setLang(l);
    expect(num(1234567)).toBe(new Intl.NumberFormat(l).format(1234567));
    expect(t('shop.wallet', { n: 1234567 })).toContain(new Intl.NumberFormat(l).format(1234567));
  });
});

describe('plural e número nos idiomas de hoje', () => {
  const casos = { pt: ['Baralho: 0 cartas restantes', 'Baralho: 1 carta restante', 'Baralho: 2 cartas restantes'], en: ['Deck: 0 cards left', 'Deck: 1 card left', 'Deck: 2 cards left'], es: ['Mazo: 0 cartas restantes', 'Mazo: 1 carta restante', 'Mazo: 2 cartas restantes'] };
  for (const [l, esperado] of Object.entries(casos))
    it(`${l}: 0, 1 e 2`, () => { setLang(l); expect([0, 1, 2].map(n => t('pile.aria', { n }))).toEqual(esperado); });
  it('milhar', () => {
    setLang('pt'); expect(t('shop.wallet', { n: 12345 })).toBe('Você tem 12.345 Tostões');
    setLang('en'); expect(t('shop.wallet', { n: 12345 })).toBe('You have T$12,345');
  });
});

describe('motor de mensagens', () => {
  it('t cai para pt e depois para a chave; idioma padrão é pt', () => {
    expect(getLang()).toBe('pt');
    setLang('xx');
    expect(t('m.new')).toBe('NOVA PARTIDA');
    expect(t('nao.existe')).toBe('nao.existe');
    setLang('en');
    expect(t('m.bank', { n: 3 })).toBe('BANK: T$3');
  });
  it('variável que falta fica à vista', () => {
    setLang('en');
    expect(t('m.bank')).toBe('BANK: T${n}');
  });
  it('plural com chave aninhada', () => {
    LANGS.zz = { nome: 'Teste', dir: 'ltr', textos: { a: '{n, plural, one {# de {total}} other {# de {total}s}}' } };
    setLang('zz');
    expect(t('a', { n: 1, total: 'X' })).toBe('1 de X');
    expect(t('a', { n: 2, total: 'X' })).toBe('2 de Xs');
    delete LANGS.zz;
  });
  it('texto malformado cai para o texto cru, sem lançar', () => {
    const textos = { a: '{n, plural, one {# x}}', b: '{n', c: 'sobra }', d: '{n, select, a {b} other {c}}' };
    LANGS.zz = { nome: 'Teste', dir: 'ltr', textos };
    setLang('zz');
    for (const k of Object.keys(textos)) {
      expect(() => compilar(textos[k]), k).toThrow();
      expect(t(k, { n: 1 })).toBe(textos[k]);
    }
    delete LANGS.zz;
  });
  it('idioma fictício com plural de outra regra (russo: 1, 2 a 4, 5 ou mais)', () => {
    LANGS.ru = { nome: 'Русский', dir: 'ltr', textos: { c: '{n, plural, one {# карта} few {# карты} many {# карт} other {# карты}}' } };
    setLang('ru');
    expect([1, 2, 5, 21, 22, 25].map(n => t('c', { n }))).toEqual(['1 карта', '2 карты', '5 карт', '21 карта', '22 карты', '25 карт']);
    delete LANGS.ru;
  });
});

describe('escolha do idioma', () => {
  it('idioma salvo válido vence a lista do navegador', () => expect(escolherIdioma('es', ['en-US', 'pt-BR'])).toBe('es'));
  it('usa a lista do navegador, na ordem', () => {
    expect(escolherIdioma(null, ['fr-FR', 'es-AR', 'pt-BR'])).toBe('es');
    expect(escolherIdioma(null, ['xx', 'pt'])).toBe('pt');
  });
  it('pt-BR casa com pt, e o código exato vence', () => {
    expect(escolherIdioma(null, ['pt-BR'])).toBe('pt');
    LANGS['pt-BR'] = { nome: 'x', dir: 'ltr', textos: {} };
    expect(escolherIdioma(null, ['pt-BR', 'en'])).toBe('pt-BR');
    expect(escolherIdioma(null, ['PT-br'])).toBe('pt-BR');
    delete LANGS['pt-BR'];
  });
  it('desconhecido ou sem lista cai em en', () => {
    expect(escolherIdioma(null, ['zh-CN', 'ja'])).toBe('en');
    expect(escolherIdioma(null, [])).toBe('en');
    expect(escolherIdioma(undefined)).toBe('en');
  });
  it('valor salvo malicioso ou inválido é ignorado', () => {
    for (const v of ['__proto__', 'constructor', 'toString', 'xx', '', 42, {}, ['pt']]) expect(escolherIdioma(v, ['es']), String(v)).toBe('es');
  });
});
