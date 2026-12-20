import { Component } from 'react';
import { BarraLateral } from '../componentes/BarraLateral.jsx';
import { ListaSalvos } from '../componentes/ListaSalvos.jsx';
import { comRascunho } from '../logica/comRascunho.js';
import { baixarFigura } from '../componentes/baixarFigura.js';
import {
  CLARA,
  DESC_H,
  EX,
  FRAC,
  VAZIO,
  completa,
  faixaFr,
  grad,
  grafCarta,
  grafCurva,
  hrb,
  inicio,
  linhaA,
  nomeU,
  tempoTxt,
  uscs,
} from '../logica/granulometria.js';
import { BORDA, CINZA, ERRO, RED, casca, copia, fd, fm, num, pc, tem } from '../logica/comum.js';
import { ROTAS } from '../rotas.js';
import '../estilo/ferramentas.css';

class GranulometriaBase extends Component {
  state = {};
  // colar várias linhas da planilha numa célula preenche a coluna (ou as colunas) dali para baixo
  ouve() {
    if (this._ouve || typeof document === 'undefined') return;
    this._ouve = true;
    this.escuta('paste', (e) => {
      const alvo = e.target && e.target.closest ? e.target.closest('[data-cola]') : null,
        tx = e.clipboardData ? e.clipboardData.getData('text') : '';
      if (!alvo || !/[\n\t]/.test(tx.trim())) return;
      e.preventDefault();
      const [i0, k0] = alvo.dataset.cola.split('-'),
        ks = ['t', 'T', 'L'],
        C = this._C,
        sed = C.sed.map((x) => ({ ...x }));
      tx.replace(/\r/g, '')
        .replace(/\n+$/, '')
        .split('\n')
        .forEach((l, j) => {
          const i = Number(i0) + j;
          while (sed.length <= i) sed.push({ t: '', T: '', L: '' });
          l.split('\t').forEach((v, q) => {
            const k = ks[ks.indexOf(k0) + q];
            if (k) sed[i][k] = v.trim().replace('.', ',');
          });
        });
      this.setState({ c: { ...C, sed } });
    });
  }
  renderVals() {
    const s = { ...(this._i = this._i || inicio(this.props || {})), ...this.state },
      set = (o) => this.setState(o),
      S = s.s,
      Lm = s.l,
      C0 = (this._C = s.c);
    const campo = (grp, k, n, u, h, ph = '', max) => {
      const raw = s[grp][k],
        v = num(raw),
        ruim = v !== null && (isNaN(v) || (max !== undefined && v > max));
      return {
        id: 'g-' + grp + k,
        hid: 'gh-' + grp + k,
        n,
        u,
        ph,
        v: raw,
        ruim,
        h: ruim ? (isNaN(v) ? 'Use só números, como 12,5.' : 'Precisa ficar entre 0 e ' + max + '.') : h,
        hc: ruim ? RED : CINZA,
        bd: ruim ? ERRO : BORDA,
        set: (e) => set({ [grp]: { ...s[grp], [k]: e.target.value } }),
      };
    };
    // limites, iguais nas duas versões
    const LL = num(Lm.ll),
      LP = num(Lm.lp),
      np = !!Lm.np;
    const camposL = [
      campo('l', 'll', 'Limite de liquidez, LL', '%', 'Casagrande, a 25 golpes'),
      campo('l', 'lp', 'Limite de plasticidade, LP', '%', 'Rolinho de 3 mm'),
    ];
    const IPb = tem(LL) && tem(LP) ? LL - LP : null,
      invL = IPb !== null && IPb < 0;
    const IP = !np && IPb !== null && !invL ? IPb : null,
      LLc = !np && IP !== null ? LL : null;
    const saiL = [
      { n: 'Índice de plasticidade, IP', v: np ? 'Não plástico' : IP !== null ? fm(IP, 0) + '%' : '–' },
      { n: 'Na carta', v: np ? '–' : IP !== null ? (IP >= linhaA(LL) ? 'Acima da linha A' : 'Abaixo da linha A') : '–' },
    ];
    const ca = grafCarta(LLc, IP, np, invL ? 'O LP está maior que o LL.' : '');
    const lims = { LL: LLc, IP, np };
    // ---------- simplificada
    const fr = {};
    FRAC.forEach(([k]) => (fr[k] = num(S[k])));
    const NOMEF = {
      pd: ['Pedregulho', '2 a 60 mm'],
      ag: ['Areia grossa', '0,6 a 2 mm'],
      am: ['Areia média', '0,2 a 0,6 mm'],
      af: ['Areia fina', '0,06 a 0,2 mm'],
      si: ['Silte', '0,002 a 0,06 mm'],
      ar: ['Argila', 'Menor que 0,002 mm'],
    };
    const camposF = ['pd', 'ag', 'am', 'af', 'si', 'ar'].map((k) => campo('s', k, NOMEF[k][0], '%', NOMEF[k][1], '', 100));
    const okF = FRAC.filter(([k]) => tem(fr[k])),
      soma = okF.reduce((a, [k]) => a + fr[k], 0),
      todas = okF.length === 6;
    const cp = {
      seg: ['ar', 'si', 'af', 'am', 'ag', 'pd']
        .filter((k) => tem(fr[k]) && fr[k] > 0)
        .map((k) => ({ w: pc((fr[k] / Math.max(soma, 100)) * 100), bg: CLARA[k], t: fr[k] / Math.max(soma, 100) > 0.08 ? fm(fr[k], 0) + '%' : '' })),
      txt: !okF.length
        ? 'Preencha as frações para ver a composição.'
        : Math.abs(soma - 100) < 0.51
          ? 'Soma 100%'
          : todas
            ? 'A soma deu ' + fm(soma, 1) + '%. Precisa fechar 100%.'
            : 'Soma até agora: ' + fm(soma, 1) + '%',
      c: okF.length && todas && Math.abs(soma - 100) >= 0.51 ? RED : okF.length && Math.abs(soma - 100) < 0.51 ? 'var(--tx)' : CINZA,
      alt: 'Composição: ' + okF.map(([k, n]) => n + ' ' + fm(fr[k], 0) + '%').join(', '),
    };
    const camposP = [
      campo('s', 'p10', 'nº 10', '%', '2,0 mm', '', 100),
      campo('s', 'p40', 'nº 40', '%', '0,42 mm', '', 100),
      campo('s', 'p200', 'nº 200', '%', '0,075 mm', '', 100),
    ];
    // as peneiras e as frações descrevem o mesmo solo: avisa quando não batem
    if (Math.abs(soma - 100) < 0.51) {
      const a = (k) => num(S[k]) || 0,
        fi = a('si') + a('ar'),
        av = (c, lo, hi) => {
          const v = num(c.v);
          if (c.ruim || !tem(v) || (v >= lo - 1.01 && v <= hi + 1.01)) return;
          c.h = hi - lo < 0.01 ? 'Pelas frações, seria ' + fm(lo, 0) + '%' : 'Pelas frações, de ' + fm(lo, 0) + ' a ' + fm(hi, 0) + '%';
          c.hc = RED;
        };
      av(camposP[0], 100 - a('pd'), 100 - a('pd'));
      av(camposP[1], fi + a('af'), 100 - a('pd') - a('ag'));
      av(camposP[2], fi, fi + a('af'));
    }
    const camposD = [
      campo('s', 'd10', 'D10', 'mm', 'Passa 10%'),
      campo('s', 'd30', 'D30', 'mm', 'Passa 30%'),
      campo('s', 'd60', 'D60', 'mm', 'Passa 60%'),
    ];
    const d10 = num(S.d10),
      d30 = num(S.d30),
      d60 = num(S.d60),
      CuS = tem(d10) && tem(d60) && d10 > 0 ? d60 / d10 : null,
      CcS = CuS !== null && tem(d30) ? d30 ** 2 / (d10 * d60) : null;
    const saiD = [
      { n: 'Coeficiente de uniformidade, Cu', v: CuS !== null ? fm(CuS, CuS >= 100 ? 0 : 1) : '–' },
      { n: 'Coeficiente de curvatura, Cc', v: CcS !== null ? fm(CcS, 2) : '–' },
    ];
    const P200s = num(S.p200),
      Fs = tem(P200s) ? P200s : tem(fr.si) && tem(fr.ar) ? fr.si + fr.ar : null;
    const Gs_ = tem(fr.pd) ? fr.pd : null,
      Ss_ = tem(fr.ag) && tem(fr.am) && tem(fr.af) ? fr.ag + fr.am + fr.af : null;
    // ---------- completa
    const R = completa(C0),
      CuC = R.D.d10 && R.D.d60 ? R.D.d60 / R.D.d10 : null,
      CcC = CuC !== null && R.D.d30 ? R.D.d30 ** 2 / (R.D.d10 * R.D.d60) : null;
    const comp = s.modo === 'completa';
    const U = comp
      ? uscs({ F: R.P200, G: R.temCurva ? 100 - R.P4 : null, S: R.temCurva ? R.P4 - R.P200 : null, Cu: CuC, Cc: CcC, ...lims })
      : uscs({ F: Fs, G: Gs_, S: Ss_, Cu: CuS, Cc: CcS, ...lims });
    const H = comp ? hrb({ P10: R.P10, P40: R.P40, P200: R.P200, ...lims }) : hrb({ P10: num(S.p10), P40: num(S.p40), P200: Fs, ...lims });
    if (comp && !R.temCurva) {
      U.falta = 'Complete o peneiramento para ter a curva.';
      H.falta = U.falta;
      U.passos = [];
      H.passos = [];
    }
    const cls = [];
    if (U.cod) cls.push({ n: 'SUCS (USCS)', v: U.cod, d: nomeU(U.cod) });
    if (H.cod) cls.push({ n: 'HRB (AASHTO)', v: H.cod, d: DESC_H[H.cod] });
    if (H.cod) cls.push({ n: 'Índice de grupo', v: String(H.IG), d: '' });
    if (H.cod) cls.push({ n: 'Como subleito', v: H.bom ? 'Excelente a bom' : 'Regular a mau', d: '' });
    const grC = comp ? grad(CuC, CcC) : grad(CuS, CcS);
    if (grC && comp) cls.push({ n: 'Graduação', v: grC.split(', ')[1].replace(/^./, (x) => x.toUpperCase()), d: grC.split(', ')[0] });
    const frC = comp ? R.fr : fr,
      fx = faixaFr(frC);
    const cl = {
      tem: cls.length > 0,
      cls,
      ...fx,
      temF: comp ? R.temCurva : todas,
      t: U.cod ? nomeU(U.cod) : H.cod ? DESC_H[H.cod] : 'Classificação do solo',
      p: U.cod && H.cod ? 'SUCS ' + U.cod + ' e HRB ' + H.cod + ', com índice de grupo ' + H.IG + '.' : U.falta || H.falta || '',
    };
    const pp = (l) => l.map(([t, f]) => ({ t, f }));
    // etapas da completa
    const nG = R.G.filter((r) => tem(r.m)).length + R.F.filter((r) => tem(r.m)).length,
      nS = R.S.filter((r) => r.ok).length,
      ruimPen = R.av.length > 0 || R.G.concat(R.F).some((r) => r.ruim) || Object.keys(R.err).length > 0;
    const okPen = R.temCurva && !ruimPen,
      okSed = C0.semSed || nS >= 4,
      okLim = np || IP !== null;
    const et = [
      ['pen', 'Peneiramento', okPen, ruimPen, !tem(R.Mt) ? 'Falta a massa total' : nG + ' de 13 peneiras'],
      ['sed', 'Sedimentação', okSed, R.S.some((r) => r.ruim), C0.semSed ? 'Não feita' : nS + ' leituras'],
      ['lim', 'Limites', okLim, invL, np ? 'Não plástico' : IP !== null ? 'LL ' + fm(LL, 0) + ' e LP ' + fm(LP, 0) : 'Falta LL e LP'],
      ['res', 'Resultados', false, false, 'Resumo para entregar'],
    ];
    const etapas = et.map(([k, n, ok, ruim, t], i) => {
      const on = s.etapa === k;
      return {
        n,
        s: t,
        ir: () => set({ etapa: k }),
        cur: on ? 'step' : 'false',
        m: ruim ? '!' : ok ? '✓' : String(i + 1),
        k: ok && !ruim ? 'mk' : '',
        bg: on ? 'var(--on)' : 'var(--sf2)',
        fg: on ? '#ffffff' : 'var(--tx)',
        sc: on ? '#ffffff' : ruim ? RED : CINZA,
        mb: ruim ? '#ff8a5c' : ok ? '#ffc83d' : on ? '#ffffff' : 'var(--sf)',
        mc: ruim || ok || on ? '#14213d' : 'var(--tx)',
      };
    });
    const linha = (lista, chave, al) =>
      lista.map((r, i) => ({
        n: r.n,
        d: String(r.d).replace('.', ','),
        ac: r.ac !== null ? fm(r.ac, 1) + '%' : '–',
        p: r.P !== null ? fm(r.P, 1) + '%' : '–',
        c0: [
          {
            al: 'Massa retida na peneira ' + r.n,
            v: C0[chave][i],
            bd: r.ruim ? ERRO : BORDA,
            set: (e) => set({ c: { ...C0, [chave]: C0[chave].map((x, j) => (j === i ? e.target.value : x)) } }),
          },
        ],
      }));
    const cc = (k, n, u, h, ph) => campo('c', k, n, u, h, ph);
    const camposT = [
        cc('mt', 'Massa total da amostra', 'g', 'Como foi pesada'),
        cc('h', 'Umidade higroscópica', '%', 'Vazio se a amostra já está seca'),
      ],
      camposS = [cc('ms', 'Massa da amostra parcial', 'g', 'Parte que passou na nº 10')];
    const camposG = [cc('gs', 'Gs dos grãos', '', 'Do picnômetro. Perto de 2,65 nas areias')],
      E = R.E,
      e0 = C0.eq,
      setE = (o) => set({ c: { ...C0, eq: { ...e0, ...o } } });
    const ce = (k, n, u, h, ph = '') => {
      const v = num(e0[k]),
        ruim = v !== null && isNaN(v);
      return {
        id: 'ge-' + k,
        hid: 'geh-' + k,
        n,
        u,
        ph,
        v: e0[k],
        ruim,
        h: ruim ? 'Use só números, como 12,5.' : h,
        hc: ruim ? RED : CINZA,
        bd: ruim ? ERRO : BORDA,
        set: (ev) => setE({ [k]: ev.target.value }),
      };
    };
    const eqp = {
      aberto: s.eqA,
      fechado: !s.eqA,
      nome: e0.nome,
      setNome: (ev) => setE({ nome: ev.target.value }),
      tit: e0.nome.trim() || 'Densímetro e proveta',
      bt: s.eqA ? 'Fechar' : 'Editar calibração',
      troca: () => set({ eqA: !s.eqA }),
      alt: [
        ce('x1', 'Leitura na marca 1', '', 'Ex.: 0,995'),
        ce('y1', 'Altura de queda 1', 'cm', 'Até o centro do bulbo'),
        ce('x2', 'Leitura na marca 2', '', 'Ex.: 1,050'),
        ce('y2', 'Altura de queda 2', 'cm', 'Até o centro do bulbo'),
      ],
      prov: [
        ce('dv', 'Volume entre dois traços', 'cm³', 'Da proveta'),
        ce('dh', 'Distância entre os traços', 'cm', 'Medida com régua'),
        ce('vd', 'Volume do densímetro', 'cm³', 'Perto da massa em gramas'),
      ],
      men: [ce('men', 'Correção do menisco', '', 'Somada à leitura. Vazio: zero', '0,0012')],
      ld: [ce('ld', 'Leitura Ld', '', 'Na água com defloculante', '1,0010')],
      modos: [
        ['fixo', 'Valor fixo'],
        ['temp', 'Pela temperatura'],
      ].map(([k, n]) => ({
        n,
        on: e0.modo === k ? 'true' : 'false',
        bg: e0.modo === k ? 'var(--on)' : 'transparent',
        fg: e0.modo === k ? '#ffffff' : 'var(--tx)',
        ir: () => setE({ modo: k }),
      })),
      fixo: e0.modo !== 'temp',
      temp: e0.modo === 'temp',
      cal: e0.cal.map((c, i) => {
        const up = (k) => (ev) => setE({ cal: e0.cal.map((x, j) => (j === i ? { ...x, [k]: ev.target.value } : x)) }),
          bd = (v) => (v !== '' && isNaN(num(v)) ? ERRO : BORDA);
        return {
          T: c.T,
          L: c.L,
          st: up('T'),
          sl: up('L'),
          bt: bd(c.T),
          bl: bd(c.L),
          at: 'Temperatura do ponto ' + (i + 1),
          al: 'Leitura do ponto ' + (i + 1),
        };
      }),
      res: [
        { n: 'Altura de queda', v: E.okA ? fm(num(e0.y1), 1) + ' a ' + fm(num(e0.y2), 1) + ' cm' : 'falta preencher' },
        { n: 'Depois de 2 min', v: E.cor > 0 ? '− ' + fm(E.cor, 2) + ' cm' : 'sem desconto' },
        { n: 'Leitura Ld', v: e0.modo === 'temp' ? (E.ok ? 'pela temperatura' : 'falta calibrar') : e0.ld || 'falta preencher' },
        { n: 'Menisco', v: E.men ? '+ ' + fm(E.men, 4) : 'sem correção' },
      ],
    };
    const meuEq = [EX.sc.c.eq, EX.zb.c.eq].map((q) => ({
      n: q.nome,
      on: q.nome === e0.nome ? 'true' : 'false',
      bd: q.nome === e0.nome ? 'var(--pri)' : 'var(--ln)',
      ir: () => set({ c: { ...C0, eq: copia(q) } }),
    }));
    const upd = (i, k) => (e) => {
      const tx = e.target.value.replace(/\r/g, ''); // colar uma coluna ou um bloco da planilha preenche as linhas de baixo
      set({ c: { ...C0, sed: C0.sed.map((x, j) => (j === i ? { ...x, [k]: tx } : x)) } });
    };
    const [hh, mm] = (C0.hi || '08:00').split(':').map(Number),
      rel = (t) => {
        if (!tem(t)) return '–';
        const s0 = Math.round(hh * 3600 + mm * 60 + t * 60),
          d = Math.floor(s0 / 86400),
          h = Math.floor((s0 % 86400) / 3600),
          m = Math.floor((s0 % 3600) / 60),
          sg = s0 % 60;
        return (
          String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + (sg ? ':' + String(sg).padStart(2, '0') : '') + (d ? ' +' + d + ' d' : '')
        );
      };
    const sedL = R.S.map((r, i) => {
      const x = C0.sed[i],
        b = (v) => (v !== '' && isNaN(num(v)) ? ERRO : BORDA);
      return {
        d: r.ok ? fd(r.d) : '–',
        p: r.ok ? fm(r.P, 1) + '%' : '–',
        hr: rel(r.t),
        tt: tempoTxt(r.t),
        tira: 'Remover a leitura de ' + (tempoTxt(r.t) || 'tempo vazio'),
        del: () => set({ c: { ...C0, sed: C0.sed.filter((_, j) => j !== i) } }),
        c0: [{ al: 'Tempo da leitura ' + (i + 1) + ', em minutos', v: x.t, bd: b(x.t), set: upd(i, 't'), p: i + '-t' }],
        c1: [{ al: 'Temperatura da leitura ' + (i + 1), v: x.T, bd: b(x.T), set: upd(i, 'T'), p: i + '-T' }],
        c2: [{ al: 'Leitura do densímetro ' + (i + 1), v: x.L, bd: b(x.L), set: upd(i, 'L'), p: i + '-L' }],
      };
    });
    // coisas que não podem acontecer numa sedimentação
    const bons = R.S.filter((r) => r.ok).sort((a, b) => a.t - b.t),
      avS = [];
    for (let i = 1; i < bons.length; i++)
      if (bons[i].P > bons[i - 1].P + 0.3) {
        avS.push(
          'O passante subiu de ' +
            fm(bons[i - 1].P, 1) +
            '% em ' +
            tempoTxt(bons[i - 1].t) +
            ' para ' +
            fm(bons[i].P, 1) +
            '% em ' +
            tempoTxt(bons[i].t) +
            '. Ele só pode cair com o tempo: confira a leitura e a temperatura.',
        );
        break;
      }
    if (bons.length >= 5 && bons.every((r) => r.L === bons[0].L))
      avS.push('Todas as leituras são ' + fm(bons[0].L, 4) + '. Confira se o densímetro não mudou mesmo de posição.');
    if (bons.some((r) => r.P > (R.F.length && R.F[R.F.length - 1].P !== null ? R.F[R.F.length - 1].P : 100) + 2))
      avS.push('A sedimentação começa acima do passante na nº 200. Confira Ld, o menisco e a massa da amostra parcial.');
    const faltaT = C0.sed.some((x, i) => x.T === '' && i > 0);
    const txtSed = C0.semSed
      ? ''
      : !R.temCurva && R.N === null
        ? 'A sedimentação usa o passante na nº 10. Complete o peneiramento grosso primeiro.'
        : !tem(num(C0.gs))
          ? 'Preencha o Gs dos grãos para calcular as leituras.'
          : !E.ok
            ? 'Complete a calibração do densímetro para calcular as leituras.'
            : '';
    const cg = grafCurva(
      R.curva,
      R.D,
      R.temCurva,
      !tem(R.Mt) ? 'Preencha a massa total e as massas retidas.' : 'Complete as peneiras para traçar a curva.',
    );
    const sem = (v) => v === null || v === undefined;
    const tabD = [
      ['D10', R.D.d10],
      ['D30', R.D.d30],
      ['D60', R.D.d60],
    ]
      .map(([n, d]) => ({ n: 'Diâmetro ' + n, v: d ? fd(d) + ' mm' : R.temCurva ? 'Abaixo do último ponto' : '–' }))
      .concat(
        [
          { n: 'Coeficiente de uniformidade, Cu', v: CuC !== null ? fm(CuC, 1) : '–' },
          { n: 'Coeficiente de curvatura, Cc', v: CcC !== null ? fm(CcC, 2) : '–' },
          { n: 'Graduação', v: grC && comp ? grC.split(', ')[0] : '–' },
        ],
        [
          ['nº 4', R.P4],
          ['nº 10', R.P10],
          ['nº 40', R.P40],
          ['nº 200', R.P200],
        ].map(([n, v]) => ({ n: 'Passa na ' + n, v: sem(v) ? '–' : fm(v, 1) + '%' })),
      );
    const fR = [];
    if (!okPen) fR.push('peneiramento');
    if (!okSed) fR.push('sedimentação');
    if (!okLim) fR.push('limites');
    // exemplos e limpar
    const carrega = (x) => {
      const b = copia(x);
      set({ s: b.s, l: b.l, c: b.c, ex: false, limpando: false });
    };
    const modos = [
      ['simples', 'Simplificada'],
      ['completa', 'Completa'],
    ].map(([k, n]) => {
      const on = s.modo === k;
      return { n, ir: () => set({ modo: k }), on: on ? 'true' : 'false', bg: on ? 'var(--on)' : 'transparent', fg: on ? '#ffffff' : 'var(--tx)' };
    });
    return {
      ...casca(this, this.props || {}),
      modos,
      eS: !comp,
      eC: comp,
      subt: comp ? 'Peneiramento e sedimentação, NBR 7181, com a classificação no fim' : 'Classificação SUCS e HRB a partir das frações do solo',
      camposF,
      cp,
      camposP,
      camposD,
      saiD,
      camposL,
      saiL,
      plast: !np,
      np,
      trocaNP: () => set({ l: { ...Lm, np: !np } }),
      avisoLim: invL,
      txtLim: 'O LP ficou maior que o LL. Confira os dois valores.',
      ca,
      cg,
      cl,
      pu: pp(U.passos),
      ph: pp(H.passos),
      fu: !!U.falta,
      fuT: U.falta || '',
      fh: !!H.falta,
      fhT: H.falta || '',
      etapas,
      ePen: s.etapa === 'pen',
      eSed: s.etapa === 'sed',
      eLim: s.etapa === 'lim',
      eRes: s.etapa === 'res',
      camposT,
      camposS,
      grossoL: linha(R.G, 'g'),
      finoL: linha(R.F, 'f'),
      txtN: R.N !== null ? 'Passa na nº 10: ' + fm(R.N, 1) + '%' : 'Usam o que passou na nº 10',
      avisoPen: R.av.length > 0,
      txtPen: R.av,
      semSed: !!C0.semSed,
      comSed: !C0.semSed,
      trocaSed: () => set({ c: { ...C0, semSed: !C0.semSed } }),
      camposG,
      sedL,
      eqp,
      meuEq,
      hi: C0.hi,
      setHi: (e) => set({ c: { ...C0, hi: e.target.value || '08:00' } }),
      temAvS: avS.length > 0 && !C0.semSed,
      avS,
      faltaT,
      repT: () => {
        let u = '';
        set({
          c: {
            ...C0,
            sed: C0.sed.map((x) => {
              u = x.T || u;
              return { ...x, T: u };
            }),
          },
        });
      },
      maisSed: () => set({ c: { ...C0, sed: [...C0.sed, { t: '', T: '', L: '' }] } }),
      avisoSed: !!txtSed,
      txtSed,
      tabD,
      faltaR: fR.length > 0,
      txtR: 'Ainda falta completar: ' + fR.join(', ') + '.',
      vaiPen: () => set({ etapa: 'pen' }),
      imprime: () => window.print(),
      salvaG: baixarFigura,
      salvaC: baixarFigura,
      limpando: s.limpando,
      normal: !s.limpando,
      pedeLimpar: () => set({ limpando: true }),
      naoLimpa: () => set({ limpando: false }),
      limpa: () => set({ ...(comp ? { c: copia(VAZIO.c) } : { s: copia(VAZIO.s) }), l: copia(VAZIO.l), limpando: false }),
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
        set({ meus: [...s.meus, copia({ nome: s.nomeEx.trim(), txt: 'Guardado por você.', cor: '#1d4fc4', s: s.s, l: s.l, c: s.c })], nomeEx: '' }),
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
            <BarraLateral tela={tela} atual={ROTAS.granulometria} />
            <main
              style={{ flex: '1 1 0', minWidth: '0', boxSizing: 'border-box', padding: 'clamp(16px, 2.2vw, 30px) clamp(14px, 2.2vw, 30px) 36px' }}
            >
              <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px 24px' }}>
                  <div style={{ minWidth: '0' }}>
                    <h1 style={{ margin: '0', fontSize: 'clamp(32px, 7vw, 42px)', lineHeight: '1.05', fontWeight: '800' }}>Granulometria</h1>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                    <div
                      role="group"
                      aria-label="Versão"
                      style={{ display: 'flex', gap: '4px', padding: '4px', borderRadius: '24px', background: 'var(--sf2)' }}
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
                    {tela.limpando ? (
                      <span role="alert" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                        <span>Apagar os dados desta versão?</span>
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
                {tela.eS ? (
                  <div className="en" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
                      <div style={{ flex: '1.1 1 500px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <section
                          style={{
                            minWidth: '0',
                            boxSizing: 'border-box',
                            background: 'var(--sf)',
                            border: '2px solid var(--ln)',
                            borderRadius: '22px',
                            padding: 'clamp(16px, 2vw, 24px)',
                            flex: 'none',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                          }}
                        >
                          <div>
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Frações do solo</h2>
                            <p style={{ margin: '3px 0 0', fontSize: '16px', color: 'var(--tx2)' }}>Escala da ABNT</p>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(136px, 30%), 1fr))', gap: '14px 16px' }}>
                            {(tela.camposF || []).map((c, i) => (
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
                                    inputMode="decimal"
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
                                      padding: '0 52px 0 14px',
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
                          <div>
                            <div
                              role="img"
                              aria-label={tela.cp?.alt}
                              style={{ display: 'flex', height: '44px', borderRadius: '12px', overflow: 'hidden', background: 'var(--sf2)' }}
                            >
                              {(tela.cp?.seg || []).map((f, i) => (
                                <span
                                  key={i}
                                  style={{
                                    flex: 'none',
                                    width: f.w,
                                    boxSizing: 'border-box',
                                    padding: '0 4px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    overflow: 'hidden',
                                    background: f.bg,
                                    color: '#14213d',
                                    fontSize: '15px',
                                    fontWeight: '600',
                                    whiteSpace: 'nowrap',
                                    transition: 'width .4s',
                                  }}
                                >
                                  {f.t}
                                </span>
                              ))}
                            </div>
                            <p style={{ margin: '8px 0 0', fontSize: '16px', fontWeight: '600', color: tela.cp?.c }}>{tela.cp?.txt}</p>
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
                            flex: 'none',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                          }}
                        >
                          <div>
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Peneiras e diâmetros</h2>
                            <p style={{ margin: '3px 0 0', fontSize: '16px', color: 'var(--tx2)' }}>Tirados da curva granulométrica</p>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <h3 style={{ margin: '0', fontSize: '19px', fontWeight: '700' }}>Passante na peneira</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(110px, 28%), 1fr))', gap: '14px 16px' }}>
                              {(tela.camposP || []).map((c, i) => (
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
                                      inputMode="decimal"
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
                                        padding: '0 52px 0 14px',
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
                          <div
                            style={{ borderTop: '2px solid var(--ln)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
                          >
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '2px 12px' }}>
                              <h3 style={{ margin: '0', fontSize: '19px', fontWeight: '700' }}>Diâmetros efetivos</h3>
                              <span style={{ fontSize: '15px', color: 'var(--tx2)' }}>Só pedidos quando quase não há finos</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(110px, 28%), 1fr))', gap: '14px 16px' }}>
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
                                      inputMode="decimal"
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
                                        padding: '0 52px 0 14px',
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
                            <ul style={{ margin: '0', padding: '0', listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                              {(tela.saiD || []).map((o, i) => (
                                <li
                                  key={i}
                                  style={{
                                    flex: '1 1 170px',
                                    minWidth: '0',
                                    boxSizing: 'border-box',
                                    padding: '11px 15px 12px',
                                    borderRadius: '14px',
                                    background: 'var(--sf2)',
                                    lineHeight: '1.25',
                                  }}
                                >
                                  <span style={{ display: 'block', fontSize: '15px', color: 'var(--tx2)' }}>{o.n}</span>
                                  <span
                                    style={{
                                      display: 'block',
                                      marginTop: '2px',
                                      fontSize: '20px',
                                      fontWeight: '700',
                                      fontVariantNumeric: 'tabular-nums',
                                    }}
                                  >
                                    {o.v}
                                  </span>
                                </li>
                              ))}
                            </ul>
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
                            flex: 'none',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                          }}
                        >
                          <div>
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Limites de consistência</h2>
                            <p style={{ margin: '3px 0 0', fontSize: '16px', color: 'var(--tx2)' }}>Só para a parte fina do solo</p>
                          </div>
                          <label htmlFor="np" style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '44px', fontSize: '17px' }}>
                            <input
                              id="np"
                              type="checkbox"
                              checked={tela.np}
                              onChange={tela.trocaNP}
                              style={{ flex: 'none', width: '24px', height: '24px', margin: '0', accentColor: 'var(--lk)' }}
                            />
                            <span>Solo não plástico</span>
                          </label>
                          {tela.plast ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(130px, 40%), 1fr))', gap: '14px 16px' }}>
                              {(tela.camposL || []).map((c, i) => (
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
                                      inputMode="decimal"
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
                                        padding: '0 52px 0 14px',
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
                          {tela.avisoLim ? (
                            <p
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
                              {tela.txtLim}
                            </p>
                          ) : null}
                          <ul style={{ margin: '0', padding: '0', listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                            {(tela.saiL || []).map((o, i) => (
                              <li
                                key={i}
                                style={{
                                  flex: '1 1 170px',
                                  minWidth: '0',
                                  boxSizing: 'border-box',
                                  padding: '11px 15px 12px',
                                  borderRadius: '14px',
                                  background: 'var(--sf2)',
                                  lineHeight: '1.25',
                                }}
                              >
                                <span style={{ display: 'block', fontSize: '15px', color: 'var(--tx2)' }}>{o.n}</span>
                                <span
                                  style={{
                                    display: 'block',
                                    marginTop: '2px',
                                    fontSize: '20px',
                                    fontWeight: '700',
                                    fontVariantNumeric: 'tabular-nums',
                                  }}
                                >
                                  {o.v}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      </div>
                      <div className="dir" style={{ flex: '1 1 420px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <section
                          className="en"
                          aria-live="polite"
                          style={{
                            borderRadius: '28px',
                            background: 'var(--bz)',
                            color: '#ffffff',
                            padding: 'clamp(18px, 2.4vw, 30px)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '18px',
                          }}
                        >
                          <div>
                            <h2 style={{ margin: '0', fontSize: 'clamp(26px, 5vw, 34px)', lineHeight: '1.1', fontWeight: '700' }}>{tela.cl?.t}</h2>
                            <p style={{ margin: '6px 0 0', fontSize: '18px', lineHeight: '1.35' }}>{tela.cl?.p}</p>
                          </div>
                          {tela.cl?.temF ? (
                            <div>
                              <div
                                role="img"
                                aria-label={tela.cl?.falt}
                                style={{ display: 'flex', height: '52px', borderRadius: '14px', overflow: 'hidden', background: '#ffffff33' }}
                              >
                                {(tela.cl?.fb || []).map((f, i) => (
                                  <span
                                    key={i}
                                    style={{
                                      flex: 'none',
                                      width: f.w,
                                      boxSizing: 'border-box',
                                      padding: '0 4px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      overflow: 'hidden',
                                      background: f.bg,
                                      color: '#14213d',
                                      fontSize: '15px',
                                      fontWeight: '600',
                                      whiteSpace: 'nowrap',
                                      animation: `ef-cresce .5s ${f.dl} backwards`,
                                    }}
                                  >
                                    {f.t}
                                  </span>
                                ))}
                              </div>
                              <ul
                                style={{
                                  margin: '10px 0 0',
                                  padding: '0',
                                  listStyle: 'none',
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '6px 18px',
                                  fontSize: '16px',
                                  lineHeight: '1.3',
                                }}
                              >
                                {(tela.cl?.fl || []).map((f, i) => (
                                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span
                                      aria-hidden="true"
                                      style={{ flex: 'none', width: '14px', height: '14px', borderRadius: '4px', background: f.bg }}
                                    />
                                    <span>
                                      {f.n} <strong style={{ fontWeight: '600', fontVariantNumeric: 'tabular-nums' }}>{f.v}</strong>
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                          {tela.cl?.tem ? (
                            <dl style={{ margin: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                              {(tela.cl?.cls || []).map((c, i) => (
                                <div
                                  key={i}
                                  style={{
                                    borderRadius: '16px',
                                    background: 'var(--tl)',
                                    color: 'var(--tltx)',
                                    padding: '12px 16px 14px',
                                    lineHeight: '1.25',
                                  }}
                                >
                                  <dt style={{ fontSize: '15px', color: 'var(--tltx2)' }}>{c.n}</dt>
                                  <dd style={{ margin: '2px 0 0', fontSize: '21px', fontWeight: '700' }}>{c.v}</dd>
                                  <dd style={{ margin: '3px 0 0', fontSize: '15px' }}>{c.d}</dd>
                                </div>
                              ))}
                            </dl>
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
                            flex: 'none',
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
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Carta de plasticidade</h2>
                            {tela.ca?.tem ? (
                              <button
                                type="button"
                                className="cl"
                                onClick={tela.salvaC}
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
                          <p style={{ margin: '0 0 6px', fontSize: '16px', color: 'var(--tx2)' }}>Índice de plasticidade, IP (%)</p>
                          <div
                            className="gx"
                            role="img"
                            aria-label={tela.ca?.alt}
                            style={{ position: 'relative', flex: '1 0 260px', minHeight: '260px', margin: '6px 12px 54px 46px' }}
                          >
                            <svg
                              viewBox="0 0 100 100"
                              preserveAspectRatio="none"
                              aria-hidden="true"
                              style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}
                            >
                              <path d={tela.ca?.cz} fill="var(--sf2)" stroke="var(--bd)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                              <path d={tela.ca?.grade} stroke="var(--gd)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
                              <path
                                d="M50 0V100"
                                stroke="var(--bd)"
                                strokeWidth="2"
                                strokeDasharray="7 6"
                                vectorEffect="non-scaling-stroke"
                                fill="none"
                              />
                              <path
                                d={tela.ca?.a}
                                stroke="var(--rt)"
                                strokeWidth="3"
                                vectorEffect="non-scaling-stroke"
                                fill="none"
                                strokeLinecap="round"
                              />
                              <path d="M0 0V100H100" stroke="var(--tx)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
                            </svg>
                            {(tela.ca?.zl || []).map((z, i) => (
                              <span
                                key={i}
                                style={{
                                  position: 'absolute',
                                  left: z.x,
                                  top: z.y,
                                  transform: 'translate(-50%, -50%)',
                                  fontSize: z.f,
                                  fontWeight: '700',
                                  color: 'var(--tx2)',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {z.n}
                              </span>
                            ))}
                            <span
                              style={{
                                position: 'absolute',
                                left: '94%',
                                top: tela.ca?.ay,
                                transform: 'translate(-100%, -100%) rotate(-28deg)',
                                transformOrigin: '100% 100%',
                                paddingBottom: '4px',
                                fontSize: '14px',
                                fontWeight: '600',
                                color: 'var(--rt)',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              Linha A
                            </span>
                            <span
                              style={{
                                position: 'absolute',
                                left: '50%',
                                top: '6px',
                                marginLeft: '6px',
                                fontSize: '14px',
                                fontWeight: '600',
                                color: 'var(--tx2)',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              Linha B
                            </span>
                            {(tela.ca?.ty || []).map((t, i) => (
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
                            {(tela.ca?.tx || []).map((t, i) => (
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
                            {tela.ca?.tem ? (
                              <>
                                <span
                                  style={{
                                    position: 'absolute',
                                    left: tela.ca?.x,
                                    top: tela.ca?.y,
                                    width: '17px',
                                    height: '17px',
                                    margin: '-9px 0 0 -9px',
                                    boxSizing: 'border-box',
                                    borderRadius: '50%',
                                    background: 'var(--er)',
                                    border: '3px solid var(--sf)',
                                    transition: 'left .45s, top .45s',
                                    animation: 'ef-pop .4s .5s ease-out backwards',
                                  }}
                                />
                                <span
                                  style={{
                                    position: 'absolute',
                                    left: tela.ca?.x,
                                    top: tela.ca?.y,
                                    transform: `translate(${tela.ca?.ta}, -150%)`,
                                    padding: '3px 10px 4px',
                                    borderRadius: '10px',
                                    background: 'var(--er)',
                                    color: 'var(--ertx)',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    whiteSpace: 'nowrap',
                                    transition: 'left .45s, top .45s',
                                    animation: 'ef-surge .4s .7s backwards',
                                  }}
                                >
                                  {tela.ca?.pt}
                                </span>
                              </>
                            ) : null}
                            <span
                              style={{ position: 'absolute', left: '0', right: '0', top: 'calc(100% + 27px)', textAlign: 'center', fontSize: '15px' }}
                            >
                              Limite de liquidez, LL (%)
                            </span>
                            {tela.ca?.vazio ? (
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
                                  color: 'var(--tx)',
                                }}
                              >
                                <span style={{ padding: '8px 14px', borderRadius: '12px', background: 'var(--sf)' }}>{tela.ca?.falta}</span>
                              </span>
                            ) : null}
                          </div>
                        </section>
                      </div>
                    </div>
                  </div>
                ) : null}
                {tela.eC ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <nav aria-label="Etapas" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px' }}>
                      {(tela.etapas || []).map((e, i) => (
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
                            className={e.k}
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
                    {tela.ePen ? (
                      <div className="en" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <section
                          style={{
                            minWidth: '0',
                            boxSizing: 'border-box',
                            background: 'var(--sf)',
                            border: '2px solid var(--ln)',
                            borderRadius: '22px',
                            padding: 'clamp(16px, 2vw, 24px)',
                            flex: 'none',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                          }}
                        >
                          <div>
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Peneiramento</h2>
                            <p style={{ margin: '3px 0 0', fontSize: '16px', color: 'var(--tx2)' }}>NBR 7181</p>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <h3 style={{ margin: '0', fontSize: '19px', fontWeight: '700' }}>Peneiras grossas</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(200px, 48%), 1fr))', gap: '14px 16px' }}>
                              {(tela.camposT || []).map((c, i) => (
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
                                      inputMode="decimal"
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
                                        padding: '0 52px 0 14px',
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
                            <div style={{ overflowX: 'auto', margin: '0 -5px', padding: '0 0 4px' }}>
                              <table className="tb tn" style={{ width: '100%', minWidth: '520px' }}>
                                <thead>
                                  <tr>
                                    <th
                                      scope="col"
                                      style={{
                                        width: '17%',
                                        padding: '0 5px 8px',
                                        fontSize: '15px',
                                        lineHeight: '1.2',
                                        fontWeight: '600',
                                        color: 'var(--tx2)',
                                        verticalAlign: 'bottom',
                                        textAlign: 'left',
                                      }}
                                    >
                                      Peneira
                                    </th>
                                    <th
                                      scope="col"
                                      style={{
                                        width: '17%',
                                        padding: '0 5px 8px',
                                        fontSize: '15px',
                                        lineHeight: '1.2',
                                        fontWeight: '600',
                                        color: 'var(--tx2)',
                                        verticalAlign: 'bottom',
                                        textAlign: 'right',
                                      }}
                                    >
                                      Abertura (mm)
                                    </th>
                                    <th
                                      scope="col"
                                      style={{
                                        width: '24%',
                                        padding: '0 5px 8px',
                                        fontSize: '15px',
                                        lineHeight: '1.2',
                                        fontWeight: '600',
                                        color: 'var(--tx2)',
                                        verticalAlign: 'bottom',
                                        textAlign: 'left',
                                      }}
                                    >
                                      Massa retida (g)
                                    </th>
                                    <th
                                      className="hc"
                                      scope="col"
                                      style={{
                                        width: '21%',
                                        padding: '0 5px 8px',
                                        fontSize: '15px',
                                        lineHeight: '1.2',
                                        fontWeight: '600',
                                        color: 'var(--tx2)',
                                        verticalAlign: 'bottom',
                                        textAlign: 'right',
                                      }}
                                    >
                                      Retida acumulada
                                    </th>
                                    <th
                                      scope="col"
                                      style={{
                                        width: '21%',
                                        padding: '0 5px 8px',
                                        fontSize: '15px',
                                        lineHeight: '1.2',
                                        fontWeight: '600',
                                        color: 'var(--tx2)',
                                        verticalAlign: 'bottom',
                                        textAlign: 'right',
                                      }}
                                    >
                                      Passante
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(tela.grossoL || []).map((r, i) => (
                                    <tr key={i}>
                                      <td style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
                                        <span style={{ fontSize: '17px', fontWeight: '600', whiteSpace: 'nowrap' }}>{r.n}</span>
                                      </td>
                                      <td style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}>
                                        <span
                                          style={{ fontSize: '17px', fontWeight: '400', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                        >
                                          {r.d}
                                        </span>
                                      </td>
                                      <td style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                              padding: '0 8px',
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
                                      <td className="hc" style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}>
                                        <span
                                          style={{ fontSize: '17px', fontWeight: '400', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                        >
                                          {r.ac}
                                        </span>
                                      </td>
                                      <td style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}>
                                        <span
                                          style={{ fontSize: '17px', fontWeight: '600', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                        >
                                          {r.p}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                          <div
                            style={{ borderTop: '2px solid var(--ln)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}
                          >
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '2px 12px' }}>
                              <h3 style={{ margin: '0', fontSize: '19px', fontWeight: '700' }}>Peneiras finas</h3>
                              <span style={{ fontSize: '15px', color: 'var(--tx2)' }}>{tela.txtN}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(200px, 48%), 1fr))', gap: '14px 16px' }}>
                              {(tela.camposS || []).map((c, i) => (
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
                                      inputMode="decimal"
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
                                        padding: '0 52px 0 14px',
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
                            <div style={{ overflowX: 'auto', margin: '0 -5px', padding: '0 0 4px' }}>
                              <table className="tb tn" style={{ width: '100%', minWidth: '520px' }}>
                                <thead>
                                  <tr>
                                    <th
                                      scope="col"
                                      style={{
                                        width: '17%',
                                        padding: '0 5px 8px',
                                        fontSize: '15px',
                                        lineHeight: '1.2',
                                        fontWeight: '600',
                                        color: 'var(--tx2)',
                                        verticalAlign: 'bottom',
                                        textAlign: 'left',
                                      }}
                                    >
                                      Peneira
                                    </th>
                                    <th
                                      scope="col"
                                      style={{
                                        width: '17%',
                                        padding: '0 5px 8px',
                                        fontSize: '15px',
                                        lineHeight: '1.2',
                                        fontWeight: '600',
                                        color: 'var(--tx2)',
                                        verticalAlign: 'bottom',
                                        textAlign: 'right',
                                      }}
                                    >
                                      Abertura (mm)
                                    </th>
                                    <th
                                      scope="col"
                                      style={{
                                        width: '24%',
                                        padding: '0 5px 8px',
                                        fontSize: '15px',
                                        lineHeight: '1.2',
                                        fontWeight: '600',
                                        color: 'var(--tx2)',
                                        verticalAlign: 'bottom',
                                        textAlign: 'left',
                                      }}
                                    >
                                      Massa retida (g)
                                    </th>
                                    <th
                                      className="hc"
                                      scope="col"
                                      style={{
                                        width: '21%',
                                        padding: '0 5px 8px',
                                        fontSize: '15px',
                                        lineHeight: '1.2',
                                        fontWeight: '600',
                                        color: 'var(--tx2)',
                                        verticalAlign: 'bottom',
                                        textAlign: 'right',
                                      }}
                                    >
                                      Retida acumulada
                                    </th>
                                    <th
                                      scope="col"
                                      style={{
                                        width: '21%',
                                        padding: '0 5px 8px',
                                        fontSize: '15px',
                                        lineHeight: '1.2',
                                        fontWeight: '600',
                                        color: 'var(--tx2)',
                                        verticalAlign: 'bottom',
                                        textAlign: 'right',
                                      }}
                                    >
                                      Passante
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(tela.finoL || []).map((r, i) => (
                                    <tr key={i}>
                                      <td style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
                                        <span style={{ fontSize: '17px', fontWeight: '600', whiteSpace: 'nowrap' }}>{r.n}</span>
                                      </td>
                                      <td style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}>
                                        <span
                                          style={{ fontSize: '17px', fontWeight: '400', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                        >
                                          {r.d}
                                        </span>
                                      </td>
                                      <td style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                              padding: '0 8px',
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
                                      <td className="hc" style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}>
                                        <span
                                          style={{ fontSize: '17px', fontWeight: '400', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                        >
                                          {r.ac}
                                        </span>
                                      </td>
                                      <td style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}>
                                        <span
                                          style={{ fontSize: '17px', fontWeight: '600', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                        >
                                          {r.p}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                          {tela.avisoPen ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {(tela.txtPen || []).map((t, i) => (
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
                            flex: 'none',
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
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Curva granulométrica</h2>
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
                          <p style={{ margin: '0 0 6px', fontSize: '16px', color: 'var(--tx2)' }}>Passante (%)</p>
                          <div
                            className="gx"
                            role="img"
                            aria-label={tela.cg?.alt}
                            style={{ position: 'relative', flex: '1 0 380px', minHeight: '380px', margin: '6px 12px 54px 46px' }}
                          >
                            {(tela.cg?.fx || []).map((b, i) => (
                              <span key={i} style={{ position: 'absolute', top: '0', bottom: '0', left: b.x, width: b.w, background: b.bg }} />
                            ))}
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
                              <path
                                d={tela.cg?.dm}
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
                                  transform: `translateX(${t.a})`,
                                  fontSize: '14px',
                                  color: 'var(--tx2)',
                                  fontVariantNumeric: 'tabular-nums',
                                  whiteSpace: 'nowrap',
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
                                  width: '11px',
                                  height: '11px',
                                  margin: '-6px 0 0 -6px',
                                  boxSizing: 'border-box',
                                  borderRadius: '50%',
                                  background: p.f,
                                  border: `2px solid ${p.s}`,
                                  transition: 'left .45s, top .45s',
                                  animation: `ef-pop .4s ${p.dl} ease-out backwards`,
                                }}
                              />
                            ))}
                            {(tela.cg?.dl || []).map((d, i) => (
                              <span
                                key={i}
                                style={{
                                  position: 'absolute',
                                  left: d.x,
                                  top: d.y,
                                  transform: `translate(${d.a}, -125%)`,
                                  padding: '2px 8px 3px',
                                  borderRadius: '9px',
                                  background: 'var(--er)',
                                  color: 'var(--ertx)',
                                  fontSize: '14px',
                                  fontWeight: '600',
                                  whiteSpace: 'nowrap',
                                  animation: 'ef-surge .4s 1s backwards',
                                }}
                              >
                                {d.t}
                              </span>
                            ))}
                            <span
                              style={{ position: 'absolute', left: '0', right: '0', top: 'calc(100% + 27px)', textAlign: 'center', fontSize: '15px' }}
                            >
                              Diâmetro dos grãos (mm, escala log)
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
                                <span
                                  aria-hidden="true"
                                  style={{ flex: 'none', width: '14px', height: '14px', borderRadius: '4px', background: l.c }}
                                />
                                {l.n}
                              </li>
                            ))}
                            <li style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                              <span
                                aria-hidden="true"
                                style={{
                                  flex: 'none',
                                  width: '11px',
                                  height: '11px',
                                  boxSizing: 'border-box',
                                  borderRadius: '50%',
                                  background: 'var(--rt)',
                                }}
                              />
                              Peneiramento
                            </li>
                            {tela.cg?.temS ? (
                              <li style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                <span
                                  aria-hidden="true"
                                  style={{
                                    flex: 'none',
                                    width: '11px',
                                    height: '11px',
                                    boxSizing: 'border-box',
                                    borderRadius: '50%',
                                    border: '2px solid var(--rt)',
                                    background: 'var(--sf)',
                                  }}
                                />
                                Sedimentação
                              </li>
                            ) : null}
                          </ul>
                        </section>
                      </div>
                    ) : null}
                    {tela.eSed ? (
                      <div className="en" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '16px' }}>
                        <div style={{ flex: '1.3 1 560px', minWidth: 'min(100%, 300px)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                              gap: '16px',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'flex-start',
                                justifyContent: 'space-between',
                                gap: '10px 16px',
                              }}
                            >
                              <div>
                                <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Equipamento</h2>
                                <p style={{ margin: '2px 0 0', fontSize: '16px', lineHeight: '1.4', color: 'var(--tx2)' }}>{tela.eqp?.tit}</p>
                              </div>
                              {tela.comSed ? (
                                <button
                                  type="button"
                                  className="cl"
                                  aria-expanded={tela.eqp?.aberto}
                                  onClick={tela.eqp?.troca}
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
                                  {tela.eqp?.bt}
                                </button>
                              ) : null}
                            </div>
                            <label
                              htmlFor="semSed"
                              style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '44px', fontSize: '17px' }}
                            >
                              <input
                                id="semSed"
                                type="checkbox"
                                checked={tela.semSed}
                                onChange={tela.trocaSed}
                                style={{ flex: 'none', width: '24px', height: '24px', margin: '0', accentColor: 'var(--lk)' }}
                              />
                              <span>Não fiz a sedimentação (quase não há finos)</span>
                            </label>
                            {tela.comSed ? (
                              <>
                                <ul
                                  style={{
                                    margin: '0',
                                    padding: '0',
                                    listStyle: 'none',
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(max(130px, 22%), 1fr))',
                                    gap: '8px',
                                  }}
                                >
                                  {(tela.eqp?.res || []).map((q, i) => (
                                    <li
                                      key={i}
                                      style={{ padding: '10px 14px 11px', borderRadius: '14px', background: 'var(--sf2)', lineHeight: '1.25' }}
                                    >
                                      <span style={{ display: 'block', fontSize: '15px', color: 'var(--tx2)' }}>{q.n}</span>
                                      <strong style={{ display: 'block', marginTop: '2px', fontSize: '17px', fontVariantNumeric: 'tabular-nums' }}>
                                        {q.v}
                                      </strong>
                                    </li>
                                  ))}
                                </ul>
                                {tela.eqp?.aberto ? (
                                  <div
                                    className="en"
                                    style={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: '20px',
                                      borderTop: '2px solid var(--ln)',
                                      paddingTop: '18px',
                                    }}
                                  >
                                    <div>
                                      <h3 style={{ margin: '0', fontSize: '18px', fontWeight: '700' }}>Equipamentos guardados</h3>
                                      <p style={{ margin: '2px 0 0', fontSize: '16px', lineHeight: '1.4', color: 'var(--tx2)' }}>
                                        Calibre uma vez e use em todos os ensaios com o mesmo par.
                                      </p>
                                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                                        {(tela.meuEq || []).map((q, i) => (
                                          <button
                                            key={i}
                                            type="button"
                                            aria-pressed={q.on}
                                            onClick={q.ir}
                                            style={{
                                              minHeight: '44px',
                                              padding: '8px 16px',
                                              border: `2px solid ${q.bd}`,
                                              borderRadius: '22px',
                                              background: 'var(--sf)',
                                              color: 'var(--tx)',
                                              fontSize: '16px',
                                              fontWeight: '600',
                                              textAlign: 'left',
                                            }}
                                          >
                                            {q.n}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                    <div>
                                      <label htmlFor="ge-nome" style={{ display: 'block', fontSize: '16px', fontWeight: '600', marginBottom: '5px' }}>
                                        Nome do par densímetro e proveta
                                      </label>
                                      <input
                                        id="ge-nome"
                                        autoComplete="off"
                                        value={tela.eqp?.nome}
                                        placeholder="Ex.: Densímetro 1915610, proveta 2"
                                        onChange={tela.eqp?.setNome}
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
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                      <div>
                                        <h3 style={{ margin: '0', fontSize: '18px', fontWeight: '700' }}>Altura de queda</h3>
                                        <p style={{ margin: '2px 0 0', fontSize: '16px', lineHeight: '1.4', color: 'var(--tx2)' }}>
                                          Meça em duas marcas da haste. As outras saem da reta entre elas.
                                        </p>
                                      </div>
                                      <div
                                        style={{
                                          display: 'grid',
                                          gridTemplateColumns: 'repeat(auto-fit, minmax(max(130px, 22%), 1fr))',
                                          gap: '14px 12px',
                                        }}
                                      >
                                        {(tela.eqp?.alt || []).map((c, i) => (
                                          <div key={i} style={{ minWidth: '0' }}>
                                            <label
                                              htmlFor={c.id}
                                              style={{
                                                display: 'block',
                                                fontSize: '16px',
                                                fontWeight: '600',
                                                lineHeight: '1.25',
                                                marginBottom: '5px',
                                              }}
                                            >
                                              {c.n}
                                            </label>
                                            <span style={{ position: 'relative', display: 'block' }}>
                                              <input
                                                id={c.id}
                                                inputMode="decimal"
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
                                                  padding: '0 52px 0 14px',
                                                }}
                                              />
                                              <span
                                                aria-hidden="true"
                                                style={{ position: 'absolute', right: '14px', top: '13px', fontSize: '16px', color: 'var(--tx2)' }}
                                              >
                                                {c.u}
                                              </span>
                                            </span>
                                            <span
                                              id={c.hid}
                                              style={{ display: 'block', marginTop: '4px', fontSize: '14px', lineHeight: '1.3', color: c.hc }}
                                            >
                                              {c.h}
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                      <div>
                                        <h3 style={{ margin: '0', fontSize: '18px', fontWeight: '700' }}>Proveta</h3>
                                        <p style={{ margin: '2px 0 0', fontSize: '16px', lineHeight: '1.4', color: 'var(--tx2)' }}>
                                          Depois de 2 minutos o densímetro sai e volta a cada leitura e faz a água subir. Estes dados descontam isso.
                                        </p>
                                      </div>
                                      <div
                                        style={{
                                          display: 'grid',
                                          gridTemplateColumns: 'repeat(auto-fit, minmax(max(130px, 22%), 1fr))',
                                          gap: '14px 12px',
                                        }}
                                      >
                                        {(tela.eqp?.prov || []).map((c, i) => (
                                          <div key={i} style={{ minWidth: '0' }}>
                                            <label
                                              htmlFor={c.id}
                                              style={{
                                                display: 'block',
                                                fontSize: '16px',
                                                fontWeight: '600',
                                                lineHeight: '1.25',
                                                marginBottom: '5px',
                                              }}
                                            >
                                              {c.n}
                                            </label>
                                            <span style={{ position: 'relative', display: 'block' }}>
                                              <input
                                                id={c.id}
                                                inputMode="decimal"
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
                                                  padding: '0 52px 0 14px',
                                                }}
                                              />
                                              <span
                                                aria-hidden="true"
                                                style={{ position: 'absolute', right: '14px', top: '13px', fontSize: '16px', color: 'var(--tx2)' }}
                                              >
                                                {c.u}
                                              </span>
                                            </span>
                                            <span
                                              id={c.hid}
                                              style={{ display: 'block', marginTop: '4px', fontSize: '14px', lineHeight: '1.3', color: c.hc }}
                                            >
                                              {c.h}
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                      <div>
                                        <h3 style={{ margin: '0', fontSize: '18px', fontWeight: '700' }}>Leitura na água com defloculante, Ld</h3>
                                        <p style={{ margin: '2px 0 0', fontSize: '16px', lineHeight: '1.4', color: 'var(--tx2)' }}>
                                          Muda com a temperatura. Com a calibração, o programa acha o Ld de cada leitura.
                                        </p>
                                      </div>
                                      <div
                                        role="group"
                                        aria-label="Como informar Ld"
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
                                        {(tela.eqp?.modos || []).map((m, i) => (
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
                                      {tela.eqp?.fixo ? (
                                        <div
                                          style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fit, minmax(max(130px, 22%), 1fr))',
                                            gap: '14px 12px',
                                          }}
                                        >
                                          {(tela.eqp?.ld || []).map((c, i) => (
                                            <div key={i} style={{ minWidth: '0' }}>
                                              <label
                                                htmlFor={c.id}
                                                style={{
                                                  display: 'block',
                                                  fontSize: '16px',
                                                  fontWeight: '600',
                                                  lineHeight: '1.25',
                                                  marginBottom: '5px',
                                                }}
                                              >
                                                {c.n}
                                              </label>
                                              <span style={{ position: 'relative', display: 'block' }}>
                                                <input
                                                  id={c.id}
                                                  inputMode="decimal"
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
                                                    padding: '0 52px 0 14px',
                                                  }}
                                                />
                                                <span
                                                  aria-hidden="true"
                                                  style={{ position: 'absolute', right: '14px', top: '13px', fontSize: '16px', color: 'var(--tx2)' }}
                                                >
                                                  {c.u}
                                                </span>
                                              </span>
                                              <span
                                                id={c.hid}
                                                style={{ display: 'block', marginTop: '4px', fontSize: '14px', lineHeight: '1.3', color: c.hc }}
                                              >
                                                {c.h}
                                              </span>
                                            </div>
                                          ))}
                                          {(tela.eqp?.men || []).map((c, i) => (
                                            <div key={i} style={{ minWidth: '0' }}>
                                              <label
                                                htmlFor={c.id}
                                                style={{
                                                  display: 'block',
                                                  fontSize: '16px',
                                                  fontWeight: '600',
                                                  lineHeight: '1.25',
                                                  marginBottom: '5px',
                                                }}
                                              >
                                                {c.n}
                                              </label>
                                              <span style={{ position: 'relative', display: 'block' }}>
                                                <input
                                                  id={c.id}
                                                  inputMode="decimal"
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
                                                    padding: '0 52px 0 14px',
                                                  }}
                                                />
                                                <span
                                                  aria-hidden="true"
                                                  style={{ position: 'absolute', right: '14px', top: '13px', fontSize: '16px', color: 'var(--tx2)' }}
                                                >
                                                  {c.u}
                                                </span>
                                              </span>
                                              <span
                                                id={c.hid}
                                                style={{ display: 'block', marginTop: '4px', fontSize: '14px', lineHeight: '1.3', color: c.hc }}
                                              >
                                                {c.h}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      ) : null}
                                      {tela.eqp?.temp ? (
                                        <>
                                          <div
                                            style={{
                                              display: 'grid',
                                              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                                              gap: '10px 20px',
                                            }}
                                          >
                                            {(tela.eqp?.cal || []).map((k, i) => (
                                              <div
                                                key={i}
                                                style={{ display: 'grid', gridTemplateColumns: '1fr auto 1.2fr', alignItems: 'center', gap: '8px' }}
                                              >
                                                <input
                                                  aria-label={k.at}
                                                  inputMode="decimal"
                                                  autoComplete="off"
                                                  value={k.T}
                                                  placeholder="°C"
                                                  onChange={k.st}
                                                  style={{
                                                    boxSizing: 'border-box',
                                                    width: '100%',
                                                    minHeight: '46px',
                                                    padding: '0 10px',
                                                    border: `2px solid ${k.bt}`,
                                                    borderRadius: '12px',
                                                    background: 'var(--sf)',
                                                    color: 'var(--tx)',
                                                    fontSize: '17px',
                                                    fontWeight: '600',
                                                    fontVariantNumeric: 'tabular-nums',
                                                  }}
                                                />
                                                <span style={{ fontSize: '16px', color: 'var(--tx2)' }}>°C</span>
                                                <input
                                                  aria-label={k.al}
                                                  inputMode="decimal"
                                                  autoComplete="off"
                                                  value={k.L}
                                                  placeholder="1,0000"
                                                  onChange={k.sl}
                                                  style={{
                                                    boxSizing: 'border-box',
                                                    width: '100%',
                                                    minHeight: '46px',
                                                    padding: '0 10px',
                                                    border: `2px solid ${k.bl}`,
                                                    borderRadius: '12px',
                                                    background: 'var(--sf)',
                                                    color: 'var(--tx)',
                                                    fontSize: '17px',
                                                    fontWeight: '600',
                                                    fontVariantNumeric: 'tabular-nums',
                                                  }}
                                                />
                                              </div>
                                            ))}
                                          </div>
                                          <div
                                            style={{
                                              display: 'grid',
                                              gridTemplateColumns: 'repeat(auto-fit, minmax(max(130px, 22%), 1fr))',
                                              gap: '14px 12px',
                                            }}
                                          >
                                            {(tela.eqp?.men || []).map((c, i) => (
                                              <div key={i} style={{ minWidth: '0' }}>
                                                <label
                                                  htmlFor={c.id}
                                                  style={{
                                                    display: 'block',
                                                    fontSize: '16px',
                                                    fontWeight: '600',
                                                    lineHeight: '1.25',
                                                    marginBottom: '5px',
                                                  }}
                                                >
                                                  {c.n}
                                                </label>
                                                <span style={{ position: 'relative', display: 'block' }}>
                                                  <input
                                                    id={c.id}
                                                    inputMode="decimal"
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
                                                      padding: '0 52px 0 14px',
                                                    }}
                                                  />
                                                  <span
                                                    aria-hidden="true"
                                                    style={{
                                                      position: 'absolute',
                                                      right: '14px',
                                                      top: '13px',
                                                      fontSize: '16px',
                                                      color: 'var(--tx2)',
                                                    }}
                                                  >
                                                    {c.u}
                                                  </span>
                                                </span>
                                                <span
                                                  id={c.hid}
                                                  style={{ display: 'block', marginTop: '4px', fontSize: '14px', lineHeight: '1.3', color: c.hc }}
                                                >
                                                  {c.h}
                                                </span>
                                              </div>
                                            ))}
                                          </div>
                                        </>
                                      ) : null}
                                    </div>
                                  </div>
                                ) : null}
                              </>
                            ) : null}
                          </section>
                          {tela.comSed ? (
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
                                gap: '16px',
                              }}
                            >
                              <div>
                                <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Leituras do densímetro</h2>
                                <p style={{ margin: '2px 0 0', fontSize: '16px', lineHeight: '1.4', color: 'var(--tx2)' }}>
                                  NBR 7181. Dá para colar uma coluna inteira da planilha.
                                </p>
                              </div>
                              <div
                                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(130px, 22%), 1fr))', gap: '14px 12px' }}
                              >
                                {(tela.camposG || []).map((c, i) => (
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
                                        inputMode="decimal"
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
                                          padding: '0 52px 0 14px',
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
                                <div style={{ minWidth: '0' }}>
                                  <label
                                    htmlFor="g-hi"
                                    style={{ display: 'block', fontSize: '16px', fontWeight: '600', lineHeight: '1.25', marginBottom: '5px' }}
                                  >
                                    Hora de início
                                  </label>
                                  <input
                                    id="g-hi"
                                    type="time"
                                    value={tela.hi}
                                    onChange={tela.setHi}
                                    style={{
                                      boxSizing: 'border-box',
                                      width: '100%',
                                      minHeight: '48px',
                                      border: '2px solid var(--bd)',
                                      borderRadius: '12px',
                                      background: 'var(--sf)',
                                      color: 'var(--tx)',
                                      fontSize: '19px',
                                      fontWeight: '600',
                                      padding: '0 14px',
                                    }}
                                  />
                                  <span style={{ display: 'block', marginTop: '4px', fontSize: '14px', lineHeight: '1.3', color: 'var(--tx2)' }}>
                                    Mostra a hora de cada leitura
                                  </span>
                                </div>
                              </div>
                              <div style={{ overflowX: 'auto', margin: '0 -4px', padding: '0 0 4px' }}>
                                <table className="tb tc" style={{ width: '100%', minWidth: '560px' }}>
                                  <thead>
                                    <tr>
                                      <th
                                        scope="col"
                                        style={{
                                          width: '14%',
                                          padding: '0 4px 8px',
                                          fontSize: '15px',
                                          lineHeight: '1.2',
                                          fontWeight: '600',
                                          color: 'var(--tx2)',
                                          verticalAlign: 'bottom',
                                          textAlign: 'left',
                                        }}
                                      >
                                        Tempo (min)
                                      </th>
                                      <th
                                        scope="col"
                                        style={{
                                          width: '16%',
                                          padding: '0 4px 8px',
                                          fontSize: '15px',
                                          lineHeight: '1.2',
                                          fontWeight: '600',
                                          color: 'var(--tx2)',
                                          verticalAlign: 'bottom',
                                          textAlign: 'left',
                                        }}
                                      >
                                        Ler às
                                      </th>
                                      <th
                                        scope="col"
                                        style={{
                                          width: '16%',
                                          padding: '0 4px 8px',
                                          fontSize: '15px',
                                          lineHeight: '1.2',
                                          fontWeight: '600',
                                          color: 'var(--tx2)',
                                          verticalAlign: 'bottom',
                                          textAlign: 'left',
                                        }}
                                      >
                                        Temperatura (°C)
                                      </th>
                                      <th
                                        scope="col"
                                        style={{
                                          width: '18%',
                                          padding: '0 4px 8px',
                                          fontSize: '15px',
                                          lineHeight: '1.2',
                                          fontWeight: '600',
                                          color: 'var(--tx2)',
                                          verticalAlign: 'bottom',
                                          textAlign: 'left',
                                        }}
                                      >
                                        Leitura L
                                      </th>
                                      <th
                                        scope="col"
                                        style={{
                                          width: '14%',
                                          padding: '0 4px 8px',
                                          fontSize: '15px',
                                          lineHeight: '1.2',
                                          fontWeight: '600',
                                          color: 'var(--tx2)',
                                          verticalAlign: 'bottom',
                                          textAlign: 'right',
                                        }}
                                      >
                                        Diâmetro (mm)
                                      </th>
                                      <th
                                        scope="col"
                                        style={{
                                          width: '13%',
                                          padding: '0 4px 8px',
                                          fontSize: '15px',
                                          lineHeight: '1.2',
                                          fontWeight: '600',
                                          color: 'var(--tx2)',
                                          verticalAlign: 'bottom',
                                          textAlign: 'right',
                                        }}
                                      >
                                        Passante
                                      </th>
                                      <th
                                        scope="col"
                                        style={{
                                          width: '9%',
                                          padding: '0 4px 8px',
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
                                    {(tela.sedL || []).map((r, i) => (
                                      <tr key={i}>
                                        <td className="s2 o3" data-l="Tempo (min)" style={{ padding: '8px 4px 0', verticalAlign: 'middle' }}>
                                          {(r.c0 || []).map((c, i) => (
                                            <input
                                              key={i}
                                              data-cola={c.p}
                                              aria-label={c.al}
                                              inputMode="decimal"
                                              autoComplete="off"
                                              value={c.v}
                                              onChange={c.set}
                                              style={{
                                                boxSizing: 'border-box',
                                                width: '100%',
                                                minHeight: '46px',
                                                padding: '0 8px',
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
                                        <td className="s5 in o1" data-l="Ler às" style={{ padding: '8px 4px 0', verticalAlign: 'middle' }}>
                                          <span
                                            style={{
                                              fontSize: '16px',
                                              fontVariantNumeric: 'tabular-nums',
                                              color: 'var(--tx2)',
                                              whiteSpace: 'nowrap',
                                            }}
                                          >
                                            {r.hr}
                                          </span>
                                        </td>
                                        <td className="s2 o4" data-l="Temp. (°C)" style={{ padding: '8px 4px 0', verticalAlign: 'middle' }}>
                                          {(r.c1 || []).map((c, i) => (
                                            <input
                                              key={i}
                                              data-cola={c.p}
                                              aria-label={c.al}
                                              inputMode="decimal"
                                              autoComplete="off"
                                              value={c.v}
                                              onChange={c.set}
                                              style={{
                                                boxSizing: 'border-box',
                                                width: '100%',
                                                minHeight: '46px',
                                                padding: '0 8px',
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
                                        <td className="s2 o5" data-l="Leitura L" style={{ padding: '8px 4px 0', verticalAlign: 'middle' }}>
                                          {(r.c2 || []).map((c, i) => (
                                            <input
                                              key={i}
                                              data-cola={c.p}
                                              aria-label={c.al}
                                              inputMode="decimal"
                                              autoComplete="off"
                                              value={c.v}
                                              onChange={c.set}
                                              style={{
                                                boxSizing: 'border-box',
                                                width: '100%',
                                                minHeight: '46px',
                                                padding: '0 8px',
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
                                        <td
                                          className="s3 in o6"
                                          data-l="Diâm. (mm)"
                                          style={{ padding: '8px 4px 0', verticalAlign: 'middle', textAlign: 'right' }}
                                        >
                                          <span
                                            style={{ fontSize: '17px', fontWeight: '400', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                          >
                                            {r.d}
                                          </span>
                                        </td>
                                        <td
                                          className="s3 in o7"
                                          data-l="Passante"
                                          style={{ padding: '8px 4px 0', verticalAlign: 'middle', textAlign: 'right' }}
                                        >
                                          <span
                                            style={{ fontSize: '17px', fontWeight: '600', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                          >
                                            {r.p}
                                          </span>
                                        </td>
                                        <td className="s1 x o2" style={{ padding: '8px 4px 0', verticalAlign: 'middle', textAlign: 'right' }}>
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
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                <button
                                  type="button"
                                  className="cl"
                                  onClick={tela.maisSed}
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
                                  Adicionar leitura
                                </button>
                                {tela.faltaT ? (
                                  <button
                                    type="button"
                                    className="cl"
                                    onClick={tela.repT}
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
                                    Repetir a temperatura nas vazias
                                  </button>
                                ) : null}
                              </div>
                              {tela.temAvS ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  {(tela.avS || []).map((t, i) => (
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
                              {tela.avisoSed ? (
                                <p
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
                                  {tela.txtSed}
                                </p>
                              ) : null}
                            </section>
                          ) : null}
                        </div>
                        <section
                          className="gc"
                          style={{
                            minWidth: '0',
                            boxSizing: 'border-box',
                            background: 'var(--sf)',
                            border: '2px solid var(--ln)',
                            borderRadius: '22px',
                            padding: 'clamp(16px, 2vw, 24px)',
                            flex: '1 1 440px',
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
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Curva granulométrica</h2>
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
                          <p style={{ margin: '0 0 6px', fontSize: '16px', color: 'var(--tx2)' }}>Passante (%)</p>
                          <div
                            className="gx"
                            role="img"
                            aria-label={tela.cg?.alt}
                            style={{ position: 'relative', flex: '1 0 380px', minHeight: '380px', margin: '6px 12px 54px 46px' }}
                          >
                            {(tela.cg?.fx || []).map((b, i) => (
                              <span key={i} style={{ position: 'absolute', top: '0', bottom: '0', left: b.x, width: b.w, background: b.bg }} />
                            ))}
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
                              <path
                                d={tela.cg?.dm}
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
                                  transform: `translateX(${t.a})`,
                                  fontSize: '14px',
                                  color: 'var(--tx2)',
                                  fontVariantNumeric: 'tabular-nums',
                                  whiteSpace: 'nowrap',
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
                                  width: '11px',
                                  height: '11px',
                                  margin: '-6px 0 0 -6px',
                                  boxSizing: 'border-box',
                                  borderRadius: '50%',
                                  background: p.f,
                                  border: `2px solid ${p.s}`,
                                  transition: 'left .45s, top .45s',
                                  animation: `ef-pop .4s ${p.dl} ease-out backwards`,
                                }}
                              />
                            ))}
                            {(tela.cg?.dl || []).map((d, i) => (
                              <span
                                key={i}
                                style={{
                                  position: 'absolute',
                                  left: d.x,
                                  top: d.y,
                                  transform: `translate(${d.a}, -125%)`,
                                  padding: '2px 8px 3px',
                                  borderRadius: '9px',
                                  background: 'var(--er)',
                                  color: 'var(--ertx)',
                                  fontSize: '14px',
                                  fontWeight: '600',
                                  whiteSpace: 'nowrap',
                                  animation: 'ef-surge .4s 1s backwards',
                                }}
                              >
                                {d.t}
                              </span>
                            ))}
                            <span
                              style={{ position: 'absolute', left: '0', right: '0', top: 'calc(100% + 27px)', textAlign: 'center', fontSize: '15px' }}
                            >
                              Diâmetro dos grãos (mm, escala log)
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
                                <span
                                  aria-hidden="true"
                                  style={{ flex: 'none', width: '14px', height: '14px', borderRadius: '4px', background: l.c }}
                                />
                                {l.n}
                              </li>
                            ))}
                            <li style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                              <span
                                aria-hidden="true"
                                style={{
                                  flex: 'none',
                                  width: '11px',
                                  height: '11px',
                                  boxSizing: 'border-box',
                                  borderRadius: '50%',
                                  background: 'var(--rt)',
                                }}
                              />
                              Peneiramento
                            </li>
                            {tela.cg?.temS ? (
                              <li style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                <span
                                  aria-hidden="true"
                                  style={{
                                    flex: 'none',
                                    width: '11px',
                                    height: '11px',
                                    boxSizing: 'border-box',
                                    borderRadius: '50%',
                                    border: '2px solid var(--rt)',
                                    background: 'var(--sf)',
                                  }}
                                />
                                Sedimentação
                              </li>
                            ) : null}
                          </ul>
                        </section>
                      </div>
                    ) : null}
                    {tela.eLim ? (
                      <div className="en" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
                        <section
                          style={{
                            minWidth: '0',
                            boxSizing: 'border-box',
                            background: 'var(--sf)',
                            border: '2px solid var(--ln)',
                            borderRadius: '22px',
                            padding: 'clamp(16px, 2vw, 24px)',
                            flex: '0.85 1 330px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                          }}
                        >
                          <div>
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Limites de consistência</h2>
                            <p style={{ margin: '3px 0 0', fontSize: '16px', color: 'var(--tx2)' }}>Os mesmos da ferramenta Índices e limites</p>
                          </div>
                          <label htmlFor="np" style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '44px', fontSize: '17px' }}>
                            <input
                              id="np"
                              type="checkbox"
                              checked={tela.np}
                              onChange={tela.trocaNP}
                              style={{ flex: 'none', width: '24px', height: '24px', margin: '0', accentColor: 'var(--lk)' }}
                            />
                            <span>Solo não plástico</span>
                          </label>
                          {tela.plast ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(130px, 40%), 1fr))', gap: '14px 16px' }}>
                              {(tela.camposL || []).map((c, i) => (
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
                                      inputMode="decimal"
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
                                        padding: '0 52px 0 14px',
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
                          {tela.avisoLim ? (
                            <p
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
                              {tela.txtLim}
                            </p>
                          ) : null}
                          <ul style={{ margin: '0', padding: '0', listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                            {(tela.saiL || []).map((o, i) => (
                              <li
                                key={i}
                                style={{
                                  flex: '1 1 170px',
                                  minWidth: '0',
                                  boxSizing: 'border-box',
                                  padding: '11px 15px 12px',
                                  borderRadius: '14px',
                                  background: 'var(--sf2)',
                                  lineHeight: '1.25',
                                }}
                              >
                                <span style={{ display: 'block', fontSize: '15px', color: 'var(--tx2)' }}>{o.n}</span>
                                <span
                                  style={{
                                    display: 'block',
                                    marginTop: '2px',
                                    fontSize: '20px',
                                    fontWeight: '700',
                                    fontVariantNumeric: 'tabular-nums',
                                  }}
                                >
                                  {o.v}
                                </span>
                              </li>
                            ))}
                          </ul>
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
                            flex: '1.15 1 440px',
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
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Carta de plasticidade</h2>
                            {tela.ca?.tem ? (
                              <button
                                type="button"
                                className="cl"
                                onClick={tela.salvaC}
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
                          <p style={{ margin: '0 0 6px', fontSize: '16px', color: 'var(--tx2)' }}>Índice de plasticidade, IP (%)</p>
                          <div
                            className="gx"
                            role="img"
                            aria-label={tela.ca?.alt}
                            style={{ position: 'relative', flex: '1 0 330px', minHeight: '330px', margin: '6px 12px 54px 46px' }}
                          >
                            <svg
                              viewBox="0 0 100 100"
                              preserveAspectRatio="none"
                              aria-hidden="true"
                              style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}
                            >
                              <path d={tela.ca?.cz} fill="var(--sf2)" stroke="var(--bd)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                              <path d={tela.ca?.grade} stroke="var(--gd)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
                              <path
                                d="M50 0V100"
                                stroke="var(--bd)"
                                strokeWidth="2"
                                strokeDasharray="7 6"
                                vectorEffect="non-scaling-stroke"
                                fill="none"
                              />
                              <path
                                d={tela.ca?.a}
                                stroke="var(--rt)"
                                strokeWidth="3"
                                vectorEffect="non-scaling-stroke"
                                fill="none"
                                strokeLinecap="round"
                              />
                              <path d="M0 0V100H100" stroke="var(--tx)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
                            </svg>
                            {(tela.ca?.zl || []).map((z, i) => (
                              <span
                                key={i}
                                style={{
                                  position: 'absolute',
                                  left: z.x,
                                  top: z.y,
                                  transform: 'translate(-50%, -50%)',
                                  fontSize: z.f,
                                  fontWeight: '700',
                                  color: 'var(--tx2)',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {z.n}
                              </span>
                            ))}
                            <span
                              style={{
                                position: 'absolute',
                                left: '94%',
                                top: tela.ca?.ay,
                                transform: 'translate(-100%, -100%) rotate(-28deg)',
                                transformOrigin: '100% 100%',
                                paddingBottom: '4px',
                                fontSize: '14px',
                                fontWeight: '600',
                                color: 'var(--rt)',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              Linha A
                            </span>
                            <span
                              style={{
                                position: 'absolute',
                                left: '50%',
                                top: '6px',
                                marginLeft: '6px',
                                fontSize: '14px',
                                fontWeight: '600',
                                color: 'var(--tx2)',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              Linha B
                            </span>
                            {(tela.ca?.ty || []).map((t, i) => (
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
                            {(tela.ca?.tx || []).map((t, i) => (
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
                            {tela.ca?.tem ? (
                              <>
                                <span
                                  style={{
                                    position: 'absolute',
                                    left: tela.ca?.x,
                                    top: tela.ca?.y,
                                    width: '17px',
                                    height: '17px',
                                    margin: '-9px 0 0 -9px',
                                    boxSizing: 'border-box',
                                    borderRadius: '50%',
                                    background: 'var(--er)',
                                    border: '3px solid var(--sf)',
                                    transition: 'left .45s, top .45s',
                                    animation: 'ef-pop .4s .5s ease-out backwards',
                                  }}
                                />
                                <span
                                  style={{
                                    position: 'absolute',
                                    left: tela.ca?.x,
                                    top: tela.ca?.y,
                                    transform: `translate(${tela.ca?.ta}, -150%)`,
                                    padding: '3px 10px 4px',
                                    borderRadius: '10px',
                                    background: 'var(--er)',
                                    color: 'var(--ertx)',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    whiteSpace: 'nowrap',
                                    transition: 'left .45s, top .45s',
                                    animation: 'ef-surge .4s .7s backwards',
                                  }}
                                >
                                  {tela.ca?.pt}
                                </span>
                              </>
                            ) : null}
                            <span
                              style={{ position: 'absolute', left: '0', right: '0', top: 'calc(100% + 27px)', textAlign: 'center', fontSize: '15px' }}
                            >
                              Limite de liquidez, LL (%)
                            </span>
                            {tela.ca?.vazio ? (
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
                                  color: 'var(--tx)',
                                }}
                              >
                                <span style={{ padding: '8px 14px', borderRadius: '12px', background: 'var(--sf)' }}>{tela.ca?.falta}</span>
                              </span>
                            ) : null}
                          </div>
                        </section>
                      </div>
                    ) : null}
                    {tela.eRes ? (
                      <>
                        {tela.faltaR ? (
                          <p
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
                            {tela.txtR}
                          </p>
                        ) : null}
                        <section
                          className="en"
                          aria-live="polite"
                          style={{
                            borderRadius: '28px',
                            background: 'var(--bz)',
                            color: '#ffffff',
                            padding: 'clamp(18px, 2.4vw, 30px)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '18px',
                          }}
                        >
                          <div>
                            <h2 style={{ margin: '0', fontSize: 'clamp(26px, 5vw, 34px)', lineHeight: '1.1', fontWeight: '700' }}>{tela.cl?.t}</h2>
                            <p style={{ margin: '6px 0 0', fontSize: '18px', lineHeight: '1.35' }}>{tela.cl?.p}</p>
                          </div>
                          {tela.cl?.temF ? (
                            <div>
                              <div
                                role="img"
                                aria-label={tela.cl?.falt}
                                style={{ display: 'flex', height: '52px', borderRadius: '14px', overflow: 'hidden', background: '#ffffff33' }}
                              >
                                {(tela.cl?.fb || []).map((f, i) => (
                                  <span
                                    key={i}
                                    style={{
                                      flex: 'none',
                                      width: f.w,
                                      boxSizing: 'border-box',
                                      padding: '0 4px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      overflow: 'hidden',
                                      background: f.bg,
                                      color: '#14213d',
                                      fontSize: '15px',
                                      fontWeight: '600',
                                      whiteSpace: 'nowrap',
                                      animation: `ef-cresce .5s ${f.dl} backwards`,
                                    }}
                                  >
                                    {f.t}
                                  </span>
                                ))}
                              </div>
                              <ul
                                style={{
                                  margin: '10px 0 0',
                                  padding: '0',
                                  listStyle: 'none',
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '6px 18px',
                                  fontSize: '16px',
                                  lineHeight: '1.3',
                                }}
                              >
                                {(tela.cl?.fl || []).map((f, i) => (
                                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span
                                      aria-hidden="true"
                                      style={{ flex: 'none', width: '14px', height: '14px', borderRadius: '4px', background: f.bg }}
                                    />
                                    <span>
                                      {f.n} <strong style={{ fontWeight: '600', fontVariantNumeric: 'tabular-nums' }}>{f.v}</strong>
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                          {tela.cl?.tem ? (
                            <dl style={{ margin: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                              {(tela.cl?.cls || []).map((c, i) => (
                                <div
                                  key={i}
                                  style={{
                                    borderRadius: '16px',
                                    background: 'var(--tl)',
                                    color: 'var(--tltx)',
                                    padding: '12px 16px 14px',
                                    lineHeight: '1.25',
                                  }}
                                >
                                  <dt style={{ fontSize: '15px', color: 'var(--tltx2)' }}>{c.n}</dt>
                                  <dd style={{ margin: '2px 0 0', fontSize: '21px', fontWeight: '700' }}>{c.v}</dd>
                                  <dd style={{ margin: '3px 0 0', fontSize: '15px' }}>{c.d}</dd>
                                </div>
                              ))}
                            </dl>
                          ) : null}
                        </section>
                        <div className="en2" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          <section
                            className="gc"
                            style={{
                              minWidth: '0',
                              boxSizing: 'border-box',
                              background: 'var(--sf)',
                              border: '2px solid var(--ln)',
                              borderRadius: '22px',
                              padding: 'clamp(16px, 2vw, 24px)',
                              flex: 'none',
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
                              <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Curva granulométrica</h2>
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
                            <p style={{ margin: '0 0 6px', fontSize: '16px', color: 'var(--tx2)' }}>Passante (%)</p>
                            <div
                              className="gx"
                              role="img"
                              aria-label={tela.cg?.alt}
                              style={{ position: 'relative', flex: '1 0 380px', minHeight: '380px', margin: '6px 12px 54px 46px' }}
                            >
                              {(tela.cg?.fx || []).map((b, i) => (
                                <span key={i} style={{ position: 'absolute', top: '0', bottom: '0', left: b.x, width: b.w, background: b.bg }} />
                              ))}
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
                                <path
                                  d={tela.cg?.dm}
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
                                    transform: `translateX(${t.a})`,
                                    fontSize: '14px',
                                    color: 'var(--tx2)',
                                    fontVariantNumeric: 'tabular-nums',
                                    whiteSpace: 'nowrap',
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
                                    width: '11px',
                                    height: '11px',
                                    margin: '-6px 0 0 -6px',
                                    boxSizing: 'border-box',
                                    borderRadius: '50%',
                                    background: p.f,
                                    border: `2px solid ${p.s}`,
                                    transition: 'left .45s, top .45s',
                                    animation: `ef-pop .4s ${p.dl} ease-out backwards`,
                                  }}
                                />
                              ))}
                              {(tela.cg?.dl || []).map((d, i) => (
                                <span
                                  key={i}
                                  style={{
                                    position: 'absolute',
                                    left: d.x,
                                    top: d.y,
                                    transform: `translate(${d.a}, -125%)`,
                                    padding: '2px 8px 3px',
                                    borderRadius: '9px',
                                    background: 'var(--er)',
                                    color: 'var(--ertx)',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    whiteSpace: 'nowrap',
                                    animation: 'ef-surge .4s 1s backwards',
                                  }}
                                >
                                  {d.t}
                                </span>
                              ))}
                              <span
                                style={{
                                  position: 'absolute',
                                  left: '0',
                                  right: '0',
                                  top: 'calc(100% + 27px)',
                                  textAlign: 'center',
                                  fontSize: '15px',
                                }}
                              >
                                Diâmetro dos grãos (mm, escala log)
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
                                  <span
                                    aria-hidden="true"
                                    style={{ flex: 'none', width: '14px', height: '14px', borderRadius: '4px', background: l.c }}
                                  />
                                  {l.n}
                                </li>
                              ))}
                              <li style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                <span
                                  aria-hidden="true"
                                  style={{
                                    flex: 'none',
                                    width: '11px',
                                    height: '11px',
                                    boxSizing: 'border-box',
                                    borderRadius: '50%',
                                    background: 'var(--rt)',
                                  }}
                                />
                                Peneiramento
                              </li>
                              {tela.cg?.temS ? (
                                <li style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                  <span
                                    aria-hidden="true"
                                    style={{
                                      flex: 'none',
                                      width: '11px',
                                      height: '11px',
                                      boxSizing: 'border-box',
                                      borderRadius: '50%',
                                      border: '2px solid var(--rt)',
                                      background: 'var(--sf)',
                                    }}
                                  />
                                  Sedimentação
                                </li>
                              ) : null}
                            </ul>
                          </section>
                        </div>
                        <div className="en3" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
                          <section
                            style={{
                              minWidth: '0',
                              boxSizing: 'border-box',
                              background: 'var(--sf)',
                              border: '2px solid var(--ln)',
                              borderRadius: '22px',
                              padding: 'clamp(16px, 2vw, 24px)',
                              flex: '1 1 340px',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '8px' }}>
                              <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Diâmetros e coeficientes</h2>
                              <button
                                type="button"
                                className="cl"
                                onClick={tela.vaiPen}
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
                                Ver dados
                              </button>
                            </div>
                            <table className="rs" style={{ width: '100%', fontSize: '17px' }}>
                              <tbody>
                                {(tela.tabD || []).map((r, i) => (
                                  <tr key={i}>
                                    <th
                                      scope="row"
                                      style={{
                                        width: '62%',
                                        padding: '8px 8px 8px 0',
                                        borderBottom: '1px solid var(--ln)',
                                        textAlign: 'left',
                                        fontWeight: '400',
                                        lineHeight: '1.2',
                                      }}
                                    >
                                      {r.n}
                                    </th>
                                    <td
                                      style={{
                                        width: '38%',
                                        padding: '8px 0',
                                        borderBottom: '1px solid var(--ln)',
                                        textAlign: 'right',
                                        fontWeight: '600',
                                        whiteSpace: 'nowrap',
                                        fontVariantNumeric: 'tabular-nums',
                                      }}
                                    >
                                      {r.v}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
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
                              flex: '1.2 1 420px',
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
                              <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Carta de plasticidade</h2>
                              {tela.ca?.tem ? (
                                <button
                                  type="button"
                                  className="cl"
                                  onClick={tela.salvaC}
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
                            <p style={{ margin: '0 0 6px', fontSize: '16px', color: 'var(--tx2)' }}>Índice de plasticidade, IP (%)</p>
                            <div
                              className="gx"
                              role="img"
                              aria-label={tela.ca?.alt}
                              style={{ position: 'relative', flex: '1 0 300px', minHeight: '300px', margin: '6px 12px 54px 46px' }}
                            >
                              <svg
                                viewBox="0 0 100 100"
                                preserveAspectRatio="none"
                                aria-hidden="true"
                                style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}
                              >
                                <path d={tela.ca?.cz} fill="var(--sf2)" stroke="var(--bd)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                                <path d={tela.ca?.grade} stroke="var(--gd)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
                                <path
                                  d="M50 0V100"
                                  stroke="var(--bd)"
                                  strokeWidth="2"
                                  strokeDasharray="7 6"
                                  vectorEffect="non-scaling-stroke"
                                  fill="none"
                                />
                                <path
                                  d={tela.ca?.a}
                                  stroke="var(--rt)"
                                  strokeWidth="3"
                                  vectorEffect="non-scaling-stroke"
                                  fill="none"
                                  strokeLinecap="round"
                                />
                                <path d="M0 0V100H100" stroke="var(--tx)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
                              </svg>
                              {(tela.ca?.zl || []).map((z, i) => (
                                <span
                                  key={i}
                                  style={{
                                    position: 'absolute',
                                    left: z.x,
                                    top: z.y,
                                    transform: 'translate(-50%, -50%)',
                                    fontSize: z.f,
                                    fontWeight: '700',
                                    color: 'var(--tx2)',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {z.n}
                                </span>
                              ))}
                              <span
                                style={{
                                  position: 'absolute',
                                  left: '94%',
                                  top: tela.ca?.ay,
                                  transform: 'translate(-100%, -100%) rotate(-28deg)',
                                  transformOrigin: '100% 100%',
                                  paddingBottom: '4px',
                                  fontSize: '14px',
                                  fontWeight: '600',
                                  color: 'var(--rt)',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                Linha A
                              </span>
                              <span
                                style={{
                                  position: 'absolute',
                                  left: '50%',
                                  top: '6px',
                                  marginLeft: '6px',
                                  fontSize: '14px',
                                  fontWeight: '600',
                                  color: 'var(--tx2)',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                Linha B
                              </span>
                              {(tela.ca?.ty || []).map((t, i) => (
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
                              {(tela.ca?.tx || []).map((t, i) => (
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
                              {tela.ca?.tem ? (
                                <>
                                  <span
                                    style={{
                                      position: 'absolute',
                                      left: tela.ca?.x,
                                      top: tela.ca?.y,
                                      width: '17px',
                                      height: '17px',
                                      margin: '-9px 0 0 -9px',
                                      boxSizing: 'border-box',
                                      borderRadius: '50%',
                                      background: 'var(--er)',
                                      border: '3px solid var(--sf)',
                                      transition: 'left .45s, top .45s',
                                      animation: 'ef-pop .4s .5s ease-out backwards',
                                    }}
                                  />
                                  <span
                                    style={{
                                      position: 'absolute',
                                      left: tela.ca?.x,
                                      top: tela.ca?.y,
                                      transform: `translate(${tela.ca?.ta}, -150%)`,
                                      padding: '3px 10px 4px',
                                      borderRadius: '10px',
                                      background: 'var(--er)',
                                      color: 'var(--ertx)',
                                      fontSize: '16px',
                                      fontWeight: '600',
                                      whiteSpace: 'nowrap',
                                      transition: 'left .45s, top .45s',
                                      animation: 'ef-surge .4s .7s backwards',
                                    }}
                                  >
                                    {tela.ca?.pt}
                                  </span>
                                </>
                              ) : null}
                              <span
                                style={{
                                  position: 'absolute',
                                  left: '0',
                                  right: '0',
                                  top: 'calc(100% + 27px)',
                                  textAlign: 'center',
                                  fontSize: '15px',
                                }}
                              >
                                Limite de liquidez, LL (%)
                              </span>
                              {tela.ca?.vazio ? (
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
                                    color: 'var(--tx)',
                                  }}
                                >
                                  <span style={{ padding: '8px 14px', borderRadius: '12px', background: 'var(--sf)' }}>{tela.ca?.falta}</span>
                                </span>
                              ) : null}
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
                        </div>
                      </>
                    ) : null}
                  </div>
                ) : null}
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
                    <p style={{ margin: '5px 0 0' }}>
                      São dados de ensaio para estudar. O exemplo escolhido preenche as duas versões e substitui o que está na tela.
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
                      placeholder="Nome, como Furo 3 a 2 m"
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

export const Granulometria = comRascunho(GranulometriaBase, { ferr: 'granulometria', chaves: ['modo','s','l','c'], inicio });
