// Bola e Xis desenhados (PRD §16.3): antes do número na faixa da conta e antes da palavra nos textos. Claro ou escuro vem de --bola/--xis do contexto (ui.css).
import { getLang } from '../i18n.js';

export const bola = () => '<i class="simb bola" aria-hidden="true"></i>';
export const xis = () => '<i class="simb xis" aria-hidden="true"></i>';

// os termos de cada idioma (en: Os, Xs e o "+1 X"); o grupo 1 é a Bola, o resto é Xis
const TERMOS = { pt: /(?<!\p{L})(?:(Bolas?)|Xis)(?!\p{L})/gu, en: /(?<!\p{L})(?:(Os)|Xs|(?<=\d )X)(?!\p{L})/gu, es: /(?<!\p{L})(?:(Bolas?)|Equis)(?!\p{L})/gu };
// html já escapado: só mexe no texto, nunca dentro das tags
export const comSimbolos = html => html.replace(/<[^>]*>|[^<]+/g, x => (x[0] === '<' ? x
  : x.replace(TERMOS[getLang()], (nome, ehBola) => `<span class="simbn">${ehBola ? bola() : xis()}${nome}</span>`)));
