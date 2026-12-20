import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ASSUNTOS } from '../logica/aprenderCenas.js';
import { lembraTema } from '../logica/comum.js';
import { ASSUNTOS_PRONTOS, DESCRICAO_PADRAO, ROTAS } from '../rotas.js';
import { AvisoDeUso, VERSAO_APP } from '../componentes/AvisoDeUso.jsx';
import '../estilo/ferramentas.css';
import '../estilo/apoio.css';

function Pagina({ titulo, descricao, children }) {
  useEffect(() => {
    document.title = titulo + ' | EduSolos';
    document.querySelector('meta[name="description"]')?.setAttribute('content', descricao || DESCRICAO_PADRAO);
  }, [titulo, descricao]);
  return (
    <div className="edusolos edusolos-app">
      <div className={'es apoio ' + (lembraTema() === 'escuro' ? 'esc' : '')}>
        <header>
          <Link className="marca" to={ROTAS.inicio} aria-label="EduSolos, início">
            <span>Edu</span>Solos
          </Link>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}

export function Sobre() {
  return (
    <Pagina titulo="Sobre" descricao="Quem criou o EduSolos, para que serve e o aviso de uso educacional.">
      <h1>Sobre o EduSolos</h1>
      <p>Plataforma educacional para Mecânica dos Solos: aprender os conceitos, calcular com os seus dados e fazer os ensaios num laboratório em 3D.</p>
      <div className="cartao">
        <h2>Créditos</h2>
        <p>
          Criado por Samuel Sousa Santos e Danilo Ferreira da Silva, alunos de Engenharia Civil da Universidade Federal do Cariri (UFCA).
        </p>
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

export function EmBreve() {
  const { id } = useParams();
  const a = ASSUNTOS.find((x) => x.id === id);
  if (!a || ASSUNTOS_PRONTOS.includes(id)) return <NaoEncontrada />;
  return (
    <Pagina titulo={a.titulo + ', em breve'} descricao={'O assunto ' + a.titulo + ' do Aprender está em produção.'}>
      <h1>{a.titulo}</h1>
      <p>Este assunto ainda está sendo preparado. Volte em breve.</p>
      <div className="rodape">
        <Link className="botao" to={ROTAS.aprender}>
          Voltar ao Aprender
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
