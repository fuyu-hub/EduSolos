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
};
