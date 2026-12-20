export const num = (x: unknown): number => parseFloat(String(x).replace(',', '.'));
export const f = (v: number, d: number): string => v.toFixed(d).replace('.', ',');
type Valores = Record<string, number>;
type Conta = { n: string; c: [string, string][]; r: (v: Valores) => string | false };

export const Q: Record<'w' | 'e' | 'i', Conta> = {
  w: {
    n: 'Umidade',
    c: [
      ['mu', 'Úmido + tara (g)'],
      ['ms', 'Seco + tara (g)'],
      ['t', 'Tara (g)'],
    ],
    r: (v) => {
      const a = v.mu - v.ms,
        s = v.ms - v.t,
        w = (a / s) * 100;
      return a >= 0 && s > 0 && f(w, 1) + '%';
    },
  },
  e: {
    n: 'Índice de vazios',
    c: [
      ['g', 'Gs'],
      ['gd', 'γd (kN/m³)'],
    ],
    r: (v) => {
      const e = (v.g * 10) / v.gd - 1;
      return v.gd > 0 && e >= 0 && f(e, 2);
    },
  },
  i: {
    n: 'Plasticidade',
    c: [
      ['ll', 'LL (%)'],
      ['lp', 'LP (%)'],
    ],
    r: (v) => v.ll >= v.lp && f(v.ll - v.lp, 0) + '%',
  },
};
