import { Component, Fragment } from 'react';
import { BarraLateral } from '../componentes/BarraLateral.jsx';
import { ListaSalvos } from '../componentes/ListaSalvos.jsx';
import { comRascunho } from '../logica/comRascunho.js';
import { baixarFigura } from '../componentes/baixarFigura.js';
import { CAMADA, EX, IMP, SERIES, TIPO, TIPOS, VAZIO, desenho, grafico, inicio, perfil, tensoes } from '../logica/tensoes.js';
import { BORDA, CINZA, ERRO, RED, casca, copia, f1, f2, num, tem } from '../logica/comum.js';
import { ROTAS } from '../rotas.js';
import '../estilo/ferramentas.css';

class TensoesBase extends Component {
  state = {};
  renderVals() {
    const s = { ...(this._i = this._i || inicio(this.props || {})), ...this.state },
      set = (o) => this.setState(o);
    const P = perfil(s.L, s.a),
      T = tensoes(P),
      A = s.a;
    // água e sobrecarga
    const ca = (k, n, u, h, ph, ruim) => ({
      id: 't-' + k,
      hid: 'th-' + k,
      n,
      u,
      ph,
      v: A[k],
      ruim,
      im: 'decimal',
      pr: u ? '64px' : '14px',
      h: ruim ? 'Use um número, como 2,5.' : h,
      hc: ruim ? RED : CINZA,
      bd: ruim ? ERRO : BORDA,
      set: (e) => set({ a: { ...A, [k]: e.target.value } }),
    });
    const camposA = [
      ca('na', "Nível d'água", 'm', 'Profundidade a partir da superfície', 'Sem água', P.ar.ruim.na),
      ca('hc', 'Franja capilar', 'm', 'Altura saturada acima do NA', '0', P.ar.ruim.hc),
      ca('gw', 'Peso específico da água, γw', 'kN/m³', 'Costuma ser 10', '10', P.ar.ruim.gw),
      ca('q0', 'Sobrecarga na superfície', 'kPa', 'Carga espalhada no terreno', '0', P.ar.ruim.q0),
      ca('dz', 'Pontos a cada', 'm', 'Vazio: só nas mudanças do perfil', 'Opcional', P.ar.ruim.dz),
    ];
    // lista de camadas
    const n = s.L.length,
      form = s.form;
    const abre = (i) => set({ form: { modo: 'editar', i, d: copia(s.L[i]) } });
    const move = (i, j) => {
      const L = s.L.slice();
      [L[i], L[j]] = [L[j], L[i]];
      set({ L, form: null });
    };
    const lista = s.L.map((l, i) => {
      const c = P.cam.find((x) => x.i === i),
        t = TIPO[l.tipo] || TIPO.ar,
        nome = l.nome.trim() || 'Camada ' + (i + 1);
      const partes = [num(l.h) > 0 ? f1(num(l.h)) + ' m' : 'sem espessura', num(l.gs) > 0 ? 'γsat ' + f1(num(l.gs)) : 'sem γsat'];
      if (num(l.gn) > 0) partes.push('γnat ' + f1(num(l.gn)));
      if (num(l.k0) > 0) partes.push('K0 ' + f2(num(l.k0)));
      if (c && c.conf && c.pz !== null) partes.push('piezométrico ' + f1(c.pz) + ' m');
      return {
        nome,
        tipo: t.n + (l.imp ? ', impermeável' : ''),
        d: partes.join(' · '),
        z: c ? 'De ' + f1(c.z0) + ' a ' + f1(c.z1) + ' m' : 'Fora do perfil até completar',
        bg: (l.imp ? IMP : '') + t.p + ', ' + t.c,
        ok: !!c,
        ruim: !c,
        sel: form && form.modo === 'editar' && form.i === i ? '2px solid var(--pri)' : '2px solid var(--ln)',
        ed: () => abre(i),
        edN: 'Editar ' + nome,
        sobe: () => i > 0 && move(i, i - 1),
        desce: () => i < n - 1 && move(i, i + 1),
        sobeN: 'Subir ' + nome,
        desceN: 'Descer ' + nome,
        naoS: i === 0,
        naoD: i === n - 1,
        opS: i > 0 ? 1 : 0.35,
        opD: i < n - 1 ? 1 : 0.35,
        tira: () => set({ L: s.L.filter((_, j) => j !== i), form: null }),
        tiraN: 'Remover ' + nome,
      };
    });
    // formulário da camada
    let F = null;
    if (form) {
      const d = form.d,
        setD = (k, v) => set({ form: { ...form, d: { ...d, [k]: v } } });
      const h = num(d.h),
        gs = num(d.gs),
        gn = num(d.gn),
        k0 = num(d.k0),
        pz = num(d.pz);
      const okH = tem(h) && h > 0,
        okG = tem(gs) && gs > 0;
      const cf = (k, nm, u, hint, ph, ruim, txt) => ({
        id: 'f-' + k,
        hid: 'fh-' + k,
        n: nm,
        u,
        ph,
        v: d[k],
        ruim,
        im: 'decimal',
        pr: u ? '64px' : '14px',
        h: ruim ? txt : hint,
        hc: ruim ? RED : CINZA,
        bd: ruim ? ERRO : BORDA,
        set: (e) => setD(k, e.target.value),
      });
      const acima = form.modo === 'nova' ? s.L[n - 1] : s.L[form.i - 1];
      const campos1 = [
        cf('h', 'Espessura', 'm', 'Obrigatória', 'Ex.: 4', d.h !== '' && !okH, 'Use um número maior que zero.'),
        cf('gs', 'Peso específico saturado, γsat', 'kN/m³', 'Obrigatório', 'Ex.: 19', d.gs !== '' && !okG, 'Use um número maior que zero.'),
        cf(
          'gn',
          'Peso específico natural, γnat',
          'kN/m³',
          'Acima da água. Vazio: usa o γsat',
          'Ex.: 17,5',
          d.gn !== '' && (isNaN(gn) || (okG && gn > gs)),
          isNaN(gn) ? 'Use só números.' : 'Ficou maior que o γsat.',
        ),
        cf(
          'k0',
          'Coeficiente de empuxo em repouso, K0',
          '',
          'Opcional, para as tensões horizontais',
          'Ex.: 0,5',
          d.k0 !== '' && (isNaN(k0) || k0 <= 0),
          'Use um número maior que zero.',
        ),
      ];
      const temPz = !!(acima && acima.imp && !d.imp);
      const campos2 = temPz
        ? [
            cf(
              'pz',
              'Nível piezométrico desta camada',
              'm',
              'Profundidade. Vazio: usa o NA do perfil',
              'Igual ao NA',
              d.pz !== '' && isNaN(pz),
              'Use só números.',
            ),
          ]
        : [];
      const pode = okH && okG && !(d.gn !== '' && isNaN(gn)) && !(d.k0 !== '' && isNaN(k0));
      const salva = () => {
        if (!pode) return;
        const L = s.L.slice();
        const novo = { ...d, pz: temPz ? d.pz : '' };
        if (form.modo === 'nova') L.push(novo);
        else L[form.i] = novo;
        set({ L, form: null });
      };
      F = {
        t: form.modo === 'nova' ? 'Nova camada' : 'Editar ' + (s.L[form.i].nome.trim() || 'camada ' + (form.i + 1)),
        nova: form.modo === 'nova',
        ed: form.modo === 'editar',
        nome: d.nome,
        setNomeC: (e) => setD('nome', e.target.value),
        tipos: TIPOS.map(([k, nm, c, p]) => ({
          n: nm,
          on: d.tipo === k ? 'true' : 'false',
          bd: d.tipo === k ? 'var(--pri)' : 'var(--ln)',
          bg: p + ', ' + c,
          ir: () => setD('tipo', k),
        })),
        campos1,
        campos2,
        temPz,
        imp: !!d.imp,
        impS: d.imp ? 'true' : 'false',
        kx: d.imp ? '24px' : '3px',
        kbg: d.imp ? 'var(--pri)' : 'var(--bd)',
        trocaImp: () => setD('imp', !d.imp),
        salva,
        trava: !pode,
        op: pode ? 1 : 0.5,
        txtSalva: form.modo === 'nova' ? 'Adicionar ao perfil' : 'Salvar camada',
        cancela: () => set({ form: null }),
        remove: () => form.modo === 'editar' && set({ L: s.L.filter((_, j) => j !== form.i), form: null }),
      };
    }
    // tabela
    const linhas = T.pts.map((p) => ({
      z: f2(p.z),
      r: p.rot,
      g: f2(p.g),
      sv: f2(p.sv),
      u: f2(p.u),
      ev: f2(p.ev),
      eh: p.eh !== null ? f2(p.eh) : '–',
      th: p.th !== null ? f2(p.th) : '–',
      uc: p.u < 0 ? 'var(--lk)' : 'var(--tx)',
      borda: p.ini ? '2px solid var(--tx2)' : '1px solid var(--ln)',
      temR: !!p.rot,
    }));
    // sonda
    const T5 = (n, v, u) => ({ n, v, u, d: '', temD: false, bg: 'var(--tl)', fg: 'var(--tltx)' });
    const zq = num(s.zs),
      temZ = tem(zq) && zq >= 0,
      zUsa = P.H > 0 ? (temZ ? Math.min(zq, P.H) : P.H) : 0;
    const q = P.cam.length ? T.em(zUsa) : null;
    const sonda = {
      tem: !!q,
      t: q
        ? 'A ' + f1(zUsa) + ' m, na camada ' + P.cam[q.k].nome + (temZ && zq > P.H ? ' (fim do perfil)' : '')
        : 'Adicione camadas ao perfil para calcular.',
      v: s.zs,
      ph: f1(P.H),
      set: (e) => set({ zs: e.target.value }),
      ruim: s.zs !== '' && !temZ,
      cls: q
        ? [
            T5('Total vertical, σv', f1(q.sv), 'kPa'),
            T5('Pressão neutra, u', f1(q.u), 'kPa'),
            T5('Efetiva vertical, σ′v', f1(q.ev), 'kPa'),
            T5('Efetiva horizontal, σ′h', q.eh !== null ? f1(q.eh) : '–', q.eh !== null ? 'kPa' : 'falta o K0'),
            T5('Total horizontal, σh', q.th !== null ? f1(q.th) : '–', q.th !== null ? 'kPa' : 'falta o K0'),
          ]
        : [],
    };
    sonda.clsTem = sonda.cls.length > 0;
    sonda.clsSem = false;
    const ver = s.ver,
      cg = grafico(P, T, ver);
    const chips = SERIES.map(([k, nm, c, d]) => ({
      n: nm,
      on: ver[k] ? 'true' : 'false',
      c,
      bd: ver[k] ? c : 'var(--ln)',
      bg: ver[k] ? 'var(--sf2)' : 'transparent',
      tr: d ? 'dashed' : 'solid',
      op: ver[k] ? 1 : 0.55,
      ir: () => set({ ver: { ...ver, [k]: !ver[k] } }),
    }));
    const carrega = (x) => {
      const b = copia(x);
      set({ L: b.L, a: b.a, form: null, ex: false, limpando: false, zs: '' });
    };
    return {
      ...casca(this, this.props || {}),
      camposA,
      lista,
      temL: n > 0,
      semL: n === 0,
      nL: n ? n + (n === 1 ? ' camada' : ' camadas') + (P.H > 0 ? ', ' + f1(P.H) + ' m' : '') : '',
      sondaVazio: '',
      nova: () => set({ form: { modo: 'nova', i: n, d: CAMADA() } }),
      temF: !!F,
      semF: !F,
      alP: F ? 'flex-start' : 'stretch',
      altP: 'auto',
      altG: 'auto',
      vzP: P.cam.length ? '' : 'vz',
      vzG: T.pts.length ? '' : 'vz',
      semT: !linhas.length,
      F: F || {
        t: '',
        nova: false,
        ed: false,
        nome: '',
        setNomeC: () => {},
        tipos: [],
        campos1: [],
        campos2: [],
        temPz: false,
        imp: false,
        impS: 'false',
        kx: '3px',
        kbg: 'var(--bd)',
        trocaImp: () => {},
        salva: () => {},
        trava: true,
        op: 0.5,
        txtSalva: '',
        cancela: () => {},
        remove: () => {},
      },
      ds: ((d) => ({ ...d, faixas: d.faixas.map((f) => ({ ...f, ir: () => abre(f.i) })) }))(desenho(P, form && form.modo === 'editar' ? form.i : -1)),
      temP: P.cam.length > 0,
      semP: P.cam.length === 0,
      avisoT: P.av.length > 0,
      txtT: P.av,
      linhas,
      temT: linhas.length > 0,
      sonda,
      cg,
      chips,
      salvaG: baixarFigura,
      salvaP: baixarFigura,
      imprime: () => window.print(),
      limpando: s.limpando,
      normal: !s.limpando,
      txtLimpar: 'Apagar todas as camadas?',
      pedeLimpar: () => set({ limpando: true }),
      naoLimpa: () => set({ limpando: false }),
      limpa: () => set({ ...copia(VAZIO), form: null, zs: '', limpando: false }),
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
        set({ meus: [...s.meus, copia({ nome: s.nomeEx.trim(), txt: 'Guardado por você.', cor: '#1d4fc4', L: s.L, a: s.a })], nomeEx: '' }),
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
            <BarraLateral tela={tela} atual={ROTAS.tensoes} />
            <main
              style={{ flex: '1 1 0', minWidth: '0', boxSizing: 'border-box', padding: 'clamp(16px, 2.2vw, 30px) clamp(14px, 2.2vw, 30px) 36px' }}
            >
              <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px 24px' }}>
                  <div style={{ minWidth: '0' }}>
                    <h1 style={{ margin: '0', fontSize: 'clamp(32px, 7vw, 42px)', lineHeight: '1.05', fontWeight: '800' }}>Tensões geostáticas</h1>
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
                      <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Camadas</h2>
                      <span style={{ fontSize: '16px', fontWeight: '600', color: 'var(--tx2)' }}>{tela.nL}</span>
                    </div>
                    {tela.temL ? (
                      <ol
                        aria-label="Camadas, de cima para baixo"
                        style={{ margin: '0', padding: '0', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}
                      >
                        {(tela.lista || []).map((l, i) => (
                          <li
                            key={i}
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              gap: '8px 12px',
                              padding: '8px 6px 8px 10px',
                              border: l.sel,
                              borderRadius: '16px',
                              background: 'var(--sf)',
                            }}
                          >
                            <span
                              aria-hidden="true"
                              style={{
                                flex: 'none',
                                width: '34px',
                                height: '34px',
                                borderRadius: '9px',
                                boxShadow: 'inset 0 0 0 2px #14213d',
                                background: l.bg,
                              }}
                            />
                            <span style={{ flex: '1 1 180px', minWidth: '0', lineHeight: '1.3' }}>
                              <strong style={{ display: 'block', fontSize: '17px', fontWeight: '700' }}>
                                {l.nome}{' '}
                                <span style={{ fontWeight: '400', color: 'var(--tx2)' }}>
                                  {'· '}
                                  {l.tipo}
                                </span>
                              </strong>
                              <span style={{ display: 'block', fontSize: '15px', fontVariantNumeric: 'tabular-nums' }}>{l.d}</span>
                              <span style={{ display: 'block', fontSize: '14px', color: 'var(--tx2)' }}>{l.z}</span>
                            </span>
                            <span style={{ flex: 'none', marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                              <button
                                type="button"
                                className="cl"
                                aria-label={l.sobeN}
                                disabled={l.naoS}
                                onClick={l.sobe}
                                style={{
                                  width: '44px',
                                  height: '44px',
                                  padding: '0',
                                  border: '0',
                                  borderRadius: '22px',
                                  background: 'transparent',
                                  color: 'var(--tx2)',
                                  flex: 'none',
                                  opacity: l.opS,
                                }}
                              >
                                <svg
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                  style={{ display: 'block', margin: '0 auto' }}
                                >
                                  <path d="M6 15l6-6 6 6" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                className="cl"
                                aria-label={l.desceN}
                                disabled={l.naoD}
                                onClick={l.desce}
                                style={{
                                  width: '44px',
                                  height: '44px',
                                  padding: '0',
                                  border: '0',
                                  borderRadius: '22px',
                                  background: 'transparent',
                                  color: 'var(--tx2)',
                                  flex: 'none',
                                  opacity: l.opD,
                                }}
                              >
                                <svg
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                  style={{ display: 'block', margin: '0 auto' }}
                                >
                                  <path d="M6 9l6 6 6-6" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                className="cl"
                                aria-label={l.edN}
                                onClick={l.ed}
                                style={{
                                  minHeight: '44px',
                                  border: '0',
                                  borderRadius: '22px',
                                  background: 'var(--sf2)',
                                  color: 'var(--tx)',
                                  fontSize: '16px',
                                  fontWeight: '600',
                                  whiteSpace: 'nowrap',
                                  padding: '0 14px',
                                }}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                className="cl"
                                aria-label={l.tiraN}
                                onClick={l.tira}
                                style={{
                                  width: '44px',
                                  height: '44px',
                                  padding: '0',
                                  border: '0',
                                  borderRadius: '22px',
                                  background: 'transparent',
                                  color: 'var(--tx2)',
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
                            </span>
                          </li>
                        ))}
                      </ol>
                    ) : null}
                    {tela.semF ? (
                      <div>
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.nova}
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
                    ) : null}
                    {tela.temF ? (
                      <div
                        role="group"
                        aria-labelledby="tituloF"
                        className="en"
                        style={{
                          borderRadius: '20px',
                          background: 'var(--sf2)',
                          padding: 'clamp(14px, 2vw, 20px)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '16px',
                        }}
                      >
                        <h3 id="tituloF" style={{ margin: '0', fontSize: '19px', fontWeight: '700' }}>
                          {tela.F?.t}
                        </h3>
                        <div>
                          <label htmlFor="f-nome" style={{ display: 'block', fontSize: '16px', fontWeight: '600', marginBottom: '5px' }}>
                            Nome da camada
                          </label>
                          <input
                            id="f-nome"
                            autoComplete="off"
                            value={tela.F?.nome}
                            placeholder="Ex.: Areia média"
                            onChange={tela.F?.setNomeC}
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
                        <div role="group" aria-labelledby="f-tipo">
                          <span id="f-tipo" style={{ display: 'block', fontSize: '16px', fontWeight: '600', marginBottom: '6px' }}>
                            Tipo de solo, para o desenho
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {(tela.F?.tipos || []).map((t, i) => (
                              <button
                                key={i}
                                type="button"
                                aria-pressed={t.on}
                                onClick={t.ir}
                                style={{
                                  minHeight: '44px',
                                  padding: '0 14px 0 8px',
                                  border: `2px solid ${t.bd}`,
                                  borderRadius: '22px',
                                  background: 'var(--sf)',
                                  color: 'var(--tx)',
                                  fontSize: '16px',
                                  fontWeight: '600',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  style={{
                                    width: '26px',
                                    height: '26px',
                                    borderRadius: '13px',
                                    boxShadow: 'inset 0 0 0 2px #14213d',
                                    background: t.bg,
                                  }}
                                />
                                {t.n}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(190px, 42%), 1fr))', gap: '14px 16px' }}>
                          {(tela.F?.campos1 || []).map((c, i) => (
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
                        <button
                          type="button"
                          role="switch"
                          aria-checked={tela.F?.impS}
                          onClick={tela.F?.trocaImp}
                          style={{
                            alignSelf: 'flex-start',
                            minHeight: '44px',
                            padding: '0',
                            border: '0',
                            background: 'transparent',
                            color: 'var(--tx)',
                            fontSize: '17px',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            textAlign: 'left',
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
                              background: tela.F?.kbg,
                              transition: 'background .2s',
                            }}
                          >
                            <span
                              style={{
                                position: 'absolute',
                                top: '3px',
                                left: tela.F?.kx,
                                width: '21px',
                                height: '21px',
                                borderRadius: '50%',
                                background: '#ffffff',
                                transition: 'left .2s',
                              }}
                            />
                          </span>
                          <span style={{ lineHeight: '1.3' }}>
                            Camada impermeável
                            <span style={{ display: 'block', fontSize: '14px', fontWeight: '400', color: 'var(--tx2)' }}>
                              Separa a água de cima da água de baixo
                            </span>
                          </span>
                        </button>
                        {tela.F?.temPz ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.4' }}>
                              Esta camada fica abaixo de uma camada impermeável, então a água dela pode ter outro nível.
                            </p>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(190px, 42%), 1fr))', gap: '14px 16px' }}>
                              {(tela.F?.campos2 || []).map((c, i) => (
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
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={tela.F?.salva}
                            disabled={tela.F?.trava}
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
                              opacity: tela.F?.op,
                            }}
                          >
                            {tela.F?.txtSalva}
                          </button>
                          <button
                            type="button"
                            className="cl"
                            onClick={tela.F?.cancela}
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
                          {tela.F?.ed ? (
                            <button
                              type="button"
                              onClick={tela.F?.remove}
                              style={{
                                minHeight: '44px',
                                padding: '0 18px',
                                border: '0',
                                borderRadius: '22px',
                                fontSize: '16px',
                                fontWeight: '600',
                                whiteSpace: 'nowrap',
                                marginLeft: 'auto',
                                background: 'transparent',
                                color: 'var(--wntx)',
                                boxShadow: 'inset 0 0 0 2px var(--wntx)',
                              }}
                            >
                              Remover camada
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                    {tela.avisoT ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {(tela.txtT || []).map((aviso, i) => (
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
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '2px solid var(--ln)', paddingTop: '16px' }}>
                      <h3 style={{ margin: '0', fontSize: '19px', fontWeight: '700' }}>Água e sobrecarga</h3>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(150px, 30%), 1fr))', gap: '14px 16px' }}>
                        {(tela.camposA || []).map((c, i) => (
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
                      gap: '16px',
                      alignSelf: tela.alP,
                      position: 'sticky',
                      top: '16px',
                      flex: '1 1 420px',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px 12px' }}>
                      <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700', color: 'var(--ypt)' }}>Perfil do solo</h2>
                      {tela.temP ? (
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.salvaP}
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
                          Baixar perfil
                        </button>
                      ) : null}
                    </div>
                    <div
                      className={`gx pf ${tela.vzP}`}
                      role="img"
                      aria-label={tela.ds?.alt}
                      style={{
                        position: 'relative',
                        flex: '1 1 auto',
                        minHeight: tela.altP,
                        margin: '4px 0 0 58px',
                        borderRadius: '4px',
                        background: '#fffdf8',
                        boxShadow: '0 0 0 2px #14213d',
                      }}
                    >
                      {(tela.ds?.faixas || []).map((f, i) => (
                        <button
                          key={i}
                          type="button"
                          className="fx"
                          aria-label={f.ed}
                          onClick={f.ir}
                          style={{
                            position: 'absolute',
                            left: '0',
                            right: '0',
                            top: f.y,
                            height: f.h,
                            boxSizing: 'border-box',
                            border: '0',
                            borderBottom: '2px solid #14213d',
                            background: f.bg,
                            outline: f.bd,
                            outlineOffset: '-4px',
                            padding: '0 12px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'flex-start',
                            gap: '3px',
                            color: '#14213d',
                            textAlign: 'left',
                            overflow: 'hidden',
                            transition: 'top .4s, height .4s',
                          }}
                        >
                          {f.mostra ? (
                            <>
                              <span
                                style={{
                                  padding: '2px 8px',
                                  borderRadius: '8px',
                                  background: '#fffdf8e8',
                                  fontSize: '17px',
                                  fontWeight: '700',
                                  lineHeight: '1.2',
                                }}
                              >
                                {f.nome}
                              </span>
                              <span
                                style={{
                                  padding: '1px 8px',
                                  borderRadius: '8px',
                                  background: '#fffdf8d9',
                                  fontSize: '14px',
                                  lineHeight: '1.3',
                                  fontVariantNumeric: 'tabular-nums',
                                }}
                              >
                                {f.d}
                              </span>
                            </>
                          ) : null}
                        </button>
                      ))}
                      {(tela.ds?.aguas || []).map((a, i) => (
                        <Fragment key={i}>
                          {a.temF ? (
                            <span
                              aria-hidden="true"
                              style={{
                                position: 'absolute',
                                left: '0',
                                right: '0',
                                top: a.fy,
                                height: a.fh,
                                background: 'repeating-linear-gradient(90deg, #2f8fd833 0 6px, #2f8fd81a 6px 12px)',
                                pointerEvents: 'none',
                              }}
                            />
                          ) : null}
                          <span
                            aria-hidden="true"
                            style={{ position: 'absolute', left: '-10px', right: '0', top: a.y, borderTop: a.st, pointerEvents: 'none' }}
                          />
                          <span
                            style={{
                              position: 'absolute',
                              right: '8px',
                              top: a.y,
                              transform: 'translateY(-50%)',
                              padding: '2px 9px 3px',
                              borderRadius: '9px',
                              background: a.bg,
                              color: '#ffffff',
                              fontSize: '14px',
                              fontWeight: '600',
                              whiteSpace: 'nowrap',
                              pointerEvents: 'none',
                            }}
                          >
                            {a.n}
                          </span>
                        </Fragment>
                      ))}
                      {(tela.ds?.cotas || []).map((z, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            right: 'calc(100% + 8px)',
                            top: z.y,
                            transform: 'translateY(-50%)',
                            fontSize: '14px',
                            color: 'var(--yptx)',
                            fontVariantNumeric: 'tabular-nums',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {z.n}
                        </span>
                      ))}
                      {tela.semP ? (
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
                          O desenho aparece aqui quando você adicionar a primeira camada.
                        </span>
                      ) : null}
                    </div>
                  </section>
                </div>
                <section
                  className="bz en2"
                  aria-label="Resultados"
                  aria-live="polite"
                  style={{
                    borderRadius: '28px',
                    background: 'var(--bz)',
                    color: '#ffffff',
                    padding: 'clamp(14px, 1.8vw, 22px)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px 18px' }}>
                    <h2 style={{ margin: '0', flex: '1 1 260px', minWidth: '0', fontSize: '22px', lineHeight: '1.2', fontWeight: '700' }}>
                      {tela.sonda?.t}
                    </h2>
                    {tela.sonda?.tem ? (
                      <div style={{ flex: '0 0 210px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <label htmlFor="t-z" style={{ fontSize: '16px', fontWeight: '600' }}>
                          Profundidade
                        </label>
                        <span style={{ position: 'relative', display: 'block', flex: '1' }}>
                          <input
                            id="t-z"
                            inputMode="decimal"
                            autoComplete="off"
                            value={tela.sonda?.v}
                            placeholder={tela.sonda?.ph}
                            aria-invalid={tela.sonda?.ruim}
                            onChange={tela.sonda?.set}
                            style={{
                              boxSizing: 'border-box',
                              width: '100%',
                              minHeight: '44px',
                              padding: '0 36px 0 12px',
                              border: '0',
                              borderRadius: '12px',
                              background: '#ffffff',
                              color: '#14213d',
                              fontSize: '18px',
                              fontWeight: '700',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          />
                          <span aria-hidden="true" style={{ position: 'absolute', right: '12px', top: '11px', fontSize: '16px', color: '#4a5468' }}>
                            m
                          </span>
                        </span>
                      </div>
                    ) : null}
                  </div>
                  {tela.sonda?.clsTem ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 16%), 1fr))', gap: '10px' }}>
                      {(tela.sonda?.cls || []).map((rt, i) => (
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
                  {tela.sonda?.clsSem ? (
                    <p style={{ margin: '0', padding: '10px 6px', fontSize: '18px', lineHeight: '1.35' }}>{tela.sondaVazio}</p>
                  ) : null}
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
                      flex: '1.15 1 540px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px',
                    }}
                  >
                    <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Tabela de tensões</h2>
                    {tela.semT ? (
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
                        As tensões em cada profundidade aparecem aqui.
                      </p>
                    ) : null}
                    {tela.temT ? (
                      <div style={{ overflowX: 'auto' }}>
                        <table className="tb tf" style={{ width: '100%', minWidth: '520px', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr>
                              <th
                                scope="col"
                                style={{
                                  width: '25%',
                                  padding: '0 4px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'left',
                                }}
                              >
                                Profundidade (m)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '11%',
                                  padding: '0 4px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'right',
                                }}
                              >
                                γ (kN/m³)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '12%',
                                  padding: '0 4px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'right',
                                }}
                              >
                                σv (kPa)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '11%',
                                  padding: '0 4px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'right',
                                }}
                              >
                                u (kPa)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '12%',
                                  padding: '0 4px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'right',
                                }}
                              >
                                σ′v (kPa)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '12%',
                                  padding: '0 4px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'right',
                                }}
                              >
                                σ′h (kPa)
                              </th>
                              <th
                                scope="col"
                                style={{
                                  width: '12%',
                                  padding: '0 4px 8px',
                                  fontSize: '15px',
                                  lineHeight: '1.2',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  verticalAlign: 'bottom',
                                  textAlign: 'right',
                                }}
                              >
                                σh (kPa)
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {(tela.linhas || []).map((p, i) => (
                              <tr key={i}>
                                <td style={{ padding: '9px 4px', borderTop: p.borda, lineHeight: '1.25' }}>
                                  <span style={{ fontSize: '17px', fontWeight: '600', fontVariantNumeric: 'tabular-nums' }}>{p.z}</span>
                                  {p.temR ? <span style={{ display: 'block', fontSize: '14px', color: 'var(--tx2)' }}>{p.r}</span> : null}
                                </td>
                                <td
                                  style={{
                                    padding: '9px 4px',
                                    textAlign: 'right',
                                    fontSize: '17px',
                                    fontWeight: '400',
                                    fontVariantNumeric: 'tabular-nums',
                                    whiteSpace: 'nowrap',
                                    borderTop: p.borda,
                                  }}
                                >
                                  {p.g}
                                </td>
                                <td
                                  style={{
                                    padding: '9px 4px',
                                    textAlign: 'right',
                                    fontSize: '17px',
                                    fontWeight: '600',
                                    fontVariantNumeric: 'tabular-nums',
                                    whiteSpace: 'nowrap',
                                    borderTop: p.borda,
                                  }}
                                >
                                  {p.sv}
                                </td>
                                <td
                                  style={{
                                    padding: '9px 4px',
                                    textAlign: 'right',
                                    fontSize: '17px',
                                    fontVariantNumeric: 'tabular-nums',
                                    whiteSpace: 'nowrap',
                                    borderTop: p.borda,
                                    color: p.uc,
                                  }}
                                >
                                  {p.u}
                                </td>
                                <td
                                  style={{
                                    padding: '9px 4px',
                                    textAlign: 'right',
                                    fontSize: '17px',
                                    fontWeight: '600',
                                    fontVariantNumeric: 'tabular-nums',
                                    whiteSpace: 'nowrap',
                                    borderTop: p.borda,
                                  }}
                                >
                                  {p.ev}
                                </td>
                                <td
                                  style={{
                                    padding: '9px 4px',
                                    textAlign: 'right',
                                    fontSize: '17px',
                                    fontWeight: '400',
                                    fontVariantNumeric: 'tabular-nums',
                                    whiteSpace: 'nowrap',
                                    borderTop: p.borda,
                                  }}
                                >
                                  {p.eh}
                                </td>
                                <td
                                  style={{
                                    padding: '9px 4px',
                                    textAlign: 'right',
                                    fontSize: '17px',
                                    fontWeight: '400',
                                    fontVariantNumeric: 'tabular-nums',
                                    whiteSpace: 'nowrap',
                                    borderTop: p.borda,
                                  }}
                                >
                                  {p.th}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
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
                      <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Tensões ao longo do perfil</h2>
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
                    <p style={{ margin: '0 0 30px', fontSize: '16px', color: 'var(--tx2)', textAlign: 'center' }}>Tensão (kPa)</p>
                    <div
                      className={`gx ${tela.vzG}`}
                      role="img"
                      aria-label={tela.cg?.alt}
                      style={{ position: 'relative', flex: `1 0 ${tela.altG}`, minHeight: tela.altG, margin: '0 14px 18px 48px' }}
                    >
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}
                      >
                        <path d={tela.cg?.grade} stroke="var(--gd)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
                        <path d={tela.cg?.zero} stroke="var(--tx2)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" fill="none" />
                      </svg>
                      {(tela.cg?.aguas || []).map((a, i) => (
                        <Fragment key={i}>
                          <span
                            aria-hidden="true"
                            style={{ position: 'absolute', left: '0', right: '0', top: a.y, borderTop: '2px dashed #2f8fd8' }}
                          />
                          <span
                            style={{
                              position: 'absolute',
                              left: '6px',
                              top: a.y,
                              transform: 'translateY(-120%)',
                              fontSize: '14px',
                              fontWeight: '600',
                              color: 'var(--lk)',
                            }}
                          >
                            NA
                          </span>
                        </Fragment>
                      ))}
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
                        {(tela.cg?.lin || []).map((g, i) => (
                          <path
                            key={i}
                            d={g.d}
                            stroke={g.c}
                            strokeWidth="3"
                            strokeDasharray={g.tr}
                            vectorEffect="non-scaling-stroke"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ))}
                        <path d="M0 100V0H100" stroke="var(--tx)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
                      </svg>
                      {(tela.cg?.tx || []).map((q, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            left: q.p,
                            bottom: 'calc(100% + 6px)',
                            transform: 'translateX(-50%)',
                            fontSize: '14px',
                            color: 'var(--tx2)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {q.n}
                        </span>
                      ))}
                      {(tela.cg?.ty || []).map((y, i) => (
                        <span
                          key={i}
                          style={{
                            position: 'absolute',
                            right: 'calc(100% + 8px)',
                            top: y.p,
                            transform: 'translateY(-50%)',
                            fontSize: '14px',
                            color: 'var(--tx2)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {y.n}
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
                    <p style={{ margin: '0 0 12px', fontSize: '16px', color: 'var(--tx2)' }}>Profundidade (m), crescendo para baixo</p>
                    <div role="group" aria-label="Tensões mostradas no gráfico" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {(tela.chips || []).map((s, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-pressed={s.on}
                          onClick={s.ir}
                          style={{
                            minHeight: '44px',
                            padding: '0 12px',
                            border: `2px solid ${s.bd}`,
                            borderRadius: '22px',
                            background: s.bg,
                            color: 'var(--tx)',
                            fontSize: '15px',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            opacity: s.op,
                          }}
                        >
                          <span aria-hidden="true" style={{ width: '20px', height: '0', borderTop: `3px ${s.tr} ${s.c}` }} />
                          {s.n}
                        </button>
                      ))}
                    </div>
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
                  <button
                    type="button"
                    className="cl"
                    onClick={tela.salvaP}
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
                    Baixar perfil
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
                    <p style={{ margin: '5px 0 0' }}>São perfis para estudar. O exemplo escolhido substitui as camadas da tela.</p>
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
                      placeholder="Nome, como Sondagem SP-02"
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

export const Tensoes = comRascunho(TensoesBase, { ferr: 'tensoes', chaves: ['L','a'], inicio });
