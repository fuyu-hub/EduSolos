import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CascaCtx = createContext(null);

const ler = (chave, padrao) => {
  try {
    return localStorage.getItem('edusolos-' + chave) || padrao;
  } catch {
    return padrao;
  }
};

const gravar = (chave, valor) => {
  try {
    localStorage.setItem('edusolos-' + chave, valor);
  } catch {
    /* armazenamento bloqueado */
  }
};

export function ProvedorCasca({ children }) {
  const [tema, setTema] = useState(() => ler('tema', 'claro'));
  const [rec, setRec] = useState(() => ler('menu', 'recolhido') !== 'aberto');
  const [aberto, setAberto] = useState(false);

  const escuro = tema === 'escuro';

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
  }, [tema]);

  const trocaTema = useCallback(() => {
    setTema((atual) => {
      const prox = atual === 'escuro' ? 'claro' : 'escuro';
      gravar('tema', prox);
      return prox;
    });
  }, []);

  const recolhe = useCallback(() => {
    setRec((atual) => {
      const prox = !atual;
      gravar('menu', prox ? 'recolhido' : 'aberto');
      return prox;
    });
  }, []);

  const abreMenu = useCallback(() => setAberto(true), []);
  const fechaMenu = useCallback(() => setAberto(false), []);

  const valor = useMemo(
    () => ({
      tema,
      claro: !escuro,
      escuro,
      temaNome: escuro ? 'Tema claro' : 'Tema escuro',
      trocaTema,
      rec,
      rc: rec ? 'rec' : '',
      recNome: rec ? 'Abrir menu' : 'Recolher menu',
      recolhe,
      aberto,
      mc: aberto ? 'ab' : '',
      abreMenu,
      fechaMenu,
    }),
    [tema, escuro, trocaTema, rec, recolhe, aberto, abreMenu, fechaMenu],
  );

  return <CascaCtx.Provider value={valor}>{children}</CascaCtx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- o hook mora junto do provedor que ele lê
export function useCasca() {
  const ctx = useContext(CascaCtx);
  if (!ctx) {
    throw new Error('useCasca deve ser usado dentro de ProvedorCasca');
  }
  return ctx;
}
