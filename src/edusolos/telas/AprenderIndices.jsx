import { Component } from 'react';
import { Link } from 'react-router-dom';
import { COR, ESTADOS, EXS, GRAOS, GS, GW, IDX, PARTES, PERG, SOLOS, TXC, consC, inicio, plast } from '../logica/aprenderIndices.js';
import { CINZA, casca, fm } from '../logica/comum.js';
import { ROTAS } from '../rotas.js';
import '../estilo/ferramentas.css';

export class AprenderIndices extends Component {
  renderVals() {
    const p = this.props || {},
      s = { ...(this._i = this._i || inicio(p)), ...this.state },
      set = (o) => this.setState(o);
    const ip = PARTES.findIndex((x) => x[0] === s.parte),
      vai = (k) => () => set({ parte: k });
    const nResp = s.resp.filter((x) => x !== null).length,
      acertos = s.resp.filter((x, i) => x === PERG[i][2]).length;
    const partes = PARTES.map(([k, n, t], i) => {
      const on = s.parte === k;
      return {
        n,
        s: k === 'teste' ? nResp + ' de ' + PERG.length + ' respondidas' : t,
        ir: vai(k),
        cur: on ? 'step' : 'false',
        m: String(i + 1),
        bg: on ? 'var(--on)' : 'var(--sf2)',
        fg: on ? '#ffffff' : 'var(--tx)',
        sc: on ? '#ffffff' : CINZA,
        mb: on ? '#ffffff' : 'var(--sf)',
        mc: on ? '#14213d' : 'var(--tx)',
      };
    });
    const ant = ip > 0 ? PARTES[ip - 1] : null,
      prox = ip < PARTES.length - 1 ? PARTES[ip + 1] : null;
    // ---------- parte 1: as três fases, com e = 0,8
    const e1 = 0.8,
      Sx = ESTADOS[s.estado][1],
      vs = 1 / (1 + e1),
      vw = (Sx * e1) / (1 + e1),
      va = ((1 - Sx) * e1) / (1 + e1);
    const pc = (v) => fm(v * 100, 0);
    const f1 = {
      estados: Object.keys(ESTADOS).map((k) => ({
        n: ESTADOS[k][0],
        on: s.estado === k ? 'true' : 'false',
        bg: s.estado === k ? 'var(--on)' : 'var(--sf2)',
        fg: s.estado === k ? '#ffffff' : 'var(--tx)',
        ir: () => set({ estado: k }),
      })),
      sep: s.sep,
      junto: !s.sep,
      btSep: s.sep ? 'Juntar de novo' : 'Separar as fases',
      trocaSep: () => set({ sep: !s.sep }),
      agua: ((1 - Sx) * 260).toFixed(0),
      aguaOp: Sx > 0 ? 1 : 0,
      graos: GRAOS,
      alt:
        'Grãos de solo vistos de perto. ' +
        (Sx === 0
          ? 'Os vazios entre eles têm só ar.'
          : Sx === 1
            ? 'Os vazios entre eles estão cheios de água.'
            : 'Metade dos vazios tem água, e o resto tem ar.'),
      bA: (va * 240).toFixed(1),
      bW: (vw * 240).toFixed(1),
      bS: (vs * 240).toFixed(1),
      tA: va * 240 >= 26,
      tW: vw * 240 >= 26,
      altB: 'Diagrama com as fases separadas: ar ' + pc(va) + ' %, água ' + pc(vw) + ' % e sólidos ' + pc(vs) + ' % do volume.',
      tiles: [
        ['Sólidos', pc(vs), '% do volume'],
        ['Água', pc(vw), '% do volume'],
        ['Ar', pc(va), '% do volume'],
      ].map(([n, v, u]) => ({ n, v, u, bg: 'var(--tl)', fg: 'var(--tltx)', temD: false, d: '' })),
    };
    // ---------- parte 2: os índices, com sólidos = 1 m³
    const e = s.e,
      S = s.S / 100,
      Vw = S * e,
      Va = (1 - S) * e,
      Mw = Vw,
      Ms = GS;
    const n = e / (1 + e),
      w = Vw / GS,
      gd = (GS * GW) / (1 + e),
      g = ((GS + Vw) * GW) / (1 + e);
    const vals = {
      e: [fm(e, 2), ''],
      n: [fm(n * 100, 0), '%'],
      S: [fm(S * 100, 0), '%'],
      w: [fm(w * 100, 0), '%'],
      gd: [fm(gd, 1), 'kN/m³'],
      g: [fm(g, 1), 'kN/m³'],
    };
    const D = IDX[s.idx],
      usa = new Set([...D[3][0], ...D[4][0]]),
      K = 96;
    const bloco = (k, v, m, ht) => ({
      k,
      h: (v * K).toFixed(1),
      cor: COR[k],
      op: usa.has(k) ? 1 : 0.3,
      lv: k[0].toUpperCase() + k.slice(1),
      vv: fm(v, 2) + ' m³',
      lm: fm(m, 2) + ' t',
      fg: TXC[k],
      vis: v * K >= 24,
    });
    const blocos = [bloco('ar', Va, 0), bloco('água', Vw, Mw), bloco('sólidos', 1, Ms)];
    const chip = (l) => l.map((k) => ({ n: k[0].toUpperCase() + k.slice(1), cor: COR[k], fg: TXC[k] }));
    const f2 = {
      vE: e,
      vS: s.S,
      tE: fm(e, 2),
      tS: fm(S * 100, 0) + ' %',
      setE: (ev) => set({ e: Number(ev.target.value) }),
      setS: (ev) => set({ S: Number(ev.target.value) }),
      exs: EXS.map(([nm, ee, ss]) => ({ n: nm, on: Math.abs(ee - e) < 0.005 && ss === s.S ? 'true' : 'false', ir: () => set({ e: ee, S: ss }) })),
      blocos,
      hT: ((1 + e) * K).toFixed(1),
      opV: D[2] === 'massas' ? 0.45 : 1,
      opM: D[2] === 'volumes' ? 0.45 : 1,
      alt:
        'Diagrama de fases com 1 m³ de sólidos: ' +
        fm(Va, 2) +
        ' m³ de ar, ' +
        fm(Vw, 2) +
        ' m³ de água. Massa dos sólidos ' +
        fm(Ms, 2) +
        ' t e da água ' +
        fm(Mw, 2) +
        ' t.',
      tiles: Object.keys(IDX).map((k) => ({
        n: IDX[k][0] + ' (' + IDX[k][1] + ')',
        v: vals[k][0],
        u: vals[k][1],
        on: s.idx === k ? 'true' : 'false',
        ir: () => set({ idx: k }),
        bg: s.idx === k ? '#ffc83d' : 'var(--tl)',
        fg: s.idx === k ? '#14213d' : 'var(--tltx)',
        temD: false,
        d: '',
      })),
      nome: D[0] + ' (' + D[1] + ')',
      usaTxt: 'Usa ' + D[2] + ' do diagrama.',
      num: chip(D[3][0]),
      numT: D[3][1],
      den: chip(D[4][0]),
      denT: D[4][1],
      frase: D[5],
      valor: vals[s.idx][0] + (vals[s.idx][1] ? ' ' + vals[s.idx][1] : ''),
    };
    // ---------- parte 3: consistência
    const SO = SOLOS[s.solo],
      LL = SO[1],
      LP = SO[2],
      IP = LL - LP,
      wv = s.w,
      IC = (LL - wv) / IP;
    const est = wv < LP ? 'semi' : wv > LL ? 'liq' : 'plas',
      mx = 80,
      q = (v) => Math.max(0, Math.min(100, (v / mx) * 100)).toFixed(2) + '%',
      wp = wv / mx;
    const f3 = {
      solos: Object.keys(SOLOS).map((k) => ({
        n: SOLOS[k][0],
        on: s.solo === k ? 'true' : 'false',
        bg: s.solo === k ? 'var(--on)' : 'var(--sf2)',
        fg: s.solo === k ? '#ffffff' : 'var(--tx)',
        ir: () => set({ solo: k }),
      })),
      vW: wv,
      tW: fm(wv, 0) + ' %',
      setW: (ev) => set({ w: Number(ev.target.value) }),
      semi: est === 'semi',
      plas: est === 'plas',
      liq: est === 'liq',
      cor: SO[3],
      t: est === 'semi' ? 'Semissólido: racha e esfarela' : est === 'plas' ? 'Plástico: dá para moldar' : 'Líquido: escorre',
      alt:
        est === 'semi'
          ? 'Torrão de solo seco, com rachaduras.'
          : est === 'plas'
            ? 'Solo moldado em rolinho, sem rachar.'
            : 'Solo mole espalhado como uma poça.',
      lp: q(LP),
      ll: q(LL),
      ipw: q(IP),
      w: q(wv),
      lpt: 'LP ' + LP + ' %',
      llt: 'LL ' + LL + ' %',
      wt: 'Umidade ' + fm(wv, 0) + ' %',
      tw: wp < 0.12 ? '-12%' : wp > 0.86 ? '-88%' : '-50%',
      altB: 'Faixa de consistência: LP ' + LP + ' %, LL ' + LL + ' %, umidade ' + fm(wv, 0) + ' %.',
      tiles: [
        ['Estado', est === 'semi' ? 'Semissólido' : est === 'plas' ? 'Plástico' : 'Líquido', ''],
        ['Índice de plasticidade', String(IP), '%'],
        ['Índice de consistência', fm(IC, 2), ''],
        ['Consistência', consC(IC), ''],
      ].map(([n, v, u]) => ({ n, v, u, bg: 'var(--tl)', fg: 'var(--tltx)', temD: false, d: '' })),
      plastTxt: 'Com IP de ' + IP + ' %, a plasticidade é ' + plast(IP).toLowerCase() + '.',
    };
    // ---------- parte 4: teste rápido
    const perg = PERG.map(([t, ops, cert, exp], i) => {
      const r = s.resp[i],
        feito = r !== null;
      return {
        t: i + 1 + '. ' + t,
        feito,
        ops: ops.map((o, j) => {
          const esc = r === j,
            ok = j === cert;
          return {
            n: o,
            on: esc ? 'true' : 'false',
            dis: feito,
            ir: () => {
              if (!feito) {
                const R = s.resp.slice();
                R[i] = j;
                set({ resp: R });
              }
            },
            bg: feito && ok ? '#1f7a4d' : feito && esc ? '#b23410' : 'var(--sf2)',
            fg: feito && (ok || esc) ? '#ffffff' : 'var(--tx)',
            op: feito && !ok && !esc ? 0.6 : 1,
            marca: feito && ok ? 'Certa' : feito && esc ? 'Sua resposta' : '',
            temM: feito && (ok || esc),
          };
        }),
        res: feito ? (r === cert ? 'Isso mesmo. ' : 'Não é essa. ') + exp : '',
        cor: r === cert ? 'var(--tx)' : 'var(--wntx)',
        bgR: r === cert ? 'var(--sf2)' : 'var(--wn)',
      };
    });
    const f4 = {
      perg,
      tiles: [
        { n: 'Acertos', v: acertos + ' de ' + PERG.length, u: '', bg: 'var(--tl)', fg: 'var(--tltx)', temD: false, d: '' },
        { n: 'Respondidas', v: nResp + ' de ' + PERG.length, u: '', bg: 'var(--tl)', fg: 'var(--tltx)', temD: false, d: '' },
      ],
      fim: nResp === PERG.length,
      txtFim:
        acertos === PERG.length ? 'Você acertou todas. Dá para ir para o cálculo com dados de ensaio.' : 'Releia a parte que errou e tente de novo.',
      refaz: () => set({ resp: PERG.map(() => null) }),
      temRes: nResp > 0,
      semRes: nResp === 0,
      txtSem: 'Responda as perguntas para ver quantas acertou.',
    };
    return {
      ...casca(this, p),
      partes,
      pFases: s.parte === 'fases',
      pIdx: s.parte === 'indices',
      pCons: s.parte === 'consist',
      pTeste: s.parte === 'teste',
      temAnt: !!ant,
      antTxt: ant ? 'Voltar: ' + ant[1] : '',
      vaiAnt: ant ? vai(ant[0]) : () => {},
      temProx: !!prox,
      proxTxt: prox ? 'Próxima: ' + prox[1] : '',
      vaiProx: prox ? vai(prox[0]) : () => {},
      f1,
      f2,
      f3,
      f4,
      f1t: f1.tiles,
      f1tTem: true,
      f1tSem: false,
      f2t: f2.tiles,
      f2tTem: true,
      f2tSem: false,
      f3t: f3.tiles,
      f3tTem: true,
      f3tSem: false,
      f4t: f4.tiles,
      f4tTem: f4.temRes,
      f4tSem: f4.semRes,
      vazio: '',
      txtSem4: f4.txtSem,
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
              <Link to={ROTAS.inicio} className="it" title="Início">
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
              <Link to={ROTAS.aprender} className="it md" title="Aprender">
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
              <Link to={ROTAS.calcular} className="it" title="Calcular">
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
              <Link to={ROTAS.ensaiar} className="it" title="Ensaiar">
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
                Temas
              </p>
              <Link to={ROTAS.aprenderIndices} className="it at" title="Índices e limites" aria-current="page">
                <span
                  aria-hidden="true"
                  style={{
                    flex: 'none',
                    width: '30px',
                    height: '30px',
                    borderRadius: '9px',
                    overflow: 'hidden',
                    background: '#c9421a',
                    opacity: '1',
                  }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <circle cx="60" cy="60" r="42" fill="#ffc83d" />
                    <path d="M54 30A31 31 0 0 0 54 90ZM66 30A31 31 0 0 1 66 90Z" fill="#14213d" />
                  </svg>
                </span>
                <span className="lb">Índices e limites</span>
              </Link>
              <p className="tt" style={{ margin: '18px 12px 4px', fontSize: '15px', fontWeight: '600', color: 'var(--tx2)' }}>
                Em preparação
              </p>
              <span
                title="Granulometria, em preparação"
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
                  style={{
                    flex: 'none',
                    width: '30px',
                    height: '30px',
                    borderRadius: '9px',
                    overflow: 'hidden',
                    background: '#2563eb',
                    opacity: '0.6',
                  }}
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
              </span>
              <span
                title="Compactação, em preparação"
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
                  style={{
                    flex: 'none',
                    width: '30px',
                    height: '30px',
                    borderRadius: '9px',
                    overflow: 'hidden',
                    background: 'var(--cp)',
                    opacity: '0.6',
                  }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <path d="M14 96C36 20 82 16 106 96" stroke="#ffc83d" strokeWidth="9" fill="none" strokeLinecap="round" />
                    <circle cx="60" cy="39" r="11" fill="#ff8a5c" />
                  </svg>
                </span>
                <span className="lb">Compactação</span>
              </span>
              <span
                title="Tensões geostáticas, em preparação"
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
                  style={{
                    flex: 'none',
                    width: '30px',
                    height: '30px',
                    borderRadius: '9px',
                    overflow: 'hidden',
                    background: '#bfe0fb',
                    opacity: '0.6',
                  }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <rect x="16" y="22" width="88" height="22" rx="5" fill="#ffc83d" />
                    <rect x="16" y="48" width="88" height="22" rx="5" fill="#ff7a45" />
                    <rect x="16" y="74" width="88" height="24" rx="5" fill="#14213d" />
                    <path d="M80 28V84M70 75L80 87L90 75" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="lb">Tensões geostáticas</span>
              </span>
              <span
                title="Acréscimo de tensões, em preparação"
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
                  style={{
                    flex: 'none',
                    width: '30px',
                    height: '30px',
                    borderRadius: '9px',
                    overflow: 'hidden',
                    background: '#ffd9c7',
                    opacity: '0.6',
                  }}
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
              </span>
              <span
                title="Recalque, em preparação"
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
                  style={{
                    flex: 'none',
                    width: '30px',
                    height: '30px',
                    borderRadius: '9px',
                    overflow: 'hidden',
                    background: '#d9d2ff',
                    opacity: '0.6',
                  }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <rect x="40" y="14" width="40" height="52" rx="5" fill="#14213d" />
                    <path d="M10 54H28Q36 54 42 66T60 78T78 66T92 54H110V104H10Z" fill="#7a68e0" />
                  </svg>
                </span>
                <span className="lb">Recalque</span>
              </span>
              <span
                title="Cisalhamento, em preparação"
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
                  style={{
                    flex: 'none',
                    width: '30px',
                    height: '30px',
                    borderRadius: '9px',
                    overflow: 'hidden',
                    background: '#ffc83d',
                    opacity: '0.6',
                  }}
                >
                  <svg viewBox="0 0 120 120" style={{ display: 'block', width: '30px', height: '30px' }}>
                    <path d="M16 22H98L72 56H16Z" fill="#14213d" />
                    <path d="M42 64H106V98H16Z" fill="#f4632f" />
                  </svg>
                </span>
                <span className="lb">Cisalhamento</span>
              </span>
              <div style={{ marginTop: 'auto', paddingTop: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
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
            <main
              style={{ flex: '1 1 0', minWidth: '0', boxSizing: 'border-box', padding: 'clamp(16px, 2.2vw, 30px) clamp(14px, 2.2vw, 30px) 36px' }}
            >
              <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px 24px' }}>
                  <div style={{ minWidth: '0' }}>
                    <p style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: '700', color: 'var(--lk)' }}>Aprender</p>
                    <h1 style={{ margin: '0', fontSize: 'clamp(32px, 7vw, 42px)', lineHeight: '1.05', fontWeight: '800' }}>Índices e limites</h1>
                  </div>
                  <Link
                    to={ROTAS.indices}
                    className="cl"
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
                      display: 'inline-flex',
                      alignItems: 'center',
                      textDecoration: 'none',
                    }}
                  >
                    Ir para o cálculo
                  </Link>
                </div>
                <nav
                  aria-label="Partes da lição"
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px' }}
                >
                  {(tela.partes || []).map((e, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={e.ir}
                      aria-current={e.cur}
                      style={{
                        minWidth: '0',
                        minHeight: '62px',
                        padding: '8px 12px',
                        border: '0',
                        borderRadius: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '11px',
                        textAlign: 'left',
                        lineHeight: '1.15',
                        background: e.bg,
                        color: e.fg,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          flex: 'none',
                          width: '34px',
                          height: '34px',
                          borderRadius: '17px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '17px',
                          fontWeight: '700',
                          background: e.mb,
                          color: e.mc,
                        }}
                      >
                        {e.m}
                      </span>
                      <span style={{ minWidth: '0' }}>
                        <strong style={{ display: 'block', fontSize: '17px', fontWeight: '600' }}>{e.n}</strong>
                        <span style={{ display: 'block', fontSize: '14px', marginTop: '2px', color: e.sc }}>{e.s}</span>
                      </span>
                    </button>
                  ))}
                </nav>
                {tela.pFases ? (
                  <div className="en" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="en" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
                      <section
                        style={{
                          minWidth: '0',
                          boxSizing: 'border-box',
                          background: 'var(--sf)',
                          border: '2px solid var(--ln)',
                          borderRadius: '22px',
                          padding: 'clamp(16px, 2vw, 24px)',
                          flex: '1 1 380px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '18px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>O solo por dentro</h2>
                        <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.45' }}>
                          Um punhado de solo tem grãos minerais e, entre eles, espaços vazios. Esses vazios guardam água, ar ou os dois.
                        </p>
                        <ul style={{ margin: '0', padding: '0', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <span
                              aria-hidden="true"
                              style={{
                                flex: 'none',
                                width: '26px',
                                height: '26px',
                                marginTop: '1px',
                                borderRadius: '7px',
                                border: '2px solid var(--tx)',
                                boxSizing: 'border-box',
                                background: '#b5623a',
                              }}
                            />
                            <span>
                              <strong>Sólidos</strong>
                              {' são os grãos. O volume deles quase não muda.'}
                            </span>
                          </li>
                          <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <span
                              aria-hidden="true"
                              style={{
                                flex: 'none',
                                width: '26px',
                                height: '26px',
                                marginTop: '1px',
                                borderRadius: '7px',
                                border: '2px solid var(--tx)',
                                boxSizing: 'border-box',
                                background: '#5aa9e6',
                              }}
                            />
                            <span>
                              <strong>Água</strong>
                              {' entra com a chuva e sai quando o solo seca.'}
                            </span>
                          </li>
                          <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <span
                              aria-hidden="true"
                              style={{
                                flex: 'none',
                                width: '26px',
                                height: '26px',
                                marginTop: '1px',
                                borderRadius: '7px',
                                border: '2px solid var(--tx)',
                                boxSizing: 'border-box',
                                background: 'var(--ar)',
                              }}
                            />
                            <span>
                              <strong>Ar</strong>
                              {' ocupa o espaço que a água deixa livre.'}
                            </span>
                          </li>
                        </ul>
                        <div>
                          <p style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: '600' }}>Como está o solo</p>
                          <div role="group" aria-label="Como está o solo" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {(tela.f1?.estados || []).map((k, i) => (
                              <button
                                key={i}
                                type="button"
                                className="ch"
                                aria-pressed={k.on}
                                onClick={k.ir}
                                style={{
                                  minHeight: '44px',
                                  padding: '0 18px',
                                  border: '0',
                                  borderRadius: '22px',
                                  background: k.bg,
                                  color: k.fg,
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
                          <button
                            type="button"
                            className="cl"
                            onClick={tela.f1?.trocaSep}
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
                            {tela.f1?.btSep}
                          </button>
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
                          gap: '16px',
                          flex: '1.15 1 420px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700', color: 'var(--ypt)' }}>
                          Um torrão de perto
                        </h2>
                        <div style={{ flex: '1', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          {tela.f1?.junto ? (
                            <div className="en">
                              <svg
                                viewBox="0 0 300 290"
                                role="img"
                                aria-label={tela.f1?.alt}
                                style={{ display: 'block', width: '100%', maxWidth: '360px', height: 'auto', margin: '0 auto' }}
                              >
                                <defs>
                                  <clipPath id="lp1">
                                    <circle cx="135" cy="135" r="116" />
                                  </clipPath>
                                </defs>
                                <g clipPath="url(#lp1)">
                                  <rect width="270" height="270" fill="var(--ar)" />
                                  <g style={{ animation: 'ef-enche .9s .7s cubic-bezier(.2,.8,.3,1) backwards' }}>
                                    <rect
                                      width="270"
                                      height="270"
                                      fill="#5aa9e6"
                                      style={{ transform: `translateY(${tela.f1?.agua}px)`, transition: 'transform .9s cubic-bezier(.3,.8,.3,1)' }}
                                    />
                                  </g>
                                  <path
                                    d={tela.f1?.graos}
                                    fill="#b5623a"
                                    stroke="#6e3a20"
                                    strokeWidth="2"
                                    style={{ animation: 'ef-caiG .6s .1s cubic-bezier(.2,.8,.3,1) backwards' }}
                                  />
                                </g>
                                <circle cx="135" cy="135" r="116" fill="none" stroke="currentColor" strokeWidth="10" />
                                <path d="M218 218L284 284" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                              </svg>
                            </div>
                          ) : null}
                          {tela.f1?.sep ? (
                            <div
                              role="img"
                              aria-label={tela.f1?.altB}
                              className="en"
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'minmax(0, 1fr) minmax(120px, 220px) minmax(0, 1fr)',
                                gap: '12px',
                                alignItems: 'end',
                              }}
                            >
                              <span style={{ fontSize: '16px', fontWeight: '600', textAlign: 'right', alignSelf: 'center' }}>Volume</span>
                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  border: '3px solid currentColor',
                                  borderRadius: '6px',
                                  overflow: 'hidden',
                                }}
                              >
                                <div
                                  style={{
                                    height: `${tela.f1?.bA}px`,
                                    transition: 'height .7s',
                                    background: 'var(--ar)',
                                    color: '#14213d',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: '600',
                                  }}
                                >
                                  {tela.f1?.tA ? <>Ar</> : null}
                                </div>
                                <div
                                  style={{
                                    height: `${tela.f1?.bW}px`,
                                    transition: 'height .7s',
                                    background: '#5aa9e6',
                                    color: '#14213d',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: '600',
                                    borderTop: '2px solid currentColor',
                                  }}
                                >
                                  {tela.f1?.tW ? <>Água</> : null}
                                </div>
                                <div
                                  style={{
                                    height: `${tela.f1?.bS}px`,
                                    background: '#b5623a',
                                    color: '#ffffff',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: '600',
                                    borderTop: '2px solid currentColor',
                                  }}
                                >
                                  Sólidos
                                </div>
                              </div>
                              <span style={{ fontSize: '15px', alignSelf: 'center' }}>
                                O volume total não mudou. Só a água e o ar trocaram de lugar.
                              </span>
                            </div>
                          ) : null}
                        </div>
                      </section>
                    </div>
                    <section
                      className="bz en2"
                      aria-label="Resultados"
                      aria-live="polite"
                      style={{ borderRadius: '28px', background: 'var(--bz)', color: '#ffffff', padding: 'clamp(14px, 1.8vw, 22px)' }}
                    >
                      {tela.f1tTem ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 22%), 1fr))', gap: '10px' }}>
                          {(tela.f1t || []).map((rt, i) => (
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
                                {rt.temD ? (
                                  <span style={{ display: 'block', marginTop: '2px', fontSize: '14px', opacity: '.85' }}>{rt.d}</span>
                                ) : null}
                              </span>
                              <span style={{ whiteSpace: 'nowrap' }}>
                                <strong style={{ fontSize: 'clamp(22px, 6vw, 27px)', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>
                                  {rt.v}
                                </strong>{' '}
                                <span style={{ fontSize: '14px' }}>{rt.u}</span>
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                      {tela.f1tSem ? <p style={{ margin: '0', padding: '10px 6px', fontSize: '18px', lineHeight: '1.35' }}>{tela.vazio}</p> : null}
                    </section>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {tela.temProx ? (
                        <button
                          type="button"
                          onClick={tela.vaiProx}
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
                          {tela.proxTxt}
                        </button>
                      ) : null}
                      {tela.temAnt ? (
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.vaiAnt}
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
                          {tela.antTxt}
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
                {tela.pIdx ? (
                  <div className="en" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="en" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
                      <section
                        style={{
                          minWidth: '0',
                          boxSizing: 'border-box',
                          background: 'var(--sf)',
                          border: '2px solid var(--ln)',
                          borderRadius: '22px',
                          padding: 'clamp(16px, 2vw, 24px)',
                          flex: '1 1 380px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '18px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Mexa no solo</h2>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '10px' }}>
                            <label htmlFor="sl-e" style={{ fontSize: '16px', fontWeight: '600' }}>
                              Índice de vazios (e)
                            </label>
                            <output htmlFor="sl-e" style={{ fontSize: '22px', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>
                              {tela.f2?.tE}
                            </output>
                          </div>
                          <input
                            id="sl-e"
                            className="rg"
                            type="range"
                            min="0.3"
                            max="1.5"
                            step="0.01"
                            value={tela.f2?.vE}
                            onChange={tela.f2?.setE}
                            aria-valuetext={tela.f2?.tE}
                          />
                          <p style={{ margin: '0', fontSize: '14px', color: 'var(--tx2)' }}>De 0,3, solo bem fechado, a 1,5, argila muito mole.</p>
                        </div>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '10px' }}>
                            <label htmlFor="sl-s" style={{ fontSize: '16px', fontWeight: '600' }}>
                              Grau de saturação (S)
                            </label>
                            <output htmlFor="sl-s" style={{ fontSize: '22px', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>
                              {tela.f2?.tS}
                            </output>
                          </div>
                          <input
                            id="sl-s"
                            className="rg"
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={tela.f2?.vS}
                            onChange={tela.f2?.setS}
                            aria-valuetext={tela.f2?.tS}
                          />
                          <p style={{ margin: '0', fontSize: '14px', color: 'var(--tx2)' }}>De 0 %, solo seco, a 100 %, vazios cheios de água.</p>
                        </div>
                        <div>
                          <p style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: '600' }}>Exemplos</p>
                          <div role="group" aria-label="Exemplos" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {(tela.f2?.exs || []).map((k, i) => (
                              <button
                                key={i}
                                type="button"
                                className="ch"
                                aria-pressed={k.on}
                                onClick={k.ir}
                                style={{
                                  minHeight: '44px',
                                  padding: '0 18px',
                                  border: '0',
                                  borderRadius: '22px',
                                  background: 'var(--sf2)',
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
                        <p style={{ margin: '0', fontSize: '15px', color: 'var(--tx2)' }}>
                          Os grãos usados têm Gs de 2,65, valor comum para o quartzo.
                        </p>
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
                          gap: '16px',
                          flex: '1.1 1 420px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700', color: 'var(--ypt)' }}>
                          Diagrama de fases
                        </h2>
                        <div role="img" aria-label={tela.f2?.alt} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div style={{ display: 'flex', gap: '12px', fontSize: '16px', fontWeight: '700' }}>
                            <span style={{ flex: '1 1 0', textAlign: 'right', opacity: tela.f2?.opV }}>Volume</span>
                            <span style={{ flex: '0 0 min(46%, 210px)' }} />
                            <span style={{ flex: '1 1 0', opacity: tela.f2?.opM }}>Massa</span>
                          </div>
                          <div style={{ height: '250px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                            <div style={{ borderTop: '3px solid currentColor', display: 'flex', flexDirection: 'column' }}>
                              {(tela.f2?.blocos || []).map((b, i) => (
                                <div
                                  key={i}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'stretch',
                                    gap: '12px',
                                    height: `${b.h}px`,
                                    transition: 'height .5s cubic-bezier(.3,.8,.3,1)',
                                    opacity: b.op,
                                  }}
                                >
                                  <span
                                    style={{
                                      flex: '1 1 0',
                                      minWidth: '0',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      justifyContent: 'center',
                                      alignItems: 'flex-end',
                                      lineHeight: '1.1',
                                      opacity: tela.f2?.opV,
                                    }}
                                  >
                                    {b.vis ? (
                                      <>
                                        <span style={{ fontSize: '15px' }}>{b.lv}</span>
                                        <strong
                                          style={{ fontSize: '18px', fontWeight: '600', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
                                        >
                                          {b.vv}
                                        </strong>
                                      </>
                                    ) : null}
                                  </span>
                                  <span
                                    style={{
                                      flex: '0 0 min(46%, 210px)',
                                      boxSizing: 'border-box',
                                      border: '3px solid currentColor',
                                      borderTopWidth: '0',
                                      background: b.cor,
                                    }}
                                  />
                                  <span
                                    style={{
                                      flex: '1 1 0',
                                      minWidth: '0',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      justifyContent: 'center',
                                      lineHeight: '1.1',
                                      opacity: tela.f2?.opM,
                                    }}
                                  >
                                    {b.vis ? (
                                      <>
                                        <span style={{ fontSize: '15px' }}>{b.lv}</span>
                                        <strong
                                          style={{ fontSize: '18px', fontWeight: '600', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
                                        >
                                          {b.lm}
                                        </strong>
                                      </>
                                    ) : null}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <p style={{ margin: '6px 0 0', fontSize: '15px' }}>
                            O diagrama usa 1 m³ de sólidos. As partes apagadas não entram no índice escolhido.
                          </p>
                        </div>
                      </section>
                    </div>
                    <section
                      className="bz en2"
                      aria-label="Resultados"
                      aria-live="polite"
                      style={{ borderRadius: '28px', background: 'var(--bz)', color: '#ffffff', padding: 'clamp(14px, 1.8vw, 22px)' }}
                    >
                      {tela.f2tTem ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 22%), 1fr))', gap: '10px' }}>
                          {(tela.f2t || []).map((rt, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={rt.ir}
                              aria-pressed={rt.on}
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
                                {rt.temD ? (
                                  <span style={{ display: 'block', marginTop: '2px', fontSize: '14px', opacity: '.85' }}>{rt.d}</span>
                                ) : null}
                              </span>
                              <span style={{ whiteSpace: 'nowrap' }}>
                                <strong style={{ fontSize: 'clamp(22px, 6vw, 27px)', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>
                                  {rt.v}
                                </strong>{' '}
                                <span style={{ fontSize: '14px' }}>{rt.u}</span>
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : null}
                      {tela.f2tSem ? <p style={{ margin: '0', padding: '10px 6px', fontSize: '18px', lineHeight: '1.35' }}>{tela.vazio}</p> : null}
                    </section>
                    <section
                      className="en3"
                      aria-live="polite"
                      style={{
                        minWidth: '0',
                        boxSizing: 'border-box',
                        background: 'var(--sf)',
                        border: '2px solid var(--ln)',
                        borderRadius: '22px',
                        padding: 'clamp(16px, 2vw, 24px)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '18px 32px',
                        alignItems: 'center',
                      }}
                    >
                      <div style={{ flex: '1 1 320px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>{tela.f2?.nome}</h2>
                        <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.45' }}>{tela.f2?.frase}</p>
                        <p style={{ margin: '0', fontSize: '15px', color: 'var(--tx2)' }}>{tela.f2?.usaTxt}</p>
                      </div>
                      <div style={{ flex: '0 1 auto', display: 'flex', alignItems: 'center', gap: '18px' }}>
                        <div
                          role="group"
                          aria-label="O que o índice compara"
                          style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '6px', textAlign: 'center' }}
                        >
                          <span style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px' }}>
                            {(tela.f2?.num || []).map((c, i) => (
                              <span
                                key={i}
                                style={{
                                  padding: '3px 12px 4px',
                                  borderRadius: '10px',
                                  border: '2px solid currentColor',
                                  background: c.cor,
                                  color: c.fg,
                                  fontSize: '15px',
                                  fontWeight: '600',
                                }}
                              >
                                {c.n}
                              </span>
                            ))}
                          </span>
                          <strong style={{ fontSize: '17px', fontWeight: '600' }}>{tela.f2?.numT}</strong>
                          <span aria-hidden="true" style={{ alignSelf: 'stretch', height: '3px', borderRadius: '2px', background: 'var(--tx)' }} />
                          <strong style={{ fontSize: '17px', fontWeight: '600' }}>{tela.f2?.denT}</strong>
                          <span style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px' }}>
                            {(tela.f2?.den || []).map((c, i) => (
                              <span
                                key={i}
                                style={{
                                  padding: '3px 12px 4px',
                                  borderRadius: '10px',
                                  border: '2px solid currentColor',
                                  background: c.cor,
                                  color: c.fg,
                                  fontSize: '15px',
                                  fontWeight: '600',
                                }}
                              >
                                {c.n}
                              </span>
                            ))}
                          </span>
                        </div>
                        <span style={{ fontSize: '30px', fontWeight: '800', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                          {'= '}
                          {tela.f2?.valor}
                        </span>
                      </div>
                    </section>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {tela.temProx ? (
                        <button
                          type="button"
                          onClick={tela.vaiProx}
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
                          {tela.proxTxt}
                        </button>
                      ) : null}
                      {tela.temAnt ? (
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.vaiAnt}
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
                          {tela.antTxt}
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
                {tela.pCons ? (
                  <div className="en" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="en" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
                      <section
                        style={{
                          minWidth: '0',
                          boxSizing: 'border-box',
                          background: 'var(--sf)',
                          border: '2px solid var(--ln)',
                          borderRadius: '22px',
                          padding: 'clamp(16px, 2vw, 24px)',
                          flex: '1 1 380px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '18px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Adicione água</h2>
                        <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.45' }}>
                          Com pouca água, a argila fica dura e racha. Com mais água, dá para moldar. Com água demais, ela escorre.
                        </p>
                        <div>
                          <p style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: '600' }}>Solo</p>
                          <div role="group" aria-label="Solo" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {(tela.f3?.solos || []).map((k, i) => (
                              <button
                                key={i}
                                type="button"
                                className="ch"
                                aria-pressed={k.on}
                                onClick={k.ir}
                                style={{
                                  minHeight: '44px',
                                  padding: '0 18px',
                                  border: '0',
                                  borderRadius: '22px',
                                  background: k.bg,
                                  color: k.fg,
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
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '10px' }}>
                            <label htmlFor="sl-w" style={{ fontSize: '16px', fontWeight: '600' }}>
                              Umidade (w)
                            </label>
                            <output htmlFor="sl-w" style={{ fontSize: '22px', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>
                              {tela.f3?.tW}
                            </output>
                          </div>
                          <input
                            id="sl-w"
                            className="rg"
                            type="range"
                            min="0"
                            max="80"
                            step="1"
                            value={tela.f3?.vW}
                            onChange={tela.f3?.setW}
                            aria-valuetext={tela.f3?.tW}
                          />
                          <p style={{ margin: '0', fontSize: '14px', color: 'var(--tx2)' }}>Arraste e veja a amostra mudar de estado.</p>
                        </div>
                        <p style={{ margin: '0', fontSize: '16px' }}>{tela.f3?.plastTxt}</p>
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
                          gap: '16px',
                          flex: '1.15 1 420px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700', color: 'var(--ypt)' }} aria-live="polite">
                          {tela.f3?.t}
                        </h2>
                        <svg
                          viewBox="0 0 300 170"
                          role="img"
                          aria-label={tela.f3?.alt}
                          style={{ display: 'block', width: '100%', maxWidth: '420px', height: 'auto', margin: '0 auto' }}
                        >
                          <path d="M20 160H280" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                          {tela.f3?.semi ? (
                            <g>
                              <g className="fb" style={{ animation: 'ef-treme .35s .3s 2' }}>
                                <path
                                  d="M70 150L92 92L150 78L212 90L236 150Z"
                                  fill={tela.f3?.cor}
                                  stroke="currentColor"
                                  strokeWidth="4"
                                  strokeLinejoin="round"
                                />
                                <path
                                  d="M120 84L132 112L122 138M180 82L170 108L186 132L178 150M206 112L222 120"
                                  stroke="currentColor"
                                  strokeWidth="3"
                                  fill="none"
                                  strokeLinecap="round"
                                  style={{ animation: 'ef-partes .4s .9s backwards' }}
                                />
                                <path d="M246 146l10 4-6 6zM56 148l-9 3 5 5z" fill={tela.f3?.cor} stroke="currentColor" strokeWidth="2" />
                              </g>
                            </g>
                          ) : null}
                          {tela.f3?.plas ? (
                            <g>
                              <g style={{ animation: 'ef-rola .7s .1s cubic-bezier(.2,.8,.3,1) backwards' }}>
                                <rect x="56" y="118" width="196" height="30" rx="15" fill={tela.f3?.cor} stroke="currentColor" strokeWidth="4" />
                                <path d="M72 128H236" stroke="#ffffff" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round" />
                              </g>
                              <circle
                                cx="150"
                                cy="84"
                                r="24"
                                fill={tela.f3?.cor}
                                stroke="currentColor"
                                strokeWidth="4"
                                style={{ animation: 'ef-pop .5s .6s backwards' }}
                                className="fb"
                              />
                            </g>
                          ) : null}
                          {tela.f3?.liq ? (
                            <g>
                              <ellipse
                                cx="150"
                                cy="140"
                                rx="112"
                                ry="20"
                                fill={tela.f3?.cor}
                                stroke="currentColor"
                                strokeWidth="4"
                                className="fb"
                                style={{ animation: 'ef-espalha .9s cubic-bezier(.2,.8,.3,1) backwards' }}
                              />
                              <ellipse cx="120" cy="134" rx="34" ry="5" fill="#ffffff" opacity=".35" />
                              <path
                                d="M150 46c-8 12-12 18-12 24a12 12 0 0 0 24 0c0-6-4-12-12-24z"
                                fill={tela.f3?.cor}
                                stroke="currentColor"
                                strokeWidth="3"
                                className="fb"
                                style={{ animation: 'ef-pinga 1.4s .2s 3 ease-in both' }}
                              />
                            </g>
                          ) : null}
                        </svg>
                        <div role="img" aria-label={tela.f3?.altB} style={{ position: 'relative', margin: '50px 0 40px', height: '64px' }}>
                          <span
                            style={{
                              position: 'absolute',
                              top: '0',
                              bottom: '0',
                              transition: 'left .5s, width .5s',
                              color: '#14213d',
                              display: 'flex',
                              alignItems: 'flex-end',
                              justifyContent: 'center',
                              padding: '0 4px 9px',
                              boxSizing: 'border-box',
                              overflow: 'hidden',
                              fontSize: '16px',
                              fontWeight: '600',
                              left: '0',
                              width: tela.f3?.lp,
                              borderRadius: '16px 0 0 16px',
                              background: '#ffd9c7',
                            }}
                          >
                            Semissólido
                          </span>
                          <span
                            style={{
                              position: 'absolute',
                              top: '0',
                              bottom: '0',
                              transition: 'left .5s, width .5s',
                              color: '#14213d',
                              display: 'flex',
                              alignItems: 'flex-end',
                              justifyContent: 'center',
                              padding: '0 4px 9px',
                              boxSizing: 'border-box',
                              overflow: 'hidden',
                              fontSize: '16px',
                              fontWeight: '600',
                              left: tela.f3?.lp,
                              width: tela.f3?.ipw,
                              background: '#ff8a5c',
                            }}
                          >
                            Plástico
                          </span>
                          <span
                            style={{
                              position: 'absolute',
                              top: '0',
                              bottom: '0',
                              transition: 'left .5s, width .5s',
                              color: '#14213d',
                              display: 'flex',
                              alignItems: 'flex-end',
                              justifyContent: 'center',
                              padding: '0 4px 9px',
                              boxSizing: 'border-box',
                              overflow: 'hidden',
                              fontSize: '16px',
                              fontWeight: '600',
                              left: tela.f3?.ll,
                              right: '0',
                              borderRadius: '0 16px 16px 0',
                              background: '#8fd0f2',
                            }}
                          >
                            Líquido
                          </span>
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.f3?.lp,
                              top: 'calc(100% + 8px)',
                              transform: 'translateX(-50%)',
                              fontSize: '16px',
                              fontWeight: '600',
                              whiteSpace: 'nowrap',
                              transition: 'left .5s',
                            }}
                          >
                            {tela.f3?.lpt}
                          </span>
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.f3?.ll,
                              top: 'calc(100% + 8px)',
                              transform: 'translateX(-50%)',
                              fontSize: '16px',
                              fontWeight: '600',
                              whiteSpace: 'nowrap',
                              transition: 'left .5s',
                            }}
                          >
                            {tela.f3?.llt}
                          </span>
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.f3?.w,
                              top: '-10px',
                              height: '42px',
                              width: '5px',
                              marginLeft: '-2px',
                              borderRadius: '3px',
                              background: 'var(--yptx)',
                              transition: 'left .3s',
                            }}
                          />
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.f3?.w,
                              top: '-42px',
                              transform: `translateX(${tela.f3?.tw})`,
                              padding: '3px 12px 5px',
                              borderRadius: '12px',
                              background: 'var(--yptx)',
                              color: 'var(--yp)',
                              fontSize: '16px',
                              fontWeight: '600',
                              whiteSpace: 'nowrap',
                              transition: 'left .3s',
                            }}
                          >
                            {tela.f3?.wt}
                          </span>
                        </div>
                      </section>
                    </div>
                    <section
                      className="bz en2"
                      aria-label="Resultados"
                      aria-live="polite"
                      style={{ borderRadius: '28px', background: 'var(--bz)', color: '#ffffff', padding: 'clamp(14px, 1.8vw, 22px)' }}
                    >
                      {tela.f3tTem ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 22%), 1fr))', gap: '10px' }}>
                          {(tela.f3t || []).map((rt, i) => (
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
                                {rt.temD ? (
                                  <span style={{ display: 'block', marginTop: '2px', fontSize: '14px', opacity: '.85' }}>{rt.d}</span>
                                ) : null}
                              </span>
                              <span style={{ whiteSpace: 'nowrap' }}>
                                <strong style={{ fontSize: 'clamp(22px, 6vw, 27px)', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>
                                  {rt.v}
                                </strong>{' '}
                                <span style={{ fontSize: '14px' }}>{rt.u}</span>
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                      {tela.f3tSem ? <p style={{ margin: '0', padding: '10px 6px', fontSize: '18px', lineHeight: '1.35' }}>{tela.vazio}</p> : null}
                    </section>
                    <div className="en3" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
                      <section
                        style={{
                          minWidth: '0',
                          boxSizing: 'border-box',
                          background: 'var(--sf)',
                          border: '2px solid var(--ln)',
                          borderRadius: '22px',
                          padding: 'clamp(16px, 2vw, 24px)',
                          flex: '1 1 380px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '14px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Como se acha o LL</h2>
                        <svg viewBox="0 0 300 150" aria-hidden="true" style={{ display: 'block', width: '100%', maxWidth: '340px', height: 'auto' }}>
                          <rect x="30" y="112" width="240" height="26" rx="6" fill="currentColor" />
                          <path d="M250 112V58H272" stroke="currentColor" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="272" cy="58" r="9" fill="#ffc83d" stroke="currentColor" strokeWidth="4" />
                          <g className="fb" style={{ animation: 'ef-bate .55s .6s 6 ease-in' }}>
                            <path d="M70 104Q150 40 230 104Z" fill="#cfd7e8" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
                            <path d="M90 100Q150 62 210 100Z" fill="#b5623a" />
                            <rect
                              x="146"
                              y="64"
                              width="8"
                              height="38"
                              fill="#cfd7e8"
                              className="fb"
                              style={{ animation: 'ef-fechaR .5s 3.9s forwards' }}
                            />
                          </g>
                        </svg>
                        <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.45' }}>
                          O limite de liquidez é a umidade em que a ranhura aberta no solo se fecha em 13 mm com 25 golpes da concha do aparelho de
                          Casagrande (NBR 6459).
                        </p>
                        <div>
                          <Link
                            to={ROTAS.ensaiar}
                            className="cl"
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
                              display: 'inline-flex',
                              alignItems: 'center',
                              textDecoration: 'none',
                            }}
                          >
                            Ver o ensaio
                          </Link>
                        </div>
                      </section>
                      <section
                        style={{
                          minWidth: '0',
                          boxSizing: 'border-box',
                          background: 'var(--sf)',
                          border: '2px solid var(--ln)',
                          borderRadius: '22px',
                          padding: 'clamp(16px, 2vw, 24px)',
                          flex: '1 1 380px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '14px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Como se acha o LP</h2>
                        <svg viewBox="0 0 300 150" aria-hidden="true" style={{ display: 'block', width: '100%', maxWidth: '340px', height: 'auto' }}>
                          <rect x="20" y="108" width="260" height="22" rx="6" fill="#cfd7e8" stroke="currentColor" strokeWidth="4" />
                          <g style={{ animation: 'ef-vaivem 1s .5s 3 ease-in-out' }}>
                            <rect x="80" y="90" width="140" height="16" rx="8" fill="#b5623a" stroke="currentColor" strokeWidth="3" />
                          </g>
                          <path d="M126 90V106M168 90V106" stroke="#fff6df" strokeWidth="4" style={{ animation: 'ef-partes .3s 3.5s backwards' }} />
                          <path
                            d="M150 30V70M140 60L150 72L160 60"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <text x="166" y="46" fontSize="17" fontWeight="700" fill="currentColor">
                            3 mm
                          </text>
                        </svg>
                        <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.45' }}>
                          O limite de plasticidade é a umidade em que o rolinho de solo começa a se partir quando chega a 3 mm de diâmetro (NBR 7180).
                        </p>
                        <div>
                          <Link
                            to={ROTAS.ensaiar}
                            className="cl"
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
                              display: 'inline-flex',
                              alignItems: 'center',
                              textDecoration: 'none',
                            }}
                          >
                            Ver o ensaio
                          </Link>
                        </div>
                      </section>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {tela.temProx ? (
                        <button
                          type="button"
                          onClick={tela.vaiProx}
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
                          {tela.proxTxt}
                        </button>
                      ) : null}
                      {tela.temAnt ? (
                        <button
                          type="button"
                          className="cl"
                          onClick={tela.vaiAnt}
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
                          {tela.antTxt}
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
                {tela.pTeste ? (
                  <div className="en" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div
                      className="en"
                      style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))', gap: '16px' }}
                    >
                      {(tela.f4?.perg || []).map((q, i) => (
                        <section
                          key={i}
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
                          <h2 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700' }}>{q.t}</h2>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {(q.ops || []).map((o, i) => (
                              <button
                                key={i}
                                type="button"
                                aria-pressed={o.on}
                                disabled={o.dis}
                                onClick={o.ir}
                                style={{
                                  minHeight: '48px',
                                  padding: '10px 16px',
                                  border: '0',
                                  borderRadius: '14px',
                                  background: o.bg,
                                  color: o.fg,
                                  opacity: o.op,
                                  fontSize: '16px',
                                  fontWeight: '600',
                                  textAlign: 'left',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  gap: '10px',
                                }}
                              >
                                <span>{o.n}</span>
                                {o.temM ? <span style={{ flex: 'none', fontSize: '14px', fontWeight: '700' }}>{o.marca}</span> : null}
                              </button>
                            ))}
                          </div>
                          {q.feito ? (
                            <p
                              role="status"
                              style={{
                                margin: '0',
                                padding: '11px 14px',
                                borderRadius: '12px',
                                background: q.bgR,
                                color: q.cor,
                                fontSize: '16px',
                                lineHeight: '1.4',
                              }}
                            >
                              {q.res}
                            </p>
                          ) : null}
                        </section>
                      ))}
                    </div>
                    <section
                      className="bz en2"
                      aria-label="Resultados"
                      aria-live="polite"
                      style={{ borderRadius: '28px', background: 'var(--bz)', color: '#ffffff', padding: 'clamp(14px, 1.8vw, 22px)' }}
                    >
                      {tela.f4tTem ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 22%), 1fr))', gap: '10px' }}>
                          {(tela.f4t || []).map((rt, i) => (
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
                                {rt.temD ? (
                                  <span style={{ display: 'block', marginTop: '2px', fontSize: '14px', opacity: '.85' }}>{rt.d}</span>
                                ) : null}
                              </span>
                              <span style={{ whiteSpace: 'nowrap' }}>
                                <strong style={{ fontSize: 'clamp(22px, 6vw, 27px)', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>
                                  {rt.v}
                                </strong>{' '}
                                <span style={{ fontSize: '14px' }}>{rt.u}</span>
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                      {tela.f4tSem ? <p style={{ margin: '0', padding: '10px 6px', fontSize: '18px', lineHeight: '1.35' }}>{tela.txtSem4}</p> : null}
                    </section>
                    {tela.f4?.fim ? (
                      <p role="status" style={{ margin: '0', fontSize: '18px', fontWeight: '600' }}>
                        {tela.f4?.txtFim}
                      </p>
                    ) : null}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      <Link
                        to={ROTAS.indices}
                        style={{
                          minHeight: '44px',
                          padding: '0 18px',
                          border: '0',
                          borderRadius: '22px',
                          fontSize: '16px',
                          fontWeight: '600',
                          whiteSpace: 'nowrap',
                          display: 'inline-flex',
                          alignItems: 'center',
                          textDecoration: 'none',
                          background: 'var(--pri)',
                          color: '#ffffff',
                        }}
                      >
                        Ir para o cálculo
                      </Link>
                      <button
                        type="button"
                        className="cl"
                        onClick={tela.f4?.refaz}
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
                        Refazer o teste
                      </button>
                      <button
                        type="button"
                        className="cl"
                        onClick={tela.vaiAnt}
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
                        {tela.antTxt}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }
}
