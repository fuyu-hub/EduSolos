import type { ReactNode, SVGProps } from 'react';
import type { AssuntoId } from '../dados/assuntos';

/** Figuras largas (240 × 120), usadas nos cartões de assunto. */
const LARGAS: Record<AssuntoId, ReactNode> = {
  indices: (
    <>
      <circle cx="120" cy="60" r="56" fill="#ffc83d" />
      <path d="M112 20A41 41 0 0 0 112 100ZM128 20A41 41 0 0 1 128 100Z" fill="#14213d" />
      <path d="M176 60H214" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
      <circle cx="218" cy="60" r="11" fill="#fff" />
    </>
  ),
  granulometria: (
    <>
      <circle cx="46" cy="66" r="40" fill="#8db5ff" />
      <circle cx="118" cy="78" r="27" fill="#ffc83d" />
      <circle cx="170" cy="88" r="16" fill="#fff" />
      <circle cx="203" cy="94" r="9" fill="#8db5ff" />
      <circle cx="224" cy="98" r="4" fill="#ffc83d" />
    </>
  ),
  compactacao: (
    <>
      <path d="M20 104C70 10 160 4 222 104" stroke="#ffc83d" strokeWidth="10" fill="none" strokeLinecap="round" />
      <circle cx="122" cy="31" r="15" fill="#ff7a45" />
    </>
  ),
  tensoes: (
    <>
      <rect x="20" y="8" width="200" height="30" rx="6" fill="#ffc83d" />
      <rect x="20" y="42" width="200" height="30" rx="6" fill="#ff7a45" />
      <rect x="20" y="76" width="200" height="34" rx="6" fill="#14213d" />
      <path d="M180 14V96M166 82L180 98L194 82" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  acrescimo: (
    <>
      <path d="M60 26C40 100 80 118 120 118S200 100 180 26Z" fill="#ff9d73" />
      <path d="M82 26C74 76 96 88 120 88S166 76 158 26Z" fill="#f4632f" />
      <rect x="80" y="6" width="80" height="22" rx="4" fill="#14213d" />
    </>
  ),
  recalque: (
    <>
      <rect x="90" y="8" width="60" height="66" rx="5" fill="#14213d" />
      <path d="M14 62H70Q84 62 92 74T120 88T148 74T170 62H226V112H14Z" fill="#7a68e0" />
    </>
  ),
  cisalhamento: (
    <>
      <path d="M30 14H190L150 58H30Z" fill="#14213d" />
      <path d="M62 70H206V112H22L62 70Z" fill="#f4632f" />
    </>
  ),
};

/** Figuras quadradas (120 × 120), usadas nas ferramentas de Calcular. */
const QUADRADAS: Partial<Record<AssuntoId, ReactNode>> = {
  indices: (
    <>
      <circle cx="60" cy="60" r="42" fill="#ffc83d" />
      <path d="M54 30A31 31 0 0 0 54 90ZM66 30A31 31 0 0 1 66 90Z" fill="#14213d" />
    </>
  ),
  granulometria: (
    <>
      <circle cx="36" cy="46" r="26" fill="#8db5ff" />
      <circle cx="82" cy="52" r="17" fill="#ffc83d" />
      <circle cx="46" cy="90" r="12" fill="#fff" />
      <circle cx="76" cy="88" r="7" fill="#8db5ff" />
      <circle cx="96" cy="88" r="4" fill="#ffc83d" />
    </>
  ),
  compactacao: (
    <>
      <path d="M14 96C36 20 82 16 106 96" stroke="#ffc83d" strokeWidth="9" fill="none" strokeLinecap="round" />
      <circle cx="60" cy="39" r="11" fill="#ff8a5c" />
    </>
  ),
  tensoes: (
    <>
      <rect x="16" y="22" width="88" height="22" rx="5" fill="#ffc83d" />
      <rect x="16" y="48" width="88" height="22" rx="5" fill="#ff7a45" />
      <rect x="16" y="74" width="88" height="24" rx="5" fill="#14213d" />
      <path d="M80 28V84M70 75L80 87L90 75" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

type Props = SVGProps<SVGSVGElement> & { assunto: AssuntoId; quadrada?: boolean };

/** Figura de um assunto. Sem versão quadrada, usa a larga. */
export function FiguraAssunto({ assunto, quadrada = false, ...svg }: Props) {
  const q = quadrada ? QUADRADAS[assunto] : undefined;
  return (
    <svg viewBox={q ? '0 0 120 120' : '0 0 240 120'} aria-hidden="true" {...svg}>
      {q ?? LARGAS[assunto]}
    </svg>
  );
}
