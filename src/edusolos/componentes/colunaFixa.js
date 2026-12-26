/**
 * Colunas que acompanham a rolagem (classe .col-fixa, com position: sticky no CSS).
 * Se a coluna cabe na tela, fica presa a 16 px do topo. Se é mais alta que a tela, o "top"
 * fica negativo na medida certa para que, rolando até o fim, a base dela também apareça.
 */
export function vigiaColunasFixas() {
  if (typeof window === 'undefined') return () => {};
  let quadro = 0;
  const ajusta = () => {
    quadro = 0;
    const esc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--esc')) || 1;
    const alto = window.innerHeight / esc;
    document.querySelectorAll('.edusolos-app .col-fixa').forEach((el) => {
      const top = Math.min(16, alto - el.offsetHeight - 16);
      el.style.setProperty('--col-top', top + 'px');
    });
  };
  const agenda = () => {
    if (!quadro) quadro = requestAnimationFrame(ajusta);
  };
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(agenda);
  const mo = new MutationObserver(() => {
    if (ro) document.querySelectorAll('.edusolos-app .col-fixa').forEach((el) => ro.observe(el));
    agenda();
  });
  mo.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', agenda);
  agenda();
  return () => {
    mo.disconnect();
    ro?.disconnect();
    window.removeEventListener('resize', agenda);
    if (quadro) cancelAnimationFrame(quadro);
  };
}
