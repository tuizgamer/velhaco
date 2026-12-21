// Roteador mínimo: nome → montar(el, params, ir), que pode devolver uma função de limpeza.
// Uma tela nunca importa outra: pede a próxima por `ir`.
// aoIr(nome) avisa a troca de tela.
export function criarRota(telas, el, aoIr) {
  let limpa;
  const ir = (nome, params = {}) => {
    if (typeof limpa === 'function') limpa();
    el.replaceChildren();
    aoIr(nome);
    limpa = telas[nome](el, params, ir);
  };
  return ir;
}
