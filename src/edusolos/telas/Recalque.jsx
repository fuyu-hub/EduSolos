import { Component, Fragment } from 'react';
import { BarraLateral } from '../componentes/BarraLateral.jsx';
import { ListaSalvos } from '../componentes/ListaSalvos.jsx';
import { comRascunho } from '../logica/comRascunho.js';
import { baixarFigura } from '../componentes/baixarFigura.js';
import { CAM, CASO, EXR, VAZR, camadas, caminho, cm, inicio, lg, noTempo, tTxt, tempoEm, terreno } from '../logica/recalque.js';
import { BORDA, CINZA, ERRO, RED, casca, copia, fm, num, tem } from '../logica/comum.js';
import { PERFIS, fx } from '../logica/carga.js';
import { ROTAS } from '../rotas.js';
import '../estilo/ferramentas.css';

class RecalqueBase extends Component {
  state = {};
  renderVals() {
    const s = { ...(this._i = this._i || inicio(this.props || {})), ...this.state },
      set = (o) => this.setState(o),
      tema = casca(this, this.props || {}),
      esc = tema.escuro;
    const tra = s.modo === 'tra',
      R = camadas(s),
      sel = Math.min(s.sel, s.L.length - 1),
      l = s.L[sel],
      r = R[sel],
      ok = R.filter((q) => q.ok),
      S = ok.reduce((a, q) => a + q.s, 0),
      todas = ok.length === R.length && ok.length > 0,
      temT = ok.length > 0 && ok.every((q) => q.temT);
    const t90 = temT ? tempoEm(R, 0.9) : null,
      t99 = temT ? tempoEm(R, 0.98) : null,
      tmax = t99 || 1,
      t = tmax * (s.x / 100) ** 2,
      st = ok.reduce((a, q) => a + q.s * (q.temT ? q.U(t) : 0), 0);
    const setL = (k, v) => set({ L: s.L.map((q, i) => (i === sel || ((k === 'dr' || k === 'cv') && l.g && q.g === l.g) ? { ...q, [k]: v } : q)) });
    const c = (k, n, u, ph, h) => {
      const ruim = r.ruim[k];
      return {
        id: 'r-' + k,
        hid: 'rh-' + k,
        n,
        u,
        ph,
        v: l[k],
        ruim,
        im: 'decimal',
        pr: u ? (u.length > 3 ? '74px' : '48px') : '14px',
        h: ruim ? 'Use um número maior que zero.' : h,
        hc: ruim ? RED : CINZA,
        bd: ruim ? ERRO : BORDA,
        set: (e) => setL(k, e.target.value),
      };
    };
    const cvn = num(l.cv),
      pot = (v) => {
        const x = (v * 1e4) / 31557600,
          e = Math.floor(lg(x));
        return (
          fm(x / 10 ** e, 1) +
          ' × 10' +
          String(e)
            .replace('-', '⁻')
            .replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) +
          ' cm²/s'
        );
      };
    const c1 = [
      c('h', 'Espessura, H', 'm', 'Ex.: 6', 'Da camada de argila'),
      c('e0', 'Vazios iniciais, e₀', '', 'Ex.: 2,0', 'Antes da carga'),
      c('cc', 'Compressão, Cc', '', 'Ex.: 0,90', 'Inclinação da reta virgem'),
      c('cs', 'Recompressão, Cs', '', 'Ex.: 0,10', 'Só se for pré-adensada'),
      c('vm', 'Pré-adensamento, σ′vm', 'kPa', 'Ex.: 120', 'Vazio: normalmente adensada'),
      c('cv', 'Adensamento, cv', 'm²/ano', 'Ex.: 1,5', tem(cvn) && cvn > 0 ? 'Igual a ' + pot(cvn) : 'Para saber o tempo'),
    ];
    const c2 = tra
      ? []
      : [
          c('s0', 'σ′v0 no meio da camada', 'kPa', 'Ex.: 40', 'De Tensões geostáticas'),
          c('ds', 'Δσz no meio da camada', 'kPa', 'Ex.: 36', 'De Acréscimo de tensões'),
        ];
    const ztn = num(s.zt),
      ctopo = [
        {
          id: 'r-zt',
          hid: 'rh-zt',
          n: 'Topo da primeira argila',
          u: 'm',
          ph: 'Ex.: 4',
          v: s.zt,
          ruim: isNaN(ztn),
          im: 'decimal',
          pr: '48px',
          h: isNaN(ztn) ? 'Use um número, como 4,0.' : 'Profundidade a partir da superfície',
          hc: isNaN(ztn) ? RED : CINZA,
          bd: isNaN(ztn) ? ERRO : BORDA,
          set: (e) => set({ zt: e.target.value }),
        },
      ];
    const seg = (a, v, f) =>
      a.map(([k, n]) => ({
        n,
        on: v === k ? 'true' : 'false',
        bg: v === k ? 'var(--on)' : 'transparent',
        fg: v === k ? '#ffffff' : 'var(--tx)',
        ir: () => f(k),
      }));
    const ch = (a, v, f) =>
      a.map(([k, n]) => ({
        n,
        on: v === k ? 'true' : 'false',
        bd: v === k ? 'var(--pri)' : 'var(--ln)',
        bg: v === k ? 'var(--sf2)' : 'var(--sf)',
        ir: () => f(k),
      }));
    const abas = R.map((q, i) => ({
      n: q.nome,
      v: q.ok ? cm(q.s) + ' cm' : 'incompleta',
      on: i === sel ? 'true' : 'false',
      bd: i === sel ? 'var(--pri)' : 'var(--ln)',
      bg: i === sel ? 'var(--sf2)' : 'var(--sf)',
      ir: () => set({ sel: i }),
    }));
    const meia2 = (v) => fx(num(v) / 2),
      T = (n, v, u, d) => ({ n, v, u, bg: d ? '#ffc83d' : 'var(--tl)', fg: d ? '#14213d' : 'var(--tltx)' });
    const bnd = todas
      ? [
          T('Recalque total', cm(S), 'cm', true),
          T(temT ? 'Depois de ' + tTxt(t) : 'No tempo', temT ? cm(st) : '–', temT ? 'cm' : 'falta o cv'),
          T('Adensamento', temT ? fm((st / S) * 100, 0) : '–', temT ? '%' : 'falta o cv'),
          T('90% do recalque em', temT ? tTxt(t90).split(' ')[0] : '–', temT ? tTxt(t90).split(' ')[1] : 'falta o cv'),
        ]
      : [];
    const av = R.flatMap((q) => q.av),
      cg = caminho(r),
      gt = noTempo(R, tmax, t),
      ds = terreno(R, s, t, tra),
      linhas = R.map((q) => ({
        n: q.nome,
        s0: tem(q.s0) ? fm(q.s0, 1) : '–',
        ds: tem(q.ds) ? fm(q.ds, 1) : '–',
        sf: q.ok ? fm(q.sf, 1) : '–',
        c: q.ok ? CASO[q.caso] : 'Incompleta',
        s: q.ok ? cm(q.s) : '–',
      }));
    const carrega = (x) => {
      this.para();
      const b = copia(x);
      set({ modo: b.modo, pf: b.pf, cg: b.cg, zt: b.zt, L: b.L, sel: 0, x: 55, ex: false, limpando: false });
    };
    const toca = () => {
      if (this._tm) {
        this.para();
        set({ toca: false });
        return;
      }
      if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
        set({ x: 100 });
        return;
      }
      let x = s.x >= 99 ? 0 : s.x;
      set({ x, toca: true });
      this._tm = setInterval(() => {
        x = Math.min(100, x + 1.25);
        if (x >= 100) {
          this.para();
          this.setState({ x, toca: false });
        } else this.setState({ x });
      }, 60);
    };
    return {
      ...tema,
      modos: seg(
        [
          ['dig', 'Digitar as tensões'],
          ['tra', 'Trazer do perfil e da carga'],
        ],
        s.modo,
        (k) => set({ modo: k, zt: k === 'tra' && s.zt === '' ? '4' : s.zt }),
      ),
      tra,
      dig: !tra,
      perfis: ch(
        PERFIS.map(([n], i) => [i, n]),
        s.pf,
        (k) => set({ pf: k }),
      ),
      cargas: ch(
        [
          ['ret', 'Sapata 6 × 8 m'],
          ['fai', 'Faixa de 3 m'],
          ['cir', 'Tanque'],
          ['pon', 'Pontual'],
        ],
        s.cg,
        (k) => set({ cg: k }),
      ),
      ctopo,
      abas,
      nome: l.n,
      setNome: (e) => setL('n', e.target.value),
      phN: 'Camada ' + (sel + 1),
      c1,
      c2,
      temC2: !tra,
      vindo: tra && tem(r.s0) && tem(r.ds),
      txtVindo:
        tra && tem(r.s0) && tem(r.ds)
          ? 'No meio da camada, a ' + fx(r.zm) + ' m: σ′v0 de ' + fm(r.s0, 1) + ' kPa e Δσz de ' + fm(r.ds, 1) + ' kPa sob o centro da carga.'
          : '',
      dren: seg(
        [
          ['2', 'Por cima e por baixo'],
          ['1', 'Só por um lado'],
        ],
        l.dr,
        (k) => setL('dr', k),
      ),
      mais: () => {
        const u = s.L[s.L.length - 1];
        set({ L: [...s.L, CAM({ cv: u.cv })], sel: s.L.length });
      },
      podeDiv: tra && tem(num(l.h)) && num(l.h) > 0,
      divide: () => {
        const nm = r.nome.replace(/, parte \d+$/, ''),
          m = { ...l, h: meia2(l.h), g: l.g || 'g' + Date.now() };
        const L = s.L.slice();
        L.splice(sel, 1, { ...m, n: nm + ', parte 1' }, { ...m, n: nm + ', parte 2' });
        let np = 0;
        set({ L: L.map((q) => (q.g === m.g && / parte \d+$/.test(q.n) ? { ...q, n: q.n.replace(/\d+$/, ++np) } : q)) });
      },
      podeTirar: s.L.length > 1,
      tira: () => set({ L: s.L.filter((_, i) => i !== sel), sel: Math.max(0, sel - 1) }),
      av,
      temAv: av.length > 0,
      ds,
      x: s.x,
      setX: (e) => {
        this.para();
        set({ x: Number(e.target.value), toca: false });
      },
      txtT: temT ? tTxt(t) : 'falta o cv',
      temT,
      btToca: s.toca ? 'Parar' : s.x >= 99 ? 'Ver de novo' : 'Ver recalcar',
      toca,
      legT: temT
        ? 'A água sai da argila, os vazios diminuem e o terreno desce. O movimento está exagerado.'
        : 'Informe o cv para ver o terreno descer com o tempo.',
      bnd,
      temB: bnd.length > 0,
      semB: !bnd.length,
      txtB: 'Complete os dados das camadas para calcular o recalque.',
      cg,
      gt,
      cor: esc ? '#b3a6ff' : '#5a46c9',
      alR: tra || R.length > 1 ? 'flex-start' : 'stretch',
      titC: 'Caminho da ' + (/^camada/i.test(r.nome) ? r.nome.toLowerCase() : 'camada ' + r.nome),
      caso: r && r.ok ? CASO[r.caso] : '',
      temCaso: !!(r && r.ok),
      linhas,
      temTab: R.length > 1,
      soma: todas ? cm(S) + ' cm' : '–',
      salvaG: baixarFigura,
      salvaT: baixarFigura,
      imprime: () => window.print(),
      limpando: s.limpando,
      normal: !s.limpando,
      txtLimpar: 'Apagar as camadas?',
      pedeLimpar: () => set({ limpando: true }),
      naoLimpa: () => set({ limpando: false }),
      limpa: () => carrega(VAZR),
      exAberto: s.ex,
      abreEx: () => set({ ex: true }),
      fechaEx: () => set({ ex: false }),
      exemplos: [...Object.values(EXR), ...s.meus].map((x) => ({ nome: x.nome, txt: x.txt, cor: x.cor, ir: () => carrega(x) })),
      nomeEx: s.nomeEx,
      setNomeEx: 0,
      setNomeX: (e) => set({ nomeEx: e.target.value }),
      semNome: !s.nomeEx.trim(),
      opNome: s.nomeEx.trim() ? 1 : 0.5,
      guardaEx: () =>
        s.nomeEx.trim() &&
        set({
          meus: [
            ...s.meus,
            copia({ nome: s.nomeEx.trim(), txt: 'Guardado por você.', cor: '#1d4fc4', modo: s.modo, pf: s.pf, cg: s.cg, zt: s.zt, L: s.L }),
          ],
          nomeEx: '',
        }),
    };
  }
  para() {
    if (this._tm) {
      clearInterval(this._tm);
      this._tm = null;
    }
  }
  componentWillUnmount() {
    this.para();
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
            <BarraLateral tela={tela} atual={ROTAS.recalque} />
            <main
              style={{ flex: '1 1 0', minWidth: '0', boxSizing: 'border-box', padding: 'clamp(16px, 2.2vw, 30px) clamp(14px, 2.2vw, 30px) 36px' }}
            >
              <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px 24px' }}>
                  <div style={{ minWidth: '0' }}>
                    <h1 style={{ margin: '0', fontSize: 'clamp(32px, 7vw, 42px)', lineHeight: '1.05', fontWeight: '800' }}>Recalque</h1>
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
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px 12px' }}>
                      <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Camadas de argila</h2>
                      <button
                        type="button"
                        className="cl"
                        onClick={tela.mais}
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
                        Adicionar camada
                      </button>
                    </div>
                    <div
                      role="group"
                      aria-label="De onde vêm as tensões"
                      style={{
                        alignSelf: 'flex-start',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '4px',
                        padding: '4px',
                        borderRadius: '24px',
                        background: 'var(--sf2)',
                      }}
                    >
                      {(tela.modos || []).map((m, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={m.ir}
                          aria-pressed={m.on}
                          style={{
                            minHeight: '44px',
                            padding: '0 16px',
                            border: '0',
                            borderRadius: '22px',
                            fontSize: '16px',
                            fontWeight: '600',
                            background: m.bg,
                            color: m.fg,
                          }}
                        >
                          {m.n}
                        </button>
                      ))}
                    </div>
                    {tela.tra ? (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '14px',
                          padding: '14px',
                          borderRadius: '16px',
                          background: 'var(--sf2)',
                        }}
                      >
                        <div>
                          <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: '600' }}>Perfil do terreno</h3>
                          <div role="group" aria-label="Perfil do terreno" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {(tela.perfis || []).map((k, i) => (
                              <button
                                key={i}
                                type="button"
                                aria-pressed={k.on}
                                onClick={k.ir}
                                style={{
                                  minHeight: '44px',
                                  padding: '0 14px',
                                  border: `2px solid ${k.bd}`,
                                  borderRadius: '22px',
                                  background: k.bg,
                                  color: 'var(--tx)',
                                  fontSize: '16px',
                                  fontWeight: '600',
                                }}
                              >
                                {k.n}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: '600' }}>Carga na superfície</h3>
                          <div role="group" aria-label="Carga na superfície" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {(tela.cargas || []).map((k, i) => (
                              <button
                                key={i}
                                type="button"
                                aria-pressed={k.on}
                                onClick={k.ir}
                                style={{
                                  minHeight: '44px',
                                  padding: '0 14px',
                                  border: `2px solid ${k.bd}`,
                                  borderRadius: '22px',
                                  background: k.bg,
                                  color: 'var(--tx)',
                                  fontSize: '16px',
                                  fontWeight: '600',
                                }}
                              >
                                {k.n}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div style={{ maxWidth: '300px' }}>
                          {(tela.ctopo || []).map((c, i) => (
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
                    ) : null}
                    <div role="group" aria-label="Escolher a camada" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {(tela.abas || []).map((k, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-pressed={k.on}
                          onClick={k.ir}
                          style={{
                            minHeight: '54px',
                            padding: '6px 16px',
                            border: `2px solid ${k.bd}`,
                            borderRadius: '16px',
                            background: k.bg,
                            color: 'var(--tx)',
                            textAlign: 'left',
                            lineHeight: '1.25',
                          }}
                        >
                          <strong style={{ display: 'block', fontSize: '17px', fontWeight: '700' }}>{k.n}</strong>
                          <span style={{ fontSize: '15px', color: 'var(--tx2)', fontVariantNumeric: 'tabular-nums' }}>{k.v}</span>
                        </button>
                      ))}
                    </div>
                    <div>
                      <label htmlFor="r-n" style={{ display: 'block', fontSize: '16px', fontWeight: '600', marginBottom: '5px' }}>
                        Nome da camada
                      </label>
                      <input
                        id="r-n"
                        autoComplete="off"
                        value={tela.nome}
                        placeholder={tela.phN}
                        onChange={tela.setNome}
                        style={{
                          boxSizing: 'border-box',
                          width: '100%',
                          minHeight: '48px',
                          padding: '0 14px',
                          border: '2px solid var(--bd)',
                          borderRadius: '12px',
                          background: 'var(--sf)',
                          color: 'var(--tx)',
                          fontSize: '18px',
                          fontWeight: '600',
                        }}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 28%), 1fr))', gap: '14px 12px' }}>
                      {(tela.c1 || []).map((c, i) => (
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
                    {tela.temC2 ? (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '14px 12px' }}>
                        {(tela.c2 || []).map((c, i) => (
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
                    ) : null}
                    {tela.vindo ? (
                      <p
                        style={{
                          margin: '0',
                          padding: '11px 14px',
                          borderRadius: '12px',
                          background: 'var(--sf2)',
                          fontSize: '16px',
                          lineHeight: '1.4',
                        }}
                      >
                        {tela.txtVindo}
                      </p>
                    ) : null}
                    <div>
                      <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: '600' }}>Por onde a água sai</h3>
                      <div
                        role="group"
                        aria-label="Por onde a água sai"
                        style={{
                          alignSelf: 'flex-start',
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '4px',
                          padding: '4px',
                          borderRadius: '24px',
                          background: 'var(--sf2)',
                        }}
                      >
                        {(tela.dren || []).map((m, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={m.ir}
                            aria-pressed={m.on}
                            style={{
                              minHeight: '44px',
                              padding: '0 16px',
                              border: '0',
                              borderRadius: '22px',
                              fontSize: '16px',
                              fontWeight: '600',
                              background: m.bg,
                              color: m.fg,
                            }}
                          >
                            {m.n}
                          </button>
                        ))}
                      </div>
                    </div>
                    {tela.temAv ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {(tela.av || []).map((t, i) => (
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
                            {t}
                          </p>
                        ))}
                      </div>
                    ) : null}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {tela.podeDiv ? (
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.divide}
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
                          Dividir em duas
                        </button>
                      ) : null}
                      {tela.podeTirar ? (
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.tira}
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
                          Remover camada
                        </button>
                      ) : null}
                    </div>
                  </section>
                  <section
                    className="gc"
                    style={{
                      minWidth: '0',
                      boxSizing: 'border-box',
                      borderRadius: '22px',
                      background: 'var(--yp)',
                      color: 'var(--yptx)',
                      padding: 'clamp(16px, 2vw, 24px)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px',
                      flex: '1 1 440px',
                      alignSelf: tela.alR,
                      position: 'sticky',
                      top: '16px',
                    }}
                  >
                    <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700', color: 'var(--ypt)' }}>O terreno no tempo</h2>
                    <div
                      className="gx pf"
                      role="img"
                      aria-label={tela.ds?.alt}
                      style={{
                        position: 'relative',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        background: '#dff0fc',
                        boxShadow: '0 0 0 2px #14213d',
                        color: '#14213d',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          left: '0',
                          right: '0',
                          top: tela.ds?.sup,
                          bottom: '0',
                          background: '#ecd39c',
                          borderTop: '3px solid #14213d',
                        }}
                      />
                      <span style={{ position: 'absolute', left: '12px', top: tela.ds?.sup, marginTop: '12px', fontSize: '15px', fontWeight: '600' }}>
                        Areia
                      </span>
                      {(tela.ds?.cam || []).map((m, i) => (
                        <Fragment key={i}>
                          <span
                            style={{
                              position: 'absolute',
                              left: '0',
                              right: '0',
                              top: m.y,
                              height: m.h,
                              boxSizing: 'border-box',
                              background: '#c9b8ec',
                              borderTop: '2px solid #14213d',
                              borderBottom: '2px solid #14213d',
                            }}
                          >
                            <span style={{ position: 'absolute', inset: '0', background: '#2f8fd8', opacity: m.ag }} />
                            <span
                              style={{
                                position: 'absolute',
                                left: '10px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                padding: '2px 8px',
                                borderRadius: '8px',
                                background: '#ffffffd9',
                                fontSize: '16px',
                                fontWeight: '700',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {m.n}
                              {', '}
                              {m.d}
                            </span>
                          </span>
                          {m.cima ? (
                            <span
                              aria-hidden="true"
                              style={{
                                position: 'absolute',
                                left: '0',
                                right: '0',
                                top: m.yc,
                                display: 'flex',
                                justifyContent: 'space-evenly',
                                opacity: m.op,
                                pointerEvents: 'none',
                              }}
                            >
                              <svg width="14" height="20" viewBox="0 0 14 20">
                                <path
                                  d="M7 19V2M2 7L7 2L12 7"
                                  stroke="#2f8fd8"
                                  strokeWidth="2.6"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <svg width="14" height="20" viewBox="0 0 14 20">
                                <path
                                  d="M7 19V2M2 7L7 2L12 7"
                                  stroke="#2f8fd8"
                                  strokeWidth="2.6"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <svg width="14" height="20" viewBox="0 0 14 20">
                                <path
                                  d="M7 19V2M2 7L7 2L12 7"
                                  stroke="#2f8fd8"
                                  strokeWidth="2.6"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <svg width="14" height="20" viewBox="0 0 14 20">
                                <path
                                  d="M7 19V2M2 7L7 2L12 7"
                                  stroke="#2f8fd8"
                                  strokeWidth="2.6"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <svg width="14" height="20" viewBox="0 0 14 20">
                                <path
                                  d="M7 19V2M2 7L7 2L12 7"
                                  stroke="#2f8fd8"
                                  strokeWidth="2.6"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </span>
                          ) : null}
                          {m.baixo ? (
                            <span
                              aria-hidden="true"
                              style={{
                                position: 'absolute',
                                left: '0',
                                right: '0',
                                top: m.yb,
                                display: 'flex',
                                justifyContent: 'space-evenly',
                                opacity: m.op,
                                pointerEvents: 'none',
                              }}
                            >
                              <svg width="14" height="20" viewBox="0 0 14 20">
                                <path
                                  d="M7 1V18M2 13L7 18L12 13"
                                  stroke="#2f8fd8"
                                  strokeWidth="2.6"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <svg width="14" height="20" viewBox="0 0 14 20">
                                <path
                                  d="M7 1V18M2 13L7 18L12 13"
                                  stroke="#2f8fd8"
                                  strokeWidth="2.6"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <svg width="14" height="20" viewBox="0 0 14 20">
                                <path
                                  d="M7 1V18M2 13L7 18L12 13"
                                  stroke="#2f8fd8"
                                  strokeWidth="2.6"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <svg width="14" height="20" viewBox="0 0 14 20">
                                <path
                                  d="M7 1V18M2 13L7 18L12 13"
                                  stroke="#2f8fd8"
                                  strokeWidth="2.6"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <svg width="14" height="20" viewBox="0 0 14 20">
                                <path
                                  d="M7 1V18M2 13L7 18L12 13"
                                  stroke="#2f8fd8"
                                  strokeWidth="2.6"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </span>
                          ) : null}
                        </Fragment>
                      ))}
                      <span
                        style={{
                          position: 'absolute',
                          left: '0',
                          right: '0',
                          bottom: '0',
                          height: tela.ds?.base,
                          boxSizing: 'border-box',
                          padding: '10px 12px',
                          fontSize: '15px',
                          fontWeight: '600',
                        }}
                      >
                        {tela.ds?.rocha ? (
                          <span
                            aria-hidden="true"
                            style={{
                              position: 'absolute',
                              inset: '0',
                              background: 'repeating-linear-gradient(-45deg, #8f97a8 0 10px, #a7aebc 10px 20px)',
                            }}
                          />
                        ) : null}
                        <span style={{ position: 'relative' }}>{tela.ds?.baseN}</span>
                      </span>
                      {tela.ds?.aterro ? (
                        <svg
                          width="72%"
                          height="52"
                          viewBox="0 0 300 52"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                          style={{ position: 'absolute', left: '14%', top: tela.ds?.yE, transform: 'translateY(-100%)' }}
                        >
                          <path d="M2 51L46 3H254L298 51Z" fill="#b98a5c" stroke="#14213d" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                        </svg>
                      ) : null}
                      {tela.ds?.sapata ? (
                        <svg
                          width="170"
                          height="92"
                          viewBox="0 0 170 92"
                          aria-hidden="true"
                          style={{ position: 'absolute', left: '50%', top: tela.ds?.yE, transform: 'translate(-50%, -100%)' }}
                        >
                          <path d="M62 2H108V62H62Z" fill="#31457a" stroke="#14213d" strokeWidth="3" />
                          <path d="M4 90V70L62 60H108L166 70V90Z" fill="#1d4fc4" stroke="#14213d" strokeWidth="3" strokeLinejoin="round" />
                        </svg>
                      ) : null}
                      <span
                        aria-hidden="true"
                        style={{ position: 'absolute', left: '0', right: '0', top: tela.ds?.topo, borderTop: '2px dashed #14213d' }}
                      />
                      {tela.ds?.temD ? (
                        <span
                          aria-hidden="true"
                          style={{ position: 'absolute', right: '26px', top: tela.ds?.topo, height: tela.ds?.dy, borderLeft: '3px solid #c9421a' }}
                        />
                      ) : null}
                      <span
                        style={{
                          position: 'absolute',
                          right: '10px',
                          top: tela.ds?.topo,
                          transform: 'translateY(calc(-100% - 6px))',
                          padding: '3px 10px 4px',
                          borderRadius: '9px',
                          background: '#c9421a',
                          color: '#ffffff',
                          fontSize: '17px',
                          fontWeight: '700',
                          whiteSpace: 'nowrap',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {tela.ds?.st}
                      </span>
                    </div>
                    <div>
                      <label
                        htmlFor="r-x"
                        style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '18px', fontWeight: '600' }}
                      >
                        <span>Tempo depois da carga</span>
                        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{tela.txtT}</span>
                      </label>
                      <input
                        id="r-x"
                        type="range"
                        min="0"
                        max="100"
                        step="0.5"
                        value={tela.x}
                        onChange={tela.setX}
                        style={{ width: '100%', minHeight: '44px', margin: '0', accentColor: 'var(--ypt)' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 14px' }}>
                      {tela.temT ? (
                        <button
                          type="button"
                          onClick={tela.toca}
                          style={{
                            minHeight: '44px',
                            padding: '0 18px',
                            border: '0',
                            borderRadius: '22px',
                            fontSize: '16px',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                            background: '#14213d',
                            color: '#ffffff',
                          }}
                        >
                          {tela.btToca}
                        </button>
                      ) : null}
                      <p style={{ margin: '0', flex: '1 1 220px', fontSize: '16px', lineHeight: '1.4' }}>{tela.legT}</p>
                    </div>
                  </section>
                </div>
                <section
                  className="bz en2"
                  aria-label="Resultado"
                  aria-live="polite"
                  style={{ borderRadius: '28px', background: 'var(--bz)', color: '#ffffff', padding: 'clamp(16px, 1.8vw, 22px)' }}
                >
                  {tela.temB ? (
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
                  ) : null}
                  {tela.semB ? <p style={{ margin: '0', padding: '8px 4px', fontSize: '18px', lineHeight: '1.35' }}>{tela.txtB}</p> : null}
                </section>
                {tela.temTab ? (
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
                      gap: '12px',
                    }}
                  >
                    <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Recalque por camada</h2>
                    <table className="tb tc" style={{ width: '100%' }}>
                      <thead>
                        <tr>
                          <th
                            scope="col"
                            style={{
                              padding: '0 6px 8px',
                              fontSize: '15px',
                              lineHeight: '1.2',
                              fontWeight: '600',
                              color: 'var(--tx2)',
                              verticalAlign: 'bottom',
                              textAlign: 'left',
                            }}
                          >
                            Camada
                          </th>
                          <th
                            scope="col"
                            style={{
                              padding: '0 6px 8px',
                              fontSize: '15px',
                              lineHeight: '1.2',
                              fontWeight: '600',
                              color: 'var(--tx2)',
                              verticalAlign: 'bottom',
                              textAlign: 'right',
                            }}
                          >
                            σ′v0 (kPa)
                          </th>
                          <th
                            scope="col"
                            style={{
                              padding: '0 6px 8px',
                              fontSize: '15px',
                              lineHeight: '1.2',
                              fontWeight: '600',
                              color: 'var(--tx2)',
                              verticalAlign: 'bottom',
                              textAlign: 'right',
                            }}
                          >
                            Δσz (kPa)
                          </th>
                          <th
                            scope="col"
                            style={{
                              padding: '0 6px 8px',
                              fontSize: '15px',
                              lineHeight: '1.2',
                              fontWeight: '600',
                              color: 'var(--tx2)',
                              verticalAlign: 'bottom',
                              textAlign: 'right',
                            }}
                          >
                            σ′v final (kPa)
                          </th>
                          <th
                            scope="col"
                            style={{
                              padding: '0 6px 8px',
                              fontSize: '15px',
                              lineHeight: '1.2',
                              fontWeight: '600',
                              color: 'var(--tx2)',
                              verticalAlign: 'bottom',
                              textAlign: 'left',
                            }}
                          >
                            Situação
                          </th>
                          <th
                            scope="col"
                            style={{
                              padding: '0 6px 8px',
                              fontSize: '15px',
                              lineHeight: '1.2',
                              fontWeight: '600',
                              color: 'var(--tx2)',
                              verticalAlign: 'bottom',
                              textAlign: 'right',
                            }}
                          >
                            Recalque (cm)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {(tela.linhas || []).map((r, i) => (
                          <tr key={i}>
                            <td
                              className="s6 o1"
                              style={{
                                padding: '11px 6px',
                                borderTop: '1px solid var(--ln)',
                                textAlign: 'left',
                                fontSize: '17px',
                                fontWeight: '600',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {r.n}
                            </td>
                            <td
                              className="s2 o3"
                              data-l="σ′v0 (kPa)"
                              style={{
                                padding: '11px 6px',
                                borderTop: '1px solid var(--ln)',
                                textAlign: 'right',
                                fontSize: '17px',
                                fontWeight: '400',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {r.s0}
                            </td>
                            <td
                              className="s2 o4"
                              data-l="Δσz (kPa)"
                              style={{
                                padding: '11px 6px',
                                borderTop: '1px solid var(--ln)',
                                textAlign: 'right',
                                fontSize: '17px',
                                fontWeight: '400',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {r.ds}
                            </td>
                            <td
                              className="s2 o5"
                              data-l="Final (kPa)"
                              style={{
                                padding: '11px 6px',
                                borderTop: '1px solid var(--ln)',
                                textAlign: 'right',
                                fontSize: '17px',
                                fontWeight: '400',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {r.sf}
                            </td>
                            <td
                              className="s6 o2"
                              style={{
                                padding: '11px 6px 11px 24px',
                                borderTop: '1px solid var(--ln)',
                                textAlign: 'left',
                                fontSize: '17px',
                                fontWeight: '400',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {r.c}
                            </td>
                            <td
                              className="s6 in o6"
                              data-l="Recalque (cm)"
                              style={{
                                padding: '11px 6px',
                                borderTop: '1px solid var(--ln)',
                                textAlign: 'right',
                                fontSize: '17px',
                                fontWeight: '700',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {r.s}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p style={{ margin: '0', textAlign: 'right', fontSize: '17px' }}>
                      {'Total '}
                      <strong style={{ fontSize: '20px' }}>{tela.soma}</strong>
                    </p>
                  </section>
                ) : null}
                <div className="en" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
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
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '8px 12px',
                        marginBottom: '14px',
                      }}
                    >
                      <div>
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>{tela.titC}</h2>
                        {tela.temCaso ? (
                          <p style={{ margin: '3px 0 0', fontSize: '16px', lineHeight: '1.4', color: 'var(--tx2)' }}>{tela.caso}</p>
                        ) : null}
                      </div>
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
                    <p style={{ margin: '0 0 12px', fontSize: '16px', color: 'var(--tx2)' }}>Índice de vazios, e</p>
                    <div
                      className={`gx ${tela.cg?.vz}`}
                      role="img"
                      aria-label={tela.cg?.alt}
                      style={{ position: 'relative', flex: `1 1 ${tela.cg?.mh}`, minHeight: tela.cg?.mh, margin: '0 14px 30px 46px' }}
                    >
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}
                      >
                        <path
                          d={tela.cg?.grade}
                          stroke="var(--gd)"
                          strokeWidth="1"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d={tela.cg?.rec}
                          stroke="var(--tx2)"
                          strokeWidth="2"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="3 6"
                        />
                        <path
                          d={tela.cg?.virg}
                          stroke="var(--tx2)"
                          strokeWidth="2"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="3 6"
                        />
                        <path
                          d={tela.cg?.vm}
                          stroke="var(--er)"
                          strokeWidth="2"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="7 6"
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
                          d={tela.cg?.lin}
                          stroke={tela.cor}
                          strokeWidth="4"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path d="M0 0V100H100" stroke="var(--tx)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
                      </svg>
                      {tela.cg?.temVm ? (
                        <span
                          style={{
                            position: 'absolute',
                            left: tela.cg?.vmx,
                            bottom: '8px',
                            marginLeft: '6px',
                            fontSize: '14px',
                            fontWeight: '600',
                            color: 'var(--wntx)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {tela.cg?.vmn}
                        </span>
                      ) : null}
                      {(tela.cg?.dots || []).map((d, i) => (
                        <Fragment key={i}>
                          <span
                            style={{
                              position: 'absolute',
                              left: d.l,
                              top: d.t,
                              transform: 'translate(-50%, -50%)',
                              width: '16px',
                              height: '16px',
                              boxSizing: 'border-box',
                              border: '3px solid #14213d',
                              borderRadius: '50%',
                              background: d.bg,
                            }}
                          />
                          <span
                            style={{
                              position: 'absolute',
                              left: d.l,
                              top: d.t,
                              transform: 'translate(12px, -110%)',
                              padding: '1px 7px',
                              borderRadius: '7px',
                              background: 'var(--sf2)',
                              fontSize: '14px',
                              fontWeight: '600',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {d.n}
                          </span>
                        </Fragment>
                      ))}
                      {(tela.cg?.tx || []).map((t, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            left: t.p,
                            top: 'calc(100% + 6px)',
                            transform: 'translateX(-50%)',
                            fontSize: '14px',
                            color: 'var(--tx2)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {t.n}
                        </span>
                      ))}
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
                    <p style={{ margin: '0 0 4px', fontSize: '16px', color: 'var(--tx2)', textAlign: 'center' }}>
                      Tensão efetiva, σ′v (kPa, escala log)
                    </p>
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
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '8px 12px',
                        marginBottom: '14px',
                      }}
                    >
                      <div>
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Recalque no tempo</h2>
                        <p style={{ margin: '3px 0 0', fontSize: '16px', lineHeight: '1.4', color: 'var(--tx2)' }}>
                          Adensamento primário, teoria de Terzaghi
                        </p>
                      </div>
                      {tela.gt?.tem ? (
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.salvaT}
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
                    <p style={{ margin: '0 0 30px', fontSize: '16px', color: 'var(--tx2)', textAlign: 'center' }}>{tela.gt?.un}</p>
                    <div
                      className={`gx ${tela.gt?.vz}`}
                      role="img"
                      aria-label={tela.gt?.alt}
                      style={{ position: 'relative', flex: `1 1 ${tela.gt?.mh}`, minHeight: tela.gt?.mh, margin: '0 14px 16px 46px' }}
                    >
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}
                      >
                        <path
                          d={tela.gt?.grade}
                          stroke="var(--gd)"
                          strokeWidth="1"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d={tela.gt?.fim}
                          stroke="var(--er)"
                          strokeWidth="2"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="7 6"
                        />
                        <path
                          d={tela.gt?.sel}
                          stroke="var(--tx2)"
                          strokeWidth="2"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="3 6"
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
                          d={tela.gt?.lin}
                          stroke={tela.cor}
                          strokeWidth="4"
                          vectorEffect="non-scaling-stroke"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path d="M0 100V0H100" stroke="var(--tx)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
                      </svg>
                      {tela.gt?.tem ? (
                        <>
                          <span
                            style={{
                              position: 'absolute',
                              left: '8px',
                              top: tela.gt?.fy,
                              transform: 'translateY(calc(-100% - 3px))',
                              fontSize: '14px',
                              fontWeight: '600',
                              color: 'var(--wntx)',
                            }}
                          >
                            Recalque total
                          </span>
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.gt?.px,
                              top: tela.gt?.py,
                              transform: 'translate(-50%, -50%)',
                              width: '18px',
                              height: '18px',
                              boxSizing: 'border-box',
                              border: '3px solid #14213d',
                              borderRadius: '50%',
                              background: '#ffc83d',
                            }}
                          />
                        </>
                      ) : null}
                      {(tela.gt?.tx || []).map((t, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            left: t.p,
                            bottom: 'calc(100% + 6px)',
                            transform: 'translateX(-50%)',
                            fontSize: '14px',
                            color: 'var(--tx2)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {t.n}
                        </span>
                      ))}
                      {(tela.gt?.ty || []).map((t, i) => (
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
                      {tela.gt?.vazio ? (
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
                          {tela.gt?.falta}
                        </span>
                      ) : null}
                    </div>
                    <p style={{ margin: '0', fontSize: '16px', color: 'var(--tx2)' }}>Recalque (cm), crescendo para baixo</p>
                  </section>
                </div>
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
                    <p style={{ margin: '5px 0 0' }}>São casos para estudar. O exemplo escolhido substitui as camadas da tela.</p>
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
                      placeholder="Nome, como Aterro do acesso"
                      onChange={tela.setNomeX}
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

export const Recalque = comRascunho(RecalqueBase, { ferr: 'recalque', chaves: ['modo','pf','cg','zt','L'], inicio });
