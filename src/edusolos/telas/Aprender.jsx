import { Component } from 'react';
import { Link } from 'react-router-dom';

import { ROTAS } from '../rotas.js';
import { ASSUNTOS, CENAS, FUNDO, PARTES } from '../logica/aprenderCenas.js';
import '../estilo/aprender.css';

const ROTA_ASSUNTO = {
  indices: ROTAS.aprenderIndices,
  consistencia: ROTAS.aprenderIndices + '?parte=consist',
};
const rotaDe = (id) => ROTA_ASSUNTO[id] ?? ROTAS.assunto(id);

/**
 * Início do Aprender: 13 assuntos em três partes, com setas e abas embaixo.
 * Prop opcional: parte (1, 2 ou 3), vinda do endereço /aprender?parte=2.
 */
export class Aprender extends Component {
  state = { pag: null, dir: 'vemD' };

  renderVals() {
    const ini = Math.min(3, Math.max(1, Number(this.props.parte) || 1));
    const pag = this.state.pag ?? ini;
    const ir = (n, dir) =>
      this.setState({ pag: Math.min(3, Math.max(1, n)), dir: dir ?? (n > pag ? 'vemD' : 'vemE') });
    return {
      pag,
      cena: this.state.pag === null ? '' : this.state.dir,
      ant: () => ir(pag - 1, 'vemE'),
      prox: () => ir(pag + 1, 'vemD'),
      ir,
    };
  }

  render() {
    const { pag, cena, ant, prox, ir } = this.renderVals();
    const lista = ASSUNTOS.filter((a) => a.parte === pag);
    const parte = PARTES[pag - 1];
    const seta = {
      position: 'absolute', top: '50%', translate: '0 -50%', width: '64px', height: '64px', border: '0',
      borderRadius: '32px', background: '#ffffff', color: '#14213d', display: 'flex', alignItems: 'center',
      justifyContent: 'center', boxShadow: '0 4px 0 #00000030',
    };
    return (
      <div className="edusolos edusolos-aprender">
        <div className="ap-lista">
          <header>
            <Link to={ROTAS.inicio} className="ap-marca" aria-label="EduSolos, início">
              <span>Edu</span>Solos
            </Link>
            <nav aria-label="Modos">
              <Link to={ROTAS.calcular}>Calcular</Link>
              <Link to={ROTAS.ensaiar}>Ensaiar</Link>
            </nav>
          </header>
          <main>
            <p className="ap-rotulo">{parte.rotulo}</p>
            <h1>{parte.titulo.replace('<br>', ' ')}</h1>
            <p className="ap-texto">{parte.texto}</p>
            <ul>
              {lista.map((a) => (
                <li key={a.n}>
                  <Link to={rotaDe(a.id)}>
                    <span className="ap-n" aria-hidden="true">
                      {a.n}
                    </span>
                    <span>
                      <strong>{a.titulo}</strong>
                      <span>{a.sub}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <nav aria-label="Partes do Aprender" className="ap-partes">
              {PARTES.map((p, i) => (
                <button key={p.nome} type="button" onClick={() => ir(i + 1)} aria-current={i + 1 === pag ? 'true' : 'false'}>
                  <span>{i + 1}</span>
                  {p.nome}
                </button>
              ))}
            </nav>
          </main>
        </div>
        <div className="ap-cena" style={{ overflowX: 'auto' }}>
          <div style={{ position: 'relative', minWidth: '1180px', height: 'clamp(600px, var(--vh100, 100vh), 1100px)', overflow: 'hidden', color: '#1c2733', fontSize: '17px' }}>
            <div aria-hidden="true" style={{ position: 'absolute', inset: '0' }} dangerouslySetInnerHTML={{ __html: FUNDO }} />
            <main id="inicio">
              <div key={pag} className={cena} style={{ position: 'absolute', inset: '0' }}>
                <div aria-hidden="true" style={{ position: 'absolute', inset: '0' }} dangerouslySetInnerHTML={{ __html: CENAS[pag - 1] }} />
                <div className="tit" style={{ position: 'absolute', left: 'max(32px, calc(50% - 628px))', top: '98px', width: '640px' }}>
                  <p style={{ margin: '0 0 8px', fontSize: '15px', fontWeight: '700', letterSpacing: '.04em', textTransform: 'uppercase', color: '#1d4fc4' }}>
                    {parte.rotulo}
                  </p>
                  <h1 style={{ margin: '0', fontSize: '50px', lineHeight: '1.06', fontWeight: '800', color: '#14213d' }}>
                    {parte.titulo.split('<br>').map((t, i) => (i ? [<br key={i} />, t] : t))}
                  </h1>
                  <p style={{ margin: '12px 0 0', fontSize: '19px', lineHeight: '1.4', fontWeight: '500' }}>{parte.texto}</p>
                </div>
                <div id="assunto">
                  {ASSUNTOS.filter((a) => a.parte === pag).map((a) => (
                    <Link
                      key={a.n}
                      to={rotaDe(a.id)}
                      className="tag"
                      style={{
                        position: 'absolute', left: a.x + '%', top: a.y + '%', transform: 'translate(-50%, -50%)',
                        minHeight: '44px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '7px 16px 8px 8px', borderRadius: '12px', background: '#ffffff', color: '#1c2733',
                        textDecoration: 'none', whiteSpace: 'nowrap', boxShadow: '0 3px 0 #00000030', animationDelay: a.atraso + 's',
                      }}
                    >
                      <span aria-hidden="true" style={{ flex: 'none', width: '32px', height: '32px', borderRadius: '16px', background: '#14213d', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: '700' }}>
                        {a.n}
                      </span>
                      <span style={{ display: 'flex', flexDirection: 'column' }}>
                        <strong style={{ fontSize: '17px', lineHeight: '1.2' }}>{a.titulo}</strong>
                        <span style={{ fontSize: '14px', lineHeight: '1.25', color: '#4b5966' }}>{a.sub}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
              <button type="button" className="seta-nav" onClick={ant} disabled={pag === 1}
                aria-label={pag > 1 ? 'Voltar para ' + PARTES[pag - 2].nome : 'Primeira parte'} style={{ ...seta, left: '20px' }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button type="button" className="seta-nav" onClick={prox} disabled={pag === 3}
                aria-label={pag < 3 ? 'Seguir para ' + PARTES[pag].nome : 'Última parte'} style={{ ...seta, right: '20px' }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <nav aria-label="Partes do Aprender" style={{ position: 'absolute', left: '50%', bottom: '18px', translate: '-50% 0', display: 'flex', gap: '4px', padding: '5px', borderRadius: '28px', background: '#ffffff', boxShadow: '0 3px 0 #00000030', whiteSpace: 'nowrap' }}>
                {PARTES.map((p, i) => (
                  <button key={p.nome} type="button" className="pg" onClick={() => ir(i + 1)} aria-current={i + 1 === pag ? 'true' : 'false'}
                    style={{ minHeight: '44px', padding: '0 16px 0 6px', border: '0', borderRadius: '22px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600' }}>
                    <span className="pgn" style={{ width: '32px', height: '32px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' }}>{i + 1}</span>
                    {p.nome}
                  </button>
                ))}
              </nav>
            </main>
            <div style={{ position: 'absolute', left: '0', right: '0', top: '0' }}>
              <header
                style={{
                  maxWidth: '1320px',
                  margin: '0 auto',
                  boxSizing: 'border-box',
                  padding: '18px clamp(14px, 3vw, 32px)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                }}
              >
                <Link
                  to={ROTAS.inicio}
                  aria-label="EduSolos, início"
                  style={{ fontSize: '28px', fontWeight: '800', textDecoration: 'none', color: '#14213d' }}
                >
                  <span style={{ color: '#1d4fc4' }}>Edu</span>Solos
                </Link>
                <nav aria-label="Modos" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <Link
                    to={ROTAS.inicio}
                    style={{
                      minHeight: '46px',
                      padding: '0 clamp(11px, 2.2vw, 18px)',
                      borderRadius: '23px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      fontSize: 'clamp(15px, 2.4vw, 17px)',
                      fontWeight: '600',
                      textDecoration: 'none',
                      color: '#14213d',
                      background: '#ffffff',
                    }}
                  >
                    <svg
                      width="21"
                      height="21"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{ flex: 'none', display: 'block' }}
                    >
                      <path d="M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5" />
                    </svg>
                    Início
                  </Link>
                  <Link
                    to={ROTAS.aprender}
                    aria-current="page"
                    style={{
                      minHeight: '46px',
                      padding: '0 clamp(11px, 2.2vw, 18px)',
                      borderRadius: '23px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      fontSize: 'clamp(15px, 2.4vw, 17px)',
                      fontWeight: '600',
                      textDecoration: 'none',
                      color: '#ffffff',
                      background: '#14213d',
                    }}
                  >
                    <svg
                      width="21"
                      height="21"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{ flex: 'none', display: 'block' }}
                    >
                      <path d="M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6zM12 6v13.500" />
                    </svg>
                    Aprender
                  </Link>
                  <Link
                    to={ROTAS.calcular}
                    style={{
                      minHeight: '46px',
                      padding: '0 clamp(11px, 2.2vw, 18px)',
                      borderRadius: '23px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      fontSize: 'clamp(15px, 2.4vw, 17px)',
                      fontWeight: '600',
                      textDecoration: 'none',
                      color: '#14213d',
                      background: '#ffffff',
                    }}
                  >
                    <svg
                      width="21"
                      height="21"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{ flex: 'none', display: 'block' }}
                    >
                      <path d="M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1" />
                    </svg>
                    Calcular
                  </Link>
                  <Link
                    to={ROTAS.ensaiar}
                    style={{
                      minHeight: '46px',
                      padding: '0 clamp(11px, 2.2vw, 18px)',
                      borderRadius: '23px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      fontSize: 'clamp(15px, 2.4vw, 17px)',
                      fontWeight: '600',
                      textDecoration: 'none',
                      color: '#14213d',
                      background: '#ffffff',
                    }}
                  >
                    <svg
                      width="21"
                      height="21"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{ flex: 'none', display: 'block' }}
                    >
                      <path d="M10 3h4M11 3v6l-5.500 9.500A1.700 1.700 0 0 0 7 21h10a1.700 1.700 0 0 0 1.500-2.500L13 9V3M8 15h8" />
                    </svg>
                    Ensaiar
                  </Link>
                </nav>
              </header>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
