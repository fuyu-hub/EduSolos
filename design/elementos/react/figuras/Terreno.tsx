import type { SVGProps } from 'react';
import { Arvore, BulboTensoes, FundoTerreno, LupaGraos, Predio, RoloCompactador, SetasPeso, SondaCampo } from './PecasTerreno';

/** Corte ilustrado do terreno. É só decoração: os assuntos são links em HTML por cima. */
export function Terreno(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" {...props}>
      <FundoTerreno />
      <BulboTensoes />
      <Predio />
      <SondaCampo />
      <RoloCompactador transform="translate(560 450)" />
      <Arvore transform="translate(90 444) scale(1.15)" />
      <Arvore transform="translate(170 444) scale(.85)" />
      <Arvore transform="translate(1010 442) scale(.9)" />
      <Arvore transform="translate(1372 296) scale(1.05)" />
      <Arvore transform="translate(1300 296) scale(.7)" />
      <LupaGraos transform="translate(470 652)" />
      <SetasPeso />
    </svg>
  );
}
