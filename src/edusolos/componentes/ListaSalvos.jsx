import { useState } from 'react';
import '../estilo/sobreposicoes.css';

/**
 * Exemplos que a pessoa guardou com nome: abrir, renomear, excluir.
 * itens: [{ nome, ir(), renomeia(novo), apaga() }]
 */
export function ListaSalvos({ itens = [] }) {
  const [edita, setEdita] = useState(null); // { i, nome }
  const [confirma, setConfirma] = useState(null); // índice
  if (!itens.length) return null;
  return (
    <div className="salvos">
      <h3>Guardados por você</h3>
      <ul>
        {itens.map((x, i) => (
          <li key={i}>
            {edita && edita.i === i ? (
              <>
                <input
                  aria-label="Novo nome"
                  value={edita.nome}
                  autoFocus
                  onChange={(e) => setEdita({ i, nome: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setEdita(null);
                    if (e.key === 'Enter' && edita.nome.trim()) {
                      x.renomeia(edita.nome.trim());
                      setEdita(null);
                    }
                  }}
                />
                <button
                  type="button"
                  className="pri"
                  disabled={!edita.nome.trim()}
                  onClick={() => {
                    x.renomeia(edita.nome.trim());
                    setEdita(null);
                  }}
                >
                  Salvar nome
                </button>
                <button type="button" onClick={() => setEdita(null)}>
                  Cancelar
                </button>
              </>
            ) : confirma === i ? (
              <>
                <span className="nome">Excluir “{x.nome}”? Não dá para desfazer.</span>
                <button
                  type="button"
                  className="perigo"
                  onClick={() => {
                    setConfirma(null);
                    x.apaga();
                  }}
                >
                  Excluir
                </button>
                <button type="button" onClick={() => setConfirma(null)}>
                  Manter
                </button>
              </>
            ) : (
              <>
                <span className="nome">{x.nome}</span>
                <button type="button" className="pri" onClick={x.ir}>
                  Abrir
                </button>
                <button type="button" onClick={() => setEdita({ i, nome: x.nome })}>
                  Renomear
                </button>
                <button type="button" onClick={() => setConfirma(i)}>
                  Excluir
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
