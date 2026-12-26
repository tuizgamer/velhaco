import { describe, it, expect } from 'vitest';
import { createRun, apply, replay, findShapes, scoreShape, rulesOf, targetOf, hardTarget, SPECIALS } from '../src/engine/index.js';
import { DECKS, DECK_IDS } from '../src/content/decks.js';
import { ECO } from '../src/content/economy.js';
import * as R from '../src/content/rules.js';
import { t } from '../src/i18n.js';
import * as COL from '../src/meta/colecao.js';
import { canBuyDeck } from '../src/meta/armazem.js';

const C = (c, s, n, e) => (e ? { c, s, n, e } : { c, s, n });
const E = null;
const bottom = (a, b, c) => [E, E, E, E, E, E, a, b, c];
const sc = (B, rules = {}) => { const [sh] = findShapes(B, 3); return scoreShape(B, 3, sh, 0, [], rules); };
const all = r => [...r.deck, ...r.hand];
const mk = (deck, specials = []) => createRun('COL' + deck, { deck, specials });

describe('composição dos baralhos', () => {
  it('todos têm o mesmo tamanho (62 comuns) e o Inicial é o de hoje', () => {
    for (const id of DECK_IDS) expect(all(mk(id)).length, id).toBe(['fauna', 'espaco', 'fe'].includes(id) ? 54 : 62);
    expect(all(createRun('X')).length).toBe(63); // sem opts: presente inicial (5 especiais: 4 numeradas + Pedra)
    expect(createRun('X').deckId).toBe('inicial');
  });
  it('Monocromo só tem Famílias R e B (fora o Coringa/Limpar)', () => {
    const cs = new Set(all(mk('mono')).filter(c => c.c !== 'W').map(c => c.c));
    expect([...cs].sort()).toEqual(['B', 'R']);
  });
  it('Numerólogo não tem cartas de ação', () => {
    expect(all(mk('num')).filter(c => c.a).length).toBe(0);
  });
  it('Caos tem 6 Coringas e 6 Limpar e menos numeradas', () => {
    const d = all(mk('caos'));
    expect(d.filter(c => c.a === 'wild').length).toBe(6);
    expect(d.filter(c => c.a === 'clear').length).toBe(6);
    expect(d.filter(c => c.s).length).toBeLessThan(all(mk('inicial')).filter(c => c.s).length);
  });
  it('baralho desconhecido cai no Inicial', () => expect(createRun('Z', { deck: 'xx' }).deckId).toBe('inicial'));
});

describe('regras dos baralhos', () => {
  const R3 = () => bottom(C('R', 'a', 5), C('R', 'b', 2), C('R', 'c', 4));
  it('Monocromo: forma de uma Família só vale Xis 4 (Inicial 3)', () => {
    expect(sc(R3(), rulesOf(mk('inicial'))).mult).toBe(3);
    expect(sc(R3(), rulesOf(mk('mono'))).mult).toBe(4);
  });
  it('Numerólogo: laço de Valor +15 (Inicial +10)', () => {
    const B = bottom(C('R', 'a', 5), C('Y', 'b', 5), C('G', 'c', 5));
    expect(sc(B, rulesOf(mk('inicial'))).chips).toBe(5 + 10 + 10);
    expect(sc(B, rulesOf(mk('num'))).chips).toBe(5 + 15 + 15);
  });
  it('Caos: metas +15 % (inclusive a fase difícil)', () => {
    const ini = mk('inicial'), caos = mk('caos');
    expect(caos.target).toBe(Math.round(R.TARGETS[0] * 1.15));
    expect(targetOf(caos, 3)).toBe(Math.round(R.TARGETS[3] * 1.15));
    expect(targetOf(ini, 3)).toBe(R.TARGETS[3]);
    expect(hardTarget(3, 1.15)).toBeGreaterThan(hardTarget(3));
  });
});

describe('especiais nos espaços', () => {
  const cnt = (r, f) => all(r).filter(f).length;
  it('insere exatamente as pedidas (e nenhuma a mais)', () => {
    const r = mk('inicial', ['ouro', 'ouro', 'ouro+', 'vidro', 'vidro+', 'pedra']);
    expect(cnt(r, c => c.e === 'ouro')).toBe(2);
    expect(cnt(r, c => c.e === 'ouro+')).toBe(1);
    expect(cnt(r, c => c.e === 'vidro')).toBe(1);
    expect(cnt(r, c => c.e === 'vidro+')).toBe(1);
    expect(cnt(r, c => c.a === 'pedra')).toBe(1);
    expect(cnt(r, c => c.e && !c.s)).toBe(0);
    expect(all(r).length).toBe(62 + 1);
    expect(all(mk('inicial', [])).filter(c => c.e || c.a === 'pedra').length).toBe(0);
  });
  it('ignora ids inválidos e corta em SLOTS', () => {
    const r = mk('inicial', ['ouro', 'lixo', ...Array(9).fill('vidro')]);
    expect(r.specials.length).toBe(ECO.SLOTS);
    expect(r.specials).not.toContain('lixo');
  });
  it('quando o baralho recomeça, as mesmas especiais voltam', () => {
    const run = mk('mono', ['ouro', 'vidro+', 'pedra']);
    run.usadas = run.deck.splice(0); // monte vazio: a próxima compra embaralha as usadas
    apply(run, { t: 'discard', h: 0 });
    const d = [...run.deck, ...run.hand];
    expect(d.filter(c => c.e === 'ouro').length).toBe(1);
    expect(d.filter(c => c.e === 'vidro+').length).toBe(1);
    expect(d.filter(c => c.a === 'pedra').length).toBe(1);
  });
  it('Dourada+ rende T$2; Vidro+ também dá ×2', () => {
    const B = bottom(C('R', 'a', 5, 'ouro+'), C('R', 'b', 2, 'ouro'), C('R', 'c', 4));
    expect(sc(B).coins).toBe(3);
    const g = bottom(C('R', 'a', 5, 'vidro+'), C('R', 'b', 2), C('R', 'c', 4));
    expect(sc(g).mult).toBe(6);
    expect(sc(g, { broken: new Set([6]) }).mult).toBe(3);
  });
  it('Vidro+ quebra 1 em 8 (Vidro 1 em 4)', () => {
    const rate = e => {
      let broke = 0;
      for (let k = 0; k < 800; k++) {
        const r = createRun('G' + k);
        r.board = bottom(C('R', 'a', 5, e), C('R', 'b', 2), E);
        r.hand[0] = C('R', 'c', 4);
        const res = apply(r, { t: 'place', h: 0, i: 8 });
        if (res.log.join(' ').includes(t('step.vidro.q'))) broke++;
      }
      return broke / 800;
    };
    const a = rate('vidro'), b = rate('vidro+');
    expect(a).toBeGreaterThan(0.18); expect(a).toBeLessThan(0.32);
    expect(b).toBeGreaterThan(0.07); expect(b).toBeLessThan(0.18);
  });
});

describe('replay com baralho', () => {
  it('replay reproduz a partida com deck/specials', () => {
    const opts = { deck: 'caos', specials: ['ouro+', 'pedra', 'vidro'] };
    const r = createRun('RPL', opts);
    apply(r, { t: 'place', h: r.hand.findIndex(c => c.s), i: 0 });
    const x = replay('RPL', r.actions, opts);
    expect(x.hand).toEqual(r.hand);
    expect(x.deck).toEqual(r.deck);
    expect(x.deckId).toBe('caos');
    expect(x.specials).toEqual(opts.specials);
    expect(replay('RPL', r.actions).deck).not.toEqual(r.deck); // sem as opts a partida é outra
  });
});

describe('coleção (meta)', () => {
  const fresh = COL.fresh;
  it('presente inicial: baralho Inicial com 5 especiais e o que é preciso para jogá-las', () => {
    const s = fresh();
    expect(COL.ownsDeck(s, 'inicial')).toBe(true);
    expect(COL.ownsDeck(s, 'mono')).toBe(false);
    expect(s.decks.inicial.slots).toEqual(['ouro', 'ouro', 'vidro', 'vidro', 'pedra']);
    expect(s.cards).toEqual({ ouro: 2, vidro: 2, pedra: 1 });
    expect(COL.deckOpts(s)).toEqual({ deck: 'inicial', specials: ['ouro', 'ouro', 'vidro', 'vidro', 'pedra'] });
    expect(COL.fairOpts()).toEqual({ deck: 'inicial', specials: [] });
  });
  it('carta no espaço fica reservada; só entra com cópia livre', () => {
    let s = fresh();
    expect(COL.freeCount(s, 'ouro')).toBe(0);
    expect(COL.canSlot(s, 'inicial', 'ouro', 9)).toBe('none');
    expect(COL.canSlot(s, 'inicial', 'pedra', 9)).toBe('none');
    s = COL.grantCard(s, 'pedra');
    expect(COL.freeCount(s, 'pedra')).toBe(1);
    const r = COL.addToSlot(s, 'inicial', 'pedra', 9);
    expect(COL.freeCount(r.st, 'pedra')).toBe(0);
    expect(r.st.decks.inicial.slots.length).toBe(6);
    expect(s.decks.inicial.slots.length).toBe(5); // não muda o original
  });
  it('máx. 2 iguais por baralho, 6 espaços, e cada troca custa a taxa', () => {
    let s = COL.grantCard(COL.grantCard(COL.grantCard(fresh(), 'pedra', 3), 'ouro', 3), 'vidro', 3);
    s.decks.inicial.slots = [];
    s = COL.addToSlot(s, 'inicial', 'ouro', 5).st;
    s = COL.addToSlot(s, 'inicial', 'ouro', 5).st;
    expect(COL.addToSlot(s, 'inicial', 'ouro', 5).why).toBe('max');
    const r = COL.addToSlot(s, 'inicial', 'vidro', 5);
    expect(r.fee).toBe(ECO.SWAP_FEE);
    expect(COL.addToSlot(s, 'inicial', 'vidro', 0).why).toBe('coins');
    for (const id of ['vidro', 'vidro', 'pedra', 'pedra']) s = COL.addToSlot(s, 'inicial', id, 9).st;
    expect(COL.addToSlot(s, 'inicial', 'pedra', 9).why).toBe('full');
    const rm = COL.removeFromSlot(s, 'inicial', 0, 9);
    expect(rm.fee).toBe(ECO.SWAP_FEE);
    expect(rm.st.decks.inicial.slots.length).toBe(5);
    expect(COL.removeFromSlot(s, 'inicial', 0, 0).why).toBe('coins');
    expect(COL.removeFromSlot(s, 'inicial', 9, 9).why).toBe('deck');
  });
  it('spend, grantDeck, pickDeck e a trava do Caos', () => {
    expect(COL.spend(5, 3)).toBe(2);
    expect(COL.spend(2, 3)).toBeNull();
    let s = COL.grantDeck(fresh(), 'mono');
    expect(COL.ownsDeck(s, 'mono')).toBe(true);
    expect(COL.pickDeck(s, 'mono').sel).toBe('mono');
    expect(COL.pickDeck(s, 'num').sel).toBe('inicial'); // não tem
    expect(COL.unlockedDeck(s, 'caos', 2)).toBe(false);
    expect(COL.unlockedDeck(s, 'caos', ECO.CAOS_UNLOCK_BOSSES)).toBe(true);
    expect(COL.ownsDeck(COL.unlockDecks(s, 2), 'caos')).toBe(false);
    expect(COL.ownsDeck(COL.unlockDecks(s, 3), 'caos')).toBe(true);
  });
  it('dados salvos ruins são limpos ao carregar', () => {
    const bad = {
      v: 1, cards: { ouro: 2.5, vidro: -3, lixo: 4, pedra: '1', 'ouro+': 1 },
      decks: { inicial: { slots: ['ouro', 'ouro', 'ouro', 'lixo', 'ouro+', 'ouro+', 'pedra', 'pedra', 'pedra', 'pedra', 'pedra', 'pedra', 'pedra'] }, zzz: { slots: [] }, caos: { slots: ['x'] } },
      sel: 'zzz', bought: { ouro: 2, lixo: 5, vidro: -1 }, day: { d: 5, n: 'a' },
    };
    const s = COL.clamp(bad);
    expect(s.cards).toEqual({ 'ouro+': 1 });
    expect(s.decks.inicial.slots).toEqual(['ouro+']); // ouro 2.5 e pedra '1' viram 0: sem cópia, sem espaço
    expect(s.decks.zzz).toBeUndefined();
    expect(s.decks.caos.slots).toEqual([]);
    expect(s.sel).toBe('inicial');
    expect(s.bought).toEqual({ ouro: 2 });
    expect(s.day).toEqual({ d: '', n: 0 });
    const g = COL.clamp({ v: 1, cards: { ouro: 9, pedra: 9 }, decks: { inicial: { slots: Array(9).fill('ouro') } } });
    expect(g.decks.inicial.slots).toEqual(['ouro', 'ouro']); // MAX_COPIES
    for (const x of [null, 5, 'a', { v: 2 }, []]) expect(COL.clamp(x)).toEqual(fresh());
  });
  it('load/save no localStorage; JSON inválido vira estado novo', () => {
    const mem = {};
    globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
    expect(COL.load()).toEqual(fresh()); // 1ª vez (jogador antigo): ganha o presente
    mem[COL.COL_KEY] = '{nao json';
    expect(COL.load()).toEqual(fresh());
    const s = COL.grantDeck(fresh(), 'num');
    COL.save(s);
    expect(COL.load()).toEqual(s);
    delete globalThis.localStorage;
  });
  it('SPECIALS e preços da economia são coerentes', () => {
    expect(SPECIALS).toEqual(['ouro', 'vidro', 'pedra', 'ouro+', 'vidro+']);
    expect(ECO.SLOTS).toBe(6);
    expect(Object.keys(DECKS)).toEqual(['inicial', 'mono', 'num', 'caos', 'fauna', 'espaco', 'fe']);
  });
});

describe('presente da 1ª vitória (baralho Fé)', () => {
  it('espera quem já venceu uma partida ou uma Velha, e só uma vez', () => {
    expect(COL.presente(COL.fresh(), 0)).toBe(false);
    expect(COL.presente(COL.fresh(), 1)).toBe(true);
    const s = COL.levarPresente({ ...COL.fresh(), nw: 1 });
    expect(COL.presente({ ...COL.fresh(), nw: 1 }, 0)).toBe(true);
    expect(COL.presente(s, 1)).toBe(false);
    expect(COL.levarPresente(s)).toEqual(s);
  });
  it('dá o baralho, o verso e o campo, e tudo continua lá depois de gravar', () => {
    const s = COL.clamp(JSON.parse(JSON.stringify(COL.levarPresente(COL.fresh()))));
    expect([s.decks.fe, s.backs.own, s.campos]).toEqual([{ slots: [] }, ['fe'], ['fe']]);
  });
  it('não está à venda, e o verso e o campo não valem sem o baralho', () => {
    expect(canBuyDeck(COL.fresh(), 'fe', 9999, 7)).toBe('nosale');
    const s = COL.clamp({ ...COL.fresh(), backs: { own: ['fe'], eq: 'fe' }, campos: ['fe'], campo: 'fe' });
    expect([s.backs, s.campos, s.campo]).toEqual([{ own: [], eq: '' }, [], '']);
  });
});

describe('baralho Fauna', () => {
  it('40 numeradas fixas: cada Valor uma vez por Família, com as 4 dietas; 10 de cada dieta', () => {
    const nums = r => [...r.deck, ...r.hand].filter(c => c.s).map(c => c.c + c.n + c.s).sort();
    const a = nums(createRun('F1', { deck: 'fauna', specials: [] })), b = nums(createRun('F2', { deck: 'fauna', specials: [] }));
    expect(a).toEqual(b);
    expect(new Set(a.map(x => x.slice(0, 2))).size).toBe(40);
    for (let n = 0; n < 10; n++) expect(new Set(a.filter(x => x[1] === String(n)).map(x => x[2])).size).toBe(4);
    for (const s of 'abcd') expect(a.filter(x => x[2] === s)).toHaveLength(10);
  });
});
