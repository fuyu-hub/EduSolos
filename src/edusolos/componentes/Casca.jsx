import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ExpandirGraficos } from './ExpandirGraficos.jsx';
import { vigiaColunasFixas } from './colunaFixa.js';
import { AlertaErros } from './AlertaErros.jsx';
import { ROTAS } from '../rotas.js';
import { BarraLateral } from './BarraLateral.jsx';
import { BarraTopo } from './BarraTopo.jsx';
import { useCasca } from './ContextoCasca.jsx';
import '../estilo/ferramentas.css';
import '../estilo/casca.css';

const ROTAS_CALCULAR = new Set([
  ROTAS.calcular,
  ROTAS.indices,
  ROTAS.granulometria,
  ROTAS.compactacao,
  ROTAS.tensoes,
  ROTAS.acrescimo,
  ROTAS.recalque,
]);

function modoDaRota(pathname) {
  if (pathname === ROTAS.inicio) return 'inicio';
  if (pathname === ROTAS.aprender || pathname.startsWith('/aprender/')) return 'aprender';
  if (pathname === ROTAS.ensaiar) return 'ensaiar';
  if (ROTAS_CALCULAR.has(pathname)) return 'calcular';
  return '';
}

/**
 * Casca única do EduSolos: barra lateral + barra do topo compartilhadas por todas as telas.
 */
export function Casca() {
  const { pathname, search } = useLocation();
  const { escuro, fechaMenu } = useCasca();

  useEffect(() => {
    fechaMenu();
  }, [pathname, search, fechaMenu]);

  useEffect(() => vigiaColunasFixas(), []);

  const modoAtual = modoDaRota(pathname);
  const sobreposta = pathname === ROTAS.aprender;
  const fixaAltura = pathname === ROTAS.aprender || pathname === ROTAS.ensaiar;

  return (
    <div className="edusolos edusolos-app">
      <div
        className={
          'es casca' +
          (escuro ? ' esc' : '') +
          (sobreposta ? ' casca-aprender' : '') +
          (fixaAltura ? ' casca-fixa' : '')
        }
      >
        <div className="ot">
          <BarraLateral pathname={pathname} modoAtual={modoAtual} />
          <div className="casca-dir">
            <BarraTopo atual={modoAtual} sobreposta={sobreposta} />
            <div className="casca-conteudo">
              <Outlet />
            </div>
          </div>
        </div>
        <ExpandirGraficos />
        <AlertaErros />
      </div>
    </div>
  );
}
