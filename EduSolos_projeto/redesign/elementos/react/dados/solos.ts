export type SoloId = 'areia-argilosa' | 'argila-mole' | 'pedregulho';

export type Solo = {
  id: SoloId;
  nome: string;
  cor: string;
  resumo: string;
  /** Sem plasticidade, LL e LP não se aplicam. */
  plastico: boolean;
  /** Grãos do prato pequeno: argumentos de pontos(). */
  graos?: [number, number, number, number, number, number, number, number];
};

export const SOLOS: Solo[] = [
  { id: 'areia-argilosa', nome: 'Areia argilosa', cor: '#b5623a', resumo: 'Moldável e com bastante areia. Serve para todos os ensaios da bancada.', plastico: true, graos: [40, 22, 42, 74, 24, 60, 1, 3] },
  { id: 'argila-mole', nome: 'Argila mole', cor: '#76706c', resumo: 'Muito fina e cheia de água. Boa para ver plasticidade e recalque.', plastico: true },
  { id: 'pedregulho', nome: 'Pedregulho', cor: '#c9a06a', resumo: 'Quase sem finos, não vira pasta. Os limites de liquidez e de plasticidade não se aplicam.', plastico: false, graos: [41, 16, 40, 70, 24, 58, 4, 8] },
];
