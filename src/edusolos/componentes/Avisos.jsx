import { useEffect, useState } from 'react';
import { ouvirAvisos } from '../logica/avisos.ts';
import { lembraTema } from '../logica/comum.js';
import '../estilo/ferramentas.css';
import '../estilo/sobreposicoes.css';

/** Um aviso por vez, no pé da tela, com o tema da pessoa. role="status" avisa leitor de tela sem roubar o foco. */
export function Avisos() {
  const [aviso, setAviso] = useState(null);
  useEffect(() => ouvirAvisos(setAviso), []);
  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => setAviso(null), 5000);
    return () => clearTimeout(t);
  }, [aviso]);
  return (
    <div className="edusolos edusolos-app">
      <div className={'es avisos ' + (lembraTema() === 'escuro' ? 'esc' : '')} role="status" aria-live="polite">
        {aviso ? (
          <div className="aviso" key={aviso.id}>
            <span>{aviso.texto}</span>
            <button type="button" onClick={() => setAviso(null)} aria-label="Fechar aviso">
              Fechar
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
