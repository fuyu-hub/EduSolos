import { useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { metaDe } from '../rotas.js';
import { useCasca } from './ContextoCasca.jsx';

/**
 * Abre uma tela com as opções que vierem no endereço:
 *   /compactacao               ferramenta vazia
 *   /compactacao?exemplo=mod   com um exemplo
 *   /granulometria?modo=completa&etapa=sed
 * aceitas: nomes que a tela entende. fixas: valores usados quando o endereço não diz nada.
 */
export function PelaRota({ tela: Tela, aceitas = [], fixas = {} }) {
  const { pathname, search } = useLocation();
  const [params] = useSearchParams();
  const { tema } = useCasca();
  const m = metaDe(pathname);
  useEffect(() => {
    document.title = m.titulo;
    document.querySelector('meta[name="description"]')?.setAttribute('content', m.descricao);
  }, [m]);
  const opcoes = { ...fixas, tema };
  for (const nome of aceitas) if (params.has(nome)) opcoes[nome] = params.get(nome);
  return <Tela key={pathname + search} {...opcoes} />;
}
