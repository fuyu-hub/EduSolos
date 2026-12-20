import { Link } from 'react-router-dom';
import { ROTAS } from '../rotas.js';

const MODOS = [
  ['inicio', 'Início', 'M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5'],
  ['aprender', 'Aprender', 'M12 6c-2-1.5-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v13.5'],
  ['calcular', 'Calcular', 'M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1'],
  ['ensaiar', 'Ensaiar', 'M10 3h4M11 3v6l-5.5 9.5A1.7 1.7 0 0 0 7 21h10a1.7 1.7 0 0 0 1.5-2.5L13 9V3M8 15h8'],
];

/** Seletor de modos do topo (Início, Aprender, Calcular, Ensaiar), igual ao das telas de abertura. Só no computador. */
export function BarraTopo({ atual = 'calcular' }) {
  return (
    <nav className="bto" aria-label="Modos">
      {MODOS.map(([r, n, d]) => (
        <Link key={r} to={ROTAS[r]} aria-current={r === atual ? 'page' : undefined}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={d} />
          </svg>
          {n}
        </Link>
      ))}
    </nav>
  );
}
