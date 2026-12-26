import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ASSUNTOS } from './aprenderAssuntos.js';
import { FOTOS } from './aprenderFotos.js';
import { referenciasUfca } from './referenciasUfca.js';
import { ROTAS } from '../rotas.js';

const CONTEUDO = import.meta.glob('../conteudo/aprender/*.js', { import: 'default', eager: true });
const ids = ASSUNTOS.map((a) => a.id);

const espacos = (v) =>
  v && typeof v === 'object' ? [...(v.espaco ? [v.espaco] : []), ...Object.values(v).flatMap(espacos)] : [];

describe('conteúdo do Aprender', () => {
  it('tem um arquivo para cada tópico', () => {
    expect(Object.keys(CONTEUDO).sort()).toEqual(ids.map((id) => `../conteudo/aprender/${id}.js`).sort());
  });

  it.each(ASSUNTOS)('$n. $titulo', ({ n, id, titulo }) => {
    const t = CONTEUDO[`../conteudo/aprender/${id}.js`];
    expect([t.n, t.titulo]).toEqual([n, titulo]);
    for (const q of t.teste) expect(q.opcoes[q.certa]).toBeTruthy();
    for (const a of t.siga) {
      if (a.topico) expect(ids).toContain(a.topico);
      if (a.rota) expect(ROTAS[a.rota]).toBeTruthy();
    }
    for (const s of t.secoes) for (const b of s.blocos) if (typeof b === 'string') expect(b.split('**').length % 2).toBe(1);
  });

  it('não repete o código dos espaços de imagem', () => {
    const codigos = Object.values(CONTEUDO).flatMap(espacos).map((e) => e.id);
    expect(new Set(codigos).size).toBe(codigos.length);
    expect(codigos.length).toBe(410);
  });

  it('as fotos têm espaço, arquivo, texto alternativo e crédito completo', () => {
    const lugares = Object.values(CONTEUDO).flatMap(espacos).filter((e) => e.tipo === 'foto').map((e) => e.id);
    for (const [id, f] of Object.entries(FOTOS)) {
      expect(lugares).toContain(id);
      expect(existsSync('public/aprender/fotos/' + f.arquivo), id).toBe(true);
      expect(f.alt, id).toBeTruthy();
      if (f.ia) continue;
      for (const k of ['autor', 'licenca', 'fonte']) expect(f[k], id + ' ' + k).toBeTruthy();
      if (f.licenca.startsWith('CC')) expect(f.licencaUrl, id).toMatch(/^https:\/\/creativecommons\.org\//);
    }
  });

  it('todo tópico tem trabalhos da UFCA nas referências', () => {
    for (const id of ids) {
      const lista = referenciasUfca(id);
      expect(lista.length, id).toBeGreaterThan(0);
      for (const r of lista) expect(r?.texto, id).toMatch(/Bandeira/);
    }
  });

  it('toda ilustração tem o seu arquivo em public/aprender, na proporção certa', () => {
    for (const e of Object.values(CONTEUDO).flatMap(espacos)) {
      if (e.arquivo) expect(existsSync('public/aprender/' + e.arquivo), e.id).toBe(true);
      else if (e.tipo === 'imagem' || e.tipo === 'animacao') {
        const [, w, h] = readFileSync(`public/aprender/${e.id}.svg`, 'utf8').match(/^<svg[^>]*viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/);
        const [a, b] = e.prop.split('/').map(Number);
        expect(w / h, e.id).toBeCloseTo(a / b, 1);
      }
    }
  });
});
