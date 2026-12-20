/** Todos os endereços usados pelas telas. Troque aqui, e não nos componentes. */
export const ROTAS = {
  inicio: '/',
  aprender: '/aprender',
  aprenderIndices: '/aprender/indices',
  /** Assuntos do Aprender que ainda não têm tela. */
  assunto: (id) => `/aprender/${id}`,
  calcular: '/calcular',
  ensaiar: '/ensaiar',
  indices: '/indices-limites',
  granulometria: '/granulometria',
  compactacao: '/compactacao',
  tensoes: '/tensoes',
  acrescimo: '/acrescimo-tensoes',
  recalque: '/recalque-adensamento',
  sobre: '/sobre',
};

/** Assuntos do Aprender com tela pronta. Os outros abrem a tela "em breve". */
export const ASSUNTOS_PRONTOS = ['indices', 'consistencia'];

const SUFIXO = ' | EduSolos';
export const TITULO_PADRAO = 'EduSolos: Mecânica dos Solos para aprender e calcular';
export const DESCRICAO_PADRAO =
  'Aprenda Mecânica dos Solos e calcule índices físicos, limites, granulometria, compactação, tensões e recalque por adensamento.';

/** Título e descrição de cada endereço (aba do navegador e buscadores). */
export const META = {
  [ROTAS.inicio]: { titulo: TITULO_PADRAO, descricao: DESCRICAO_PADRAO },
  [ROTAS.aprender]: { titulo: 'Aprender' + SUFIXO, descricao: 'Treze assuntos de Mecânica dos Solos em resumos com figuras para mexer.' },
  [ROTAS.aprenderIndices]: { titulo: 'Índices físicos e consistência' + SUFIXO, descricao: 'Grãos, água e vazios: os índices físicos e os limites de consistência, com figuras para mexer.' },
  [ROTAS.calcular]: { titulo: 'Calcular' + SUFIXO, descricao: 'Seis ferramentas de cálculo de Mecânica dos Solos: coloque seus dados e veja resultados e gráficos.' },
  [ROTAS.ensaiar]: { titulo: 'Ensaiar' + SUFIXO, descricao: 'Laboratório de solos em 3D: faça os ensaios passo a passo, do preparo da amostra ao campo.' },
  [ROTAS.indices]: { titulo: 'Índices físicos e limites' + SUFIXO, descricao: 'Calcule índices físicos e os limites de liquidez e de plasticidade a partir dos dados do ensaio.' },
  [ROTAS.granulometria]: { titulo: 'Granulometria' + SUFIXO, descricao: 'Curva granulométrica, D10, D30, D60, Cu, Cc e classificação USCS e HRB, com peneiramento e sedimentação.' },
  [ROTAS.compactacao]: { titulo: 'Compactação' + SUFIXO, descricao: 'Curva de compactação do ensaio Proctor: umidade ótima e peso específico seco máximo.' },
  [ROTAS.tensoes]: { titulo: 'Tensões geostáticas' + SUFIXO, descricao: 'Tensão total, pressão neutra e tensão efetiva em perfis de solo com nível d’água e franja capilar.' },
  [ROTAS.acrescimo]: { titulo: 'Acréscimo de tensões' + SUFIXO, descricao: 'Acréscimo de tensão no solo por carga pontual, faixa, retângulo e círculo, no ponto e em profundidade.' },
  [ROTAS.recalque]: { titulo: 'Recalque por adensamento' + SUFIXO, descricao: 'Quanto a argila recalca e em quanto tempo, para argila normalmente adensada ou pré-adensada.' },
  [ROTAS.sobre]: { titulo: 'Sobre' + SUFIXO, descricao: 'Quem criou o EduSolos, para que serve e o aviso de uso educacional.' },
};
export const metaDe = (caminho) => META[caminho] || { titulo: 'Página não encontrada' + SUFIXO, descricao: DESCRICAO_PADRAO };
