import { describe, expect, it } from 'vitest';
import * as I from './indicesLimites.js';
import * as G from './granulometria.js';
import * as C from './compactacao.js';
import * as T from './tensoes.js';
import * as Q from './carga.js';
import * as R from './recalque.js';

describe('índices e limites', () => {
  const ex = I.EX.areia;
  it('índices do exemplo areia argilosa', () => {
    const { r } = I.indices({ ...ex.d });
    expect(r.w).toBeCloseTo(12.0, 1);
    expect(r.e).toBeCloseTo(0.68, 2);
    expect(r.n).toBeCloseTo(40.5, 1);
    expect(r.S).toBeCloseTo(46.7, 1);
    expect(r.gn).toBeCloseTo(17.66, 2);
    expect(r.gd).toBeCloseTo(15.77, 2);
    expect(r.gsat).toBeCloseTo(19.82, 2);
  });
  it('avisa quando a saturação passa de 100%', () => {
    expect(I.indices({ ...ex.d, V: '72' }).aviso).toContain('100%');
  });
  it('LL e LP', () => {
    const l = I.liquidez(ex.ll, 'm');
    expect(l.LL).toBe(38);
    expect(l.A).toBeCloseTo(-14.02, 1);
    expect(Math.round(I.plasticidade(ex.lp, 'm').m)).toBe(20);
  });
});

describe('granulometria', () => {
  it('o passante nunca sobe quando o diâmetro cai, no exemplo', () => {
    const { curva, D } = G.completa(G.inicio({ exemplo: 'sc' }).c);
    curva.slice(1).forEach((p, i) => expect(p.p).toBeLessThanOrEqual(curva[i].p + 1e-9));
    expect(D.d30).toBeCloseTo(0.0086, 4);
    expect(D.d60).toBeCloseTo(0.25, 2);
  });
  it('sedimentação da amostra 01 da planilha, aos 30 s', () => {
    const s = G.completa(G.inicio({ exemplo: 'zb' }).c).S[0];
    expect(s.d).toBeCloseTo(0.075, 3);
    expect(s.P).toBeCloseTo(9.1, 1);
  });
  it('classificação do exemplo areia argilosa', () => {
    const o = { P10: 95, P40: 72, P200: 40, F: 40, G: 3, S: 57, LL: 45, IP: 23, np: false };
    expect(G.uscs(o).cod).toBe('SC');
    expect(G.hrb(o)).toMatchObject({ cod: 'A-7-6', IG: 4 });
  });

  // conferidos contra o app antigo (mesmos números em centenas de combinações)
  it.each([
    [{ P10: 100, P40: 90, P200: 60, LL: 30, IP: 8, np: false }, 'CL', 'A-4'],
    [{ P10: 95, P40: 80, P200: 70, LL: 60, IP: 40, np: false }, 'CH', 'A-7-6'],
    [{ P10: 60, P40: 30, P200: 20, LL: 25, IP: 5, np: false }, 'SM', 'A-1-b'],
  ])('USCS e HRB de %j', (o, uscs, hrb) => {
    const f = o.P200, g = 100 - o.P10 > 0 ? 100 - o.P10 : 0;
    const r = G.uscs({ ...o, F: f, G: g, S: 100 - f - g, Cu: 6, Cc: 1.5 });
    expect(r.cod.startsWith(uscs) || r.cod.includes(uscs)).toBe(true);
    expect(G.hrb(o).cod).toBe(hrb);
  });
  it('areia com 5 a 12% de finos tipo CL-ML leva dupla SP-SC (o app antigo escrevia SP-SC-SM)', () => {
    const r = G.uscs({ F: 5, G: 0, S: 95, Cu: 2, Cc: 0.5, LL: 20, IP: 5, np: false });
    expect(r.cod).toBe('SP-SC');
  });
  it('solo não plástico com muita areia fina é A-3 só se marcado como NP', () => {
    const o = { P10: 90, P40: 70, P200: 5, LL: '', IP: '' };
    expect(G.hrb({ ...o, np: true }).cod).toBe('A-3');
  });
});

describe('compactação', () => {
  it.each([
    ['normal', 20.0, 1.634, 85],
    ['mod', 7.5, 2.14, 75],
    ['int', 15.2, 1.729, 74],
  ])('exemplo %s', (k, w, rho, S) => {
    const r = C.calc(C.EX[k].d, C.EX[k].p);
    expect(r.fit.wot).toBeCloseTo(w, 1);
    expect(r.fit.rmax).toBeCloseTo(rho, 3);
    expect(Math.round(r.Sot)).toBe(S);
  });
});

describe('tensões geostáticas', () => {
  const pts = T.tensoes(T.perfil(T.EX.aa.L, T.EX.aa.a)).pts;
  it('fundo do exemplo areia sobre argila', () => {
    const f = pts[pts.length - 1];
    expect(f.sv).toBeCloseTo(184.5, 1);
    expect(f.u).toBeCloseTo(70, 1);
    expect(f.ev).toBeCloseTo(114.5, 1);
    expect(f.eh).toBeCloseTo(68.7, 1);
  });
  it('total é efetiva mais pressão neutra', () => pts.forEach((p) => expect(p.ev + p.u).toBeCloseTo(p.sv, 9)));
  it('avisos extras para K0 maior que 1 e γnat maior que γsat', () => {
    const P = T.perfil(
      [{ nome: 'Argila pré-adensada', tipo: 'ag', h: '5', gn: '20', gs: '18', k0: '1,4', imp: false, pz: '' }],
      { na: '2', hc: '', gw: '10', q0: '', dz: '1' },
    );
    expect(P.av.some((a) => a.includes('γnat') && a.includes('γsat'))).toBe(true);
    expect(P.av.some((a) => a.includes('K0'))).toBe(true);
  });
});

describe('acréscimo de tensões', () => {
  it('sapata de 6 × 8 m, 200 kPa, a 4 m', () => {
    expect(Q.retang(200, 6, 8, 0, 0, 4)).toBeCloseTo(123.8, 1);
    expect(Q.retang(200, 6, 8, 3, 0, 4)).toBeCloseTo(77.46, 2);
    expect(Q.retang(200, 6, 8, 3, 4, 4)).toBeCloseTo(44.72, 2);
    expect(Q.retang(200, 6, 8, 5, 5, 4)).toBeCloseTo(14.25, 2);
    expect(Q.dois('ret', { q: 200, L: 6, C: 8 }, 0, 0, 4)).toBeCloseTo(80, 6);
  });
  // soma direta de cargas pontuais, sem usar a fórmula testada
  const soma = (x, y, z, dentro, a, b, n = 400) => {
    let s = 0;
    const dx = (2 * a) / n,
      dy = (2 * b) / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const u = -a + (i + 0.5) * dx,
          v = -b + (j + 0.5) * dy;
        if (dentro(u, v)) s += Q.bous(100 * dx * dy, x - u, y - v, z);
      }
    return s;
  };
  it('retângulo confere com a soma de cargas pontuais', () => {
    expect(Q.retang(100, 3, 5, 1, 2, 1.5)).toBeCloseTo(
      soma(1, 2, 1.5, () => true, 1.5, 2.5),
      1,
    );
  });
  it('círculo fora do eixo confere com a soma de cargas pontuais', () => {
    expect(Q.circ(100, 2, 1.2, 1.5)).toBeCloseTo(
      soma(1.2, 0, 1.5, (u, v) => u * u + v * v <= 4, 2, 2),
      0,
    );
    expect(Q.circ(100, 2, 3, 1.5)).toBeCloseTo(
      soma(3, 0, 1.5, (u, v) => u * u + v * v <= 4, 2, 2),
      0,
    );
  });
});

describe('recalque', () => {
  // valores conferidos à mão e iguais aos do app antigo (6ae58fe), que usava o mesmo perfil em três períodos
  it.each([
    ['na', 52, 52, 99.5, 'na', 0.4612, 5.43],
    ['pa1', 169, 76.75, 105.25, 'pa1', 0.0705, 61.06],
    ['pa2', 178.5, 112, 235, 'pa2', 0.4042, 15.27],
    ['rod', 187.5, 86, 247.25, 'pa2', 0.3574, 6.06],
  ])('exemplo %s', (k, vm, s0, sf, caso, s, t90) => {
    const c = R.calcula(R.EXR[k]);
    expect(c.per.pas.sig).toBeCloseTo(vm, 2);
    expect(c.s0).toBeCloseTo(s0, 2);
    expect(c.sf).toBeCloseTo(sf, 2);
    expect(c.r.caso).toBe(caso);
    expect(c.r.s).toBeCloseTo(s, 3);
    expect(R.tempoEm(c.R, 0.9)).toBeCloseTo(t90, 1);
  });
  it('passado vazio é igual ao presente', () => {
    const c = R.calcula(R.EXR.na);
    expect(c.per.pas.A).toBe(R.EXR.na.cam.pre);
    expect(c.r.na).toBe(true);
  });
  it("o nível d'água fica na mesma cota nos três períodos", () => {
    const c = R.calcula(R.EXR.pa1);
    expect(c.per.pre.na).toBeCloseTo(2.5, 6);
    expect(c.per.pas.na).toBeCloseTo(7, 6);
    expect(c.per.fut.na).toBeCloseTo(4, 6);
  });
  it('drenagem por um lado leva quatro vezes mais tempo', () => {
    const b = JSON.parse(JSON.stringify(R.EXR.na)),
      t2 = R.tempoEm(R.calcula(b).R, 0.9);
    b.dr = '1';
    expect(R.tempoEm(R.calcula(b).R, 0.9)).toBeCloseTo(4 * t2, 6);
  });
  it('sem carga nova no futuro não há recalque', () => {
    const b = JSON.parse(JSON.stringify(R.EXR.na));
    b.cam.fut = null;
    const c = R.calcula(b);
    expect(c.r.ok).toBe(false);
    expect(c.av.join(' ')).toMatch(/não há recalque/);
  });
  it('porcentagem de adensamento', () => {
    expect(R.Um(0)).toBe(0);
    expect(R.Um(0.197)).toBeCloseTo(0.5, 2);
    expect(R.Um(0.848)).toBeCloseTo(0.9, 2);
    expect(Math.abs(R.Um(0.0501) - R.Um(0.0499))).toBeLessThan(0.001);
  });
});
