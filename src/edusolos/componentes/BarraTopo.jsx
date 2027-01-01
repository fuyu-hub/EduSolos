import Marca from './Marca.jsx';
import { Link } from 'react-router-dom';
import { ROTAS } from '../rotas.js';
import { useCasca } from './ContextoCasca.jsx';

const MODOS = [
  ['inicio', 'Início', 'M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5'],
  ['aprender', 'Aprender', 'M12 6c-2-1.5-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v13.5'],
  ['calcular', 'Calcular', 'M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1'],
  ['ensaiar', 'Ensaiar', 'M10 3h4M11 3v6l-5.5 9.5A1.7 1.7 0 0 0 7 21h10a1.7 1.7 0 0 0 1.5-2.5L13 9V3M8 15h8'],
];

/**
 * Barra do topo compartilhada por todas as telas do EduSolos.
 * No computador exibe a marca (quando a barra lateral está recolhida) à esquerda e o seletor de modos à direita.
 * No celular exibe a marca, a troca de tema e o botão do menu lateral.
 */
export function BarraTopo({ atual = '', sobreposta = false }) {
  const c = useCasca();

  return (
    <header className={'bto-bar' + (sobreposta ? ' bto-sobreposta' : '')}>
      <div className="bto-in">
        <Link
          to={ROTAS.inicio}
          aria-label="EduSolos, início"
          className={'bto-marca' + (c.rec ? ' vis' : '')}
        >
          <span className="bto-logo">
            <Marca tamanho={34} style={{ marginRight: '10px' }} />
          </span>
          <span>Edu</span>Solos
        </Link>

        <nav className="bto" aria-label="Modos">
          {MODOS.map(([r, n, d]) => (
            <Link key={r} to={ROTAS[r]} aria-current={r === atual ? 'page' : undefined}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ flex: 'none', display: 'block' }}
              >
                <path d={d} />
              </svg>
              {n}
            </Link>
          ))}
        </nav>

        <div className="bto-mob">
          <button
            type="button"
            className="bto-ico cl"
            aria-label={c.temaNome}
            onClick={c.trocaTema}
          >
            {c.claro ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4.2" />
                <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3L7 7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="bto-ico cl"
            aria-label="Abrir menu"
            aria-expanded={c.aberto}
            onClick={c.abreMenu}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
