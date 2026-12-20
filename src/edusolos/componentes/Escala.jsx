import { useEffect, useRef } from 'react';

/** Largura de projeto: o layout é sempre desenhado como se a janela tivesse 1920 px de largura. */
const BASE = 1920;
const MIN = 0.75;
const MAX = 1.5;
/** Abaixo disso (celular e tablet) o layout responsivo trabalha com a largura real, sem escala. */
const SO_COMPUTADOR = 1000;

export const fatorEscala = (largura) =>
  largura < SO_COMPUTADOR ? 1 : Math.min(MAX, Math.max(MIN, largura / BASE));

/**
 * Escala fixa: o app ocupa sempre a mesma fração da janela, qualquer que seja o zoom do navegador
 * ou a escala do Windows. Em 1536 px de largura (notebook a 125%) o resultado é o mesmo de 80% de zoom em 1920 px.
 * --vh100 é a altura útil já corrigida pela escala; --esc é o fator.
 */
export function Escala({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const atualiza = () => {
      const f = fatorEscala(window.innerWidth);
      if (ref.current) ref.current.style.zoom = f === 1 ? '' : String(f);
      const raiz = document.documentElement.style;
      raiz.setProperty('--vh100', `${window.innerHeight / f}px`);
      raiz.setProperty('--esc', String(f));
    };
    atualiza();
    window.addEventListener('resize', atualiza);
    return () => window.removeEventListener('resize', atualiza);
  }, []);

  return (
    <div className="escala" ref={ref}>
      {children}
    </div>
  );
}
