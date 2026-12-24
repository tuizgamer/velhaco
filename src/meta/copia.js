// Código de progresso (Meu progresso): o que é do jogo vira texto e volta. Preferências e menu DEV ficam de fora.
// Funções puras sobre um armazém (localStorage ou parecido); os carregadores de meta/ validam o conteúdo de novo.
const CHAVES = ['abertura', 'bank', 'bosses', 'col', 'final', 'num', 'partida', 'played', 'tutcaps', 'tutdone', 'usadas'].map(k => 'velhaco.' + k);
const PREFIXO = 'VELHACO1.', MAXIMO = 200000;
const objeto = x => !!x && typeof x === 'object' && !Array.isArray(x);
const TIPOS = { col: objeto, num: objeto, partida: objeto, bosses: Array.isArray };

export function exportar(armazem) {
  const o = {};
  for (const k of CHAVES) { const v = armazem.getItem(k); if (v !== null) o[k] = v; }
  const bytes = new TextEncoder().encode(JSON.stringify(o));
  return PREFIXO + btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

// texto colado → objeto { chave: texto } ou null
export function ler(texto) {
  if (typeof texto !== 'string' || texto.length > 2 * MAXIMO) return null;
  const t = texto.replace(/\s/g, '');
  if (t.length > MAXIMO || !t.startsWith(PREFIXO) || !/^[\w-]+$/.test(t.slice(PREFIXO.length))) return null;
  try {
    const bin = atob(t.slice(PREFIXO.length).replaceAll('-', '+').replaceAll('_', '/'));
    const o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    if (!objeto(o)) return null;
    for (const [k, v] of Object.entries(o)) {
      if (!CHAVES.includes(k) || typeof v !== 'string') return null;
      const tipo = TIPOS[k.slice(8)];
      if (tipo && !tipo(JSON.parse(v))) return null;
      if (k === 'velhaco.bank' && !(/^\d+$/.test(v) && Number.isSafeInteger(Number(v)))) return null;
    }
    return o;
  } catch { return null; }
}

// troca o progresso pelo do código (chave que não veio sai do aparelho); se uma gravação falhar, tudo volta como estava
export function trazer(armazem, o) {
  let antes;
  const por = pares => { for (const [k, v] of pares) armazem.setItem(k, v); };
  const limpar = () => CHAVES.forEach(k => armazem.removeItem(k));
  try { antes = CHAVES.map(k => [k, armazem.getItem(k)]).filter(([, v]) => v !== null); } catch { return false; }
  try {
    limpar();
    por(CHAVES.filter(k => Object.hasOwn(o, k)).map(k => [k, o[k]]));
    return true;
  } catch {
    try { limpar(); por(antes); } catch { /* armazenamento perdido no meio: não há o que fazer */ }
    return false;
  }
}

// tudo o que é do jogo, preferências também; as escolhas do menu DEV ficam
export function apagar(armazem) {
  const chaves = Array.from({ length: armazem.length }, (_, i) => armazem.key(i));
  for (const k of chaves) if (k.startsWith('velhaco.') && !k.startsWith('velhaco.dev.')) armazem.removeItem(k);
}
