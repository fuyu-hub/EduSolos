// Avisos leves: só para ações ("rascunho restaurado", "guardado"). Erro de dado fica dentro da tela.
export type Aviso = { id: number; texto: string };
type Ouvinte = (a: Aviso | null) => void;
const ouvintes = new Set<Ouvinte>();
let seq = 0;

export const ouvirAvisos = (f: Ouvinte) => {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
};
export const avisar = (texto: string) => {
  const a = { id: ++seq, texto };
  ouvintes.forEach((f) => f(a));
};
