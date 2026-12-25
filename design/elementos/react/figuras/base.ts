import { useId, type SVGProps } from 'react';

export type PecaProps = SVGProps<SVGGElement>;
export type PecaSoloProps = PecaProps & { cor?: string };

/** Cor da areia argilosa, usada quando a peça não recebe `cor`. */
export const COR_PADRAO = '#b5623a';

/** Id único e seguro para url(#...), para repetir a mesma figura na página. */
export const useIdSvg = () => 'es' + useId().replace(/\W/g, '');

/** Espalha n grãos elípticos em um retângulo. A mesma semente gera sempre o mesmo desenho. */
export function pontos(
  semente: number, n: number,
  x0: number, x1: number, y0: number, y1: number,
  raioMin: number, raioMax: number,
) {
  let s = semente * 7919;
  const sorteia = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let d = '';
  for (let i = 0; i < n; i++) {
    const r = raioMin + sorteia() * (raioMax - raioMin);
    const x = x0 + sorteia() * (x1 - x0);
    const y = y0 + sorteia() * (y1 - y0);
    const a = `a${r.toFixed(1)} ${(r * 0.75).toFixed(1)} 0 1 0 `;
    d += `M${x.toFixed(0)} ${y.toFixed(0)}${a}${(2 * r).toFixed(1)} 0${a}${(-2 * r).toFixed(1)} 0`;
  }
  return d;
}
