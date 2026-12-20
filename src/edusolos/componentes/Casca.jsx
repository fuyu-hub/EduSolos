import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BarraLateral } from './BarraLateral.jsx';
import '../estilo/ferramentas.css';

const lembra = () => {
  try {
    return localStorage.getItem('edusolos-menu') !== 'aberto';
  } catch {
    return true;
  }
};

/**
 * Barra lateral das telas fora do Calcular (Início, Aprender, Ensaiar, Sobre…).
 * Vem recolhida; a escolha é a mesma das ferramentas. No celular não aparece (cada tela tem o seu cabeçalho).
 */
export function Casca({ children, escuro = false }) {
  const { pathname } = useLocation();
  const [rec, setRec] = useState(lembra);
  const tela = {
    claro: !escuro,
    escuro,
    temaNome: '',
    trocaTema: () => {},
    rc: rec ? 'rec' : '',
    recNome: rec ? 'Abrir menu' : 'Recolher menu',
    recolhe: () => {
      try {
        localStorage.setItem('edusolos-menu', rec ? 'aberto' : 'recolhido');
      } catch {
        /* armazenamento bloqueado */
      }
      setRec(!rec);
    },
    mc: '',
    aberto: false,
    abreMenu: () => {},
    fechaMenu: () => {},
  };
  return (
    <div className="edusolos edusolos-app">
      <div className={'es cg ' + (escuro ? 'esc' : '')} style={{ background: 'var(--fu)', minHeight: 'var(--vh100, 100vh)' }}>
        <div className="ot" style={{ display: 'flex', minHeight: 'inherit' }}>
          <BarraLateral tela={tela} atual={pathname.startsWith('/aprender') ? '/aprender' : pathname} semTema />
          <div className="cgm" style={{ flex: '1 1 0', minWidth: 0 }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
