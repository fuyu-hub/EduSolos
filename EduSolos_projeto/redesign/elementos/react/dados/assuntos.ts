export type AssuntoId =
  | 'indices' | 'granulometria' | 'compactacao' | 'tensoes'
  | 'acrescimo' | 'recalque' | 'cisalhamento';

export type Assunto = {
  id: AssuntoId;
  nome: string;
  /** Frase do cartão, no Início. */
  chamada: string;
  /** Frase da etiqueta, no terreno. */
  noTerreno: string;
  /** Centro da etiqueta no desenho do terreno, de 1440 × 900. */
  x: number;
  y: number;
};

export const ASSUNTOS: Assunto[] = [
  { id: 'indices', nome: 'Índices e limites', chamada: 'Do pó à lama', noTerreno: 'água, vazios e plasticidade', x: 286, y: 566 },
  { id: 'granulometria', nome: 'Granulometria', chamada: 'Do pedregulho à argila', noTerreno: 'tamanho dos grãos', x: 626, y: 672 },
  { id: 'compactacao', nome: 'Compactação', chamada: 'O ponto certo de água', noTerreno: 'energia e umidade ótima', x: 634, y: 528 },
  { id: 'tensoes', nome: 'Tensões geostáticas', chamada: 'O peso de cada camada', noTerreno: 'solo, água e profundidade', x: 1120, y: 690 },
  { id: 'acrescimo', nome: 'Acréscimo de tensões', chamada: 'Até onde a carga chega', noTerreno: 'até onde a carga chega', x: 1040, y: 560 },
  { id: 'recalque', nome: 'Recalque', chamada: 'Por que o prédio afunda', noTerreno: 'por que o prédio afunda', x: 872, y: 842 },
  { id: 'cisalhamento', nome: 'Cisalhamento', chamada: 'Quando o solo rompe', noTerreno: 'quando o solo rompe', x: 1290, y: 480 },
];
