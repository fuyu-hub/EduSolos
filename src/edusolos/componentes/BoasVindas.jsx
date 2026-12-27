import { useEffect, useRef, useState } from 'react';
import { lerJson, gravarJson } from '../logica/armazenamento.ts';
import { useCasca } from './ContextoCasca.jsx';
import { AvisoDeUso, VERSAO_APP } from './AvisoDeUso.jsx';
import '../estilo/ferramentas.css';
import '../estilo/apoio.css';

const CH = 'boas-vindas';
const vista = () => {
  try {
    return sessionStorage.getItem('edusolos-bv') === '1';
  } catch {
    return false;
  }
};

/** Janela da primeira visita. "Não exibir novamente" vem marcado; "Entendido" fecha. Esc fecha. */
export function BoasVindas() {
  const { escuro } = useCasca();
  const [aberta, setAberta] = useState(() => !lerJson(CH, false) && !vista());
  const [naoMais, setNaoMais] = useState(true);
  const botao = useRef(null);
  const fecha = () => {
    if (naoMais) gravarJson(CH, true);
    try {
      sessionStorage.setItem('edusolos-bv', '1');
    } catch {
      /* sem sessionStorage */
    }
    setAberta(false);
  };
  useEffect(() => {
    if (aberta) botao.current?.focus();
  }, [aberta]);
  if (!aberta) return null;
  const prende = (e) => {
    if (e.key === 'Escape') fecha();
    if (e.key === 'Tab') {
      const f = [...e.currentTarget.querySelectorAll('button, input, a[href]')],
        a = document.activeElement;
      if (e.shiftKey && a === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && a === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    }
  };
  return (
    <div className="edusolos edusolos-app">
      <div className={'es bv ' + (escuro ? 'esc' : '')} onKeyDown={prende}>
        <div className="janela" role="dialog" aria-modal="true" aria-labelledby="bv-titulo">
          <h2 id="bv-titulo">Bem-vindo ao EduSolos</h2>
          <p className="sub">Plataforma educacional para Mecânica dos Solos</p>
          <p>Aprenda os conceitos com figuras para mexer, calcule com os seus dados e faça os ensaios no laboratório em 3D.</p>
          <AvisoDeUso />
          <p className="cred">
            Criado por <b>Samuel Sousa Santos</b> e <b>Danilo Ferreira da Silva</b>, discentes de Engenharia Civil da Universidade Federal do Cariri
            (UFCA), com orientação da <b>Profa. Dra. Ana Patrícia Nunes Bandeira</b>.
          </p>
          <label>
            <input type="checkbox" checked={naoMais} onChange={(e) => setNaoMais(e.target.checked)} />
            Não exibir novamente
          </label>
          <div className="base">
            <span className="versao">v{VERSAO_APP}</span>
            <button type="button" className="botao" ref={botao} onClick={fecha}>
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
