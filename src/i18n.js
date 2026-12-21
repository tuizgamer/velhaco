// Idiomas: ver src/content/lang/index.js (registro único) e docs/TRADUCAO.md. Módulo sem DOM, exceto aplicarIdioma.
// O engine pode usar t() só para texto de exibição (nunca para validar); o servidor fica com pt.
// Textos no formato ICU MessageFormat, só este subconjunto: {n}, {n, number} e {n, plural, =0 {…} one {# …} other {# …}}.
// shortcut: todos os idiomas vão no mesmo pacote (~25 KB cada); passar a carregar sob demanda quando passarem de uns 6.
import { LANGS } from './content/lang/index.js';

const PADRAO = 'pt', RESERVA = 'en';
let lang = PADRAO, fmt = fmtDe(PADRAO);
function fmtDe(l) {
  try { return { pr: new Intl.PluralRules(l), nfs: new Map(), l }; } catch { return fmtDe(PADRAO); }
}
export const setLang = l => { lang = l; fmt = fmtDe(l); };
export const getLang = () => lang;

// número no formato do idioma atual (as instâncias ficam guardadas)
export function num(n, opcoes) {
  const k = opcoes ? JSON.stringify(opcoes) : '';
  let nf = fmt.nfs.get(k);
  if (!nf) fmt.nfs.set(k, nf = new Intl.NumberFormat(fmt.l, opcoes));
  return Number.isFinite(+n) ? nf.format(n) : String(n);
}

// Texto -> lista de partes: string | { v } | { v, num } | { v, casos } | { hash }. Lança se estiver malformado.
export function compilar(src) {
  let i = 0;
  const falha = () => { throw new SyntaxError(`mensagem malformada na posição ${i}: ${src}`); };
  const espaco = () => { while (/\s/.test(src[i] ?? '')) i++; };
  const palavra = re => { const m = re.exec(src.slice(i)); if (!m) falha(); i += m[0].length; return m[0]; };
  function texto(emPlural) { // lê até '}' (que fica) ou o fim
    const partes = []; let s = '';
    const solta = () => { if (s) partes.push(s); s = ''; };
    while (i < src.length && src[i] !== '}') {
      if (src[i] === '{') { solta(); partes.push(arg()); } else if (src[i] === '#' && emPlural) { solta(); partes.push({ hash: 1 }); i++; } else s += src[i++];
    }
    solta();
    return partes;
  }
  function arg() {
    i++; espaco();
    const v = palavra(/^\w+/); espaco();
    if (src[i] === '}') { i++; return { v }; }
    if (src[i++] !== ',') falha();
    espaco();
    const tipo = palavra(/^\w+/); espaco();
    if (tipo === 'number') { if (src[i++] !== '}') falha(); return { v, num: 1 }; }
    if (tipo !== 'plural' || src[i++] !== ',') falha();
    const casos = {};
    for (espaco(); src[i] !== '}'; espaco()) {
      if (i >= src.length) falha();
      const sel = palavra(/^(=\d+|zero|one|two|few|many|other)/); espaco();
      if (src[i++] !== '{' || sel in casos) falha();
      casos[sel] = texto(true);
      if (src[i++] !== '}') falha();
    }
    i++;
    if (!casos.other) falha();
    return { v, casos };
  }
  const r = texto(false);
  if (i < src.length) falha(); // '}' solta
  return r;
}

function montar(partes, vars, n) {
  let s = '';
  for (const p of partes) {
    if (typeof p === 'string') s += p;
    else if (p.hash) s += num(n);
    else if (vars?.[p.v] == null) s += `{${p.v}}`; // variável que faltou fica à vista
    else if (p.casos) {
      const x = +vars[p.v];
      s += montar(p.casos['=' + x] ?? p.casos[Number.isFinite(x) ? fmt.pr.select(x) : 'other'] ?? p.casos.other, vars, x);
    } else s += p.num ? num(vars[p.v]) : vars[p.v];
  }
  return s;
}

const cache = new Map(); // texto -> partes (ou null se malformado)
export const t = (key, vars) => {
  const src = LANGS[lang]?.textos[key] ?? LANGS[PADRAO].textos[key] ?? key;
  if (!src.includes('{')) return src;
  let c = cache.get(src);
  if (c === undefined) { try { c = compilar(src); } catch { c = null; } cache.set(src, c); }
  return c ? montar(c, vars) : src; // malformado: sai o texto cru, a tela não cai
};

// Idioma salvo (se existir no registro) > preferências do navegador, na ordem (pt-BR exato, depois só pt) > en.
export function escolherIdioma(salvo, preferidos = []) {
  if (typeof salvo === 'string' && Object.hasOwn(LANGS, salvo)) return salvo;
  const chaves = Object.keys(LANGS), acha = c => chaves.find(k => k.toLowerCase() === c.toLowerCase());
  for (const p of preferidos) {
    const c = String(p);
    const k = acha(c) ?? acha(c.split('-')[0]);
    if (k) return k;
  }
  return RESERVA;
}

// Troca o idioma e o <html lang dir> num lugar só.
export function aplicarIdioma(l) {
  setLang(l);
  const h = globalThis.document?.documentElement;
  if (h) { h.lang = l; h.dir = LANGS[l]?.dir ?? 'ltr'; }
}
