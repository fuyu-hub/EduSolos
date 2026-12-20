import { Component } from 'react';
import { exemplosCols } from '../logica/comum.js';
import { ListaSalvos } from '../componentes/ListaSalvos.jsx';
import { comRascunho } from '../logica/comRascunho.js';
import { baixarFigura } from '../componentes/baixarFigura.js';
import { CartaPlasticidade } from '../componentes/CartaPlasticidade.jsx';
import { BR, EX, GR, VAZIO, calmo, indices, inicio, linhaVazia, liquidez, plasticidade, tem, umid } from '../logica/indicesLimites.js';
import { BORDA, CINZA, ERRO, RED, casca, copia, fm, num } from '../logica/comum.js';
import '../estilo/ferramentas.css';

class IndicesLimitesBase extends Component {
  state = {};
  // alterna 0 e 1 quando a chave muda, para repetir uma animação
  vez(nome, chave) {
    const m = (this._v = this._v || {}),
      a = m[nome] || (m[nome] = { chave, n: 0 });
    if (a.chave !== chave) {
      a.chave = chave;
      a.n = 1 - a.n;
    }
    return a.n;
  }
  // o número corre do valor antigo até o novo em 0,4 s
  rolar(k, o) {
    const m = (this._n = this._n || {}),
      a = m[k];
    if (o.x === undefined) {
      delete m[k];
      return o.v;
    }
    if (!a || a.para === undefined || calmo()) {
      m[k] = { de: o.x, para: o.x, t: 0 };
      return o.v;
    }
    if (a.para !== o.x) {
      a.de = this.meio(a);
      a.para = o.x;
      a.t = Date.now();
      clearInterval(this._rel);
      this._rel = setInterval(() => {
        if (Object.values(this._n).every((z) => Date.now() - z.t > 400)) clearInterval(this._rel);
        this.forceUpdate();
      }, 33);
    }
    return fm(this.meio(a), o.d);
  }
  meio(a) {
    const p = Math.min(1, (Date.now() - a.t) / 400);
    return p >= 1 ? a.para : a.de + (a.para - a.de) * (1 - (1 - p) ** 3);
  }
  componentWillUnmount() {
    clearInterval(this._rel);
  }
  renderVals() {
    const s = { ...(this._i = this._i || inicio(this.props || {})), ...this.state },
      set = (o) => this.setState(o);
    const P = s.np ? { L: s.lp.map(() => ({})), qtd: 0, aviso: '', pronto: true } : plasticidade(s.lp, s.modoLP);
    const Q = indices(s.d, !s.np && P.LP !== undefined),
      R = Q.r,
      L = liquidez(s.ll, s.modoLL);
    const LL = tem(L.LL ?? null) ? L.LL : null,
      LP = P.LP ?? null,
      w = R.w ?? null;
    const IP = LL !== null && LP !== null ? LL - LP : null,
      inv = IP !== null && IP < 0;
    const IC = IP > 0 && w !== null ? (LL - w) / IP : null;
    const cP =
      s.np || IP === 0
        ? 'Não plástico'
        : IP === null || inv
          ? null
          : IP <= 5
            ? 'Ligeiramente plástico'
            : IP <= 10
              ? 'Plasticidade baixa'
              : IP <= 20
                ? 'Plasticidade média'
                : IP <= 40
                  ? 'Plasticidade alta'
                  : 'Plasticidade muito alta';
    const cC = IC === null ? null : IC < 0 ? 'Muito mole' : IC <= 0.5 ? 'Mole' : IC <= 0.75 ? 'Média' : IC <= 1 ? 'Rija' : 'Dura';
    // etapas
    const nomes = { G: 'Gs', V: 'volume', a: 'massa úmida', b: 'massa seca' },
      falta = Object.keys(nomes).filter((k) => !tem(num(s.d[k]))),
      ruimD = Object.keys(Q.err).length > 0 || !!Q.aviso;
    const vazioD = falta.length === 4,
      okD = !falta.length && !ruimD;
    const et = [
      [
        'dados',
        'Índices físicos',
        okD,
        ruimD,
        ruimD ? 'Confira os dados' : vazioD ? 'Sem dados' : falta.length ? 'Falta ' + falta.map((k) => nomes[k]).join(', ') : 'Completo',
      ],
      ['ll', 'Limite de liquidez', L.pronto, L.L.some((x) => x.e) || L.A >= 0, L.qtd + ' de 5 pontos'],
      [
        'lp',
        'Limite de plasticidade',
        P.pronto && (s.np || P.qtd > 0),
        P.L.some((x) => x.e) || (!!P.aviso && !P.pronto),
        s.np ? 'Não plástico' : P.qtd + ' de 3 valores',
      ],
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
    // campos
    const campo = (k, n, u, ph, h) => ({
      id: 'c-' + k,
      hid: 'h-' + k,
      n,
      u,
      ph,
      v: s.d[k],
      h: Q.err[k] || h,
      hc: Q.err[k] ? RED : CINZA,
      bd: Q.err[k] ? ERRO : BORDA,
      ruim: !!Q.err[k],
      set: (e) => set({ d: { ...s.d, [k]: e.target.value } }),
    });
    const camposA = [
      campo('a', 'Solo úmido + tara', 'g', '', 'Massa antes da estufa'),
      campo('b', 'Solo seco + tara', 'g', '', 'Massa depois da estufa'),
      campo('t', 'Tara', 'g', '0', 'Massa da cápsula vazia'),
      campo('V', 'Volume da amostra', 'cm³', '', 'Grãos, água e ar juntos'),
      campo('G', 'Gs dos grãos', '', '', 'Fica perto de 2,65 nas areias'),
      campo('gw', 'Peso específico da água', 'kN/m³', '10', 'Da água: 10 ou 9,81'),
    ];
    camposA[5].u = '';
    camposA[5].n = 'γw (kN/m³)';
    const camposB = [campo('emin', 'e mínimo', '', '', 'Estado mais compacto'), campo('emax', 'e máximo', '', '', 'Estado mais fofo')];
    // diagrama de fases
    const temF = R.vv > 0,
      H = 238,
      ks = temF ? R.vs / R.V : 0,
      kw = temF ? Math.min(R.mw, R.vv) / R.V : 0,
      ys = 12 + H * (1 - ks),
      yw = ys - H * kw;
    const c = [(12 + yw) / 2, (yw + ys) / 2, (ys + 250) / 2];
    const gap = 52;
    if (c[2] > 228) c[2] = 228;
    if (c[1] > c[2] - gap) c[1] = c[2] - gap;
    if (c[0] > c[1] - gap) c[0] = c[1] - gap;
    if (c[0] < 20) c[0] = 20;
    if (c[1] < c[0] + gap) c[1] = c[0] + gap;
    if (c[2] < c[1] + gap) c[2] = c[1] + gap;
    const pct = (y) => ((y / 262) * 100).toFixed(1) + '%',
      ar = temF ? Math.max(0, R.vv - R.mw) : 0;
    const marca = [ys.toFixed(1), yw.toFixed(1)].join(),
      fase = {
        on: 'on' + this.vez('agua', marca) + (temF && R.mw > 0 ? '' : ' nada'),
        g: GR,
        l: BR,
        tem: temF,
        nao: !temF,
        ys,
        yw,
        alt: temF ? 'Volumes: ar ' + fm(ar) + ', água ' + fm(R.mw) + ' e sólidos ' + fm(R.vs) + ' cm³' : '',
        vol: temF
          ? [
              ['Ar', ar],
              ['Água', R.mw],
              ['Sólidos', R.vs],
            ].map(([n, v], i) => ({ n, v: fm(v) + ' cm³', y: pct(c[i]) }))
          : [],
        mas: temF
          ? [
              ['Ar', 0],
              ['Água', R.mw],
              ['Sólidos', R.ms],
            ].map(([n, v], i) => ({ n, v: fm(v, i ? 1 : 0) + ' g', y: pct(c[i]) }))
          : [],
        leg: temF
          ? [
              ['Ar', ar, 0],
              ['Água', R.mw, R.mw],
              ['Sólidos', R.vs, R.ms],
            ].map(([n, v, m]) => ({ n, v: fm(v) + ' cm³', m: fm(m, m ? 1 : 0) + ' g' }))
          : [],
        txt: !temF
          ? ''
          : Q.aviso
            ? 'A água não coube no espaço que sobra entre os grãos.'
            : R.S > 99
              ? 'Os vazios estão cheios de água.'
              : 'De cada 100 cm³ de solo, ' + fm(R.n, 0) + ' são vazios. A água ocupa ' + fm(R.S, 0) + '% deles.',
        falta: ruimD
          ? 'Corrija os dados marcados para ver as três partes do solo.'
          : 'Preencha massas, volume e Gs para ver quanto do solo é grão, água e ar.',
      };
    // resultados e contas
    const nada = { v: '–', u: '' },
      val = (x, d, u) => (tem(x ?? null) ? { v: fm(x, d), u, x, d } : nada),
      gw = fm(R.gw, R.gw % 1 ? 2 : 0);
    const precisa = (t) => ({ p: t, s: [] });
    const C = {
      w: [
        'Umidade',
        val(R.w, 1, '%'),
        () => ({
          p: 'Compara a massa de água com a de grãos secos. Pode passar de 100%.',
          s: [
            ['Água que evaporou', fm(R.mw, 2) + ' g'],
            ['Solo seco, sem a tara', fm(R.ms, 2) + ' g'],
            ['w = água / solo seco', fm(R.mw, 2) + ' / ' + fm(R.ms, 2) + ' = ' + fm(R.w) + '%'],
          ],
        }),
        'Preencha as massas úmida e seca.',
      ],
      e: [
        'Índice de vazios',
        val(R.e, 2, ''),
        () => ({
          p: 'Compara o espaço vazio com o volume de grãos. Não muda quando só a água muda.',
          s: [
            ['Volume dos grãos: Vs = Ms / Gs', fm(R.ms, 2) + ' / ' + fm(R.G, 2) + ' = ' + fm(R.vs) + ' cm³'],
            ['Volume de vazios: Vv = V − Vs', fm(R.V) + ' − ' + fm(R.vs) + ' = ' + fm(R.vv) + ' cm³'],
            ['e = Vv / Vs', fm(R.vv) + ' / ' + fm(R.vs) + ' = ' + fm(R.e, 2)],
          ],
        }),
        'Preencha massas, volume e Gs.',
      ],
      n: [
        'Porosidade',
        val(R.n, 1, '%'),
        () => ({
          p: 'Parte do volume total que não é grão. Nunca chega a 100%.',
          s: [
            ['Volume de vazios', fm(R.vv) + ' cm³'],
            ['n = Vv / V', fm(R.vv) + ' / ' + fm(R.V) + ' = ' + fm(R.n) + '%'],
            ['Conferência: n = e / (1 + e)', fm(R.e, 2) + ' / ' + fm(1 + R.e, 2) + ' = ' + fm(R.n) + '%'],
          ],
        }),
        'Preencha massas, volume e Gs.',
      ],
      S: [
        'Grau de saturação',
        val(R.S, 1, '%'),
        () => ({
          p: 'Quanto dos vazios está cheio de água.',
          s: [
            ['Volume de água (1 g ocupa 1 cm³)', fm(R.mw) + ' cm³'],
            ['Volume de vazios', fm(R.vv) + ' cm³'],
            ['S = Vw / Vv', fm(R.mw) + ' / ' + fm(R.vv) + ' = ' + fm(R.S) + '%'],
          ],
        }),
        'Preencha massas, volume e Gs.',
      ],
      gn: [
        'Peso específico natural, γn',
        val(R.gn, 2, 'kN/m³'),
        () => ({
          p: 'Peso do solo como ele está, com água, por volume.',
          s: [
            ['Massa úmida, sem a tara', fm(R.ms + R.mw, 2) + ' g'],
            ['γn = (M / V) · γw', fm(R.ms + R.mw, 2) + ' / ' + fm(R.V) + ' · ' + gw + ' = ' + fm(R.gn, 2) + ' kN/m³'],
          ],
        }),
        'Preencha as massas e o volume.',
      ],
      gd: [
        'Peso específico seco, γd',
        val(R.gd, 2, 'kN/m³'),
        () => ({
          p: 'Peso só dos grãos, dividido pelo volume total. Mostra o quanto o solo está compacto.',
          s: [
            ['Massa seca, sem a tara', fm(R.ms, 2) + ' g'],
            ['γd = (Ms / V) · γw', fm(R.ms, 2) + ' / ' + fm(R.V) + ' · ' + gw + ' = ' + fm(R.gd, 2) + ' kN/m³'],
            ['Conferência: γd = γn / (1 + w)', fm(R.gn, 2) + ' / ' + fm(1 + R.w / 100, 3) + ' = ' + fm(R.gd, 2) + ' kN/m³'],
          ],
        }),
        'Preencha as massas e o volume.',
      ],
      gsat: [
        'Peso específico saturado, γsat',
        val(R.gsat, 2, 'kN/m³'),
        () => ({
          p: 'Peso que o solo teria com todos os vazios cheios de água.',
          s: [
            [
              'γsat = γw · (Gs + e) / (1 + e)',
              gw + ' · (' + fm(R.G, 2) + ' + ' + fm(R.e, 2) + ') / (1 + ' + fm(R.e, 2) + ') = ' + fm(R.gsat, 2) + ' kN/m³',
            ],
          ],
        }),
        'Preencha massas, volume e Gs.',
      ],
      Dr: [
        'Compacidade relativa',
        val(R.Dr, 0, '%'),
        () => ({
          p: R.comp + '. Compara o solo com os estados mais fofo e mais compacto que ele pode ter.',
          s: [
            ['Até o estado mais fofo: emáx − e', fm(R.emax, 2) + ' − ' + fm(R.e, 2) + ' = ' + fm(R.emax - R.e, 2)],
            ['Faixa total: emáx − emín', fm(R.emax, 2) + ' − ' + fm(R.emin, 2) + ' = ' + fm(R.emax - R.emin, 2)],
            ['Dr = (emáx − e) / (emáx − emín)', fm(R.emax - R.e, 2) + ' / ' + fm(R.emax - R.emin, 2) + ' = ' + fm(R.Dr, 0) + '%'],
          ],
        }),
        R.drNao || 'Para areias e pedregulhos: preencha também o e mínimo e o e máximo.',
      ],
      LL: [
        'Limite de liquidez, LL',
        val(LL, 0, '%'),
        () => ({
          p:
            'Umidade em que a ranhura fecha com 25 golpes. Acima dela, o solo escorre como líquido.' +
            (L.pronto ? '' : ' Valor provisório: faltam pontos.'),
          s: [
            ['Reta que passa pelos pontos', 'w = ' + fm(L.A, 2) + ' · log N + ' + fm(L.B, 2)],
            ['Na reta, com N = 25', fm(L.A, 2) + ' · ' + fm(Math.log10(25), 3) + ' + ' + fm(L.B, 2) + ' = ' + fm(L.x)],
            ['LL, em número inteiro', LL + '%'],
          ],
        }),
        L.A >= 0 ? L.aviso : 'Preencha pelo menos dois pontos entre 15 e 35 golpes.',
      ],
      LP: [
        'Limite de plasticidade, LP',
        s.np ? { v: 'NP', u: '' } : val(LP, 0, '%'),
        () =>
          s.np
            ? { p: 'Não plástico: o solo não forma o rolinho de 3 mm, então não tem limite de plasticidade.', s: [] }
            : {
                p: 'Umidade em que o rolinho de 3 mm começa a quebrar.' + (P.pronto ? '' : ' Valor provisório: o ensaio ainda não fecha.'),
                s: [
                  ['Soma das umidades', P.u.map((x) => fm(x.w)).join(' + ')],
                  ['Média de ' + P.u.length + (P.u.length > 1 ? ' valores' : ' valor'), fm(P.m, 1) + '%'],
                  ['LP, em número inteiro', LP + '%'],
                ],
              },
        'Preencha os valores do rolinho.',
      ],
      IP: [
        'Índice de plasticidade, IP',
        s.np ? { v: 'NP', u: '' } : inv ? nada : val(IP, 0, '%'),
        () =>
          s.np
            ? { p: 'Solo não plástico.', s: [] }
            : {
                p: cP + '. Faixa de umidade em que o solo pode ser moldado.',
                s: [
                  ['IP = LL − LP', LL + ' − ' + LP + ' = ' + IP + '%'],
                  ['Classificação de Burmister', 'até 5 ligeiramente plástico, 10 baixa, 20 média, 40 alta'],
                ],
              },
        inv ? 'O LP ficou maior que o LL, e isso não é possível. Confira os dois ensaios.' : 'Precisa do LL e do LP.',
      ],
      IC: [
        'Índice de consistência, IC',
        val(IC, 2, ''),
        () => ({
          p: 'Consistência ' + cC.toLowerCase() + '. Diz onde a umidade natural está entre os dois limites.',
          s: [
            ['Umidade natural, dos índices físicos', fm(w) + '%'],
            ['IC = (LL − w) / IP', '(' + LL + ' − ' + fm(w) + ') / ' + IP + ' = ' + fm(IC, 2)],
            ['Faixas', 'até 0,5 mole; 0,75 média; 1 rija; acima, dura'],
          ],
        }),
        s.np || IP === 0 ? 'Não se aplica a solo não plástico.' : 'Precisa do LL, do LP e da umidade dos índices físicos.',
      ],
    };
    const gD = s.etapa === 'dados',
      ids = gD ? ['w', 'e', 'n', 'S', 'gn', 'gd', 'gsat', 'Dr'] : ['LL', 'LP', 'IP', 'IC'],
      sel = s.sel[gD ? 'dados' : s.etapa === 'lp' ? 'lp' : 'll'],
      grupo = gD ? 'dados' : s.etapa === 'lp' ? 'lp' : 'll';
    const res = ids.map((k) => ({
      n: C[k][0],
      v: this.rolar(k, C[k][1]),
      u: C[k][1].u,
      on: k === sel,
      bg: 'var(--tl)',
      fg: k === 'S' && Q.aviso ? RED : 'var(--tltx)',
      ir: () => set({ sel: { ...s.sel, [grupo]: k } }),
    }));
    const K = C[sel][1].v === '–' ? precisa(C[sel][3]) : C[sel][2](),
      conta = {
        a: 'tr' + this.vez('conta', s.etapa + sel),
        t: C[sel][0],
        p: K.p,
        s: K.s.map((x, i) => {
          const z = i === K.s.length - 1 && !['Classificação de Burmister', 'Faixas'].includes(x[0]) && !x[0].startsWith('Conferência');
          return { t: x[0], f: x[1], bg: z ? 'var(--hl)' : 'var(--sf2)', fg: z ? '#14213d' : 'var(--tx)' };
        }),
      };
    // tabelas
    const cols = { n: 'golpes', a: 'solo úmido mais tara', b: 'solo seco mais tara', t: 'tara', w: 'umidade' };
    const linhas = (qual, dados, calc, ks) =>
      dados.map((p, i) => {
        const x = calc.L[i],
          o = { tira: 'Remover linha ' + (i + 1), del: () => set({ [qual]: dados.length > 1 ? dados.filter((_, j) => j !== i) : [linhaVazia()] }) };
        ks.forEach(
          (k, j) =>
            (o['c' + j] = [
              {
                v: p[k] || '',
                al: 'Linha ' + (i + 1) + ', ' + cols[k],
                bd: (x.e && (k === 'n' ? x.en : !x.en)) || (k === 'n' && x.fora) ? ERRO : BORDA,
                set: (e) => set({ [qual]: dados.map((q, z) => (z === i ? { ...q, [k]: e.target.value } : q)) }),
              },
            ]),
        );
        o.wt = x.w !== undefined ? fm(x.w) + '%' : '–';
        o.st = x.e || (x.fora ? (x.n < 15 ? 'Menos de 15' : 'Mais de 35') : x.usa ? 'Na reta' : '');
        o.sc = x.e || x.fora || x.ruim ? RED : CINZA;
        o.dv = x.e || (x.dv === undefined ? '–' : (x.dv > 0 ? '+' : '') + fm(x.dv).replace('−0,0', '0,0') + '% ' + (x.ruim ? 'fora' : ''));
        return o;
      });
    const ptsLL = linhas('ll', s.ll, L, s.modoLL === 'm' ? ['n', 'a', 'b', 't'] : ['n', 'w']),
      ptsLP = linhas('lp', s.lp, P, s.modoLP === 'm' ? ['a', 'b', 't'] : ['w']);
    const modos = (k, arr, dados) =>
      [
        ['m', 'Massas'],
        ['w', 'Só umidade'],
      ].map(([m, n]) => ({
        n,
        on: s[k] === m,
        bg: s[k] === m ? 'var(--on)' : 'transparent',
        fg: s[k] === m ? '#ffffff' : 'var(--tx)',
        ir: () =>
          set({
            [k]: m,
            ...(m === 'w' && s[k] === 'm'
              ? {
                  [arr]: dados.map((p) => {
                    const u = umid(p, 'm');
                    return u.w !== undefined ? { ...p, w: fm(u.w, 2) } : p;
                  }),
                }
              : {}),
          }),
      }));
    const ck = (ok, t) => ({ t, f: ok ? 'var(--pri)' : 'var(--sf)', s: ok ? 'var(--pri)' : BORDA, d: ok ? 'M7.5 12.500l3 3 6-7' : 'M0 0' });
    // gráfico de fluidez
    const pts = L.L.filter((x) => x.ok),
      xs = pts.map((p) => p.n),
      x0 = Math.log10(Math.min(13, ...xs.map((n) => n * 0.9))),
      x1 = Math.log10(Math.max(40, ...xs.map((n) => n * 1.1))),
      px = (n) => ((Math.log10(n) - x0) / (x1 - x0)) * 100;
    const temR = LL !== null,
      wy = (n) => L.A * Math.log10(n) + L.B,
      ws = pts.map((p) => p.w).concat(temR ? [wy(15), wy(35)] : []),
      mn = ws.length ? Math.min(...ws) : 20,
      mxx = ws.length ? Math.max(...ws) : 50,
      am = Math.max(mxx - mn, 2),
      st = [1, 2, 5, 10, 20, 50, 100].find((q) => (am * 1.3) / q <= 5) || 200;
    const y0 = Math.max(0, Math.floor((mn - am * 0.1) / st) * st),
      y1 = Math.ceil((mxx + am * 0.15) / st) * st,
      py = (v) => ((y1 - v) / (y1 - y0)) * 100,
      pc = (v) => v.toFixed(2) + '%',
      ty = [];
    for (let v = y0; v <= y1 + 1e-9; v += st) ty.push(v);
    const tx = [10, 15, 20, 25, 30, 35, 50, 70, 100].filter((n) => px(n) >= 0 && px(n) <= 100),
      a0 = temR ? Math.min(15, ...xs) : 0,
      a1 = temR ? Math.max(35, ...xs) : 0;
    const gr = {
      tem: temR,
      vazio: !pts.length,
      mostra: pts.length > 0,
      falta: 'Os pontos aparecem aqui quando você preenche golpes e umidade.',
      alt: temR ? 'A umidade cai quando os golpes aumentam. Em 25 golpes, ' + fm(L.x) + '%.' : 'Gráfico sem reta',
      bx: px(15),
      bw: px(35) - px(15),
      grade: ty.map((v) => 'M0 ' + py(v).toFixed(2) + 'H100').join(''),
      reta: temR ? 'M' + px(15).toFixed(2) + ' ' + py(wy(15)).toFixed(2) + 'L' + px(35).toFixed(2) + ' ' + py(wy(35)).toFixed(2) : 'M0 0',
      proj: temR ? 'M0 ' + py(L.x).toFixed(2) + 'H' + px(25).toFixed(2) + 'V100' : 'M0 0',
      ty: ty.map((v) => ({ n: String(v), p: pc(py(v)) })),
      tx: tx.map((n) => ({ n: String(n), p: pc(px(n)), b: n === 25 ? 700 : 400, c: n === 25 ? RED : CINZA })),
      pts: pts.map((p) => ({
        x: pc(px(p.n)),
        y: pc(py(p.w)),
        f: p.usa ? 'var(--tx)' : 'var(--sf)',
        s: p.usa ? 'var(--sf)' : BORDA,
        dl: (0.3 + px(p.n) / 160).toFixed(2) + 's',
      })),
      lx: pc(px(25)),
      ly: pc(temR ? py(L.x) : 0),
      ll: temR ? 'LL ' + LL + '%' : '',
      eq: temR ? 'Reta: w = ' + fm(L.A, 2) + ' · log N + ' + fm(L.B, 2) : '',
      fora: pts.some((p) => !p.usa),
      foraTxt: ((f) =>
        f.length === 1
          ? 'Ponto vazado (' + f[0] + ' golpes): fica fora de 15 a 35 golpes, aparece no gráfico, mas não entra na reta.'
          : 'Pontos vazados (' +
            f.slice(0, -1).join(', ') +
            ' e ' +
            f[f.length - 1] +
            ' golpes): ficam fora de 15 a 35 golpes, aparecem no gráfico, mas não entram na reta.')(pts.filter((p) => !p.usa).map((p) => p.n)),
    };
    // figura do LP
    const V = P.v || [],
      maior = V.length ? Math.max(8, ...V.map((x) => Math.abs(x.dv) * 1.25)) : 8,
      lx = (d) => (50 + (d / maior) * 42).toFixed(1) + '%';
    const lpf = {
      tem: !s.np && V.length > 0,
      bl: lx(-5),
      br: lx(5),
      bw: ((10 / maior) * 42).toFixed(1) + '%',
      m: '50%',
      mt: V.length ? 'Média ' + fm(P.m) + '%' : '',
      b0: '−5%',
      b1: '+5%',
      p: V.map((x, i) => ({
        x: lx(x.dv),
        y: (((i + 0.5) / V.length) * 100 - 3).toFixed(1) + '%',
        t: fm(x.w) + '%',
        c: x.ruim ? '#fff6df' : '#c8643a',
        b: x.ruim ? '#c9421a' : '#8f4526',
        dl: (i * 0.12).toFixed(2) + 's',
      })),
      alt: V.length ? V.map((x) => fm(x.w) + '%').join(', ') + '. Média ' + fm(P.m) + '%.' : '',
      txt: s.np
        ? 'Sem rolinho não há o que comparar. O solo fica registrado como não plástico (NP).'
        : !V.length
          ? 'Cada valor aparece aqui como um rolinho, perto ou longe da média.'
          : P.pronto
            ? 'Sim. Há três valores ou mais dentro da faixa de 5% da média.'
            : V.length < 3
              ? 'Ainda não dá para saber. São necessários três valores.'
              : 'Ainda não. Rolinho claro é valor a mais de 5% da média.',
    };
    // resumo
    const mxr = LL !== null ? Math.max(LL * 1.35, (w || 0) * 1.12) : 100,
      q = (v) => Math.max(0, Math.min(100, (v / mxr) * 100)).toFixed(2) + '%',
      temRg = IP > 0,
      perto = IP / mxr < 0.2,
      wp = (w || 0) / mxr;
    const cls = [];
    if (cP)
      cls.push({
        n: 'Plasticidade',
        v: cP.replace('Plasticidade ', '').replace(/^./, (x) => x.toUpperCase()),
        d: s.np ? 'Não forma o rolinho' : 'IP de ' + IP + '%',
      });
    if (cC) cls.push({ n: 'Consistência', v: cC, d: 'IC de ' + fm(IC, 2) });
    if (R.comp) cls.push({ n: 'Compacidade', v: R.comp, d: 'Dr de ' + fm(R.Dr, 0) + '%' });
    if (R.S !== undefined && !Q.aviso) cls.push({ n: 'Água nos vazios', v: fm(R.S, 0) + '%', d: 'Grau de saturação' });
    const rg = {
      tem: temRg,
      cls,
      mt: temRg ? '0' : '18px',
      lp: q(LP || 0),
      ll: q(LL || 0),
      ip: q(IP || 0),
      n0: LP / mxr > 0.15 ? 'Semissólido' : '',
      n1: IP / mxr > 0.13 ? 'Plástico' : '',
      n2: 'Líquido',
      lpt: 'LP ' + LP + '%',
      llt: 'LL ' + LL + '%',
      ta: perto ? '-100%' : '-50%',
      tb: perto ? '0' : '-50%',
      temw: w !== null,
      w: q(w || 0),
      wt: w !== null ? 'Umidade: ' + fm(w) + '%' : '',
      tw: wp < 0.12 ? '-12%' : wp > 0.86 ? '-88%' : '-50%',
      alt: temRg ? 'LP ' + LP + '%, LL ' + LL + '%' + (w !== null ? ', umidade ' + fm(w) + '%' : '') : '',
      t: s.np
        ? 'Este solo não é plástico'
        : temRg && w !== null
          ? w < LP
            ? 'Este solo está no estado semissólido'
            : w > LL
              ? 'Este solo está no estado líquido'
              : 'Este solo está no estado plástico'
          : 'Como este solo se comporta',
      p: s.np
        ? 'O que importa nele é o quanto os grãos estão compactos.'
        : temRg && w !== null
          ? w < LP
            ? 'A umidade está abaixo do limite de plasticidade.'
            : w > LL
              ? 'A umidade passou do limite de liquidez.'
              : 'A umidade está entre os dois limites.'
          : 'Complete os dois limites e a umidade para ver onde ele está.',
    };
    const fR = [];
    if (!okD) fR.push('índices físicos');
    if (!L.pronto && !s.np) fR.push('limite de liquidez');
    if (!P.pronto) fR.push('limite de plasticidade');
    const lin = (ks) => ks.map((k) => ({ n: C[k][0], v: C[k][1].v, u: C[k][1].u }));
    const carrega = (x) => {
      const b = copia(x);
      while (b.ll.length < 5) b.ll.push(linhaVazia());
      while (b.lp.length < 3) b.lp.push(linhaVazia());
      set({ d: b.d, ll: b.ll, lp: b.lp, np: b.np, modoLL: b.modoLL || 'm', modoLP: b.modoLP || 'm', ex: false, limpando: false });
    };
    return {
      ...casca(this, this.props || {}),
      etapas,
      eDados: gD,
      eLL: s.etapa === 'll',
      eLP: s.etapa === 'lp',
      eRes: s.etapa === 'res',
      camposA,
      camposB,
      avisoI: !!Q.aviso,
      txtI: Q.aviso,
      fase,
      res,
      conta,
      modosLL: modos('modoLL', 'll', s.ll),
      modosLP: modos('modoLP', 'lp', s.lp),
      llM: s.modoLL === 'm',
      llW: s.modoLL === 'w',
      plast: !s.np,
      lpM: !s.np && s.modoLP === 'm',
      lpW: !s.np && s.modoLP === 'w',
      ptsLL,
      ptsLP,
      maisLL: () => set({ ll: [...s.ll, linhaVazia()] }),
      maisLP: () => set({ lp: [...s.lp, linhaVazia()] }),
      avisoL: !!L.aviso,
      txtL: L.aviso,
      avisoP: !!P.aviso,
      txtP: P.aviso,
      okLL: [
        ck(L.qtd >= 5, L.qtd + ' de 5 pontos entre 15 e 35'),
        ck(L.acima >= 2, '2 acima de 25 golpes'),
        ck(L.abaixo >= 2, '2 abaixo de 25 golpes'),
      ],
      okLP: s.np ? [ck(true, 'Registrado como não plástico')] : [ck(P.pronto, Math.min(P.qtd, 9) + ' de 3 valores dentro de 5% da média')],
      np: s.np,
      trocaNP: () => set({ np: !s.np }),
      gr,
      lpf,
      rg,
      faltaR: fR.length > 0,
      txtR: 'Ainda falta completar: ' + fR.join(', ') + '.',
      tabI: lin(['w', 'e', 'n', 'S', 'gn', 'gd', 'gsat']).concat([{ n: 'Peso específico da água usado, γw', v: gw, u: 'kN/m³' }]),
      tabL: [
        ...lin(['LL', 'LP']),
        { n: C.IP[0], v: C.IP[1].v, u: C.IP[1].u + (cP && !s.np ? ' · ' + cP : '') },
        { n: C.IC[0], v: C.IC[1].v, u: C.IC[1].u + (cC ? (C.IC[1].u ? ' · ' : '· ') + cC : '') },
      ],
      caLL: LL,
      caIP: IP,
      temCarta: !s.np && LL !== null && IP !== null && IP >= 0,
      vaiDados: () => set({ etapa: 'dados' }),
      vaiLL: () => set({ etapa: 'll' }),
      salvaG: baixarFigura,
      limpando: s.limpando,
      normal: !s.limpando,
      pedeLimpar: () => set({ limpando: true }),
      naoLimpa: () => set({ limpando: false }),
      limpa: () => carrega(VAZIO),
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
          meus: [
            ...s.meus,
            copia({
              nome: s.nomeEx.trim(),
              txt: 'Guardado por você.',
              cor: '#1d4fc4',
              d: s.d,
              ll: s.ll,
              lp: s.lp,
              np: s.np,
              modoLL: s.modoLL,
              modoLP: s.modoLP,
            }),
          ],
          nomeEx: '',
        }),
    };
  }

  render() {
    const tela = this.renderVals();
    return (
      <>
        <main className="ferr-main">
              <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px 24px' }}>
                  <div>
                    <h1 style={{ margin: '0', fontSize: 'clamp(32px, 7vw, 42px)', lineHeight: '1.05', fontWeight: '800' }}>Índices e limites</h1>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                    {tela.limpando ? (
                      <span role="alert" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                        <span>Apagar todos os dados?</span>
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
                {tela.eDados ? (
                  <>
                    <div className="en" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
                      <section
                        style={{
                          minWidth: '0',
                          boxSizing: 'border-box',
                          background: 'var(--sf)',
                          border: '2px solid var(--ln)',
                          borderRadius: '22px',
                          padding: 'clamp(16px, 2vw, 24px)',
                          flex: '1.25 1 440px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '18px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Amostra</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(136px, 30%), 1fr))', gap: '14px 16px' }}>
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
                        {tela.avisoI ? (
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
                            {tela.txtI}
                          </p>
                        ) : null}
                        <div style={{ borderTop: '2px solid var(--ln)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '2px 12px' }}>
                            <h3 style={{ margin: '0', fontSize: '19px', fontWeight: '700' }}>Compacidade relativa</h3>
                            <span style={{ fontSize: '15px', color: 'var(--tx2)' }}>Só para areias e pedregulhos. Pode deixar em branco.</span>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(136px, 30%), 1fr))', gap: '14px 16px' }}>
                            {(tela.camposB || []).map((c, i) => (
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
                      </section>
                      <section
                        style={{
                          flex: '1 1 340px',
                          minWidth: '0',
                          boxSizing: 'border-box',
                          borderRadius: '22px',
                          background: 'var(--yp)',
                          color: 'var(--yptx)',
                          padding: 'clamp(16px, 2vw, 24px)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '16px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '10px' }}>
                          <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700', color: 'var(--ypt)' }}>
                            Diagrama de fases
                          </h2>
                        </div>
                        {tela.fase?.tem ? (
                          <div style={{ flex: '1', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
                            <div className="so-g" style={{ gridTemplateColumns: '1fr 1fr', fontSize: '16px', fontWeight: '600' }}>
                              <span>Volume</span>
                              <span style={{ textAlign: 'right' }}>Massa</span>
                            </div>
                            <div
                              role="img"
                              aria-label={tela.fase?.alt}
                              className="so-g"
                              style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(110px, 210px) minmax(0, 1fr)', gap: '12px' }}
                            >
                              <div style={{ position: 'relative' }}>
                                {(tela.fase?.vol || []).map((v, i) => (
                                  <span
                                    key={i}
                                    style={{
                                      position: 'absolute',
                                      right: '0',
                                      top: v.y,
                                      transform: 'translateY(-50%)',
                                      transition: 'top .6s',
                                      textAlign: 'right',
                                      lineHeight: '1.15',
                                    }}
                                  >
                                    <span style={{ display: 'block', fontSize: '15px' }}>{v.n}</span>
                                    <strong style={{ fontSize: '19px', fontWeight: '600', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                                      {v.v}
                                    </strong>
                                  </span>
                                ))}
                              </div>
                              <svg viewBox="0 0 240 262" aria-hidden="true" style={{ display: 'block', width: '100%', height: 'auto' }}>
                                <defs>
                                  <clipPath id="paa">
                                    <path d="M12 12H228V226Q228 250 204 250H36Q12 250 12 226Z" />
                                  </clipPath>
                                  <clipPath id="pab">
                                    <rect
                                      x="0"
                                      y="0"
                                      width="240"
                                      height="262"
                                      style={{ transform: `translateY(${tela.fase?.ys}px)`, transition: 'transform .6s cubic-bezier(.3,.8,.3,1)' }}
                                    />
                                  </clipPath>
                                </defs>
                                <g clipPath="url(#paa)">
                                  <rect width="240" height="262" fill="var(--ar)" />
                                  <g style={{ animation: 'ef-enche .8s .55s cubic-bezier(.2,.8,.3,1) backwards' }}>
                                    <g style={{ transform: `translateY(${tela.fase?.yw}px)`, transition: 'transform .6s cubic-bezier(.3,.8,.3,1)' }}>
                                      <rect width="240" height="262" fill="#3b9be0" />
                                      <rect width="240" height="5" fill="#7cc4f2" />
                                      <path
                                        className={tela.fase?.on}
                                        d="M0 3Q15 -8 30 3T60 3T90 3T120 3T150 3T180 3T210 3T240 3T270 3T300 3T330 3T360 3V8H0Z"
                                        fill="#7cc4f2"
                                        style={{ opacity: '0' }}
                                      />
                                    </g>
                                  </g>
                                  <g style={{ animation: 'ef-cai .6s cubic-bezier(.5,0,.7,1) backwards' }}>
                                    <g clipPath="url(#pab)">
                                      <rect width="240" height="262" fill="#8f4526" />
                                      <path d={tela.fase?.g} fill="#c8643a" />
                                      <path d={tela.fase?.l} fill="#e08a5e" />
                                    </g>
                                  </g>
                                </g>
                                <path
                                  d="M9 6V226Q9 253 36 253H204Q231 253 231 226V6"
                                  fill="none"
                                  stroke="#ffffff"
                                  strokeWidth="7"
                                  strokeLinecap="round"
                                />
                              </svg>
                              <div style={{ position: 'relative' }}>
                                {(tela.fase?.mas || []).map((v, i) => (
                                  <span
                                    key={i}
                                    style={{
                                      position: 'absolute',
                                      left: '0',
                                      top: v.y,
                                      transform: 'translateY(-50%)',
                                      transition: 'top .6s',
                                      lineHeight: '1.15',
                                    }}
                                  >
                                    <span style={{ display: 'block', fontSize: '15px' }}>{v.n}</span>
                                    <strong style={{ fontSize: '19px', fontWeight: '600', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                                      {v.v}
                                    </strong>
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="so-p" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                              <div style={{ flex: '0 1 100px', minWidth: '80px' }}>
                                <svg viewBox="0 0 240 262" aria-hidden="true" style={{ display: 'block', width: '100%', height: 'auto' }}>
                                  <defs>
                                    <clipPath id="pca">
                                      <path d="M12 12H228V226Q228 250 204 250H36Q12 250 12 226Z" />
                                    </clipPath>
                                    <clipPath id="pcb">
                                      <rect
                                        x="0"
                                        y="0"
                                        width="240"
                                        height="262"
                                        style={{ transform: `translateY(${tela.fase?.ys}px)`, transition: 'transform .6s cubic-bezier(.3,.8,.3,1)' }}
                                      />
                                    </clipPath>
                                  </defs>
                                  <g clipPath="url(#pca)">
                                    <rect width="240" height="262" fill="var(--ar)" />
                                    <g style={{ animation: 'ef-enche .8s .55s cubic-bezier(.2,.8,.3,1) backwards' }}>
                                      <g
                                        style={{ transform: `translateY(${tela.fase?.yw}px)`, transition: 'transform .6s cubic-bezier(.3,.8,.3,1)' }}
                                      >
                                        <rect width="240" height="262" fill="#3b9be0" />
                                        <rect width="240" height="5" fill="#7cc4f2" />
                                        <path
                                          className={tela.fase?.on}
                                          d="M0 3Q15 -8 30 3T60 3T90 3T120 3T150 3T180 3T210 3T240 3T270 3T300 3T330 3T360 3V8H0Z"
                                          fill="#7cc4f2"
                                          style={{ opacity: '0' }}
                                        />
                                      </g>
                                    </g>
                                    <g style={{ animation: 'ef-cai .6s cubic-bezier(.5,0,.7,1) backwards' }}>
                                      <g clipPath="url(#pcb)">
                                        <rect width="240" height="262" fill="#8f4526" />
                                        <path d={tela.fase?.g} fill="#c8643a" />
                                        <path d={tela.fase?.l} fill="#e08a5e" />
                                      </g>
                                    </g>
                                  </g>
                                  <path
                                    d="M9 6V226Q9 253 36 253H204Q231 253 231 226V6"
                                    fill="none"
                                    stroke="#ffffff"
                                    strokeWidth="7"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              </div>
                              <table className="fs" style={{ flex: '1', width: '100%', fontSize: '16px' }}>
                                <tbody>
                                  {(tela.fase?.leg || []).map((v, i) => (
                                    <tr key={i}>
                                      <th scope="row" style={{ width: '40%', padding: '6px 0', textAlign: 'left', fontWeight: '400' }}>
                                        {v.n}
                                      </th>
                                      <td
                                        style={{
                                          width: '60%',
                                          padding: '6px 0',
                                          textAlign: 'right',
                                          lineHeight: '1.25',
                                          whiteSpace: 'nowrap',
                                          fontVariantNumeric: 'tabular-nums',
                                        }}
                                      >
                                        <strong style={{ fontWeight: '600' }}>{v.v}</strong>
                                        <br />
                                        {v.m}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                            <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.35' }}>{tela.fase?.txt}</p>
                          </div>
                        ) : null}
                        {tela.fase?.nao ? (
                          <div
                            style={{
                              flex: '1',
                              minHeight: '260px',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '14px',
                              textAlign: 'center',
                            }}
                          >
                            <svg viewBox="0 0 240 262" aria-hidden="true" style={{ width: '150px', height: 'auto' }}>
                              <path d="M12 12H228V226Q228 250 204 250H36Q12 250 12 226Z" fill="var(--vz)" />
                              <path
                                d="M9 6V226Q9 253 36 253H204Q231 253 231 226V6"
                                fill="none"
                                stroke="#ffffff"
                                strokeWidth="7"
                                strokeLinecap="round"
                              />
                            </svg>
                            <p style={{ margin: '0', maxWidth: '30ch', fontSize: '18px', lineHeight: '1.35' }}>{tela.fase?.falta}</p>
                          </div>
                        ) : null}
                      </section>
                    </div>
                    <section
                      className="bz en2"
                      aria-label="Resultados"
                      aria-live="polite"
                      style={{ borderRadius: '28px', background: 'var(--bz)', color: '#ffffff', padding: 'clamp(14px, 1.8vw, 22px)' }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 22%), 1fr))', gap: '10px' }}>
                        {(tela.res || []).map((r, i) => (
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
                              background: r.bg,
                              color: r.fg,
                              lineHeight: '1.15',
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '2px 10px',
                            }}
                          >
                            <span style={{ flex: '1 1 92px', minWidth: '0', fontSize: '15px' }}>{r.n}</span>
                            <span style={{ whiteSpace: 'nowrap' }}>
                              <strong style={{ fontSize: '27px', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>{r.v}</strong>{' '}
                              <span style={{ fontSize: '14px' }}>{r.u}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </>
                ) : null}
                {tela.eLL ? (
                  <>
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
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                          <div>
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Limite de liquidez</h2>
                            <p style={{ margin: '3px 0 0', fontSize: '16px', color: 'var(--tx2)' }}>Aparelho de Casagrande, NBR 6459</p>
                          </div>
                          <div
                            role="group"
                            aria-label="O que você tem"
                            style={{ display: 'flex', gap: '4px', padding: '4px', borderRadius: '24px', background: 'var(--sf2)' }}
                          >
                            {(tela.modosLL || []).map((m, i) => (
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
                        {tela.llM ? (
                          <div style={{ overflowX: 'auto', margin: '0 -5px', padding: '0 0 4px' }}>
                            <table className="tb tc" style={{ width: '100%', minWidth: '540px' }}>
                              <thead>
                                <tr>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '13%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Golpes
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '19%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Úmido + tara (g)
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '19%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Seco + tara (g)
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '16%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Tara (g)
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '13%',
                                      padding: '0 5px 8px',
                                      textAlign: 'right',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    w
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '12%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Situação
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '8%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    <span style={{ fontSize: '0' }}>Remover</span>
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {(tela.ptsLL || []).map((r, i) => (
                                  <tr key={i}>
                                    <td className="s3 o1" data-l="Golpes" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                    <td className="s2 o4" data-l="Úmido + tara (g)" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                    <td className="s2 o5" data-l="Seco + tara (g)" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                    <td className="s2 o6" data-l="Tara (g)" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                      className="s6 in o7"
                                      data-l="Umidade, w"
                                      style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}
                                    >
                                      <strong
                                        style={{ fontSize: '18px', fontWeight: '600', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                      >
                                        {r.wt}
                                      </strong>
                                    </td>
                                    <td className="s2 o2" data-l="Situação" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
                                      <span style={{ display: 'block', fontSize: '15px', lineHeight: '1.2', color: r.sc }}>{r.st}</span>
                                    </td>
                                    <td className="s1 x o3" style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}>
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
                        ) : null}
                        {tela.llW ? (
                          <div style={{ overflowX: 'auto', margin: '0 -5px', padding: '0 0 4px' }}>
                            <table className="tb tc" style={{ width: '100%', minWidth: '300px' }}>
                              <thead>
                                <tr>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '26%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Golpes
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '30%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Umidade (%)
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '32%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Situação
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '12%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    <span style={{ fontSize: '0' }}>Remover</span>
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {(tela.ptsLL || []).map((r, i) => (
                                  <tr key={i}>
                                    <td className="s3 o1" data-l="Golpes" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                    <td className="s3 o2" data-l="Umidade (%)" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                    <td className="s5 o3" data-l="Situação" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
                                      <span style={{ display: 'block', fontSize: '15px', lineHeight: '1.2', color: r.sc }}>{r.st}</span>
                                    </td>
                                    <td className="s1 x o4" style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}>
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
                        ) : null}
                        <div>
                          <button
                            type="button"
                            className="cl"
                            onClick={tela.maisLL}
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
                        {tela.avisoL ? (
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
                            {tela.txtL}
                          </p>
                        ) : null}
                        <div style={{ marginTop: 'auto', paddingTop: '4px' }}>
                          <ul
                            style={{
                              margin: '0',
                              padding: '0',
                              listStyle: 'none',
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '6px 22px',
                              fontSize: '16px',
                              lineHeight: '1.3',
                            }}
                          >
                            {(tela.okLL || []).map((k, i) => (
                              <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}>
                                  <circle cx="12" cy="12" r="10" fill={k.f} stroke={k.s} strokeWidth="2" />
                                  <path
                                    d={k.d}
                                    stroke="#ffffff"
                                    strokeWidth="2.6"
                                    className="mk"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                                <span>{k.t}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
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
                          flex: '1 1 400px',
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
                          <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Curva de fluidez</h2>
                          {tela.gr?.tem ? (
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
                        <p style={{ margin: '0 0 8px', fontSize: '16px', color: 'var(--tx2)' }}>Umidade (%)</p>
                        <div
                          className="gx"
                          role="img"
                          aria-label={tela.gr?.alt}
                          style={{ position: 'relative', flex: '1 0 290px', minHeight: '290px', margin: '6px 8px 46px 46px' }}
                        >
                          <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                            style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}
                          >
                            <rect x={tela.gr?.bx} y="0" width={tela.gr?.bw} height="100" fill="var(--sf2)" />
                            <path d={tela.gr?.grade} stroke="var(--gd)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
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
                              animation: 'ef-revela .9s .25s ease-out backwards',
                            }}
                          >
                            <path
                              d={tela.gr?.reta}
                              stroke="var(--rt)"
                              strokeWidth="3"
                              vectorEffect="non-scaling-stroke"
                              fill="none"
                              strokeLinecap="round"
                            />
                            <path
                              d={tela.gr?.proj}
                              stroke="var(--er)"
                              strokeWidth="2"
                              strokeDasharray="6 5"
                              vectorEffect="non-scaling-stroke"
                              fill="none"
                            />
                            <path d="M0 0V100H100" stroke="var(--tx)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
                          </svg>
                          {(tela.gr?.ty || []).map((t, i) => (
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
                          {(tela.gr?.tx || []).map((t, i) => (
                            <span
                              key={i}
                              style={{
                                position: 'absolute',
                                left: t.p,
                                top: 'calc(100% + 5px)',
                                transform: 'translateX(-50%)',
                                fontSize: '14px',
                                fontWeight: t.b,
                                color: t.c,
                              }}
                            >
                              {t.n}
                            </span>
                          ))}
                          {(tela.gr?.pts || []).map((p, i) => (
                            <span
                              key={i}
                              style={{
                                position: 'absolute',
                                left: p.x,
                                top: p.y,
                                width: '13px',
                                height: '13px',
                                margin: '-7px 0 0 -7px',
                                boxSizing: 'border-box',
                                borderRadius: '50%',
                                background: p.f,
                                border: `2px solid ${p.s}`,
                                transition: 'left .45s, top .45s',
                                animation: `ef-pop .4s ${p.dl} ease-out backwards`,
                              }}
                            />
                          ))}
                          {tela.gr?.tem ? (
                            <>
                              <span
                                style={{
                                  position: 'absolute',
                                  left: tela.gr?.lx,
                                  top: tela.gr?.ly,
                                  width: '17px',
                                  height: '17px',
                                  margin: '-9px 0 0 -9px',
                                  boxSizing: 'border-box',
                                  borderRadius: '50%',
                                  background: 'var(--er)',
                                  border: '3px solid var(--sf)',
                                  transition: 'left .45s, top .45s',
                                  animation: 'ef-pop .4s .95s ease-out backwards',
                                }}
                              />
                              <span
                                style={{
                                  position: 'absolute',
                                  left: `calc(${tela.gr?.lx} + 13px)`,
                                  top: `calc(${tela.gr?.ly} - 36px)`,
                                  padding: '3px 10px 4px',
                                  borderRadius: '10px',
                                  background: 'var(--er)',
                                  color: 'var(--ertx)',
                                  fontSize: '16px',
                                  fontWeight: '600',
                                  whiteSpace: 'nowrap',
                                  transition: 'left .45s, top .45s',
                                  animation: 'ef-surge .4s 1.15s backwards',
                                }}
                              >
                                {tela.gr?.ll}
                              </span>
                            </>
                          ) : null}
                          <span
                            style={{ position: 'absolute', left: '0', right: '0', top: 'calc(100% + 25px)', textAlign: 'center', fontSize: '15px' }}
                          >
                            Número de golpes (escala log)
                          </span>
                          {tela.gr?.vazio ? (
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
                              {tela.gr?.falta}
                            </span>
                          ) : null}
                        </div>
                        <div
                          style={{
                            marginTop: '2px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            fontSize: '15px',
                            lineHeight: '1.35',
                            color: 'var(--tx2)',
                          }}
                        >
                          {tela.gr?.fora ? (
                            <p style={{ margin: '0', display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                              <span
                                aria-hidden="true"
                                style={{
                                  flex: '0 0 auto',
                                  width: '11px',
                                  height: '11px',
                                  boxSizing: 'border-box',
                                  borderRadius: '50%',
                                  border: '2px solid var(--bd)',
                                  background: 'var(--sf)',
                                  transform: 'translateY(1px)',
                                }}
                              />
                              <span>{tela.gr?.foraTxt}</span>
                            </p>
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
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 22%), 1fr))', gap: '10px' }}>
                        {(tela.res || []).map((r, i) => (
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
                              background: r.bg,
                              color: r.fg,
                              lineHeight: '1.15',
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '2px 10px',
                            }}
                          >
                            <span style={{ flex: '1 1 92px', minWidth: '0', fontSize: '15px' }}>{r.n}</span>
                            <span style={{ whiteSpace: 'nowrap' }}>
                              <strong style={{ fontSize: '27px', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>{r.v}</strong>{' '}
                              <span style={{ fontSize: '14px' }}>{r.u}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </>
                ) : null}
                {tela.eLP ? (
                  <>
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
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                          <div>
                            <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Limite de plasticidade</h2>
                            <p style={{ margin: '3px 0 0', fontSize: '16px', color: 'var(--tx2)' }}>Rolinho de 3 mm, NBR 7180</p>
                          </div>
                          {tela.plast ? (
                            <div>
                              <div
                                role="group"
                                aria-label="O que você tem"
                                style={{ display: 'flex', gap: '4px', padding: '4px', borderRadius: '24px', background: 'var(--sf2)' }}
                              >
                                {(tela.modosLP || []).map((m, i) => (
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
                          ) : null}
                        </div>
                        <label htmlFor="np" style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '44px', fontSize: '17px' }}>
                          <input
                            id="np"
                            type="checkbox"
                            checked={tela.np}
                            onChange={tela.trocaNP}
                            style={{ flex: 'none', width: '24px', height: '24px', margin: '0', accentColor: 'var(--lk)' }}
                          />
                          <span>O solo quebrou antes de formar o rolinho (não plástico)</span>
                        </label>
                        {tela.lpM ? (
                          <div style={{ overflowX: 'auto', margin: '0 -5px', padding: '0 0 4px' }}>
                            <table className="tb tc" style={{ width: '100%', minWidth: '500px' }}>
                              <thead>
                                <tr>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '20%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Úmido + tara (g)
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '20%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Seco + tara (g)
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '17%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Tara (g)
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '13%',
                                      padding: '0 5px 8px',
                                      textAlign: 'right',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    w
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '21%',
                                      padding: '0 5px 8px',
                                      textAlign: 'right',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Diferença da média
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '9%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    <span style={{ fontSize: '0' }}>Remover</span>
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {(tela.ptsLP || []).map((r, i) => (
                                  <tr key={i}>
                                    <td className="s2 o1" data-l="Úmido + tara (g)" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                    <td className="s2 o2" data-l="Seco + tara (g)" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                    <td className="s2 o3" data-l="Tara (g)" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                      className="s2 o4"
                                      data-l="Umidade, w"
                                      style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}
                                    >
                                      <strong
                                        style={{ fontSize: '18px', fontWeight: '600', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                      >
                                        {r.wt}
                                      </strong>
                                    </td>
                                    <td className="s3 o5" data-l="Diferença da média" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
                                      <span
                                        style={{
                                          display: 'block',
                                          textAlign: 'right',
                                          fontSize: '17px',
                                          fontVariantNumeric: 'tabular-nums',
                                          whiteSpace: 'nowrap',
                                          color: r.sc,
                                        }}
                                      >
                                        {r.dv}
                                      </span>
                                    </td>
                                    <td className="s1 x o6" style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}>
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
                        ) : null}
                        {tela.lpW ? (
                          <div style={{ overflowX: 'auto', margin: '0 -5px', padding: '0 0 4px' }}>
                            <table className="tb tc" style={{ width: '100%', minWidth: '300px' }}>
                              <thead>
                                <tr>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '44%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Umidade (%)
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '42%',
                                      padding: '0 5px 8px',
                                      textAlign: 'right',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    Diferença da média
                                  </th>
                                  <th
                                    scope="col"
                                    style={{
                                      width: '14%',
                                      padding: '0 5px 8px',
                                      textAlign: 'left',
                                      fontSize: '15px',
                                      lineHeight: '1.2',
                                      fontWeight: '600',
                                      color: 'var(--tx2)',
                                      verticalAlign: 'bottom',
                                    }}
                                  >
                                    <span style={{ fontSize: '0' }}>Remover</span>
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {(tela.ptsLP || []).map((r, i) => (
                                  <tr key={i}>
                                    <td className="s3 o1" data-l="Umidade (%)" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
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
                                    <td className="s2 o2" data-l="Diferença" style={{ padding: '8px 5px 0', verticalAlign: 'middle' }}>
                                      <span
                                        style={{
                                          display: 'block',
                                          textAlign: 'right',
                                          fontSize: '17px',
                                          fontVariantNumeric: 'tabular-nums',
                                          whiteSpace: 'nowrap',
                                          color: r.sc,
                                        }}
                                      >
                                        {r.dv}
                                      </span>
                                    </td>
                                    <td className="s1 x o3" style={{ padding: '8px 5px 0', verticalAlign: 'middle', textAlign: 'right' }}>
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
                        ) : null}
                        {tela.plast ? (
                          <div>
                            <button
                              type="button"
                              className="cl"
                              onClick={tela.maisLP}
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
                              Adicionar valor
                            </button>
                          </div>
                        ) : null}
                        {tela.avisoP ? (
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
                            {tela.txtP}
                          </p>
                        ) : null}
                        <div style={{ marginTop: 'auto', paddingTop: '4px' }}>
                          <ul
                            style={{
                              margin: '0',
                              padding: '0',
                              listStyle: 'none',
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '6px 22px',
                              fontSize: '16px',
                              lineHeight: '1.3',
                            }}
                          >
                            {(tela.okLP || []).map((k, i) => (
                              <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}>
                                  <circle cx="12" cy="12" r="10" fill={k.f} stroke={k.s} strokeWidth="2" />
                                  <path
                                    d={k.d}
                                    stroke="#ffffff"
                                    strokeWidth="2.6"
                                    className="mk"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                                <span>{k.t}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </section>
                      <section
                        style={{
                          flex: '1 1 340px',
                          minWidth: '0',
                          boxSizing: 'border-box',
                          borderRadius: '22px',
                          background: 'var(--yp)',
                          color: 'var(--yptx)',
                          padding: 'clamp(16px, 2vw, 24px)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        }}
                      >
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700', color: 'var(--ypt)' }}>
                          Os valores concordam?
                        </h2>
                        <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.35' }}>{tela.lpf?.txt}</p>
                        {tela.lpf?.tem ? (
                          <div
                            role="img"
                            aria-label={tela.lpf?.alt}
                            style={{
                              position: 'relative',
                              flex: '1',
                              minHeight: '210px',
                              width: 'calc(100% - 8px)',
                              maxWidth: '460px',
                              margin: '20px auto 34px',
                            }}
                          >
                            <span
                              style={{
                                position: 'absolute',
                                left: tela.lpf?.bl,
                                width: tela.lpf?.bw,
                                top: '0',
                                bottom: '0',
                                background: 'var(--yb)',
                                borderRadius: '8px',
                                transition: 'left .5s, width .5s',
                              }}
                            />
                            <span
                              style={{
                                position: 'absolute',
                                left: tela.lpf?.m,
                                top: '0',
                                bottom: '0',
                                width: '3px',
                                marginLeft: '-1px',
                                background: 'var(--yptx)',
                              }}
                            />
                            <span
                              style={{
                                position: 'absolute',
                                left: tela.lpf?.m,
                                top: '-24px',
                                transform: 'translateX(-50%)',
                                fontSize: '16px',
                                fontWeight: '600',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {tela.lpf?.mt}
                            </span>
                            {(tela.lpf?.p || []).map((p, i) => (
                              <span key={i}>
                                <span
                                  style={{ position: 'absolute', inset: '0', animation: `ef-rola .6s ${p.dl} cubic-bezier(.2,.8,.3,1) backwards` }}
                                >
                                  <svg
                                    viewBox="0 0 120 26"
                                    aria-hidden="true"
                                    style={{
                                      position: 'absolute',
                                      left: p.x,
                                      top: p.y,
                                      width: '84px',
                                      height: '18px',
                                      margin: '-9px 0 0 -42px',
                                      overflow: 'visible',
                                      transition: 'left .5s, top .5s',
                                    }}
                                  >
                                    <path d="M8 13Q34 6 60 13T112 12" stroke={p.b} strokeWidth="19" strokeLinecap="round" fill="none" />
                                    <path d="M8 13Q34 6 60 13T112 12" stroke={p.c} strokeWidth="14" strokeLinecap="round" fill="none" />
                                  </svg>
                                  <span
                                    style={{
                                      position: 'absolute',
                                      left: p.x,
                                      top: `calc(${p.y} + 10px)`,
                                      transform: 'translateX(-50%)',
                                      padding: '0 7px 1px',
                                      borderRadius: '8px',
                                      background: 'var(--yc)',
                                      fontSize: '15px',
                                      fontWeight: '600',
                                      whiteSpace: 'nowrap',
                                      transition: 'left .5s, top .5s',
                                    }}
                                  >
                                    {p.t}
                                  </span>
                                </span>
                              </span>
                            ))}
                            <span
                              style={{
                                position: 'absolute',
                                left: tela.lpf?.bl,
                                bottom: '-26px',
                                transform: 'translateX(-50%)',
                                fontSize: '15px',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {tela.lpf?.b0}
                            </span>
                            <span
                              style={{
                                position: 'absolute',
                                left: tela.lpf?.br,
                                bottom: '-26px',
                                transform: 'translateX(-50%)',
                                fontSize: '15px',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {tela.lpf?.b1}
                            </span>
                          </div>
                        ) : null}
                      </section>
                    </div>
                    <section
                      className="bz en2"
                      aria-label="Resultados"
                      aria-live="polite"
                      style={{ borderRadius: '28px', background: 'var(--bz)', color: '#ffffff', padding: 'clamp(14px, 1.8vw, 22px)' }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(140px, 22%), 1fr))', gap: '10px' }}>
                        {(tela.res || []).map((r, i) => (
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
                              background: r.bg,
                              color: r.fg,
                              lineHeight: '1.15',
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '2px 10px',
                            }}
                          >
                            <span style={{ flex: '1 1 92px', minWidth: '0', fontSize: '15px' }}>{r.n}</span>
                            <span style={{ whiteSpace: 'nowrap' }}>
                              <strong style={{ fontSize: '27px', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>{r.v}</strong>{' '}
                              <span style={{ fontSize: '14px' }}>{r.u}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </>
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
                      style={{ borderRadius: '28px', background: 'var(--bz)', color: '#ffffff', padding: 'clamp(18px, 2.4vw, 30px)' }}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '10px 24px' }}>
                        <div style={{ flex: '1 1 360px', minWidth: '0' }}>
                          <h2 style={{ margin: '0', fontSize: 'clamp(26px, 5vw, 34px)', lineHeight: '1.1', fontWeight: '700' }}>{tela.rg?.t}</h2>
                          <p style={{ margin: '6px 0 0', fontSize: '18px', lineHeight: '1.35' }}>{tela.rg?.p}</p>
                        </div>
                      </div>
                      {tela.rg?.tem ? (
                        <div role="img" aria-label={tela.rg?.alt} style={{ position: 'relative', margin: '62px 0 46px', height: '70px' }}>
                          <span
                            style={{
                              position: 'absolute',
                              left: '0',
                              width: tela.rg?.lp,
                              top: '0',
                              bottom: '0',
                              borderRadius: '16px 0 0 16px',
                              transition: 'width .5s',
                              animation: 'ef-cresce .5s backwards',
                              background: '#ffd9c7',
                              color: '#14213d',
                              display: 'flex',
                              alignItems: 'flex-end',
                              justifyContent: 'center',
                              padding: '0 4px 9px',
                              boxSizing: 'border-box',
                              overflow: 'hidden',
                              fontSize: '16px',
                              fontWeight: '600',
                            }}
                          >
                            {tela.rg?.n0}
                          </span>
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.rg?.lp,
                              width: tela.rg?.ip,
                              top: '0',
                              bottom: '0',
                              transition: 'left .5s, width .5s',
                              animation: 'ef-cresce .4s .35s backwards',
                              background: '#ff8a5c',
                              color: '#14213d',
                              display: 'flex',
                              alignItems: 'flex-end',
                              justifyContent: 'center',
                              padding: '0 4px 9px',
                              boxSizing: 'border-box',
                              overflow: 'hidden',
                              fontSize: '16px',
                              fontWeight: '600',
                            }}
                          >
                            {tela.rg?.n1}
                          </span>
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.rg?.ll,
                              right: '0',
                              top: '0',
                              bottom: '0',
                              transition: 'left .5s',
                              animation: 'ef-cresce .35s .65s backwards',
                              borderRadius: '0 16px 16px 0',
                              background: '#8fd0f2',
                              color: '#14213d',
                              display: 'flex',
                              alignItems: 'flex-end',
                              justifyContent: 'center',
                              padding: '0 4px 9px',
                              boxSizing: 'border-box',
                              overflow: 'hidden',
                              fontSize: '16px',
                              fontWeight: '600',
                            }}
                          >
                            {tela.rg?.n2}
                          </span>
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.rg?.lp,
                              top: 'calc(100% + 8px)',
                              transform: `translateX(${tela.rg?.ta})`,
                              fontSize: '16px',
                              fontWeight: '600',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {tela.rg?.lpt}
                          </span>
                          <span
                            style={{
                              position: 'absolute',
                              left: tela.rg?.ll,
                              top: 'calc(100% + 8px)',
                              transform: `translateX(${tela.rg?.tb})`,
                              fontSize: '16px',
                              fontWeight: '600',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {tela.rg?.llt}
                          </span>
                          {tela.rg?.temw ? (
                            <span>
                              <span
                                style={{
                                  position: 'absolute',
                                  left: tela.rg?.w,
                                  top: '-10px',
                                  height: '46px',
                                  width: '5px',
                                  marginLeft: '-2px',
                                  borderRadius: '3px',
                                  background: '#ffc83d',
                                  border: '1px solid #14213d',
                                  boxSizing: 'border-box',
                                  transition: 'left .5s',
                                  animation: 'ef-desliza .9s .5s cubic-bezier(.2,.8,.3,1) backwards',
                                }}
                              />
                              <span
                                style={{
                                  position: 'absolute',
                                  left: tela.rg?.w,
                                  top: '-46px',
                                  transform: `translateX(${tela.rg?.tw})`,
                                  padding: '3px 12px 5px',
                                  borderRadius: '12px',
                                  background: '#ffc83d',
                                  color: '#14213d',
                                  fontSize: '16px',
                                  fontWeight: '600',
                                  whiteSpace: 'nowrap',
                                  transition: 'left .5s',
                                  animation: 'ef-desliza .9s .5s cubic-bezier(.2,.8,.3,1) backwards',
                                }}
                              >
                                {tela.rg?.wt}
                              </span>
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                      <dl
                        style={{
                          margin: `${tela.rg?.mt} 0 0`,
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                          gap: '10px',
                        }}
                      >
                        {(tela.rg?.cls || []).map((c, i) => (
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
                    </section>
                    <div className="en2" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch' }}>
                      <section
                        style={{
                          minWidth: '0',
                          boxSizing: 'border-box',
                          background: 'var(--sf)',
                          border: '2px solid var(--ln)',
                          borderRadius: '22px',
                          padding: 'clamp(16px, 2vw, 24px)',
                          flex: '1 1 470px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '8px' }}>
                          <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Índices físicos</h2>
                          <button
                            type="button"
                            className="cl"
                            onClick={tela.vaiDados}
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
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px 28px', alignItems: 'center' }}>
                          <div style={{ flex: '1 1 260px', minWidth: '0' }}>
                            <table className="rs" style={{ width: '100%', fontSize: '17px' }}>
                              <tbody>
                                {(tela.tabI || []).map((r, i) => (
                                  <tr key={i}>
                                    <th
                                      scope="row"
                                      style={{
                                        width: '66%',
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
                                        width: '34%',
                                        padding: '8px 0',
                                        borderBottom: '1px solid var(--ln)',
                                        textAlign: 'right',
                                        fontWeight: '600',
                                        whiteSpace: 'nowrap',
                                        fontVariantNumeric: 'tabular-nums',
                                      }}
                                    >
                                      {r.v} {r.u}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {tela.fase?.tem ? (
                            <div
                              style={{
                                flex: '1.1 1 280px',
                                minWidth: '0',
                                boxSizing: 'border-box',
                                borderRadius: '18px',
                                background: 'var(--yp)',
                                color: 'var(--yptx)',
                                padding: '16px 18px',
                              }}
                            >
                              <div className="" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ flex: '0 1 100px', minWidth: '80px' }}>
                                  <svg viewBox="0 0 240 262" aria-hidden="true" style={{ display: 'block', width: '100%', height: 'auto' }}>
                                    <defs>
                                      <clipPath id="pba">
                                        <path d="M12 12H228V226Q228 250 204 250H36Q12 250 12 226Z" />
                                      </clipPath>
                                      <clipPath id="pbb">
                                        <rect
                                          x="0"
                                          y="0"
                                          width="240"
                                          height="262"
                                          style={{
                                            transform: `translateY(${tela.fase?.ys}px)`,
                                            transition: 'transform .6s cubic-bezier(.3,.8,.3,1)',
                                          }}
                                        />
                                      </clipPath>
                                    </defs>
                                    <g clipPath="url(#pba)">
                                      <rect width="240" height="262" fill="var(--ar)" />
                                      <g style={{ animation: 'ef-enche .8s .55s cubic-bezier(.2,.8,.3,1) backwards' }}>
                                        <g
                                          style={{
                                            transform: `translateY(${tela.fase?.yw}px)`,
                                            transition: 'transform .6s cubic-bezier(.3,.8,.3,1)',
                                          }}
                                        >
                                          <rect width="240" height="262" fill="#3b9be0" />
                                          <rect width="240" height="5" fill="#7cc4f2" />
                                          <path
                                            className={tela.fase?.on}
                                            d="M0 3Q15 -8 30 3T60 3T90 3T120 3T150 3T180 3T210 3T240 3T270 3T300 3T330 3T360 3V8H0Z"
                                            fill="#7cc4f2"
                                            style={{ opacity: '0' }}
                                          />
                                        </g>
                                      </g>
                                      <g style={{ animation: 'ef-cai .6s cubic-bezier(.5,0,.7,1) backwards' }}>
                                        <g clipPath="url(#pbb)">
                                          <rect width="240" height="262" fill="#8f4526" />
                                          <path d={tela.fase?.g} fill="#c8643a" />
                                          <path d={tela.fase?.l} fill="#e08a5e" />
                                        </g>
                                      </g>
                                    </g>
                                    <path
                                      d="M9 6V226Q9 253 36 253H204Q231 253 231 226V6"
                                      fill="none"
                                      stroke="#ffffff"
                                      strokeWidth="7"
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                </div>
                                <table className="fs" style={{ flex: '1', width: '100%', fontSize: '16px' }}>
                                  <tbody>
                                    {(tela.fase?.leg || []).map((v, i) => (
                                      <tr key={i}>
                                        <th scope="row" style={{ width: '40%', padding: '6px 0', textAlign: 'left', fontWeight: '400' }}>
                                          {v.n}
                                        </th>
                                        <td
                                          style={{
                                            width: '60%',
                                            padding: '6px 0',
                                            textAlign: 'right',
                                            lineHeight: '1.25',
                                            whiteSpace: 'nowrap',
                                            fontVariantNumeric: 'tabular-nums',
                                          }}
                                        >
                                          <strong style={{ fontWeight: '600' }}>{v.v}</strong>
                                          <br />
                                          {v.m}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ) : null}
                        </div>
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
                          flex: '1 1 470px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '8px' }}>
                          <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Limites de consistência</h2>
                          <button
                            type="button"
                            className="cl"
                            onClick={tela.vaiLL}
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
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px 28px', alignItems: 'center' }}>
                          <div style={{ flex: '1 1 200px', minWidth: '0' }}>
                            <table className="rs" style={{ width: '100%', fontSize: '17px' }}>
                              <tbody>
                                {(tela.tabL || []).map((r, i) => (
                                  <tr key={i}>
                                    <th
                                      scope="row"
                                      style={{
                                        width: '66%',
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
                                        width: '34%',
                                        padding: '8px 0',
                                        borderBottom: '1px solid var(--ln)',
                                        textAlign: 'right',
                                        fontWeight: '600',
                                        whiteSpace: 'nowrap',
                                        fontVariantNumeric: 'tabular-nums',
                                      }}
                                    >
                                      {r.v} {r.u}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {tela.gr?.mostra ? (
                            <div style={{ flex: '1 1 400px', minWidth: '0' }}>
                              <p style={{ margin: '0 0 4px', fontSize: '15px', color: 'var(--tx2)' }}>Umidade (%)</p>
                              <div
                                className="gx"
                                role="img"
                                aria-label={tela.gr?.alt}
                                style={{ position: 'relative', flex: '1 0 250px', minHeight: '250px', margin: '6px 8px 46px 46px' }}
                              >
                                <svg
                                  viewBox="0 0 100 100"
                                  preserveAspectRatio="none"
                                  aria-hidden="true"
                                  style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}
                                >
                                  <rect x={tela.gr?.bx} y="0" width={tela.gr?.bw} height="100" fill="var(--sf2)" />
                                  <path d={tela.gr?.grade} stroke="var(--gd)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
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
                                    animation: 'ef-revela .9s .25s ease-out backwards',
                                  }}
                                >
                                  <path
                                    d={tela.gr?.reta}
                                    stroke="var(--rt)"
                                    strokeWidth="3"
                                    vectorEffect="non-scaling-stroke"
                                    fill="none"
                                    strokeLinecap="round"
                                  />
                                  <path
                                    d={tela.gr?.proj}
                                    stroke="var(--er)"
                                    strokeWidth="2"
                                    strokeDasharray="6 5"
                                    vectorEffect="non-scaling-stroke"
                                    fill="none"
                                  />
                                  <path d="M0 0V100H100" stroke="var(--tx)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
                                </svg>
                                {(tela.gr?.ty || []).map((t, i) => (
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
                                {(tela.gr?.tx || []).map((t, i) => (
                                  <span
                                    key={i}
                                    style={{
                                      position: 'absolute',
                                      left: t.p,
                                      top: 'calc(100% + 5px)',
                                      transform: 'translateX(-50%)',
                                      fontSize: '14px',
                                      fontWeight: t.b,
                                      color: t.c,
                                    }}
                                  >
                                    {t.n}
                                  </span>
                                ))}
                                {(tela.gr?.pts || []).map((p, i) => (
                                  <span
                                    key={i}
                                    style={{
                                      position: 'absolute',
                                      left: p.x,
                                      top: p.y,
                                      width: '13px',
                                      height: '13px',
                                      margin: '-7px 0 0 -7px',
                                      boxSizing: 'border-box',
                                      borderRadius: '50%',
                                      background: p.f,
                                      border: `2px solid ${p.s}`,
                                      transition: 'left .45s, top .45s',
                                      animation: `ef-pop .4s ${p.dl} ease-out backwards`,
                                    }}
                                  />
                                ))}
                                {tela.gr?.tem ? (
                                  <>
                                    <span
                                      style={{
                                        position: 'absolute',
                                        left: tela.gr?.lx,
                                        top: tela.gr?.ly,
                                        width: '17px',
                                        height: '17px',
                                        margin: '-9px 0 0 -9px',
                                        boxSizing: 'border-box',
                                        borderRadius: '50%',
                                        background: 'var(--er)',
                                        border: '3px solid var(--sf)',
                                        transition: 'left .45s, top .45s',
                                        animation: 'ef-pop .4s .95s ease-out backwards',
                                      }}
                                    />
                                    <span
                                      style={{
                                        position: 'absolute',
                                        left: `calc(${tela.gr?.lx} + 13px)`,
                                        top: `calc(${tela.gr?.ly} - 36px)`,
                                        padding: '3px 10px 4px',
                                        borderRadius: '10px',
                                        background: 'var(--er)',
                                        color: 'var(--ertx)',
                                        fontSize: '16px',
                                        fontWeight: '600',
                                        whiteSpace: 'nowrap',
                                        transition: 'left .45s, top .45s',
                                        animation: 'ef-surge .4s 1.15s backwards',
                                      }}
                                    >
                                      {tela.gr?.ll}
                                    </span>
                                  </>
                                ) : null}
                                <span
                                  style={{
                                    position: 'absolute',
                                    left: '0',
                                    right: '0',
                                    top: 'calc(100% + 25px)',
                                    textAlign: 'center',
                                    fontSize: '15px',
                                  }}
                                >
                                  Número de golpes (escala log)
                                </span>
                                {tela.gr?.vazio ? (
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
                                    {tela.gr?.falta}
                                  </span>
                                ) : null}
                              </div>
                              <div
                                style={{
                                  marginTop: '2px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '6px',
                                  fontSize: '15px',
                                  lineHeight: '1.35',
                                  color: 'var(--tx2)',
                                }}
                              >
                                {tela.gr?.fora ? (
                                  <p style={{ margin: '0', display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                                    <span
                                      aria-hidden="true"
                                      style={{
                                        flex: '0 0 auto',
                                        width: '11px',
                                        height: '11px',
                                        boxSizing: 'border-box',
                                        borderRadius: '50%',
                                        border: '2px solid var(--bd)',
                                        background: 'var(--sf)',
                                        transform: 'translateY(1px)',
                                      }}
                                    />
                                    <span>{tela.gr?.foraTxt}</span>
                                  </p>
                                ) : null}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </section>
                    </div>
                    <section
                      className="gc en3"
                      style={{
                        minWidth: '0',
                        boxSizing: 'border-box',
                        background: 'var(--sf)',
                        border: '2px solid var(--ln)',
                        borderRadius: '22px',
                        padding: 'clamp(16px, 2vw, 24px)',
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
                        <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.15', fontWeight: '700' }}>Carta de plasticidade</h2>
                        {tela.temCarta ? (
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
                      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
                        <CartaPlasticidade
                          ll={tela.caLL}
                          ip={tela.caIP}
                          np={tela.np}
                          escuro={tela.escuro}
                          falta="Complete LL e LP para marcar o solo na carta."
                        />
                      </div>
                    </section>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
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
                  </>
                ) : null}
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
                    <p style={{ margin: '5px 0 0' }}>São dados de ensaio para estudar. O exemplo escolhido substitui os dados que estão na tela.</p>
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
      </>
    );
  }
}

export const IndicesLimites = comRascunho(IndicesLimitesBase, { ferr: 'indices', chaves: ['d','ll','lp','np'], inicio });
