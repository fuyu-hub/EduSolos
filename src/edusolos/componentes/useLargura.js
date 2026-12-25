import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Largura do elemento em px de layout (a mesma unidade do tamanho das letras), acompanhando mudanças.
 * Os gráficos em SVG usam essa largura para se desenhar 1:1 quando o espaço é estreito: assim o texto
 * fica com os 14 px de verdade no celular, em vez de encolher junto com a figura.
 */
export function useLargura(inicial = 860) {
  const ref = useRef(null);
  const [largura, setLargura] = useState(inicial);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const mede = () => {
      const w = el.clientWidth;
      if (w > 0) setLargura((a) => (Math.abs(a - w) >= 2 ? w : a));
    };
    mede();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const obs = new ResizeObserver(mede);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, largura];
}
