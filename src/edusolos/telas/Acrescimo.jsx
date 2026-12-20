import { Component, Fragment } from 'react';
import { exemplosCols } from '../logica/comum.js';
import { ListaSalvos } from '../componentes/ListaSalvos.jsx';
import { comRascunho } from '../logica/comRascunho.js';
import { baixarFigura } from '../componentes/baixarFigura.js';
import { CARGAS, EX, LETRAS, ORDEM, PERFIS, TIPOS, carga, delta, fk, fx, numS, pontos } from '../logica/carga.js';
import { CLARA, LUGAR, desenho, grafico, inicio, janPlanta, janela, planta, somado } from '../logica/acrescimo.js';
import { BORDA, CINZA, ERRO, RED, casca, copia, f2, fm, lim, tem } from '../logica/comum.js';
import '../estilo/ferramentas.css';

class AcrescimoBase extends Component {
  state = {};
  // arrastar os pontos no corte e na vista de cima, com mouse, toque ou setas do teclado
  ouve() {
    if (this._ouve || typeof document === 'undefined') return;
    this._ouve = true;
    const alvo = (e) => (e.target && e.target.closest ? e.target.closest('[data-p]') : null);
    const move = (i, q, x, w) => {
      const s = this._s,
        a = (v) => fx(Math.round(v * 10) / 10),
        L = s.P.slice(),
        p = { ...L[i] };
      p.x = a(x);
      if (q === 'corte') p.z = a(Math.max(0.1, w));
      else if (s.t === 'ret') p.y = a(w);
      if (LUGAR.includes(p.n)) p.n = '';
      L[i] = p;
      this.setState({ P: L, sel: i });
    };
    this.escuta('pointerdown', (e) => {
      const m = alvo(e);
      if (!m) return;
      const g = m.closest('[data-q]');
      if (!g) return;
      this._d = { i: Number(m.dataset.p), g, q: g.dataset.q, x: e.clientX, y: e.clientY, J: this._J, JP: this._JP, anda: false };
    });
    this.escuta('pointermove', (e) => {
      const d = this._d;
      if (!d) return;
      if (!d.anda && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
      d.anda = true;
      e.preventDefault();
      const r = d.g.getBoundingClientRect(),
        u = lim((e.clientX - r.left) / r.width, 0.01, 0.99),
        v = lim((e.clientY - r.top) / r.height, 0, 0.99);
      if (d.q === 'corte') move(d.i, 'corte', (2 * u - 1) * d.J.W, v * d.J.Z);
      else move(d.i, 'planta', (2 * u - 1) * d.JP.W, (1 - 2 * v) * d.JP.H);
    });
    const solta = () => {
      const d = this._d;
      this._d = null;
      if (d && d.anda) {
        this._foi = Date.now();
        this.setState({});
      }
    };
    this.escuta('pointerup', solta);
    this.escuta('pointercancel', solta);
    this.escuta('keydown', (e) => {
      const m = alvo(e),
        k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!m || !k) return;
      e.preventDefault();
      const i = Number(m.dataset.p),
        p = this._P[i];
      if (!p || !p.okX) return;
      if (m.dataset.v === 'corte') move(i, 'corte', p.x + k[0] * 0.1, p.z + k[1] * 0.1);
      else move(i, 'planta', p.x + k[0] * 0.1, p.y - k[1] * 0.1);
    });
  }
  renderVals() {
    const s = (this._s = { ...(this._i = this._i || inicio(this.props || {})), ...this.state }),
      set = (o) => this.setState(o);
    const K = carga(s.t, s.c[s.t], s.abaco),
      T = TIPOS[s.t],
      P = (this._P = pontos(K, s.P)),
      temY = s.t === 'ret';
    const sel = P.length ? Math.min(s.sel, P.length - 1) : -1,
      ps = sel >= 0 ? P[sel] : null;
    // durante o arraste a escala fica parada
    const J = (this._J = this._d && this._d.anda ? this._d.J : janela(K, P)),
      JP = (this._JP = this._d && this._d.anda ? this._d.JP : janPlanta(K, P));
    const cr = (k) => (casca(this, this.props || {}).escuro ? CLARA[k] : TIPOS[k].cor);
    const tipos = ORDEM.map((k) => ({
      n: TIPOS[k].n,
      m: TIPOS[k].m,
      on: k === s.t ? 'true' : 'false',
      bd: k === s.t ? cr(k) : 'var(--ln)',
      bg: k === s.t ? 'var(--sf2)' : 'var(--sf)',
      cor: cr(k),
      pon: k === 'pon',
      fai: k === 'fai',
      cir: k === 'cir',
      ret: k === 'ret',
      ir: () => set({ t: k }),
    }));
    const C0 = s.c[s.t];
    const campos = T.c.map(([k, nm, u, ph, dica]) => {
      const ruim = K.ruim[k];
      return {
        id: 'a-' + k,
        hid: 'ah-' + k,
        n: nm,
        u,
        ph,
        v: C0[k],
        ruim,
        im: 'decimal',
        pr: '48px',
        h: ruim ? 'Use um número maior que zero.' : dica,
        hc: ruim ? RED : CINZA,
        bd: ruim ? ERRO : BORDA,
        set: (e) => set({ c: { ...s.c, [s.t]: { ...C0, [k]: e.target.value } } }),
      };
    });
    // pontos
    const setP = (i, k, val) => {
      const L = s.P.slice();
      L[i] = { ...L[i], [k]: val };
      set({ P: L, sel: i });
    };
    const cel = (i, k, ok, ph, al) => ({
      id: 'p' + i + k,
      v: s.P[i][k] ?? '',
      ph,
      al: al + ' do ponto ' + LETRAS[i % 26],
      bd: ok ? BORDA : ERRO,
      ruim: !ok,
      set: (e) => setP(i, k, e.target.value),
    });
    const linhas = P.map((p, i) => ({
      nome: { id: 'p' + i + 'n', v: s.P[i].n, ph: 'Ponto ' + LETRAS[i % 26], set: (e) => setP(i, 'n', e.target.value) },
      le: LETRAS[i % 26],
      esc: 'Escolher o ponto ' + LETRAS[i % 26],
      ir: () => set({ sel: i }),
      x: cel(i, 'x', s.P[i].x === '' || p.okX, '0', 'x, em metros,'),
      y: cel(i, 'y', p.okY, '0', 'y, em metros,'),
      z: cel(i, 'z', s.P[i].z === '' || p.okZ, 'Ex.: 4', 'Profundidade z, em metros,'),
      ds: p.ok ? fk(p.ds) : '–',
      on: i === sel ? 'true' : 'false',
      fundo: i === sel ? 'var(--sf2)' : 'transparent',
      lbg: i === sel ? 'var(--on)' : '#ffffff',
      ltx: i === sel ? '#ffffff' : '#14213d',
      tira: () => set({ P: s.P.filter((_, j) => j !== i), sel: Math.max(0, i <= s.sel ? s.sel - 1 : s.sel) }),
      tiraN: 'Remover ' + p.n,
      erro:
        s.P[i].z !== '' && !p.okZ
          ? 'A profundidade precisa ser maior que zero.'
          : !p.okX && s.P[i].x !== ''
            ? 'Use um número em x, como −2,5.'
            : !p.okY
              ? 'Use um número em y, como −2,5.'
              : '',
      temErro: (s.P[i].z !== '' && !p.okZ) || (!p.okX && s.P[i].x !== '') || !p.okY,
    }));
    const add = () => {
      const u = s.P[s.P.length - 1];
      set({
        P: [...s.P, { n: '', x: u ? u.x : '0', y: u ? u.y || '' : '0', z: u && tem(numS(u.z)) ? fx(numS(u.z) + 1) : '2' }],
        sel: s.P.length,
        vt: 'pt',
      });
    };
    // faixa azul: o ponto escolhido
    const tema = casca(this, this.props || {}),
      esc = tema.escuro,
      cor = esc ? CLARA[s.t] : T.cor;
    const bom = !!(ps && ps.ok),
      o = [];
    const cart = (n, v, u, dest) => o.push({ n, v, u, bg: dest ? '#ffc83d' : 'var(--tl)', fg: dest ? '#14213d' : 'var(--tltx)' });
    if (bom) {
      cart('Acréscimo, Δσz', fk(ps.ds), 'kPa', true);
      if (s.t === 'pon') {
        cart('Distância até a carga, R', f2(Math.hypot(ps.x, ps.z)), 'm');
        cart('Sob a carga, na mesma profundidade', fk(delta(K, 0, 0, ps.z)), 'kPa');
      } else {
        cart('Parte da pressão q', fm((ps.ds / K.v.q) * 100, 0), '%');
        const d = ps.d21;
        cart('Pelo método 2:1', d > 0 ? fk(d) : 'fora', d > 0 ? 'kPa' : 'da área');
        cart('Diferença do 2:1', d > 0 ? (d >= ps.ds ? '+' : '−') + fm(Math.abs(d / ps.ds - 1) * 100, 0) : '–', d > 0 ? '%' : '');
      }
    }
    const bndTxt = !K.ok
      ? 'Informe a carga para calcular.'
      : P.length
        ? 'Complete as coordenadas do ponto ' + LETRAS[sel % 26] + ' para calcular.'
        : 'Adicione um ponto para calcular.';
    const escolha = P.map((p, i) => ({
      n: LETRAS[i % 26],
      nm: p.n,
      on: i === sel ? 'true' : 'false',
      bg: i === sel ? '#ffc83d' : 'transparent',
      fg: i === sel ? '#14213d' : '#ffffff',
      bd: i === sel ? '#ffc83d' : '#ffffff80',
      ir: () => set({ sel: i }),
    }));
    // corte, gráfico e vertical
    const vxy = s.vt === 'pt' && ps && ps.okX ? [ps.x, ps.y] : [0, 0];
    const ds = desenho(K, P, sel, s.ver, vxy[0], J, (this._m = this._m || {})),
      pl = planta(K, P, sel, JP, esc),
      cg = grafico(K, P, J, vxy[0], vxy[1], s.ver, cor);
    const ir = (m) => () => {
      if (Date.now() - (this._foi || 0) < 250) return;
      const g = m.grupo,
        k = g.indexOf(sel);
      set({ sel: k >= 0 ? g[(k + 1) % g.length] : g[0] });
    };
    const noCentro = ps && Math.abs(ps.x) < 1e-6 && Math.abs(ps.y) < 1e-6;
    const verts = [
      ['ct', 'Sob o centro da carga'],
      ['pt', ps ? 'Sob o ponto ' + LETRAS[sel % 26] : 'Sob o ponto escolhido'],
    ]
      .filter((v) => !(noCentro && v[0] === 'ct'))
      .map(([k, nm]) => ({
        n: nm,
        on: s.vt === k || noCentro ? 'true' : 'false',
        bd: s.vt === k || noCentro ? 'var(--pri)' : 'var(--ln)',
        ir: () => set({ vt: k }),
      }));
    const liga = [
      ['b', 'Bulbo de tensões', true],
      ['d', 'Espraiamento 2:1', s.t !== 'pon'],
    ]
      .filter((x) => x[2])
      .map(([k, nm]) => ({
        n: nm,
        on: s.ver[k] ? 'true' : 'false',
        kx: s.ver[k] ? '24px' : '3px',
        kbg: s.ver[k] ? 'var(--pri)' : 'var(--bd)',
        ir: () => set({ ver: { ...s.ver, [k]: !s.ver[k] } }),
      }));
    const carrega = (x) => {
      const b = copia(x),
        c = CARGAS();
      c[b.t] = { ...c[b.t], ...b.c };
      set({ t: b.t, c, P: b.pts, sel: 0, ex: false, limpando: false });
    };
    const nP = P.length,
      algum = K.ok && P.some((p) => p.ok),
      so = algum ? somado(K, P, s.pf) : { l: [], obs: '' };
    return {
      ...tema,
      cor,
      tipos,
      metodo: 'Método de ' + T.m,
      campos,
      linhas,
      modosNewmark: [
        [false, 'Exato (contínuo)'],
        [true, 'Ábaco de Newmark'],
      ].map(([v, n]) => ({
        n,
        on: !!s.abaco === v ? 'true' : 'false',
        bg: !!s.abaco === v ? 'var(--on)' : 'transparent',
        fg: !!s.abaco === v ? '#ffffff' : 'var(--tx)',
        ir: () => set({ abaco: v }),
      })),
      usaAbaco: !!s.abaco,
      temY,
      clY: temY ? 'y' : '',
      temP: nP > 0,
      semP: nP === 0,
      add,
      txtPt: (temY ? 'x e y' : 'x') + ' a partir do centro da carga, z para baixo',
      res: { tem: bom, sem: !bom, tit: bom ? ps.n + ', a ' + fx(ps.z) + ' m de profundidade' : '' },
      bnd: o,
      bndTxt,
      escolha,
      ds: { ...ds, pts: ds.pts.map((p) => ({ ...p, ir: ir(p) })) },
      pl: { ...pl, pts: pl.pts.map((p) => ({ ...p, ir: ir(p) })) },
      cg,
      verts,
      liga,
      pf: {
        tem: algum,
        ...so,
        op: PERFIS.map(([n], k) => ({
          n,
          on: k === s.pf ? 'true' : 'false',
          bg: k === s.pf ? 'var(--on)' : 'var(--sf)',
          fg: k === s.pf ? '#ffffff' : 'var(--tx)',
          bd: k === s.pf ? 'var(--on)' : 'var(--ln)',
          ir: () => set({ pf: k }),
        })),
      },
      salvaG: baixarFigura,
      salvaD: baixarFigura,
      limpando: s.limpando,
      normal: !s.limpando,
      txtLimpar: 'Apagar a carga e os pontos?',
      pedeLimpar: () => set({ limpando: true }),
      naoLimpa: () => set({ limpando: false }),
      limpa: () => set({ t: s.t, c: CARGAS(), P: [], sel: 0, limpando: false }),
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
        set({
          meus: [...s.meus, copia({ nome: s.nomeEx.trim(), txt: 'Guardado por você.', cor: '#1d4fc4', t: s.t, c: s.c[s.t], pts: s.P })],
          nomeEx: '',
        }),
    };
  }

  escuta(tipo, f) {
    document.addEventListener(tipo, f);
    this._escutas = [...(this._escutas || []), [tipo, f]];
  }
  componentDidMount() {
    this.ouve();
  }
  componentWillUnmount() {
    (this._escutas || []).forEach(([tipo, f]) => document.removeEventListener(tipo, f));
    this._escutas = [];
    this._ouve = false;
  }

  render() {
    const tela = this.renderVals();
    return (
      <>
        <main className="ferr-main">
              <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px 24px' }}>
                  <div style={{ minWidth: '0' }}>
                    <h1 style={{ margin: '0', fontSize: 'clamp(32px, 7vw, 42px)', lineHeight: '1.05', fontWeight: '800' }}>Acréscimo de tensões</h1>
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
                      display: 'flex',
                      flexDirection: 'column',
                      flex: '1.1 1 500px',
                      gap: '18px',
                    }}
                  >
                    <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Carga na superfície</h2>
                    <div
                      role="group"
                      aria-label="Tipo de carga"
                      style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}
                    >
                      {(tela.tipos || []).map((k, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-pressed={k.on}
                          onClick={k.ir}
                          style={{
                            minWidth: '0',
                            minHeight: '64px',
                            padding: '8px 12px',
                            border: `2px solid ${k.bd}`,
                            borderRadius: '18px',
                            background: k.bg,
                            color: 'var(--tx)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            textAlign: 'left',
                          }}
                        >
                          <span aria-hidden="true" style={{ flex: 'none', width: '34px', height: '34px', color: k.cor }}>
                            {k.pon ? (
                              <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
                                <path
                                  d="M17 4V22M11 16L17 23L23 16"
                                  stroke="currentColor"
                                  strokeWidth="2.4"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path d="M5 28H29" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            ) : null}
                            {k.fai ? (
                              <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
                                <rect x="5" y="14" width="24" height="6" rx="1.5" fill="currentColor" opacity=".35" />
                                <path
                                  d="M9 5V12M17 5V12M25 5V12"
                                  stroke="currentColor"
                                  strokeWidth="2.4"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path d="M3 26H31" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            ) : null}
                            {k.cir ? (
                              <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
                                <circle cx="17" cy="17" r="11" fill="currentColor" opacity=".35" />
                                <circle
                                  cx="17"
                                  cy="17"
                                  r="11"
                                  stroke="currentColor"
                                  strokeWidth="2.4"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M17 17H28"
                                  stroke="currentColor"
                                  strokeWidth="2.4"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            ) : null}
                            {k.ret ? (
                              <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
                                <rect x="6" y="9" width="22" height="16" rx="1.5" fill="currentColor" opacity=".35" />
                                <rect
                                  x="6"
                                  y="9"
                                  width="22"
                                  height="16"
                                  rx="1.5"
                                  stroke="currentColor"
                                  strokeWidth="2.4"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            ) : null}
                          </span>
                          <span style={{ minWidth: '0', lineHeight: '1.2' }}>
                            <strong style={{ display: 'block', fontSize: '17px', fontWeight: '700' }}>{k.n}</strong>
                            <span style={{ display: 'block', fontSize: '14px', color: 'var(--tx2)' }}>{k.m}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(130px, 28%), 1fr))', gap: '14px 12px' }}>
                      {(tela.campos || []).map((c, i) => (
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
                    {tela.temY ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ fontSize: '15px', fontWeight: '600', color: 'var(--tx)' }}>Método de Newmark</span>
                          <div
                            role="group"
                            aria-label="Método de cálculo de Newmark"
                            style={{ display: 'inline-flex', padding: '4px', borderRadius: '26px', background: 'var(--sf2)', gap: '4px' }}
                          >
                            {(tela.modosNewmark || []).map((m, i) => (
                              <button
                                key={i}
                                type="button"
                                aria-pressed={m.on}
                                onClick={m.ir}
                                style={{
                                  minHeight: '44px',
                                  padding: '0 16px',
                                  border: '0',
                                  borderRadius: '22px',
                                  fontSize: '15px',
                                  fontWeight: '600',
                                  background: m.bg,
                                  color: m.fg,
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {m.n}
                              </button>
                            ))}
                          </div>
                        </div>
                        <p style={{ margin: '0', fontSize: '14px', color: 'var(--tx2)' }}>
                          {tela.usaAbaco
                            ? 'Usa o valor mais próximo da tabela do ábaco (sem interpolação), igual à leitura manual.'
                            : 'Cálculo contínuo para qualquer posição e profundidade.'}
                        </p>
                      </div>
                    ) : null}
                    <div style={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '2px 12px' }}>
                        <h3 style={{ margin: '0', fontSize: '18px', fontWeight: '700' }}>Vista de cima</h3>
                        <span style={{ fontSize: '15px', color: 'var(--tx2)' }}>{tela.pl?.leg}</span>
                      </div>
                      <div
                        role="group"
                        aria-label={tela.pl?.alt}
                        data-q="planta"
                        style={{
                          position: 'relative',
                          flex: 'none',
                          aspectRatio: '2.3 / 1',
                          borderRadius: '14px',
                          background: 'var(--sf2)',
                          overflow: 'hidden',
                        }}
                      >
                        <svg viewBox="0 0 230 100" aria-hidden="true" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%' }}>
                          <path
                            d={tela.pl?.forma}
                            fill={tela.cor}
                            fillOpacity=".28"
                            stroke={tela.cor}
                            strokeWidth="2.5"
                            vectorEffect="non-scaling-stroke"
                          />
                          <path
                            d="M0 50H230"
                            stroke="var(--tx2)"
                            strokeWidth="1.5"
                            strokeDasharray="6 5"
                            vectorEffect="non-scaling-stroke"
                            fill="none"
                          />
                        </svg>
                        <span
                          style={{
                            position: 'absolute',
                            left: '10px',
                            top: '50%',
                            transform: 'translateY(4px)',
                            fontSize: '14px',
                            color: 'var(--tx2)',
                          }}
                        >
                          linha do corte
                        </span>
                        {(tela.pl?.pts || []).map((pt, i) => (
                          <Fragment key={i}>
                            <button
                              type="button"
                              className="pa"
                              data-p={pt.i}
                              data-v="planta"
                              aria-label={pt.nm}
                              aria-pressed={pt.on}
                              onClick={pt.ir}
                              style={{
                                position: 'absolute',
                                left: pt.l,
                                top: pt.t,
                                transform: 'translate(-50%, -50%)',
                                minWidth: '44px',
                                height: '44px',
                                padding: '0',
                                border: '0',
                                background: 'transparent',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                touchAction: 'none',
                                cursor: 'grab',
                                zIndex: pt.zi,
                              }}
                            >
                              <span
                                style={{
                                  minWidth: pt.sz,
                                  height: pt.sz,
                                  padding: `0 ${pt.pd}`,
                                  borderRadius: '20px',
                                  boxSizing: 'border-box',
                                  border: `2px ${pt.st} #14213d`,
                                  background: pt.bg,
                                  color: pt.tx,
                                  fontSize: '15px',
                                  fontWeight: '800',
                                  whiteSpace: 'nowrap',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                {pt.n}
                              </span>
                            </button>
                            {pt.temV ? (
                              <span
                                style={{
                                  position: 'absolute',
                                  left: pt.l,
                                  top: pt.t,
                                  transform: pt.tf,
                                  zIndex: '4',
                                  padding: '3px 9px',
                                  borderRadius: '8px',
                                  background: '#14213d',
                                  color: '#ffffff',
                                  fontSize: '15px',
                                  fontWeight: '700',
                                  whiteSpace: 'nowrap',
                                  pointerEvents: 'none',
                                  fontVariantNumeric: 'tabular-nums',
                                }}
                              >
                                {pt.v}
                              </span>
                            ) : null}
                          </Fragment>
                        ))}
                      </div>
                    </div>
                  </section>
                  <section
                    style={{
                      minWidth: '0',
                      boxSizing: 'border-box',
                      borderRadius: '22px',
                      background: 'var(--yp)',
                      color: 'var(--yptx)',
                      padding: 'clamp(16px, 2vw, 24px)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      flex: '1 1 440px',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px 12px' }}>
                      <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700', color: 'var(--ypt)' }}>Corte do terreno</h2>
                      {tela.ds?.tem ? (
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.salvaD}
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
                          Baixar corte
                        </button>
                      ) : null}
                    </div>
                    <div
                      role="group"
                      aria-label={tela.ds?.alt}
                      data-q="corte"
                      style={{
                        position: 'relative',
                        margin: '44px 4px 26px 34px',
                        aspectRatio: '1.4 / 1',
                        borderRadius: '0 0 4px 4px',
                        background: '#f7f0e1',
                        boxShadow: '0 0 0 2px #14213d',
                      }}
                    >
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'hidden' }}
                      >
                        {(tela.ds?.lin || []).map((iso, i) => (
                          <path
                            key={i}
                            d={iso.d}
                            fill={tela.ds?.cor}
                            fillOpacity=".15"
                            stroke={tela.ds?.cor}
                            strokeOpacity=".8"
                            strokeWidth="1.6"
                            vectorEffect="non-scaling-stroke"
                          />
                        ))}
                        <path d={tela.ds?.grade} stroke="#14213d1a" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
                        <path d={tela.ds?.d21} stroke="#14213d" strokeWidth="2" strokeDasharray="7 6" vectorEffect="non-scaling-stroke" fill="none" />
                      </svg>
                      {tela.ds?.temV ? (
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            top: '0',
                            bottom: '0',
                            left: tela.ds?.vert,
                            borderLeft: '2px dotted #14213d80',
                            pointerEvents: 'none',
                          }}
                        />
                      ) : null}
                      {(tela.ds?.rot || []).map((ro, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            left: ro.l,
                            top: ro.t,
                            transform: 'translate(-50%, -50%)',
                            padding: '0 6px',
                            borderRadius: '7px',
                            background: '#f7f0e1e6',
                            color: '#14213d',
                            fontSize: '14px',
                            fontWeight: '700',
                            whiteSpace: 'nowrap',
                            pointerEvents: 'none',
                          }}
                        >
                          {ro.n}
                        </span>
                      ))}
                      {tela.ds?.barra ? (
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            bottom: '100%',
                            left: tela.ds?.bl,
                            width: tela.ds?.bw,
                            height: '10px',
                            marginBottom: '2px',
                            borderRadius: '3px 3px 0 0',
                            background: tela.ds?.cor,
                          }}
                        />
                      ) : null}
                      {(tela.ds?.setas || []).map((se, i) => (
                        <span key={i} style={{ position: 'absolute', bottom: 'calc(100% + 10px)', left: se.l, transform: 'translateX(-50%)' }}>
                          <svg width="14" height="30" viewBox="0 0 14 30" aria-hidden="true" style={{ display: 'block' }}>
                            <path
                              d="M7 1V27M2 21L7 28L12 21"
                              stroke={tela.ds?.cor}
                              strokeWidth="2.6"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      ))}
                      {(tela.ds?.cx || []).map((qx, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            top: 'calc(100% + 5px)',
                            left: qx.l,
                            transform: 'translateX(-50%)',
                            fontSize: '14px',
                            color: 'var(--yptx)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {qx.n}
                        </span>
                      ))}
                      {(tela.ds?.cz || []).map((qz, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            right: 'calc(100% + 6px)',
                            top: qz.t,
                            transform: 'translateY(-50%)',
                            fontSize: '14px',
                            color: 'var(--yptx)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {qz.n}
                        </span>
                      ))}
                      {(tela.ds?.pts || []).map((pt, i) => (
                        <Fragment key={i}>
                          <button
                            type="button"
                            className="pa"
                            data-p={pt.i}
                            data-v="corte"
                            aria-label={pt.nm}
                            aria-pressed={pt.on}
                            onClick={pt.ir}
                            style={{
                              position: 'absolute',
                              left: pt.l,
                              top: pt.t,
                              transform: 'translate(-50%, -50%)',
                              minWidth: '44px',
                              height: '44px',
                              padding: '0',
                              border: '0',
                              background: 'transparent',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              touchAction: 'none',
                              cursor: 'grab',
                              zIndex: pt.zi,
                            }}
                          >
                            <span
                              style={{
                                minWidth: pt.sz,
                                height: pt.sz,
                                padding: `0 ${pt.pd}`,
                                borderRadius: '20px',
                                boxSizing: 'border-box',
                                border: `2px ${pt.st} #14213d`,
                                background: pt.bg,
                                color: pt.tx,
                                fontSize: '15px',
                                fontWeight: '800',
                                whiteSpace: 'nowrap',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {pt.n}
                            </span>
                          </button>
                          {pt.temV ? (
                            <span
                              style={{
                                position: 'absolute',
                                left: pt.l,
                                top: pt.t,
                                transform: pt.tf,
                                zIndex: '4',
                                padding: '3px 9px',
                                borderRadius: '8px',
                                background: '#14213d',
                                color: '#ffffff',
                                fontSize: '15px',
                                fontWeight: '700',
                                whiteSpace: 'nowrap',
                                pointerEvents: 'none',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {pt.v}
                            </span>
                          ) : null}
                        </Fragment>
                      ))}
                      {tela.ds?.vazio ? (
                        <span
                          style={{
                            position: 'absolute',
                            inset: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            padding: '0 14%',
                            fontSize: '17px',
                            color: '#4a5468',
                          }}
                        >
                          {tela.ds?.falta}
                        </span>
                      ) : null}
                    </div>
                    <div role="group" aria-label="O que aparece no corte" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 18px' }}>
                      {(tela.liga || []).map((g, i) => (
                        <button
                          key={i}
                          type="button"
                          role="switch"
                          aria-checked={g.on}
                          onClick={g.ir}
                          style={{
                            minHeight: '44px',
                            padding: '0 4px',
                            border: '0',
                            background: 'transparent',
                            color: 'inherit',
                            fontSize: '16px',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                          }}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              position: 'relative',
                              flex: 'none',
                              width: '48px',
                              height: '27px',
                              borderRadius: '14px',
                              background: g.kbg,
                              transition: 'background .2s',
                            }}
                          >
                            <span
                              style={{
                                position: 'absolute',
                                top: '3px',
                                left: g.kx,
                                width: '21px',
                                height: '21px',
                                borderRadius: '50%',
                                background: '#ffffff',
                                transition: 'left .2s',
                              }}
                            />
                          </span>
                          {g.n}
                        </button>
                      ))}
                    </div>
                    <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.4' }}>{tela.ds?.leg}</p>
                  </section>
                </div>
                <section
                  className="bz en2"
                  aria-label="Resultado"
                  aria-live="polite"
                  style={{ borderRadius: '28px', background: 'var(--bz)', color: '#ffffff', padding: 'clamp(16px, 1.8vw, 22px)' }}
                >
                  {tela.res?.tem ? (
                    <>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px 18px',
                          marginBottom: '14px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '22px', lineHeight: '1.2', fontWeight: '700' }}>{tela.res?.tit}</h2>
                        <div role="group" aria-label="Escolher o ponto" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {(tela.escolha || []).map((es, i) => (
                            <button
                              key={i}
                              type="button"
                              aria-label={es.nm}
                              aria-pressed={es.on}
                              onClick={es.ir}
                              style={{
                                minWidth: '44px',
                                height: '44px',
                                padding: '0',
                                border: `2px solid ${es.bd}`,
                                borderRadius: '22px',
                                background: es.bg,
                                color: es.fg,
                                fontSize: '17px',
                                fontWeight: '800',
                              }}
                            >
                              {es.n}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 22%), 1fr))', gap: '10px' }}>
                        {(tela.bnd || []).map((rt, i) => (
                          <div
                            key={i}
                            style={{
                              minWidth: '0',
                              minHeight: '66px',
                              boxSizing: 'border-box',
                              padding: '9px 16px 10px',
                              borderRadius: '16px',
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
                            <span style={{ flex: '1 1 96px', minWidth: '0', fontSize: '15px' }}>{rt.n}</span>
                            <span style={{ whiteSpace: 'nowrap' }}>
                              <strong style={{ fontSize: '27px', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>{rt.v}</strong>{' '}
                              <span style={{ fontSize: '15px' }}>{rt.u}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {tela.res?.sem ? <p style={{ margin: '0', padding: '8px 4px', fontSize: '18px', lineHeight: '1.35' }}>{tela.bndTxt}</p> : null}
                </section>
                <div className="en" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
                  <section
                    style={{
                      minWidth: '0',
                      boxSizing: 'border-box',
                      background: 'var(--sf)',
                      border: '2px solid var(--ln)',
                      borderRadius: '22px',
                      padding: 'clamp(16px, 2vw, 24px)',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: '1.1 1 500px',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px 12px' }}>
                      <div>
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Pontos de análise</h2>
                        <p style={{ margin: '3px 0 0', fontSize: '16px', color: 'var(--tx2)' }}>{tela.txtPt}</p>
                      </div>
                      <button
                        type="button"
                        className="cl"
                        onClick={tela.add}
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
                    {tela.temP ? (
                      <div>
                        <div className={`lpt pc ${tela.clY}`} aria-hidden="true">
                          <span />
                          <span style={{ textAlign: 'left' }}>Ponto</span>
                          <span>x (m)</span>
                          {tela.temY ? <span>y (m)</span> : null}
                          <span>z (m)</span>
                          <span>Δσz (kPa)</span>
                          <span />
                        </div>
                        {(tela.linhas || []).map((r, i) => (
                          <div key={i} className={`lpt ${tela.clY}`} style={{ background: r.fundo }}>
                            <button
                              type="button"
                              className="p0"
                              aria-label={r.esc}
                              aria-pressed={r.on}
                              onClick={r.ir}
                              style={{
                                width: '44px',
                                height: '44px',
                                padding: '0',
                                border: '0',
                                background: 'transparent',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <span
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  boxSizing: 'border-box',
                                  border: '2px solid #14213d',
                                  borderRadius: '17px',
                                  background: r.lbg,
                                  color: r.ltx,
                                  fontSize: '16px',
                                  fontWeight: '800',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                {r.le}
                              </span>
                            </button>
                            <input
                              className="p1"
                              id={r.nome?.id}
                              aria-label="Nome do ponto"
                              autoComplete="off"
                              value={r.nome?.v}
                              placeholder={r.nome?.ph}
                              onChange={r.nome?.set}
                              style={{
                                boxSizing: 'border-box',
                                width: '100%',
                                minWidth: '0',
                                minHeight: '44px',
                                padding: '0 8px',
                                border: '2px solid var(--bd)',
                                borderRadius: '12px',
                                background: 'var(--sf)',
                                color: 'var(--tx)',
                                fontSize: '16px',
                                fontWeight: '600',
                              }}
                            />
                            <label className="cp">
                              <span className="lp">x (m)</span>
                              <input
                                id={r.x?.id}
                                aria-label={r.x?.al}
                                inputMode="decimal"
                                autoComplete="off"
                                value={r.x?.v}
                                placeholder={r.x?.ph}
                                aria-invalid={r.x?.ruim}
                                onChange={r.x?.set}
                                style={{
                                  boxSizing: 'border-box',
                                  width: '100%',
                                  minHeight: '44px',
                                  padding: '0 8px',
                                  border: `2px solid ${r.x?.bd}`,
                                  borderRadius: '12px',
                                  background: 'var(--sf)',
                                  color: 'var(--tx)',
                                  fontSize: '17px',
                                  fontWeight: '600',
                                  fontVariantNumeric: 'tabular-nums',
                                  textAlign: 'right',
                                }}
                              />
                            </label>
                            {tela.temY ? (
                              <label className="cp">
                                <span className="lp">y (m)</span>
                                <input
                                  id={r.y?.id}
                                  aria-label={r.y?.al}
                                  inputMode="decimal"
                                  autoComplete="off"
                                  value={r.y?.v}
                                  placeholder={r.y?.ph}
                                  aria-invalid={r.y?.ruim}
                                  onChange={r.y?.set}
                                  style={{
                                    boxSizing: 'border-box',
                                    width: '100%',
                                    minHeight: '44px',
                                    padding: '0 8px',
                                    border: `2px solid ${r.y?.bd}`,
                                    borderRadius: '12px',
                                    background: 'var(--sf)',
                                    color: 'var(--tx)',
                                    fontSize: '17px',
                                    fontWeight: '600',
                                    fontVariantNumeric: 'tabular-nums',
                                    textAlign: 'right',
                                  }}
                                />
                              </label>
                            ) : null}
                            <label className="cp">
                              <span className="lp">z (m)</span>
                              <input
                                id={r.z?.id}
                                aria-label={r.z?.al}
                                inputMode="decimal"
                                autoComplete="off"
                                value={r.z?.v}
                                placeholder={r.z?.ph}
                                aria-invalid={r.z?.ruim}
                                onChange={r.z?.set}
                                style={{
                                  boxSizing: 'border-box',
                                  width: '100%',
                                  minHeight: '44px',
                                  padding: '0 8px',
                                  border: `2px solid ${r.z?.bd}`,
                                  borderRadius: '12px',
                                  background: 'var(--sf)',
                                  color: 'var(--tx)',
                                  fontSize: '17px',
                                  fontWeight: '600',
                                  fontVariantNumeric: 'tabular-nums',
                                  textAlign: 'right',
                                }}
                              />
                            </label>
                            <span className="p5" style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                              <span className="lq">{'Δσz = '}</span>
                              <strong style={{ fontSize: '19px', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>{r.ds}</strong>
                              <span className="lq">{' kPa'}</span>
                            </span>
                            <button
                              type="button"
                              className="cl p6"
                              aria-label={r.tiraN}
                              onClick={r.tira}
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
                            {r.temErro ? (
                              <span role="status" className="pe" style={{ fontSize: '15px', color: 'var(--wntx)' }}>
                                {r.erro}
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {tela.semP ? (
                      <p
                        style={{
                          margin: '0',
                          padding: '18px',
                          border: '2px dashed var(--ln)',
                          borderRadius: '16px',
                          textAlign: 'center',
                          fontSize: '17px',
                          color: 'var(--tx2)',
                        }}
                      >
                        Nenhum ponto ainda. Adicione um para ver o acréscimo nele.
                      </p>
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
                      display: 'flex',
                      flexDirection: 'column',
                      flex: '1 1 440px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px 10px',
                        marginBottom: '10px',
                      }}
                    >
                      <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Com a profundidade</h2>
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
                    <div
                      role="group"
                      aria-label="Vertical do gráfico"
                      style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}
                    >
                      {(tela.verts || []).map((vv, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-pressed={vv.on}
                          onClick={vv.ir}
                          style={{
                            minHeight: '44px',
                            padding: '0 14px',
                            border: `2px solid ${vv.bd}`,
                            borderRadius: '22px',
                            background: 'var(--sf)',
                            color: 'var(--tx)',
                            fontSize: '15px',
                            fontWeight: '600',
                          }}
                        >
                          {vv.n}
                        </button>
                      ))}
                    </div>
                    <p style={{ margin: '0 0 28px', fontSize: '16px', color: 'var(--tx2)', textAlign: 'center' }}>Δσz (kPa)</p>
                    <div
                      className={`gx ${tela.cg?.vz}`}
                      role="img"
                      aria-label={tela.cg?.alt}
                      style={{ position: 'relative', flex: '1 1 auto', minHeight: tela.cg?.mh, margin: '0 14px 18px 44px' }}
                    >
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}
                      >
                        <path d={tela.cg?.grade} stroke="var(--gd)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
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
                        {(tela.cg?.lin || []).map((cl, i) => (
                          <path
                            key={i}
                            d={cl.d}
                            stroke={cl.c}
                            strokeWidth="3"
                            strokeDasharray={cl.tr}
                            vectorEffect="non-scaling-stroke"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ))}
                        <path d="M0 100V0H100" stroke="var(--tx)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
                      </svg>
                      {(tela.cg?.dots || []).map((dt, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            left: dt.l,
                            top: dt.t,
                            transform: 'translate(-50%, -50%)',
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            boxSizing: 'border-box',
                            border: '2px solid #14213d',
                            background: '#ffffff',
                            color: '#14213d',
                            fontSize: '14px',
                            fontWeight: '800',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {dt.n}
                        </span>
                      ))}
                      {(tela.cg?.tx || []).map((tx, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            left: tx.p,
                            bottom: 'calc(100% + 6px)',
                            transform: 'translateX(-50%)',
                            fontSize: '14px',
                            color: 'var(--tx2)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {tx.n}
                        </span>
                      ))}
                      {(tela.cg?.ty || []).map((ty, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            right: 'calc(100% + 8px)',
                            top: ty.p,
                            transform: 'translateY(-50%)',
                            fontSize: '14px',
                            color: 'var(--tx2)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {ty.n}
                        </span>
                      ))}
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
                    <p style={{ margin: '0 0 12px', fontSize: '16px', color: 'var(--tx2)' }}>Profundidade z (m), crescendo para baixo</p>
                    {tela.cg?.tem ? (
                      <ul
                        style={{ margin: '0', padding: '0', listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '6px 18px', fontSize: '15px' }}
                      >
                        <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span aria-hidden="true" style={{ width: '22px', borderTop: `3px solid ${tela.cor}` }} />
                          {tela.metodo}
                        </li>
                        {tela.cg?.tem21 ? (
                          <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span aria-hidden="true" style={{ width: '22px', borderTop: '3px dashed var(--tx2)' }} />
                            Método 2:1
                          </li>
                        ) : null}
                      </ul>
                    ) : null}
                  </section>
                </div>
                {tela.pf?.tem ? (
                  <section
                    className="en"
                    style={{
                      minWidth: '0',
                      boxSizing: 'border-box',
                      background: 'var(--sf)',
                      border: '2px solid var(--ln)',
                      borderRadius: '22px',
                      padding: 'clamp(16px, 2vw, 24px)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '16px',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px 18px' }}>
                      <div>
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Somado ao peso do solo</h2>
                        <p style={{ margin: '3px 0 0', fontSize: '16px', color: 'var(--tx2)' }}>
                          A carga aplicada sobre um perfil de Tensões geostáticas
                        </p>
                      </div>
                      <div role="group" aria-label="Perfil do terreno" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {(tela.pf?.op || []).map((po, i) => (
                          <button
                            key={i}
                            type="button"
                            aria-pressed={po.on}
                            onClick={po.ir}
                            style={{
                              minHeight: '44px',
                              padding: '0 16px',
                              border: `2px solid ${po.bd}`,
                              borderRadius: '22px',
                              background: po.bg,
                              color: po.fg,
                              fontSize: '16px',
                              fontWeight: '600',
                            }}
                          >
                            {po.n}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {(tela.pf?.l || []).map((pb, i) => (
                        <div key={i} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 16px' }}>
                          <span style={{ flex: '0 0 190px', fontSize: '17px', fontWeight: '600' }}>{pb.n}</span>
                          <span
                            aria-hidden="true"
                            style={{
                              flex: '1 1 260px',
                              height: '30px',
                              display: 'flex',
                              borderRadius: '8px',
                              background: 'var(--sf2)',
                              overflow: 'hidden',
                            }}
                          >
                            <span style={{ width: pb.a, background: '#b98a5c' }} />
                            <span style={{ width: pb.b, background: tela.cor }} />
                          </span>
                          <span style={{ flex: '0 0 auto', minWidth: '100px', fontSize: '17px', fontVariantNumeric: 'tabular-nums' }}>
                            {pb.t} <strong>{pb.r}</strong>
                          </span>
                        </div>
                      ))}
                    </div>
                    <ul
                      style={{ margin: '0', padding: '0', listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '6px 20px', fontSize: '16px' }}
                    >
                      <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span aria-hidden="true" style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#b98a5c' }} />
                        Tensão efetiva do solo, σ′v
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span aria-hidden="true" style={{ width: '16px', height: '16px', borderRadius: '4px', background: tela.cor }} />
                        Acréscimo da carga, Δσz
                      </li>
                    </ul>
                    <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.45', color: 'var(--tx2)' }}>{tela.pf?.obs}</p>
                  </section>
                ) : null}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                </div>
              </div>
        </main>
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
                    <p style={{ margin: '5px 0 0' }}>
                      São casos para estudar, um de cada tipo de carga. O exemplo escolhido substitui a carga e os pontos da tela.
                    </p>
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
                <div className={'exg ' + exemplosCols((tela.exemplos || []).length)}>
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
                      placeholder="Nome, como Sapata do pilar P3"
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
      </>
    );
  }
}

export const Acrescimo = comRascunho(AcrescimoBase, { ferr: 'acrescimo', chaves: ['t','c','P','abaco'], inicio });
