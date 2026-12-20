/** Explicação curta de um campo, com a norma que o define. Abre ao passar o mouse, tocar ou focar com o teclado. */
export function Dica({ t, norma, nome }) {
  if (!t) return null;
  return (
    <span className="dica">
      <button type="button" aria-label={'O que é ' + (nome || 'este campo')}>
        ?
      </button>
      <span className="dica-t" role="tooltip">
        {t}
        {norma ? <span className="dica-n">{norma}</span> : null}
      </span>
    </span>
  );
}
