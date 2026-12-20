// Camada única de armazenamento: chaves com prefixo, versão do esquema,
// falha silenciosa quando o navegador bloqueia ou o dado está corrompido.
export const PREFIXO = 'edusolos-';
export const VERSAO = 1;

type Envelope<T> = { v: number; d: T };

const guardar = (): Storage | null => {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
};

export function lerJson<T>(chave: string, padrao: T): T {
  try {
    const bruto = guardar()?.getItem(PREFIXO + chave);
    if (!bruto) return padrao;
    const env = JSON.parse(bruto) as Envelope<T> | null;
    if (!env || typeof env !== 'object' || env.v !== VERSAO || env.d === undefined || env.d === null) return padrao;
    return env.d;
  } catch {
    return padrao;
  }
}

export function gravarJson<T>(chave: string, valor: T): boolean {
  try {
    const arm = guardar();
    if (!arm) return false;
    arm.setItem(PREFIXO + chave, JSON.stringify({ v: VERSAO, d: valor } satisfies Envelope<T>));
    return true;
  } catch {
    return false;
  }
}

export function remover(chave: string): void {
  try {
    guardar()?.removeItem(PREFIXO + chave);
  } catch {
    /* armazenamento bloqueado */
  }
}

// chaves do app antigo: edusolo-*, edusolo_*, edusolorecentreports e duas soltas
const ANTIGA = /^(edusolo[-_]|edusolorecentreports|granulometriaLayoutMode$|sidebarCollapsed$)/;
const MARCA = 'limpeza-antigas';

/** Apaga, uma única vez, o que o app antigo deixou no navegador. Devolve quantas chaves saíram. */
export function limparAntigas(): number {
  try {
    const arm = guardar();
    if (!arm || arm.getItem(PREFIXO + MARCA)) return 0;
    const chaves: string[] = [];
    for (let i = 0; i < arm.length; i++) {
      const k = arm.key(i);
      if (k && ANTIGA.test(k)) chaves.push(k);
    }
    chaves.forEach((k) => arm.removeItem(k));
    try {
      sessionStorage.removeItem('granulometria_lastData');
      sessionStorage.removeItem('edusolo-app-updated');
    } catch {
      /* sem sessionStorage */
    }
    arm.setItem(PREFIXO + MARCA, '1');
    return chaves.length;
  } catch {
    return 0;
  }
}

// ---------- rascunho (o que está na tela) e salvos (exemplos guardados com nome)
// O rascunho vive na sessão da aba: sobrevive a trocar de tela e a recarregar, mas some ao sair do site.
const sessao = (): Storage | null => {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
};
export const lerRascunho = <T,>(ferramenta: string): T | null => {
  try {
    const bruto = sessao()?.getItem(PREFIXO + 'rascunho-' + ferramenta);
    if (!bruto) return null;
    const env = JSON.parse(bruto) as Envelope<T> | null;
    if (!env || typeof env !== 'object' || env.v !== VERSAO || env.d === undefined || env.d === null) return null;
    return env.d;
  } catch {
    return null;
  }
};
export const gravarRascunho = (ferramenta: string, dados: unknown) => {
  try {
    const arm = sessao();
    if (!arm) return false;
    arm.setItem(PREFIXO + 'rascunho-' + ferramenta, JSON.stringify({ v: VERSAO, d: dados } satisfies Envelope<unknown>));
    return true;
  } catch {
    return false;
  }
};
export const apagarRascunho = (ferramenta: string) => {
  try {
    sessao()?.removeItem(PREFIXO + 'rascunho-' + ferramenta);
    remover('rascunho-' + ferramenta); // resto de versões que guardavam em localStorage
  } catch {
    /* armazenamento bloqueado */
  }
};
export const lerSalvos = <T,>(ferramenta: string): T[] => {
  const l = lerJson<unknown>('salvos-' + ferramenta, []);
  return Array.isArray(l) ? (l as T[]) : [];
};
export const gravarSalvos = (ferramenta: string, lista: unknown[]) => gravarJson('salvos-' + ferramenta, lista);
