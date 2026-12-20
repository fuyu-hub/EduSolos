import { acharDica } from '../logica/dicas.js';

/** Explicação curta de um campo, com a norma que o define. Abre ao passar o mouse, tocar ou focar com o teclado. */
export function Dica({ t, norma, nome }) {
  const a = t ? { t, norma } : acharDica(nome);
  if (!a) return null;
  return (
    <span className="dica">
      <button type="button" aria-label={'O que é ' + (nome || 'este campo')}>
        ?
      </button>
      <span className="dica-t" role="tooltip">
        {a.t}
        {a.norma ? <span className="dica-n">{a.norma}</span> : null}
      </span>
    </span>
  );
}
