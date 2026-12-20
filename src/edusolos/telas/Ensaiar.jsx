import { Link } from 'react-router-dom';
import { Laboratorio3D } from '../componentes/Laboratorio3D.jsx';
import { ROTAS } from '../rotas.js';
import '../estilo/ensaiar.css';

// Tela Ensaiar: cabeçalho, faixa de abertura e o laboratório 3D ocupando o resto da altura.
// Cabe numa tela de notebook (1366×768 e 1440×900, já sem a barra do navegador) sem rolar.
// Não há escolha de solo: cada ensaio traz a amostra dele. Ao fazer um ensaio, o laboratório cobre a janela.

const MODOS = [
  ['inicio', 'Início', 'M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5'],
  ['aprender', 'Aprender', 'M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6zM12 6v13.500'],
  ['calcular', 'Calcular', 'M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1'],
  ['ensaiar', 'Ensaiar', 'M10 3h4M11 3v6l-5.500 9.500A1.700 1.700 0 0 0 7 21h10a1.700 1.700 0 0 0 1.500-2.500L13 9V3M8 15h8'],
];

const PASSOS = [
  ['Entre numa sala', 'Comece pelo preparo da amostra'],
  ['Escolha o ensaio', 'O solo certo já está na bancada'],
  ['Leve o resultado', 'Os números seguem para o Calcular'],
];

export function Ensaiar() {
  return (
    <div className="edusolos edusolos-ensaiar ep-tela">
      <header className="ep-cab">
        <Link className="ep-marca" to={ROTAS.inicio} aria-label="EduSolos, início">
          <span>Edu</span>Solos
        </Link>
        <nav className="ep-modos" aria-label="Modos">
          {MODOS.map(([r, n, d]) => (
            <Link key={r} to={ROTAS[r]} aria-current={r === 'ensaiar' ? 'page' : undefined}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={d} />
              </svg>
              {n}
            </Link>
          ))}
        </nav>
      </header>
      <main className="ep-corpo">
        <section className="ep-faixa" aria-labelledby="ep-titulo">
          <div className="ep-tx">
            <h1 id="ep-titulo">Faça os ensaios no laboratório</h1>
            <p className="ep-sub">Cinco salas e 16 ensaios, na ordem em que o solo chega: do preparo da amostra até o campo.</p>
          </div>
          <ol className="ep-passos" aria-label="Como usar">
            {PASSOS.map(([t, d]) => (
              <li key={t}>
                <span>
                  <b>{t}</b>
                  <span>{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
        <section className="ep-lab" aria-label="Laboratório de ensaios em 3D">
          <Laboratorio3D />
        </section>
      </main>
    </div>
  );
}
