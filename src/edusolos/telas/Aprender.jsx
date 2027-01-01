import { Component } from 'react';
import { Link } from 'react-router-dom';

import { ROTAS } from '../rotas.js';
import { ASSUNTOS, PARTES } from '../logica/aprenderAssuntos.js';
import { CENAS, FUNDO } from '../logica/aprenderCenas.js';
import { CENAS_CEL, FUNDO_CEL, POS_CEL } from '../logica/aprenderCenasCelular.js';
import '../estilo/aprender.css';

const esticaSvg = (svg) => svg.replace('preserveAspectRatio="xMidYMax slice"', 'preserveAspectRatio="none"');
const FUNDO_CHEIO = esticaSvg(FUNDO);
const CENAS_CHEIAS = CENAS.map(esticaSvg);

let jaAnimou = false;
const ESTREITO = '(max-width: 999px)';

/**
 * Início do Aprender: 14 tópicos em três partes, com setas e abas embaixo.
 * Prop opcional: parte (1, 2 ou 3), vinda do endereço /aprender?parte=2.
 */
export class Aprender extends Component {
  state = { pag: null, dir: 'vemD', estreito: typeof window !== 'undefined' && window.matchMedia(ESTREITO).matches };
  quieta = jaAnimou;

  componentDidMount() {
    // só uma das paisagens fica na página: as duas usam os mesmos ids de gradiente
    this._mq = window.matchMedia(ESTREITO);
    this._muda = () => this.setState({ estreito: this._mq.matches });
    this._mq.addEventListener('change', this._muda);
    // a animação de entrada só toca na primeira vez da visita
    this._t = setTimeout(() => {
      jaAnimou = true;
    }, 4000);
  }

  componentWillUnmount() {
    clearTimeout(this._t);
    if (this._mq) this._mq.removeEventListener('change', this._muda);
  }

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
    return (
      <div className={'edusolos-aprender' + (this.quieta || this.state.pag !== null ? ' ap-quieta' : '')}>
        {this.state.estreito ? (
          <div className="ap-cel">
            <main
              className="ap-cel-palco"
              onTouchStart={(e) => {
                const t = e.touches[0];
                this._toque = [t.clientX, t.clientY];
              }}
              onTouchEnd={(e) => {
                if (!this._toque) return;
                const t = e.changedTouches[0],
                  dx = t.clientX - this._toque[0],
                  dy = t.clientY - this._toque[1];
                this._toque = null;
                // deslizar para o lado troca de parte; para cima e para baixo continua rolando
                if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) (dx < 0 ? prox : ant)();
              }}
            >
              <div aria-hidden="true" className="ap-camada" dangerouslySetInnerHTML={{ __html: FUNDO_CEL }} />
              <div key={pag} className={'ap-camada ' + cena}>
                <div aria-hidden="true" className="ap-camada" dangerouslySetInnerHTML={{ __html: CENAS_CEL[pag - 1] }} />
                <div className="tit ap-cel-tit">
                  <p className="ap-rotulo">{parte.rotulo}</p>
                  <h1>{parte.titulo.split('<br>').map((t, i) => (i ? [<br key={i} />, t] : t))}</h1>
                  <p className="ap-texto">{parte.texto}</p>
                </div>
                <ul className="ap-cel-tags">
                  {lista.map((a) => {
                    const q = POS_CEL[a.n] || { l: 12, t: 240, a: 1 };
                    const lado = q.r !== undefined ? { right: (q.r / 390) * 100 + '%' } : { left: (q.l / 390) * 100 + '%' };
                    return (
                      <li key={a.n}>
                        <Link to={ROTAS.assunto(a.id)} className="tag ap-cel-tag" style={{ ...lado, top: (q.t / 780) * 100 + '%', animationDelay: q.a + 's' }}>
                          <span className="ap-tag-n" aria-hidden="true">
                            {a.n}
                          </span>
                          <span className="ap-tag-tx">
                            <strong>{a.titulo}</strong>
                            <span>{a.sub}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </main>
            <nav aria-label="Partes do Aprender" className="ap-cel-partes">
              {PARTES.map((p, i) => {
                const on = i + 1 === pag;
                return (
                  <button
                    key={p.nome}
                    type="button"
                    className="pg"
                    onClick={() => ir(i + 1)}
                    aria-current={on ? 'true' : 'false'}
                    aria-label={'Parte ' + (i + 1) + ': ' + p.nome}
                    style={{ flex: on ? '1 1 auto' : '0 0 46px', justifyContent: on ? 'flex-start' : 'center' }}
                  >
                    <span className="pgn" aria-hidden="true">
                      {i + 1}
                    </span>
                    {on ? <span aria-hidden="true">{p.nome}</span> : null}
                  </button>
                );
              })}
            </nav>
          </div>
        ) : null}
        {this.state.estreito ? null : (
        <div className="ap-cena">
          <div className="ap-palco">
            <div aria-hidden="true" className="ap-camada" dangerouslySetInnerHTML={{ __html: FUNDO_CHEIO }} />
            <main id="inicio" className="ap-camada">
              <div key={pag} className={'ap-camada ' + cena}>
                <div aria-hidden="true" className="ap-camada" dangerouslySetInnerHTML={{ __html: CENAS_CHEIAS[pag - 1] }} />
                <div className="tit ap-tit">
                  <p className="ap-tit-rotulo">{parte.rotulo}</p>
                  <h1 className="ap-tit-h1">
                    {parte.titulo.split('<br>').map((t, i) => (i ? [<br key={i} />, t] : t))}
                  </h1>
                  <p className="ap-tit-texto">{parte.texto}</p>
                </div>
                <div id="assunto">
                  {lista.map((a) => (
                    <Link
                      key={a.n}
                      to={ROTAS.assunto(a.id)}
                      className="tag ap-tag"
                      style={{ left: a.x + '%', top: a.y + '%', animationDelay: a.atraso + 's' }}
                    >
                      <span className="ap-tag-n" aria-hidden="true">
                        {a.n}
                      </span>
                      <span className="ap-tag-tx">
                        <strong>{a.titulo}</strong>
                        <span>{a.sub}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className="seta-nav ap-seta ap-seta-e"
                onClick={ant}
                disabled={pag === 1}
                aria-label={pag > 1 ? 'Voltar para ' + PARTES[pag - 2].nome : 'Primeira parte'}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                className="seta-nav ap-seta ap-seta-d"
                onClick={prox}
                disabled={pag === 3}
                aria-label={pag < 3 ? 'Seguir para ' + PARTES[pag].nome : 'Última parte'}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <nav aria-label="Partes do Aprender" className="ap-abas">
                {PARTES.map((p, i) => (
                  <button key={p.nome} type="button" className="pg" onClick={() => ir(i + 1)} aria-current={i + 1 === pag ? 'true' : 'false'}>
                    <span className="pgn">{i + 1}</span>
                    {p.nome}
                  </button>
                ))}
              </nav>
            </main>
          </div>
        </div>
        )}
      </div>
    );
  }
}
