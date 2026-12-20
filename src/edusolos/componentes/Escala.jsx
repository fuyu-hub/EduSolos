import { useEffect } from 'react';

export function escalaPara() {
  return 1;
}

/**
 * Define a altura útil real da janela (--vh100) sem aplicar CSS zoom forçado,
 * para não quebrar position: sticky, fontes mínimas nem o zoom nativo do navegador.
 */
export function Escala({ children }) {
  useEffect(() => {
    const atualiza = () => {
      document.documentElement.style.setProperty('--vh100', `${window.innerHeight}px`);
    };
    atualiza();
    window.addEventListener('resize', atualiza);
    return () => window.removeEventListener('resize', atualiza);
  }, []);

  return <div className="escala">{children}</div>;
}
