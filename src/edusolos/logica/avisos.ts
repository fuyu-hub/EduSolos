// Avisos leves: só para ações ("rascunho restaurado", "guardado"). Erro de dado fica dentro da tela.
export type Aviso = { id: number; texto: string; ms: number; erro?: boolean };
type Ouvinte = (a: Aviso | null) => void;
const ouvintes = new Set<Ouvinte>();
let seq = 0;

export const ouvirAvisos = (f: Ouvinte) => {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
};
export const avisar = (texto: string, ms = 4000, erro = false) => {
  const a = { id: ++seq, texto, ms, erro };
  ouvintes.forEach((f) => f(a));
};
