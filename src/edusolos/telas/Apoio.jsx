import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DESCRICAO_PADRAO, ROTAS } from '../rotas.js';
import { AvisoDeUso, VERSAO_APP } from '../componentes/AvisoDeUso.jsx';
import '../estilo/apoio.css';

function Pagina({ titulo, descricao, children }) {
  useEffect(() => {
    document.title = titulo + ' | EduSolos';
    document.querySelector('meta[name="description"]')?.setAttribute('content', descricao || DESCRICAO_PADRAO);
  }, [titulo, descricao]);
  return (
    <div className="apoio">
      <main>{children}</main>
    </div>
  );
}

export function Sobre() {
  return (
    <Pagina titulo="Sobre" descricao="Quem criou o EduSolos, para que serve e o aviso de uso educacional.">
      <h1>Sobre o EduSolos</h1>
      <p>
        Uma plataforma educacional gratuita para Mecânica dos Solos, feita na UFCA para estudantes de Engenharia Civil. Cada conceito vem com uma figura
        para mexer, cada cálculo mostra o passo a passo com a norma da ABNT, e os ensaios podem ser feitos num laboratório em 3D.
      </p>
      <p>Tudo roda no navegador, no computador ou no celular. Nenhum dado sai do seu aparelho.</p>
      <div className="modos">
        <Link className="modo ap" to={ROTAS.aprender}>
          <b>Aprender</b>
          <span>14 tópicos com texto, figuras, fotos de obra e teste rápido</span>
        </Link>
        <Link className="modo ca" to={ROTAS.calcular}>
          <b>Calcular</b>
          <span>6 ferramentas com os seus dados, exemplos e gráficos</span>
        </Link>
        <Link className="modo en" to={ROTAS.ensaiar}>
          <b>Ensaiar</b>
          <span>Laboratório em 3D, do preparo da amostra ao campo</span>
        </Link>
      </div>
      <div className="cartao">
        <h2>Quem fez</h2>
        <ul className="pessoas">
          <li>
            <b>Samuel Sousa Santos</b>
            <span>Discente de Engenharia Civil</span>
          </li>
          <li>
            <b>Danilo Ferreira da Silva</b>
            <span>Discente de Engenharia Civil</span>
          </li>
          <li>
            <b>Profa. Dra. Ana Patrícia Nunes Bandeira</b>
            <span>Orientadora</span>
          </li>
        </ul>
        <p>Universidade Federal do Cariri (UFCA)</p>
      </div>
      <AvisoDeUso />
      <p>Versão {VERSAO_APP}</p>
      <div className="rodape">
        <Link className="botao" to={ROTAS.inicio}>
          Voltar ao início
        </Link>
      </div>
    </Pagina>
  );
}

export function NaoEncontrada() {
  return (
    <Pagina titulo="Página não encontrada" descricao="Este endereço não existe no EduSolos.">
      <h1>Página não encontrada</h1>
      <p>Este endereço não existe. Pode ter sido digitado errado ou a página mudou de lugar.</p>
      <div className="rodape">
        <Link className="botao" to={ROTAS.inicio}>
          Ir para o início
        </Link>
        <Link className="botao claro" to={ROTAS.calcular}>
          Ver as ferramentas
        </Link>
      </div>
    </Pagina>
  );
}
