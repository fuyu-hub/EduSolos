/** As três partes do Aprender, uma cena cada. */
export const PARTES = [
  {
    nome: 'Formação e caracterização',
    rotulo: 'Parte 1 de 3 · Formação e caracterização',
    titulo: 'O que existe embaixo<br>dos seus pés?',
    texto: 'Toque em uma parte do terreno e descubra como ela funciona.',
  },
  {
    nome: 'Comportamento do solo',
    rotulo: 'Parte 2 de 3 · Comportamento do solo',
    titulo: 'O que acontece<br>embaixo de uma obra?',
    texto: 'Carga, água e tempo: veja como o solo reage a cada um.',
  },
  {
    nome: 'Obras de terra',
    rotulo: 'Parte 3 de 3 · Obras de terra',
    titulo: 'Como segurar<br>o terreno?',
    texto: 'Investigar, calcular o empuxo e manter encostas e escavações de pé.',
  },
];

/**
 * Os 14 tópicos. id: endereço (/aprender/<id>) e arquivo de conteúdo (conteudo/aprender/<id>.js).
 * x e y: posição da etiqueta na cena, em %. atraso: entrada da etiqueta, em segundos.
 */
export const ASSUNTOS = [
  { n: 1, id: 'origem', parte: 1, titulo: 'Origem dos solos', sub: 'de rocha a solo', x: 79.86, y: 36.67, atraso: 1.7 },
  { n: 2, id: 'tipos', parte: 1, titulo: 'Tipos de solo', sub: 'cada um com sua história', x: 63.5, y: 49.5, atraso: 1.74 },
  { n: 3, id: 'indices', parte: 1, titulo: 'Índices físicos', sub: 'grãos, água e vazios', x: 20.83, y: 60.89, atraso: 1.78 },
  { n: 4, id: 'consistencia', parte: 1, titulo: 'Limites de consistência', sub: 'da água ao barro', x: 54.17, y: 66.44, atraso: 1.86 },
  { n: 5, id: 'classificacao', parte: 1, titulo: 'Granulometria e classificação', sub: 'dar nome ao solo', x: 37.92, y: 35.33, atraso: 1.94 },
  { n: 6, id: 'compactacao', parte: 2, titulo: 'Compactação', sub: 'apertar do jeito certo', x: 44.03, y: 58.67, atraso: 1.7 },
  { n: 7, id: 'tensoes', parte: 2, titulo: 'Tensões no solo', sub: 'o peso que ele carrega', x: 74.03, y: 69.11, atraso: 1.78 },
  { n: 8, id: 'hidraulica', parte: 2, titulo: 'Hidráulica dos solos', sub: 'água em movimento', x: 23.61, y: 66.67, atraso: 1.86 },
  { n: 9, id: 'recalques', parte: 2, titulo: 'Recalques', sub: 'por que o prédio afunda', x: 47.22, y: 85.56, atraso: 1.94 },
  { n: 10, id: 'cisalhamento', parte: 2, titulo: 'Cisalhamento', sub: 'quando o solo rompe', x: 87.64, y: 58.67, atraso: 2.02 },
  { n: 11, id: 'investigacao', parte: 3, titulo: 'Investigação geotécnica', sub: 'conhecer antes de construir', x: 30.56, y: 39.11, atraso: 1.7 },
  { n: 12, id: 'empuxo', parte: 3, titulo: 'Empuxo de terra', sub: 'o solo que empurra', x: 30.56, y: 73.33, atraso: 1.78 },
  { n: 13, id: 'muros', parte: 3, titulo: 'Muros e estaca-prancha', sub: 'segurar o terreno', x: 54.03, y: 58.89, atraso: 1.86 },
  { n: 14, id: 'taludes', parte: 3, titulo: 'Taludes e contenções', sub: 'encostas que ficam de pé', x: 84.38, y: 62.89, atraso: 1.94 },
];
