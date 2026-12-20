import { Link } from 'react-router-dom';
import { ROTAS } from '../rotas.js';

/**
 * Cabeçalho do celular, fundo escurecido e menu lateral das telas de Calcular.
 * tela: o que renderVals() devolve (tema, menu aberto e recolhido vêm de casca()).
 * atual: rota da ferramenta aberta.
 */
export function BarraLateral({ tela, atual, semTema = false }) {
  const item = (classe, rota) => classe + (atual === rota ? ' at' : '');
  return (
    <>
      <header className="tp" style={{ alignItems: 'center', gap: '8px', padding: '14px 14px 0' }}>
        <Link
          to={ROTAS.inicio}
          aria-label="EduSolos, início"
          style={{ marginRight: 'auto', fontSize: '26px', fontWeight: '800', textDecoration: 'none', color: 'var(--tx)' }}
        >
          <span style={{ color: 'var(--lk)' }}>Edu</span>Solos
        </Link>
        <button
          type="button"
          className="fx cl"
          aria-label={tela.temaNome}
          onClick={tela.trocaTema}
          style={{
            display: 'none',
            width: '46px',
            height: '46px',
            padding: '0',
            border: '0',
            borderRadius: '23px',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--sf2)',
            color: 'var(--tx)',
          }}
        >
          {tela.claro ? (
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
          ) : null}
          {tela.escuro ? (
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
              <path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700" />
            </svg>
          ) : null}
        </button>
        <button
          type="button"
          className="fx cl"
          aria-label="Abrir menu"
          aria-expanded={tela.aberto}
          onClick={tela.abreMenu}
          style={{
            display: 'none',
            width: '46px',
            height: '46px',
            padding: '0',
            border: '0',
            borderRadius: '23px',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--sf2)',
            color: 'var(--tx)',
          }}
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
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </header>
      <button type="button" className={`ve ${tela.mc}`} aria-label="Fechar menu" onClick={tela.fechaMenu} />
      <nav className={`sb ${tela.rc} ${tela.mc}`} aria-label="Menu">
        <Link
          to={ROTAS.inicio}
          aria-label="EduSolos, início"
          className="lg"
          style={{
            display: 'flex',
            padding: '0 12px',
            marginBottom: '14px',
            fontSize: '27px',
            lineHeight: '1.3',
            fontWeight: '800',
            textDecoration: 'none',
            color: 'var(--tx)',
          }}
        >
          <span className="lb">
            <span style={{ color: 'var(--lk)' }}>Edu</span>Solos
          </span>
          <span className="ls">
            <span style={{ color: 'var(--lk)' }}>E</span>S
          </span>
        </Link>
        <Link to={ROTAS.inicio} className={item('it', ROTAS.inicio)} aria-current={atual === ROTAS.inicio ? 'page' : undefined} title="Início">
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
            <path d="M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5" />
          </svg>
          <span className="lb">Início</span>
        </Link>
        <Link
          to={ROTAS.aprender}
          className={item('it', ROTAS.aprender)}
          aria-current={atual === ROTAS.aprender ? 'page' : undefined}
          title="Aprender"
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
            <path d="M12 6c-2-1.5-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.500C17 4 14 4.500 12 6zM12 6v13.5" />
          </svg>
          <span className="lb">Aprender</span>
        </Link>
        <Link
          to={ROTAS.calcular}
          className={item('it md', ROTAS.calcular)}
          aria-current={atual === ROTAS.calcular ? 'page' : undefined}
          title="Calcular"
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
            <path d="M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1" />
          </svg>
          <span className="lb">Calcular</span>
        </Link>
        <Link to={ROTAS.ensaiar} className={item('it', ROTAS.ensaiar)} aria-current={atual === ROTAS.ensaiar ? 'page' : undefined} title="Ensaiar">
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
            <path d="M10 3h4M11 3v6l-5.5 9.5A1.7 1.7 0 0 0 7 21h10a1.7 1.7 0 0 0 1.5-2.5L13 9V3M8 15h8" />
          </svg>
          <span className="lb">Ensaiar</span>
        </Link>
        <p className="tt" style={{ margin: '18px 12px 4px', fontSize: '15px', fontWeight: '600', color: 'var(--tx2)' }}>
          Ferramentas
        </p>
        <Link
          to={ROTAS.indices}
          className={item('it', ROTAS.indices)}
          aria-current={atual === ROTAS.indices ? 'page' : undefined}
          title="Índices e limites"
        >
          <span
            aria-hidden="true"
            style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#c9421a', opacity: '1' }}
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
          aria-current={atual === ROTAS.granulometria ? 'page' : undefined}
          title="Granulometria"
        >
          <span
            aria-hidden="true"
            style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#2563eb', opacity: '1' }}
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
          aria-current={atual === ROTAS.compactacao ? 'page' : undefined}
          title="Compactação"
        >
          <span
            aria-hidden="true"
            style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: 'var(--cp)', opacity: '1' }}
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
          aria-current={atual === ROTAS.tensoes ? 'page' : undefined}
          title="Tensões geostáticas"
        >
          <span
            aria-hidden="true"
            style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#bfe0fb', opacity: '1' }}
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
          aria-current={atual === ROTAS.acrescimo ? 'page' : undefined}
          title="Acréscimo de tensões"
        >
          <span
            aria-hidden="true"
            style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#ffd9c7', opacity: '1' }}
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
          aria-current={atual === ROTAS.recalque ? 'page' : undefined}
          title="Recalque"
        >
          <span
            aria-hidden="true"
            style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '9px', overflow: 'hidden', background: '#d9d2ff', opacity: '1' }}
          >
            <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
              <rect x="40" y="14" width="40" height="52" rx="5" fill="#14213d" />
              <path d="M10 54H28Q36 54 42 66T60 78T78 66T92 54H110V104H10Z" fill="#7a68e0" />
            </svg>
          </span>
          <span className="lb">Recalque</span>
        </Link>
        <p className="tt" style={{ margin: '18px 12px 4px', fontSize: '15px', fontWeight: '600', color: 'var(--tx2)' }}>
          Em planejamento
        </p>
        <span
          title="Cisalhamento, em planejamento"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minHeight: '42px',
            padding: '0 12px',
            fontSize: '16px',
            whiteSpace: 'nowrap',
            color: 'var(--tx2)',
          }}
          className="pl"
        >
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
        <div style={{ marginTop: 'auto', paddingTop: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <Link to={ROTAS.sobre} className="it" title="Sobre o EduSolos">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" style={{ flex: 'none', display: 'block' }}>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5M12 8v.01" />
            </svg>
            <span className="lb">Sobre</span>
          </Link>
          {semTema ? null : (
            <button type="button" className="it" onClick={tela.trocaTema} title={tela.temaNome}>
            {tela.claro ? (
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
            ) : null}
            {tela.escuro ? (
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
                <path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700" />
              </svg>
            ) : null}
            <span className="lb">{tela.temaNome}</span>
          </button>
          )}
          <button type="button" className="it rc" onClick={tela.recolhe} title={tela.recNome} aria-label={tela.recNome}>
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
            <span className="lb">{tela.recNome}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
