import { ROTAS } from './rotas';

export type ModoId = 'aprender' | 'calcular' | 'ensaiar';

export const MODOS: { id: ModoId; nome: string; resumo: string; rota: string }[] = [
  { id: 'aprender', nome: 'Aprender', resumo: 'Resumos com figuras para mexer', rota: ROTAS.aprender },
  { id: 'calcular', nome: 'Calcular', resumo: 'Seus dados, passo a passo', rota: ROTAS.calcular },
  { id: 'ensaiar', nome: 'Ensaiar', resumo: 'O ensaio nas suas mãos, em 3D', rota: ROTAS.ensaiar },
];
