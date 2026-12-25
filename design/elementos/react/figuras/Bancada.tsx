import type { SVGProps } from 'react';
import { COR_PADRAO, pontos } from './base';
import { AparelhoCasagrande, CaixaCisalhamento, CilindroProctor, Edometro, Peneira, Permeametro, PlacaVidro, PratoSolo, SoqueteProctor } from './PecasBancada';

type Props = SVGProps<SVGSVGElement> & { cor?: string; plastico?: boolean };

/** Bancada vista de cima, 1256 × 500. Sem plasticidade, os aparelhos de LL e LP ficam apagados. */
export function Bancada({ cor = COR_PADRAO, plastico = true, ...svg }: Props) {
  const op = plastico ? 1 : 0.35;
  return (
    <svg viewBox="0 0 1256 500" aria-hidden="true" {...svg}>
      <rect width="1256" height="500" fill="#3b4b54" />
      <path d={pontos(30, 170, 0, 1250, 0, 498, 0.7, 1.6)} fill="#8fa1ab" opacity=".5" />
      <path d="M640 24V476M848 24V476M1030 24V476" stroke="#ffffff" strokeWidth="3" opacity=".4" />
      <g fontSize="20" fontWeight="600" fill="#ffffff">
        <text x="26" y="42">Caracterização</text>
        <text x="664" y="42">Compactação</text>
        <text x="872" y="42">Permeabilidade</text>
        <text x="1054" y="42">Resistência</text>
      </g>
      <PratoSolo cor={cor} transform="translate(92 160)" />
      <AparelhoCasagrande cor={cor} opacity={op} transform="translate(0 -20)" />
      <PlacaVidro cor={cor} opacity={op} transform="translate(0 4)" />
      <Peneira cor={cor} transform="translate(508 226)" />
      <CilindroProctor cor={cor} transform="translate(744 170)" />
      <SoqueteProctor transform="rotate(-8 744 400)" />
      <Permeametro cor={cor} transform="translate(938 184)" />
      <CaixaCisalhamento cor={cor} transform="translate(1142 160)" />
      <Edometro cor={cor} transform="translate(1142 352)" />
    </svg>
  );
}
