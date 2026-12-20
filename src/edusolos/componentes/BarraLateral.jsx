import { Link } from 'react-router-dom';
import { ROTAS } from '../rotas.js';
import { useCasca } from './ContextoCasca.jsx';

const MODOS = [
  ['inicio', ROTAS.inicio, 'Início', 'M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5'],
  ['aprender', ROTAS.aprender, 'Aprender', 'M12 6c-2-1.5-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v13.5'],
  ['calcular', ROTAS.calcular, 'Calcular', 'M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1'],
  ['ensaiar', ROTAS.ensaiar, 'Ensaiar', 'M10 3h4M11 3v6l-5.5 9.5A1.7 1.7 0 0 0 7 21h10a1.7 1.7 0 0 0 1.5-2.5L13 9V3M8 15h8'],
];

const PARTES_APRENDER = [
  ['1', 'Formação e caracterização', `${ROTAS.aprender}?parte=1`],
  ['2', 'Comportamento do solo', `${ROTAS.aprender}?parte=2`],
  ['3', 'Obras de terra', `${ROTAS.aprender}?parte=3`],
];

const IconeLua = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ flex: 'none', display: 'block' }}
  >
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />
  </svg>
);

const IconeSol = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden="true"
    style={{ flex: 'none', display: 'block' }}
  >
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3L7 7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7" />
  </svg>
);

/**
 * Barra lateral compartilhada por todas as telas do EduSolos.
 * No computador fica fixa à esquerda (recolhida por padrão) com rolagem própria e rodapé sempre visível.
 * No celular abre como gaveta a partir da barra do topo.
 */
export function BarraLateral({ pathname = '/', search = '', modoAtual = '' }) {
  const c = useCasca();
  const item = (classe, rota) => classe + (pathname === rota ? ' at' : '');
  const emAprender = modoAtual === 'aprender';
  const parteAtual = new URLSearchParams(search).get('parte') || '1';

  return (
    <>
      <button type="button" className={`ve ${c.mc}`} aria-label="Fechar menu" onClick={c.fechaMenu} />
      <nav className={`sb ${c.rc} ${c.mc}`} aria-label="Menu">
        <div className="sb-topo">
          <Link to={ROTAS.inicio} aria-label="EduSolos, início" className="lg" onClick={c.fechaMenu}>
            <span className="lb">
              <span style={{ color: 'var(--lk)' }}>Edu</span>Solos
            </span>
            <span className="ls">
              <span style={{ color: 'var(--lk)' }}>E</span>S
            </span>
          </Link>
        </div>

        <div className="sb-meio">
          {MODOS.map(([chave, rota, nome, path]) => {
            const ativo = modoAtual === chave;
            return (
              <Link
                key={chave}
                to={rota}
                className={'it' + (ativo ? ' md' : '')}
                aria-current={pathname === rota ? 'page' : undefined}
                title={nome}
                onClick={c.fechaMenu}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{ flex: 'none', display: 'block' }}
                >
                  <path d={path} />
                </svg>
                <span className="lb">{nome}</span>
              </Link>
            );
          })}

          {emAprender ? (
            <>
              <p className="tt">Trilha do Aprender</p>
              {PARTES_APRENDER.map(([n, nome, to]) => {
                const ativo = pathname === ROTAS.aprender && parteAtual === n;
                return (
                  <Link
                    key={n}
                    to={to}
                    className={'it' + (ativo ? ' at' : '')}
                    title={`Parte ${n}: ${nome}`}
                    onClick={c.fechaMenu}
                  >
                    <span className="sb-num" aria-hidden="true">
                      {n}
                    </span>
                    <span className="lb">{nome}</span>
                  </Link>
                );
              })}
              <p className="tt">Tópicos prontos</p>
              <Link
                to={ROTAS.aprenderIndices}
                className={'it' + (pathname === ROTAS.aprenderIndices && !search.includes('consist') ? ' at' : '')}
                title="Índices físicos"
                onClick={c.fechaMenu}
              >
                <span
                  aria-hidden="true"
                  style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#c9421a' }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <circle cx="60" cy="60" r="42" fill="#ffc83d" />
                    <path d="M54 30A31 31 0 0 0 54 90ZM66 30A31 31 0 0 1 66 90Z" fill="#14213d" />
                  </svg>
                </span>
                <span className="lb">Índices físicos</span>
              </Link>
              <Link
                to={`${ROTAS.aprenderIndices}?parte=consist`}
                className={'it' + (pathname === ROTAS.aprenderIndices && search.includes('consist') ? ' at' : '')}
                title="Consistência e plasticidade"
                onClick={c.fechaMenu}
              >
                <span
                  aria-hidden="true"
                  style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#2563eb' }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <rect x="20" y="34" width="80" height="52" rx="14" fill="#ffc83d" />
                    <path d="M20 60h80" stroke="#14213d" strokeWidth="7" />
                  </svg>
                </span>
                <span className="lb">Consistência</span>
              </Link>
            </>
          ) : (
            <>
              <p className="tt">Ferramentas</p>
              <Link
                to={ROTAS.indices}
                className={item('it', ROTAS.indices)}
                aria-current={pathname === ROTAS.indices ? 'page' : undefined}
                title="Índices e limites"
                onClick={c.fechaMenu}
              >
                <span
                  aria-hidden="true"
                  style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#c9421a' }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <circle cx="60" cy="60" r="42" fill="#ffc83d" />
                    <path d="M54 30A31 31 0 0 0 54 90ZM66 30A31 31 0 0 1 66 90Z" fill="#14213d" />
                  </svg>
                </span>
                <span className="lb">Índices e limites</span>
              </Link>
              <Link
                to={ROTAS.granulometria}
                className={item('it', ROTAS.granulometria)}
                aria-current={pathname === ROTAS.granulometria ? 'page' : undefined}
                title="Granulometria"
                onClick={c.fechaMenu}
              >
                <span
                  aria-hidden="true"
                  style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#2563eb' }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <circle cx="36" cy="46" r="26" fill="#8db5ff" />
                    <circle cx="82" cy="52" r="17" fill="#ffc83d" />
                    <circle cx="46" cy="90" r="12" fill="#fff" />
                    <circle cx="76" cy="88" r="7" fill="#8db5ff" />
                    <circle cx="96" cy="88" r="4" fill="#ffc83d" />
                  </svg>
                </span>
                <span className="lb">Granulometria</span>
              </Link>
              <Link
                to={ROTAS.compactacao}
                className={item('it', ROTAS.compactacao)}
                aria-current={pathname === ROTAS.compactacao ? 'page' : undefined}
                title="Compactação"
                onClick={c.fechaMenu}
              >
                <span
                  aria-hidden="true"
                  style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: 'var(--cp)' }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <path d="M14 96C36 20 82 16 106 96" stroke="#ffc83d" strokeWidth="9" fill="none" strokeLinecap="round" />
                    <circle cx="60" cy="39" r="11" fill="#ff8a5c" />
                  </svg>
                </span>
                <span className="lb">Compactação</span>
              </Link>
              <Link
                to={ROTAS.tensoes}
                className={item('it', ROTAS.tensoes)}
                aria-current={pathname === ROTAS.tensoes ? 'page' : undefined}
                title="Tensões geostáticas"
                onClick={c.fechaMenu}
              >
                <span
                  aria-hidden="true"
                  style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#bfe0fb' }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <rect x="16" y="22" width="88" height="22" rx="5" fill="#ffc83d" />
                    <rect x="16" y="48" width="88" height="22" rx="5" fill="#ff7a45" />
                    <rect x="16" y="74" width="88" height="24" rx="5" fill="#14213d" />
                    <path d="M80 28V84M70 75L80 87L90 75" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="lb">Tensões geostáticas</span>
              </Link>
              <Link
                to={ROTAS.acrescimo}
                className={item('it', ROTAS.acrescimo)}
                aria-current={pathname === ROTAS.acrescimo ? 'page' : undefined}
                title="Acréscimo de tensões"
                onClick={c.fechaMenu}
              >
                <span
                  aria-hidden="true"
                  style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#ffd9c7' }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <path d="M24 34C14 92 36 108 60 108S106 92 96 34Z" fill="#ff9d73" />
                    <path d="M40 34C36 74 46 84 60 84S84 74 80 34Z" fill="#f4632f" />
                    <rect x="36" y="14" width="48" height="22" rx="4" fill="#14213d" />
                  </svg>
                </span>
                <span className="lb" style={{ letterSpacing: '-.015em', marginLeft: '-3px' }}>
                  Acréscimo de tensões
                </span>
              </Link>
              <Link
                to={ROTAS.recalque}
                className={item('it', ROTAS.recalque)}
                aria-current={pathname === ROTAS.recalque ? 'page' : undefined}
                title="Recalque"
                onClick={c.fechaMenu}
              >
                <span
                  aria-hidden="true"
                  style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#d9d2ff' }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <rect x="40" y="14" width="40" height="52" rx="5" fill="#14213d" />
                    <path d="M10 54H28Q36 54 42 66T60 78T78 66T92 54H110V104H10Z" fill="#7a68e0" />
                  </svg>
                </span>
                <span className="lb">Recalque</span>
              </Link>
              <p className="tt">Em planejamento</p>
              <span title="Cisalhamento, em planejamento" className="pl">
                <span
                  aria-hidden="true"
                  style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#ffc83d', opacity: '0.6' }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <path d="M16 22H98L72 56H16Z" fill="#14213d" />
                    <path d="M42 64H106V98H16Z" fill="#f4632f" />
                  </svg>
                </span>
                <span className="lb">Cisalhamento</span>
              </span>
            </>
          )}
        </div>

        <div className="sb-rodape">
          <Link
            to={ROTAS.sobre}
            className={item('it', ROTAS.sobre)}
            aria-current={pathname === ROTAS.sobre ? 'page' : undefined}
            title="Sobre o EduSolos"
            onClick={c.fechaMenu}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" style={{ flex: 'none', display: 'block' }}>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5M12 8v.01" />
            </svg>
            <span className="lb">Sobre</span>
          </Link>
          <button type="button" className="it" onClick={c.trocaTema} title={c.temaNome} aria-label={c.temaNome}>
            {c.claro ? <IconeLua /> : <IconeSol />}
            <span className="lb">{c.temaNome}</span>
          </button>
          <button type="button" className="it rc" onClick={c.recolhe} title={c.recNome} aria-label={c.recNome}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              style={{ flex: 'none', display: 'block' }}
            >
              <path d="M4 5h16v14H4zM10 5v14" />
            </svg>
            <span className="lb">{c.recNome}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
