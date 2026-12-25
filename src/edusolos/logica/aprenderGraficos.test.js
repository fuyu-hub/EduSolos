import { describe, expect, it } from 'vitest';
import { ENERGIAS, GRAFICOS, SOLOS, espraia } from './aprenderGraficos.js';

const CONTEUDO = import.meta.glob('../conteudo/aprender/*.js', { import: 'default', eager: true });
const espacos = (v) => (v && typeof v === 'object' ? [...(v.espaco ? [v.espaco] : []), ...Object.values(v).flatMap(espacos)] : []);
const g = (id) => GRAFICOS[id]();

describe('gráficos do Aprender', () => {
  it('há um gráfico para cada espaço do tipo gráfico, e só para eles', () => {
    const ids = Object.values(CONTEUDO).flatMap(espacos).filter((e) => e.tipo === 'grafico').map((e) => e.id);
    expect(Object.keys(GRAFICOS).sort()).toEqual(ids.sort());
  });

  it('nenhum traçado sai com número inválido', () => {
    for (const id of Object.keys(GRAFICOS)) expect(JSON.stringify(g(id)), id).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('granulometria: Cu e Cc de cada curva', () => {
    const [bem, uni, desc] = ['a', 'b', 'c'].map((l) => g('05-04' + l));
    expect(bem.Cu).toBeGreaterThan(6);
    expect(bem.Cc).toBeGreaterThan(1);
    expect(bem.Cc).toBeLessThan(3);
    expect(uni.Cu).toBeLessThan(2);
    expect(desc.Cc).toBeLessThan(1);
  });

  it('compactação: o ajuste devolve o ótimo, abaixo da saturação e entre 80 % e 90 %', () => {
    const casos = [...SOLOS.map((s, i) => [s, '06-04' + 'abcd'[i]]), ...ENERGIAS.map((s, i) => [s, '06-05' + 'abc'[i]])];
    for (const [s, id] of casos) {
      const { sel } = g(id);
      expect(sel.wot).toBeCloseTo(s.w, 1);
      expect(sel.gmax).toBeCloseTo(s.g, 1);
      expect(sel.S).toBeGreaterThan(80);
      expect(sel.S).toBeLessThan(90);
      const { a, b, c, w0, w1 } = sel.R.fit;
      for (let w = w0 - 1; w <= w1 + 1; w += 0.25) expect(a * w * w + b * w + c).toBeLessThan(s.gs / (1 + (w / 100) * s.gs));
    }
  });

  it('fases: a umidade da argila mole passa de 50 %', () => {
    expect(g('03-04b').w).toBeCloseTo(59.3, 1);
    expect(g('03-04a').w).toBeCloseTo(8.3, 1);
  });

  it('tensões: valores nas mudanças de camada', () => {
    expect(g('07-02').paineis[0].rot.map((r) => r.n)).toEqual(['190', '258', '486']);
    expect(g('07-04').paineis.map((p) => p.rot.map((r) => r.n))).toEqual([
      ['217', '297', '561'],
      ['90', '130', '250'],
      ['127', '167', '311'],
    ]);
    const franja = g('07-08').T.pts.find((p) => p.u < 0);
    expect(franja.u).toBeCloseTo(-15, 5);
    expect(franja.ev).toBeGreaterThan(franja.sv);
  });

  it('bulbo: 10 % chega a cerca de 2B na quadrada e a mais de 6B na corrida', () => {
    expect(g('07-10a').iso[0].z).toBeGreaterThan(1.9);
    expect(g('07-10a').iso[0].z).toBeLessThan(2.3);
    expect(g('07-10b').iso[0].z).toBeGreaterThan(6);
    expect(g('07-10b').iso[0].z).toBeLessThan(7);
    expect(g('07-10c').iso.map((i) => i.partes)).toEqual([1, 1, 2, 2]);
  });

  it('faixa: espraiamento e elasticidade', () => {
    expect(espraia(1)).toBeCloseTo(63.4, 1);
    expect(g('07-11b').niveis[0].s).toBeCloseTo(81.8, 1);
  });

  it('edômetro: Casagrande acha a transição entre as duas retas', () => {
    expect(g('09-05').vm).toBeGreaterThan(80);
    expect(g('09-05').vm).toBeLessThan(125);
  });
});
