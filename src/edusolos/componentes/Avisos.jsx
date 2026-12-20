import { useEffect, useState } from 'react';
import { ouvirAvisos } from '../logica/avisos.ts';
import { useCasca } from './ContextoCasca.jsx';
import '../estilo/ferramentas.css';
import '../estilo/sobreposicoes.css';

/** Um aviso por vez, no pé da tela, com o tema da pessoa. role="status" avisa leitor de tela sem roubar o foco. */
export function Avisos() {
  const { escuro } = useCasca();
  const [aviso, setAviso] = useState(null);
  useEffect(() => ouvirAvisos(setAviso), []);
  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => setAviso(null), aviso.ms || 4000);
    return () => clearTimeout(t);
  }, [aviso]);
  return (
    <div className="edusolos edusolos-app">
      <div className={'es avisos ' + (escuro ? 'esc' : '')} role="status" aria-live="polite">
        {aviso ? (
          <div className={'aviso' + (aviso.erro ? ' aviso-erro' : '')} key={aviso.id}>
            <span>{aviso.texto}</span>
            <button type="button" onClick={() => setAviso(null)} aria-label="Fechar aviso">
              Fechar
            </button>
            <span className="aviso-barra" style={{ animationDuration: (aviso.ms || 4000) + 'ms' }} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
