import type { AssuntoId } from './assuntos';

/**
 * Todos os endereços usados pelas telas. Troque aqui, e não nos componentes.
 * As quatro rotas de `ferramenta` já existem no EduSolos atual.
 */
export const ROTAS = {
  inicio: '/',
  aprender: '/aprender',
  calcular: '/calcular',
  ensaiar: '/ensaiar',
  assunto: (id: AssuntoId) => `/aprender/${id}`,
  ferramenta: {
    indices: '/indices-limites',
    granulometria: '/granulometria',
    compactacao: '/compactacao',
    tensoes: '/tensoes',
  },
  /** Protótipo 3D em public/bancada-3d. É uma página à parte, fora do roteador. */
  bancada3d: {
    liquidez: '/bancada-3d/index.html#casagrande',
    plasticidade: '/bancada-3d/index.html#rolinho',
  },
} as const;
