import { Component, Fragment } from 'react';
import { JanelaExemplos } from '../componentes/JanelaExemplos.jsx';
import { comRascunho } from '../logica/comRascunho.js';
import { baixarFigura } from '../componentes/baixarFigura.js';
import { ACIMA, CASO, EXR, PERIODOS, VAZR, calcula, caminho, camadasDe, cm, inicio, lg, noTempo, tTxt, tempoEm, terreno } from '../logica/recalque.js';
import { TIPOS, desenhoSvg } from '../logica/tensoes.js';
import { BORDA, CINZA, ERRO, RED, casca, copia, fm, num, tem } from '../logica/comum.js';
import { fx } from '../logica/carga.js';
import { CartaoPerfil, JanelaCamada } from './RecalquePerfil.jsx';
import '../estilo/ferramentas.css';

class RecalqueBase extends Component {
  state = {};
  renderVals() {
    const s = { ...(this._i = this._i || inicio(this.props || {})), ...this.state },
      set = (o) => this.setState(o),
      tema = casca(this, this.props || {});
    const C = calcula(s),
      R = C.R,
      r = C.r,
      ok = R.filter((q) => q.ok),
      S = ok.reduce((a, q) => a + q.s, 0),
      todas = ok.length === R.length && ok.length > 0,
      temT = ok.length > 0 && ok.every((q) => q.temT);
    const t90 = temT ? tempoEm(R, 0.9) : null,
      t50 = temT ? tempoEm(R, 0.5) : null,
      t99 = temT ? tempoEm(R, 0.98) : null,
      tmax = t99 || 1,
      t = tmax * (s.x / 100) ** 2,
      st = ok.reduce((a, q) => a + q.s * (q.temT ? q.U(t) : 0), 0);
    // ---------- perfil do período escolhido
    const pk = s.per,
      Pd = C.per[pk],
      form = s.form,
      proprio = pk === 'pre' || !!s.cam[pk],
      nomeP = { pas: 'passado', pre: 'presente', fut: 'futuro' };
    const lista = (p) => (p === 'pre' ? s.cam.pre : s.cam[p] || copia(s.cam.pre)),
      gravaLista = (p, L) => set({ cam: { ...s.cam, [p]: L }, form: null });
    const abre = (i) => {
      if (i < Pd.nA) set({ form: { k: 'acima', modo: 'editar', i, d: { ...camadasDe(s, pk)[i] } } });
      else if (i === Pd.arg) set({ form: { k: 'argila', d: { ...s.ag } } });
      else set({ form: { k: 'base' } });
    };
    const selD = form ? (form.k === 'acima' && form.modo === 'editar' ? form.i : form.k === 'argila' ? Pd.arg : form.k === 'base' ? Pd.base : -1) : -1;
    const geraP = (W, alt) => {
      const d = desenhoSvg(Pd.Pd, selD, { W, alt });
      // a base é só a fronteira de baixo da argila: sem cota no fim e sem os dados de γ
      return {
        ...d,
        cotas: d.cotas.slice(0, -1),
        cam: d.cam.map((c) => (c.i === Pd.base ? { ...c, nivel: Math.min(c.nivel, 1), ed: 'Escolher a base: ' + c.nome } : c.i === Pd.arg ? { ...c, ed: 'Editar a argila' } : c)),
      };
    };
    const kPa = (v) => (tem(v) ? fm(v, 1) + '\u00a0kPa' : 'incompleto');
    const periodos = PERIODOS.map(([p, n, sg, d]) => ({
      n,
      sg,
      d,
      v: sg + ' ' + kPa(C.per[p].sig),
      on: p === pk ? 'true' : 'false',
      bg: p === pk ? 'var(--on)' : 'var(--sf)',
      fg: p === pk ? '#ffffff' : 'var(--tx)',
      bd: p === pk ? 'var(--on)' : 'var(--ln)',
      ir: () => set({ per: p, form: null }),
    }));
    const naN = num(s.na),
      naRuim = s.na !== '' && !(tem(naN) && naN >= 0);
    const cNA = {
      id: 'r-na',
      hid: 'rh-na',
      n: "Nível d'água hoje",
      u: 'm',
      ph: 'Ex.: 1,0',
      v: s.na,
      ruim: naRuim,
      im: 'decimal',
      pr: '48px',
      h: naRuim
        ? 'Use um número, como 1,0.'
        : pk !== 'pre' && tem(Pd.na) && s.na !== ''
          ? 'No ' + nomeP[pk] + ', fica a ' + fx(Math.max(0, Pd.na)) + ' m'
          : 'Profundidade a partir do terreno',
      hc: naRuim ? RED : CINZA,
      bd: naRuim ? ERRO : BORDA,
      set: (e) => set({ na: e.target.value }),
    };
    // ---------- janela de edição
    const cf = (d, setD, k, n, u, ph, h, ruim, txt) => ({
      id: 'f-' + k,
      hid: 'fh-' + k,
      n,
      u,
      ph,
      v: d[k],
      ruim,
      im: 'decimal',
      pr: u ? (u.length > 3 ? '74px' : '48px') : '14px',
      h: ruim ? txt : h,
      hc: ruim ? RED : CINZA,
      bd: ruim ? ERRO : BORDA,
      set: (e) => setD(k, e.target.value),
    });
    const pos = (v) => tem(num(v)) && num(v) > 0;
    let F = null;
    if (form && form.k === 'acima') {
      const d = form.d,
        setD = (k, v) => set({ form: { ...form, d: { ...d, [k]: v } } }),
        gn = num(d.gn),
        gs = num(d.gs);
      const pode = pos(d.h) && pos(d.gs) && !(d.gn !== '' && !pos(d.gn));
      F = {
        acima: true,
        t: form.modo === 'nova' ? 'Nova camada no ' + nomeP[pk] : 'Editar ' + ((d.nome || '').trim() || 'camada ' + (form.i + 1)),
        sub: proprio ? '' : 'O ' + nomeP[pk] + ' passa a ter as suas próprias camadas, copiadas do presente.',
        nome: d.nome,
        setNome: (e) => setD('nome', e.target.value),
        tipos: TIPOS.filter(([k]) => k !== 'ag').map(([k, nm, c, p]) => ({
          n: nm,
          on: d.tipo === k ? 'true' : 'false',
          bd: d.tipo === k ? 'var(--pri)' : 'var(--ln)',
          bg: p + ', ' + c,
          ir: () => setD('tipo', k),
        })),
        campos: [
          cf(d, setD, 'h', 'Espessura', 'm', 'Ex.: 2', 'Obrigatória', d.h !== '' && !pos(d.h), 'Use um número maior que zero.'),
          cf(d, setD, 'gs', 'Peso específico saturado, γsat', 'kN/m³', 'Ex.: 19', 'Obrigatório', d.gs !== '' && !pos(d.gs), 'Use um número maior que zero.'),
          cf(
            d,
            setD,
            'gn',
            'Peso específico natural, γnat',
            'kN/m³',
            'Ex.: 17,5',
            'Acima da água. Vazio: usa o γsat',
            d.gn !== '' && (!pos(d.gn) || (tem(gs) && gn > gs)),
            pos(d.gn) ? 'Ficou maior que o γsat.' : 'Use um número maior que zero.',
          ),
        ],
        pode,
        op: pode ? 1 : 0.5,
        txtSalva: form.modo === 'nova' ? 'Adicionar ao ' + nomeP[pk] : 'Salvar camada',
        salva: () => {
          if (!pode) return;
          const L = lista(pk).slice();
          if (form.modo === 'nova') L.unshift(d);
          else L[form.i] = d;
          gravaLista(pk, L);
        },
        ed: form.modo === 'editar',
        remove: () => form.modo === 'editar' && gravaLista(pk, lista(pk).filter((_, j) => j !== form.i)),
      };
    } else if (form && form.k === 'argila') {
      const d = form.d,
        setD = (k, v) => set({ form: { ...form, d: { ...d, [k]: v } } }),
        cvn = num(d.cv),
        pot = (v) => {
          const x = (v * 1e4) / 31557600,
            e = Math.floor(lg(x));
          return fm(x / 10 ** e, 1) + ' × 10' + String(e).replace('-', '⁻').replace(/\d/g, (q) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[q]) + ' cm²/s';
        };
      const opc = (k) => d[k] !== '' && !pos(d[k]);
      const pode = pos(d.h) && pos(d.gs) && !['gn', 'e0', 'cc', 'cs', 'cv'].some(opc);
      F = {
        argila: true,
        t: 'Editar a argila',
        sub: 'A argila é a mesma nos três períodos. O recalque é calculado no meio dela.',
        nome: d.nome,
        setNome: (e) => setD('nome', e.target.value),
        campos: [
          cf(d, setD, 'h', 'Espessura, H', 'm', 'Ex.: 8', 'Obrigatória', opc('h'), 'Use um número maior que zero.'),
          cf(d, setD, 'gs', 'Peso específico saturado, γsat', 'kN/m³', 'Ex.: 16,5', 'Obrigatório', opc('gs'), 'Use um número maior que zero.'),
          cf(d, setD, 'gn', 'Peso específico natural, γnat', 'kN/m³', 'Ex.: 16', 'Acima da água. Vazio: usa o γsat', opc('gn'), 'Use um número maior que zero.'),
          cf(d, setD, 'e0', 'Vazios iniciais, e₀', '', 'Ex.: 1,2', 'Antes da carga nova', opc('e0'), 'Use um número maior que zero.'),
          cf(d, setD, 'cc', 'Compressão, Cc', '', 'Ex.: 0,45', 'Inclinação da reta virgem', opc('cc'), 'Use um número maior que zero.'),
          cf(d, setD, 'cs', 'Recompressão, Cs', '', 'Ex.: 0,06', 'Para a argila pré-adensada', opc('cs'), 'Use um número maior que zero.'),
          cf(d, setD, 'cv', 'Adensamento, cv', 'm²/ano', 'Ex.: 2,5', pos(d.cv) ? 'Igual a ' + pot(cvn) : 'Para saber o tempo', opc('cv'), 'Use um número maior que zero.'),
        ],
        pode,
        op: pode ? 1 : 0.5,
        txtSalva: 'Salvar argila',
        salva: () => pode && set({ ag: d, form: null }),
        ed: false,
        remove: () => {},
      };
    } else if (form && form.k === 'base') {
      F = {
        base: true,
        t: 'Base da argila',
        sub: 'O que fica embaixo da argila decide por onde a água sai.',
        bases: [
          ['2', 'Areia: drenante', 'A água sai por cima e por baixo da argila, e o adensamento é mais rápido.', 'var(--sf)'],
          ['1', 'Rocha: impermeável', 'A água só sai por cima. A distância de drenagem dobra e o tempo fica quatro vezes maior.', 'var(--sf)'],
        ].map(([k, n, d]) => ({
          n,
          d,
          on: s.dr === k ? 'true' : 'false',
          bd: s.dr === k ? 'var(--pri)' : 'var(--ln)',
          bg: s.dr === k ? 'var(--sf2)' : 'var(--sf)',
          ir: () => set({ dr: k, form: null }),
        })),
      };
    }
    if (F) F.cancela = () => set({ form: null });
    // ---------- resultado
    const T = (n, v, u, d) => ({ n, v, u, bg: d ? '#ffc83d' : 'var(--tl)', fg: d ? '#14213d' : 'var(--tltx)' });
    const tt = (x) => (x ? tTxt(x).split(' ') : ['–', 'falta o cv']);
    const bnd = todas
      ? [
          T('Recalque total', cm(S), 'cm', true),
          T(temT ? 'Depois de ' + tTxt(t) : 'No tempo', temT ? cm(st) : '–', temT ? 'cm' : 'falta o cv'),
          T('50% do recalque em', ...tt(t50)),
          T('90% do recalque em', ...tt(t90)),
          T('Pré-adensamento, σ′vm', fm(C.vm, 1), 'kPa'),
          T('Hoje, σ′v0', fm(C.s0, 1), 'kPa'),
          T('No futuro, σ′vf', fm(C.sf, 1), 'kPa'),
          T('OCR', fm(r.ocr, 2), r.na ? 'normal' : 'pré-adensada'),
        ]
      : [];
    // aviso igual nos três períodos aparece uma vez só, sem o nome do período
    const avP = PERIODOS.flatMap(([p, n]) => C.per[p].av.map((x) => [n, x])),
      nosTres = (x) => PERIODOS.every(([p]) => C.per[p].av.includes(x)),
      av = [
        ...new Set([
          ...(Pd.agOk ? [] : ['Toque na argila no desenho para informar a espessura, o γsat e os índices dela.']),
          ...avP.map(([n, x]) => (nosTres(x) ? x : n + ': ' + x)),
          ...(Pd.agOk ? C.av : []),
        ]),
      ],
      cg = caminho(r),
      gt = noTempo(R, tmax, t),
      ds = terreno(R, s, t, false);
    const carrega = (x) => {
      this.para();
      const b = copia(x);
      set({ cam: b.cam, ag: b.ag, dr: b.dr, na: b.na, per: 'fut', form: null, x: 55, ex: false, limpando: false });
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
    const meio = Pd.ok ? 'No meio da argila, a ' + fx(Pd.zc) + ' m de profundidade: ' + PERIODOS.find(([p]) => p === pk)[2] + ' de ' + kPa(Pd.sig) + '.' : '';
    return {
      ...tema,
      periodos,
      descP: PERIODOS.find(([p]) => p === pk)[3],
      geraP,
      escolhe: abre,
      temPerfil: Pd.ok,
      meio,
      igual: !proprio,
      txtIgual: 'Igual ao presente. Mude uma camada para o ' + nomeP[pk] + ' ter as suas.',
      podeIgualar: pk !== 'pre' && proprio,
      txtIgualar: 'Voltar a ser igual ao presente',
      iguala: () => set({ cam: { ...s.cam, [pk]: null }, form: null }),
      nova: () => set({ form: { k: 'acima', modo: 'nova', d: ACIMA({ tipo: pk === 'fut' ? 'at' : 'ar' }) } }),
      txtNova: 'Adicionar camada acima',
      cNA,
      temF: !!F,
      F: F || {},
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
        : 'Informe o cv da argila para ver o terreno descer com o tempo.',
      bnd,
      temB: bnd.length > 0,
      semB: !bnd.length,
      txtB: C.todos ? 'Complete os dados da argila (e₀ e Cc) para calcular o recalque.' : 'Complete o perfil nos três períodos para calcular o recalque.',
      cg,
      gt,
      cor: '#5a46c9',
      alR: 'flex-start',
      titC: 'Caminho da argila',
      caso: r && r.ok ? CASO[r.caso] : '',
      temCaso: !!(r && r.ok),
      linhas: [],
      temTab: false,
      soma: '',
      salvaG: baixarFigura,
      salvaT: baixarFigura,
      salvaP: baixarFigura,
      limpando: s.limpando,
      normal: !s.limpando,
      txtLimpar: 'Apagar o perfil?',
      pedeLimpar: () => set({ limpando: true }),
      naoLimpa: () => set({ limpando: false }),
      limpa: () => carrega(VAZR),
      exAberto: s.ex,
      abreEx: () => set({ ex: true }),
      fechaEx: () => set({ ex: false }),
      // exemplos guardados no formato antigo (sem o perfil) ficam de fora
      exemplos: [...Object.values(EXR), ...s.meus.filter((x) => x && x.cam && x.ag)].map((x) => ({ nome: x.nome, txt: x.txt, cor: x.cor, ir: () => carrega(x) })),
      nomeEx: s.nomeEx,
      setNomeX: (e) => set({ nomeEx: e.target.value }),
      semNome: !s.nomeEx.trim(),
      opNome: s.nomeEx.trim() ? 1 : 0.5,
      guardaEx: (info) =>
        info &&
        info.nome.trim() &&
        set({
          meus: [...s.meus, copia({ nome: info.nome.trim(), txt: info.txt || 'Guardado por você.', cor: info.cor || '#1d4fc4', cam: s.cam, ag: s.ag, dr: s.dr, na: s.na })],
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
      <>
        <main className="ferr-main">
              <div style={{ maxWidth: '1560px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px 24px' }}>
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
                  <CartaoPerfil tela={tela} />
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
                </div>
              </div>
        </main>
        {tela.temF ? <JanelaCamada tela={tela} /> : null}
        {tela.exAberto ? <JanelaExemplos tela={tela} /> : null}
      </>
    );
  }
}

export const Recalque = comRascunho(RecalqueBase, { ferr: 'recalque', chaves: ['cam', 'ag', 'dr', 'na'], inicio });
