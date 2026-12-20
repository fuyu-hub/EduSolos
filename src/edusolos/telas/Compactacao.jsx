import { Component } from 'react';
import { BarraLateral } from '../componentes/BarraLateral.jsx';
import { ListaSalvos } from '../componentes/ListaSalvos.jsx';
import { comRascunho } from '../logica/comRascunho.js';
import { baixarFigura } from '../componentes/baixarFigura.js';
import { EX, PONTO, VAZIO, calc, coef, grafico, inicio } from '../logica/compactacao.js';
import { BORDA, CINZA, ERRO, RED, casca, copia, fm, num } from '../logica/comum.js';
import { ROTAS } from '../rotas.js';
import '../estilo/ferramentas.css';

class CompactacaoBase extends Component {
  state = {};
  renderVals() {
    const s = { ...(this._i = this._i || inicio(this.props || {})), ...this.state },
      set = (o) => this.setState(o),
      D = s.d;
    const R = calc(D, s.p);
    const campo = (k, n, u, h, ph, ok) => {
      const raw = D[k],
        v = num(raw),
        ruim = v !== null && (isNaN(v) || !ok);
      return {
        id: 'c-' + k,
        hid: 'ch-' + k,
        n,
        u,
        ph,
        v: raw,
        ruim,
        im: 'decimal',
        pr: u ? '64px' : '14px',
        h: ruim ? (isNaN(v) ? 'Use só números, como 12,5.' : 'Confira este valor.') : h,
        hc: ruim ? RED : CINZA,
        bd: ruim ? ERRO : BORDA,
        set: (e) => set({ d: { ...D, [k]: e.target.value } }),
      };
    };
    const camposD = [
      campo('v', 'Volume do cilindro', 'cm³', 'Medido no próprio molde', '', R.okV || num(D.v) === null),
      campo('mc', 'Massa do cilindro', 'g', 'Molde vazio, sem o colar', '', R.okM || num(D.mc) === null),
      campo('gs', 'Gs dos grãos', '', 'Opcional, traça a curva de saturação', '', R.okG || num(D.gs) === null),
      campo('gw', 'Peso específico da água, γw', 'kN/m³', 'Para passar ρd para γd', '10', R.okW || num(D.gw) === null),
    ];
    const upd = (i, k) => (e) => set({ p: s.p.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)) });
    const ROT = {
      m: 'Cilindro com solo do ponto ',
      u: 'Cápsula com solo úmido do ponto ',
      s: 'Cápsula com solo seco do ponto ',
      t: 'Cápsula vazia do ponto ',
    };
    const pontos = R.pts.map((r, i) => {
      const x = s.p[i],
        c = (k) => [{ al: ROT[k] + (i + 1), v: x[k], bd: r.ruim[k] ? ERRO : BORDA, set: upd(i, k) }];
      return {
        n: String(i + 1),
        c0: c('m'),
        c1: c('u'),
        c2: c('s'),
        c3: c('t'),
        w: r.w !== null ? fm(r.w, 1) + '%' : '–',
        r: r.rho !== null ? fm(r.rho, 3) : '–',
        tira: 'Remover o ponto ' + (i + 1),
        del: () => set({ p: s.p.filter((_, j) => j !== i) }),
      };
    });
    const avisos = R.pts.map((r, i) => (r.av.length ? 'Ponto ' + (i + 1) + ': ' + r.av.join(' e ') + '.' : '')).filter(Boolean);
    if (R.ok.length >= 3 && R.fit.semMax)
      avisos.push(
        'A parábola não tem ponto de máximo entre os pontos do ensaio. Para achar a umidade ótima, os pontos precisam subir e depois descer.',
      );
    const f = R.fit,
      temOt = !!(f && f.wot !== null),
      gd = temOt && R.okW ? f.rmax * R.gw : null;
    const nOk = R.ok.length;
    const T = (n, v, u) => ({ n, v, u, d: '', temD: false, bg: 'var(--tl)', fg: 'var(--tltx)' });
    const res = temOt
      ? [
          T('Umidade ótima', fm(f.wot, 1), '%'),
          T('ρd máxima', fm(f.rmax, 3), 'g/cm³'),
          T('γd máximo', gd !== null ? fm(gd, 2) : '–', 'kN/m³'),
          T('Saturação no ótimo', R.Sot !== null ? fm(R.Sot, 0) : '–', R.Sot !== null ? '%' : 'falta o Gs'),
        ]
      : [];
    const resTxt =
      nOk < 3
        ? 'Faltam ' + (3 - nOk) + (3 - nOk === 1 ? ' ponto completo' : ' pontos completos') + ' para ajustar a curva.'
        : 'Os pontos ainda não mostram o máximo da curva.';
    const eq = f
      ? 'Parábola ajustada: ρd = ' +
        coef(f.a) +
        ' · w² ' +
        (f.b < 0 ? '− ' : '+ ') +
        coef(Math.abs(f.b)) +
        ' · w ' +
        (f.c < 0 ? '− ' : '+ ') +
        coef(Math.abs(f.c))
      : '';
    const cg = grafico(R);
    const carrega = (x) => {
      const b = copia(x);
      set({ d: b.d, p: b.p, ex: false, limpando: false });
    };
    return {
      ...casca(this, this.props || {}),
      camposD,
      pontos,
      maisP: () => set({ p: [...s.p, PONTO()] }),
      avisoP: avisos.length > 0,
      txtP: avisos,
      res,
      resTem: res.length > 0,
      resSem: !res.length,
      resTxt,
      cg,
      temEq: !!f,
      eq,
      txtN: nOk + (nOk === 1 ? ' ponto completo' : ' pontos completos'),
      salvaG: baixarFigura,
      imprime: () => window.print(),
      limpando: s.limpando,
      normal: !s.limpando,
      txtLimpar: 'Apagar os dados do ensaio?',
      pedeLimpar: () => set({ limpando: true }),
      naoLimpa: () => set({ limpando: false }),
      limpa: () => set({ ...copia(VAZIO), limpando: false }),
      exAberto: s.ex,
      abreEx: () => set({ ex: true }),
      fechaEx: () => set({ ex: false }),
      exemplos: [...Object.values(EX), ...s.meus].map((x) => ({ nome: x.nome, txt: x.txt, cor: x.cor, ir: () => carrega(x) })),
      nomeEx: s.nomeEx,
      setNome: (e) => set({ nomeEx: e.target.value }),
      semNome: !s.nomeEx.trim(),
      opNome: s.nomeEx.trim() ? 1 : 0.5,
      guardaEx: () =>
        s.nomeEx.trim() &&
        set({ meus: [...s.meus, copia({ nome: s.nomeEx.trim(), txt: 'Guardado por você.', cor: '#1d4fc4', d: s.d, p: s.p })], nomeEx: '' }),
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
            minHeight: 'max(760px, 100vh)',
            background: 'var(--fu)',
            color: 'var(--tx)',
            fontFamily: "'Outfit', 'Segoe UI', sans-serif",
            fontSize: '17px',
            lineHeight: '1.4',
          }}
        >
          <div className="ot" style={{ display: 'flex', minHeight: 'inherit' }}>
            <BarraLateral tela={tela} atual={ROTAS.compactacao} />
            <main
              style={{ flex: '1 1 0', minWidth: '0', boxSizing: 'border-box', padding: 'clamp(16px, 2.2vw, 30px) clamp(14px, 2.2vw, 30px) 36px' }}
            >
              <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px 24px' }}>
                  <div style={{ minWidth: '0' }}>
                    <h1 style={{ margin: '0', fontSize: 'clamp(32px, 7vw, 42px)', lineHeight: '1.05', fontWeight: '800' }}>Compactação</h1>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                    {tela.limpando ? (
                      <span role="alert" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                        <span>{tela.txtLimpar}</span>
                        <button
                          type="button"
                          onClick={tela.limpa}
                          style={{
                            minHeight: '44px',
                            padding: '0 18px',
                            border: '0',
                            borderRadius: '22px',
                            fontSize: '16px',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                            background: '#b23410',
                            color: '#ffffff',
                          }}
                        >
                          Apagar
                        </button>
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.naoLimpa}
                          style={{
                            minHeight: '44px',
                            padding: '0 18px',
                            border: '0',
                            borderRadius: '22px',
                            background: 'var(--sf2)',
                            color: 'var(--tx)',
                            fontSize: '16px',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Cancelar
                        </button>
                      </span>
                    ) : null}
                    {tela.normal ? (
                      <span style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.abreEx}
                          style={{
                            minHeight: '44px',
                            padding: '0 18px',
                            border: '0',
                            borderRadius: '22px',
                            background: 'var(--sf2)',
                            color: 'var(--tx)',
                            fontSize: '16px',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Exemplos
                        </button>
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.pedeLimpar}
                          style={{
                            minHeight: '44px',
                            padding: '0 18px',
                            border: '0',
                            borderRadius: '22px',
                            background: 'var(--sf2)',
                            color: 'var(--tx)',
                            fontSize: '16px',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Limpar
                        </button>
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="en" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
                  <section
                    style={{
                      minWidth: '0',
                      boxSizing: 'border-box',
                      background: 'var(--sf)',
                      border: '2px solid var(--ln)',
                      borderRadius: '22px',
                      padding: 'clamp(16px, 2vw, 24px)',
                      flex: '1.15 1 540px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '18px',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '4px 12px' }}>
                      <div>
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Ensaio de Proctor</h2>
                        <p style={{ margin: '3px 0 0', fontSize: '16px', color: 'var(--tx2)' }}>NBR 7182</p>
                      </div>
                      <span style={{ fontSize: '16px', fontWeight: '600', color: 'var(--tx2)' }}>{tela.txtN}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <h3 style={{ margin: '0', fontSize: '19px', fontWeight: '700' }}>Cilindro</h3>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(150px, 22%), 1fr))', gap: '14px 16px' }}>
                        {(tela.camposD || []).map((c, i) => (
                          <div key={i} style={{ minWidth: '0' }}>
                            <label
                              htmlFor={c.id}
                              style={{ display: 'block', fontSize: '16px', fontWeight: '600', lineHeight: '1.25', marginBottom: '5px' }}
                            >
                              {c.n}
                            </label>
                            <span style={{ position: 'relative', display: 'block' }}>
                              <input
                                id={c.id}
                                inputMode={c.im}
                                autoComplete="off"
                                value={c.v}
                                placeholder={c.ph}
                                aria-describedby={c.hid}
                                aria-invalid={c.ruim}
                                onChange={c.set}
                                style={{
                                  boxSizing: 'border-box',
                                  width: '100%',
                                  minHeight: '48px',
                                  border: `2px solid ${c.bd}`,
                                  borderRadius: '12px',
                                  background: 'var(--sf)',
                                  color: 'var(--tx)',
                                  fontSize: '19px',
                                  fontWeight: '600',
                                  fontVariantNumeric: 'tabular-nums',
                                  padding: `0 ${c.pr} 0 14px`,
                                }}
                              />
                              <span
                                aria-hidden="true"
                                style={{ position: 'absolute', right: '14px', top: '13px', fontSize: '16px', color: 'var(--tx2)' }}
                              >
                                {c.u}
                              </span>
                            </span>
                            <span id={c.hid} style={{ display: 'block', marginTop: '4px', fontSize: '14px', lineHeight: '1.3', color: c.hc }}>
                              {c.h}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <h3 style={{ margin: '0', fontSize: '19px', fontWeight: '700' }}>Pontos</h3>
                      <div style={{ overflowX: 'auto', margin: '0 -5px', padding: '0 0 4px' }}>
                        <table className="tb tc" style={{ width: '100%', minWidth: '540px' }}>
                          <thead>
                            <tr>
                              <th
                                scope="col"
                                style={{
                                  width: '6%',
                                  padding: '0 3px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'left',
                                }}
                              >
                                Ponto
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '15.5%',
                                  padding: '0 3px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'left',
                                }}
                              >
                                Cilindro com solo (g)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '15.5%',
                                  padding: '0 3px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'left',
                                }}
                              >
                                Cápsula com solo úmido (g)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '15.5%',
                                  padding: '0 3px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'left',
                                }}
                              >
                                Cápsula com solo seco (g)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '14%',
                                  padding: '0 3px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'left',
                                }}
                              >
                                Cápsula vazia (g)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '10%',
                                  padding: '0 3px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'right',
                                }}
                              >
                                w
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '11%',
                                  padding: '0 3px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'right',
                                }}
                              >
                                ρd (g/cm³)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '6%',
                                  padding: '0 3px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'left',
                                }}
                              >
                                <span style={{ fontSize: '0' }}>Remover</span>
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {(tela.pontos || []).map((r, i) => (
                              <tr key={i}>
                                <td className="s5 in o1" data-l="Ponto" style={{ padding: '8px 3px 0', verticalAlign: 'middle' }}>
                                  <span style={{ fontSize: '17px', fontWeight: '600' }}>{r.n}</span>
                                </td>
                                <td className="s6 o3" data-l="Cilindro com solo (g)" style={{ padding: '8px 3px 0', verticalAlign: 'middle' }}>
                                  {(r.c0 || []).map((c, i) => (
                                    <input
                                      key={i}
                                      aria-label={c.al}
                                      inputMode="decimal"
                                      autoComplete="off"
                                      value={c.v}
                                      onChange={c.set}
                                      style={{
                                        boxSizing: 'border-box',
                                        width: '100%',
                                        minHeight: '46px',
                                        padding: '0 6px',
                                        border: `2px solid ${c.bd}`,
                                        borderRadius: '12px',
                                        background: 'var(--sf)',
                                        color: 'var(--tx)',
                                        fontSize: '17px',
                                        fontWeight: '600',
                                        fontVariantNumeric: 'tabular-nums',
                                      }}
                                    />
                                  ))}
                                </td>
                                <td className="s2 o4" data-l="Cápsula úmida (g)" style={{ padding: '8px 3px 0', verticalAlign: 'middle' }}>
                                  {(r.c1 || []).map((c, i) => (
                                    <input
                                      key={i}
                                      aria-label={c.al}
                                      inputMode="decimal"
                                      autoComplete="off"
                                      value={c.v}
                                      onChange={c.set}
                                      style={{
                                        boxSizing: 'border-box',
                                        width: '100%',
                                        minHeight: '46px',
                                        padding: '0 6px',
                                        border: `2px solid ${c.bd}`,
                                        borderRadius: '12px',
                                        background: 'var(--sf)',
                                        color: 'var(--tx)',
                                        fontSize: '17px',
                                        fontWeight: '600',
                                        fontVariantNumeric: 'tabular-nums',
                                      }}
                                    />
                                  ))}
                                </td>
                                <td className="s2 o5" data-l="Cápsula seca (g)" style={{ padding: '8px 3px 0', verticalAlign: 'middle' }}>
                                  {(r.c2 || []).map((c, i) => (
                                    <input
                                      key={i}
                                      aria-label={c.al}
                                      inputMode="decimal"
                                      autoComplete="off"
                                      value={c.v}
                                      onChange={c.set}
                                      style={{
                                        boxSizing: 'border-box',
                                        width: '100%',
                                        minHeight: '46px',
                                        padding: '0 6px',
                                        border: `2px solid ${c.bd}`,
                                        borderRadius: '12px',
                                        background: 'var(--sf)',
                                        color: 'var(--tx)',
                                        fontSize: '17px',
                                        fontWeight: '600',
                                        fontVariantNumeric: 'tabular-nums',
                                      }}
                                    />
                                  ))}
                                </td>
                                <td className="s2 o6" data-l="Cápsula vazia (g)" style={{ padding: '8px 3px 0', verticalAlign: 'middle' }}>
                                  {(r.c3 || []).map((c, i) => (
                                    <input
                                      key={i}
                                      aria-label={c.al}
                                      inputMode="decimal"
                                      autoComplete="off"
                                      value={c.v}
                                      onChange={c.set}
                                      style={{
                                        boxSizing: 'border-box',
                                        width: '100%',
                                        minHeight: '46px',
                                        padding: '0 6px',
                                        border: `2px solid ${c.bd}`,
                                        borderRadius: '12px',
                                        background: 'var(--sf)',
                                        color: 'var(--tx)',
                                        fontSize: '17px',
                                        fontWeight: '600',
                                        fontVariantNumeric: 'tabular-nums',
                                      }}
                                    />
                                  ))}
                                </td>
                                <td className="s2 in o7" data-l="w" style={{ padding: '8px 3px 0', verticalAlign: 'middle', textAlign: 'right' }}>
                                  <span style={{ fontSize: '17px', fontWeight: '400', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                                    {r.w}
                                  </span>
                                </td>
                                <td
                                  className="s4 in o8"
                                  data-l="ρd (g/cm³)"
                                  style={{ padding: '8px 3px 0', verticalAlign: 'middle', textAlign: 'right' }}
                                >
                                  <span style={{ fontSize: '17px', fontWeight: '600', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                                    {r.r}
                                  </span>
                                </td>
                                <td className="s1 x o2" style={{ padding: '8px 3px 0', verticalAlign: 'middle', textAlign: 'right' }}>
                                  <button
                                    type="button"
                                    className="cl"
                                    aria-label={r.tira}
                                    onClick={r.del}
                                    style={{
                                      width: '44px',
                                      height: '44px',
                                      padding: '0',
                                      border: '0',
                                      borderRadius: '22px',
                                      background: 'transparent',
                                      color: 'var(--tx2)',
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
                                      aria-hidden="true"
                                      style={{ display: 'block', margin: '0 auto' }}
                                    >
                                      <path d="M6 6l12 12M18 6L6 18" />
                                    </svg>
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div>
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.maisP}
                          style={{
                            minHeight: '44px',
                            padding: '0 18px',
                            border: '0',
                            borderRadius: '22px',
                            background: 'var(--sf2)',
                            color: 'var(--tx)',
                            fontSize: '16px',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Adicionar ponto
                        </button>
                      </div>
                    </div>
                    {tela.avisoP ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {(tela.txtP || []).map((aviso, i) => (
                          <p
                            key={i}
                            role="status"
                            style={{
                              margin: '0',
                              padding: '11px 14px',
                              borderRadius: '12px',
                              background: 'var(--wn)',
                              color: 'var(--wntx)',
                              fontSize: '16px',
                              lineHeight: '1.35',
                            }}
                          >
                            {aviso}
                          </p>
                        ))}
                      </div>
                    ) : null}
                  </section>
                  <section
                    className="gc"
                    style={{
                      minWidth: '0',
                      boxSizing: 'border-box',
                      background: 'var(--sf)',
                      border: '2px solid var(--ln)',
                      borderRadius: '22px',
                      padding: 'clamp(16px, 2vw, 24px)',
                      flex: '1 1 420px',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px 10px',
                        marginBottom: '4px',
                      }}
                    >
                      <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Curva de compactação</h2>
                      {tela.cg?.tem ? (
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.salvaG}
                          style={{
                            minHeight: '44px',
                            padding: '0 18px',
                            border: '0',
                            borderRadius: '22px',
                            background: 'var(--sf2)',
                            color: 'var(--tx)',
                            fontSize: '16px',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Baixar gráfico
                        </button>
                      ) : null}
                    </div>
                    <p style={{ margin: '0 0 6px', fontSize: '16px', color: 'var(--tx2)' }}>Massa específica seca, ρd (g/cm³)</p>
                    <div
                      className="gx"
                      role="img"
                      aria-label={tela.cg?.alt}
                      style={{ position: 'relative', flex: '1 0 330px', minHeight: '330px', margin: '6px 12px 54px 50px' }}
                    >
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}
                      >
                        <path d={tela.cg?.grade} stroke="var(--gd)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
                        <path
                          d={tela.cg?.sat}
                          stroke="var(--tx2)"
                          strokeWidth="2"
                          strokeDasharray="7 6"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                        />
                      </svg>
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          inset: '0',
                          width: '100%',
                          height: '100%',
                          overflow: 'visible',
                          animation: 'ef-revela 1s .2s ease-out backwards',
                        }}
                      >
                        <path
                          d={tela.cg?.ol}
                          stroke="var(--er)"
                          strokeWidth="2"
                          strokeDasharray="6 5"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                        />
                        <path
                          d={tela.cg?.lin}
                          stroke="var(--rt)"
                          strokeWidth="3"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path d="M0 0V100H100" stroke="var(--tx)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
                      </svg>
                      {(tela.cg?.ty || []).map((t, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            right: 'calc(100% + 8px)',
                            top: t.p,
                            transform: 'translateY(-50%)',
                            fontSize: '14px',
                            color: 'var(--tx2)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {t.n}
                        </span>
                      ))}
                      {(tela.cg?.tx || []).map((t, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            left: t.p,
                            top: 'calc(100% + 5px)',
                            transform: 'translateX(-50%)',
                            fontSize: '14px',
                            color: 'var(--tx2)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {t.n}
                        </span>
                      ))}
                      {(tela.cg?.pts || []).map((p, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            left: p.x,
                            top: p.y,
                            width: '12px',
                            height: '12px',
                            margin: '-6px 0 0 -6px',
                            boxSizing: 'border-box',
                            borderRadius: '50%',
                            background: 'var(--rt)',
                            border: '2px solid var(--sf)',
                            transition: 'left .45s, top .45s',
                            animation: `ef-pop .4s ${p.dl} ease-out backwards`,
                          }}
                        />
                      ))}
                      {tela.cg?.temOt ? (
                        <>
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.cg?.ox,
                              top: tela.cg?.oy,
                              width: '18px',
                              height: '18px',
                              margin: '-9px 0 0 -9px',
                              boxSizing: 'border-box',
                              borderRadius: '50%',
                              background: 'var(--er)',
                              border: '3px solid var(--sf)',
                              transition: 'left .45s, top .45s',
                              animation: 'ef-pop .4s .6s ease-out backwards',
                            }}
                          />
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.cg?.ox,
                              top: tela.cg?.oy,
                              transform: `translate(${tela.cg?.ta}, -160%)`,
                              padding: '3px 10px 4px',
                              borderRadius: '10px',
                              background: 'var(--er)',
                              color: 'var(--ertx)',
                              fontSize: '15px',
                              fontWeight: '600',
                              whiteSpace: 'nowrap',
                              animation: 'ef-surge .4s .8s backwards',
                            }}
                          >
                            {tela.cg?.ot}
                          </span>
                        </>
                      ) : null}
                      <span style={{ position: 'absolute', left: '0', right: '0', top: 'calc(100% + 27px)', textAlign: 'center', fontSize: '15px' }}>
                        Umidade, w (%)
                      </span>
                      {tela.cg?.vazio ? (
                        <span
                          style={{
                            position: 'absolute',
                            inset: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            padding: '0 12%',
                            fontSize: '17px',
                            color: 'var(--tx2)',
                          }}
                        >
                          {tela.cg?.falta}
                        </span>
                      ) : null}
                    </div>
                    <ul
                      style={{
                        margin: '4px 0 0',
                        padding: '0',
                        listStyle: 'none',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '6px 16px',
                        fontSize: '15px',
                        lineHeight: '1.3',
                        color: 'var(--tx2)',
                      }}
                    >
                      {(tela.cg?.leg || []).map((l, i) => (
                        <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                          {l.lp ? (
                            <span
                              aria-hidden="true"
                              style={{ flex: 'none', width: '11px', height: '11px', borderRadius: '50%', background: 'var(--rt)' }}
                            />
                          ) : null}
                          {l.ll ? (
                            <span
                              aria-hidden="true"
                              style={{ flex: 'none', width: '18px', height: '3px', borderRadius: '2px', background: 'var(--rt)' }}
                            />
                          ) : null}
                          {l.lo ? (
                            <span
                              aria-hidden="true"
                              style={{
                                flex: 'none',
                                width: '13px',
                                height: '13px',
                                boxSizing: 'border-box',
                                borderRadius: '50%',
                                background: 'var(--er)',
                                border: '2px solid var(--sf)',
                              }}
                            />
                          ) : null}
                          {l.ls ? (
                            <span aria-hidden="true" style={{ flex: 'none', width: '18px', height: '0', borderTop: '2px dashed var(--tx2)' }} />
                          ) : null}
                          {l.n}
                        </li>
                      ))}
                    </ul>
                    {tela.temEq ? (
                      <p style={{ margin: '10px 0 0', fontSize: '15px', fontWeight: '600', fontVariantNumeric: 'tabular-nums' }}>{tela.eq}</p>
                    ) : null}
                  </section>
                </div>
                <section
                  className="bz en2"
                  aria-label="Resultados"
                  aria-live="polite"
                  style={{ borderRadius: '28px', background: 'var(--bz)', color: '#ffffff', padding: 'clamp(14px, 1.8vw, 22px)' }}
                >
                  {tela.resTem ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 22%), 1fr))', gap: '10px' }}>
                      {(tela.res || []).map((rt, i) => (
                        <div
                          key={i}
                          style={{
                            minWidth: '0',
                            minHeight: '62px',
                            boxSizing: 'border-box',
                            padding: '8px 14px 9px',
                            border: '0',
                            borderRadius: '16px',
                            textAlign: 'left',
                            background: rt.bg,
                            color: rt.fg,
                            lineHeight: '1.15',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '2px 10px',
                          }}
                        >
                          <span style={{ flex: '1 1 92px', minWidth: '0', fontSize: '15px' }}>
                            {rt.n}
                            {rt.temD ? <span style={{ display: 'block', marginTop: '2px', fontSize: '14px', opacity: '.85' }}>{rt.d}</span> : null}
                          </span>
                          <span style={{ whiteSpace: 'nowrap' }}>
                            <strong style={{ fontSize: '27px', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>{rt.v}</strong>{' '}
                            <span style={{ fontSize: '14px' }}>{rt.u}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  {tela.resSem ? <p style={{ margin: '0', padding: '10px 6px', fontSize: '18px', lineHeight: '1.35' }}>{tela.resTxt}</p> : null}
                </section>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={tela.imprime}
                    style={{
                      minHeight: '44px',
                      padding: '0 18px',
                      border: '0',
                      borderRadius: '22px',
                      fontSize: '16px',
                      fontWeight: '600',
                      whiteSpace: 'nowrap',
                      background: 'var(--pri)',
                      color: '#ffffff',
                    }}
                  >
                    Imprimir ou salvar em PDF
                  </button>
                  <button
                    type="button"
                    className="cl"
                    onClick={tela.salvaG}
                    style={{
                      minHeight: '44px',
                      padding: '0 18px',
                      border: '0',
                      borderRadius: '22px',
                      background: 'var(--sf2)',
                      color: 'var(--tx)',
                      fontSize: '16px',
                      fontWeight: '600',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Baixar gráfico
                  </button>
                </div>
              </div>
            </main>
          </div>
          {tela.exAberto ? (
            <div
              style={{
                position: 'absolute',
                inset: '0',
                zIndex: '30',
                animation: 'ef-surge .2s',
                background: '#14213db8',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center',
                padding: 'clamp(14px, 8vw, 110px) 14px 14px',
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Exemplos"
                className="en"
                style={{
                  boxSizing: 'border-box',
                  width: '100%',
                  maxWidth: '860px',
                  borderRadius: '28px',
                  background: 'var(--sf)',
                  padding: 'clamp(18px, 3vw, 30px)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '14px' }}>
                  <div>
                    <h2 style={{ margin: '0', fontSize: '28px', lineHeight: '1.1', fontWeight: '700' }}>Comece por um exemplo</h2>
                    <p style={{ margin: '5px 0 0' }}>São dados de ensaio para estudar. O exemplo escolhido substitui o que está na tela.</p>
                  </div>
                  <button
                    type="button"
                    className="cl"
                    aria-label="Fechar"
                    onClick={tela.fechaEx}
                    style={{
                      minHeight: '44px',
                      border: '0',
                      borderRadius: '22px',
                      background: 'var(--sf2)',
                      color: 'var(--tx)',
                      fontSize: '16px',
                      fontWeight: '600',
                      whiteSpace: 'nowrap',
                      padding: '0',
                      width: '44px',
                      flex: 'none',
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
                      aria-hidden="true"
                      style={{ display: 'block', margin: '0 auto' }}
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                  {(tela.exemplos || []).map((x, i) => (
                    <button
                      key={i}
                      type="button"
                      className="ex"
                      onClick={x.ir}
                      style={{
                        minWidth: '0',
                        padding: '14px 16px',
                        border: '2px solid var(--ln)',
                        borderRadius: '18px',
                        background: 'var(--sf)',
                        color: 'var(--tx)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        textAlign: 'left',
                      }}
                    >
                      <svg width="62" height="62" viewBox="0 0 84 84" aria-hidden="true" style={{ flex: 'none' }}>
                        <circle cx="42" cy="42" r="40" fill="#14213d" />
                        <circle cx="42" cy="42" r="36" fill="#f4f2ec" />
                        <circle cx="42" cy="42" r="30" fill={x.cor} />
                      </svg>
                      <span style={{ minWidth: '0', lineHeight: '1.3' }}>
                        <strong style={{ display: 'block', fontSize: '19px', fontWeight: '700' }}>{x.nome}</strong>
                        <span style={{ display: 'block', fontSize: '15px' }}>{x.txt}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <ListaSalvos itens={tela.salvos} />
                <div style={{ borderRadius: '18px', background: 'var(--sf2)', padding: '14px 16px 16px' }}>
                  <label htmlFor="nomeEx" style={{ display: 'block', fontSize: '16px', fontWeight: '600', marginBottom: '6px' }}>
                    Guardar os dados da tela como exemplo
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <input
                      id="nomeEx"
                      value={tela.nomeEx}
                      placeholder="Nome, como Jazida 2, energia normal"
                      onChange={tela.setNome}
                      style={{
                        boxSizing: 'border-box',
                        flex: '1 1 220px',
                        minWidth: '0',
                        minHeight: '46px',
                        padding: '0 14px',
                        border: '2px solid var(--bd)',
                        borderRadius: '12px',
                        background: 'var(--sf)',
                        color: 'var(--tx)',
                        fontSize: '17px',
                      }}
                    />
                    <button
                      type="button"
                      onClick={tela.guardaEx}
                      disabled={tela.semNome}
                      style={{
                        minHeight: '44px',
                        padding: '0 18px',
                        border: '0',
                        borderRadius: '22px',
                        fontSize: '16px',
                        fontWeight: '600',
                        whiteSpace: 'nowrap',
                        background: 'var(--pri)',
                        color: '#ffffff',
                        opacity: tela.opNome,
                      }}
                    >
                      Guardar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    );
  }
}

export const Compactacao = comRascunho(CompactacaoBase, { ferr: 'compactacao', chaves: ['d','p'], inicio });
