// Todo texto ou valor que entra em innerHTML passa por aqui.
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// texto do dicionário com <b> confiável: escapa tudo e devolve só as tags <b>
export const rico = s => esc(s).replace(/&lt;(\/?)b&gt;/g, '<$1b>');
