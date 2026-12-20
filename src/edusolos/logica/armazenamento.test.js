import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apagarRascunho, gravarRascunho, gravarSalvos, lerJson, lerRascunho, lerSalvos, limparAntigas, gravarJson } from './armazenamento.ts';

function falso() {
  const m = new Map();
  return {
    get length() {
      return m.size;
    },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    _m: m,
  };
}

describe('armazenamento', () => {
  let arm;
  beforeEach(() => {
    arm = falso();
    vi.stubGlobal('localStorage', arm);
    vi.stubGlobal('sessionStorage', arm);
  });
  it('grava e lê com prefixo e versão', () => {
    gravarRascunho('tensoes', { L: [1] });
    expect(arm._m.has('edusolos-rascunho-tensoes')).toBe(true);
    expect(lerRascunho('tensoes')).toEqual({ L: [1] });
    apagarRascunho('tensoes');
    expect(lerRascunho('tensoes')).toBeNull();
  });
  it('dado corrompido ou de outra versão vira o padrão, sem erro', () => {
    arm.setItem('edusolos-rascunho-a', '{quebrado');
    arm.setItem('edusolos-rascunho-b', JSON.stringify({ v: 99, d: { x: 1 } }));
    arm.setItem('edusolos-rascunho-c', 'null');
    expect(lerRascunho('a')).toBeNull();
    expect(lerRascunho('b')).toBeNull();
    expect(lerRascunho('c')).toBeNull();
  });
  it('lista de salvos que não é lista vira lista vazia', () => {
    arm.setItem('edusolos-salvos-x', JSON.stringify({ v: 1, d: { a: 1 } }));
    expect(lerSalvos('x')).toEqual([]);
    gravarSalvos('x', [{ nome: 'SP-02' }]);
    expect(lerSalvos('x')).toEqual([{ nome: 'SP-02' }]);
  });
  it('navegador bloqueando o armazenamento não derruba nada', () => {
    const erro = () => {
      throw new Error('bloqueado');
    };
    vi.stubGlobal('localStorage', { getItem: erro, setItem: erro, removeItem: erro, key: erro, length: 0 });
    expect(lerJson('k', 5)).toBe(5);
    expect(gravarJson('k', 1)).toBe(false);
    expect(() => apagarRascunho('k')).not.toThrow();
    expect(limparAntigas()).toBe(0);
  });
  it('sem armazenamento nenhum também funciona', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(lerJson('k', 'p')).toBe('p');
    expect(gravarJson('k', 1)).toBe(false);
  });
  it('limpa as chaves do app antigo uma vez e preserva as novas', () => {
    arm.setItem('edusolo-theme', 'dark');
    arm.setItem('edusolo_calculations', '[]');
    arm.setItem('edusolorecentreports', '[]');
    arm.setItem('sidebarCollapsed', 'true');
    arm.setItem('edusolos-tema', 'escuro');
    arm.setItem('outro-site', 'x');
    expect(limparAntigas()).toBe(4);
    expect(arm.getItem('edusolos-tema')).toBe('escuro');
    expect(arm.getItem('outro-site')).toBe('x');
    arm.setItem('edusolo-theme', 'dark');
    expect(limparAntigas()).toBe(0);
    expect(arm.getItem('edusolo-theme')).toBe('dark');
  });
});
