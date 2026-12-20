import { Component } from 'react';
import { Link } from 'react-router-dom';
import { MOD, fAgua, fCap, fPeneira, fPeso, fPredio, fTalude, grava, inicio, mm } from '../logica/inicio.js';
import { ROTAS } from '../rotas.js';
import '../estilo/inicio.css';

export class Inicio extends Component {
  renderVals() {
    const p = this.props || {},
      s = { ...(this._i = this._i || inicio(p)), ...this.state };
    const set = (k) => (e) => this.setState({ [k]: +e.target.value });
    const outra = () => {
      const k = MOD[(MOD.indexOf(s.mo) + 1) % MOD.length];
      grava(k);
      this.setState({ mo: k });
    };
    const ag = { ...mm(fAgua, s.agua) },
      pr = { ...mm(fPredio, s.predio) },
      ta = { ...mm(fTalude, s.talude) },
      ca = { ...mm(fCap, s.cap) },
      pe = { ...mm(fPeso, s.peso) },
      pn = { ...mm(fPeneira, s.peneira) };
    ag.set = set('agua');
    pr.set = set('predio');
    ta.set = set('talude');
    ca.set = set('cap');
    pe.set = set('peso');
    pn.set = set('peneira');
    return {
      outra,
      ag,
      pr,
      ta,
      ca,
      pe,
      pn,
      e_agua: s.mo === 'agua',
      e_predio: s.mo === 'predio',
      e_talude: s.mo === 'talude',
      e_cap: s.mo === 'cap',
      e_peso: s.mo === 'peso',
      e_peneira: s.mo === 'peneira',
    };
  }

  render() {
    const tela = this.renderVals();
    return (
      <div className="edusolos edusolos-inicio">
        <div style={{ background: '#ffffff', color: '#14213d', minHeight: '900px', fontSize: '17px', lineHeight: '1.4' }}>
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
                  <path d="M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5" />
                </svg>
                Início
              </Link>
              <Link
                to={ROTAS.aprender}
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
                  background: '#eef2fb',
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
                  background: '#eef2fb',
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
                  background: '#eef2fb',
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
          <main
            id="inicio"
            style={{
              maxWidth: '1320px',
              margin: '0 auto',
              boxSizing: 'border-box',
              padding: '0 clamp(14px, 3vw, 32px) 32px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div style={{ position: 'relative' }}>
              {tela.e_agua ? (
                <section
                  style={{
                    borderRadius: '28px',
                    background: '#ffc83d',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'stretch',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    className="hzT"
                    style={{
                      flex: '1 1 420px',
                      minWidth: '0',
                      boxSizing: 'border-box',
                      padding: 'clamp(24px, 4vw, 40px) clamp(20px, 4vw, 44px) 30px',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <h1 style={{ margin: '0', paddingRight: '4px', fontSize: 'clamp(34px, 8.5vw, 52px)', lineHeight: '1.02', fontWeight: '800' }}>
                      Quanta água cabe neste solo?
                    </h1>
                    <p style={{ margin: '14px 0 22px', fontSize: '20px', lineHeight: '1.35', minHeight: '81px' }}>{tela.ag?.msg}</p>
                    <label
                      htmlFor="h-agua"
                      style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontWeight: '600', fontSize: '18px' }}
                    >
                      <span>Despeje água</span>
                      <span style={{ textAlign: 'right' }}>{tela.ag?.vt}</span>
                    </label>
                    <input id="h-agua" type="range" min="0" max="100" step="1" value={tela.ag?.v} onChange={tela.ag?.set} />
                    <p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '1.3', opacity: '.8' }}>
                      Os grãos e o volume do pote ficam iguais. Só a água muda.
                    </p>
                    <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      <Link
                        to={ROTAS.aprenderIndices}
                        style={{
                          minHeight: '50px',
                          padding: '0 24px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          background: '#14213d',
                          color: '#ffffff',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Entender por quê
                      </Link>
                      <Link
                        to={ROTAS.indices}
                        style={{
                          minHeight: '50px',
                          padding: '0 22px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          border: '2px solid #14213d',
                          boxSizing: 'border-box',
                          color: '#14213d',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Calcular com meus dados
                      </Link>
                    </div>
                  </div>
                  <div className="pn" style={{ flex: '1.1 1 420px', minWidth: '0', background: '#ffb21f' }}>
                    <svg
                      viewBox="0 0 620 420"
                      role="img"
                      aria-label="Pote com grãos de solo e água"
                      style={{ display: 'block', width: '100%', height: '100%', maxHeight: '430px' }}
                    >
                      <g className="hz">
                        <defs>
                          <clipPath id="pote">
                            <path d="M150 70H470V352Q470 384 438 384H182Q150 384 150 352Z" />
                          </clipPath>
                        </defs>
                        <ellipse cx="318" cy="390" rx="190" ry="14" fill="#c97f00" opacity=".5" />
                        <g clipPath="url(#pote)">
                          <rect x="150" y="70" width="320" height="320" fill="#fff6df" />
                          <rect x="150" y={tela.ag?.yA} className="enche" width="320" height="320" fill="#3b9be0" />
                          <path d={tela.ag?.onda} fill="#7cc4f2" />
                          <path d={tela.ag?.graos} fill="#c8643a" />
                          <path d={tela.ag?.luz} fill="#e08a5e" />
                        </g>
                        <path
                          d="M146 58V352Q146 388 182 388H438Q474 388 474 352V58"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="10"
                          strokeLinecap="round"
                        />
                        <path d="M172 96V330" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity=".6" />
                      </g>
                    </svg>
                  </div>
                </section>
              ) : null}
              {tela.e_predio ? (
                <section
                  style={{
                    borderRadius: '28px',
                    background: '#8fc8f5',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'stretch',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    className="hzT"
                    style={{
                      flex: '1 1 420px',
                      minWidth: '0',
                      boxSizing: 'border-box',
                      padding: 'clamp(24px, 4vw, 40px) clamp(20px, 4vw, 44px) 30px',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <h1 style={{ margin: '0', paddingRight: '4px', fontSize: 'clamp(34px, 8.5vw, 52px)', lineHeight: '1.02', fontWeight: '800' }}>
                      Quanto este prédio afunda?
                    </h1>
                    <p style={{ margin: '14px 0 22px', fontSize: '20px', lineHeight: '1.35', minHeight: '81px' }}>{tela.pr?.msg}</p>
                    <label
                      htmlFor="h-predio"
                      style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontWeight: '600', fontSize: '18px' }}
                    >
                      <span>Andares</span>
                      <span style={{ textAlign: 'right' }}>{tela.pr?.vt}</span>
                    </label>
                    <input id="h-predio" type="range" min="1" max="30" step="1" value={tela.pr?.v} onChange={tela.pr?.set} />
                    <p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '1.3', opacity: '.8' }}>
                      Valores ilustrativos: argila mole com 6 m de espessura e cerca de 12 kPa por andar.
                    </p>
                    <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      <Link
                        to={ROTAS.aprender}
                        style={{
                          minHeight: '50px',
                          padding: '0 24px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          background: '#14213d',
                          color: '#ffffff',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Entender por quê
                      </Link>
                      <Link
                        to={ROTAS.acrescimo}
                        style={{
                          minHeight: '50px',
                          padding: '0 22px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          border: '2px solid #14213d',
                          boxSizing: 'border-box',
                          color: '#14213d',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Calcular a carga no solo
                      </Link>
                    </div>
                  </div>
                  <div className="pn" style={{ flex: '1.1 1 420px', minWidth: '0', background: '#d6ecfb' }}>
                    <svg
                      viewBox="0 0 620 420"
                      role="img"
                      aria-label="Prédio sobre uma camada de argila mole"
                      style={{ display: 'block', width: '100%', height: '100%', maxHeight: '430px' }}
                    >
                      <g className="hz">
                        <path d={tela.pr?.bulbo} fill="none" stroke="#ffffff" strokeWidth="3" strokeDasharray="7 7" opacity={tela.pr?.opB} />
                        <path d={tela.pr?.areia} fill="#e9b872" />
                        <path d={tela.pr?.argila} fill="#a8674a" />
                        <g className="cai">
                          <rect x="250" y={tela.pr?.topo} width="120" height={tela.pr?.alt} rx="3" fill="#14213d" />
                          <path d={tela.pr?.jan} fill="#ffc83d" />
                        </g>
                        <path d={tela.pr?.reg} stroke="#14213d" strokeWidth="3" strokeLinecap="round" />
                        <text x="412" y={tela.pr?.yT} fontSize="24" fontFamily="Outfit, Segoe UI, sans-serif" fontWeight="700" fill="#14213d">
                          {tela.pr?.sTxt}
                        </text>
                        <text x="24" y="406" fontSize="17" fontFamily="Outfit, Segoe UI, sans-serif" fontWeight="700" fill="#ffffff">
                          argila mole
                        </text>
                      </g>
                    </svg>
                  </div>
                </section>
              ) : null}
              {tela.e_talude ? (
                <section
                  style={{
                    borderRadius: '28px',
                    background: '#b6e08a',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'stretch',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    className="hzT"
                    style={{
                      flex: '1 1 420px',
                      minWidth: '0',
                      boxSizing: 'border-box',
                      padding: 'clamp(24px, 4vw, 40px) clamp(20px, 4vw, 44px) 30px',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <h1 style={{ margin: '0', paddingRight: '4px', fontSize: 'clamp(34px, 8.5vw, 52px)', lineHeight: '1.02', fontWeight: '800' }}>
                      Por que o talude desliza?
                    </h1>
                    <p style={{ margin: '14px 0 22px', fontSize: '20px', lineHeight: '1.35', minHeight: '81px' }}>{tela.ta?.msg}</p>
                    <label
                      htmlFor="h-talude"
                      style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontWeight: '600', fontSize: '18px' }}
                    >
                      <span>Inclinação</span>
                      <span style={{ textAlign: 'right' }}>{tela.ta?.vt}</span>
                    </label>
                    <input id="h-talude" type="range" min="10" max="60" step="1" value={tela.ta?.v} onChange={tela.ta?.set} />
                    <p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '1.3', opacity: '.8' }}>
                      Solo arenoso seco, com ângulo de atrito de 32°. FS pela conta simplificada de talude infinito.
                    </p>
                    <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      <Link
                        to={ROTAS.aprender}
                        style={{
                          minHeight: '50px',
                          padding: '0 24px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          background: '#14213d',
                          color: '#ffffff',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Entender por quê
                      </Link>
                      <Link
                        to={ROTAS.calcular}
                        style={{
                          minHeight: '50px',
                          padding: '0 22px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          border: '2px solid #14213d',
                          boxSizing: 'border-box',
                          color: '#14213d',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Ver as ferramentas
                      </Link>
                    </div>
                  </div>
                  <div className="pn" style={{ flex: '1.1 1 420px', minWidth: '0', background: '#e4f4d2', display: 'flex', alignItems: 'flex-end' }}>
                    <svg
                      viewBox="0 0 620 420"
                      role="img"
                      aria-label="Talude com uma superfície de ruptura curva e a massa de solo que escorrega por ela"
                      style={{ display: 'block', width: '100%', height: 'auto' }}
                    >
                      <g className="hz">
                        <defs>
                          <clipPath id="massaT">
                            <path d={tela.ta?.massa} />
                          </clipPath>
                        </defs>
                        <path d={tela.ta?.solo} fill="#d9a35f" />
                        <path d={tela.ta?.grama} fill="none" stroke="#4f9a3a" strokeWidth="7" strokeLinejoin="round" />
                        <g className={tela.ta?.cls} style={tela.ta?.gira}>
                          <path d={tela.ta?.massa} fill="#e9b872" />
                          <path d={tela.ta?.camadas} clipPath="url(#massaT)" fill="none" stroke="#d39a5c" strokeWidth="5" strokeLinecap="round" />
                          <path d={tela.ta?.gramaM} fill="none" stroke="#4f9a3a" strokeWidth="7" strokeLinejoin="round" />
                        </g>
                        <path d={tela.ta?.orig} fill="none" stroke="#14213d" strokeWidth="3" strokeDasharray="8 7" opacity={tela.ta?.opO} />
                        <path d={tela.ta?.arcoR} fill="none" stroke="#b23410" strokeWidth="4" strokeDasharray="12 8" strokeLinecap="round" opacity={tela.ta?.opA} />
                        <path d={tela.ta?.fend} fill="#6b3f22" />
                        <path d={tela.ta?.arco} fill="none" stroke="#14213d" strokeWidth="3" />
                        <text x={tela.ta?.xA} y="350" fontSize="20" fontFamily="Outfit, Segoe UI, sans-serif" fontWeight="700" fill="#14213d">
                          {tela.ta?.bTxt}
                        </text>
                        <rect x="22" y="22" width="150" height="54" rx="14" fill="#ffffff" />
                        <text x="38" y="58" fontSize="26" fontFamily="Outfit, Segoe UI, sans-serif" fontWeight="700" fill={tela.ta?.corFS}>
                          {tela.ta?.fsTxt}
                        </text>
                      </g>
                    </svg>
                  </div>
                </section>
              ) : null}
              {tela.e_cap ? (
                <section
                  style={{
                    borderRadius: '28px',
                    background: '#9fd4f7',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'stretch',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    className="hzT"
                    style={{
                      flex: '1 1 420px',
                      minWidth: '0',
                      boxSizing: 'border-box',
                      padding: 'clamp(24px, 4vw, 40px) clamp(20px, 4vw, 44px) 30px',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <h1 style={{ margin: '0', paddingRight: '4px', fontSize: 'clamp(34px, 8.5vw, 52px)', lineHeight: '1.02', fontWeight: '800' }}>
                      Até onde a água sobe no solo?
                    </h1>
                    <p style={{ margin: '14px 0 22px', fontSize: '20px', lineHeight: '1.35', minHeight: '81px' }}>{tela.ca?.msg}</p>
                    <label
                      htmlFor="h-cap"
                      style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontWeight: '600', fontSize: '18px' }}
                    >
                      <span>Tamanho do grão</span>
                      <span style={{ textAlign: 'right' }}>{tela.ca?.vt}</span>
                    </label>
                    <input id="h-cap" type="range" min="0" max="5" step="1" value={tela.ca?.v} onChange={tela.ca?.set} />
                    <p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '1.3', opacity: '.8' }}>
                      Ordem de grandeza pela regra de Hazen. A régua ao lado cresce de dez em dez.
                    </p>
                    <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      <Link
                        to={ROTAS.aprender}
                        style={{
                          minHeight: '50px',
                          padding: '0 24px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          background: '#14213d',
                          color: '#ffffff',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Entender por quê
                      </Link>
                      <Link
                        to={ROTAS.tensoes}
                        style={{
                          minHeight: '50px',
                          padding: '0 22px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          border: '2px solid #14213d',
                          boxSizing: 'border-box',
                          color: '#14213d',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Calcular as tensões
                      </Link>
                    </div>
                  </div>
                  <div className="pn" style={{ flex: '1.1 1 420px', minWidth: '0', background: '#e1f1fc' }}>
                    <svg
                      viewBox="0 0 620 420"
                      role="img"
                      aria-label="Coluna de solo com a base dentro da água"
                      style={{ display: 'block', width: '100%', height: '100%', maxHeight: '430px' }}
                    >
                      <g className="hz">
                        <defs>
                          <clipPath id="col">
                            <rect x="250" y="40" width="120" height="340" rx="6" />
                          </clipPath>
                        </defs>
                        <rect x="170" y="352" width="280" height="48" rx="10" fill="#3b9be0" />
                        <g clipPath="url(#col)">
                          <rect x="250" y="40" width="120" height="340" fill="#fff6df" />
                          <rect x="250" y={tela.ca?.yA} width="120" height="400" fill="#3b9be0" className="enche" />
                          <path d={tela.ca?.graos} fill="#c8643a" />
                        </g>
                        <rect x="248" y="38" width="124" height="344" rx="8" fill="none" stroke="#ffffff" strokeWidth="6" />
                        <path d={`M420 360V60${tela.ca?.marcas}`} stroke="#14213d" strokeWidth="3" fill="none" />
                        {(tela.ca?.rot || []).map((r, i) => (
                          <text key={i} x="448" y={r.y} fontSize="17" fontFamily="Outfit, Segoe UI, sans-serif" fontWeight="700" fill="#14213d">
                            {r.t}
                          </text>
                        ))}
                        <path d={`M380 ${tela.ca?.yA}H414`} stroke="#1d4fc4" strokeWidth="4" strokeLinecap="round" />
                      </g>
                    </svg>
                  </div>
                </section>
              ) : null}
              {tela.e_peso ? (
                <section
                  style={{
                    borderRadius: '28px',
                    background: '#ff9d73',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'stretch',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    className="hzT"
                    style={{
                      flex: '1 1 420px',
                      minWidth: '0',
                      boxSizing: 'border-box',
                      padding: 'clamp(24px, 4vw, 40px) clamp(20px, 4vw, 44px) 30px',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <h1 style={{ margin: '0', paddingRight: '4px', fontSize: 'clamp(34px, 8.5vw, 52px)', lineHeight: '1.02', fontWeight: '800' }}>
                      Quanto pesa a terra sobre este ponto?
                    </h1>
                    <p style={{ margin: '14px 0 22px', fontSize: '20px', lineHeight: '1.35', minHeight: '81px' }}>{tela.pe?.msg}</p>
                    <label
                      htmlFor="h-peso"
                      style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontWeight: '600', fontSize: '18px' }}
                    >
                      <span>Profundidade</span>
                      <span style={{ textAlign: 'right' }}>{tela.pe?.vt}</span>
                    </label>
                    <input id="h-peso" type="range" min="0" max="30" step="1" value={tela.pe?.v} onChange={tela.pe?.set} />
                    <p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '1.3', opacity: '.8' }}>
                      Solo com peso específico de 18 kN/m³ e um carro de cerca de 1,5 t.
                    </p>
                    <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      <Link
                        to={ROTAS.aprender}
                        style={{
                          minHeight: '50px',
                          padding: '0 24px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          background: '#14213d',
                          color: '#ffffff',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Entender por quê
                      </Link>
                      <Link
                        to={ROTAS.tensoes}
                        style={{
                          minHeight: '50px',
                          padding: '0 22px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          border: '2px solid #14213d',
                          boxSizing: 'border-box',
                          color: '#14213d',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Calcular com meus dados
                      </Link>
                    </div>
                  </div>
                  <div className="pn" style={{ flex: '1.1 1 420px', minWidth: '0', background: '#ffe1d3' }}>
                    <svg
                      viewBox="0 0 620 420"
                      role="img"
                      aria-label="Perfil de solo com um ponto em profundidade e carros empilhados"
                      style={{ display: 'block', width: '100%', height: '100%', maxHeight: '430px' }}
                    >
                      <g className="hz">
                        <rect x="40" y="50" width="300" height="350" fill="#e9b872" />
                        <rect x="40" y="150" width="300" height="130" fill="#d39a5c" />
                        <rect x="40" y="280" width="300" height="120" fill="#b8774a" />
                        <path d="M40 50H340" stroke="#4f9a3a" strokeWidth="7" />
                        <rect x="170" y="50" width="40" height={tela.pe?.hC} fill="#14213d" opacity=".3" />
                        <circle cx="190" cy={tela.pe?.y} r="11" fill="#14213d" />
                        <circle cx="190" cy={tela.pe?.y} r="5" fill="#ffc83d" />
                        <text x="214" y={tela.pe?.yT} fontSize="20" fontFamily="Outfit, Segoe UI, sans-serif" fontWeight="700" fill="#14213d">
                          {tela.pe?.sTxt}
                        </text>
                        <g className="pop">
                          <path d={tela.pe?.carros} fill="#1d4fc4" />
                          <path d={tela.pe?.rodas} fill="#14213d" />
                        </g>
                        <text x="384" y="414" fontSize="19" fontFamily="Outfit, Segoe UI, sans-serif" fontWeight="700" fill="#14213d">
                          {tela.pe?.nTxt}
                        </text>
                      </g>
                    </svg>
                  </div>
                </section>
              ) : null}
              {tela.e_peneira ? (
                <section
                  style={{
                    borderRadius: '28px',
                    background: '#cfc6ff',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'stretch',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    className="hzT"
                    style={{
                      flex: '1 1 420px',
                      minWidth: '0',
                      boxSizing: 'border-box',
                      padding: 'clamp(24px, 4vw, 40px) clamp(20px, 4vw, 44px) 30px',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <h1 style={{ margin: '0', paddingRight: '4px', fontSize: 'clamp(34px, 8.5vw, 52px)', lineHeight: '1.02', fontWeight: '800' }}>
                      Qual grão passa na peneira?
                    </h1>
                    <p style={{ margin: '14px 0 22px', fontSize: '20px', lineHeight: '1.35', minHeight: '81px' }}>{tela.pn?.msg}</p>
                    <label
                      htmlFor="h-peneira"
                      style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontWeight: '600', fontSize: '18px' }}
                    >
                      <span>Abertura da peneira</span>
                      <span style={{ textAlign: 'right' }}>{tela.pn?.vt}</span>
                    </label>
                    <input id="h-peneira" type="range" min="0" max="7" step="1" value={tela.pn?.v} onChange={tela.pn?.set} />
                    <p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '1.3', opacity: '.8' }}>Amostra ilustrativa de uma areia siltosa.</p>
                    <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      <Link
                        to={ROTAS.aprender}
                        style={{
                          minHeight: '50px',
                          padding: '0 24px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          background: '#14213d',
                          color: '#ffffff',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Entender por quê
                      </Link>
                      <Link
                        to={ROTAS.granulometria}
                        style={{
                          minHeight: '50px',
                          padding: '0 22px',
                          borderRadius: '25px',
                          display: 'flex',
                          alignItems: 'center',
                          border: '2px solid #14213d',
                          boxSizing: 'border-box',
                          color: '#14213d',
                          fontWeight: '600',
                          textDecoration: 'none',
                        }}
                      >
                        Calcular com meus dados
                      </Link>
                    </div>
                  </div>
                  <div className="pn" style={{ flex: '1.1 1 420px', minWidth: '0', background: '#ebe7ff' }}>
                    <svg
                      viewBox="0 0 620 420"
                      role="img"
                      aria-label="Peneira com grãos retidos e grãos que passaram para o fundo"
                      style={{ display: 'block', width: '100%', height: '100%', maxHeight: '430px' }}
                    >
                      <g className="hz">
                        <rect x="200" y="330" width="220" height="56" rx="10" fill="#14213d" />
                        <path d={tela.pn?.passa} fill="#c8643a" />
                        <path d={tela.pn?.chuva} fill="#c8643a" className="chove" />
                        <g className="treme">
                          <path d={tela.pn?.fica} fill="#c8643a" />
                          <path d={tela.pn?.luz} fill="#e08a5e" />
                          <path d="M186 120V230H434V120" fill="none" stroke="#ffffff" strokeWidth="10" strokeLinejoin="round" />
                          <path d="M190 232H430" stroke="#14213d" strokeWidth="5" strokeDasharray={tela.pn?.malha} />
                        </g>
                        <rect x="440" y="300" width="150" height="54" rx="14" fill="#ffffff" />
                        <text x="456" y="336" fontSize="24" fontFamily="Outfit, Segoe UI, sans-serif" fontWeight="700" fill="#14213d">
                          {tela.pn?.pTxt}
                        </text>
                      </g>
                    </svg>
                  </div>
                </section>
              ) : null}
              <button
                type="button"
                className="ou"
                onClick={tela.outra}
                style={{
                  position: 'absolute',
                  top: '14px',
                  right: '14px',
                  zIndex: '2',
                  minHeight: '46px',
                  padding: '0 18px',
                  border: '0',
                  borderRadius: '23px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#ffffff',
                  color: '#14213d',
                  fontSize: '16px',
                  fontWeight: '600',
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{ display: 'block' }}
                >
                  <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />
                </svg>
                Outra pergunta
              </button>
            </div>
            <section aria-label="O que você quer fazer" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
              <Link
                to={ROTAS.aprender}
                className="tl"
                style={{
                  flex: '1 1 280px',
                  minWidth: '0',
                  boxSizing: 'border-box',
                  minHeight: '108px',
                  borderRadius: '22px',
                  padding: '20px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '18px',
                  textDecoration: 'none',
                  background: '#14213d',
                  color: '#ffffff',
                }}
              >
                <span style={{ color: '#ffc83d' }}>
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    style={{ flex: 'none', display: 'block' }}
                  >
                    <path d="M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6zM12 6v13.500" />
                  </svg>
                </span>
                <span style={{ minWidth: '0' }}>
                  <strong style={{ display: 'block', fontSize: '26px', lineHeight: '1.1' }}>Aprender</strong>
                  <span style={{ fontSize: '17px', lineHeight: '1.3' }}>Resumos com figuras para mexer</span>
                </span>
              </Link>
              <Link
                to={ROTAS.calcular}
                className="tl"
                style={{
                  flex: '1 1 280px',
                  minWidth: '0',
                  boxSizing: 'border-box',
                  minHeight: '108px',
                  borderRadius: '22px',
                  padding: '20px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '18px',
                  textDecoration: 'none',
                  background: '#1d4fc4',
                  color: '#ffffff',
                }}
              >
                <span style={{ color: '#ffffff' }}>
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    style={{ flex: 'none', display: 'block' }}
                  >
                    <path d="M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1" />
                  </svg>
                </span>
                <span style={{ minWidth: '0' }}>
                  <strong style={{ display: 'block', fontSize: '26px', lineHeight: '1.1' }}>Calcular</strong>
                  <span style={{ fontSize: '17px', lineHeight: '1.3' }}>Seus dados, passo a passo</span>
                </span>
              </Link>
              <Link
                to={ROTAS.ensaiar}
                className="tl"
                style={{
                  flex: '1 1 280px',
                  minWidth: '0',
                  boxSizing: 'border-box',
                  minHeight: '108px',
                  borderRadius: '22px',
                  padding: '20px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '18px',
                  textDecoration: 'none',
                  background: '#ff8a5c',
                  color: '#14213d',
                }}
              >
                <span style={{ color: '#14213d' }}>
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    style={{ flex: 'none', display: 'block' }}
                  >
                    <path d="M10 3h4M11 3v6l-5.500 9.500A1.700 1.700 0 0 0 7 21h10a1.700 1.700 0 0 0 1.500-2.500L13 9V3M8 15h8" />
                  </svg>
                </span>
                <span style={{ minWidth: '0' }}>
                  <strong style={{ display: 'block', fontSize: '26px', lineHeight: '1.1' }}>Ensaiar</strong>
                  <span style={{ fontSize: '17px', lineHeight: '1.3' }}>O ensaio nas suas mãos, em 3D</span>
                </span>
              </Link>
            </section>
            <h2 style={{ margin: '14px 0 0', fontSize: '26px', lineHeight: '1.15', fontWeight: '700' }}>Ou comece por um assunto</h2>
            <section id="assunto" aria-label="Assuntos" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
              <Link
                to={ROTAS.aprenderIndices}
                className="tl"
                style={{
                  flex: '1 1 250px',
                  minWidth: '0',
                  boxSizing: 'border-box',
                  minHeight: '206px',
                  borderRadius: '22px',
                  padding: '18px 20px',
                  position: 'relative',
                  overflow: 'hidden',
                  background: '#c9421a',
                  color: '#ffffff',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <svg
                  viewBox="0 0 240 120"
                  aria-hidden="true"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ display: 'block', width: '100%', height: '104px', marginBottom: 'auto' }}
                >
                  <circle cx="120" cy="60" r="56" fill="#ffc83d" />
                  <path d="M112 20A41 41 0 0 0 112 100ZM128 20A41 41 0 0 1 128 100Z" fill="#14213d" />
                  <path d="M176 60H214" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
                  <circle cx="218" cy="60" r="11" fill="#fff" />
                </svg>
                <strong style={{ fontSize: '20px', lineHeight: '1.15', marginTop: '12px' }}>Índices e limites</strong>
                <span style={{ fontSize: '15px', lineHeight: '1.3', marginTop: '3px' }}>Do pó à lama</span>
              </Link>
              <Link
                to={ROTAS.aprender}
                className="tl"
                style={{
                  flex: '1 1 250px',
                  minWidth: '0',
                  boxSizing: 'border-box',
                  minHeight: '206px',
                  borderRadius: '22px',
                  padding: '18px 20px',
                  position: 'relative',
                  overflow: 'hidden',
                  background: '#2563eb',
                  color: '#ffffff',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <svg
                  viewBox="0 0 240 120"
                  aria-hidden="true"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ display: 'block', width: '100%', height: '104px', marginBottom: 'auto' }}
                >
                  <circle cx="46" cy="66" r="40" fill="#8db5ff" />
                  <circle cx="118" cy="78" r="27" fill="#ffc83d" />
                  <circle cx="170" cy="88" r="16" fill="#fff" />
                  <circle cx="203" cy="94" r="9" fill="#8db5ff" />
                  <circle cx="224" cy="98" r="4" fill="#ffc83d" />
                </svg>
                <strong style={{ fontSize: '20px', lineHeight: '1.15', marginTop: '12px' }}>Granulometria</strong>
                <span style={{ fontSize: '15px', lineHeight: '1.3', marginTop: '3px' }}>Do pedregulho à argila</span>
              </Link>
              <Link
                to={ROTAS.aprender}
                className="tl"
                style={{
                  flex: '1 1 250px',
                  minWidth: '0',
                  boxSizing: 'border-box',
                  minHeight: '206px',
                  borderRadius: '22px',
                  padding: '18px 20px',
                  position: 'relative',
                  overflow: 'hidden',
                  background: '#14213d',
                  color: '#ffffff',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <svg
                  viewBox="0 0 240 120"
                  aria-hidden="true"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ display: 'block', width: '100%', height: '104px', marginBottom: 'auto' }}
                >
                  <path d="M20 104C70 10 160 4 222 104" stroke="#ffc83d" strokeWidth="10" fill="none" strokeLinecap="round" />
                  <circle cx="122" cy="31" r="15" fill="#ff7a45" />
                </svg>
                <strong style={{ fontSize: '20px', lineHeight: '1.15', marginTop: '12px' }}>Compactação</strong>
                <span style={{ fontSize: '15px', lineHeight: '1.3', marginTop: '3px' }}>O ponto certo de água</span>
              </Link>
              <Link
                to={ROTAS.aprender}
                className="tl"
                style={{
                  flex: '1 1 250px',
                  minWidth: '0',
                  boxSizing: 'border-box',
                  minHeight: '206px',
                  borderRadius: '22px',
                  padding: '18px 20px',
                  position: 'relative',
                  overflow: 'hidden',
                  background: '#bfe0fb',
                  color: '#14213d',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <svg
                  viewBox="0 0 240 120"
                  aria-hidden="true"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ display: 'block', width: '100%', height: '104px', marginBottom: 'auto' }}
                >
                  <rect x="20" y="8" width="200" height="30" rx="6" fill="#ffc83d" />
                  <rect x="20" y="42" width="200" height="30" rx="6" fill="#ff7a45" />
                  <rect x="20" y="76" width="200" height="34" rx="6" fill="#14213d" />
                  <path d="M180 14V96M166 82L180 98L194 82" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <strong style={{ fontSize: '20px', lineHeight: '1.15', marginTop: '12px' }}>Tensões geostáticas</strong>
                <span style={{ fontSize: '15px', lineHeight: '1.3', marginTop: '3px' }}>O peso de cada camada</span>
              </Link>
              <Link
                to={ROTAS.aprender}
                className="tl"
                style={{
                  flex: '1 1 250px',
                  minWidth: '0',
                  boxSizing: 'border-box',
                  minHeight: '206px',
                  borderRadius: '22px',
                  padding: '18px 20px',
                  position: 'relative',
                  overflow: 'hidden',
                  background: '#ffd9c7',
                  color: '#14213d',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <svg
                  viewBox="0 0 240 120"
                  aria-hidden="true"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ display: 'block', width: '100%', height: '104px', marginBottom: 'auto' }}
                >
                  <path d="M60 26C40 100 80 118 120 118S200 100 180 26Z" fill="#ff9d73" />
                  <path d="M82 26C74 76 96 88 120 88S166 76 158 26Z" fill="#f4632f" />
                  <rect x="80" y="6" width="80" height="22" rx="4" fill="#14213d" />
                </svg>
                <strong style={{ fontSize: '20px', lineHeight: '1.15', marginTop: '12px' }}>Acréscimo de tensões</strong>
                <span style={{ fontSize: '15px', lineHeight: '1.3', marginTop: '3px' }}>Até onde a carga chega</span>
              </Link>
              <Link
                to={ROTAS.aprender}
                className="tl"
                style={{
                  flex: '1 1 250px',
                  minWidth: '0',
                  boxSizing: 'border-box',
                  minHeight: '206px',
                  borderRadius: '22px',
                  padding: '18px 20px',
                  position: 'relative',
                  overflow: 'hidden',
                  background: '#d9d2ff',
                  color: '#14213d',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <svg
                  viewBox="0 0 240 120"
                  aria-hidden="true"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ display: 'block', width: '100%', height: '104px', marginBottom: 'auto' }}
                >
                  <rect x="90" y="8" width="60" height="66" rx="5" fill="#14213d" />
                  <path d="M14 62H70Q84 62 92 74T120 88T148 74T170 62H226V112H14Z" fill="#7a68e0" />
                </svg>
                <strong style={{ fontSize: '20px', lineHeight: '1.15', marginTop: '12px' }}>Recalque</strong>
                <span style={{ fontSize: '15px', lineHeight: '1.3', marginTop: '3px' }}>Por que o prédio afunda</span>
              </Link>
              <Link
                to={ROTAS.aprender}
                className="tl"
                style={{
                  flex: '1 1 250px',
                  minWidth: '0',
                  boxSizing: 'border-box',
                  minHeight: '206px',
                  borderRadius: '22px',
                  padding: '18px 20px',
                  position: 'relative',
                  overflow: 'hidden',
                  background: '#ffc83d',
                  color: '#14213d',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <svg
                  viewBox="0 0 240 120"
                  aria-hidden="true"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ display: 'block', width: '100%', height: '104px', marginBottom: 'auto' }}
                >
                  <path d="M30 14H190L150 58H30Z" fill="#14213d" />
                  <path d="M62 70H206V112H22L62 70Z" fill="#f4632f" />
                </svg>
                <strong style={{ fontSize: '20px', lineHeight: '1.15', marginTop: '12px' }}>Cisalhamento</strong>
                <span style={{ fontSize: '15px', lineHeight: '1.3', marginTop: '3px' }}>Quando o solo rompe</span>
              </Link>
            </section>
          </main>
        </div>
      </div>
    );
  }
}
