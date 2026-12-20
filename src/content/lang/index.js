// Registro único de idiomas. Para acrescentar um: crie <código>.json (mesmas chaves do pt.json) e uma linha aqui.
// Os códigos já salvos no aparelho do jogador ('velhaco.lang') não mudam. Guia: docs/TRADUCAO.md.
import pt from './pt.json' with { type: 'json' };
import en from './en.json' with { type: 'json' };
import es from './es.json' with { type: 'json' };

export const LANGS = {
  pt: { nome: 'Português', dir: 'ltr', textos: pt },
  en: { nome: 'English', dir: 'ltr', textos: en },
  es: { nome: 'Español', dir: 'ltr', textos: es },
};
