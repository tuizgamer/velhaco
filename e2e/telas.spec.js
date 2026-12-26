import { test, expect } from '@playwright/test';
import { LANGS } from '../src/content/lang/index.js';
import { ENGINE_VERSION, createRun, apply } from '../src/engine/index.js';

const shot = (page, nome, info) => page.screenshot({ path: `test-results/screens/${nome}-${info.project.name}.png` });
const vigiar = page => {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => m.type() === 'error' && erros.push(m.text()));
  return erros;
};
// aparelho de quem já viu a abertura e o treino, com as trocas de tela sem espera; `mais` acrescenta chaves
const voltar = (page, mais = {}) => page.addInitScript(g => { const anima = Element.prototype.animate; Element.prototype.animate = function (q, o) { return anima.call(this, q, { ...o, delay: 0, duration: 1 }); }; sessionStorage.setItem('velhaco.titulo', '1'); for (const [k, v] of Object.entries(g)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, { 'velhaco.abertura': '1', 'velhaco.tutdone': '1', 'velhaco.lang': 'pt', ...mais });
const RICO = { 'velhaco.bank': '500', 'velhaco.played': '1', 'velhaco.bosses': '["gelo","reta"]', 'velhaco.col': JSON.stringify({ v: 1, cards: { ouro: 5, vidro: 4, pedra: 2 }, decks: { inicial: { slots: ['ouro'] }, mono: { slots: [] }, fauna: { slots: [] }, espaco: { slots: [] }, fe: { slots: [] } }, sel: 'inicial', bought: {}, day: { d: '', n: 0 }, backs: { own: [], eq: '' }, pend: { boss: 'gelo', seed: 'X' }, pq: [], nw: 1, lad: {}, ach: ['contraste'], unl: [] }) };
const a = (page, v) => page.locator(`[data-a="${v}"]`);

test('primeira vez: abertura, treino inteiro com a gralha e a 1ª partida', async ({ page }, info) => {
  const erros = vigiar(page);
  await page.addInitScript(() => { if (!localStorage.getItem('velhaco.lang')) localStorage.setItem('velhaco.lang', 'pt'); });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Toque para começar' })).toBeVisible();
  await shot(page, 'titulo', info);
  await page.getByRole('button', { name: 'Toque para começar' }).click();
  await shot(page, 'abertura', info);
  await page.getByRole('button', { name: 'PULAR' }).click();
  await expect(page.locator('.fala')).toContainText('Eu sou o Pitaco');
  await shot(page, 'treino-0', info);
  for (let k = 0; k < 90; k++) { // os 9 capítulos: lousas, jogadas guiadas e campo parado
    await expect(page.locator('.partida.anim:not(.pausa)')).toHaveCount(0);
    if (!(await page.locator('.partida.tut').count())) break;
    const seguir = page.locator('[data-k="licao"]');
    if (await seguir.count()) {
      if (await page.locator('.partida:not(.lousa-on)').count()) { // no campo, o botão vai no mesmo bilhete, abaixo da fala
        const b = await page.locator('.bilhete [data-k="licao"]').boundingBox(), f = await page.locator('.bilhete .fala').boundingBox();
        expect(b.y).toBeGreaterThanOrEqual(f.y + f.height);
      }
      if (k === 0 || k === 1) await shot(page, `treino-lousa-${k}`, info);
      await seguir.click();
      continue;
    }
    await page.locator('.carta.dica').first().click();
    if (k === 4) await shot(page, 'treino-guiada', info);
    if (await page.locator('.casa.dica').count()) await page.locator('.casa.dica').click();
    else await a(page, 'desc').click();
  }
  await expect(page.locator('.barra span')).toHaveText('FASE 1/8');
  await expect(page.locator('.mao button.carta')).toHaveCount(5);
  expect(await page.evaluate(() => localStorage.getItem('velhaco.tutdone'))).toBe('1');
  expect(erros).toEqual([]);
});

test('com animação: o Título escurece até o menu, JOGAR aproxima a feira, e um 2º toque pula sem abrir duas telas', async ({ page }) => {
  const erros = vigiar(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => { for (const [k, v] of [['velhaco.abertura', '1'], ['velhaco.tutdone', '1'], ['velhaco.lang', 'pt']]) localStorage.setItem(k, v); });
  await page.goto('/');
  await page.keyboard.press('Enter');
  await expect(page.locator('.titulo.acorda')).toBeVisible();
  await expect(page.locator('.menu')).toBeVisible();
  await expect(page.locator('.veu')).toHaveCount(0);
  await a(page, 'baralhos').click({ force: true }); // com animação o folheto balança: o Playwright esperaria ele parar
  await page.locator('.veu').click();
  await expect(page.locator('.baralhos')).toBeVisible();
  await expect(page.locator('.veu')).toHaveCount(0);
  await a(page, 'voltar').click(); // a tela nova recebe toques
  await expect(page.locator('.menu')).toBeVisible();
  expect(erros).toEqual([]);
});

test('tela cheia no Título, na Abertura e na lousa do tutorial, sem passar de tela', async ({ page }) => {
  const erros = vigiar(page);
  await page.addInitScript(() => localStorage.setItem('velhaco.lang', 'pt'));
  await page.goto('/');
  await a(page, 'tela').click();
  await expect(a(page, 'tela')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.titulo:not(.acorda)')).toBeVisible();
  await a(page, 'tela').click();
  await expect(a(page, 'tela')).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Toque para começar' }).click();
  await a(page, 'tela').click();
  await expect(page.locator('.abertura')).toContainText('deu velha');
  await a(page, 'pular').click();
  await expect(page.locator('.lousa')).toBeVisible();
  await expect(a(page, 'tela')).toHaveAttribute('aria-pressed', 'true'); // segue em tela cheia de uma tela para a outra
  await a(page, 'tela').click();
  await expect(page.locator('.lousa')).toBeVisible();
  expect(erros).toEqual([]);
});

test('tela cheia pela Pausa: a folha volta para o topo, com o foco no botão, e CONTINUAR fecha', async ({ page }) => {
  const erros = vigiar(page);
  await voltar(page);
  await page.goto('/?semente=TESTE1');
  await page.locator('[data-a="pausa"]').click();
  await page.evaluate(() => { window.ordem = []; const f = HTMLDialogElement.prototype.showModal; HTMLDialogElement.prototype.showModal = function () { window.ordem.push(!!document.fullscreenElement); return f.call(this); }; });
  const q = page.locator('dialog[open]');
  await q.locator('[data-a="tela"]').click();
  await expect(q.locator('[data-a="tela"]')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => window.ordem)).toEqual([true]); // reaberta depois de entrar em tela cheia
  await expect(q.locator('[data-a="tela"]')).toBeFocused();
  await q.locator('.ui-tinta').click();
  await expect(q).toHaveCount(0);
  await expect(page.locator('[data-a="pausa"]')).toBeFocused();
  expect(erros).toEqual([]);
});

test('menu: tocar no Pitaco faz ele piscar e abrir o rabo uma vez; o folheto embaixo dele continua clicável', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await voltar(page);
  await page.goto('/');
  const p = page.locator('span.pitaco'), b = await p.boundingBox();
  await page.mouse.click(b.x + b.width * .3, b.y + b.height * .4);
  await expect(p).toHaveClass('pitaco mexe');
  await expect(p).toHaveClass('pitaco');
  expect(await page.locator('.fo-regras, .fo-caderno').evaluateAll(l => l.every(f => { const r = f.getBoundingClientRect(); return f.contains(document.elementFromPoint(r.x + r.width / 2, r.y + 12)); }))).toBe(true);
});

test('menu: passar por um folheto soa como folha, o seguinte corta o som e recomeça, e o clique não repete; no Caderno, página e aba também', async ({ page }) => {
  const erros = vigiar(page);
  await page.addInitScript(() => {
    for (const [k, v] of [['velhaco.abertura', '1'], ['velhaco.tutdone', '1'], ['velhaco.lang', 'pt'], ['velhaco.vol.mus', '0']]) localStorage.setItem(k, v);
    window.folhas = [];
    const liga = AudioNode.prototype.connect; // a folha é o chiado que passa pelo filtro mais aberto (Q 0,6); os outros efeitos usam 1,2
    AudioNode.prototype.connect = function (n, ...x) { if (n instanceof BiquadFilterNode && Math.abs(n.Q.value - 0.6) < 0.01) this.folha = true; return liga.call(this, n, ...x); };
    for (const m of ['start', 'stop']) { // stop: só o corte na hora, não o fim já marcado
      const f = AudioBufferSourceNode.prototype[m];
      AudioBufferSourceNode.prototype[m] = function (...x) { if (this.folha && x[0] - this.context.currentTime < 0.05) window.folhas.push(m); return f.apply(this, x); };
    }
  });
  await page.goto('/');
  await page.keyboard.press('Enter');
  await expect(page.locator('.menu')).toBeVisible();
  await expect(page.locator('.veu')).toHaveCount(0);
  await page.mouse.move(1, 1);
  await page.evaluate(() => { window.folhas.length = 0; });
  await a(page, 'desafios').hover();
  await a(page, 'armazem').hover();
  expect(await page.evaluate(() => window.folhas)).toEqual(['start', 'stop', 'start']);
  await a(page, 'armazem').click();
  await expect(page.locator('.armazem')).toBeVisible();
  expect(await page.evaluate(() => window.folhas.length)).toBe(3);
  // no Caderno, virar a página ou trocar de aba é só a folha, sem a nota do botão
  await a(page, 'voltar').click();
  await a(page, 'caderno').click();
  await page.evaluate(() => { window.folhas.length = 0; window.notas = 0; const f = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...x) { window.notas++; return f.apply(this, x); }; });
  await a(page, 'prox').click();
  await page.locator('[data-aba="num"]').click();
  expect(await page.evaluate(() => [window.folhas.filter(m => m === 'start').length, window.notas])).toEqual([2, 0]);
  expect(erros).toEqual([]);
});

test('joga, volta ao menu e continua a mesma partida depois de recarregar', async ({ page }) => {
  await voltar(page);
  await page.goto('/');
  await a(page, 'baralhos').click();
  await a(page, 'jogar').click();
  await expect(page.locator('.cont.jog b')).toHaveText('12');
  await page.locator('.mao button.carta').first().click();
  await a(page, 'desc').click();
  await expect(page.locator('.cont.desc b')).toHaveText('2');
  const mao = await page.locator('.mao').getAttribute('aria-label') + await page.locator('.mao button.carta').evaluateAll(l => l.map(x => x.getAttribute('aria-label')).join());
  await page.reload();
  await expect(page.locator('.feira-f .fase')).toHaveText('FASE 1/8'); // com partida salva: a fase no papel, CONTINUAR, e JOGAR vira NOVA PARTIDA
  await expect(a(page, 'cont')).toHaveText('CONTINUAR');
  await expect(a(page, 'baralhos')).toHaveText('NOVA PARTIDA');
  await a(page, 'cont').click();
  await expect(page.locator('.cont.desc b')).toHaveText('2');
  expect(await page.locator('.mao').getAttribute('aria-label') + await page.locator('.mao button.carta').evaluateAll(l => l.map(x => x.getAttribute('aria-label')).join())).toBe(mao);
});

test('partida salva de outra versão das regras: a folha avisa, os Tostões vão para o Banco', async ({ page }, info) => {
  const erros = vigiar(page);
  await voltar(page, { 'velhaco.bank': '30', 'velhaco.partida': JSON.stringify({ v: '1.0.0', seed: 'A', opts: {}, actions: [], ms: 1, coins: 12 }) });
  await page.goto('/');
  const folha = page.getByRole('dialog', { name: 'As regras mudaram' });
  await expect(folha).toContainText('Os T$12');
  await expect(folha.getByRole('button')).toBeFocused();
  await shot(page, 'versao', info);
  await folha.getByRole('button').click();
  await expect(folha).toHaveCount(0);
  expect(await page.evaluate(() => [localStorage.getItem('velhaco.bank'), localStorage.getItem('velhaco.partida')])).toEqual(['42', null]);
  await expect(a(page, 'baralhos')).toBeVisible(); // sem CONTINUAR
  expect(erros).toEqual([]);
});

test('som: o primeiro toque já toca, desligar cala tudo e o volume fica salvo', async ({ page }) => {
  const erros = vigiar(page);
  await page.addInitScript(() => {
    window.notas = 0;
    const criar = BaseAudioContext.prototype.createOscillator;
    BaseAudioContext.prototype.createOscillator = function () { window.notas++; return criar.call(this); };
  });
  await voltar(page);
  await page.goto('/');
  expect(await page.evaluate(() => window.notas)).toBe(0);
  await a(page, 'opcoes').click();
  expect(await page.evaluate(() => window.notas)).toBeGreaterThan(0);
  await page.locator('[data-vol="sfx"]').fill('0'); // sem efeitos, o que toca é a música
  const antes = await page.evaluate(() => window.notas);
  await expect.poll(() => page.evaluate(() => window.notas)).toBeGreaterThan(antes + 3);
  await page.locator('[data-vol="sfx"]').fill('3');
  await page.locator('[data-vol="voz"]').fill('4'); // a voz do Pitaco tem volume só dela
  await a(page, 'voltar').click(); // o mudo geral é a tampinha do menu
  await a(page, 'som').click();
  await expect(a(page, 'som')).toHaveAttribute('aria-label', 'Som: desligado');
  await a(page, 'opcoes').click(); // com mudo, as barras mostram 0; mexer numa tira o mudo
  await expect(page.locator('[data-vol="sfx"]')).toHaveValue('0');
  await expect(page.locator('[data-vol="mus"]')).toHaveValue('0');
  await page.locator('[data-vol="sfx"]').fill('3');
  await expect(page.locator('[data-vol="mus"]')).toHaveValue('5');
  await a(page, 'voltar').click();
  await expect(a(page, 'som')).toHaveAttribute('aria-label', 'Som: ligado');
  await a(page, 'som').click();
  const calado = await page.evaluate(() => window.notas);
  await a(page, 'baralhos').click();
  await a(page, 'jogar').click();
  await page.locator('.mao button.carta').first().click();
  expect(await page.evaluate(() => window.notas)).toBe(calado);
  await a(page, 'pausa').click();
  await expect(a(page, 'mus')).toHaveAttribute('aria-checked', 'false'); // mudo geral: Música e Efeitos aparecem desligados
  await a(page, 'mus').click(); // liga de novo, no quadro de pausa (tira o mudo)
  await expect(a(page, 'mus')).toHaveAttribute('aria-checked', 'true');
  await expect.poll(() => page.evaluate(() => window.notas)).toBeGreaterThan(calado);
  const vols = () => page.evaluate(() => ['sfx', 'voz'].map(k => localStorage.getItem('velhaco.vol.' + k)));
  await a(page, 'sfx').click(); // na Pausa, Efeitos leva a voz junto e devolve os dois volumes
  expect(await vols()).toEqual(['0', '0']);
  await a(page, 'sfx').click();
  expect(await vols()).toEqual(['3', '4']);
  await page.reload();
  await a(page, 'opcoes').click();
  await expect(page.locator('[data-vol="sfx"]')).toHaveValue('3');
  await expect(page.locator('[data-vol="voz"]')).toHaveValue('4');
  expect(erros).toEqual([]);
});

for (const deck of ['mono', 'fauna', 'espaco', 'num', 'caos', 'fe'])
  test(`a partida veste o baralho ${deck}`, async ({ page }, info) => {
    const erros = vigiar(page);
    await page.goto(`/?semente=TESTE1&baralho=${deck}`);
    for (let k = 0; k < 3; k++) {
      await page.locator('.mao button.carta.num').first().click();
      await page.locator('.casa.vazia').nth(k * 2).click();
      await expect(page.locator('.partida.anim')).toHaveCount(0);
    }
    await page.waitForLoadState('networkidle');
    await shot(page, `baralho-${deck}`, info);
    expect(erros).toEqual([]);
  });

test('Armazém sem Tostões: no lugar do botão entra o "Faltam T$" e a Mesa de montagem está ao alcance', async ({ page }) => {
  await voltar(page, { 'velhaco.bank': '0' });
  await page.goto('/');
  await a(page, 'armazem').click();
  await page.locator('[data-k="p-mono"]').click();
  await expect(a(page, 'deck')).toHaveCount(0);
  await expect(page.locator('.painel .faltam')).toContainText(/Faltam T\$ \d+/);
  await a(page, 'mesa').scrollIntoViewIfNeeded();
  await expect(a(page, 'mesa')).toBeInViewport();
});

test('Armazém: tocar escolhe o produto, e toda compra pede confirmação (RN-11)', async ({ page }, info) => {
  const erros = vigiar(page), saldo = page.locator('.saldo'), painel = page.locator('.painel'), pergunta = page.getByRole('alertdialog');
  await voltar(page, { ...RICO, 'velhaco.bank': '100' });
  await page.goto('/');
  await a(page, 'armazem').click();
  // baralho que ainda não dá para comprar também se vê, sem botão
  await page.locator('[data-k="p-caos"]').click();
  await expect(painel.locator('h3')).toHaveText('Caos');
  await expect(painel.locator('.ui-tinta')).toHaveCount(0);
  await expect(page.locator('[data-k="p-caos"]')).toBeFocused();
  await shot(page, 'armazem-escolhido', info);
  await page.locator('[data-aba="type"]').click();
  const compra = painel.locator('[data-a="verso-compra"]'), produto = id => page.locator(`[data-k="b-${id}"]`);
  await expect(compra).toHaveText('COMPRAR · T$ 40'); // o 1º útil já vem escolhido
  await compra.click();
  await expect(painel.locator('.vs-noite')).toBeVisible();
  await expect(pergunta).toHaveAccessibleName('Noite: Comprar por T$ 40?');
  await expect(a(page, 'nao')).toBeFocused(); // quem aperta Enter duas vezes não compra sem querer
  await expect(saldo).toHaveText('T$100');
  await page.waitForLoadState('networkidle');
  await shot(page, 'armazem-confirma', info);
  await page.keyboard.press('Escape');
  await expect(compra).toBeFocused();
  await compra.click();
  await a(page, 'nao').click();
  await compra.click();
  await a(page, 'sim').click();
  await expect(pergunta).toHaveCount(0);
  await expect(saldo).toHaveText('T$60');
  await expect(compra).toHaveCount(0);
  await expect(produto('noite')).toBeFocused(); // o botão sumiu: o foco fica no produto
  await a(page, 'verso').click();
  await expect(a(page, 'verso')).toHaveAttribute('aria-pressed', 'true');
  while (!(await produto('cordel').count())) await a(page, 'prox').click(); // o Cordel fica noutra página
  await produto('cordel').click();
  await expect(painel.locator('.faltam')).toBeVisible();
  await page.locator('[data-aba="gold"]').click();
  await a(page, 'carta').click();
  await a(page, 'sim').click();
  await expect(saldo).not.toHaveText('T$60');
  await page.locator('[data-aba="thrift"]').click();
  await page.locator('[data-k="v-vidro"]').click();
  await a(page, 'vender').click();
  await a(page, 'sim').click();
  await page.locator('[data-aba="gold"]').click();
  await page.locator('[data-k="f-vidro"]').click();
  await a(page, 'fundir').click();
  await a(page, 'sim').click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('velhaco.col')).cards['vidro+'])).toBe(1);
  expect(erros).toEqual([]);
});

test('Ver de perto: a arte do folheto abre as cartas do baralho ou o verso grande, no Armazém e na Escolha', async ({ page }, info) => {
  const erros = vigiar(page), janela = page.locator('dialog.perto'), arte = page.locator('[data-k="perto"]');
  const cabe = () => page.evaluate(() => [...document.querySelectorAll('html, dialog.perto, .vp-grade')].every(e => e.scrollWidth <= e.clientWidth));
  await voltar(page, RICO);
  await page.goto('/');
  await a(page, 'armazem').click();
  await page.locator('[data-k="p-caos"]').click(); // trancado também se vê
  await expect(arte).toHaveAccessibleName('Ver todas as cartas do baralho Caos');
  await arte.click();
  await expect(janela).toHaveAccessibleName('Caos');
  await expect(janela.getByRole('listitem')).toHaveCount(26);
  await page.waitForLoadState('networkidle');
  await shot(page, 'perto-baralho', info);
  expect(await cabe()).toBe(true);
  await janela.locator('.carta').first().click(); // tocar na carta não fecha
  await expect(janela).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(janela).toHaveCount(0);
  await expect(arte).toBeFocused();
  await arte.click();
  await page.mouse.click(2, 2); // o fundo
  await expect(janela).toHaveCount(0);
  await page.locator('[data-aba="type"]').click();
  await a(page, 'verso-compra').click(); // com a pergunta de compra aberta, o Esc da janela fecha só a janela
  await arte.click();
  await page.keyboard.press('Escape');
  await expect(janela).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await a(page, 'nao').click();
  await arte.click();
  await expect(janela.locator('.vs-noite')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await shot(page, 'perto-verso', info);
  expect(await cabe()).toBe(true);
  await janela.getByRole('button', { name: 'FECHAR' }).click();
  await expect(janela).toHaveCount(0);
  await a(page, 'voltar').click();
  await a(page, 'baralhos').click();
  await arte.click();
  await expect(janela.locator('.vp-grade.d-inicial .carta')).toHaveCount(26);
  await page.waitForLoadState('networkidle');
  await shot(page, 'perto-escolha', info);
  expect(await cabe()).toBe(true);
  await page.keyboard.press('Escape');
  await expect(arte).toBeFocused();
  expect(erros).toEqual([]);
});

test('Passivas: escolher na Escolha do baralho, trancada diz como abrir, e a escolhida vale na partida e aparece na Pausa', async ({ page }, info) => {
  const erros = vigiar(page), linha = a(page, 'passivas'), pas = id => page.locator(`[data-pas="${id}"]`);
  await voltar(page, { ...RICO, 'velhaco.col': JSON.stringify({ ...JSON.parse(RICO['velhaco.col']), ach: ['win8'] }) });
  await page.goto('/');
  await a(page, 'baralhos').click();
  await expect(linha).toContainText('Nenhuma');
  await linha.click();
  await expect(pas('troco')).toBeFocused();
  await expect(page.locator('.pas')).toHaveCount(5);
  await expect(pas('toco')).toHaveAttribute('aria-disabled', 'true');
  await expect(pas('toco')).toContainText('Vença Dona Risca');
  await pas('toco').click({ force: true });
  await expect(pas('toco')).toHaveAttribute('aria-pressed', 'false');
  await pas('troco').click();
  await expect(pas('troco')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.locator('.baralhos .corpo').evaluate(c => c.scrollHeight - c.clientHeight)).toBeLessThanOrEqual(0);
  await shot(page, 'passivas', info);
  await page.keyboard.press('Escape');
  await expect(linha).toBeFocused();
  await expect(linha).toContainText('Troco miúdo');
  await a(page, 'jogar').click();
  await expect(page.locator('.lousinha .barra b')).toHaveText('T$2');
  await a(page, 'pausa').first().click();
  await expect(page.locator('dialog[open]')).toContainText('Troco miúdo: Começa a partida com T$2 a mais.');
  expect(erros).toEqual([]);
});

test('Tipógrafo: a seta troca as imagens sem mexer no folheto, e há uma aba para versos e outra para campos', async ({ page }, info) => {
  const erros = vigiar(page), nome = page.locator('.painel h3'), versos = () => page.locator('.lista .sl').evaluateAll(l => l.map(x => x.dataset.id).join());
  await voltar(page, RICO);
  await page.goto('/');
  await a(page, 'armazem').click();
  await page.locator('[data-aba="type"]').click();
  await expect(page.locator('.lista .sl')).toHaveCount(info.project.name === 'phone' ? 6 : 8);
  await page.evaluate(() => document.fonts.ready);
  const antes = await versos(), pe = await page.locator('.pg').boundingBox(), folheto = () => page.locator('.painel').evaluate(e => [e.offsetWidth, e.offsetHeight]), caixa = await folheto();
  await a(page, 'prox').click();
  await expect(a(page, 'prox')).toBeFocused();
  expect(await versos()).not.toBe(antes);
  await expect(nome).toHaveText('Noite');
  await a(page, 'prox').click(); // última página, com menos versos: as setas ficam no pé da folha
  expect(await page.locator('.pg').boundingBox()).toEqual(pe);
  await a(page, 'ant').click();
  await a(page, 'ant').click();
  expect(await versos()).toBe(antes);
  await page.getByRole('button', { name: 'Campos' }).click();
  await expect(page.locator('.lista .sl')).toHaveCount(info.project.name === 'phone' ? 4 : 8); // no computador largo cabem todos, sem setas
  await expect(nome).toHaveText('Lousa da feira');
  expect(await folheto()).toEqual(caixa); // o folheto não muda de tamanho com o texto
  await shot(page, 'armazem-campos', info);
  if (info.project.name === 'phone') {
    await a(page, 'prox').click(); // os outros quatro, com as setas no mesmo lugar
    await expect(page.locator('.lista .sl')).toHaveCount(4);
    await expect(page.locator('.lista .sl').first()).toContainText('Barco da carranca');
    expect(await page.locator('.pg').boundingBox()).toEqual(pe);
    await shot(page, 'armazem-campos-2', info);
    await a(page, 'ant').click();
  } else await expect(a(page, 'prox')).toHaveCount(0);
  // compra (T$150 de T$500), equipa e o campo aparece na partida
  await a(page, 'campo-compra').click();
  await a(page, 'sim').click();
  const equipa = a(page, 'campo');
  await expect(equipa).toHaveAttribute('aria-pressed', 'false');
  await equipa.click();
  await expect(equipa).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => [localStorage.getItem('velhaco.bank'), JSON.parse(localStorage.getItem('velhaco.col')).campo])).toEqual(['350', 'lousa']);
  await page.getByRole('button', { name: 'Versos' }).click();
  await expect(nome).toHaveText('Noite');
  expect(erros).toEqual([]);
});

test('Armazém: nomes vizinhos não se encostam, nos 3 idiomas e em qualquer página', async ({ page }, info) => {
  await voltar(page, RICO);
  const folga = () => page.locator('.lista .nm').evaluateAll(l => {
    const c = l.map(e => { const r = document.createRange(); r.selectNodeContents(e); return { t: Math.round(e.closest('.sl').getBoundingClientRect().top), ...r.getBoundingClientRect().toJSON() }; });
    return Math.min(999, ...c.flatMap(x => c.filter(y => y.t === x.t && y.left > x.left).map(y => y.left - x.right)));
  });
  for (const lang of Object.keys(LANGS)) for (const [width, height] of info.project.name === 'phone' ? [[360, 640], [390, 844]] : [[1024, 768], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(l => localStorage.setItem('velhaco.lang', l), lang);
    await page.reload();
    await a(page, 'armazem').click();
    await page.evaluate(() => document.fonts.ready);
    expect(await folga(), `baralhos ${lang} ${width}`).toBeGreaterThanOrEqual(6);
    await page.locator('[data-aba="type"]').click();
    for (let i = await page.locator('.pontos i').count(); i > 0; i--) { expect(await folga(), `versos ${lang} ${width}`).toBeGreaterThanOrEqual(6); await a(page, 'prox').click(); }
  }
});

test('Mesa de montagem: pôr e tirar cobram a taxa, o foco não se perde e voltar leva ao Armazém', async ({ page }, info) => {
  const erros = vigiar(page), saldo = page.locator('.saldo'), slots = () => page.evaluate(() => JSON.parse(localStorage.getItem('velhaco.col')).decks.inicial.slots);
  await voltar(page, RICO);
  await page.goto('/');
  await a(page, 'armazem').click();
  await a(page, 'mesa').click();
  await expect(page.locator('[data-k="l-ouro"]')).toHaveAttribute('aria-pressed', 'true');
  await a(page, 'por').click();
  expect(await slots()).toEqual(['ouro', 'ouro']);
  await expect(saldo).toHaveText('T$499');
  await expect(page.locator('.painel .motivo')).toBeVisible(); // máximo de iguais: o motivo no lugar do botão
  await page.locator('[data-k="s-1"]').click();
  await shot(page, 'mesa-tirar', info);
  await a(page, 'tirar').click();
  expect(await slots()).toEqual(['ouro']);
  await expect(page.locator('[data-k="l-ouro"]')).toBeFocused();
  await a(page, 'voltar').click();
  await expect(page.locator('.armazem')).toBeVisible();
  expect(erros).toEqual([]);
});

test('Armazém: Fauna e Espaço à venda por T$100, e o comprado já dá para jogar', async ({ page }, info) => {
  const erros = vigiar(page);
  await voltar(page, { 'velhaco.bank': '100', 'velhaco.played': '1' });
  await page.goto('/');
  await a(page, 'armazem').click();
  for (const [id, preco] of [['mono', '50'], ['num', '50'], ['espaco', '100'], ['fauna', '100']]) {
    await page.locator(`[data-k="p-${id}"]`).click();
    await expect(a(page, 'deck')).toHaveText(`COMPRAR · T$ ${preco}`);
  }
  await shot(page, 'armazem-fauna', info);
  await a(page, 'deck').click();
  await a(page, 'sim').click();
  await expect(page.locator('.saldo')).toHaveText('T$0');
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('velhaco.col')).decks))).toEqual(['inicial', 'fauna']);
  expect(erros).toEqual([]);
});

test('Desafio: montar o baralho ou ir ao Armazém não perde a Velha escolhida', async ({ page }, info) => {
  await voltar(page, { ...RICO, 'velhaco.bosses': '["gelo","reta"]' });
  await page.goto('/');
  await a(page, 'desafios').click();
  await a(page, 'jogar').click();
  const folha = page.locator('.baralhos .corpo');
  await expect(folha).toContainText('Velha do Eclipse');
  await a(page, 'mesa').click();
  await a(page, 'voltar').first().click();
  await expect(folha).toContainText('Velha do Eclipse');
  await page.locator('[data-id="num"]:visible').or(a(page, 'prox')).first().click(); // no celular, o Numerólogo fica 2 passos à direita
  if (info.project.name === 'phone') await a(page, 'prox').click();
  await a(page, 'armazem').click();
  await expect(page.locator('.pilula')).toHaveCount(1); // 2/3 só no Caos: os outros se compram
  await a(page, 'mesa').click();
  await a(page, 'voltar').first().click();
  await a(page, 'voltar').click();
  await expect(folha).toContainText('Velha do Eclipse');
  await a(page, 'jogar').click();
  await expect(page.locator('.partida')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('velhaco.partida')).opts.boss)).toBe('eclipse');
});

test('desafios da Velha: uma página por Velha, setas trocam e ENFRENTAR leva à escolha do baralho', async ({ page }, info) => {
  const erros = vigiar(page);
  await voltar(page, { ...RICO, 'velhaco.bosses': '["gelo"]' });
  await page.goto('/');
  await a(page, 'desafios').click();
  const nome = page.locator('.desafios h2');
  await expect(nome).toHaveText('Velha Reta');
  await a(page, 'ant').click();
  await expect(nome).toHaveText('Velha do Gelo');
  await expect(page.locator('.ds-selo.selo-gelo')).toHaveAccessibleName('derrotada');
  await expect(a(page, 'jogar')).toHaveText('REVANCHE');
  await a(page, 'ant').click(); // a roda dá a volta: Dona Risca, ainda trancada
  await expect(nome).toHaveText('Dona Risca');
  await expect(a(page, 'jogar')).toHaveAttribute('aria-disabled', 'true');
  await a(page, 'prox').click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(nome).toHaveText('Velha do Eclipse');
  await page.waitForLoadState('networkidle');
  await shot(page, 'desafios-eclipse', info);
  await a(page, 'jogar').click();
  await expect(page.locator('.baralhos')).toBeVisible();
  await expect(page.locator('.corpo')).toContainText('Velha do Eclipse');
  expect(erros).toEqual([]);
});

const SETE = JSON.stringify(['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca']);
test('Dona Risca vencida: Caderno, Ver o final, os 4 quadros, a escolha e o parágrafo na página dela', async ({ page }, info) => {
  const erros = vigiar(page);
  await voltar(page, { ...RICO, 'velhaco.bosses': SETE });
  await page.goto('/');
  await a(page, 'caderno').click();
  await a(page, 'final').click();
  for (let k = 1; k <= 3; k++) {
    await expect(page.locator(`.ab-q.fi-${k}`)).toBeVisible();
    if (k === 2) await expect(page.locator('.fi-letras')).toHaveAttribute('aria-label', 'VELHACO');
    await page.waitForLoadState('networkidle');
    await shot(page, `final-${k}`, info);
    await page.locator('.ab-toque').click();
  }
  await expect(page.locator('.ab-q.fi-4')).toBeVisible();
  await page.locator('.ab-toque').click({ force: true }); // tocar no último quadro não faz nada
  await expect(a(page, 'pular')).toHaveCount(0);
  await shot(page, 'final-4', info);
  await a(page, 'giz').click();
  await expect(page.locator('.pagina', { hasText: 'Fiquei com o giz' })).toBeInViewport();
  expect(await page.evaluate(() => localStorage.getItem('velhaco.final'))).toBe('giz');
  await expect(a(page, 'final')).toBeInViewport({ ratio: 1 }); // com o texto do final, o botão não vai sozinho para outra página
  await a(page, 'final').click(); // rever: não pede a escolha de novo
  for (let k = 1; k < 4; k++) await page.locator('.ab-toque').click();
  await expect(a(page, 'giz')).toHaveCount(0);
  await shot(page, 'final-4-rever', info);
  await a(page, 'volta').click();
  await expect(page.locator('.pagina', { hasText: 'Fiquei com o giz' })).toBeInViewport();
  expect(await page.evaluate(() => localStorage.getItem('velhaco.final'))).toBe('giz');
  expect(erros).toEqual([]);
});

test('escolha do baralho: com muita coisa no meio da folha, só ele rola, e a barra de tinta arrasta', async ({ page }) => {
  await voltar(page, { ...RICO, 'velhaco.col': JSON.stringify({ ...JSON.parse(RICO['velhaco.col']), pend: null, lad: { inicial: 8 } }) });
  await page.goto('/');
  await a(page, 'baralhos').click();
  await page.locator('[data-lad="8"]').click();
  const barra = page.locator('.rolo'), corpo = page.locator('.baralhos .corpo');
  await expect(barra).toBeVisible();
  const r = await barra.boundingBox();
  await page.mouse.move(r.x + r.width / 2, r.y + 5);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width / 2, r.y + r.height + 20, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => corpo.evaluate(c => c.scrollHeight - c.clientHeight - c.scrollTop)).toBeLessThan(2);
  await expect(a(page, 'jogar')).toBeInViewport({ ratio: 1 });
});
test('escolha do baralho: o trancado mostra a prévia, mas não joga nem vira o escolhido', async ({ page }, info) => {
  const erros = vigiar(page), monte = id => page.locator(`:is(.monte, .ped-a, .ped-p)[data-id="${id}"]:visible`); // no celular em pé o seletor são os vizinhos do folheto do centro, não a fileira
  await voltar(page, RICO);
  await page.goto('/');
  await a(page, 'baralhos').click();
  await monte('mono').click();
  await expect(page.locator('.previa-b .d-mono .carta')).toHaveCount(6);
  await page.waitForLoadState('networkidle');
  await shot(page, 'baralho-escolhido', info);
  await monte('num').click();
  await expect(page.locator('.folha-b h2')).toHaveText('Numerólogo');
  await expect(a(page, 'jogar')).toHaveAttribute('aria-disabled', 'true');
  await page.waitForLoadState('networkidle');
  await shot(page, 'baralho-trancado', info);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('velhaco.col')).sel)).toBe('mono');
  await a(page, 'armazem').click();
  await expect(page.locator('.armazem')).toBeVisible();
  await a(page, 'voltar').click(); // volta para cá, não para o menu
  await expect(page.locator('.folha-b h2')).toHaveText('Monocromo'); // o escolhido continua o mesmo
  await a(page, 'jogar').click();
  await expect(page.locator('html')).toHaveClass(/d-mono/);
  expect(erros).toEqual([]);
});

test('menu sem partida mostra só o JOGAR, sem fase; Regras em abas com teclado', async ({ page }, info) => {
  await voltar(page);
  await page.goto('/');
  await expect(a(page, 'cont')).toHaveCount(0);
  await expect(a(page, 'baralhos')).toHaveText('JOGAR');
  await expect(page.locator('.feira-f .fase')).toHaveCount(0);
  await a(page, 'ajuda').click();
  await expect(page.getByRole('tab', { selected: true })).toHaveText('Como jogar');
  await expect(page.getByRole('tabpanel')).toContainText('Cada carta tem');
  await page.getByRole('tab', { name: 'FORMAS' }).click();
  await expect(page.locator('.formas .forma')).toHaveCount(5);
  await page.getByRole('tab', { name: 'FORMAS' }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'FEIRA' })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('Mascate');
  await page.getByRole('tab', { name: 'Aprender' }).click();
  await expect(page.locator('.ap-item')).toHaveCount(9);
  await page.locator('[data-cap="3"]').click(); // um capítulo só: lousas, jogada guiada e o campo parado
  await expect(page.locator('.lousa h1')).toHaveText('4 TIPOS', { ignoreCase: true });
  await a(page, 'licao').click();
  await a(page, 'licao').click();
  await page.locator('[data-h="0"]').click();
  await page.locator('[data-i="8"]').click();
  await expect(page.locator('.partida.pausa')).toBeVisible();
  await expect(page.locator('.fala')).toContainText('120 pontos');
  await shot(page, 'tutorial-pausa', info);
  await a(page, 'licao').click(); // segue a jogada
  await expect(page.locator('.fala')).toContainText('desceu');
  await a(page, 'licao').click();
  await expect(page.getByRole('tab', { selected: true })).toHaveText('Aprender');
  await expect(page.locator('.ap-item.visto')).toHaveCount(1);
  await a(page, 'tutorial').click();
  await expect(page.locator('.fala')).toContainText('Eu sou o Pitaco');
});

// toda tela, em cada idioma e tamanho: sem erro, sem rolagem lateral, alvos de 44 px e texto dentro da caixa
const ROTAS = { menu: [], baralhos: ['baralhos'], desafios: ['desafios'], opcoes: ['opcoes'], ajuda: ['ajuda'], recompensa: ['recompensa'], armazem: ['armazem'], caderno: ['caderno'], progresso: ['opcoes', 'progresso'], sobre: ['opcoes', 'sobre'] };
for (const lang of Object.keys(LANGS))
  test(`todas as telas cabem (${lang})`, async ({ page }, info) => {
    test.setTimeout(120_000);
    const erros = vigiar(page);
    await voltar(page, { ...RICO, 'velhaco.lang': lang });
    const medir = async nome => {
      // Opções tem linhas demais para 44 px em 360×740: lá o piso é 39 (decisão 27)
      const r = await page.evaluate(min => ({
        lado: document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.corpo')].some(c => c.scrollWidth > c.clientWidth + 1),
        pequenos: [...document.querySelectorAll('#tela button')].map(b => [b.textContent.slice(0, 20), b.getBoundingClientRect()]).filter(([, r]) => r.width && (r.width < min || r.height < min)).map(([x]) => x),
        estouram: [...document.querySelectorAll('#tela [data-cabe]')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 40)),
      }), nome === 'opcoes' ? 39 : 43.9);
      expect.soft(r, nome).toEqual({ lado: false, pequenos: [], estouram: [] });
      if (lang === 'pt') await shot(page, `tela-${nome}`, info);
    };
    await page.setViewportSize(info.project.name === 'phone' ? { width: 360, height: 740 } : { width: 1366, height: 768 });
    for (const [nome, passos] of Object.entries(ROTAS)) {
      await page.goto('/');
      for (const p of passos) await a(page, p).click();
      await page.waitForLoadState('networkidle');
      await medir(nome);
      const n = await page.locator('[data-aba]').count();
      for (let k = 1; k < n; k++) { await page.locator('[data-aba]').nth(k).click(); await medir(`${nome}-${k}`); }
      if (nome === 'armazem') {
        await page.locator('[data-aba="type"]').click();
        await page.locator('[data-sub="campos"]').click();
        await medir('armazem-campos');
      }
    }
    await page.goto('/');
    await a(page, 'armazem').click();
    await a(page, 'mesa').click();
    await medir('mesa');
    await page.evaluate(v => localStorage.setItem('velhaco.bosses', v), SETE); // com as 7: Desafios abre na mesa de Dona Risca
    await page.goto('/');
    await a(page, 'desafios').click();
    await expect(page.locator('.v-grande')).toBeVisible();
    await page.waitForLoadState('networkidle');
    await medir('risca');
    expect(erros).toEqual([]);
  });

test('meu progresso: copiar o código, apagar tudo e trazer de volta', async ({ page }) => {
  const erros = vigiar(page);
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async x => { window.copiado = x; } } }));
  await page.addInitScript(g => { if (sessionStorage.getItem('semeado')) return; sessionStorage.setItem('semeado', '1'); sessionStorage.setItem('velhaco.titulo', '1'); for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); }, { ...RICO, 'velhaco.abertura': '1', 'velhaco.tutdone': '1', 'velhaco.lang': 'pt' });
  const progresso = () => page.evaluate(() => ['bank', 'bosses', 'col'].map(k => localStorage.getItem('velhaco.' + k)));
  await page.goto('/');
  await a(page, 'opcoes').click();
  await a(page, 'progresso').click();
  const antes = await progresso();
  await a(page, 'copiar').click();
  await expect(a(page, 'copiar')).toHaveText('Código copiado', { ignoreCase: true });
  const codigo = await page.evaluate(() => window.copiado);
  await a(page, 'apagar').click();
  await a(page, 'sim').click();
  await expect(page.getByRole('button', { name: 'Toque para começar' })).toBeVisible();
  expect((await progresso())[0]).toBeNull();
  await page.evaluate(() => { sessionStorage.setItem('velhaco.titulo', '1'); localStorage.setItem('velhaco.abertura', '1'); localStorage.setItem('velhaco.lang', 'pt'); });
  await page.reload();
  await a(page, 'opcoes').click();
  await a(page, 'progresso').click();
  await page.locator('[data-cole]').fill('lixo');
  await a(page, 'trazer').click();
  await expect(page.getByRole('alert')).toContainText('não serve');
  await expect(page.locator('[data-cole]')).toHaveValue('lixo');
  await page.locator('[data-cole]').fill(codigo);
  await a(page, 'trazer').click();
  await Promise.all([page.waitForEvent('load'), a(page, 'sim').click()]);
  expect(await progresso()).toEqual(antes);
  expect(erros).toEqual([]);
});

// robô guloso: devolve uma partida salva que venceu a fase 1 e está no mapa, com a parada pedida
function noMapa(parada) {
  for (let k = 0; k < 500; k++) {
    const opts = { deck: 'inicial', specials: [], map: true }, r = createRun('MAPA' + k, opts);
    while (r.phase === 'play') {
      let melhor = null;
      r.hand.forEach((c, h) => { if (!c.a) r.board.forEach((b, i) => { if (b) return; const x = structuredClone(r); apply(x, { t: 'place', h, i }); if (!melhor || x.score > melhor.s) melhor = { h, i, s: x.score }; }); });
      if (!apply(r, melhor ? { t: 'place', h: melhor.h, i: melhor.i } : { t: 'discard', h: 0 })) break;
    }
    if (r.phase === 'map' && r.map.step === 'stop' && r.map.stops[r.blind].includes(parada)) return { no: r.map.stops[r.blind].indexOf(parada), salva: JSON.stringify({ v: ENGINE_VERSION, seed: r.seed, opts, actions: r.actions, ms: 1000 }) };
  }
  throw new Error('nenhuma semente chegou ao mapa');
}
for (const parada of ['evento', 'banco', 'tesouro', 'mascate'])
  test(`mapa: parada ${parada} e depois a próxima fase`, async ({ page }, info) => {
    const erros = vigiar(page), { no, salva } = noMapa(parada);
    await page.setViewportSize(info.project.name === 'phone' ? { width: 360, height: 740 } : { width: 1366, height: 768 });
    await voltar(page, { 'velhaco.partida': salva });
    await page.goto('/');
    await a(page, 'cont').click();
    await expect(page.locator('.trilha li')).toHaveCount(8);
    await shot(page, `mapa-${parada}`, info);
    if (info.project.name === 'phone') expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(1); // a cena cabe sem rolar
    await expect(page.locator('[data-no][aria-pressed="true"]')).toHaveCount(0); // nada marcado, e confirmar apagado
    await expect(a(page, 'ok')).toHaveAttribute('aria-disabled', 'true');
    await page.locator(`[data-no="${no}"]`).click(); // tocar só marca (brilho dourado)
    await expect(page.locator(`[data-no="${no}"]`)).toHaveAttribute('aria-pressed', 'true');
    await a(page, 'ok').click();
    if (parada === 'mascate') await page.locator('.seguir').click();
    else if (parada !== 'tesouro') {
      await shot(page, `parada-${parada}`, info);
      if (parada === 'evento') await page.locator('[data-o="-1"]').click(); // seguir sem escolher age de uma vez
      else {
        if (parada === 'banco') { // ← leva ao menu e "Continuar" volta ao mesmo evento
          await a(page, 'voltar').click();
          await a(page, 'cont').click();
          await expect(page.locator('.evento')).toBeVisible();
        }
        await expect(a(page, 'ok')).toHaveAttribute('aria-disabled', 'true'); // sem escolha, a placa de confirmar está apagada
        await page.locator('[data-o][aria-disabled="false"]').first().click(); // tocar só seleciona
        await expect(page.locator('[role="radio"][aria-checked="true"]')).toHaveCount(1);
        await shot(page, `parada-${parada}-escolha`, info);
        await a(page, 'ok').click();
      }
    }
    const m = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.corpo')].some(c => c.scrollWidth > c.clientWidth + 1));
    expect(m).toBe(false);
    // uma só fase possível: entra direto, com a faixa de 1 s, e o aviso conta o que o Tesouro deu
    await expect(page.locator('.cont.jog b')).toBeVisible();
    await expect(page.locator('.faixa-fase')).toHaveCount(0);
    if (parada === 'tesouro') await expect(page.locator('.previa')).toContainText('Você levou');
    await expect(page.locator('.barra span')).not.toHaveText('FASE 1/8');
    expect(erros).toEqual([]);
  });

test('mapa: com animação, o giz risca até a próxima fase só na chegada; ao escolher, já está riscado', async ({ page }) => {
  const erros = vigiar(page), { no, salva } = noMapa('mascate');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await voltar(page, { 'velhaco.partida': salva });
  await page.goto('/');
  await a(page, 'cont').click({ force: true });
  await expect(page.locator('.rua svg:visible g.risca')).toHaveCount(1);
  await page.locator(`[data-no="${no}"]`).click();
  await expect(page.locator('.rua svg:visible g')).toHaveCount(1);
  await expect(page.locator('.risca')).toHaveCount(0);
  expect(erros).toEqual([]);
});

test('mapa em pé: cada peça no lugar dela na imagem do Caminho da Feira', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'desenho do celular em pé');
  await page.setViewportSize({ width: 360, height: 640 });
  await voltar(page, { 'velhaco.partida': noMapa('evento').salva });
  await page.goto('/');
  await a(page, 'cont').click();
  // centro x e y, em % da tela, medidos em campo-ideias/mp2 (celular)
  const pecas = ['.mp-menu .ui-ic', 'h1', ...[0, 1, 2, 3, 4, 5, 6, 7].map(p => `.trilha li[data-p="${p}"]`), '[data-no="0"] .p-i', '[data-no="1"] .p-i', 'footer [data-a="ok"]'];
  const REF = [[9.7, 7.3], [50, 7.3], [29.5, 21.5], [65.2, 25.6], [38.1, 34.5], [35.8, 42], [58.1, 43.2], [66.1, 49.3], [40.7, 57.1], [67.8, 62.3], [27, 72.2], [73, 72.2], [50.1, 94.3]];
  for (const [i, s] of pecas.entries()) {
    const b = await page.locator(`.mapa ${s}`).boundingBox();
    expect.soft(Math.abs((b.x + b.width / 2) / 3.6 - REF[i][0]), `${s} x`).toBeLessThan(1);
    expect.soft(Math.abs((b.y + b.height / 2) / 6.4 - REF[i][1]), `${s} y`).toBeLessThan(1);
  }
});

test('mapa no computador: cada peça no lugar dela na imagem do Caminho da Feira', async ({ page }, info) => {
  test.skip(info.project.name === 'phone', 'desenho do computador');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await voltar(page, { 'velhaco.partida': noMapa('evento').salva });
  await page.goto('/');
  await a(page, 'cont').click();
  // centro x e y, em % da tela, medidos em campo-ideias/mp2-computador; os pratos na ordem do caminho
  const REF = { '.mp-menu .ui-ic': [4.7, 8.1], h1: [50, 8], '[data-no="0"]': [18.3, 87], '[data-no="1"]': [48.9, 87], 'footer [data-a="ok"]': [81.2, 87] };
  [[17.8, 33.5], [33.6, 32], [48.6, 35.2], [35.3, 46.8], [34.2, 62.8], [52.8, 50.9], [69, 40.1], [81.2, 59.7]].forEach((c, p) => { REF[`.trilha li[data-p="${p}"]`] = c; });
  for (const [s, [x, y]] of Object.entries(REF)) {
    const b = await page.locator(`.mapa ${s}`).boundingBox();
    expect.soft(Math.abs((b.x + b.width / 2) / 19.2 - x), `${s} x`).toBeLessThan(1);
    expect.soft(Math.abs((b.y + b.height / 2) / 10.8 - y), `${s} y`).toBeLessThan(1);
  }
});

test('barraca no computador: cada peça no lugar dela na imagem da feira', async ({ page }, info) => {
  test.skip(info.project.name === 'phone', 'desenho do computador');
  const { no, salva } = noMapa('evento');
  await voltar(page, { 'velhaco.partida': salva });
  await page.goto('/');
  await a(page, 'cont').click();
  await page.locator(`[data-no="${no}"]`).click();
  await a(page, 'ok').click();
  // centro x e y, em % da tela (1920x1080), medidos em campo-ideias/ev1-computador
  const REF = { '.ui-bq .ui-ic': [4, 6.8], h1: [50, 22.5], '.ev-fita': [27.7, 81], '.ev-op:nth-child(1)': [71.8, 50.9], '.ev-op:nth-child(2)': [71.8, 67.6], 'footer .tabuleta': [60.7, 90.6], 'footer .ui-placa': [82.9, 90.6] };
  for (const [s, [x, y]] of Object.entries(REF)) {
    const b = await page.locator(`.evento ${s}`).boundingBox();
    expect.soft(Math.abs((b.x + b.width / 2) / 19.2 - x), `${s} x`).toBeLessThan(1);
    expect.soft(Math.abs((b.y + b.height / 2) / 10.8 - y), `${s} y`).toBeLessThan(1);
  }
  const p = await page.locator('.evento .pessoa').boundingBox(); // atrás do balcão, cortada na linha do tampo (o Banco usa outra)
  expect(Math.abs((p.x + p.width / 2) / 19.2 - 28.1)).toBeLessThan(1);
  expect(Math.abs((p.y + p.height) / 10.8 - 75.2)).toBeLessThan(1);
});

test('recompensa: tocar numa carta só seleciona, LEVAR CARTA confirma', async ({ page }, info) => {
  const erros = vigiar(page);
  await voltar(page, RICO);
  await page.setViewportSize(info.project.name === 'phone' ? { width: 360, height: 740 } : { width: 1366, height: 768 });
  await page.goto('/');
  await a(page, 'recompensa').click();
  await expect(a(page, 'levar')).toHaveAttribute('aria-disabled', 'true');
  await page.locator('.rw-c').nth(1).click();
  await expect(page.locator('.rw-c').nth(1)).toHaveAttribute('aria-checked', 'true');
  await expect(a(page, 'levar')).not.toHaveAttribute('aria-disabled', 'true');
  await shot(page, 'recompensa-escolha', info);
  await a(page, 'levar').click();
  await expect(a(page, 'baralhos')).toBeVisible(); // sem outra recompensa na fila, volta ao menu
  expect(erros).toEqual([]);
});

test('recompensa: com animação, o lacre bate ao abrir e não repete ao escolher a carta', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await voltar(page, RICO);
  await page.goto('/');
  await a(page, 'recompensa').click();
  await expect(page.locator('.recompensa.entra .ds-selo')).toBeVisible();
  await page.locator('.rw-c').first().click();
  await expect(page.locator('.recompensa')).toBeVisible();
  await expect(page.locator('.recompensa.entra')).toHaveCount(0);
  await a(page, 'levar').click();
  await expect(page.locator('.rw-c.leva > .verso')).toHaveCount(1); // vira antes de sair
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('velhaco.col')).pend)).toBeNull(); // já está guardada: fechar o jogo no meio não perde a carta
  await expect(a(page, 'baralhos')).toBeVisible();
});

test('Caderno: o nome próprio e os capítulos da Velha, abertos ou com o que falta', async ({ page }, info) => {
  const erros = vigiar(page);
  await voltar(page, { ...RICO, 'velhaco.num': JSON.stringify({ v: 1, bosses: { gelo: { a: 3, w: 3, d: ['inicial', 'caos'] } } }) });
  await page.goto('/');
  await a(page, 'caderno').click(); // abre na última vencida, a Reta
  await expect(page.locator('[data-v="reta"] h2')).toContainText('Dona Régua');
  await expect(page.locator('[data-v="eclipse"] h2')).toHaveText('Velha do Eclipse'); // sem vencer, nada de nome próprio nem capítulo
  await expect(page.locator('.caps')).toHaveCount(2);
  await expect(page.locator('.caps').nth(0)).toContainText('Ela tem uma irmã');
  await expect(page.locator('.caps').nth(0)).toContainText('o chá esquentou');
  await a(page, 'prox').click();
  await expect(page.getByText('Derrote Dona Régua 3 vezes (1 de 3)')).toBeInViewport({ ratio: 1 });
  await expect(page.getByText('Derrote Dona Régua com 2 baralhos diferentes (0 de 2)')).toBeInViewport({ ratio: 1 });
  await shot(page, 'caderno-capitulos', info);
  expect(erros).toEqual([]);
});

test('Caderno: Dona Risca também tem os dois capítulos', async ({ page }) => {
  const erros = vigiar(page);
  await voltar(page, { ...RICO, 'velhaco.bosses': SETE, 'velhaco.num': JSON.stringify({ v: 1, bosses: { risca: { a: 3, w: 3, d: ['inicial'] } } }) });
  await page.goto('/');
  await a(page, 'caderno').click(); // abre na página dela
  await expect(page.locator('[data-v="risca"] h2')).toHaveText('Dona Risca');
  await expect(page.locator('.caps')).toHaveCount(7);
  await expect(page.locator('.caps').last()).toContainText('uma lamparina ao lado da cadeira vazia');
  await expect(page.locator('.caps').last()).toContainText('Derrote Dona Risca com 2 baralhos diferentes (1 de 2)');
  expect(erros).toEqual([]);
});

test('Caderno: com animação, a letra nova é carimbada só na 1ª vez', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await voltar(page, { 'velhaco.bosses': '["gelo"]' });
  await page.goto('/');
  await a(page, 'caderno').click({ force: true });
  await expect(page.locator('.car.nova')).toHaveText('V');
  await expect(page.locator('.pagina.nova[data-v="gelo"]')).toHaveCount(1);
  await page.locator('[data-aba="num"]').click();
  await page.locator('[data-aba="hist"]').click();
  await expect(page.locator('.car.on')).toHaveCount(1);
  await expect(page.locator('.nova')).toHaveCount(0);
  await a(page, 'voltar').click();
  await a(page, 'caderno').click({ force: true });
  await expect(page.locator('.car.on')).toHaveCount(1);
  await expect(page.locator('.nova')).toHaveCount(0);
});

test('presente da 1ª vitória: o Pitaco traz o baralho Fé, o verso e o campo, e a recompensa da Velha vem depois', async ({ page }, info) => {
  const erros = vigiar(page);
  await voltar(page, { 'velhaco.played': '1', 'velhaco.bosses': '["gelo"]', 'velhaco.col': JSON.stringify({ v: 1, nw: 1, pend: { boss: 'gelo', seed: 'X' } }) });
  await page.goto('/');
  await a(page, 'recompensa').click();
  await expect(page.locator('.presente .rw-c')).toHaveCount(3);
  await page.locator('.rw-c').first().click();
  await page.waitForLoadState('networkidle');
  await shot(page, 'presente', info);
  await a(page, 'levar').click();
  await expect(page.locator('.recompensa:not(.presente)')).toBeVisible();
  const col = await page.evaluate(() => JSON.parse(localStorage.getItem('velhaco.col')));
  expect([Object.keys(col.decks), col.backs.own, col.campos]).toEqual([['inicial', 'fe'], ['fe'], ['fe']]);
  await page.reload();
  await a(page, 'recompensa').click();
  await expect(page.locator('.recompensa:not(.presente)')).toBeVisible(); // o presente vem uma vez só
  expect(erros).toEqual([]);
});

test('recompensa de Dona Risca: escolhe 1 de 3 versos, que aparece no monte da partida', async ({ page }, info) => {
  const erros = vigiar(page), col = JSON.parse(RICO['velhaco.col']);
  await voltar(page, { ...RICO, 'velhaco.bosses': SETE, 'velhaco.col': JSON.stringify({ ...col, pend: { boss: 'risca', seed: 'S1' }, pq: [] }) });
  await page.goto('/');
  await a(page, 'recompensa').click();
  await expect(page.locator('.rw-c .verso')).toHaveCount(3);
  await page.locator('.rw-c').first().click();
  await page.waitForLoadState('networkidle');
  await shot(page, 'recompensa-verso', info);
  const id = await page.locator('.rw-c').first().getAttribute('data-id');
  await a(page, 'levar').click();
  await a(page, 'armazem').click();
  await page.locator('[data-aba="type"]').click();
  await page.waitForLoadState('networkidle');
  await shot(page, 'armazem-versos', info);
  while (!(await page.locator(`[data-k="b-${id}"]`).count())) await a(page, 'prox').click(); // exclusivos ficam na última página
  await page.locator(`[data-k="b-${id}"]`).click();
  await a(page, 'verso').click();
  await page.goto('/?semente=ABC&baralho=mono');
  await expect(page.locator(`.baralho .vs-${id}`)).toBeVisible();
  expect(erros).toEqual([]);
});

test('cada baralho mostra o próprio verso no monte da partida', async ({ page }, info) => {
  await voltar(page, RICO);
  for (const b of ['inicial', 'mono', 'num', 'caos', 'fauna', 'espaco', 'fe']) {
    await page.goto(`/?semente=ABC&baralho=${b}`);
    await expect(page.locator(`.baralho .vs-${b}`)).toBeVisible();
    if (b === 'mono') { await page.waitForLoadState('networkidle'); await shot(page, 'monte-verso', info); }
  }
});

test('celular deitado: o aviso para virar cobre o jogo, e some em pé sem perder a partida', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'só o aparelho de toque mostra o aviso');
  await voltar(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/?semente=ABC');
  await expect(page.locator('.casa')).toHaveCount(9);
  await expect(page.locator('#girar')).toBeHidden();
  await page.locator('.tabuleiro').evaluate(e => { e.dataset.marca = '1'; }); // a tela não pode ser refeita por baixo do aviso
  for (const [width, height] of [[740, 360], [568, 320]]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('#girar')).toBeVisible();
    await expect(page.locator('#girar')).toContainText('Vire o aparelho para jogar em pé');
    await expect(page.locator('#tela')).toHaveJSProperty('inert', true);
    await shot(page, `girar-${width}`, info);
  }
  await page.setViewportSize({ width: 360, height: 740 });
  await expect(page.locator('#girar')).toBeHidden();
  await expect(page.locator('#tela')).toHaveJSProperty('inert', false);
  await expect(page.locator('.tabuleiro')).toHaveAttribute('data-marca', '1');
});

// joga sempre a primeira jogada que cabe até perder; devolve a partida salva sem a última ação, e a ação
function quasePerdida() {
  for (let k = 0; k < 500; k++) {
    const opts = { deck: 'inicial', specials: [] }, r = createRun('FIM' + k, opts);
    let ultima;
    while (r.phase === 'play') {
      let a = null;
      for (let h = 0; h < r.hand.length && !a; h++) for (let i = 0; i < r.board.length && !a; i++)
        if (!r.hand[h].a && !r.board[i] && apply(structuredClone(r), { t: 'place', h, i })) a = { t: 'place', h, i };
      if (!apply(r, (ultima = a ?? { t: 'discard', h: 0 }))) break;
    }
    if (r.phase === 'lost') return { ultima, salva: JSON.stringify({ v: ENGINE_VERSION, seed: r.seed, opts, actions: r.actions.slice(0, -1), ms: 1000 }) };
  }
  throw new Error('nenhuma semente perdeu');
}

test('derrota: o título na pedra e a folha de papel no lugar dela', async ({ page }, info) => {
  const phone = info.project.name === 'phone', { ultima, salva } = quasePerdida();
  if (phone) await page.setViewportSize({ width: 360, height: 640 });
  const erros = vigiar(page);
  await voltar(page, { 'velhaco.partida': salva });
  await page.goto('/');
  await a(page, 'cont').click();
  await page.locator('.mao button.carta').nth(ultima.h).click();
  if (ultima.t === 'place') await page.locator('.casa').nth(ultima.i).click();
  else await a(page, 'desc').click();
  await expect(page.locator('.fim.perdeu')).toBeVisible({ timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
  await shot(page, 'derrota', info);
  const [w, h] = phone ? [360, 640] : [1920, 1080];
  // o título segue no lugar da imagem; a folha fica abaixo do # no celular e à direita do Pitaco no computador (campo-ideias/fm-papel-*)
  const t = await page.locator('.fim h1').boundingBox();
  expect(Math.abs((t.x + t.width / 2) / w * 100 - 50)).toBeLessThan(1);
  expect(Math.abs((t.y + t.height / 2) / h * 100 - (phone ? 13.3 : 16.8))).toBeLessThan(1);
  const f = await page.locator('.fim-folha').boundingBox();
  if (phone) {
    expect(Math.abs((f.x + f.width / 2) / w * 100 - 50)).toBeLessThan(1);
    expect(Math.abs(f.width / w * 100 - 88)).toBeLessThan(1);
    expect(f.y / h * 100).toBeGreaterThan(55.5);
  } else {
    expect(Math.abs(f.x / w * 100 - 59.2)).toBeLessThan(1);
    expect(Math.abs((f.x + f.width) / w * 100 - 93.5)).toBeLessThan(1);
    expect(Math.abs(f.y / h * 100 - 29)).toBeLessThan(1);
  }
  expect(f.y + f.height).toBeLessThanOrEqual(h);
  // pontos e botões inteiros dentro da folha, alvo de 44 px, e a letra legível
  for (const s of ['.fim-pts', '.ui-tinta', '[data-a="menu"]']) {
    const b = await page.locator(`.fim-folha ${s}`).boundingBox();
    expect(b.x, s).toBeGreaterThanOrEqual(f.x);
    expect(b.y, s).toBeGreaterThanOrEqual(f.y);
    expect(b.x + b.width, s).toBeLessThanOrEqual(f.x + f.width);
    expect(b.y + b.height, s).toBeLessThanOrEqual(f.y + f.height + 0.5);
    if (s !== '.fim-pts') expect(b.height, s).toBeGreaterThanOrEqual(43.5);
  }
  expect(parseFloat(await page.locator('.fim-sub').evaluate(e => getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(phone ? 14 : 18);
  await expect(page.locator('.fim .ui-tinta')).toBeFocused();
  expect(erros).toEqual([]);
});

test('tutorial: Voltar leva à lousa anterior, com a mesa limpa e sem marcar como visto', async ({ page }) => {
  const erros = vigiar(page);
  await voltar(page);
  await page.goto('/');
  await a(page, 'ajuda').click();
  await page.getByRole('tab', { name: 'Aprender' }).click();
  await page.locator('[data-cap="0"]').click();
  await expect(a(page, 'vcap')).toHaveCount(0); // 1º passo: não há para onde voltar
  const jogarLinha = async () => {
    await a(page, 'licao').click();
    await expect(page.locator('.casa .carta')).toHaveCount(0); // mesa limpa
    await expect(page.locator('.placa')).toContainText('0 / 250');
    for (const i of [6, 7, 8]) { await page.locator('.carta.dica').click(); await page.locator(`[data-i="${i}"]`).click(); }
    await expect(page.locator('.partida.pausa')).toBeVisible();
    await expect(page.locator('.bilhete .fala')).toContainText('33 pontos');
    await expect(page.locator('.previa .conta')).toBeHidden(); // a gralha já diz a conta
  };
  const barra = page.locator('.avanco progress');
  await expect(barra).toHaveJSProperty('value', 1);
  await a(page, 'licao').click();
  await expect(barra).toHaveJSProperty('value', 2);
  await jogarLinha();
  await expect(barra).toHaveJSProperty('value', 6);
  await a(page, 'vcap').click(); // com o campo parado
  await expect(page.locator('.lousa h1')).toHaveText('As cartas', { ignoreCase: true });
  await jogarLinha(); // recomeça limpo e se joga de novo até o fim
  await a(page, 'licao').click();
  await page.locator('.carta.dica').first().click();
  await a(page, 'desc').click();
  await a(page, 'licao').click();
  await expect(page.locator('.ap-item.visto')).toHaveCount(1);
  // no 1º passo de um capítulo, Voltar leva à última lousa do anterior
  await a(page, 'tutorial').click();
  await a(page, 'pcap').click();
  await expect(page.locator('.lousa-topo b')).toHaveText('Bolas e Xis');
  await a(page, 'vcap').click();
  await expect(page.locator('.lousa-topo b')).toHaveText('Fundamentos');
  await expect(page.locator('.lousa h1')).toHaveText('As cartas', { ignoreCase: true });
  await a(page, 'vcap').click();
  await expect(a(page, 'vcap')).toHaveCount(0);
  for (let k = 0; k < 8; k++) await a(page, 'pcap').click(); // último capítulo (A Feira), depois a despedida
  for (let k = 0; k < 3; k++) await a(page, 'licao').click();
  await expect(a(page, 'pcap')).toHaveCount(0);
  await a(page, 'vcap').click();
  await expect(page.locator('.fala')).not.toContainText('Agora, valendo');
  await expect(a(page, 'pcap')).toBeVisible();
  expect(erros).toEqual([]);
});
