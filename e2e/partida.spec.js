import { test, expect } from '@playwright/test';
import { LANGS } from '../src/content/lang/index.js';
import { ENGINE_VERSION } from '../src/engine/run.js';

const shot = (page, nome, info) => page.screenshot({ path: `test-results/screens/${nome}-${info.project.name}.png` });
const vigiar = page => {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => m.type() === 'error' && erros.push(m.text()));
  return erros;
};
const abrir = async (page, q = '?semente=TESTE1') => {
  await page.addInitScript(() => { if (localStorage.getItem('velhaco.dicas') === null) localStorage.setItem('velhaco.dicas', '1'); }); // os testes leem a prévia nas casas
  await page.goto('/' + q);
  await expect(page.locator('.casa').first()).toBeVisible();
};
const mao = page => page.locator('.mao button.carta');
const jogadas = page => page.locator('.cont.jog b');
// escolhe a primeira carta numerada da mão e devolve o índice dela
async function numerada(page) {
  const h = await mao(page).evaluateAll(cs => cs.findIndex(c => c.classList.contains('num') && c.getAttribute('aria-disabled') !== 'true'));
  expect(h).toBeGreaterThanOrEqual(0);
  await mao(page).nth(h).click();
  return h;
}

test('abre sem erro e mostra a mão cheia', async ({ page }, info) => {
  const erros = vigiar(page);
  await abrir(page);
  await expect(mao(page)).toHaveCount(5);
  await shot(page, 'partida-inicio', info);
  expect(erros).toEqual([]);
});

test('Fauna: a Cadeia alimentar aparece na conta e nas Regras', async ({ page }, info) => {
  const erros = vigiar(page);
  await abrir(page, '?semente=CADEIA123&baralho=fauna'); // onívoro 5, herbívoro 6 e carnívoro 7 na mão
  await page.locator('[data-a="ajuda"]').click();
  await expect(page.locator('.rg-cadeia')).toBeVisible();
  await shot(page, 'fauna-regras', info);
  await page.locator('[data-a="fechar-r"]').click();
  for (const i of [6, 7, 8]) {
    await mao(page).first().click();
    await page.locator('.casa').nth(i).click();
  }
  await expect(page.locator('.conta')).toContainText('Contraste · Cadeia +36');
  await shot(page, 'fauna-cadeia', info);
  expect(erros).toEqual([]);
});

test('cada carta é uma jogada: gasta 1, a mão volta a 5 e não há desfazer', async ({ page }) => {
  await abrir(page);
  await expect(jogadas(page)).toHaveText('12');
  await numerada(page);
  await page.locator('.casa.alvo').first().click();
  await expect(jogadas(page)).toHaveText('11');
  await expect(mao(page)).toHaveCount(5);
  await expect(page.locator('.casa .carta')).toHaveCount(1);
  await expect(page.locator('[data-a="undo"], button.carimbo')).toHaveCount(0);
});

test('tocar no monte mostra o baralho: todas as cartas e, na outra aba, as que já saíram apagadas', async ({ page }, info) => {
  const erros = vigiar(page);
  await abrir(page);
  await numerada(page);
  await page.locator('.casa.alvo').first().click();
  await expect(page.locator('.partida.anim')).toHaveCount(0);
  const monte = page.locator('button.baralho'), folha = page.locator('.vb'), n = Number(await monte.locator('b').textContent());
  await monte.click();
  await expect(folha.getByRole('tab', { selected: true })).toHaveText('Todas as cartas');
  const max = await folha.locator('.vb-leque > i').count();
  await expect(folha.locator('p.vb-tudo')).toHaveText(`${max} cartas`);
  await shot(page, 'partida-baralho-tudo', info);
  await page.keyboard.press('ArrowRight');
  await expect(folha.getByRole('tab', { selected: true })).toHaveText('Ainda no monte');
  await expect(folha.locator('p.vb-monte')).toContainText(`Faltam ${n} de ${max}`);
  await expect(folha.locator('.vb-leque > i.fora')).toHaveCount(max - n);
  await shot(page, 'partida-baralho-monte', info);
  await page.keyboard.press('Escape');
  await expect(folha).toBeHidden();
  await expect(monte).toBeFocused();
  expect(erros).toEqual([]);
});

// joga até uma carta fechar uma forma; na semente TESTE1, isso dá 432 pontos e passa as fases 1 e 2
async function pontuar(page) {
  for (let k = 0; k < 12; k++) {
    for (let h = 0; h < 5; h++) { // procura uma carta que pontue
      await mao(page).nth(h).click();
      const certa = page.locator('.casa.alvo:has(.fpts)');
      if (await certa.count()) {
        // guarda o instante da batida, que dura menos que uma espera do teste
        await page.evaluate(() => new MutationObserver(() => { if (document.querySelector('.carimbo.bate')) window.bateu = document.querySelector('.previa .conta').textContent; }).observe(document.body, { childList: true, subtree: true }));
        return certa.first().click();
      }
      await page.keyboard.press('Escape');
    }
    await numerada(page);
    await page.locator('.casa.alvo').first().click();
    await expect(page.locator('.partida.anim')).toHaveCount(0);
  }
  throw new Error('nenhuma carta fechou forma');
}

test('o carimbo bate sozinho, e os pontos passam 2 fases de uma vez', async ({ page }, info) => {
  await abrir(page);
  await pontuar(page);
  await shot(page, 'partida-carimbo', info);
  await expect(page.locator('.fasefim')).toContainText('Fases 1 a 2 completas');
  expect(await page.evaluate(() => window.bateu)).toMatch(/= \d+/);
  expect(await page.locator('.placa .num').evaluate(e => e.getClientRects().length === 1 && e.offsetHeight < parseFloat(getComputedStyle(e).fontSize) * 1.6)).toBe(true); // numa linha só, com META BATIDA
  await shot(page, 'partida-duas-fases', info);
});

test('com animação: o placar sobe contando, o giz corta a forma que fechou a fase, e um toque pula para o extrato', async ({ page }, info) => {
  const erros = vigiar(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await abrir(page);
  await pontuar(page);
  await expect(page.locator('.partida.contando .corte')).toHaveCount(1);
  await expect(page.locator('.ave.pula')).toHaveCount(1); // jogada grande: o Pitaco pula (à vista só no computador)
  await expect(page.locator('.placa')).toHaveAttribute('aria-label', /^0 /); // ainda não contou
  await expect(page.locator('.placa')).toHaveAttribute('aria-label', /^432 /);
  await expect(page.locator('.fasefim')).toBeHidden(); // o risco vem antes do extrato
  await shot(page, 'partida-corte', info);
  await page.locator('.partida').click({ position: { x: 5, y: 5 } });
  await expect(page.locator('.fasefim')).toBeVisible();
  await expect(page.locator('.corte')).toHaveCount(0);
  expect(erros).toEqual([]);
});

test('Mascate: com animação, a tampinha comprada voa até o lugar e a moeda sai do saldo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await abrir(page);
  await pontuar(page);
  await page.locator('.fasefim').waitFor();
  await page.locator('[data-a="prox"]').click();
  await page.locator('.oferta:not(.molde)').first().click();
  await page.locator('.ms-acao').click();
  await expect(page.locator('.ms-moeda')).toHaveCount(1);
  await expect(page.locator('.ms-moeda')).toHaveCount(0);
  await expect(page.locator('.mascate .tamps [data-m="0"]')).toBeVisible();
});

test('Mascate: 2 rodadas de seleção, compra, rerrola, vende e volta para a fase 3', async ({ page }, info) => {
  const erros = vigiar(page);
  await abrir(page);
  await pontuar(page);
  await page.locator('[data-a="prox"]').click();
  const saldo = page.locator('.mascate header b'), ofertas = page.locator('.oferta'), acao = page.locator('.ms-acao'), seguir = page.locator('.seguir'), suas = page.locator('.mascate .tamp[data-m]');
  await expect(saldo).toHaveText('T$17');
  await expect(ofertas).toHaveCount(4);
  await expect(acao).toHaveCount(0); // nada escolhido: só a dica
  await shot(page, 'mascate', info);
  const rer = page.locator('.ms-rer'), desc = page.locator('.ms-desc');
  await expect(seguir).toHaveText('SEGUIR SEM COMPRAR');
  await rer.click(); // tocar só escolhe: a lousa explica
  await expect(rer).toHaveAttribute('aria-pressed', 'true');
  await expect(desc).toContainText('custa T$2');
  await expect(acao).toHaveText('RERROLAR T$1');
  await expect(saldo).toHaveText('T$17');
  await acao.click(); // a etiqueta confirma
  await expect(saldo).toHaveText('T$16');
  await expect(acao).toHaveCount(0);
  await expect(rer).toHaveAttribute('aria-pressed', 'false');
  await expect(rer).toBeFocused(); // e não no seguir
  const trap = page.locator('.oferta:not(.molde)').first();
  await trap.click(); // tocar só escolhe
  await expect(trap).toHaveAttribute('aria-pressed', 'true');
  await expect(trap).toBeFocused();
  await expect(trap).toHaveText(/^T\$\d+$/); // só o preço na etiqueta
  await expect(acao).toHaveText(/^COMPRAR T\$\d+$/);
  await expect(saldo).toHaveText('T$16');
  await expect(suas).toHaveCount(0);
  await shot(page, 'mascate-escolha', info);
  await acao.click(); // a etiqueta compra
  await expect(ofertas).toHaveCount(3); // a comprada sai da asa
  await expect(suas).toHaveCount(1);
  await expect(page.locator('.ms-dica')).toContainText('Compra feita');
  await expect(rer).toHaveClass(/\bfora\b/); // e rerrolar não libera outra: fica apagado, e a lousa diz o motivo
  await expect(rer).toHaveAccessibleName(/já comprou/);
  await rer.click();
  await expect(desc).toContainText('já comprou');
  await expect(acao).toHaveText('TRAVADO');
  await expect(acao).toHaveAttribute('aria-disabled', 'true');
  await ofertas.first().click(); // 1 compra por rodada
  await expect(acao).toHaveText('TRAVADO');
  await expect(acao).toHaveAttribute('aria-disabled', 'true');
  await shot(page, 'mascate-comprou', info);
  await expect(seguir).toHaveText('PRÓXIMA RODADA');
  await seguir.click();
  await expect(seguir).toHaveText('SEGUIR SEM COMPRAR');
  await expect(ofertas).toHaveCount(4); // ofertas novas
  const tamp = page.locator('.mascate .tamp[data-m="0"]'), vender = page.locator('[data-a="vender"]');
  await tamp.click();
  await expect(vender).toHaveText(/^VENDER T\$\d+$/);
  await tamp.click(); // tocar de novo solta
  await expect(vender).toHaveCount(0);
  await tamp.click();
  await vender.click();
  await expect(suas).toHaveCount(0);
  await seguir.click();
  await expect(page.locator('.barra span')).toHaveText('FASE 3/8');
  await expect(jogadas(page)).toHaveText('12');
  expect(erros).toEqual([]);
});

test('Mascate: com uma Trapaça sua escolhida, tocar em outra troca as duas de lugar', async ({ page }, info) => {
  const erros = vigiar(page);
  await abrir(page);
  await pontuar(page);
  await page.locator('[data-a="prox"]').click();
  const suas = page.locator('.mascate .tamp[data-m]'), ids = () => suas.evaluateAll(ts => ts.map(x => x.dataset.t)), ordem = page.locator('.ms-ordem');
  for (let k = 0; k < 2; k++) { // uma compra em cada rodada
    if (k) await page.locator('.seguir').click();
    await page.locator('.oferta:not(.molde)').first().click();
    await page.locator('.ms-acao').click();
    await expect(suas).toHaveCount(k + 1);
    if (!k) { await suas.first().click(); await expect(ordem).toHaveCount(0); await suas.first().click(); } // com uma só não há o que trocar
  }
  const antes = await ids(), saldo = await page.locator('.mascate header b').textContent();
  await suas.first().click();
  await expect(ordem).toContainText('trocar de lugar');
  await expect(page.locator('.ms-acao')).toHaveText(/^VENDER/);
  await shot(page, 'mascate-ordem', info);
  await suas.nth(1).click();
  expect(await ids()).toEqual(antes.toReversed());
  await expect(suas.nth(1)).toBeFocused();
  await expect(page.locator('.ms-dica')).toContainText('Trocaram de lugar');
  await expect(page.locator('.ms-acao')).toHaveCount(0); // nada escolhido depois da troca
  await expect(page.locator('.mascate header b')).toHaveText(saldo); // e é de graça
  await shot(page, 'mascate-trocou', info);
  await page.locator('.seguir').click(); // e vale na fase seguinte
  await expect(page.locator('.casa').first()).toBeVisible();
  expect(await page.locator('.partida .tamp[data-m]').evaluateAll(ts => ts.map(x => x.dataset.t))).toEqual(antes.toReversed());
  expect(erros).toEqual([]);
});

test('Mascate: comprar o Molde gasta T$ mas não ocupa a bandeja, e o quadro explica onde foi', async ({ page }, info) => {
  await abrir(page);
  await pontuar(page);
  await page.locator('[data-a="prox"]').click();
  await page.locator('.oferta.molde').click();
  await page.locator('.ms-acao').click();
  await expect(page.locator('.mascate header b')).not.toHaveText('T$17');
  await expect(page.locator('.mascate .tamp[data-m]')).toHaveCount(0); // Molde não é Trapaça: nada entra na bandeja
  await expect(page.locator('.ms-dica')).toContainText(/Molde de \w+, agora Nv 1\. Molde não ocupa espaço de Trapaça/);
  await shot(page, 'mascate-molde', info);
});

test('Mascate no celular em pé: ☰ abre a pausa do jogo e o balão da Trapaça aparece na partida', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'desenho só do celular em pé');
  const erros = vigiar(page);
  await abrir(page);
  await pontuar(page);
  await page.locator('[data-a="prox"]').click();
  await page.locator('[data-a="pausa"]').click(); // o mesmo quadro de pausa da partida
  const q = page.locator('dialog[open]');
  await expect(q.locator('h2')).toHaveText('PAUSA');
  await expect(q.locator('.fr-topo p')).toHaveText('MASCATE');
  await expect(q.locator('[data-a="menu"]')).toBeVisible(); // Salvar e sair
  await shot(page, 'mascate-pausa', info);
  await q.locator('[data-a="fechar"]').click();
  await expect(page.locator('[data-a="pausa"]')).toBeFocused();
  await page.locator('.oferta:not(.molde)').first().click();
  await page.locator('.ms-acao').click();
  await expect(page.locator('.mascate .tamp[data-m]')).toHaveCount(1);
  await page.locator('.seguir').click();
  await page.locator('.seguir').click();
  const tamp = page.locator('.partida .tamp[data-m="0"]');
  await expect(tamp).toHaveAttribute('aria-expanded', 'false');
  await tamp.click(); // balão logo abaixo da tampinha: nome • raridade e o efeito
  await expect(tamp).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.balao')).toBeVisible();
  await shot(page, 'partida-balao', info);
  await page.keyboard.press('Escape');
  await expect(page.locator('.balao')).toHaveCount(0);
  await expect(tamp).toBeFocused();
  await tamp.click();
  const caixa = await page.locator('.tabuleiro').boundingBox(); // o balão cobre o canto de cima: toca no de baixo
  await page.locator('.tabuleiro').click({ position: { x: caixa.width - 4, y: caixa.height - 4 } }); // um toque fora também fecha
  await expect(page.locator('.balao')).toHaveCount(0);
  expect(erros).toEqual([]);
});

for (const lang of Object.keys(LANGS))
  test(`o Mascate cabe nas telas pequenas (${lang})`, async ({ page }, info) => {
    await page.addInitScript(l => localStorage.setItem('velhaco.lang', l), lang);
    await abrir(page);
    await pontuar(page);
    await page.locator('[data-a="prox"]').click();
    for (const [w, h] of info.project.name === 'phone' ? [[360, 640], [390, 844]] : [[1024, 768], [1366, 650], [1920, 1080]]) {
      await page.setViewportSize({ width: w, height: h });
      for (const [alvo, nome] of [['.oferta.molde', ''], ['.ms-rer', '-rer']]) { // os textos mais compridos da lousa
        await page.locator(alvo).click();
        await shot(page, `mascate-${w}-${lang}${nome}`, info);
        const m = await page.evaluate(() => {
          const botoes = [...document.querySelectorAll('.mascate button')].map(b => b.getBoundingClientRect());
          const quadro = document.querySelector('.ms-quadro').getBoundingClientRect(), desc = document.querySelector('.ms-desc').getBoundingClientRect();
          return {
            rola: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight,
            vaza: desc.bottom > quadro.bottom + 1 || desc.right > quadro.right + 1,
            fora: botoes.filter(r => r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1).length,
            pequenos: botoes.filter(r => r.width < 43.9 || r.height < 43.9).length,
            estouram: [...document.querySelectorAll('.mascate [data-cabe]')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent),
          };
        });
        expect(m).toEqual({ rola: false, vaza: false, fora: 0, pequenos: 0, estouram: [] });
      }
    }
  });

test('Mascate: cada peça no lugar dela na imagem da gralha com o cavalete', async ({ page }, info) => {
  const phone = info.project.name === 'phone', [w, h] = phone ? [360, 640] : [1920, 1080];
  await page.setViewportSize({ width: w, height: h });
  await abrir(page);
  await pontuar(page);
  await page.locator('[data-a="prox"]').click();
  await page.locator('.oferta.l2').click();
  // centro x e y, em % da tela, medidos em campo-ideias/ms4 (celular e computador); a lousa (Suas Trapaças e vagas) segue a hierarquia do VEL-128
  const pecas = ['.ms-menu .ui-ic', 'h1', '.oferta.l1 .tamp', '.oferta.l2 .tamp', '.oferta.l3 .tamp', '.oferta.l4 .tamp', '.ms-acao', 'h2', '.tamps .tamp:nth-child(1)', '.ms-rer', '.seguir'];
  const REF = phone ? [[9.8, 7.3], [50, 7.3], [14.6, 43.9], [30.2, 46.7], [69.8, 46.6], [85.7, 44], [67, 94.6], [39, 83.4], [24.5, 79.4], [46.2, 51.7], [25, 94.6]]
    : [[4, 6.8], [50, 7.4], [11.6, 51.9], [19.8, 58.1], [43.2, 57.8], [51.1, 52.4], [76.4, 89.6], [72.3, 71.7], [67.8, 64.8], [29.4, 69], [29.5, 94]];
  for (const [i, s] of pecas.entries()) {
    const b = await page.locator(`.mascate ${s}`).boundingBox();
    expect.soft(Math.abs((b.x + b.width / 2) / w * 100 - REF[i][0]), `${s} x`).toBeLessThan(2);
    expect.soft(Math.abs((b.y + b.height / 2) / h * 100 - REF[i][1]), `${s} y`).toBeLessThan(2);
  }
});

test('joga até o fim da fase ou da partida', async ({ page }, info) => {
  test.setTimeout(180_000);
  const erros = vigiar(page);
  await abrir(page);
  let cartas = 0, tirou = false;
  for (let k = 0; k < 120; k++) {
    await expect(page.locator('.partida.anim')).toHaveCount(0, { timeout: 15_000 });
    if ((await page.locator('.fim').count()) || (await page.locator('[data-a="prox"]').count())) break;
    if (!tirou && cartas >= 3 && (await page.locator('.mao .num[aria-disabled="false"]').count())) { // captura com uma carta escolhida e os fantasmas à vista
      await numerada(page);
      await expect(page.locator('.fant').first()).toBeVisible();
      await shot(page, 'partida-meio', info);
      await page.keyboard.press('Escape');
      tirou = true;
    }
    let jogou = false;
    const n = await mao(page).count();
    for (let h = 0; h < n && !jogou; h++) {
      if ((await mao(page).nth(h).getAttribute('aria-disabled')) === 'true') continue;
      await mao(page).nth(h).click();
      if (await page.locator('.casa.alvo').count()) {
        await page.locator('.casa.alvo').first().click();
        jogou = true;
        cartas++;
      } else await mao(page).nth(h).click(); // sem casa para esta carta: solta
    }
    if (!jogou) { // tabuleiro cheio: descarta
      await mao(page).first().click();
      await page.locator('[data-a="desc"]').click();
    }
  }
  await expect(page.locator('.fim, [data-a="prox"]').first()).toBeVisible();
  await shot(page, 'partida-fim', info);
  expect(tirou).toBe(true);
  expect(erros).toEqual([]);
});

for (const [w, h] of [[360, 640], [390, 844]])
  for (const velha of [false, true])
    test(`cabe em ${w}x${h}${velha ? ' com a Velha do Gelo' : ''}`, async ({ page }, info) => {
      await page.setViewportSize({ width: w, height: h });
      await abrir(page, '?semente=TESTE1' + (velha ? '&velha=gelo' : ''));
      const m = await page.evaluate(() => ({
        sh: document.documentElement.scrollHeight, ih: innerHeight, sw: document.documentElement.scrollWidth, iw: innerWidth,
        fundo: document.querySelector('.acoes').getBoundingClientRect().bottom,
        pequenos: [...document.querySelectorAll('button, .casa, .tamp:not(.vazia)')].map(e => ({ e: e.className || e.tagName, r: e.getBoundingClientRect() }))
          .filter(({ r }) => r.width && r.height && (r.width < 43.9 || r.height < 43.9)).map(({ e, r }) => `${e} ${r.width}x${r.height}`),
      }));
      expect(m.sh).toBeLessThanOrEqual(m.ih);
      expect(m.sw).toBeLessThanOrEqual(m.iw);
      expect(m.fundo).toBeLessThanOrEqual(m.ih);
      expect(m.pequenos).toEqual([]);
      if (w === 390) {
        const b = await page.locator('.tabuleiro').boundingBox();
        expect(b.width / w).toBeGreaterThanOrEqual(0.66); // o # da pintura do chão da rua (campo-pe.css)
        expect(b.width / w).toBeLessThanOrEqual(0.7);
      }
      await shot(page, `partida-${w}${velha ? '-velha' : ''}`, info);
    });

test('celular em pé: cada peça no lugar dela na imagem do chão da rua', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await abrir(page);
  // centro x e y, em % da tela, medidos em campo-ideias/01b; o topo é a lousinha (referencias-design/placar-do-campo)
  const REF = { '.mn .ui-ic': [11.3, 4.2], '.barra span': [51.9, 4.2], '.lousinha': [50, 8.8], '.tamps': [50, 23.1], '.tabuleiro': [50, 45.9], '.mao .carta:first-child': [12, 74.9], '.cont.jog': [50, 83.5], '.bt.desc': [27.1, 92.6], '.baralho': [73.6, 92.6] };
  for (const [s, [x, y]] of Object.entries(REF)) {
    const b = await page.locator(s).boundingBox();
    expect.soft(Math.abs((b.x + b.width / 2) / 3.6 - x), `${s} x`).toBeLessThan(2);
    expect.soft(Math.abs((b.y + b.height / 2) / 6.4 - y), `${s} y`).toBeLessThan(2);
  }
});

test('celular em pé: a mesa da Dona Risca tem as peças no lugar e os pontos e a regra em 2 colunas, acima das tampinhas', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await abrir(page, '?semente=TESTE1&velha=risca');
  // centro x e y, em % da tela: campo-ideias/dr1, com o topo 2,4% mais alto em 9:16 para caber a regra
  const REF = { '.placa .num': [31, 15.4], '.tamps': [50, 25.2], '.tabuleiro': [50, 45.9], '.bt.desc': [26.5, 92.4], '.baralho': [73.5, 92.4] };
  for (const [s, [x, y]] of Object.entries(REF)) {
    const b = await page.locator(s).boundingBox();
    expect.soft(Math.abs((b.x + b.width / 2) / 3.6 - x), `${s} x`).toBeLessThan(2);
    expect.soft(Math.abs((b.y + b.height / 2) / 6.4 - y), `${s} y`).toBeLessThan(2);
  }
  const [trilho, regra, tamps] = await Promise.all(['.placa .prog', '.velha-l', '.tamps'].map(s => page.locator(s).boundingBox()));
  expect(regra.x).toBeGreaterThanOrEqual(trilho.x + trilho.width);
  expect(trilho.x).toBeGreaterThanOrEqual(360 * .15); // o lampião aceso fica à esquerda
  expect(regra.y + regra.height).toBeLessThanOrEqual(tamps.y + 7); // o alvo de 44px da tampinha tem folga em volta do desenho
  await expect(page.locator('.maos').first()).toBeHidden();
});

for (const [w, h] of [[360, 640], [390, 844]])
  test(`celular em pé ${w}x${h}: descartes em volta do saco, jogadas no meio e a Velha em 2 colunas na mesma lousinha`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    let comum;
    for (const q of ['', '&velha=gelo', '&velha=risca']) {
      await abrir(page, '?semente=TESTE1' + q);
      const m = await page.evaluate(() => {
        const r = s => document.querySelector(s).getBoundingClientRect(), bt = r('.bt.desc'), risca = document.querySelector('.partida.risca');
        // o pior caso: 6 descartes, 16 jogadas e a etiqueta da meta
        for (const [tipo, n] of [['desc', 6], ['jog', 16]]) document.querySelector(`.cont.${tipo} .marcas`).innerHTML = '<i class="m cheia"></i>'.repeat(n);
        document.querySelector('.placa .linha').insertAdjacentHTML('beforeend', '<span class="tag">META BATIDA</span>');
        const meio = bt.x + bt.width * (risca ? .515 : .492), meia = parseFloat(getComputedStyle(document.querySelector('.bt.desc'), '::before').width) / 2;
        const jog = r('.cont.jog'), num = r('.placa .num'), prog = r('.placa .prog'), tag = r('.placa .tag'), cruza = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
        return {
          saco: r('.cont.desc b').right <= meio - meia + 1 && r('.cont.desc .marcas').left >= meio + meia - 1,
          pedra: r('.cont.desc b').left >= bt.left && r('.cont.desc .marcas').right <= bt.right,
          jog: Math.abs(jog.x + jog.width / 2 - innerWidth / 2) < 2 && jog.left >= 0 && jog.right <= innerWidth,
          tag: !cruza(tag, num) && !cruza(tag, prog) && tag.bottom <= (risca ? r('.tamps').top + 8 : r('.lousinha').bottom),
          trilho: prog.top - num.bottom < 12,
          colunas: !document.querySelector('.velha-l') || r('.placa').right <= r('.velha-l').left + 1,
          lousa: risca ? 0 : r('.lousinha').height,
        };
      });
      expect.soft(m, q).toMatchObject({ saco: true, pedra: true, jog: true, tag: true, trilho: true, colunas: true });
      if (!q) comum = m.lousa;
      else if (m.lousa) expect(m.lousa).toBeCloseTo(comum, 0);
    }
  });

test('a lousinha: nome e regra de cada Velha cabem na moldura, no celular pequeno e no computador', async ({ page }) => {
  for (const [w, h] of [[360, 640], [1280, 720]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const lang of Object.keys(LANGS)) for (const v of ['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca']) {
      if (v === 'risca' && w < h) continue; // a mesa preta já é o quadro
      await page.addInitScript(l => localStorage.setItem('velhaco.lang', l), lang);
      await abrir(page, `?semente=TESTE1&velha=${v}`);
      const quadro = await page.locator('.lousinha').boundingBox();
      for (const s of ['.velha-l b', '.velha-l span + span']) {
        const b = await page.locator(s).boundingBox(), onde = `${w} ${lang} ${v} ${s}`;
        expect.soft(b.x, onde).toBeGreaterThanOrEqual(quadro.x + 8); // 8 = a madeira da moldura
        expect.soft(b.x + b.width, onde).toBeLessThanOrEqual(quadro.x + quadro.width - 8);
        expect.soft(b.y + b.height, onde).toBeLessThanOrEqual(quadro.y + quadro.height - 8);
      }
    }
  }
});

test('computador: uma mão da Velha, sem cruzar o tabuleiro, a regra nem o título do Extrato', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 650 });
  for (const v of ['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca']) {
    await abrir(page, `?semente=TESTE1&velha=${v}`);
    await expect(page.locator('.maos:visible'), v).toHaveCount(1);
    const m = await page.locator('.maos:visible').boundingBox();
    for (const s of ['.tabuleiro', '.velha-l', '.registro .tit']) {
      const b = await page.locator(s).boundingBox();
      const cruza = Math.min(m.x + m.width, b.x + b.width) > Math.max(m.x, b.x) && Math.min(m.y + m.height, b.y + b.height) > Math.max(m.y, b.y);
      expect.soft(cruza, `${v} ${s}`).toBe(false);
    }
  }
});

test('o chão é o da Velha da fase, no computador e no celular em pé', async ({ page }) => {
  for (const [w, h, sufixo, velhas] of [[1366, 650, 'pc', ['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca']], [390, 844, 'cel', ['gelo', 'desbotada']]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const v of velhas) {
      await abrir(page, `?semente=TESTE1&velha=${v}`);
      await expect(page.locator('.partida')).toHaveAttribute('data-chao', v);
      await expect(page.locator('html')).toHaveCSS('background-image', new RegExp(`chao-${v}-${sufixo}`));
      await expect(page.locator('.partida > .obj'), v).toBeVisible();
    }
  }
});

// '' é a fase sem Velha: a pipoca pula do caixote de milho
for (const v of ['', 'gelo', 'eclipse', 'pressa', 'desbotada', 'risca', 'reta', 'ladra']) test(`tocar no objeto do campo (${v || 'milho'}) solta o efeito e não mexe na partida`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const [w, h] of [[1366, 650], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await abrir(page, '?semente=TESTE1' + (v && `&velha=${v}`));
    const o = page.locator('.partida > .obj'), b = await o.boundingBox(), vazias = await page.locator('.casa.vazia').count();
    if (v === 'risca' && w < 500) { await expect(o).toBeHidden(); continue; }
    await expect(page.locator('.faixa-fase')).toHaveCount(0);
    await o.click({ position: { x: b.width * .4, y: b.height * .7 } });
    await expect(o).toHaveClass('obj mexe');
    if (v !== 'gelo') expect(await o.evaluate(e => getComputedStyle(e, '::after').backgroundImage)).toContain(`fx-${v || 'milho'}`);
    await expect(o).toHaveClass('obj'); // acabou sozinho
    await expect(page.locator('.casa.vazia')).toHaveCount(vazias);
  }
});

test('o campo da Dona Risca equipado vale nas fases sem Velha', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('velhaco.col', JSON.stringify({ v: 1, ach: ['risca'], campo: 'risca' })));
  for (const [w, h, fundo] of [[1366, 650, /chao-sombra-pc/], [390, 844, /risca-pano/]]) {
    await page.setViewportSize({ width: w, height: h });
    await abrir(page);
    await expect(page.locator('.partida')).toHaveAttribute('data-chao', 'premio');
    await expect(page.locator('html')).toHaveCSS('background-image', fundo);
    await expect(page.locator('.velha-l')).toHaveCount(0);
  }
});

for (const campo of ['lousa', 'pano', 'cordel', 'caju', 'barco', 'quintal', 'fe']) test(`campo comprado (${campo}): fundo, objeto que reage e nada sobre o tabuleiro; contra a Velha vale o chão dela`, async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(c => localStorage.setItem('velhaco.col', JSON.stringify({ v: 1, decks: { fe: { slots: [] } }, campos: [c], campo: c })), campo);
  for (const [w, h, sufixo] of [[1366, 650, 'pc'], [390, 844, 'cel'], [360, 640, 'cel']]) {
    await page.setViewportSize({ width: w, height: h });
    await abrir(page);
    await expect(page.locator('.partida')).toHaveAttribute('data-chao', campo);
    await expect(page.locator('html')).toHaveCSS('background-image', new RegExp(`chao-${campo}-${sufixo}`));
    await expect(page.locator('.faixa-fase')).toHaveCount(0);
    await shot(page, `campo-${campo}-${w}`, info);
    const caixa = s => page.locator(s).first().boundingBox(), tab = await caixa('.tabuleiro'), o = page.locator('.partida > .obj'), b = await o.boundingBox();
    for (const s of ['.tamps', '.placa']) { const t = await caixa(s); expect.soft(t.x >= tab.x + tab.width || t.x + t.width <= tab.x || t.y + t.height <= tab.y + 1, s).toBe(true); }
    expect(b.x >= -1 && b.x + b.width <= w + 1 && b.y >= 0).toBe(true);
    await o.click({ position: { x: b.width * .5, y: b.height * .55 } });
    await expect(o).toHaveClass('obj mexe');
    expect(await o.evaluate(e => getComputedStyle(e, '::after').backgroundImage)).toContain(`fx-${campo}`);
    await expect(o).toHaveClass('obj');
  }
  await abrir(page, '?semente=TESTE1&velha=gelo');
  await expect(page.locator('.partida')).toHaveAttribute('data-chao', 'gelo');
});

for (const [w, h, velha] of [[1920, 1080, false], [1920, 1080, true], [1366, 650, true], [1024, 768, true]])
  for (const lang of w === 1920 ? ['pt'] : Object.keys(LANGS))
    test(`computador ${w}x${h}${velha ? ' com Velha' : ''} (${lang})`, async ({ page }, info) => {
      await page.setViewportSize({ width: w, height: h });
      await page.addInitScript(l => localStorage.setItem('velhaco.lang', l), lang);
      await abrir(page, '?semente=TESTE1' + (velha ? '&velha=gelo' : ''));
      await numerada(page);
      await page.locator('.casa.alvo').first().click();
      await numerada(page);
      await shot(page, `computador-${w}${velha ? '-velha' : ''}-${lang}`, info);
      const m = await page.evaluate(() => {
        const r = s => { const e = document.querySelector(s); return e?.getClientRects().length ? e.getBoundingClientRect() : null; }, tab = r('.tabuleiro'), mao = r('.mao');
        const pecas = ['.placa .num', '.placa .prog', '.barra span', '.barra b', '.velha-l', '.tamps', '.ave', '.fala', '.previa .msg', '.bt.desc', '.cont.jog', '.cont.jog .marcas', '.cont.desc b', '.cont.desc .marcas', '.registro', '.baralho', '.aj', '.mn', '.tabuleiro', '.mao .carta:first-child', '.mao .carta:last-child'].flatMap(s => (r(s) ? [[s, r(s)]] : []));
        const junto = ['.cont.jog .cont.jog .marcas', '.bt.desc .cont.desc b', '.bt.desc .cont.desc .marcas']; // os riscos são do próprio contador; os descartes ficam sobre a pedra
        const cruza = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        const perc = s => { const b = r(s); return [(b.left + b.width / 2) / innerWidth, (b.top + b.height / 2) / innerHeight, b.width / innerWidth].map(v => v * 100); };
        return {
          rolou: scrollY, rola: document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth,
          tab: tab.height / innerHeight, quadrado: Math.abs(tab.width - tab.height) < 1, casa: r('.casa').width, carta: document.querySelector('.mao .carta').offsetWidth, mao: mao.bottom <= innerHeight && mao.top >= tab.bottom,
          batem: pecas.flatMap(([s, a], i) => pecas.slice(i + 1).filter(([z, b]) => cruza(a, b) && !junto.includes(`${s} ${z}`)).map(([z]) => `${s} ${z}`)),
          lugar: Object.fromEntries(['.lousinha', '.tamps', '.tabuleiro', '.bt.desc', '.baralho', '.registro .tit', '.cont.jog', '.cont.desc b', '.cont.desc .marcas'].map(s => [s, perc(s)])),
          cortados: [...document.querySelectorAll('.velha-l span + span, .previa')].filter(e => e.scrollHeight > e.clientHeight + 2).map(e => e.className || e.textContent),
          estouram: [...document.querySelectorAll('.partida [data-cabe]')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent),
        };
      });
      expect(m).toMatchObject({ rolou: 0, rola: false, quadrado: true, mao: true, batem: [], cortados: [], estouram: [] });
      expect(m.tab).toBeCloseTo(Math.min(0.6, 0.37 * w / h), 2);
      // sem o título DESCARTES: o número e os riscos ficam em volta do saco, e o nome do botão continua dizendo quantos restam
      await expect(page.locator('.cont.desc .tit')).toBeHidden();
      await expect(page.locator('.bt.desc')).toHaveAccessibleName(/\(\d+\)/);
      if (w === 1920) {
        expect(m.casa).toBeGreaterThan(205);
        expect(m.carta).toBeCloseTo(161, -1);
        // centro x, centro y e largura, em % da tela, medidos em campo-ideias/01f (as jogadas mudam de largura com o número: só o centro)
        const REF = { '.lousinha': [15.6, 25.6, 26.8], '.tamps': [16, 58.8, 26.1], '.tabuleiro': [50, 39.3, 33.8], '.bt.desc': [13, 85.8, 21.6], '.baralho': [87, 85.8, 22], '.registro .tit': [84.5, 15.8, 10.6], '.cont.jog': [86.4, 58.3], '.cont.desc b': [7.8, 88.4], '.cont.desc .marcas': [18.3, 88.4] };
        for (const [s, v] of Object.entries(REF)) v.forEach((x, i) => expect.soft(Math.abs(m.lugar[s][i] - x), `${s} ${i}`).toBeLessThan(0.8));
      }
    });

test('quadro de pausa: interruptores guardam a escolha, as regras abrem e voltam, Esc fecha', async ({ page }, info) => {
  const erros = vigiar(page);
  await abrir(page);
  const lido = k => page.evaluate(x => localStorage.getItem(x), k);
  await page.locator('[data-a="pausa"]').click();
  const q = page.locator('dialog[open]'), sw = a => q.locator(`[data-a="${a}"]`);
  await expect(q.locator('h2')).toHaveText('PAUSA');
  await expect(q.locator('.fr-topo p')).toHaveText('FASE 1/8');
  await shot(page, 'pausa', info);
  await expect(sw('dicas')).toHaveAttribute('aria-checked', 'true');
  await expect(sw('dicas')).toHaveCSS('background-image', /troca-on/); // sem palavra: o desenho diz o estado
  await sw('dicas').click();
  await expect(sw('dicas')).toHaveAttribute('aria-checked', 'false');
  await expect(sw('dicas')).toHaveCSS('background-image', /troca-off/);
  expect(await lido('velhaco.dicas')).toBe('0');
  await sw('mus').click(); // Música desligada = volume 0; ligar volta ao último
  await expect(sw('mus')).toHaveAttribute('aria-checked', 'false');
  expect(await lido('velhaco.vol.mus')).toBe('0');
  await sw('mus').click();
  await expect(sw('mus')).toHaveAttribute('aria-checked', 'true');
  expect(+(await lido('velhaco.vol.mus'))).toBeGreaterThan(0);
  await expect(sw('rapido')).toHaveAttribute('aria-checked', 'true'); // sem escolha, segue o aparelho (os testes pedem menos movimento)
  await sw('rapido').click();
  await expect(sw('rapido')).toHaveAttribute('aria-checked', 'false');
  expect(await lido('velhaco.anim')).toBe('1');
  await expect(page.locator('html')).toHaveClass(/com-mov/); // a escolha vale mais que o aparelho
  await sw('rapido').click();
  await expect(sw('rapido')).toHaveAttribute('aria-checked', 'true');
  expect(await lido('velhaco.anim')).toBe('2');
  await sw('regras').click(); // das regras volta para a pausa
  await expect(q).toContainText('REGRAS E FORMAS');
  await expect(q.locator('.ui-forma')).toHaveCount(5);
  await shot(page, 'regras', info);
  await q.locator('[data-a="fechar-r"]').click();
  await expect(q.locator('.fr-topo p')).toHaveText('FASE 1/8');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('[data-a="pausa"]')).toBeFocused();
  await page.locator('[data-a="ajuda"]').click(); // o ? abre as regras direto
  await expect(page.locator('dialog[open]')).toContainText('REGRAS E FORMAS');
  await page.locator('[data-a="fechar-r"]').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  expect(erros).toEqual([]);
});

test('o extrato da fase traz a pontuação, a maior forma, as parcelas e o total', async ({ page }) => {
  await abrir(page);
  await pontuar(page);
  const f = page.locator('.fasefim .extrato');
  await expect(f).toContainText('EXTRATO DA FASE');
  await expect(f).toContainText('META BATIDA • APROVADO');
  await expect(f).toContainText(/Pontuação alcançada: \d+ pts \(Meta: \d+\)/);
  await expect(f).toContainText(/Maior forma: .+ \(\+\d+ pts\)/);
  await expect(f).toContainText('TOTAL RECEBIDO');
  await expect(f.locator('[data-a="prox"]')).toBeVisible();
  await expect(page.locator('.registro li').first()).toHaveText(/^\D.*\+[\d.]+$/); // o Extrato do computador: a forma e os pontos
});

test('celular: a frase de instrução some depois da 1ª carta, e escolher uma carta não escreve nada', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone');
  await abrir(page);
  const faixa = page.locator('.previa .msg');
  await expect(faixa).toHaveText('Escolha uma carta e depois uma casa.');
  await numerada(page);
  await expect(faixa).toHaveText('Escolha uma carta e depois uma casa.');
  await page.locator('.casa.alvo').first().click();
  await expect(page.locator('.partida.anim')).toHaveCount(0);
  await expect(faixa).toHaveText('');
  await numerada(page);
  await expect(faixa).toHaveText('');
});

test('joga uma carta só com o teclado', async ({ page }) => {
  await abrir(page);
  const h = await mao(page).evaluateAll(cs => cs.findIndex(c => c.classList.contains('num')));
  await page.keyboard.press(String(h + 1));
  await expect(mao(page).nth(h)).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.casa[tabindex="0"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.casa[data-i="1"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(jogadas(page)).toHaveText('11');
  await expect(page.locator('.casa[data-i="1"] .carta')).toHaveCount(1);
  await expect(page.locator('.casa[data-i="1"]')).toBeFocused(); // o foco não se perde ao redesenhar
});

for (const lang of Object.keys(LANGS))
  test(`nenhum texto da partida estoura em 360 (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.addInitScript(l => localStorage.setItem('velhaco.lang', l), lang);
    await abrir(page, '?semente=TESTE1&velha=gelo');
    const r = await page.evaluate(() => [...document.querySelectorAll('.partida [data-cabe]')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 4).map(e => e.textContent));
    expect(r).toEqual([]);
  });

test('o Molde comprado vira a tampinha azul, e tocar nela diz qual é', async ({ page }, info) => {
  const erros = vigiar(page);
  await abrir(page);
  await expect(page.locator('.tamps .moldes')).toHaveCount(0); // sem Molde, nada
  await pontuar(page);
  await page.locator('[data-a="prox"]').click();
  await page.locator('.oferta.molde').click();
  await page.locator('.ms-acao').click();
  while (await page.locator('.seguir').count()) await page.locator('.seguir').click();
  const molde = page.locator('.tamps .moldes');
  await expect(molde.locator('.nv')).toHaveText('1');
  await molde.click();
  await expect(page.locator('.balao .bl-d')).toHaveCount(1);
  await expect(page.locator('.balao .bl-d')).toContainText('Nv 1');
  await expect(page.locator('.balao')).toBeInViewport({ ratio: 1 });
  await shot(page, 'partida-moldes', info);
  await page.keyboard.press('Escape');
  await expect(page.locator('.balao')).toHaveCount(0);
  await expect(molde).toBeFocused();
  expect(erros).toEqual([]);
});

test('a tampinha que agiu ganha a etiqueta, sem cobrir casa nenhuma', async ({ page }, info) => {
  // partida salva em que o Mascate só oferece o Estilingue (mult), que age em toda forma
  await page.addInitScript(p => {
    sessionStorage.setItem('velhaco.titulo', '1');
    const ja = { 'velhaco.abertura': '1', 'velhaco.tutdone': '1', 'velhaco.dicas': '1', 'velhaco.partida': p };
    if (!sessionStorage.getItem('pronto')) for (const [k, v] of Object.entries(ja)) localStorage.setItem(k, v);
    sessionStorage.setItem('pronto', '1');
  }, JSON.stringify({ v: ENGINE_VERSION, seed: 'TESTE1', opts: { pool: ['mult'] }, actions: [], ms: 0 }));
  await page.goto('/');
  await page.locator('[data-a="cont"]').click();
  await pontuar(page);
  await page.locator('[data-a="prox"]').click();
  await page.locator('.oferta:not(.molde)').first().click();
  await page.locator('.ms-acao').click();
  await expect(page.locator('.mascate .tamp[data-m]')).toHaveCount(1);
  while (await page.locator('.seguir').count()) await page.locator('.seguir').click();
  await pontuar(page);
  await expect(page.locator('.partida.anim')).toHaveCount(0);
  const etiqueta = page.locator('.tamps .tamp.agiu .val');
  await expect(etiqueta).toHaveText('+1');
  await expect(etiqueta).toBeVisible();
  await shot(page, 'partida-tampinha', info);
  const cobre = await etiqueta.evaluate(e => {
    const a = e.getBoundingClientRect();
    return [...document.querySelectorAll('.casa')].filter(c => { const b = c.getBoundingClientRect(); return Math.min(a.right, b.right) - Math.max(a.left, b.left) > .5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > .5; }).length;
  });
  expect(cobre).toBe(0);
});
