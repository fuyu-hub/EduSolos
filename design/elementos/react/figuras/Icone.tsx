import type { SVGProps } from 'react';
import type { ModoId } from '../dados/modos';

const TRACOS: Record<ModoId, string> = {
  aprender: 'M12 6c-2-1.5-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v13.5',
  calcular: 'M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1',
  ensaiar: 'M10 3h4M11 3v6l-5.5 9.5A1.7 1.7 0 0 0 7 21h10a1.7 1.7 0 0 0 1.5-2.5L13 9V3M8 15h8',
};

/** Ícone de linha de um modo. Herda a cor do texto. */
export function Icone({ nome, tamanho = 21, traco = 1.9, ...svg }: SVGProps<SVGSVGElement> & { nome: ModoId; tamanho?: number; traco?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...svg}>
      <path d={TRACOS[nome]} />
    </svg>
  );
}
