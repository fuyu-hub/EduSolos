import type { SVGProps } from 'react';
import { useIdSvg } from './base';

/** Contorno irregular de um grão. */
function grao(x: number, y: number, raio: number, giro: number) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 2 * Math.PI + giro;
    const r = raio * (1 + 0.09 * Math.sin(i * 2.3 + giro * 5));
    d += `${i ? 'L' : 'M'}${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;
  }
  return d + 'Z';
}

let GRAOS = '';
let BRILHOS = '';
for (let linha = 0; linha < 6; linha++) {
  for (let col = 0; col < 8; col++) {
    const q = Math.abs(Math.sin(col * 12.9 + linha * 78.2));
    const x = 160 + col * 45 + (linha % 2 ? 22 : 0);
    const y = 362 - linha * 45;
    GRAOS += grao(x, y, 19 + q * 4, q * 6);
    BRILHOS += grao(x - 6, y - 6, 6, q * 6);
  }
}

type Props = SVGProps<SVGSVGElement> & { /** Saturação, de 0 a 100. */ saturacao: number };

/** Pote com grãos. A água sobe com a saturação; os grãos não se mexem. */
export function Pote({ saturacao, ...svg }: Props) {
  const id = useIdSvg();
  const y = 384 - (Math.min(100, Math.max(0, saturacao)) / 100) * 262;
  return (
    <svg viewBox="0 0 620 420" role="img" aria-label={`Pote com grãos de solo e água até ${saturacao}% dos vazios`} {...svg}>
      <defs>
        <clipPath id={id}>
          <path d="M150 70H470V352Q470 384 438 384H182Q150 384 150 352Z" />
        </clipPath>
      </defs>
      <ellipse cx="318" cy="390" rx="190" ry="14" fill="#c97f00" opacity=".5" />
      <g clipPath={`url(#${id})`}>
        <rect x="150" y="70" width="320" height="320" fill="#fff6df" />
        <rect x="150" y={y} width="320" height="320" fill="#3b9be0" />
        <rect x="150" y={y} width="320" height="7" fill="#7cc4f2" />
        <path d={GRAOS} fill="#c8643a" />
        <path d={BRILHOS} fill="#e08a5e" />
      </g>
      <path d="M146 58V352Q146 388 182 388H438Q474 388 474 352V58" fill="none" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
      <path d="M172 96V330" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}
