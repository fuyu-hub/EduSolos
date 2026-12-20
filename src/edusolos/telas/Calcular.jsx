import { Component } from 'react';
import { Link } from 'react-router-dom';
import { BarraTopo } from '../componentes/BarraTopo.jsx';
import { BarraLateral } from '../componentes/BarraLateral.jsx';
import { Q, num } from '../logica/calcular';
import { casca } from '../logica/comum.js';
import { ROTAS } from '../rotas.js';
import '../estilo/ferramentas.css';

export class Calcular extends Component {
  state = { k: 'w', v: { mu: '194,6', ms: '175,7', t: '18,0', g: '2,65', gd: '15,77', ll: '38', lp: '20' } };
  renderVals() {
    const { k, v } = this.state,
      q = Q[k],
      n = {};
    for (const [c] of q.c) n[c] = num(v[c]);
    const ok = Object.values(n).every((x) => !isNaN(x)) && q.r(n);
    return {
      ...casca(this, this.props || {}),
      abas: Object.keys(Q).map((x) => ({
        n: Q[x].n,
        on: x === k,
        bg: x === k ? 'var(--on)' : 'var(--sf2)',
        fg: x === k ? '#ffffff' : 'var(--tx)',
        ir: () => this.setState({ k: x }),
      })),
      campos: q.c.map(([c, l]) => ({ id: 'q-' + c, n: l, v: v[c], set: (e) => this.setState({ v: { ...this.state.v, [c]: e.target.value } }) })),
      nomeR: ok ? (k === 'i' ? 'Índice de plasticidade' : q.n) : 'Confira os valores',
      res: ok || '–',
    };
  }

  render() {
    const tela = this.renderVals();
    return (
      <div className="edusolos edusolos-app">
        <div
          className={`es ${tela.tc}`}
          style={{
            position: 'relative',
            overflow: 'clip',
            minHeight: 'var(--vh100, 100vh)',
            background: 'var(--fu)',
            color: 'var(--tx)',
            fontFamily: "'Outfit', 'Segoe UI', sans-serif",
            fontSize: '17px',
            lineHeight: '1.4',
          }}
        >
          <div className="ot" style={{ display: 'flex', minHeight: 'inherit' }}>
            <BarraLateral tela={tela} />
            <main
              style={{ flex: '1 1 0', minWidth: '0', boxSizing: 'border-box', padding: 'clamp(16px, 2.2vw, 30px) clamp(14px, 2.2vw, 30px) 36px' }}
            >
<BarraTopo />
              <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <section
                  className="en"
                  style={{
                    borderRadius: '28px',
                    background: 'var(--bz)',
                    color: '#ffffff',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '24px 48px',
                    padding: 'clamp(22px, 3.5vw, 36px) clamp(18px, 4vw, 40px)',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ flex: '1 1 300px', minWidth: '0' }}>
                    <h1 style={{ margin: '0', fontSize: 'clamp(34px, 7vw, 46px)', lineHeight: '1.02', fontWeight: '800' }}>
                      O que você precisa calcular?
                    </h1>
                    <p style={{ margin: '14px 0 0', fontSize: '20px', lineHeight: '1.35', maxWidth: '34ch' }}>
                      Escolha uma ferramenta abaixo ou resolva aqui uma conta rápida.
                    </p>
                  </div>
                  <div
                    style={{
                      flex: '1.4 1 min(100%, 430px)',
                      minWidth: '0',
                      boxSizing: 'border-box',
                      background: 'var(--sf)',
                      color: 'var(--tx)',
                      borderRadius: '20px',
                      padding: '18px 22px 20px',
                    }}
                  >
                    <div role="group" aria-label="Conta rápida" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(tela.abas || []).map((b, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={b.ir}
                          aria-pressed={b.on}
                          style={{
                            minHeight: '44px',
                            padding: '0 16px',
                            border: '0',
                            borderRadius: '22px',
                            fontSize: '16px',
                            fontWeight: '600',
                            background: b.bg,
                            color: b.fg,
                          }}
                        >
                          {b.n}
                        </button>
                      ))}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px', margin: '14px 0' }}>
                      {(tela.campos || []).map((c, i) => (
                        <div key={i}>
                          <label htmlFor={c.id} style={{ display: 'block', fontSize: '15px', color: 'var(--tx2)' }}>
                            {c.n}
                          </label>
                          <input
                            id={c.id}
                            inputMode="decimal"
                            value={c.v}
                            onChange={c.set}
                            style={{
                              boxSizing: 'border-box',
                              width: '100%',
                              minHeight: '48px',
                              marginTop: '3px',
                              fontSize: '20px',
                              fontWeight: '600',
                              border: '2px solid var(--bd)',
                              borderRadius: '12px',
                              padding: '0 12px',
                              background: 'var(--sf)',
                              color: 'var(--tx)',
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <div
                      aria-live="polite"
                      style={{
                        background: '#ffc83d',
                        color: '#14213d',
                        borderRadius: '14px',
                        padding: '14px 18px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px 20px',
                      }}
                    >
                      <span style={{ minWidth: '0', fontSize: '19px', fontWeight: '600' }}>{tela.nomeR}</span>
                      <strong style={{ fontSize: '40px', lineHeight: '1', fontVariantNumeric: 'tabular-nums' }}>{tela.res}</strong>
                    </div>
                  </div>
                </section>
                <section id="ferramentas" className="en2">
                  <h2 style={{ margin: '0 0 14px', fontSize: '28px', lineHeight: '1.15', fontWeight: '700' }}>Ferramentas completas</h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                    <article
                      style={{
                        flex: '1 1 440px',
                        minWidth: '0',
                        boxSizing: 'border-box',
                        background: 'var(--sf)',
                        border: '2px solid var(--ln)',
                        borderRadius: '22px',
                        padding: '18px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '20px',
                      }}
                    >
                      <div style={{ width: '132px', height: '132px', flex: 'none', borderRadius: '16px', background: '#c9421a' }}>
                        <svg viewBox="0 0 120 120" aria-hidden="true" style={{ display: 'block', width: '100%', height: '100%' }}>
                          <circle cx="60" cy="60" r="42" fill="#ffc83d" />
                          <path d="M54 30A31 31 0 0 0 54 90ZM66 30A31 31 0 0 1 66 90Z" fill="#14213d" />
                        </svg>
                      </div>
                      <div style={{ flex: '1 1 230px', minWidth: '0', display: 'flex', flexDirection: 'column' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '23px', lineHeight: '1.15', fontWeight: '700' }}>Índices e limites</h3>
                        <dl
                          style={{
                            margin: '0 0 14px',
                            fontSize: '16px',
                            lineHeight: '1.35',
                            display: 'grid',
                            gridTemplateColumns: 'auto minmax(0, 1fr)',
                            gap: '4px 12px',
                          }}
                        >
                          <dt style={{ color: 'var(--tx2)' }}>Você informa</dt>
                          <dd style={{ margin: '0' }}>Massas, volume, golpes e umidades</dd>
                          <dt style={{ color: 'var(--tx2)' }}>Você recebe</dt>
                          <dd style={{ margin: '0', fontWeight: '600' }}>Umidade, vazios, saturação, LL, LP e IP</dd>
                        </dl>
                        <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          <Link
                            to={ROTAS.indices}
                            style={{
                              minHeight: '44px',
                              padding: '0 18px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              background: 'var(--pri)',
                              color: '#ffffff',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                          >
                            Abrir
                          </Link>
                          <Link
                            to={`${ROTAS.indices}?exemplo=areia`}
                            style={{
                              minHeight: '44px',
                              padding: '0 16px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              whiteSpace: 'nowrap',
                              background: 'var(--sf2)',
                              color: 'var(--tx)',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                            className="cl"
                          >
                            Ver com um exemplo
                          </Link>
                        </div>
                      </div>
                    </article>
                    <article
                      style={{
                        flex: '1 1 440px',
                        minWidth: '0',
                        boxSizing: 'border-box',
                        background: 'var(--sf)',
                        border: '2px solid var(--ln)',
                        borderRadius: '22px',
                        padding: '18px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '20px',
                      }}
                    >
                      <div style={{ width: '132px', height: '132px', flex: 'none', borderRadius: '16px', background: '#2563eb' }}>
                        <svg viewBox="0 0 120 120" aria-hidden="true" style={{ display: 'block', width: '100%', height: '100%' }}>
                          <circle cx="36" cy="46" r="26" fill="#8db5ff" />
                          <circle cx="82" cy="52" r="17" fill="#ffc83d" />
                          <circle cx="46" cy="90" r="12" fill="#fff" />
                          <circle cx="76" cy="88" r="7" fill="#8db5ff" />
                          <circle cx="96" cy="88" r="4" fill="#ffc83d" />
                        </svg>
                      </div>
                      <div style={{ flex: '1 1 230px', minWidth: '0', display: 'flex', flexDirection: 'column' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '23px', lineHeight: '1.15', fontWeight: '700' }}>Granulometria</h3>
                        <dl
                          style={{
                            margin: '0 0 14px',
                            fontSize: '16px',
                            lineHeight: '1.35',
                            display: 'grid',
                            gridTemplateColumns: 'auto minmax(0, 1fr)',
                            gap: '4px 12px',
                          }}
                        >
                          <dt style={{ color: 'var(--tx2)' }}>Você informa</dt>
                          <dd style={{ margin: '0' }}>Massas retidas ou porcentagens</dd>
                          <dt style={{ color: 'var(--tx2)' }}>Você recebe</dt>
                          <dd style={{ margin: '0', fontWeight: '600' }}>Curva e classificação USCS e HRB</dd>
                        </dl>
                        <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          <Link
                            to={ROTAS.granulometria}
                            style={{
                              minHeight: '44px',
                              padding: '0 18px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              background: 'var(--pri)',
                              color: '#ffffff',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                          >
                            Abrir
                          </Link>
                          <Link
                            to={`${ROTAS.granulometria}?exemplo=sc`}
                            style={{
                              minHeight: '44px',
                              padding: '0 16px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              whiteSpace: 'nowrap',
                              background: 'var(--sf2)',
                              color: 'var(--tx)',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                            className="cl"
                          >
                            Ver com um exemplo
                          </Link>
                        </div>
                      </div>
                    </article>
                    <article
                      style={{
                        flex: '1 1 440px',
                        minWidth: '0',
                        boxSizing: 'border-box',
                        background: 'var(--sf)',
                        border: '2px solid var(--ln)',
                        borderRadius: '22px',
                        padding: '18px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '20px',
                      }}
                    >
                      <div style={{ width: '132px', height: '132px', flex: 'none', borderRadius: '16px', background: 'var(--cp)' }}>
                        <svg viewBox="0 0 120 120" aria-hidden="true" style={{ display: 'block', width: '100%', height: '100%' }}>
                          <path d="M14 96C36 20 82 16 106 96" stroke="#ffc83d" strokeWidth="9" fill="none" strokeLinecap="round" />
                          <circle cx="60" cy="39" r="11" fill="#ff8a5c" />
                        </svg>
                      </div>
                      <div style={{ flex: '1 1 230px', minWidth: '0', display: 'flex', flexDirection: 'column' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '23px', lineHeight: '1.15', fontWeight: '700' }}>Compactação</h3>
                        <dl
                          style={{
                            margin: '0 0 14px',
                            fontSize: '16px',
                            lineHeight: '1.35',
                            display: 'grid',
                            gridTemplateColumns: 'auto minmax(0, 1fr)',
                            gap: '4px 12px',
                          }}
                        >
                          <dt style={{ color: 'var(--tx2)' }}>Você informa</dt>
                          <dd style={{ margin: '0' }}>Massa e umidade de cada ponto</dd>
                          <dt style={{ color: 'var(--tx2)' }}>Você recebe</dt>
                          <dd style={{ margin: '0', fontWeight: '600' }}>Curva, umidade ótima e densidade máxima</dd>
                        </dl>
                        <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          <Link
                            to={ROTAS.compactacao}
                            style={{
                              minHeight: '44px',
                              padding: '0 18px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              background: 'var(--pri)',
                              color: '#ffffff',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                          >
                            Abrir
                          </Link>
                          <Link
                            to={`${ROTAS.compactacao}?exemplo=normal`}
                            style={{
                              minHeight: '44px',
                              padding: '0 16px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              whiteSpace: 'nowrap',
                              background: 'var(--sf2)',
                              color: 'var(--tx)',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                            className="cl"
                          >
                            Ver com um exemplo
                          </Link>
                        </div>
                      </div>
                    </article>
                    <article
                      style={{
                        flex: '1 1 440px',
                        minWidth: '0',
                        boxSizing: 'border-box',
                        background: 'var(--sf)',
                        border: '2px solid var(--ln)',
                        borderRadius: '22px',
                        padding: '18px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '20px',
                      }}
                    >
                      <div style={{ width: '132px', height: '132px', flex: 'none', borderRadius: '16px', background: '#bfe0fb' }}>
                        <svg viewBox="0 0 120 120" aria-hidden="true" style={{ display: 'block', width: '100%', height: '100%' }}>
                          <rect x="16" y="22" width="88" height="22" rx="5" fill="#ffc83d" />
                          <rect x="16" y="48" width="88" height="22" rx="5" fill="#ff7a45" />
                          <rect x="16" y="74" width="88" height="24" rx="5" fill="#14213d" />
                          <path
                            d="M80 28V84M70 75L80 87L90 75"
                            stroke="#fff"
                            strokeWidth="6"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <div style={{ flex: '1 1 230px', minWidth: '0', display: 'flex', flexDirection: 'column' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '23px', lineHeight: '1.15', fontWeight: '700' }}>Tensões geostáticas</h3>
                        <dl
                          style={{
                            margin: '0 0 14px',
                            fontSize: '16px',
                            lineHeight: '1.35',
                            display: 'grid',
                            gridTemplateColumns: 'auto minmax(0, 1fr)',
                            gap: '4px 12px',
                          }}
                        >
                          <dt style={{ color: 'var(--tx2)' }}>Você informa</dt>
                          <dd style={{ margin: '0' }}>Camadas, pesos e nível d’água</dd>
                          <dt style={{ color: 'var(--tx2)' }}>Você recebe</dt>
                          <dd style={{ margin: '0', fontWeight: '600' }}>σ, u e σ′ em cada profundidade</dd>
                        </dl>
                        <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          <Link
                            to={ROTAS.tensoes}
                            style={{
                              minHeight: '44px',
                              padding: '0 18px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              background: 'var(--pri)',
                              color: '#ffffff',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                          >
                            Abrir
                          </Link>
                          <Link
                            to={`${ROTAS.tensoes}?exemplo=aa`}
                            style={{
                              minHeight: '44px',
                              padding: '0 16px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              whiteSpace: 'nowrap',
                              background: 'var(--sf2)',
                              color: 'var(--tx)',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                            className="cl"
                          >
                            Ver com um exemplo
                          </Link>
                        </div>
                      </div>
                    </article>
                    <article
                      style={{
                        flex: '1 1 440px',
                        minWidth: '0',
                        boxSizing: 'border-box',
                        background: 'var(--sf)',
                        border: '2px solid var(--ln)',
                        borderRadius: '22px',
                        padding: '18px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '20px',
                      }}
                    >
                      <div style={{ width: '132px', height: '132px', flex: 'none', borderRadius: '16px', background: '#ffd9c7' }}>
                        <svg viewBox="0 0 120 120" aria-hidden="true" style={{ display: 'block', width: '100%', height: '100%' }}>
                          <path d="M24 34C14 92 36 108 60 108S106 92 96 34Z" fill="#ff9d73" />
                          <path d="M40 34C36 74 46 84 60 84S84 74 80 34Z" fill="#f4632f" />
                          <rect x="36" y="14" width="48" height="22" rx="4" fill="#14213d" />
                        </svg>
                      </div>
                      <div style={{ flex: '1 1 230px', minWidth: '0', display: 'flex', flexDirection: 'column' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '23px', lineHeight: '1.15', fontWeight: '700' }}>Acréscimo de tensões</h3>
                        <dl
                          style={{
                            margin: '0 0 14px',
                            fontSize: '16px',
                            lineHeight: '1.35',
                            display: 'grid',
                            gridTemplateColumns: 'auto minmax(0, 1fr)',
                            gap: '4px 12px',
                          }}
                        >
                          <dt style={{ color: 'var(--tx2)' }}>Você informa</dt>
                          <dd style={{ margin: '0' }}>Tipo de carga, dimensões e pontos</dd>
                          <dt style={{ color: 'var(--tx2)' }}>Você recebe</dt>
                          <dd style={{ margin: '0', fontWeight: '600' }}>Δσz em cada ponto, bulbo e curva com a profundidade</dd>
                        </dl>
                        <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          <Link
                            to={ROTAS.acrescimo}
                            style={{
                              minHeight: '44px',
                              padding: '0 18px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              background: 'var(--pri)',
                              color: '#ffffff',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                          >
                            Abrir
                          </Link>
                          <Link
                            to={`${ROTAS.acrescimo}?exemplo=ret`}
                            style={{
                              minHeight: '44px',
                              padding: '0 16px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              whiteSpace: 'nowrap',
                              background: 'var(--sf2)',
                              color: 'var(--tx)',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                            className="cl"
                          >
                            Ver com um exemplo
                          </Link>
                        </div>
                      </div>
                    </article>
                    <article
                      style={{
                        flex: '1 1 440px',
                        minWidth: '0',
                        boxSizing: 'border-box',
                        background: 'var(--sf)',
                        border: '2px solid var(--ln)',
                        borderRadius: '22px',
                        padding: '18px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '20px',
                      }}
                    >
                      <div style={{ width: '132px', height: '132px', flex: 'none', borderRadius: '16px', background: '#d9d2ff' }}>
                        <svg viewBox="0 0 120 120" aria-hidden="true" style={{ display: 'block', width: '100%', height: '100%' }}>
                          <rect x="40" y="14" width="40" height="52" rx="5" fill="#14213d" />
                          <path d="M10 54H28Q36 54 42 66T60 78T78 66T92 54H110V104H10Z" fill="#7a68e0" />
                        </svg>
                      </div>
                      <div style={{ flex: '1 1 230px', minWidth: '0', display: 'flex', flexDirection: 'column' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '23px', lineHeight: '1.15', fontWeight: '700' }}>Recalque</h3>
                        <dl
                          style={{
                            margin: '0 0 14px',
                            fontSize: '16px',
                            lineHeight: '1.35',
                            display: 'grid',
                            gridTemplateColumns: 'auto minmax(0, 1fr)',
                            gap: '4px 12px',
                          }}
                        >
                          <dt style={{ color: 'var(--tx2)' }}>Você informa</dt>
                          <dd style={{ margin: '0' }}>Camadas de argila e a carga</dd>
                          <dt style={{ color: 'var(--tx2)' }}>Você recebe</dt>
                          <dd style={{ margin: '0', fontWeight: '600' }}>Recalque total e quanto tempo ele leva</dd>
                        </dl>
                        <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          <Link
                            to={ROTAS.recalque}
                            style={{
                              minHeight: '44px',
                              padding: '0 18px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              background: 'var(--pri)',
                              color: '#ffffff',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                          >
                            Abrir
                          </Link>
                          <Link
                            to={`${ROTAS.recalque}?exemplo=ate`}
                            style={{
                              minHeight: '44px',
                              padding: '0 16px',
                              borderRadius: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              whiteSpace: 'nowrap',
                              background: 'var(--sf2)',
                              color: 'var(--tx)',
                              fontWeight: '600',
                              textDecoration: 'none',
                            }}
                            className="cl"
                          >
                            Ver com um exemplo
                          </Link>
                        </div>
                      </div>
                    </article>
                  </div>
                </section>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }
}
