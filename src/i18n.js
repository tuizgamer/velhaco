// Idiomas: pt (padrão), en, es. Módulo puro (sem DOM): quem escolhe o idioma é a UI, que chama setLang.
// O engine pode usar t() só para texto de exibição (nunca para validar); o servidor fica com pt.
import pt from './content/lang/pt.js';
import en from './content/lang/en.js';
import es from './content/lang/es.js';

const DICT = { pt, en, es };
let lang = 'pt';
export const setLang = l => { lang = l; };
export const getLang = () => lang;
export const t = (key, vars) =>
  (DICT[lang]?.[key] ?? pt[key] ?? key).replace(/\{(\w+)\}/g, (m, k) => vars?.[k] ?? m);
export { DICT };
