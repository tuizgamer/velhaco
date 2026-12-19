// Roteador mínimo: nome → montar(el, params, ir), que pode devolver uma função de limpeza.
// Uma tela nunca importa outra: pede a próxima por `ir`.
export function criarRota(telas, el) {
  let limpa;
  const ir = (nome, params = {}) => {
    if (typeof limpa === 'function') limpa();
    el.replaceChildren();
    limpa = telas[nome](el, params, ir);
  };
  return ir;
}
