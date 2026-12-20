// preferências guardadas no navegador: tema e menu recolhido
const lembra = (k, padrao) => {
  try {
    return localStorage.getItem('edusolos-' + k) || padrao;
  } catch {
    return padrao;
  }
};
const guarda = (k, v) => {
  try {
    localStorage.setItem('edusolos-' + k, v);
  } catch {
    /* armazenamento bloqueado */
  }
};

export const lembraTema = () => lembra('tema', 'claro');

// ---------- tema, barra lateral e menu do celular
export const casca = (c, p) => {
  const s = {
      tema: p.tema || lembra('tema', 'claro'),
      rec: p.menu === 'recolhido' || (!p.menu && lembra('menu', 'recolhido') === 'recolhido'),
      aberto: p.menu === 'aberto',
      ...c.state,
    },
    esc = s.tema === 'escuro';
  return {
    tc: esc ? 'esc' : '',
    claro: !esc,
    escuro: esc,
    temaNome: esc ? 'Tema claro' : 'Tema escuro',
    trocaTema: () => {
      guarda('tema', esc ? 'claro' : 'escuro');
      c.setState({ tema: esc ? 'claro' : 'escuro' });
    },
    rc: s.rec ? 'rec' : '',
    recNome: s.rec ? 'Abrir menu' : 'Recolher menu',
    recolhe: () => {
      guarda('menu', s.rec ? 'aberto' : 'recolhido');
      c.setState({ rec: !s.rec });
    },
    mc: s.aberto ? 'ab' : '',
    aberto: s.aberto,
    abreMenu: () => c.setState({ aberto: true }),
    fechaMenu: () => c.setState({ aberto: false }),
  };
};
export const fm = (v, d = 1) => v.toFixed(d).replace('.', ',').replace(/^-/, '−');
export const CINZA = 'var(--tx2)';
export const num = (x) => {
  x = String(x ?? '')
    .trim()
    .replace(',', '.');
  return x === '' ? null : /^(\d+\.?\d*|\.\d+)$/.test(x) ? Number(x) : NaN;
};
export const RED = 'var(--wntx)';
export const BORDA = 'var(--bd)';
export const ERRO = 'var(--er)';
export const copia = (x) => JSON.parse(JSON.stringify(x));
export const tem = (x) => x !== null && x !== undefined && !isNaN(x);
export const fd = (v) => (v >= 10 ? fm(v, 1) : v >= 1 ? fm(v, 2) : v >= 0.01 ? fm(v, 3) : fm(v, 4));
export const lim = (x, a, b) => Math.max(a, Math.min(b, x));
// ---------- gráficos
export const pc = (v) => v.toFixed(2) + '%';
export const mn = (s) => s.replace(/^-/, '−');
// passo "bonito" para os eixos
export const passo = (amp, alvo) => {
  const c = [0.01, 0.02, 0.025, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
  return c.find((p) => amp / p <= alvo) || 1000;
};
export const f2 = (v) => fm(v, 2);
export const f1 = (v) => fm(v, 1);

/** Colunas da lista de exemplos: 4 em linha, pares em 2 colunas, 3 em 3; o resto se ajusta sozinho. */
export const exemplosCols = (n) => (n === 4 ? 'c4' : n === 3 ? 'c3' : n % 2 === 0 ? 'c2' : 'ca');
