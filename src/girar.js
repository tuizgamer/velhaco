// Celular só em pé: de lado (toque + paisagem + baixo) o quadro #girar cobre o jogo, que segue vivo por baixo (inert).
// A condição é a mesma de girar.css. O texto vem de t() a cada vez que o aviso aparece, para valer o idioma de agora.
import { t } from './i18n.js';

const MQ = '(orientation: landscape) and (max-height: 599px) and (pointer: coarse)';

export function montarGirar() {
  const el = document.getElementById('girar'), mq = matchMedia(MQ);
  if (!el) return;
  const alvos = ['tela', 'aviso'].map(id => document.getElementById(id));
  const sync = () => {
    if (mq.matches) el.querySelector('.ui-titulo').textContent = t('girar.t');
    for (const a of alvos) if (a) a.inert = mq.matches;
  };
  mq.addEventListener('change', sync);
  sync();
}
