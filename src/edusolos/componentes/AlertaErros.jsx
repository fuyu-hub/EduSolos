import { useEffect } from 'react';
import { avisar } from '../logica/avisos.ts';

/** Quando um campo passa a estar errado (aria-invalid), mostra o motivo num aviso vermelho. Não repete o mesmo texto em 8 s. */
export function AlertaErros() {
  useEffect(() => {
    const vistos = new Map();
    const olha = (el) => {
      if (!(el instanceof HTMLElement) || el.getAttribute('aria-invalid') !== 'true') return;
      const id = el.getAttribute('aria-describedby');
      const txt = (id && document.getElementById(id)?.textContent) || '';
      const lab = el.id && document.querySelector('label[for="' + el.id + '"]');
      let rot = '';
      if (lab) {
        const c = lab.cloneNode(true);
        c.querySelectorAll('.dica, button').forEach((n) => n.remove());
        rot = c.textContent.trim();
      }
      const msg = (rot ? rot + ': ' : '') + txt.trim();
      if (!txt.trim()) return;
      const agora = Date.now();
      if (agora - (vistos.get(msg) || 0) < 8000) return;
      vistos.set(msg, agora);
      avisar(msg, 5000, true);
    };
    const mo = new MutationObserver((lista) => lista.forEach((m) => olha(m.target)));
    mo.observe(document.body, { attributes: true, attributeFilter: ['aria-invalid'], subtree: true });
    return () => mo.disconnect();
  }, []);
  return null;
}
